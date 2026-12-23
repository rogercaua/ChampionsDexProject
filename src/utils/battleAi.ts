import type { BattleMoveMeta, BattlePokemonState } from "../data/smogonTeams";
import {
  getEffectiveSpeed,
  getLegalMoves,
  simulateBattleMoveDamage,
  type BattleAction,
  type BattleState,
} from "./battleEngine";

export type BattleAiMode = "scoring" | "expectimax";

function bestIncomingDamageFraction(
  attacker: BattlePokemonState,
  attackerSide: BattleState["player"],
  defender: BattlePokemonState
): number {
  let worst = 0;
  for (const mv of attacker.moves) {
    if (mv.category === "status" || mv.power <= 0) continue;
    const sim = simulateBattleMoveDamage(attacker, attackerSide, defender, mv, false);
    const hits = mv.hits ?? 1;
    const frac = ((sim.avgDamage * hits) / Math.max(1, defender.maxHp)) * ((mv.accuracy ?? 100) / 100);
    if (frac > worst) worst = frac;
  }
  return worst;
}

function bestOutgoingDamageFraction(
  attacker: BattlePokemonState,
  attackerSide: BattleState["ai"],
  defender: BattlePokemonState
): number {
  let best = 0;
  for (const mv of getLegalMoves(attacker)) {
    if (mv.category === "status" || mv.power <= 0) continue;
    const sim = simulateBattleMoveDamage(attacker, attackerSide, defender, mv, false);
    const hits = mv.hits ?? 1;
    const frac = ((sim.avgDamage * hits) / Math.max(1, defender.maxHp)) * ((mv.accuracy ?? 100) / 100);
    if (frac > best) best = frac;
  }
  return best;
}

/**
 * Radical Red–style Post-KO / Tactical Switch-In Scoring.
 * Scores every living bench member based on offensive threat, incoming resistance, HP, and speed.
 */
export function chooseBestAiSwitchIndex(
  state: BattleState,
  excludeActive = true
): number | null {
  const aiSide = state.ai;
  const playerActive = state.player.team[state.player.activeIndex];
  const candidates = aiSide.team
    .map((mon, idx) => ({ mon, idx }))
    .filter(({ mon, idx }) => !mon.fainted && (!excludeActive || idx !== aiSide.activeIndex));

  if (candidates.length === 0) return null;

  let bestScore = -Infinity;
  let tied: number[] = [];

  for (const { mon, idx } of candidates) {
    let score = 0;
    const hpRatio = mon.currentHp / Math.max(1, mon.maxHp);
    const outgoing = bestOutgoingDamageFraction(mon, aiSide, playerActive);
    const incoming = bestIncomingDamageFraction(playerActive, state.player, mon);
    const outspeeds = getEffectiveSpeed(mon, state.weather) > getEffectiveSpeed(playerActive, state.weather);

    // Reward strong offensive threat & clean resistance
    score += outgoing * 110;
    score -= incoming * 120;
    score += hpRatio * 35;

    if (outspeeds && outgoing >= 0.95) score += 70; // Revenge kill bonus
    else if (outspeeds) score += 18;

    // Penalize bringing in a mon that gets OHKO'd on entry
    if (incoming >= hpRatio * 0.95 && !outspeeds) score -= 90;

    // Slight bonus for Regenerator pivot survivability
    if (mon.abilitySlug === "regenerator" && hpRatio > 0.35) score += 10;

    if (score > bestScore + 1) {
      bestScore = score;
      tied = [idx];
    } else if (Math.abs(score - bestScore) <= 1) {
      tied.push(idx);
    }
  }

  return tied[Math.floor(Math.random() * tied.length)] ?? candidates[0].idx;
}

/**
 * Gen 3/4 + Pokémon Run & Bun + Radical Red inspired point-based scoring AI.
 * Base score = 100 per move, adjusted by damage brackets, KO checks, priority, setup, status & anti-abuse.
 */
function scoreMoveTrainerAi(
  state: BattleState,
  move: BattleMoveMeta,
  aiMon: BattlePokemonState,
  playerMon: BattlePokemonState,
  aiOutspeeds: boolean,
  playerWorstDmgFrac: number,
  antiAbuseRead: boolean
): number {
  let score = 100;
  const aiHpFrac = aiMon.currentHp / Math.max(1, aiMon.maxHp);
  const playerHpFrac = playerMon.currentHp / Math.max(1, playerMon.maxHp);

  const playerThreatensOhko = playerWorstDmgFrac >= aiHpFrac * 0.95;

  // --- Protect logic (Gliscor Toxic Orb / Alomomola Wish / Poison Heal stall) ---
  if (move.isProtect) {
    if (aiMon.protectStreak >= 1) return score - 120; // Don't spam consecutive Protect
    if (aiMon.itemId === "toxic-orb" && aiMon.status === "none") return score + 75;
    if (state.ai.wish && state.ai.wish.turnsLeft === 1 && aiHpFrac < 0.8) return score + 70;
    if (playerMon.status === "toxic" && aiHpFrac < 0.75) return score + 35;
    if (aiMon.abilitySlug === "poison-heal" && aiMon.status === "toxic" && aiHpFrac < 0.65) {
      return score + 25;
    }
    return score - 45;
  }

  // --- Wish / Recover ---
  if (move.healRatio) {
    if (aiHpFrac >= 0.88) return score - 90;
    if (aiHpFrac < 0.5 && !playerThreatensOhko) return score + 65;
    if (aiHpFrac < 0.4 && aiOutspeeds) return score + 75;
    if (playerThreatensOhko && !aiOutspeeds) return score - 50;
    return score + 10;
  }

  if (move.isWish) {
    if (state.ai.wish) return score - 100;
    if (aiHpFrac < 0.62 && !playerThreatensOhko) return score + 55;
    if (aiHpFrac < 0.45 && aiOutspeeds) return score + 30;
    return score - 25;
  }

  // --- Setup moves (Swords Dance, Nasty Plot, Calm Mind, Iron Defense) ---
  if (move.category === "status" && move.selfBoosts) {
    const entries = Object.entries(move.selfBoosts) as [keyof BattlePokemonState["stages"], number][];
    const maxed = entries.every(([k, d]) => (d > 0 ? aiMon.stages[k] >= 4 : true));
    if (maxed) return score - 100;
    if (playerThreatensOhko) return score - 80;
    if (aiHpFrac > 0.6 && playerWorstDmgFrac < 0.48) return score + 48;
    if (antiAbuseRead && aiHpFrac > 0.5) return score + 60; // Catch predicted player switch
    return score - 15;
  }

  // --- Status moves (Toxic) ---
  if (move.category === "status" && move.inflictStatus === "toxic") {
    if (
      playerMon.abilitySlug === "good-as-gold" ||
      playerMon.status !== "none" ||
      playerMon.types.includes("poison") ||
      playerMon.types.includes("steel")
    ) {
      return score - 200;
    }
    if (playerHpFrac > 0.6 && !playerThreatensOhko) return score + 38;
    return score - 20;
  }

  // --- Attacking moves (Run & Bun damage-bracket scoring) ---
  const sim = simulateBattleMoveDamage(aiMon, state.ai, playerMon, move, false, state.weather);
  if (sim.typeMultiplier === 0) return score - 250;

  const hits = move.hits ?? 1;
  const expectedDmg = sim.avgDamage * hits * ((move.accuracy ?? 100) / 100);
  const maxDmg = sim.maxDamage * hits;
  const expectedHpFrac = expectedDmg / Math.max(1, playerMon.maxHp);
  const isKo = maxDmg >= playerMon.currentHp;
  const isGuaranteedKo = sim.minDamage * hits >= playerMon.currentHp;

  // Damage bracket points (modeled on Run & Bun AI doc)
  score += expectedHpFrac * 95;
  if (sim.typeMultiplier > 1) score += 12;
  if (sim.typeMultiplier < 1) score -= 10;

  if (isGuaranteedKo) {
    score += 105;
  } else if (isKo) {
    score += 75;
  } else if (expectedDmg * 2 >= playerMon.currentHp) {
    score += 36;
  }

  // Priority move logic (Sucker Punch / Thunderclap)
  if (move.priority > 0) {
    if (!aiOutspeeds && isKo) {
      score += 55; // Crucial revenge/finish before being outsped
    } else if (playerThreatensOhko && !aiOutspeeds) {
      score += 40;
    } else if (move.requiresTargetAttack) {
      // Mindgame penalty when player is healthy/likely to click setup/status
      const playerHasStatus = playerMon.moves.some((m) => m.category === "status");
      if (playerHasStatus && !isKo) score -= 22;
    }
  }

  // Rapid Spin speed control when slower and can survive
  if (move.selfBoosts?.speed && move.selfBoosts.speed > 0 && !aiOutspeeds && !playerThreatensOhko) {
    score += 22;
  }

  // Knock Off high utility if target still holds an item
  if (move.knocksOff && playerMon.itemId && playerMon.itemId !== "none") {
    score += 24;
  }

  // Pivot bonus when AI is disadvantaged / slow pivot
  if (move.isPivot && (playerWorstDmgFrac > 0.45 || !aiOutspeeds)) {
    score += 18;
  }

  // Anti-abuse switch-read bonus: reward strong neutral/super-effective coverage or Knock Off
  if (antiAbuseRead && (move.knocksOff || move.isPivot)) {
    score += 35;
  }

  // Accuracy discipline (avoid risking a miss on an easy guaranteed KO)
  if (move.accuracy !== null && move.accuracy < 90 && !isKo) {
    score -= (100 - move.accuracy) * 0.4;
  }

  return score;
}

function chooseTrainerScoringAction(state: BattleState): BattleAction {
  const aiMon = state.ai.team[state.ai.activeIndex];
  const playerMon = state.player.team[state.player.activeIndex];
  const legalMoves = getLegalMoves(aiMon);
  const aiOutspeeds = getEffectiveSpeed(aiMon, state.weather) > getEffectiveSpeed(playerMon, state.weather);
  const playerWorstDmgFrac = bestIncomingDamageFraction(playerMon, state.player, aiMon);
  const aiHpFrac = aiMon.currentHp / Math.max(1, aiMon.maxHp);

  // Radical Red anti-abuse switch counter check
  const readChance =
    state.switchCounter >= 16 ? 0.5 : state.switchCounter >= 9 ? 0.25 : 0;
  const antiAbuseRead = readChance > 0 && Math.random() < readChance;

  // Score moves
  let bestMoveScore = -Infinity;
  let tiedMoves: BattleMoveMeta[] = [];

  for (const mv of legalMoves) {
    const sc = scoreMoveTrainerAi(
      state,
      mv,
      aiMon,
      playerMon,
      aiOutspeeds,
      playerWorstDmgFrac,
      antiAbuseRead
    );
    if (sc > bestMoveScore + 1.5) {
      bestMoveScore = sc;
      tiedMoves = [mv];
    } else if (Math.abs(sc - bestMoveScore) <= 1.5) {
      tiedMoves.push(mv);
    }
  }

  // Tactical voluntary switch if hopelessly walled or threatened with OHKO while doing little damage
  const canVoluntarySwitch =
    !aiMon.lockedMoveId && state.ai.team.filter((m) => !m.fainted).length > 1;
  if (canVoluntarySwitch && !antiAbuseRead) {
    const bestOutFrac = bestOutgoingDamageFraction(aiMon, state.ai, playerMon);
    if (
      playerWorstDmgFrac >= aiHpFrac * 0.9 &&
      !aiOutspeeds &&
      bestOutFrac < playerMon.currentHp / Math.max(1, playerMon.maxHp) * 0.6
    ) {
      const switchIdx = chooseBestAiSwitchIndex(state, true);
      if (switchIdx !== null) {
        const candidate = state.ai.team[switchIdx];
        const candidateIn = bestIncomingDamageFraction(playerMon, state.player, candidate);
        if (candidateIn < playerWorstDmgFrac * 0.55) {
          return { type: "switch", targetIndex: switchIdx };
        }
      }
    }
  }

  const chosen = tiedMoves[Math.floor(Math.random() * tiedMoves.length)] ?? legalMoves[0];
  return { type: "move", moveId: chosen.id };
}

/**
 * Expectimax / Probabilistic 1-turn lookahead AI (modeled on Foul Play / poke-env heuristics).
 * Evaluates expected board value across AI move × player's highest-scoring reply.
 */
function evaluateStaticValue(
  aiHpFrac: number,
  playerHpFrac: number,
  aiStageSum: number,
  playerStageSum: number,
  aiStatusPenalty: number,
  playerStatusBonus: number
): number {
  let val = (aiHpFrac - playerHpFrac) * 140;
  val += (aiStageSum - playerStageSum) * 14;
  val -= aiStatusPenalty;
  val += playerStatusBonus;
  if (playerHpFrac <= 0) val += 120;
  if (aiHpFrac <= 0) val -= 120;
  return val;
}

function chooseExpectimaxAction(state: BattleState): BattleAction {
  const aiMon = state.ai.team[state.ai.activeIndex];
  const playerMon = state.player.team[state.player.activeIndex];
  const legalMoves = getLegalMoves(aiMon);
  const playerMoves = getLegalMoves(playerMon);

  const stageSum = (m: BattlePokemonState) =>
    m.stages.attack +
    m.stages.defense +
    m.stages["special-attack"] +
    m.stages["special-defense"] +
    m.stages.speed;

  const statusWeight = (m: BattlePokemonState) => {
    if (m.status === "freeze") return 28;
    if (m.status === "toxic") return m.abilitySlug === "poison-heal" ? -20 : 22;
    if (m.status === "burn") return m.stats.attack > m.stats["special-attack"] ? 24 : 10;
    return 0;
  };

  // Determine player's top expected damage move (opponent modeling)
  let playerBestMove = playerMoves[0];
  let playerBestDmg = -1;
  for (const pm of playerMoves) {
    const sim = simulateBattleMoveDamage(playerMon, state.player, aiMon, pm, false, state.weather);
    const dmg = sim.avgDamage * (pm.hits ?? 1) * ((pm.accuracy ?? 100) / 100);
    if (dmg > playerBestDmg) {
      playerBestDmg = dmg;
      playerBestMove = pm;
    }
  }

  let bestAction: BattleAction = { type: "move", moveId: legalMoves[0].id };
  let bestVal = -Infinity;

  for (const mv of legalMoves) {
    const acc = (mv.accuracy ?? 100) / 100;
    const pAcc = (playerBestMove.accuracy ?? 100) / 100;
    const aiGoesFirst =
      mv.priority !== playerBestMove.priority
        ? mv.priority > playerBestMove.priority
        : getEffectiveSpeed(aiMon, state.weather) >= getEffectiveSpeed(playerMon, state.weather);

    let aiHp = aiMon.currentHp;
    let pHp = playerMon.currentHp;
    let aiStg = stageSum(aiMon);
    let pStg = stageSum(playerMon);
    let aiStatW = statusWeight(aiMon);
    let pStatW = statusWeight(playerMon);

    const applyAiEffect = () => {
      if (mv.isProtect) return;
      if (mv.healRatio) {
        aiHp = Math.min(aiMon.maxHp, aiHp + aiMon.maxHp * mv.healRatio);
      } else if (mv.isWish) {
        if (!state.ai.wish) aiHp = Math.min(aiMon.maxHp, aiHp + aiMon.maxHp * 0.32);
      } else if (mv.category === "status" && mv.selfBoosts) {
        const delta = Object.values(mv.selfBoosts).reduce((a, b) => a + (b ?? 0), 0);
        aiStg = Math.min(8, aiStg + delta);
      } else if (mv.category === "status" && mv.inflictStatus === "toxic") {
        if (
          playerMon.abilitySlug !== "good-as-gold" &&
          playerMon.status === "none" &&
          !playerMon.types.includes("poison") &&
          !playerMon.types.includes("steel")
        ) {
          pStatW += 22 * acc;
        }
      } else if (mv.category !== "status") {
        const sim = simulateBattleMoveDamage(aiMon, state.ai, playerMon, mv, false, state.weather);
        const dmg = sim.avgDamage * (mv.hits ?? 1) * acc;
        pHp = Math.max(0, pHp - dmg);
        if (mv.selfBoosts) {
          aiStg += Object.values(mv.selfBoosts).reduce((a, b) => a + (b ?? 0), 0) * 0.5;
        }
        if (mv.knocksOff && playerMon.itemId && playerMon.itemId !== "none") {
          pStatW += 8;
        }
      }
    };

    const applyPlayerEffect = () => {
      if (mv.isProtect && aiMon.protectStreak === 0) return;
      if (pHp <= 0) return;
      const dmg = Math.max(0, playerBestDmg) * (aiGoesFirst && pHp <= 0 ? 0 : 1);
      // Slight probability scaling for player reply
      aiHp = Math.max(0, aiHp - dmg * (pAcc > 0 ? 1 : 0));
    };

    if (aiGoesFirst) {
      applyAiEffect();
      applyPlayerEffect();
    } else {
      applyPlayerEffect();
      if (aiHp > 0) applyAiEffect();
    }

    const val = evaluateStaticValue(
      aiHp / Math.max(1, aiMon.maxHp),
      pHp / Math.max(1, playerMon.maxHp),
      aiStg,
      pStg,
      aiStatW,
      pStatW
    );

    if (val > bestVal) {
      bestVal = val;
      bestAction = { type: "move", moveId: mv.id };
    }
  }

  // Also consider switching if the expected value is awful and a healthy check exists
  if (bestVal < -55 && !aiMon.lockedMoveId && state.ai.team.filter((m) => !m.fainted).length > 1) {
    const switchIdx = chooseBestAiSwitchIndex(state, true);
    if (switchIdx !== null) {
      const cand = state.ai.team[switchIdx];
      const candIn = bestIncomingDamageFraction(playerMon, state.player, cand);
      const switchVal = evaluateStaticValue(
        Math.max(0, cand.currentHp / cand.maxHp - candIn),
        playerMon.currentHp / playerMon.maxHp,
        0,
        stageSum(playerMon),
        statusWeight(cand),
        statusWeight(playerMon)
      );
      if (switchVal > bestVal + 15) {
        return { type: "switch", targetIndex: switchIdx };
      }
    }
  }

  return bestAction;
}

export function chooseAiAction(
  state: BattleState,
  mode: BattleAiMode
): BattleAction {
  return mode === "expectimax"
    ? chooseExpectimaxAction(state)
    : chooseTrainerScoringAction(state);
}
