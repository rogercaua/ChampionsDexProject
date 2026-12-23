import {
  getChampionsMoveOverride,
  resolveMoveForMode,
} from "../data/championsOverrides";
import { getMoveEffectMeta } from "../data/moveEffects";
import { computeTypeMultiplier } from "../data/pokemonConstants";
import {
  BATTLE_ITEMS,
  NATURES,
  type PokemonBuildConfig,
  type PokemonMoveData,
  type StatKey,
  type StatValues,
} from "../data/damageData";
import type { PokemonDetail, PokemonTypeKey } from "../types/pokemon";

export function getNatureMultiplier(natureId: string, stat: StatKey): number {
  if (stat === "hp") return 1;
  const nature = NATURES.find((n) => n.id === natureId);
  if (!nature) return 1;
  if (nature.plus === stat) return 1.1;
  if (nature.minus === stat) return 0.9;
  return 1;
}

export function calculateFinalStat(
  stat: StatKey,
  base: number,
  iv: number,
  ev: number,
  level: number,
  natureId: string,
  pokemonId?: number
): number {
  const clampedIv = Math.max(0, Math.min(31, Math.floor(iv || 0)));
  const clampedEv = Math.max(0, Math.min(252, Math.floor(ev || 0)));
  const clampedLevel = Math.max(1, Math.min(100, Math.floor(level || 50)));

  if (stat === "hp") {
    // Shedinja always has 1 HP
    if (pokemonId === 292) return 1;
    return (
      Math.floor(((2 * base + clampedIv + Math.floor(clampedEv / 4)) * clampedLevel) / 100) +
      clampedLevel +
      10
    );
  }

  const raw =
    Math.floor(((2 * base + clampedIv + Math.floor(clampedEv / 4)) * clampedLevel) / 100) + 5;
  return Math.floor(raw * getNatureMultiplier(natureId, stat));
}

export function computeAllFinalStats(
  detail: PokemonDetail,
  build: PokemonBuildConfig
): StatValues {
  const baseMap: Record<StatKey, number> = {
    hp: 0,
    attack: 0,
    defense: 0,
    "special-attack": 0,
    "special-defense": 0,
    speed: 0,
  };
  for (const s of detail.stats) {
    if (s.key in baseMap) {
      baseMap[s.key as StatKey] = s.value;
    }
  }

  return {
    hp: calculateFinalStat("hp", baseMap.hp, build.ivs.hp, build.evs.hp, build.level, build.natureId, detail.id),
    attack: calculateFinalStat("attack", baseMap.attack, build.ivs.attack, build.evs.attack, build.level, build.natureId),
    defense: calculateFinalStat("defense", baseMap.defense, build.ivs.defense, build.evs.defense, build.level, build.natureId),
    "special-attack": calculateFinalStat(
      "special-attack",
      baseMap["special-attack"],
      build.ivs["special-attack"],
      build.evs["special-attack"],
      build.level,
      build.natureId
    ),
    "special-defense": calculateFinalStat(
      "special-defense",
      baseMap["special-defense"],
      build.ivs["special-defense"],
      build.evs["special-defense"],
      build.level,
      build.natureId
    ),
    speed: calculateFinalStat("speed", baseMap.speed, build.ivs.speed, build.evs.speed, build.level, build.natureId),
  };
}

function applyStage(statValue: number, stage: number): number {
  const s = Math.max(-6, Math.min(6, stage));
  if (s >= 0) return Math.floor((statValue * (2 + s)) / 2);
  return Math.floor((statValue * 2) / (2 - s));
}

export type WeatherCondition = "none" | "sun" | "rain";

export interface BattleConditions {
  critical: boolean;
  weather: WeatherCondition;
  reflect: boolean;
  lightScreen: boolean;
  championsMode?: boolean;
}

export interface DamageResult {
  rolls: number[];
  minDamage: number;
  maxDamage: number;
  minPercent: number;
  maxPercent: number;
  defenderMaxHp: number;
  typeMultiplier: number;
  isStab: boolean;
  hitsToKO: string;
  ohkoChance: number;
  focusSashTriggered: boolean;
  tags: string[];
  errorNote?: string;
}

function computeAdjustedTypeMultiplier(
  moveName: string,
  moveType: PokemonTypeKey,
  defenderTypes: PokemonTypeKey[]
): number {
  const key = moveName.toLowerCase().trim();
  if (key === "freeze-dry") {
    return defenderTypes.reduce((mult, defType) => {
      if (defType === "water") return mult * 2;
      return mult * computeTypeMultiplier(moveType, [defType]);
    }, 1);
  }
  if (key === "flying-press") {
    return (
      computeTypeMultiplier("fighting", defenderTypes) *
      computeTypeMultiplier("flying", defenderTypes)
    );
  }
  return computeTypeMultiplier(moveType, defenderTypes);
}

export function calculateDamage(
  attacker: PokemonDetail,
  attackerBuild: PokemonBuildConfig,
  defender: PokemonDetail,
  defenderBuild: PokemonBuildConfig,
  move: PokemonMoveData,
  conditions: BattleConditions
): DamageResult {
  const defenderStats = computeAllFinalStats(defender, defenderBuild);
  const attackerStats = computeAllFinalStats(attacker, attackerBuild);
  const defenderMaxHp = defenderStats.hp;

  const championsMode = Boolean(conditions.championsMode);
  const effectiveMove = resolveMoveForMode(move, championsMode);
  const moveKey = effectiveMove.name.toLowerCase().trim();
  const effectMeta = getMoveEffectMeta(moveKey);
  const attackerAbility = attackerBuild.abilitySlug ?? attacker.abilities[0]?.slug ?? "";
  const level = Math.max(1, Math.min(100, attackerBuild.level));

  // Fixed / % HP / OHKO moves (checked before base power <= 0 return!)
  if (
    effectMeta?.isOhko ||
    effectMeta?.fixedLevelDamage ||
    effectMeta?.fixedDamage ||
    effectMeta?.percentTargetHp
  ) {
    const typeMult = computeAdjustedTypeMultiplier(
      moveKey,
      effectiveMove.type,
      defender.types
    );
    if (typeMult === 0) {
      return {
        rolls: Array(16).fill(0),
        minDamage: 0,
        maxDamage: 0,
        minPercent: 0,
        maxPercent: 0,
        defenderMaxHp,
        typeMultiplier: 0,
        isStab: false,
        hitsToKO: "0×",
        ohkoChance: 0,
        focusSashTriggered: false,
        tags: ["0×"],
      };
    }

    let exactDamage = 0;
    const specialTags: string[] = [];
    if (effectMeta.isOhko) {
      exactDamage = defenderMaxHp;
      specialTags.push("OHKO");
    } else if (effectMeta.fixedLevelDamage) {
      exactDamage = level;
      specialTags.push(`Nv. ${level}`);
    } else if (effectMeta.fixedDamage) {
      exactDamage = effectMeta.fixedDamage;
      specialTags.push(`${effectMeta.fixedDamage} fixo`);
    } else if (effectMeta.percentTargetHp) {
      exactDamage = Math.max(1, Math.floor(defenderMaxHp * effectMeta.percentTargetHp));
      specialTags.push(`${Math.round(effectMeta.percentTargetHp * 100)}% HP`);
    }

    const focusSashTriggered =
      defenderBuild.itemId === "focus-sash" && exactDamage >= defenderMaxHp;
    if (focusSashTriggered) {
      exactDamage = Math.max(0, defenderMaxHp - 1);
      specialTags.push("Focus Sash");
    }
    const pct = Number(((exactDamage / defenderMaxHp) * 100).toFixed(1));
    const isKO = exactDamage >= defenderMaxHp;
    return {
      rolls: Array(16).fill(exactDamage),
      minDamage: exactDamage,
      maxDamage: exactDamage,
      minPercent: pct,
      maxPercent: pct,
      defenderMaxHp,
      typeMultiplier: 1,
      isStab: false,
      hitsToKO: isKO
        ? "OHKO"
        : `${Math.ceil(defenderMaxHp / Math.max(1, exactDamage))}HKO`,
      ohkoChance: isKO ? 100 : 0,
      focusSashTriggered,
      tags: specialTags,
    };
  }

  let movePower = effectiveMove.power;
  if (effectiveMove.category === "status" || movePower <= 0) {
    return {
      rolls: Array(16).fill(0),
      minDamage: 0,
      maxDamage: 0,
      minPercent: 0,
      maxPercent: 0,
      defenderMaxHp,
      typeMultiplier: 1,
      isStab: false,
      hitsToKO: "—",
      ohkoChance: 0,
      focusSashTriggered: false,
      tags: [],
    };
  }

  const tags: string[] = [];
  if (effectiveMove.championsPatched) {
    tags.push(`Patch ${effectiveMove.patchLabel ?? "Champions"}`);
  }

  // Dynamic move type (e.g. Weather Ball)
  let moveType: PokemonTypeKey = effectiveMove.type;
  if (moveKey === "weather-ball") {
    if (conditions.weather === "sun") {
      moveType = "fire";
      movePower *= 2;
      tags.push("Weather Ball (Fogo 100)");
    } else if (conditions.weather === "rain") {
      moveType = "water";
      movePower *= 2;
      tags.push("Weather Ball (Água 100)");
    }
  }

  // Conditional move power modifiers
  if (moveKey === "facade" && (attackerBuild.burned || attackerBuild.poisoned)) {
    movePower *= 2;
    tags.push("Facade 2×");
  }
  if (moveKey === "acrobatics" && attackerBuild.itemId === "none") {
    movePower *= 2;
    tags.push("Acrobatics 2×");
  }
  if (moveKey === "knock-off" && defenderBuild.itemId !== "none") {
    movePower = Math.floor(movePower * 1.5);
    tags.push("Knock Off 1.5×");
  }
  if (
    (moveKey === "solar-beam" || moveKey === "solar-blade") &&
    conditions.weather === "rain"
  ) {
    movePower = Math.floor(movePower * 0.5);
    tags.push("Rain 0.5×");
  }

  // Type effectiveness (with Freeze-Dry & Flying Press support)
  const typeMultiplier = computeAdjustedTypeMultiplier(
    moveKey,
    moveType,
    defender.types
  );
  if (typeMultiplier === 0) {
    return {
      rolls: Array(16).fill(0),
      minDamage: 0,
      maxDamage: 0,
      minPercent: 0,
      maxPercent: 0,
      defenderMaxHp,
      typeMultiplier: 0,
      isStab: attacker.types.includes(moveType),
      hitsToKO: "0×",
      ohkoChance: 0,
      focusSashTriggered: false,
      tags: ["0×"],
    };
  }
  if (moveKey === "freeze-dry" && defender.types.includes("water")) {
    tags.push("Freeze-Dry vs Água 2×");
  }

  const isPhysical = effectiveMove.category === "physical";
  const isCritical = conditions.critical || Boolean(effectMeta?.alwaysCrit);
  if (effectMeta?.alwaysCrit && !conditions.critical) {
    tags.push("Crítico garantido");
  }

  // Choose offensive and defensive stats (Body Press, Psyshock, Foul Play)
  let atkStat: number;
  let atkStage: number;
  if (effectMeta?.usesUserDef) {
    atkStat = attackerStats.defense;
    atkStage = attackerBuild.stages.defense;
    tags.push("Usa Defesa");
  } else if (effectMeta?.usesTargetAtk) {
    atkStat = defenderStats.attack;
    atkStage = defenderBuild.stages.attack;
    tags.push("Usa Atq. do alvo");
  } else {
    atkStat = isPhysical ? attackerStats.attack : attackerStats["special-attack"];
    atkStage = isPhysical
      ? attackerBuild.stages.attack
      : attackerBuild.stages["special-attack"];
  }

  let defStat: number;
  let defStage: number;
  if (effectMeta?.targetsPhysDef) {
    defStat = defenderStats.defense;
    defStage = defenderBuild.stages.defense;
    tags.push("Alvo: Defesa física");
  } else {
    defStat = isPhysical ? defenderStats.defense : defenderStats["special-defense"];
    defStage = isPhysical
      ? defenderBuild.stages.defense
      : defenderBuild.stages["special-defense"];
  }

  // Critical hits ignore negative atk stages and positive def stages
  atkStat = applyStage(atkStat, isCritical && atkStage < 0 ? 0 : atkStage);
  defStat = applyStage(defStat, isCritical && defStage > 0 ? 0 : defStage);

  // Attacker offensive ability modifiers
  let abilityPowerMod = 1;
  if (
    isPhysical &&
    !effectMeta?.usesUserDef &&
    (attackerAbility === "huge-power" || attackerAbility === "pure-power")
  ) {
    atkStat = Math.floor(atkStat * 2);
    tags.push(attackerAbility === "huge-power" ? "Huge Power 2×" : "Pure Power 2×");
  }
  if (
    isPhysical &&
    attackerAbility === "guts" &&
    (attackerBuild.burned || attackerBuild.poisoned)
  ) {
    atkStat = Math.floor(atkStat * 1.5);
    tags.push("Guts 1.5×");
  }
  if (isPhysical && attackerAbility === "toxic-boost" && attackerBuild.poisoned) {
    const toxicMult = championsMode ? 2 : 1.5;
    abilityPowerMod *= toxicMult;
    tags.push(championsMode ? "Toxic Boost 2.0×" : "Toxic Boost 1.5×");
  }
  if (!isPhysical && attackerAbility === "flare-boost" && attackerBuild.burned) {
    abilityPowerMod *= 1.5;
    tags.push("Flare Boost 1.5×");
  }
  if (attackerAbility === "technician" && movePower <= 60) {
    abilityPowerMod *= 1.5;
    tags.push("Technician 1.5×");
  }
  if (attackerAbility === "iron-fist" && effectMeta?.isPunch) {
    abilityPowerMod *= 1.2;
    tags.push("Iron Fist 1.2×");
  }
  if (attackerAbility === "strong-jaw" && effectMeta?.isBite) {
    abilityPowerMod *= 1.5;
    tags.push("Strong Jaw 1.5×");
  }
  if (attackerAbility === "sharpness" && effectMeta?.isSlice) {
    abilityPowerMod *= 1.5;
    tags.push("Sharpness 1.5×");
  }
  if (attackerAbility === "mega-launcher" && effectMeta?.isPulse) {
    abilityPowerMod *= 1.5;
    tags.push("Mega Launcher 1.5×");
  }
  if (attackerAbility === "reckless" && effectMeta?.isRecoil) {
    abilityPowerMod *= 1.2;
    tags.push("Reckless 1.2×");
  }
  if (
    attackerAbility === "sheer-force" &&
    effectiveMove.effectChance &&
    effectiveMove.effectChance > 0
  ) {
    abilityPowerMod *= 1.3;
    tags.push("Sheer Force 1.3×");
  }
  if (attackerAbility === "water-bubble" && moveType === "water") {
    atkStat = Math.floor(atkStat * 2);
    tags.push("Water Bubble 2×");
  }
  if (attackerAbility === "steelworker" && moveType === "steel") {
    abilityPowerMod *= 1.5;
    tags.push("Steelworker 1.5×");
  }
  if (attackerAbility === "rocky-payload" && moveType === "rock") {
    abilityPowerMod *= 1.5;
    tags.push("Rocky Payload 1.5×");
  }
  if (attackerAbility === "transistor" && moveType === "electric") {
    abilityPowerMod *= 1.3;
    tags.push("Transistor 1.3×");
  }
  if (attackerAbility === "dragons-maw" && moveType === "dragon") {
    abilityPowerMod *= 1.5;
    tags.push("Dragon's Maw 1.5×");
  }

  // Attacker stat-modifying items
  if (isPhysical && attackerBuild.itemId === "choice-band") {
    atkStat = Math.floor(atkStat * 1.5);
    tags.push("Choice Band 1.5×");
  } else if (!isPhysical && attackerBuild.itemId === "choice-specs") {
    atkStat = Math.floor(atkStat * 1.5);
    tags.push("Choice Specs 1.5×");
  }
  if (attackerBuild.itemId === "light-ball" && attacker.id === 25) {
    atkStat = Math.floor(atkStat * 2);
    tags.push("Light Ball 2×");
  }
  if (
    isPhysical &&
    attackerBuild.itemId === "thick-club" &&
    (attacker.id === 104 || attacker.id === 105)
  ) {
    atkStat = Math.floor(atkStat * 2);
    tags.push("Thick Club 2×");
  }

  // Defender stat-modifying items
  if (
    !isPhysical &&
    !effectMeta?.targetsPhysDef &&
    defenderBuild.itemId === "assault-vest"
  ) {
    defStat = Math.floor(defStat * 1.5);
    tags.push("Assault Vest 1.5×");
  }
  if (defenderBuild.itemId === "eviolite") {
    defStat = Math.floor(defStat * 1.5);
    tags.push("Eviolite 1.5×");
  }

  // Weather modifier
  let weatherMod = 1;
  if (conditions.weather === "sun") {
    if (moveType === "fire") {
      weatherMod = 1.5;
      tags.push("Sun 1.5×");
    } else if (moveKey === "hydro-steam") {
      weatherMod = 1.5;
      tags.push("Hydro Steam (Sun 1.5×)");
    } else if (moveType === "water") {
      weatherMod = 0.5;
      tags.push("Sun 0.5×");
    }
  } else if (conditions.weather === "rain") {
    if (moveType === "water") {
      weatherMod = 1.5;
      tags.push("Rain 1.5×");
    } else if (moveType === "fire") {
      weatherMod = 0.5;
      tags.push("Rain 0.5×");
    }
  }

  // STAB (Adaptability upgrades 1.5× -> 2.0×)
  const isStab = attacker.types.includes(moveType);
  const stabMod = isStab ? (attackerAbility === "adaptability" ? 2 : 1.5) : 1;
  if (isStab) tags.push(attackerAbility === "adaptability" ? "STAB 2.0×" : "STAB 1.5×");

  // Critical hit
  const critMod = isCritical ? 1.5 : 1;
  if (isCritical && !effectMeta?.alwaysCrit) tags.push("Crit 1.5×");

  // Burn halves physical damage (ignored by Guts & Facade)
  const burnMod =
    isPhysical &&
    attackerBuild.burned &&
    attackerAbility !== "guts" &&
    moveKey !== "facade"
      ? 0.5
      : 1;
  if (burnMod === 0.5) tags.push("Burn 0.5×");

  // Screens (ignored on critical hits & screen-breaking moves)
  let screenMod = 1;
  if (effectMeta?.breaksScreens && (conditions.reflect || conditions.lightScreen)) {
    tags.push("Quebra barreiras");
  } else if (!isCritical) {
    if (isPhysical && conditions.reflect) {
      screenMod = 0.5;
      tags.push("Reflect 0.5×");
    } else if (!isPhysical && conditions.lightScreen) {
      screenMod = 0.5;
      tags.push("Light Screen 0.5×");
    }
  }

  // Damage-boosting attacker items
  let itemDmgMod = 1;
  const attackerItem = BATTLE_ITEMS.find((i) => i.id === attackerBuild.itemId);
  if (attackerBuild.itemId === "life-orb") {
    itemDmgMod = 1.3;
    tags.push("Life Orb 1.3×");
  } else if (attackerBuild.itemId === "expert-belt" && typeMultiplier > 1) {
    itemDmgMod = 1.2;
    tags.push("Expert Belt 1.2×");
  } else if (attackerBuild.itemId === "muscle-band" && isPhysical) {
    itemDmgMod = 1.1;
    tags.push("Muscle Band 1.1×");
  } else if (attackerBuild.itemId === "wise-glasses" && !isPhysical) {
    itemDmgMod = 1.1;
    tags.push("Wise Glasses 1.1×");
  } else if (attackerItem?.typeBoost === moveType) {
    itemDmgMod = 1.2;
    tags.push(`${attackerItem.name} 1.2×`);
  }

  const calcRollsForPower = (bp: number): number[] => {
    const effPower = Math.max(1, Math.floor(bp * abilityPowerMod));
    const baseDmg =
      Math.floor(
        Math.floor(
          (Math.floor((2 * level) / 5 + 2) * effPower * atkStat) /
            Math.max(1, defStat)
        ) / 50
      ) + 2;
    const out: number[] = [];
    for (let r = 85; r <= 100; r++) {
      let dmg = baseDmg;
      dmg = Math.floor(dmg * weatherMod);
      dmg = Math.floor(dmg * critMod);
      dmg = Math.floor((dmg * r) / 100);
      dmg = Math.floor(dmg * stabMod);
      dmg = Math.floor(dmg * typeMultiplier);
      dmg = Math.floor(dmg * burnMod);
      dmg = Math.floor(dmg * screenMod);
      dmg = Math.floor(dmg * itemDmgMod);
      out.push(Math.max(1, dmg));
    }
    return out;
  };

  let rolls: number[];
  if (effectMeta?.scalingHits && effectMeta.scalingHits.length > 0) {
    // e.g. Triple Axel (20 + 40 + 60)
    rolls = Array(16).fill(0);
    for (const hitBp of effectMeta.scalingHits) {
      const hitRolls = calcRollsForPower(hitBp);
      rolls = rolls.map((sum, idx) => sum + hitRolls[idx]);
    }
    tags.push(`${effectMeta.scalingHits.join("+")} (${effectMeta.scalingHits.length} hits)`);
  } else if (effectMeta?.hits) {
    const [rawMin, rawMax] = effectMeta.hits;
    const isVariable = rawMin !== rawMax;
    const minHits = isVariable && attackerAbility === "skill-link" ? rawMax : rawMin;
    const maxHits = rawMax;
    const singleRolls = calcRollsForPower(movePower);
    rolls = singleRolls.map((d, idx) =>
      idx === 15 ? d * maxHits : d * (isVariable ? Math.round((minHits + maxHits) / 2) : minHits)
    );
    // Guarantee roll[0] reflects minHits and roll[15] reflects maxHits
    rolls[0] = singleRolls[0] * minHits;
    rolls[15] = singleRolls[15] * maxHits;
    tags.push(
      minHits === maxHits
        ? `${minHits} hits`
        : `${minHits}–${maxHits} hits${attackerAbility === "skill-link" ? " (Skill Link)" : ""}`
    );
  } else {
    rolls = calcRollsForPower(movePower);
  }

  // Focus Sash only stops single-hit KO (multi-hit breaks Focus Sash)
  const isMultiHit = Boolean(effectMeta?.hits || effectMeta?.scalingHits);
  const focusSashTriggered =
    !isMultiHit &&
    defenderBuild.itemId === "focus-sash" &&
    rolls[rolls.length - 1] >= defenderMaxHp;

  const adjustedRolls = focusSashTriggered
    ? rolls.map((d) => Math.min(d, Math.max(0, defenderMaxHp - 1)))
    : rolls;

  const minDamage = adjustedRolls[0];
  const maxDamage = adjustedRolls[adjustedRolls.length - 1];
  const minPercent = Number(((minDamage / defenderMaxHp) * 100).toFixed(1));
  const maxPercent = Number(((maxDamage / defenderMaxHp) * 100).toFixed(1));

  // Add drain / recoil tags based on actual estimated damage
  if (effectMeta?.drainRatio) {
    const healMin = Math.max(1, Math.floor(minDamage * effectMeta.drainRatio));
    const healMax = Math.max(1, Math.floor(maxDamage * effectMeta.drainRatio));
    tags.push(`Cura: ${healMin}–${healMax} HP`);
  }
  if (effectMeta?.recoilRatio) {
    const recMin = Math.max(1, Math.floor(Math.min(minDamage, defenderMaxHp) * effectMeta.recoilRatio));
    const recMax = Math.max(1, Math.floor(Math.min(maxDamage, defenderMaxHp) * effectMeta.recoilRatio));
    tags.push(`Recuo: ${recMin}–${recMax} HP`);
  }

  // Secondary effect chance tag (reflecting Champions overrides e.g. Rock Slide 20% flinch)
  const champOverride = championsMode ? getChampionsMoveOverride(moveKey) : undefined;
  if (champOverride?.slug === "rock-slide") {
    tags.push("Flinch 20%");
  } else if (
    effectiveMove.effectChance &&
    effectiveMove.effectChance > 0 &&
    attackerAbility !== "sheer-force"
  ) {
    tags.push(`Efeito ${effectiveMove.effectChance}%`);
  }

  const koRolls = adjustedRolls.filter((d) => d >= defenderMaxHp).length;
  const ohkoChance = Number(((koRolls / 16) * 100).toFixed(1));

  let hitsToKO = "—";
  if (koRolls === 16) {
    hitsToKO = "OHKO";
  } else if (koRolls > 0) {
    hitsToKO = `${ohkoChance}% OHKO`;
  } else if (minDamage * 2 >= defenderMaxHp) {
    hitsToKO = "2HKO";
  } else if (maxDamage * 2 >= defenderMaxHp) {
    hitsToKO = "2HKO?";
  } else if (minDamage * 3 >= defenderMaxHp) {
    hitsToKO = "3HKO";
  } else if (maxDamage * 3 >= defenderMaxHp) {
    hitsToKO = "3HKO?";
  } else if (minDamage * 4 >= defenderMaxHp) {
    hitsToKO = "4HKO";
  } else {
    const est = Math.ceil(defenderMaxHp / Math.max(1, maxDamage));
    hitsToKO = `${est}HKO+`;
  }

  if (focusSashTriggered) {
    tags.push("Focus Sash");
  }

  return {
    rolls: adjustedRolls,
    minDamage,
    maxDamage,
    minPercent,
    maxPercent,
    defenderMaxHp,
    typeMultiplier,
    isStab,
    hitsToKO,
    ohkoChance,
    focusSashTriggered,
    tags,
  };
}
