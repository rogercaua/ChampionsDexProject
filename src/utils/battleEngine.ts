import type { Language } from "../i18n/translations";
import type { PokemonBuildConfig, StatKey } from "../data/damageData";
import type { BattleMoveMeta, BattlePokemonState } from "../data/smogonTeams";
import { calculateDamage } from "./damageCalc";

export type BattleSide = "player" | "ai";
export type BattleWeather = "none" | "sun" | "rain" | "sand";

export type BattleAction =
  | { type: "move"; moveId: string }
  | { type: "switch"; targetIndex: number };

export type LogTone =
  | "neutral"
  | "player"
  | "ai"
  | "super"
  | "crit"
  | "heal"
  | "status"
  | "ko";

export interface BattleLogEntry {
  id: number;
  turn: number;
  text: string;
  tone: LogTone;
}

export interface WishState {
  turnsLeft: number;
  healAmount: number;
  sourceName: string;
}

export interface SideState {
  team: BattlePokemonState[];
  activeIndex: number;
  wish: WishState | null;
}

export type BattleVfxKind =
  | "beam"
  | "slash"
  | "bolt"
  | "wave"
  | "shard"
  | "orb"
  | "impact"
  | "buff"
  | "heal"
  | "protect"
  | "status-hit";

export interface BattleMoveVfxEvent {
  id: number;
  side: BattleSide;
  targetSide: BattleSide;
  attackerName: string;
  moveId: string;
  moveName: string;
  type: BattleMoveMeta["type"];
  category: BattleMoveMeta["category"];
  weather: BattleWeather;
  kind: BattleVfxKind;
  superEffective?: boolean;
  critical?: boolean;
}

export interface BattleState {
  turn: number;
  weather: BattleWeather;
  weatherTurns: number;
  player: SideState;
  ai: SideState;
  phase:
    | "playing"
    | "player_switch_required"
    | "player_win"
    | "ai_win";
  /** Radical Red–style anti-abuse switch counter (starts at 0, +3 on player switch, -1/turn, 0 on KO) */
  switchCounter: number;
  log: BattleLogEntry[];
  nextLogId: number;
  lastHitSide: BattleSide | null;
  lastAttackSide: BattleSide | null;
  lastHitNonce: number;
  lastMoveEvents: BattleMoveVfxEvent[];
}

export interface BattleBallEvent {
  id: number;
  side: BattleSide | "both";
  mode: "throw" | "recall";
}

export interface BattleTimelineStep {
  snapshot: BattleState;
  vfx: BattleMoveVfxEvent | null;
  hitSide: BattleSide | null;
  ballEvent?: BattleBallEvent | null;
  holdMs: number;
}

export interface TurnOutcome {
  state: BattleState;
  timeline: BattleTimelineStep[];
  aiNeedsPostKoSwitch: boolean;
  playerPivotTriggered: boolean;
}

const STAT_SHORT: Record<Language, Record<Exclude<StatKey, "hp">, string>> = {
  pt: {
    attack: "Atq",
    defense: "Def",
    "special-attack": "Atq.Esp",
    "special-defense": "Def.Esp",
    speed: "Vel",
  },
  en: {
    attack: "Atk",
    defense: "Def",
    "special-attack": "SpA",
    "special-defense": "SpD",
    speed: "Spe",
  },
  es: {
    attack: "Atq",
    defense: "Def",
    "special-attack": "At.Esp",
    "special-defense": "Df.Esp",
    speed: "Vel",
  },
  ja: {
    attack: "攻撃",
    defense: "防御",
    "special-attack": "特攻",
    "special-defense": "特防",
    speed: "素早",
  },
};

function clonePokemon(p: BattlePokemonState): BattlePokemonState {
  return {
    ...p,
    types: [...p.types],
    originalTypes: [...p.originalTypes],
    ivs: { ...p.ivs },
    evs: { ...p.evs },
    stats: { ...p.stats },
    moves: p.moves.map((m) => ({ ...m })),
    stages: { ...p.stages },
  };
}

export function cloneBattleState(s: BattleState): BattleState {
  return {
    ...s,
    player: {
      team: s.player.team.map(clonePokemon),
      activeIndex: s.player.activeIndex,
      wish: s.player.wish ? { ...s.player.wish } : null,
    },
    ai: {
      team: s.ai.team.map(clonePokemon),
      activeIndex: s.ai.activeIndex,
      wish: s.ai.wish ? { ...s.ai.wish } : null,
    },
    log: [...s.log],
    lastMoveEvents: [...s.lastMoveEvents],
  };
}

function classifyMoveVfx(move: BattleMoveMeta): BattleVfxKind {
  if (move.isProtect) return "protect";
  if (move.isWish || move.healRatio) return "heal";
  if (move.category === "status" && move.selfBoosts) return "buff";
  if (move.category === "status") return "status-hit";

  const id = move.id;
  if (
    move.isSlice ||
    ["kowtow-cleave", "ceaseless-edge", "razor-shell", "sacred-sword", "dragon-darts", "psychic-fangs", "play-rough", "iron-head", "ice-fang", "u-turn", "flip-turn", "knock-off", "acrobatics"].includes(id)
  ) {
    return "slash";
  }
  if (
    move.type === "electric" ||
    ["thunder", "thunderbolt", "thunderclap"].includes(id)
  ) {
    return "bolt";
  }
  if (
    ["earthquake", "surf", "lava-plume", "stone-edge", "bleakwind-storm", "hurricane", "heat-wave", "earth-power"].includes(id)
  ) {
    return "wave";
  }
  if (
    move.type === "ice" ||
    ["freeze-dry", "ice-beam", "ice-spinner", "ice-punch"].includes(id)
  ) {
    return "shard";
  }
  if (
    ["make-it-rain", "draco-meteor", "hydro-steam", "flamethrower", "pyro-ball", "dragon-pulse", "moonblast", "sludge-bomb", "psyshock", "mystical-fire", "weather-ball", "scald"].includes(id)
  ) {
    return "beam";
  }
  if (move.category === "special") return "orb";
  return "impact";
}

function addLog(
  state: BattleState,
  text: string,
  tone: LogTone = "neutral"
): void {
  state.log.push({
    id: state.nextLogId++,
    turn: state.turn,
    text,
    tone,
  });
  if (state.log.length > 80) {
    state.log = state.log.slice(state.log.length - 80);
  }
}

function stageMult(stage: number): number {
  const s = Math.max(-6, Math.min(6, stage));
  return s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
}

export function getHighestNonHpStat(p: BattlePokemonState): Exclude<StatKey, "hp"> {
  const order: Exclude<StatKey, "hp">[] = [
    "attack",
    "defense",
    "special-attack",
    "special-defense",
    "speed",
  ];
  let best: Exclude<StatKey, "hp"> = "attack";
  let bestVal = -1;
  for (const k of order) {
    if (p.stats[k] > bestVal) {
      bestVal = p.stats[k];
      best = k;
    }
  }
  return best;
}

export function getEffectiveSpeed(
  p: BattlePokemonState,
  weather: BattleWeather = "none"
): number {
  let spe = Math.floor(p.stats.speed * stageMult(p.stages.speed));
  if (
    (p.boosterActive || (weather === "sun" && p.abilitySlug === "protosynthesis")) &&
    getHighestNonHpStat(p) === "speed"
  ) {
    spe = Math.floor(spe * 1.5);
  }
  if (weather === "rain" && p.abilitySlug === "swift-swim") {
    spe *= 2;
  }
  if (weather === "sand" && p.abilitySlug === "sand-rush") {
    spe *= 2;
  }
  if (p.status === "paralyze") {
    spe = Math.floor(spe * 0.5);
  }
  return spe;
}

export function countFainted(side: SideState): number {
  return side.team.filter((p) => p.fainted).length;
}

export function countAlive(side: SideState): number {
  return side.team.filter((p) => !p.fainted).length;
}

function toCalcBuild(p: BattlePokemonState): PokemonBuildConfig {
  return {
    pokemonId: p.id,
    level: p.level,
    natureId: p.natureId,
    ivs: p.ivs,
    evs: p.evs,
    stages: {
      attack: p.stages.attack,
      defense: p.stages.defense,
      "special-attack": p.stages["special-attack"],
      "special-defense": p.stages["special-defense"],
      speed: p.stages.speed,
    },
    itemId: p.itemId ?? "none",
    abilitySlug: p.abilitySlug,
    burned: p.status === "burn",
    poisoned: p.status === "poison" || p.status === "toxic",
    moves: p.moves,
  };
}

/**
 * Estimates damage rolls including Supreme Overlord, Booster Energy, Sun/Rain/Sand, and Sharpness.
 */
export function simulateBattleMoveDamage(
  attacker: BattlePokemonState,
  attackerSide: SideState,
  defender: BattlePokemonState,
  move: BattleMoveMeta,
  critical = false,
  weather: BattleWeather = "none"
): {
  rolls: number[];
  minDamage: number;
  maxDamage: number;
  avgDamage: number;
  typeMultiplier: number;
} {
  if (move.category === "status" || move.power <= 0) {
    return {
      rolls: [0],
      minDamage: 0,
      maxDamage: 0,
      avgDamage: 0,
      typeMultiplier: 1,
    };
  }

  // Water Absorb immunity check
  if (move.type === "water" && defender.abilitySlug === "water-absorb") {
    return {
      rolls: [0],
      minDamage: 0,
      maxDamage: 0,
      avgDamage: 0,
      typeMultiplier: 0,
    };
  }

  const calcWeather = weather === "sand" ? "none" : weather;
  const res = calculateDamage(
    attacker.detail,
    toCalcBuild(attacker),
    defender.detail,
    toCalcBuild(defender),
    move,
    {
      critical,
      weather: calcWeather,
      reflect: false,
      lightScreen: false,
      championsMode: false,
    }
  );

  let extraMult = 1;
  if (attacker.abilitySlug === "supreme-overlord") {
    const faintedAllies = Math.min(5, countFainted(attackerSide));
    if (faintedAllies > 0) extraMult *= 1 + faintedAllies * 0.1;
  }

  const protoActive =
    attacker.boosterActive ||
    (weather === "sun" && attacker.abilitySlug === "protosynthesis");
  if (protoActive) {
    const best = getHighestNonHpStat(attacker);
    if (
      (move.category === "physical" && best === "attack") ||
      (move.category === "special" && best === "special-attack")
    ) {
      extraMult *= 1.3;
    }
  }

  const defProtoActive =
    defender.boosterActive ||
    (weather === "sun" && defender.abilitySlug === "protosynthesis");
  if (defProtoActive) {
    const best = getHighestNonHpStat(defender);
    if (
      (move.category === "physical" && best === "defense") ||
      (move.category === "special" && best === "special-defense")
    ) {
      extraMult /= 1.3;
    }
  }

  // Sandstorm grants 1.5x SpD to Rock-types
  if (
    weather === "sand" &&
    move.category === "special" &&
    defender.types.includes("rock")
  ) {
    extraMult /= 1.5;
  }

  // Sharpness boosts slicing moves
  if (attacker.abilitySlug === "sharpness" && move.isSlice) {
    extraMult *= 1.5;
  }

  // Knock Off 1.5x for items not tracked in static BATTLE_ITEMS
  if (
    move.knocksOff &&
    defender.itemId &&
    defender.itemId !== "none" &&
    ![
      "choice-band",
      "choice-specs",
      "life-orb",
      "expert-belt",
      "muscle-band",
      "wise-glasses",
      "assault-vest",
      "eviolite",
      "light-ball",
      "thick-club",
      "focus-sash",
    ].includes(defender.itemId)
  ) {
    extraMult *= 1.5;
  }

  // Vessel of Ruin reduces opposing Special Attack by 25%
  if (defender.abilitySlug === "vessel-of-ruin" && move.category === "special") {
    extraMult *= 0.75;
  }

  // Wellspring Mask grants 1.2x power to Ogerpon-Wellspring
  if (attacker.itemId === "wellspring-mask") {
    extraMult *= 1.2;
  }

  const rolls = res.rolls.map((r) =>
    Math.max(res.typeMultiplier === 0 ? 0 : 1, Math.floor(r * extraMult))
  );
  const minDamage = Math.min(...rolls);
  const maxDamage = Math.max(...rolls);
  const avgDamage = Math.round(rolls.reduce((a, b) => a + b, 0) / rolls.length);
  return {
    rolls,
    minDamage,
    maxDamage,
    avgDamage,
    typeMultiplier: res.typeMultiplier,
  };
}

export function triggerSwitchIn(
  state: BattleState,
  sideKey: BattleSide,
  lang: Language
): void {
  const side = state[sideKey];
  const oppSideKey: BattleSide = sideKey === "player" ? "ai" : "player";
  const p = side.team[side.activeIndex];
  const opp = state[oppSideKey].team[state[oppSideKey].activeIndex];
  if (!p || p.fainted) return;

  p.protectStreak = 0;
  p.lockedMoveId = null;
  p.types = [...p.originalTypes];
  p.detail = { ...p.detail, types: [...p.originalTypes] };
  p.stages = {
    attack: 0,
    defense: 0,
    "special-attack": 0,
    "special-defense": 0,
    speed: 0,
  };
  p.toxicCounter = p.status === "toxic" ? 1 : 0;

  // Weather-setting abilities
  if (p.abilitySlug === "drizzle") {
    state.weather = "rain";
    state.weatherTurns = p.itemId === "damp-rock" ? 8 : 5;
    addLog(
      state,
      lang === "pt"
        ? `${p.name} trouxe chuva forte (Drizzle)!`
        : lang === "es"
        ? `¡${p.name} invocó lluvia (Drizzle)!`
        : lang === "ja"
        ? `${p.name}のあめふらしで雨が降り始めた！`
        : `${p.name}'s Drizzle made it rain!`,
      "status"
    );
  } else if (p.abilitySlug === "drought") {
    state.weather = "sun";
    state.weatherTurns = p.itemId === "heat-rock" ? 8 : 5;
    addLog(
      state,
      lang === "pt"
        ? `${p.name} intensificou o sol (Drought)!`
        : lang === "es"
        ? `¡${p.name} intensificó el sol (Drought)!`
        : lang === "ja"
        ? `${p.name}のひでりで日差しが強くなった！`
        : `${p.name}'s Drought made the sunlight harsh!`,
      "status"
    );
  } else if (p.abilitySlug === "sand-stream") {
    state.weather = "sand";
    state.weatherTurns = p.itemId === "smooth-rock" ? 8 : 5;
    addLog(
      state,
      lang === "pt"
        ? `${p.name} invocou uma tempestade de areia!`
        : lang === "es"
        ? `¡${p.name} levantó una tormenta de arena!`
        : lang === "ja"
        ? `${p.name}のすなおこしで砂嵐が吹き始めた！`
        : `${p.name}'s Sand Stream kicked up a sandstorm!`,
      "status"
    );
  }

  // Intimidate (-1 Attack to opponent)
  if (p.abilitySlug === "intimidate" && opp && !opp.fainted) {
    const prev = opp.stages.attack;
    opp.stages.attack = Math.max(-6, prev - 1);
    if (opp.stages.attack !== prev) {
      addLog(
        state,
        lang === "pt"
          ? `${p.name} (Intimidate) reduziu o Ataque de ${opp.name}!`
          : lang === "es"
          ? `¡${p.name} (Intimidate) bajó el Ataque de ${opp.name}!`
          : lang === "ja"
          ? `${p.name}のいかくで${opp.name}の攻撃が下がった！`
          : `${p.name}'s Intimidate lowered ${opp.name}'s Attack!`,
        "status"
      );
    }
  }

  // Dauntless Shield (+1 Def once per battle)
  if (p.abilitySlug === "dauntless-shield" && !p.dauntlessShieldUsed) {
    p.dauntlessShieldUsed = true;
    p.stages.defense = Math.min(6, p.stages.defense + 1);
    addLog(
      state,
      lang === "pt"
        ? `${p.name} ativou Dauntless Shield (+1 Def)!`
        : lang === "es"
        ? `¡${p.name} activó Dauntless Shield (+1 Def)!`
        : lang === "ja"
        ? `${p.name}のふくつのたてで防御が上がった！`
        : `${p.name}'s Dauntless Shield raised Defense!`,
      "status"
    );
  }

  // Booster Energy consumes item to activate Protosynthesis (keep AI item name hidden!)
  if (
    p.itemId === "booster-energy" &&
    p.abilitySlug === "protosynthesis" &&
    state.weather !== "sun" &&
    !p.boosterActive
  ) {
    p.boosterActive = true;
    p.itemId = null;
    p.itemLabel = null;
    const best = getHighestNonHpStat(p);
    const statName = STAT_SHORT[lang][best];
    addLog(
      state,
      sideKey === "ai"
        ? lang === "pt"
          ? `${p.name} ativou Protosynthesis (${statName} ↑)!`
          : lang === "es"
          ? `¡${p.name} activó Protosynthesis (${statName} ↑)!`
          : lang === "ja"
          ? `${p.name}のこだいかっせいで${statName}が上昇！`
          : `${p.name}'s Protosynthesis boosted ${statName}!`
        : lang === "pt"
        ? `${p.name} usou Booster Energy (${statName} ↑)!`
        : lang === "es"
        ? `¡${p.name} usó Booster Energy (${statName} ↑)!`
        : lang === "ja"
        ? `${p.name}のブーストエナジーで${statName}が上昇！`
        : `${p.name}'s Booster Energy boosted ${statName}!`,
      "status"
    );
  }
}

export function performSwitch(
  state: BattleState,
  sideKey: BattleSide,
  targetIndex: number,
  lang: Language,
  isVoluntary: boolean
): void {
  const side = state[sideKey];
  const outgoing = side.team[side.activeIndex];
  const incoming = side.team[targetIndex];
  if (!incoming || incoming.fainted || targetIndex === side.activeIndex) return;

  if (outgoing && !outgoing.fainted) {
    if (outgoing.abilitySlug === "regenerator" && outgoing.currentHp < outgoing.maxHp) {
      const heal = Math.floor(outgoing.maxHp / 3);
      outgoing.currentHp = Math.min(outgoing.maxHp, outgoing.currentHp + heal);
      addLog(
        state,
        lang === "pt"
          ? `${outgoing.name} recuperou ${heal} HP com Regenerator.`
          : lang === "es"
          ? `${outgoing.name} recuperó ${heal} PS con Regenerator.`
          : lang === "ja"
          ? `${outgoing.name}はさいせいりょくでHPを${heal}回復！`
          : `${outgoing.name} restored ${heal} HP via Regenerator.`,
        "heal"
      );
    }
    outgoing.lockedMoveId = null;
    outgoing.protectStreak = 0;
    outgoing.boosterActive = false;
    outgoing.types = [...outgoing.originalTypes];
    outgoing.detail = { ...outgoing.detail, types: [...outgoing.originalTypes] };
  }

  side.activeIndex = targetIndex;

  if (isVoluntary && sideKey === "player") {
    state.switchCounter += 3;
  }

  addLog(
    state,
    lang === "pt"
      ? sideKey === "player"
        ? `Você enviou ${incoming.name}!`
        : `A IA enviou ${incoming.name}!`
      : lang === "es"
      ? sideKey === "player"
        ? `¡Enviaste a ${incoming.name}!`
        : `¡La IA envió a ${incoming.name}!`
      : lang === "ja"
      ? sideKey === "player"
        ? `${incoming.name}を繰り出した！`
        : `AIは${incoming.name}を繰り出した！`
      : sideKey === "player"
      ? `You sent out ${incoming.name}!`
      : `AI sent out ${incoming.name}!`,
    sideKey === "player" ? "player" : "ai"
  );

  triggerSwitchIn(state, sideKey, lang);
}

export function getLegalMoves(p: BattlePokemonState): BattleMoveMeta[] {
  const usable = p.moves.filter((m) => m.pp > 0);
  if (p.lockedMoveId) {
    const locked = usable.find((m) => m.id === p.lockedMoveId);
    if (locked) return [locked];
  }
  return usable.length > 0 ? usable : [p.moves[0]];
}

function applyStatBoosts(
  state: BattleState,
  target: BattlePokemonState,
  boosts: Partial<Record<Exclude<StatKey, "hp">, number>>,
  lang: Language
): void {
  const entries = Object.entries(boosts) as [Exclude<StatKey, "hp">, number][];
  for (const [stat, delta] of entries) {
    if (!delta) continue;
    const prev = target.stages[stat];
    const next = Math.max(-6, Math.min(6, prev + delta));
    target.stages[stat] = next;
    if (next !== prev) {
      const sign = delta > 0 ? `+${delta}` : `${delta}`;
      addLog(state, `${target.name}: ${STAT_SHORT[lang][stat]} ${sign}`, "status");
    }
  }
}

export function createInitialBattleState(
  playerTeam: BattlePokemonState[],
  aiTeam: BattlePokemonState[],
  lang: Language
): BattleState {
  const state: BattleState = {
    turn: 1,
    weather: "none",
    weatherTurns: 0,
    player: { team: playerTeam, activeIndex: 0, wish: null },
    ai: { team: aiTeam, activeIndex: 0, wish: null },
    phase: "playing",
    switchCounter: 0,
    log: [],
    nextLogId: 1,
    lastHitSide: null,
    lastAttackSide: null,
    lastHitNonce: 0,
    lastMoveEvents: [],
  };

  const p0 = playerTeam[0];
  const a0 = aiTeam[0];
  addLog(
    state,
    lang === "pt"
      ? `Batalha iniciada: ${p0.name} vs ${a0.name}!`
      : lang === "es"
      ? `¡Combate iniciado: ${p0.name} vs ${a0.name}!`
      : lang === "ja"
      ? `バトル開始：${p0.name} vs ${a0.name}！`
      : `Battle start: ${p0.name} vs ${a0.name}!`,
    "neutral"
  );

  triggerSwitchIn(state, "player", lang);
  triggerSwitchIn(state, "ai", lang);
  return state;
}

export function resolveBattleTurn(
  prevState: BattleState,
  playerAction: BattleAction,
  aiAction: BattleAction,
  lang: Language,
  pickAiPivot: (state: BattleState) => number | null
): TurnOutcome {
  const state = cloneBattleState(prevState);
  state.lastHitSide = null;
  state.lastAttackSide = null;
  state.lastMoveEvents = [];
  const timeline: BattleTimelineStep[] = [];
  const pushStep = (
    vfx: BattleMoveVfxEvent | null = null,
    hitSide: BattleSide | null = null,
    holdMs = 450,
    ballEvent: BattleBallEvent | null = null
  ) => {
    timeline.push({
      snapshot: cloneBattleState(state),
      vfx,
      hitSide,
      ballEvent,
      holdMs,
    });
  };
  const makeBall = (side: BattleSide | "both", mode: "throw" | "recall"): BattleBallEvent => {
    state.lastHitNonce += 1;
    return { id: state.lastHitNonce, side, mode };
  };
  const makeVfx = (
    side: BattleSide,
    targetSide: BattleSide,
    attackerName: string,
    move: BattleMoveMeta,
    extra?: { superEffective?: boolean; critical?: boolean; kindOverride?: BattleVfxKind }
  ): BattleMoveVfxEvent => {
    state.lastHitNonce += 1;
    const ev: BattleMoveVfxEvent = {
      id: state.lastHitNonce,
      side,
      targetSide,
      attackerName,
      moveId: move.id,
      moveName: move.displayName,
      type: move.type,
      category: move.category,
      weather: state.weather,
      kind: extra?.kindOverride ?? classifyMoveVfx(move),
      superEffective: extra?.superEffective,
      critical: extra?.critical,
    };
    state.lastMoveEvents.push(ev);
    return ev;
  };

  let playerPivotTriggered = false;
  let aiNeedsPostKoSwitch = false;
  const protectedThisTurn: Record<BattleSide, boolean> = {
    player: false,
    ai: false,
  };
  let flinchedSide: BattleSide | null = null;

  state.switchCounter = Math.max(0, state.switchCounter - 1);

  if (playerAction.type === "switch") {
    const outgoing = state.player.team[state.player.activeIndex];
    if (outgoing && !outgoing.fainted) {
      pushStep(null, null, 600, makeBall("player", "recall"));
    }
    performSwitch(state, "player", playerAction.targetIndex, lang, true);
    pushStep(null, null, 840, makeBall("player", "throw"));
  }
  if (aiAction.type === "switch") {
    const outgoing = state.ai.team[state.ai.activeIndex];
    if (outgoing && !outgoing.fainted) {
      pushStep(null, null, 600, makeBall("ai", "recall"));
    }
    performSwitch(state, "ai", aiAction.targetIndex, lang, true);
    pushStep(null, null, 840, makeBall("ai", "throw"));
  }

  interface QueuedMove {
    side: BattleSide;
    move: BattleMoveMeta;
    priority: number;
    speed: number;
  }

  const queue: QueuedMove[] = [];
  if (playerAction.type === "move") {
    const p = state.player.team[state.player.activeIndex];
    const move = p.moves.find((m) => m.id === playerAction.moveId) ?? p.moves[0];
    if (move) {
      queue.push({
        side: "player",
        move,
        priority: move.priority,
        speed: getEffectiveSpeed(p, state.weather),
      });
    }
  }
  if (aiAction.type === "move") {
    const a = state.ai.team[state.ai.activeIndex];
    const move = a.moves.find((m) => m.id === aiAction.moveId) ?? a.moves[0];
    if (move) {
      queue.push({
        side: "ai",
        move,
        priority: move.priority,
        speed: getEffectiveSpeed(a, state.weather),
      });
    }
  }

  queue.sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    if (b.speed !== a.speed) return b.speed - a.speed;
    return Math.random() < 0.5 ? -1 : 1;
  });

  const sideSelectedAttack = (side: BattleSide): boolean => {
    const action = side === "player" ? playerAction : aiAction;
    if (action.type !== "move") return false;
    const mon = state[side].team[state[side].activeIndex];
    const mv = mon.moves.find((m) => m.id === action.moveId);
    return Boolean(mv && mv.category !== "status");
  };

  for (let i = 0; i < queue.length; i++) {
    const entry = queue[i];
    const oppSide: BattleSide = entry.side === "player" ? "ai" : "player";
    const attacker = state[entry.side].team[state[entry.side].activeIndex];
    const defender = state[oppSide].team[state[oppSide].activeIndex];

    if (!attacker || attacker.fainted || !defender || defender.fainted) continue;

    if (!entry.move.isProtect) attacker.protectStreak = 0;

    if (flinchedSide === entry.side) {
      addLog(
        state,
        lang === "pt"
          ? `${attacker.name} vacilou e não agiu!`
          : lang === "es"
          ? `¡${attacker.name} retrocedió!`
          : lang === "ja"
          ? `${attacker.name}はひるんで動けない！`
          : `${attacker.name} flinched and couldn't move!`,
        "status"
      );
      pushStep(null, null, 480);
      continue;
    }

    if (attacker.status === "paralyze" && Math.random() < 0.25) {
      addLog(
        state,
        lang === "pt"
          ? `${attacker.name} está paralisado e não se moveu!`
          : lang === "es"
          ? `¡${attacker.name} está paralizado!`
          : lang === "ja"
          ? `${attacker.name}はしびれて動けない！`
          : `${attacker.name} is fully paralyzed!`,
        "status"
      );
      pushStep(null, null, 480);
      continue;
    }

    if (attacker.status === "freeze") {
      if (Math.random() < 0.2) {
        attacker.status = "none";
        addLog(
          state,
          lang === "pt" ? `${attacker.name} descongelou!` : `${attacker.name} thawed out!`,
          "status"
        );
      } else {
        addLog(
          state,
          lang === "pt" ? `${attacker.name} está congelado!` : `${attacker.name} is frozen solid!`,
          "status"
        );
        pushStep(null, null, 480);
        continue;
      }
    }

    const liveMove = attacker.moves.find((m) => m.id === entry.move.id);
    if (liveMove && liveMove.pp > 0) liveMove.pp -= 1;

    if (attacker.itemId === "choice-band" || attacker.itemId === "choice-specs") {
      attacker.lockedMoveId = entry.move.id;
    }

    // Libero changes type to move type before using
    if (attacker.abilitySlug === "libero" && entry.move.category !== "status") {
      attacker.types = [entry.move.type];
      attacker.detail = { ...attacker.detail, types: [entry.move.type] };
    }

    addLog(
      state,
      lang === "pt"
        ? `${attacker.name} usou ${entry.move.displayName}!`
        : lang === "es"
        ? `¡${attacker.name} usó ${entry.move.displayName}!`
        : lang === "ja"
        ? `${attacker.name}の ${entry.move.displayName}！`
        : `${attacker.name} used ${entry.move.displayName}!`,
      entry.side === "player" ? "player" : "ai"
    );

    if (entry.move.isProtect) {
      const successChance = 1 / Math.pow(2, attacker.protectStreak);
      if (Math.random() < successChance) {
        const vfx = makeVfx(entry.side, entry.side, attacker.name, entry.move, { kindOverride: "protect" });
        pushStep(vfx, null, 0);
        protectedThisTurn[entry.side] = true;
        attacker.protectStreak += 1;
        addLog(
          state,
          lang === "pt" ? `${attacker.name} se protegeu!` : `${attacker.name} protected itself!`,
          "status"
        );
        pushStep(null, null, 420);
      } else {
        attacker.protectStreak = 0;
        addLog(state, lang === "pt" ? "Mas falhou!" : "But it failed!", "neutral");
        pushStep(null, null, 420);
      }
      continue;
    }

    if (entry.move.requiresTargetAttack) {
      const oppHasYetToMove = i === 0 && queue.length === 2;
      if (!oppHasYetToMove || !sideSelectedAttack(oppSide)) {
        addLog(state, lang === "pt" ? "Mas falhou!" : "But it failed!", "neutral");
        pushStep(null, null, 420);
        continue;
      }
    }

    if (entry.move.isWish) {
      const vfx = makeVfx(entry.side, entry.side, attacker.name, entry.move, { kindOverride: "heal" });
      pushStep(vfx, null, 0);
      state[entry.side].wish = {
        turnsLeft: 2,
        healAmount: Math.floor(attacker.maxHp / 2),
        sourceName: attacker.name,
      };
      addLog(
        state,
        lang === "pt"
          ? `${attacker.name} fez um desejo (Wish)!`
          : `${attacker.name} made a wish!`,
        "heal"
      );
      pushStep(null, null, 420);
      continue;
    }

    if (entry.move.healRatio) {
      if (attacker.currentHp >= attacker.maxHp) {
        addLog(
          state,
          lang === "pt" ? `${attacker.name} já está com HP cheio.` : `${attacker.name}'s HP is full.`,
          "neutral"
        );
        pushStep(null, null, 420);
      } else {
        const vfx = makeVfx(entry.side, entry.side, attacker.name, entry.move, { kindOverride: "heal" });
        pushStep(vfx, null, 0);
        const ratio =
          entry.move.id === "moonlight" && state.weather === "sun"
            ? 0.66
            : entry.move.id === "moonlight" && state.weather !== "none"
            ? 0.25
            : entry.move.healRatio;
        const heal = Math.floor(attacker.maxHp * ratio);
        attacker.currentHp = Math.min(attacker.maxHp, attacker.currentHp + heal);
        addLog(
          state,
          lang === "pt"
            ? `${attacker.name} recuperou ${heal} HP!`
            : `${attacker.name} restored ${heal} HP!`,
          "heal"
        );
        pushStep(null, null, 440);
      }
      continue;
    }

    if (entry.move.category === "status" && entry.move.selfBoosts) {
      const vfx = makeVfx(entry.side, entry.side, attacker.name, entry.move, { kindOverride: "buff" });
      pushStep(vfx, null, 0);
      applyStatBoosts(state, attacker, entry.move.selfBoosts, lang);
      pushStep(null, null, 420);
      continue;
    }

    if (entry.move.category === "status" && entry.move.inflictStatus) {
      if (defender.abilitySlug === "good-as-gold" || defender.abilitySlug === "magic-bounce") {
        addLog(
          state,
          lang === "pt"
            ? `${defender.abilityName} bloqueou o golpe em ${defender.name}!`
            : `${defender.name}'s ${defender.abilityName} blocked it!`,
          "status"
        );
        pushStep(null, null, 460);
        continue;
      }
      if (protectedThisTurn[oppSide]) {
        addLog(
          state,
          lang === "pt" ? `${defender.name} se protegeu!` : `${defender.name} protected itself!`,
          "status"
        );
        pushStep(null, null, 440);
        continue;
      }
      if (
        entry.move.accuracy !== null &&
        !entry.move.neverMisses &&
        Math.random() * 100 > entry.move.accuracy
      ) {
        addLog(state, lang === "pt" ? "O golpe errou!" : "The attack missed!", "neutral");
        pushStep(null, null, 440);
        continue;
      }
      if (entry.move.inflictStatus === "toxic") {
        if (
          defender.status !== "none" ||
          defender.types.includes("poison") ||
          defender.types.includes("steel")
        ) {
          addLog(
            state,
            lang === "pt" ? `Não afetou ${defender.name}!` : `It doesn't affect ${defender.name}!`,
            "neutral"
          );
          pushStep(null, null, 440);
        } else {
          const vfx = makeVfx(entry.side, oppSide, attacker.name, entry.move, { kindOverride: "status-hit" });
          pushStep(vfx, null, 0);
          defender.status = "toxic";
          defender.toxicCounter = 1;
          addLog(
            state,
            lang === "pt"
              ? `${defender.name} foi gravemente envenenado!`
              : `${defender.name} was badly poisoned!`,
            "status"
          );
          pushStep(null, oppSide, 440);
        }
      } else if (entry.move.inflictStatus === "paralyze") {
        if (
          defender.status !== "none" ||
          defender.types.includes("electric") ||
          (entry.move.type === "electric" && defender.types.includes("ground"))
        ) {
          addLog(
            state,
            lang === "pt" ? `Não afetou ${defender.name}!` : `It doesn't affect ${defender.name}!`,
            "neutral"
          );
          pushStep(null, null, 440);
        } else {
          const vfx = makeVfx(entry.side, oppSide, attacker.name, entry.move, { kindOverride: "bolt" });
          pushStep(vfx, null, 0);
          defender.status = "paralyze";
          addLog(
            state,
            lang === "pt"
              ? `${defender.name} ficou paralisado!`
              : `${defender.name} was paralyzed!`,
            "status"
          );
          pushStep(null, oppSide, 440);
        }
      }
      continue;
    }

    if (entry.move.id === "taunt") {
      if (defender.abilitySlug === "good-as-gold" || defender.abilitySlug === "magic-bounce") {
        addLog(
          state,
          lang === "pt"
            ? `${defender.abilityName} bloqueou Taunt em ${defender.name}!`
            : `${defender.name}'s ${defender.abilityName} blocked Taunt!`,
          "status"
        );
        pushStep(null, null, 440);
      } else if (protectedThisTurn[oppSide]) {
        addLog(
          state,
          lang === "pt" ? `${defender.name} se protegeu!` : `${defender.name} protected itself!`,
          "status"
        );
        pushStep(null, null, 440);
      } else {
        const vfx = makeVfx(entry.side, oppSide, attacker.name, entry.move, { kindOverride: "status-hit" });
        pushStep(vfx, null, 0);
        addLog(
          state,
          lang === "pt"
            ? `${defender.name} caiu na provocação (Taunt)!`
            : `${defender.name} fell for the taunt!`,
          "status"
        );
        pushStep(null, oppSide, 440);
      }
      continue;
    }

    if (protectedThisTurn[oppSide]) {
      addLog(
        state,
        lang === "pt" ? `${defender.name} se protegeu do ataque!` : `${defender.name} protected itself!`,
        "status"
      );
      pushStep(null, null, 440);
      continue;
    }

    // Water Absorb check before accuracy
    if (entry.move.type === "water" && defender.abilitySlug === "water-absorb") {
      const heal = Math.floor(defender.maxHp * 0.25);
      defender.currentHp = Math.min(defender.maxHp, defender.currentHp + heal);
      addLog(
        state,
        lang === "pt"
          ? `${defender.name} (Water Absorb) recuperou ${heal} HP!`
          : `${defender.name}'s Water Absorb restored ${heal} HP!`,
        "heal"
      );
      pushStep(null, null, 460);
      continue;
    }

    // Hurricane & Thunder always hit in Rain
    const weatherAlwaysHit =
      state.weather === "rain" &&
      (entry.move.id === "hurricane" || entry.move.id === "thunder");

    if (
      !weatherAlwaysHit &&
      entry.move.accuracy !== null &&
      !entry.move.neverMisses &&
      Math.random() * 100 > entry.move.accuracy
    ) {
      addLog(state, lang === "pt" ? "O ataque errou!" : "The attack missed!", "neutral");
      pushStep(null, null, 440);
      continue;
    }

    // Pre-calculate damage rolls WITHOUT mutating defender HP yet,
    // so the move cast animation plays first and damage/log reveal right after the hit!
    const hitCount = entry.move.hits ?? 1;
    let totalDamage = 0;
    let anyCrit = false;
    let lastTypeMult = 1;
    let simHp = defender.currentHp;
    const hitDamages: number[] = [];

    for (let h = 0; h < hitCount; h++) {
      if (simHp <= 0) break;
      const isCrit = Math.random() < 1 / 24;
      if (isCrit) anyCrit = true;

      const dmgSim = simulateBattleMoveDamage(
        attacker,
        state[entry.side],
        defender,
        entry.move,
        isCrit,
        state.weather
      );
      lastTypeMult = dmgSim.typeMultiplier;
      if (dmgSim.typeMultiplier === 0) break;

      const rollDmg = dmgSim.rolls[Math.floor(Math.random() * dmgSim.rolls.length)];
      simHp = Math.max(0, simHp - rollDmg);
      hitDamages.push(rollDmg);
      totalDamage += rollDmg;
    }

    if (lastTypeMult === 0) {
      addLog(
        state,
        lang === "pt" ? `Não afetou ${defender.name}...` : `It doesn't affect ${defender.name}...`,
        "neutral"
      );
      pushStep(null, null, 440);
      continue;
    }

    // 1) Push CAST step: shows "Attacker used Move!" and plays Showdown FX BEFORE HP drops or damage logs appear
    const vfx = makeVfx(entry.side, oppSide, attacker.name, entry.move, {
      superEffective: lastTypeMult > 1,
      critical: anyCrit,
    });
    pushStep(vfx, null, 0);

    // 2) Now apply the hit damage, HP drop, and narration
    defender.currentHp = Math.max(0, defender.currentHp - totalDamage);
    state.lastAttackSide = entry.side;
    state.lastHitSide = oppSide;

    const actualHits = hitDamages.length || hitCount;
    const pct = Math.round((totalDamage / defender.maxHp) * 100);
    addLog(
      state,
      hitCount > 1
        ? `${defender.name}: −${totalDamage} HP (${pct}%) · ${actualHits}×`
        : `${defender.name}: −${totalDamage} HP (${pct}%)`,
      lastTypeMult > 1 ? "super" : "neutral"
    );

    if (anyCrit) {
      addLog(state, lang === "pt" ? "Acerto crítico!" : "A critical hit!", "crit");
    }
    if (lastTypeMult > 1) {
      addLog(state, lang === "pt" ? "Super efetivo!" : "It's super effective!", "super");
    } else if (lastTypeMult < 1) {
      addLog(
        state,
        lang === "pt" ? "Não é muito efetivo..." : "It's not very effective...",
        "neutral"
      );
    }

    // Drain moves (Horn Leech / Draining Kiss)
    if (entry.move.drainRatio && totalDamage > 0 && attacker.currentHp < attacker.maxHp) {
      const heal = Math.max(1, Math.floor(totalDamage * entry.move.drainRatio));
      attacker.currentHp = Math.min(attacker.maxHp, attacker.currentHp + heal);
      addLog(
        state,
        lang === "pt" ? `${attacker.name} drenou ${heal} HP!` : `${attacker.name} drained ${heal} HP!`,
        "heal"
      );
    }

    // Recoil moves (ignored by Magic Guard)
    if (
      entry.move.recoilRatio &&
      totalDamage > 0 &&
      attacker.abilitySlug !== "magic-guard"
    ) {
      const rec = Math.max(1, Math.floor(totalDamage * entry.move.recoilRatio));
      attacker.currentHp = Math.max(0, attacker.currentHp - rec);
      addLog(
        state,
        lang === "pt"
          ? `${attacker.name} sofreu ${rec} HP de recuo!`
          : `${attacker.name} took ${rec} recoil damage!`,
        "neutral"
      );
    }

    // Knock Off removes item (do not spoil AI's item name!)
    if (entry.move.knocksOff && defender.itemId && defender.itemId !== "none") {
      const removed = oppSide === "ai" ? (lang === "pt" ? "o item" : "its item") : (defender.itemLabel ?? defender.itemId);
      defender.itemId = null;
      defender.itemLabel = null;
      addLog(
        state,
        lang === "pt"
          ? `${attacker.name} derrubou ${removed} de ${defender.name}!`
          : `${attacker.name} knocked off ${defender.name}'s ${removed}!`,
        "status"
      );
    }

    // Rocky Helmet contact recoil (hide item name if opponent)
    if (
      entry.move.contact &&
      defender.itemId === "rocky-helmet" &&
      attacker.currentHp > 0 &&
      attacker.abilitySlug !== "magic-guard"
    ) {
      const chip = Math.max(1, Math.floor(attacker.maxHp / 6));
      attacker.currentHp = Math.max(0, attacker.currentHp - chip);
      addLog(
        state,
        oppSide === "ai"
          ? lang === "pt"
            ? `${attacker.name} sofreu ${chip} HP de dano de contato!`
            : `${attacker.name} took ${chip} contact damage!`
          : lang === "pt"
          ? `${attacker.name} sofreu ${chip} HP do Rocky Helmet!`
          : `${attacker.name} was hurt by Rocky Helmet (−${chip})!`,
        "neutral"
      );
    }

    // Static contact paralysis
    if (
      entry.move.contact &&
      defender.abilitySlug === "static" &&
      attacker.status === "none" &&
      !attacker.types.includes("electric") &&
      attacker.currentHp > 0 &&
      Math.random() < 0.3
    ) {
      attacker.status = "paralyze";
      addLog(
        state,
        lang === "pt"
          ? `Static paralisou ${attacker.name}!`
          : `Static paralyzed ${attacker.name}!`,
        "status"
      );
    }

    // Self boosts/drops after attack
    if (entry.move.selfBoosts && attacker.currentHp > 0) {
      applyStatBoosts(state, attacker, entry.move.selfBoosts, lang);
    }

    if (defender.currentHp <= 0) {
      defender.fainted = true;
      state.switchCounter = 0;
      addLog(
        state,
        lang === "pt" ? `${defender.name} desmaiou!` : `${defender.name} fainted!`,
        "ko"
      );
      if (oppSide === "ai") aiNeedsPostKoSwitch = true;
      pushStep(null, oppSide, 620);
      continue;
    }

    if (
      entry.move.targetBoosts &&
      Math.random() * 100 < (entry.move.targetBoostChance ?? 100)
    ) {
      applyStatBoosts(state, defender, entry.move.targetBoosts, lang);
    }

    if (
      entry.move.inflictStatus &&
      defender.status === "none" &&
      Math.random() * 100 < (entry.move.statusChance ?? 0)
    ) {
      const st = entry.move.inflictStatus;
      if (st === "burn" && !defender.types.includes("fire")) {
        defender.status = "burn";
        addLog(state, lang === "pt" ? `${defender.name} foi queimado!` : `${defender.name} was burned!`, "status");
      } else if (st === "freeze" && !defender.types.includes("ice")) {
        defender.status = "freeze";
        addLog(state, lang === "pt" ? `${defender.name} foi congelado!` : `${defender.name} was frozen!`, "status");
      } else if (st === "toxic" && !defender.types.includes("poison") && !defender.types.includes("steel")) {
        defender.status = "toxic";
        defender.toxicCounter = 1;
        addLog(state, lang === "pt" ? `${defender.name} foi envenenado!` : `${defender.name} was badly poisoned!`, "status");
      } else if (st === "paralyze" && !defender.types.includes("electric")) {
        defender.status = "paralyze";
        addLog(state, lang === "pt" ? `${defender.name} ficou paralisado!` : `${defender.name} was paralyzed!`, "status");
      }
    }

    if (
      entry.move.flinchChance &&
      i === 0 &&
      Math.random() * 100 < entry.move.flinchChance
    ) {
      flinchedSide = oppSide;
    }

    if (entry.move.isPivot && !attacker.fainted && countAlive(state[entry.side]) > 1) {
      if (entry.side === "ai") {
        pushStep(null, oppSide, 480);
        const nextIdx = pickAiPivot(state);
        if (nextIdx !== null) {
          pushStep(null, null, 600, makeBall("ai", "recall"));
          performSwitch(state, "ai", nextIdx, lang, false);
          pushStep(null, null, 840, makeBall("ai", "throw"));
        }
        continue;
      } else {
        playerPivotTriggered = true;
      }
    }

    // Push post-hit DAMAGE / EFFECT snapshot after move animation finishes
    pushStep(null, oppSide, 500);
  }

  for (const sideKey of ["player", "ai"] as BattleSide[]) {
    const mon = state[sideKey].team[state[sideKey].activeIndex];
    if (mon && !mon.fainted && mon.currentHp <= 0) {
      mon.fainted = true;
      state.switchCounter = 0;
      addLog(state, lang === "pt" ? `${mon.name} desmaiou!` : `${mon.name} fainted!`, "ko");
      if (sideKey === "ai") aiNeedsPostKoSwitch = true;
    }
  }

  // End-of-turn weather, Wish, passive heal, status damage
  for (const sideKey of ["player", "ai"] as BattleSide[]) {
    const side = state[sideKey];
    const mon = side.team[side.activeIndex];

    if (side.wish) {
      side.wish.turnsLeft -= 1;
      if (side.wish.turnsLeft <= 0) {
        const wishAmt = side.wish.healAmount;
        side.wish = null;
        if (mon && !mon.fainted && mon.currentHp < mon.maxHp) {
          mon.currentHp = Math.min(mon.maxHp, mon.currentHp + wishAmt);
          addLog(
            state,
            lang === "pt"
              ? `Wish curou ${mon.name} em ${wishAmt} HP!`
              : `Wish restored ${wishAmt} HP to ${mon.name}!`,
            "heal"
          );
        }
      }
    }

    if (!mon || mon.fainted) continue;

    // Sandstorm chip damage (immune: Rock/Ground/Steel/Magic Guard)
    if (
      state.weather === "sand" &&
      mon.abilitySlug !== "magic-guard" &&
      !mon.types.includes("rock") &&
      !mon.types.includes("ground") &&
      !mon.types.includes("steel")
    ) {
      const sandDmg = Math.max(1, Math.floor(mon.maxHp / 16));
      mon.currentHp = Math.max(0, mon.currentHp - sandDmg);
      addLog(
        state,
        lang === "pt"
          ? `${mon.name} sofreu ${sandDmg} HP da tempestade de areia.`
          : `${mon.name} took ${sandDmg} sandstorm damage.`,
        "neutral"
      );
    }

    // Leftovers (do not show AI item name)
    if (mon.itemId === "leftovers" && mon.currentHp < mon.maxHp) {
      const heal = Math.max(1, Math.floor(mon.maxHp / 16));
      mon.currentHp = Math.min(mon.maxHp, mon.currentHp + heal);
      addLog(
        state,
        sideKey === "ai"
          ? `${mon.name}: +${heal} HP`
          : `${mon.name}: +${heal} HP (Leftovers)`,
        "heal"
      );
    }

    if (mon.status === "toxic" || mon.status === "poison") {
      if (mon.abilitySlug === "poison-heal") {
        if (mon.currentHp < mon.maxHp) {
          const heal = Math.max(1, Math.floor(mon.maxHp / 8));
          mon.currentHp = Math.min(mon.maxHp, mon.currentHp + heal);
          addLog(state, `${mon.name}: +${heal} HP (Poison Heal)`, "heal");
        }
      } else if (mon.abilitySlug !== "magic-guard") {
        const frac = mon.status === "toxic" ? Math.min(15, Math.max(1, mon.toxicCounter)) / 16 : 1 / 8;
        const dmg = Math.max(1, Math.floor(mon.maxHp * frac));
        mon.currentHp = Math.max(0, mon.currentHp - dmg);
        if (mon.status === "toxic") mon.toxicCounter += 1;
        addLog(
          state,
          lang === "pt"
            ? `${mon.name} sofreu ${dmg} HP de veneno.`
            : `${mon.name} took ${dmg} poison damage.`,
          "status"
        );
      }
    } else if (mon.status === "burn" && mon.abilitySlug !== "magic-guard") {
      const dmg = Math.max(1, Math.floor(mon.maxHp / 16));
      mon.currentHp = Math.max(0, mon.currentHp - dmg);
      addLog(
        state,
        lang === "pt"
          ? `${mon.name} sofreu ${dmg} HP de queimadura.`
          : `${mon.name} took ${dmg} burn damage.`,
        "status"
      );
    }

    // Toxic Orb trigger (hide AI item name!)
    if (
      mon.itemId === "toxic-orb" &&
      mon.status === "none" &&
      !mon.fainted &&
      mon.currentHp > 0
    ) {
      mon.status = "toxic";
      mon.toxicCounter = 1;
      addLog(
        state,
        sideKey === "ai"
          ? lang === "pt"
            ? `${mon.name} ficou gravemente envenenado!`
            : `${mon.name} was badly poisoned!`
          : lang === "pt"
          ? `${mon.name} foi gravemente envenenado pelo Toxic Orb!`
          : `${mon.name} was badly poisoned by its Toxic Orb!`,
        "status"
      );
    }

    if (mon.currentHp <= 0 && !mon.fainted) {
      mon.fainted = true;
      state.switchCounter = 0;
      addLog(state, lang === "pt" ? `${mon.name} desmaiou!` : `${mon.name} fainted!`, "ko");
      if (sideKey === "ai") aiNeedsPostKoSwitch = true;
    }
  }

  // Weather turn countdown
  if (state.weather !== "none") {
    state.weatherTurns -= 1;
    if (state.weatherTurns <= 0) {
      state.weather = "none";
      addLog(
        state,
        lang === "pt" ? "O clima voltou ao normal." : "The weather returned to normal.",
        "neutral"
      );
    }
  }

  const playerAlive = countAlive(state.player);
  const aiAlive = countAlive(state.ai);

  if (aiAlive === 0) {
    state.phase = "player_win";
    aiNeedsPostKoSwitch = false;
    playerPivotTriggered = false;
  } else if (playerAlive === 0) {
    state.phase = "ai_win";
    aiNeedsPostKoSwitch = false;
    playerPivotTriggered = false;
  } else {
    state.turn += 1;
    const playerFainted = state.player.team[state.player.activeIndex].fainted;
    if (playerFainted || playerPivotTriggered) {
      state.phase = "player_switch_required";
    } else {
      state.phase = "playing";
    }
  }

  // Final end-of-turn snapshot (Wish, Sandstorm, Leftovers, Poison/Burn, Toxic Orb, Weather end, Turn++)
  pushStep(null, null, 0);

  return { state, timeline, aiNeedsPostKoSwitch, playerPivotTriggered };
}
