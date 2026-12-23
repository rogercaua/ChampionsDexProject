import type { Language } from "../i18n/translations";
import type { PokemonMoveData } from "./damageData";

export interface ChampionsAbilityOverride {
  slug: string;
  patchLabel: string;
  summary: Record<Language, string>;
  /** Optional short tag for the calculator / UI badge */
  badge?: Record<Language, string>;
}

export interface ChampionsMoveOverride {
  slug: string;
  patchLabel: string;
  power?: number;
  accuracy?: number | null;
  pp?: number;
  mainlinePower?: number;
  mainlineAccuracy?: number | null;
  mainlinePp?: number;
  note?: Record<Language, string>;
}

/**
 * Verified ability changes in Pokémon Champions (through Version 1.3.0 / Regulation M-D, Dec 2026).
 * Sourced from Serebii.net (updatedabilities.shtml / patch.shtml), Bulbapedia & official patch notes.
 */
export const CHAMPIONS_ABILITY_OVERRIDES: Record<string, ChampionsAbilityOverride> = {
  "toxic-boost": {
    slug: "toxic-boost",
    patchLabel: "Champions v1.3.0",
    summary: {
      pt: "Dobra o poder (2.0× / +100%) dos golpes físicos quando o Pokémon está envenenado ou gravemente envenenado (nos jogos principais era 1.5× / +50%).",
      en: "Doubles the power (2.0× / +100%) of physical moves while the Pokémon is poisoned or badly poisoned (buffed from 1.5× / +50% in mainline games).",
      es: "Duplica la potencia (2.0× / +100%) de los movimientos físicos cuando está envenenado o gravemente envenenado (en los juegos principales era 1.5× / +50%).",
      ja: "どく・もうどく状態のとき、物理技の威力が2.0倍（+100%）になる（本編では1.5倍）。",
    },
    badge: {
      pt: "2.0× no Champions",
      en: "2.0× in Champions",
      es: "2.0× en Champions",
      ja: "Championsで2.0倍",
    },
  },
  "unseen-fist": {
    slug: "unseen-fist",
    patchLabel: "Champions v1.3.0",
    summary: {
      pt: "Golpes de contato ignoram Protect/Detect, mas causam apenas 25% do dano normal contra o alvo protegido (nos jogos principais causava 100%).",
      en: "Contact moves bypass Protect/Detect, but deal only 25% of normal damage through protection (reduced from 100% in mainline games).",
      es: "Los movimientos de contacto atraviesan Protección/Detección, pero infligen solo el 25% del daño normal (antes 100%).",
      ja: "接触技がまもる等を貫通するが、与えるダメージは通常の25%に軽減される（本編では100%）。",
    },
    badge: {
      pt: "25% em Protect",
      en: "25% vs Protect",
      es: "25% vs Protección",
      ja: "まもる貫通25%",
    },
  },
  "run-away": {
    slug: "run-away",
    patchLabel: "Champions v1.3.0",
    summary: {
      pt: "Agora funciona em batalha: ignora efeitos que impediriam o Pokémon de trocar ou ser substituído.",
      en: "Now works actively in battle: ignores trapping effects that prevent the Pokémon from switching out or being replaced.",
      es: "Ahora funciona en combate: ignora efectos que impiden cambiar o reemplazar al Pokémon.",
      ja: "対戦中でも発動するようになり、交代や入れ替えを封じる効果を無視する。",
    },
    badge: {
      pt: "Ativa em batalha",
      en: "Active in battle",
      es: "Activa en combate",
      ja: "対戦中も有効",
    },
  },
  healer: {
    slug: "healer",
    patchLabel: "Champions v1.3.0",
    summary: {
      pt: "Tem 50% de chance (antes 30%) de curar o problema de status de um aliado ao final de cada turno.",
      en: "Now has a 50% chance (up from 30%) to cure an ally's status condition at the end of each turn.",
      es: "Ahora tiene un 50% de probabilidad (antes 30%) de curar el estado alterado de un aliado cada turno.",
      ja: "毎ターン終了時に味方の状態異常を治す確率が50%に上昇（本編では30%）。",
    },
    badge: {
      pt: "50% de chance",
      en: "50% chance",
      es: "50% prob.",
      ja: "確率50%",
    },
  },
  "flash-fire": {
    slug: "flash-fire",
    patchLabel: "Patch 1.3.0",
    summary: {
      pt: "Imune a golpes de Fogo; ao ser atingido, recebe o status Fire Boost (+50% em Fogo), que agora persiste mesmo após Mega Evoluir.",
      en: "Immune to Fire-type moves; when hit, grants the Fire Boost status (+50% Fire power), which now persists even after Mega Evolution.",
      es: "Inmune a Fuego; al recibir un golpe de Fuego otorga Fire Boost (+50% en Fuego), que ahora persiste tras Megaevolucionar.",
      ja: "ほのお技を無効化し「炎強化」状態になる。メガシンカしてもこの効果が維持される。",
    },
    badge: {
      pt: "Persiste na Mega",
      en: "Persists on Mega",
      es: "Persiste en Mega",
      ja: "メガ後も継続",
    },
  },
  stalwart: {
    slug: "stalwart",
    patchLabel: "Patch 1.3.0",
    summary: {
      pt: "Ignora habilidades e golpes que redirecionam ataques e agora também ignora Substitute do alvo.",
      en: "Ignores abilities and moves that redirect attacks, and now also ignores the target's Substitute.",
      es: "Ignora habilidades y movimientos que redirigen ataques y ahora también ignora Sustituto.",
      ja: "攻撃を引き寄せる特性や技に加え、相手の身代わり（みがわり）も無視する。",
    },
    badge: {
      pt: "Ignora Substitute",
      en: "Ignores Substitute",
      es: "Ignora Sustituto",
      ja: "みがわり貫通",
    },
  },
  intimidate: {
    slug: "intimidate",
    patchLabel: "Champions v1.3.0",
    summary: {
      pt: "Ao entrar em campo, reduz o Ataque de ambos os oponentes simultaneamente em batalhas em dupla.",
      en: "Upon entering battle, lowers both opposing Pokémon's Attack simultaneously in Double Battles.",
      es: "Al entrar al combate, reduce el Ataque de ambos oponentes simultáneamente en combates dobles.",
      ja: "登場時、ダブルバトルでは相手2匹の攻撃を同時に1段階下げる。",
    },
  },
};

/**
 * Verified move balance overrides in Pokémon Champions (through Version 1.3.0 / Regulation M-D).
 * Compares Champions values against mainline Scarlet & Violet (PokéAPI) values.
 */
export const CHAMPIONS_MOVE_OVERRIDES: Record<string, ChampionsMoveOverride> = {
  // === Patch 1.3.0 (Dec 2, 2026) ===
  "rock-slide": {
    slug: "rock-slide",
    patchLabel: "1.3.0",
    accuracy: 95,
    mainlineAccuracy: 90,
    note: {
      pt: "Precisão 90% → 95%; recuo (flinch) 30% → 20%",
      en: "Accuracy 90% → 95%; flinch 30% → 20%",
      es: "Precisión 90% → 95%; retroceso 30% → 20%",
      ja: "命中 90% → 95% / ひるみ 30% → 20%",
    },
  },
  screech: {
    slug: "screech",
    patchLabel: "1.3.0",
    accuracy: 100,
    mainlineAccuracy: 85,
  },
  "metal-sound": {
    slug: "metal-sound",
    patchLabel: "1.3.0",
    accuracy: 100,
    mainlineAccuracy: 85,
  },
  "steel-wing": {
    slug: "steel-wing",
    patchLabel: "1.3.0",
    accuracy: 100,
    mainlineAccuracy: 90,
  },
  "frost-breath": {
    slug: "frost-breath",
    patchLabel: "1.3.0",
    accuracy: 100,
    mainlineAccuracy: 90,
  },

  // === Patch 1.2.0 (Sep 9, 2026) ===
  wish: {
    slug: "wish",
    patchLabel: "1.2.0",
    pp: 8,
    mainlinePp: 12,
  },
  "strength-sap": {
    slug: "strength-sap",
    patchLabel: "1.2.0",
    pp: 8,
    mainlinePp: 12,
  },

  // === Base Pokémon Champions Move Rebalances (vs. Scarlet & Violet) ===
  "astral-barrage": {
    slug: "astral-barrage",
    patchLabel: "Champions",
    power: 110,
    mainlinePower: 120,
  },
  "blood-moon": {
    slug: "blood-moon",
    patchLabel: "Champions",
    power: 130,
    mainlinePower: 140,
  },
  "bolt-beak": {
    slug: "bolt-beak",
    patchLabel: "Champions",
    power: 80,
    mainlinePower: 85,
  },
  "fishious-rend": {
    slug: "fishious-rend",
    patchLabel: "Champions",
    power: 80,
    mainlinePower: 85,
  },
  "mist-ball": {
    slug: "mist-ball",
    patchLabel: "Champions",
    power: 70,
    mainlinePower: 95,
  },
  "anchor-shot": {
    slug: "anchor-shot",
    patchLabel: "Champions",
    power: 90,
    mainlinePower: 80,
  },
  "apple-acid": {
    slug: "apple-acid",
    patchLabel: "Champions",
    power: 90,
    mainlinePower: 80,
  },
  "beak-blast": {
    slug: "beak-blast",
    patchLabel: "Champions",
    power: 120,
    mainlinePower: 100,
    pp: 8,
    mainlinePp: 16,
  },
  "bone-rush": {
    slug: "bone-rush",
    patchLabel: "Champions",
    power: 30,
    mainlinePower: 25,
  },
  "clangorous-soul": {
    slug: "clangorous-soul",
    patchLabel: "Champions",
    accuracy: null,
    mainlineAccuracy: 100,
    note: {
      pt: "Nunca erra (antes 100%)",
      en: "Never misses (was 100%)",
      es: "Nunca falla (antes 100%)",
      ja: "必中化（本編100%）",
    },
  },
  "dragon-hammer": {
    slug: "dragon-hammer",
    patchLabel: "Champions",
    power: 100,
    mainlinePower: 90,
  },
  "fire-lash": {
    slug: "fire-lash",
    patchLabel: "Champions",
    power: 90,
    mainlinePower: 80,
  },
  "first-impression": {
    slug: "first-impression",
    patchLabel: "Champions",
    power: 100,
    mainlinePower: 90,
  },
  "gear-grind": {
    slug: "gear-grind",
    patchLabel: "Champions",
    power: 60,
    mainlinePower: 50,
    accuracy: 90,
    mainlineAccuracy: 85,
  },
  "grav-apple": {
    slug: "grav-apple",
    patchLabel: "Champions",
    power: 90,
    mainlinePower: 80,
  },
  "hyper-drill": {
    slug: "hyper-drill",
    patchLabel: "Champions",
    power: 120,
    mainlinePower: 100,
  },
  "infernal-parade": {
    slug: "infernal-parade",
    patchLabel: "Champions",
    power: 65,
    mainlinePower: 60,
  },
  "psyshield-bash": {
    slug: "psyshield-bash",
    patchLabel: "Champions",
    power: 90,
    mainlinePower: 70,
  },
  "spirit-shackle": {
    slug: "spirit-shackle",
    patchLabel: "Champions",
    power: 90,
    mainlinePower: 80,
  },
  "trop-kick": {
    slug: "trop-kick",
    patchLabel: "Champions",
    power: 85,
    mainlinePower: 70,
  },
  "baneful-bunker": {
    slug: "baneful-bunker",
    patchLabel: "Champions",
    pp: 8,
    mainlinePp: 12,
  },
  "salt-cure": {
    slug: "salt-cure",
    patchLabel: "Champions",
    note: {
      pt: "Dano residual: 1/16 HP/turno (1/8 contra Água/Aço)",
      en: "Residual damage: 1/16 max HP/turn (1/8 vs Water/Steel)",
      es: "Daño residual: 1/16 PS/turno (1/8 vs Agua/Acero)",
      ja: "スリップダメージ：毎ターン1/16（水・鋼は1/8）",
    },
  },
  "toxic-thread": {
    slug: "toxic-thread",
    patchLabel: "Champions",
    note: {
      pt: "Reduz Velocidade em 2 estágios (antes 1)",
      en: "Lowers Speed by 2 stages (was 1)",
      es: "Reduce Velocidad en 2 niveles (antes 1)",
      ja: "素早さを2段階下げる（本編1段階）",
    },
  },
};

export function getChampionsMoveOverride(slug: string): ChampionsMoveOverride | undefined {
  return CHAMPIONS_MOVE_OVERRIDES[slug.toLowerCase().trim()];
}

export function getChampionsAbilityOverride(
  slug: string
): ChampionsAbilityOverride | undefined {
  return CHAMPIONS_ABILITY_OVERRIDES[slug.toLowerCase().trim()];
}

/**
 * Returns a move with Pokémon Champions v1.3.0 power/accuracy applied when championsMode is enabled.
 */
export function resolveMoveForMode(
  move: PokemonMoveData,
  championsMode: boolean
): PokemonMoveData & { championsPatched?: boolean; patchLabel?: string } {
  if (!championsMode || move.isCustom) return move;
  const override = getChampionsMoveOverride(move.name);
  if (!override) return move;

  const hasPowerChange = override.power !== undefined && override.power !== move.power;
  const hasAccChange =
    override.accuracy !== undefined && override.accuracy !== move.accuracy;

  if (!hasPowerChange && !hasAccChange && !override.note) {
    return move;
  }

  return {
    ...move,
    power: override.power !== undefined ? override.power : move.power,
    accuracy: override.accuracy !== undefined ? override.accuracy : move.accuracy,
    championsPatched: true,
    patchLabel: override.patchLabel,
  };
}
