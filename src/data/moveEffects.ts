import type { Language } from "../i18n/translations";

export interface MoveEffectMeta {
  /** Min/max hits for multi-hit moves (e.g. 2-5 for Bullet Seed, 2-2 for Dual Wingbeat) */
  hits?: [number, number];
  /** Scaling hits (e.g. Triple Axel: 20, 40, 60; Triple Kick: 10, 20, 30) */
  scalingHits?: number[];
  /** Always lands a critical hit */
  alwaysCrit?: boolean;
  /** Drain fraction of damage dealt (e.g. 0.5 for Giga Drain, 0.75 for Draining Kiss) */
  drainRatio?: number;
  /** Recoil fraction of damage dealt (e.g. 0.333 for Flare Blitz, 0.25 for Wild Charge, 0.5 for Head Smash) */
  recoilRatio?: number;
  /** Ignores Reflect & Light Screen */
  breaksScreens?: boolean;
  /** Uses attacker's Defense instead of Attack (Body Press) */
  usesUserDef?: boolean;
  /** Uses target's Defense instead of Sp. Def (Psyshock, Psystrike, Secret Sword) */
  targetsPhysDef?: boolean;
  /** Uses target's Attack instead of attacker's (Foul Play) */
  usesTargetAtk?: boolean;
  /** Fixed damage equals attacker's level (Seismic Toss, Night Shade) */
  fixedLevelDamage?: boolean;
  /** Exact fixed damage (Dragon Rage = 40, Sonic Boom = 20) */
  fixedDamage?: number;
  /** Percentage of target's max HP (Super Fang = 0.5) */
  percentTargetHp?: number;
  /** One-hit KO move */
  isOhko?: boolean;
  /** Ability synergy categories */
  isPunch?: boolean;
  isBite?: boolean;
  isSlice?: boolean;
  isPulse?: boolean;
  isRecoil?: boolean;
  /** Short secondary effect text when known */
  summary?: Record<Language, string>;
}

/**
 * Curated competitive extra-effect metadata for commonly used moves.
 * Powers both the Damage Calculator formula AND instant hover tooltip summaries.
 */
export const MOVE_EFFECTS: Record<string, MoveEffectMeta> = {
  // === Multi-hit (2–5 hits) ===
  "bullet-seed": {
    hits: [2, 5],
    summary: {
      pt: "Acerta de 2 a 5 vezes (5× garantido com Skill Link).",
      en: "Hits 2–5 times (always 5× with Skill Link).",
      es: "Golpea de 2 a 5 veces (5× con Skill Link).",
      ja: "2〜5回連続攻撃（スキルリンクで5回確定）。",
    },
  },
  "icicle-spear": { hits: [2, 5] },
  "rock-blast": { hits: [2, 5] },
  "pin-missile": { hits: [2, 5] },
  "scale-shot": { hits: [2, 5] },
  "water-shuriken": { hits: [2, 5] },
  "bone-rush": { hits: [2, 5] },
  "arm-thrust": { hits: [2, 5] },
  "tail-slap": { hits: [2, 5] },
  "fury-swipes": { hits: [2, 5] },
  "fury-attack": { hits: [2, 5] },
  "double-slap": { hits: [2, 5] },
  "comet-punch": { hits: [2, 5], isPunch: true },
  barrage: { hits: [2, 5] },
  "spike-cannon": { hits: [2, 5] },
  "population-bomb": { hits: [1, 10], isSlice: true },

  // === Fixed multi-hit ===
  "double-kick": { hits: [2, 2] },
  bonemerang: { hits: [2, 2] },
  "dual-wingbeat": { hits: [2, 2] },
  "dual-chop": { hits: [2, 2] },
  "double-hit": { hits: [2, 2] },
  "gear-grind": { hits: [2, 2] },
  "twin-beam": { hits: [2, 2] },
  "tachyon-cutter": { hits: [2, 2] },
  "dragon-darts": { hits: [2, 2] },
  twineedle: { hits: [2, 2] },
  "surging-strikes": { hits: [3, 3], alwaysCrit: true },
  "triple-dive": { hits: [3, 3] },
  "triple-axel": { scalingHits: [20, 40, 60] },
  "triple-kick": { scalingHits: [10, 20, 30] },

  // === Guaranteed critical ===
  "frost-breath": {
    alwaysCrit: true,
    summary: {
      pt: "Sempre resulta em acerto crítico (ignora quedas de Atq. Esp. e aumentos de Def. Esp.).",
      en: "Always lands a critical hit (ignores negative Sp. Atk and positive Sp. Def stages).",
      es: "Siempre asesta golpe crítico.",
      ja: "必ず急所に当たる。",
    },
  },
  "storm-throw": { alwaysCrit: true },
  "wicked-blow": { alwaysCrit: true },
  "flower-trick": { alwaysCrit: true },
  "zippy-zap": { alwaysCrit: true },

  // === Special damage formulas ===
  "body-press": {
    usesUserDef: true,
    summary: {
      pt: "Usa a Defesa do atacante no lugar do Ataque para calcular o dano.",
      en: "Uses the user's Defense stat instead of Attack to calculate damage.",
      es: "Usa la Defensa del atacante en lugar del Ataque.",
      ja: "攻撃の代わりに自分の防御でダメージ計算。",
    },
  },
  psyshock: {
    targetsPhysDef: true,
    summary: {
      pt: "Golpe especial que causa dano usando a Defesa física do alvo.",
      en: "Special move that targets the defender's physical Defense.",
      es: "Ataque especial que golpea la Defensa física del objetivo.",
      ja: "相手の物理防御でダメージ計算する特殊技。",
    },
  },
  psystrike: { targetsPhysDef: true },
  "secret-sword": { targetsPhysDef: true, isSlice: true },
  "foul-play": {
    usesTargetAtk: true,
    summary: {
      pt: "Calcula o dano usando o atributo de Ataque do alvo em vez do seu.",
      en: "Calculates damage using the target's Attack stat instead of the user's.",
      es: "Calcula el daño usando el Ataque del objetivo.",
      ja: "自分の代わりに相手の攻撃でダメージ計算。",
    },
  },
  "knock-off": {
    summary: {
      pt: "Causa 1.5× de dano se o alvo segurar um item e remove esse item.",
      en: "Deals 1.5× damage if the target holds an item, then knocks it off.",
      es: "Inflige 1.5× de daño si el rival lleva objeto y lo quita.",
      ja: "相手が持ち物を持つと威力1.5倍になり、道具を落とす。",
    },
  },
  facade: {
    summary: {
      pt: "Dobra o poder (70 → 140) se o atacante estiver queimado ou envenenado e ignora a redução de queimadura.",
      en: "Doubles power (70 → 140) when burned or poisoned and ignores burn's Attack penalty.",
      es: "Duplica potencia (70 → 140) con quemadura/veneno e ignora la penalización de quemadura.",
      ja: "やけど・どく時に威力2倍（140）。やけどの半減も無視。",
    },
  },
  acrobatics: {
    summary: {
      pt: "Dobra o poder (55 → 110) se o atacante não estiver segurando nenhum item.",
      en: "Doubles power (55 → 110) if the user is not holding an item.",
      es: "Duplica potencia (55 → 110) si no lleva objeto.",
      ja: "持ち物がないと威力2倍（110）。",
    },
  },
  "brick-break": {
    breaksScreens: true,
    summary: {
      pt: "Quebra Reflect e Light Screen (ignora redução de dano das barreiras).",
      en: "Shatters Reflect and Light Screen (ignores screen damage reduction).",
      es: "Destruye Reflejo y Pantalla Luz.",
      ja: "リフレクターとひかりのかべを破壊して無視する。",
    },
  },
  "psychic-fangs": { breaksScreens: true, isBite: true },
  "freeze-dry": {
    summary: {
      pt: "É super efetivo (2×) contra Pokémon do tipo Água.",
      en: "Super effective (2×) against Water-type Pokémon.",
      es: "Súper eficaz (2×) contra tipo Agua.",
      ja: "みずタイプに効果ばつぐん（2倍）。",
    },
  },
  "weather-ball": {
    summary: {
      pt: "Dobra o poder (50 → 100) e muda de tipo conforme o clima ativo.",
      en: "Doubles power (50 → 100) and changes type to match active weather.",
      es: "Duplica potencia (50 → 100) y cambia de tipo según el clima.",
      ja: "天候があると威力2倍（100）でタイプも変化。",
    },
  },
  "hydro-steam": {
    summary: {
      pt: "Ganha bônus de 1.5× sob sol forte em vez de sofrer redução.",
      en: "Boosted by 1.5× in harsh sunlight instead of weakened.",
      es: "Recibe 1.5× bajo sol intenso en vez de debilitarse.",
      ja: "晴れでも弱体化せず逆に威力1.5倍。",
    },
  },
  "solar-beam": {
    summary: {
      pt: "Carrega 1 turno (instantâneo no sol). Poder cai pela metade na chuva.",
      en: "Charges 1 turn (instant in sun). Power halved in rain.",
      es: "Carga 1 turno (instantáneo en sol). Mitad de potencia en lluvia.",
      ja: "1ターン溜め（晴れで即発）。雨で威力半減。",
    },
  },
  "solar-blade": { isSlice: true },

  // === Fixed / % HP / OHKO ===
  "seismic-toss": { fixedLevelDamage: true },
  "night-shade": { fixedLevelDamage: true },
  "dragon-rage": { fixedDamage: 40 },
  "sonic-boom": { fixedDamage: 20 },
  "super-fang": { percentTargetHp: 0.5 },
  "natures-madness": { percentTargetHp: 0.5 },
  ruination: { percentTargetHp: 0.5 },
  fissure: { isOhko: true },
  guillotine: { isOhko: true },
  "horn-drill": { isOhko: true },
  "sheer-cold": { isOhko: true },

  // === Drain ===
  absorb: { drainRatio: 0.5 },
  "mega-drain": { drainRatio: 0.5 },
  "giga-drain": { drainRatio: 0.5 },
  "drain-punch": { drainRatio: 0.5, isPunch: true },
  "leech-life": { drainRatio: 0.5 },
  "horn-leech": { drainRatio: 0.5 },
  "bitter-blade": { drainRatio: 0.5, isSlice: true },
  "draining-kiss": { drainRatio: 0.75 },
  "oblivion-wing": { drainRatio: 0.75 },

  // === Recoil ===
  "flare-blitz": { recoilRatio: 1 / 3, isRecoil: true },
  "brave-bird": { recoilRatio: 1 / 3, isRecoil: true },
  "double-edge": { recoilRatio: 1 / 3, isRecoil: true },
  "volt-tackle": { recoilRatio: 1 / 3, isRecoil: true },
  "wood-hammer": { recoilRatio: 1 / 3, isRecoil: true },
  "wave-crash": { recoilRatio: 1 / 3, isRecoil: true },
  "wild-charge": { recoilRatio: 0.25, isRecoil: true },
  "take-down": { recoilRatio: 0.25, isRecoil: true },
  submission: { recoilRatio: 0.25, isRecoil: true },
  "head-charge": { recoilRatio: 0.25, isRecoil: true },
  "head-smash": { recoilRatio: 0.5, isRecoil: true },

  // === Ability synergy flags (Iron Fist / Strong Jaw / Sharpness / Mega Launcher) ===
  "mach-punch": { isPunch: true },
  "bullet-punch": { isPunch: true },
  "ice-punch": { isPunch: true },
  "fire-punch": { isPunch: true },
  "thunder-punch": { isPunch: true },
  "shadow-punch": { isPunch: true },
  "meteor-mash": { isPunch: true },
  "plasma-fists": { isPunch: true },
  "dynamic-punch": { isPunch: true },
  "mega-punch": { isPunch: true },
  "close-combat": {},
  crunch: { isBite: true },
  bite: { isBite: true },
  "ice-fang": { isBite: true },
  "fire-fang": { isBite: true },
  "thunder-fang": { isBite: true },
  "poison-fang": { isBite: true },
  "jaw-lock": { isBite: true },
  "leaf-blade": { isSlice: true },
  "sacred-sword": { isSlice: true },
  "night-slash": { isSlice: true },
  "psycho-cut": { isSlice: true },
  "air-slash": { isSlice: true },
  "x-scissor": { isSlice: true },
  "razor-shell": { isSlice: true },
  "kowtow-cleave": { isSlice: true },
  "aqua-cutter": { isSlice: true },
  slash: { isSlice: true },
  "aura-sphere": { isPulse: true },
  "dark-pulse": { isPulse: true },
  "water-pulse": { isPulse: true },
  "dragon-pulse": { isPulse: true },
  "origin-pulse": { isPulse: true },
  "acid-spray": {
    summary: {
      pt: "Reduz a Def. Esp. do alvo em 2 estágios (100% de chance).",
      en: "Lowers the target's Sp. Def by 2 stages (100% chance).",
      es: "Reduce la Def. Esp. del objetivo en 2 niveles (100%).",
      ja: "相手の特防を2段階下げる（100%）。",
    },
  },
  "body-slam": {
    summary: {
      pt: "Tem 30% de chance de paralisar o alvo.",
      en: "Has a 30% chance to paralyze the target.",
      es: "Tiene un 30% de probabilidad de paralizar.",
      ja: "30%の確率でまひ状態にする。",
    },
  },
};

export function getMoveEffectMeta(moveName: string): MoveEffectMeta | undefined {
  return MOVE_EFFECTS[moveName.toLowerCase().trim()];
}
