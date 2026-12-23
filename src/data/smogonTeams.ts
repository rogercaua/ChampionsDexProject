import type { MoveCategory, PokemonMoveData, StatKey, StatValues } from "./damageData";
import { computeAllFinalStats } from "../utils/damageCalc";
import type { PokemonDetail, PokemonTypeKey } from "../types/pokemon";

export type BattleStatusCondition = "none" | "burn" | "poison" | "toxic" | "freeze" | "paralyze";

export interface BattleMoveMeta extends PokemonMoveData {
  pp: number;
  maxPp: number;
  priority: number;
  /** Makes contact (triggers Rocky Helmet / Static) */
  contact?: boolean;
  /** Hits only if foe chose an attacking move (Sucker Punch / Thunderclap) */
  requiresTargetAttack?: boolean;
  /** Multi-hit count (e.g. Dragon Darts = 2) */
  hits?: number;
  /** Protects user from attacks this turn */
  isProtect?: boolean;
  /** Pivots user out after attacking (U-turn / Flip Turn) */
  isPivot?: boolean;
  /** Removes target's held item (Knock Off) */
  knocksOff?: boolean;
  /** Schedules Wish heal (50% of user's max HP at end of next turn) */
  isWish?: boolean;
  /** Instant heal ratio (e.g. 0.5 for Recover/Roost/Soft-Boiled) */
  healRatio?: number;
  /** Self stat changes after move resolves */
  selfBoosts?: Partial<Record<Exclude<StatKey, "hp">, number>>;
  /** Target stat changes on hit */
  targetBoosts?: Partial<Record<Exclude<StatKey, "hp">, number>>;
  /** Chance (0-100) for targetBoosts */
  targetBoostChance?: number;
  /** Secondary status infliction */
  inflictStatus?: "burn" | "toxic" | "freeze" | "paralyze";
  /** Chance (0-100) for inflictStatus */
  statusChance?: number;
  /** Chance (0-100) to flinch target when moving first */
  flinchChance?: number;
  /** Always hits regardless of accuracy */
  neverMisses?: boolean;
  /** Recoil ratio of damage dealt (e.g. 0.33 for Flare Blitz / Brave Bird) */
  recoilRatio?: number;
  /** Drain ratio of damage dealt (e.g. 0.5 for Draining Kiss / Giga Drain) */
  drainRatio?: number;
  /** Boosted by Sharpness (1.5x) */
  isSlice?: boolean;
}

export interface SmogonSetTemplate {
  key: string;
  id: number;
  /** Fallback artwork ID if alternate form URL fails */
  fallbackId?: number;
  /** Pokémon Showdown animated GIF slug (no hyphens/spaces for ani sprites) */
  showdownSlug: string;
  name: string;
  role: { pt: string; en: string; es: string; ja: string };
  types: PokemonTypeKey[];
  baseStats: StatValues;
  natureId: string;
  evs: StatValues;
  itemId: string;
  itemLabel: string;
  abilitySlug: string;
  abilityName: string;
  moves: Omit<BattleMoveMeta, "maxPp">[];
}

export interface SmogonTeamPreset {
  id: string;
  name: { pt: string; en: string; es: string; ja: string };
  archetype: { pt: string; en: string; es: string; ja: string };
  /** Ordered 6-Pokémon Smogon Top 200 OU roster */
  members: string[];
}

export interface BattlePokemonState {
  uid: string;
  templateKey: string;
  id: number;
  fallbackId?: number;
  showdownSlug: string;
  name: string;
  types: PokemonTypeKey[];
  originalTypes: PokemonTypeKey[];
  artwork: string;
  sprite: string;
  animatedFront: string;
  animatedBack: string;
  animatedFrontAlt: string;
  animatedBackAlt: string;
  detail: PokemonDetail;
  level: number;
  natureId: string;
  ivs: StatValues;
  evs: StatValues;
  stats: StatValues;
  currentHp: number;
  maxHp: number;
  status: BattleStatusCondition;
  /** Toxic turn counter (1, 2, 3...) */
  toxicCounter: number;
  itemId: string | null;
  itemLabel: string | null;
  abilitySlug: string;
  abilityName: string;
  moves: BattleMoveMeta[];
  stages: Record<Exclude<StatKey, "hp">, number>;
  /** Once-per-battle flag for Dauntless Shield */
  dauntlessShieldUsed: boolean;
  /** Tracks consecutive Protect uses for 1/2^n success rate */
  protectStreak: number;
  /** Locked move for Choice Band / Choice Specs while on field */
  lockedMoveId: string | null;
  fainted: boolean;
  /** Active Protosynthesis boost from Booster Energy or Sun */
  boosterActive: boolean;
}

const DEFAULT_IVS: StatValues = {
  hp: 31,
  attack: 31,
  defense: 31,
  "special-attack": 31,
  "special-defense": 31,
  speed: 31,
};

function evs(
  hp: number,
  attack: number,
  defense: number,
  spa: number,
  spd: number,
  speed: number
): StatValues {
  return {
    hp,
    attack,
    defense,
    "special-attack": spa,
    "special-defense": spd,
    speed,
  };
}

function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

function spriteUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}

function showdownFrontUrl(slug: string): string {
  return `https://play.pokemonshowdown.com/sprites/ani/${slug}.gif`;
}

function showdownBackUrl(slug: string): string {
  return `https://play.pokemonshowdown.com/sprites/ani-back/${slug}.gif`;
}

function pokeApiShowdownFrontUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${id}.gif`;
}

function pokeApiShowdownBackUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/back/${id}.gif`;
}

function mv(
  id: string,
  displayName: string,
  type: PokemonTypeKey,
  category: MoveCategory,
  power: number,
  accuracy: number | null,
  pp: number,
  extra: Partial<Omit<BattleMoveMeta, "id" | "name" | "displayName" | "type" | "category" | "power" | "accuracy" | "pp" | "maxPp">> = {}
): Omit<BattleMoveMeta, "maxPp"> {
  return {
    id,
    name: id,
    displayName,
    type,
    category,
    power,
    accuracy,
    pp,
    priority: extra.priority ?? 0,
    ...extra,
  };
}

/**
 * 30 verified Smogon Gen 9 OU Top 200 viability ranking sets.
 * Base stats cross-checked against official Pokédex / Serebii / Bulbapedia data.
 */
export const SMOGON_TOP_10_SETS: Record<string, SmogonSetTemplate> = {
  "great-tusk": {
    key: "great-tusk",
    id: 984,
    showdownSlug: "greattusk",
    name: "Great Tusk",
    role: { pt: "Atacante / Spinner", en: "Offensive Spinner", es: "Atacante / Spinner", ja: "物理アタッカー" },
    types: ["ground", "fighting"],
    baseStats: evs(115, 131, 131, 53, 53, 87),
    natureId: "jolly",
    evs: evs(0, 252, 4, 0, 0, 252),
    itemId: "booster-energy",
    itemLabel: "Booster Energy",
    abilitySlug: "protosynthesis",
    abilityName: "Protosynthesis",
    moves: [
      mv("earthquake", "Earthquake", "ground", "physical", 100, 100, 10),
      mv("close-combat", "Close Combat", "fighting", "physical", 120, 100, 5, {
        contact: true,
        selfBoosts: { defense: -1, "special-defense": -1 },
      }),
      mv("ice-spinner", "Ice Spinner", "ice", "physical", 80, 100, 15, { contact: true }),
      mv("rapid-spin", "Rapid Spin", "normal", "physical", 50, 100, 40, {
        contact: true,
        selfBoosts: { speed: 1 },
      }),
    ],
  },
  gholdengo: {
    key: "gholdengo",
    id: 1000,
    showdownSlug: "gholdengo",
    name: "Gholdengo",
    role: { pt: "Sweeper Especial", en: "Nasty Plot Sweeper", es: "Sweeper Especial", ja: "特殊エース" },
    types: ["steel", "ghost"],
    baseStats: evs(87, 60, 95, 133, 91, 84),
    natureId: "timid",
    evs: evs(0, 0, 4, 252, 0, 252),
    itemId: "leftovers",
    itemLabel: "Leftovers",
    abilitySlug: "good-as-gold",
    abilityName: "Good as Gold",
    moves: [
      mv("make-it-rain", "Make It Rain", "steel", "special", 120, 100, 5, {
        selfBoosts: { "special-attack": -1 },
      }),
      mv("shadow-ball", "Shadow Ball", "ghost", "special", 80, 100, 15, {
        targetBoosts: { "special-defense": -1 },
        targetBoostChance: 20,
      }),
      mv("nasty-plot", "Nasty Plot", "dark", "status", 0, null, 20, {
        neverMisses: true,
        selfBoosts: { "special-attack": 2 },
      }),
      mv("recover", "Recover", "normal", "status", 0, null, 5, {
        neverMisses: true,
        healRatio: 0.5,
      }),
    ],
  },
  kingambit: {
    key: "kingambit",
    id: 983,
    showdownSlug: "kingambit",
    name: "Kingambit",
    role: { pt: "Finalizador", en: "Late-Game Cleaner", es: "Rematador", ja: "フィニッシャー" },
    types: ["dark", "steel"],
    baseStats: evs(100, 135, 120, 60, 85, 50),
    natureId: "adamant",
    evs: evs(236, 252, 0, 0, 0, 20),
    itemId: "leftovers",
    itemLabel: "Leftovers",
    abilitySlug: "supreme-overlord",
    abilityName: "Supreme Overlord",
    moves: [
      mv("kowtow-cleave", "Kowtow Cleave", "dark", "physical", 85, null, 10, {
        contact: true,
        neverMisses: true,
        isSlice: true,
      }),
      mv("sucker-punch", "Sucker Punch", "dark", "physical", 70, 100, 5, {
        priority: 1,
        contact: true,
        requiresTargetAttack: true,
      }),
      mv("iron-head", "Iron Head", "steel", "physical", 80, 100, 15, {
        contact: true,
        flinchChance: 30,
      }),
      mv("swords-dance", "Swords Dance", "normal", "status", 0, null, 20, {
        neverMisses: true,
        selfBoosts: { attack: 2 },
      }),
    ],
  },
  dragapult: {
    key: "dragapult",
    id: 887,
    showdownSlug: "dragapult",
    name: "Dragapult",
    role: { pt: "Velocista / Band", en: "Choice Band Breaker", es: "Rompemuros Veloz", ja: "高速アタッカー" },
    types: ["dragon", "ghost"],
    baseStats: evs(88, 120, 75, 100, 75, 142),
    natureId: "jolly",
    evs: evs(0, 252, 0, 0, 4, 252),
    itemId: "choice-band",
    itemLabel: "Choice Band",
    abilitySlug: "infiltrator",
    abilityName: "Infiltrator",
    moves: [
      mv("dragon-darts", "Dragon Darts", "dragon", "physical", 50, 100, 10, { hits: 2 }),
      mv("u-turn", "U-turn", "bug", "physical", 70, 100, 20, { contact: true, isPivot: true }),
      mv("psychic-fangs", "Psychic Fangs", "psychic", "physical", 85, 100, 10, { contact: true }),
      mv("sucker-punch", "Sucker Punch", "dark", "physical", 70, 100, 5, {
        priority: 1,
        contact: true,
        requiresTargetAttack: true,
      }),
    ],
  },
  "raging-bolt": {
    key: "raging-bolt",
    id: 1021,
    showdownSlug: "ragingbolt",
    name: "Raging Bolt",
    role: { pt: "Calm Mind / Prioridade", en: "Calm Mind Tank", es: "Tanque Calm Mind", ja: "耐久特殊" },
    types: ["electric", "dragon"],
    baseStats: evs(125, 73, 91, 137, 89, 75),
    natureId: "modest",
    evs: evs(192, 0, 4, 252, 0, 60),
    itemId: "leftovers",
    itemLabel: "Leftovers",
    abilitySlug: "protosynthesis",
    abilityName: "Protosynthesis",
    moves: [
      mv("thunderclap", "Thunderclap", "electric", "special", 70, 100, 5, {
        priority: 1,
        requiresTargetAttack: true,
      }),
      mv("dragon-pulse", "Dragon Pulse", "dragon", "special", 85, 100, 10),
      mv("flamethrower", "Flamethrower", "fire", "special", 90, 100, 15, {
        inflictStatus: "burn",
        statusChance: 10,
      }),
      mv("calm-mind", "Calm Mind", "psychic", "status", 0, null, 20, {
        neverMisses: true,
        selfBoosts: { "special-attack": 1, "special-defense": 1 },
      }),
    ],
  },
  kyurem: {
    key: "kyurem",
    id: 646,
    showdownSlug: "kyurem",
    name: "Kyurem",
    role: { pt: "Wallbreaker / Specs", en: "Choice Specs Breaker", es: "Rompemuros Specs", ja: "高火力特殊" },
    types: ["dragon", "ice"],
    baseStats: evs(125, 130, 90, 130, 90, 95),
    natureId: "timid",
    evs: evs(0, 0, 0, 252, 4, 252),
    itemId: "choice-specs",
    itemLabel: "Choice Specs",
    abilitySlug: "pressure",
    abilityName: "Pressure",
    moves: [
      mv("freeze-dry", "Freeze-Dry", "ice", "special", 70, 100, 20, {
        inflictStatus: "freeze",
        statusChance: 10,
      }),
      mv("draco-meteor", "Draco Meteor", "dragon", "special", 130, 90, 5, {
        selfBoosts: { "special-attack": -2 },
      }),
      mv("ice-beam", "Ice Beam", "ice", "special", 90, 100, 10, {
        inflictStatus: "freeze",
        statusChance: 10,
      }),
      mv("earth-power", "Earth Power", "ground", "special", 90, 100, 10, {
        targetBoosts: { "special-defense": -1 },
        targetBoostChance: 10,
      }),
    ],
  },
  gliscor: {
    key: "gliscor",
    id: 472,
    showdownSlug: "gliscor",
    name: "Gliscor",
    role: { pt: "Stall / Toxic Heal", en: "Poison Heal Wall", es: "Muro Toxic Heal", ja: "ポイズンヒール耐久" },
    types: ["ground", "flying"],
    baseStats: evs(75, 95, 125, 45, 75, 95),
    natureId: "impish",
    evs: evs(244, 0, 244, 0, 20, 0),
    itemId: "toxic-orb",
    itemLabel: "Toxic Orb",
    abilitySlug: "poison-heal",
    abilityName: "Poison Heal",
    moves: [
      mv("earthquake", "Earthquake", "ground", "physical", 100, 100, 10),
      mv("protect", "Protect", "normal", "status", 0, null, 10, {
        priority: 4,
        neverMisses: true,
        isProtect: true,
      }),
      mv("swords-dance", "Swords Dance", "normal", "status", 0, null, 20, {
        neverMisses: true,
        selfBoosts: { attack: 2 },
      }),
      mv("toxic", "Toxic", "poison", "status", 0, 90, 10, {
        inflictStatus: "toxic",
        statusChance: 100,
      }),
    ],
  },
  alomomola: {
    key: "alomomola",
    id: 594,
    showdownSlug: "alomomola",
    name: "Alomomola",
    role: { pt: "Pivô Defensivo", en: "Defensive Pivot", es: "Pívot Defensivo", ja: "物理受けクッション" },
    types: ["water"],
    baseStats: evs(165, 75, 80, 40, 45, 65),
    natureId: "bold",
    evs: evs(252, 0, 252, 0, 4, 0),
    itemId: "rocky-helmet",
    itemLabel: "Rocky Helmet",
    abilitySlug: "regenerator",
    abilityName: "Regenerator",
    moves: [
      mv("scald", "Scald", "water", "special", 80, 100, 15, {
        inflictStatus: "burn",
        statusChance: 30,
      }),
      mv("flip-turn", "Flip Turn", "water", "physical", 60, 100, 20, {
        contact: true,
        isPivot: true,
      }),
      mv("wish", "Wish", "normal", "status", 0, null, 10, {
        neverMisses: true,
        isWish: true,
      }),
      mv("protect", "Protect", "normal", "status", 0, null, 10, {
        priority: 4,
        neverMisses: true,
        isProtect: true,
      }),
    ],
  },
  "tornadus-therian": {
    key: "tornadus-therian",
    id: 10019,
    fallbackId: 641,
    showdownSlug: "tornadustherian",
    name: "Tornadus-Therian",
    role: { pt: "Utilidade / Nasty Plot", en: "Utility / Pivot", es: "Utilidad / Pívot", ja: "高速サポート" },
    types: ["flying"],
    baseStats: evs(79, 100, 80, 110, 90, 121),
    natureId: "timid",
    evs: evs(0, 0, 4, 252, 0, 252),
    itemId: "heavy-duty-boots",
    itemLabel: "Heavy-Duty Boots",
    abilitySlug: "regenerator",
    abilityName: "Regenerator",
    moves: [
      mv("bleakwind-storm", "Bleakwind Storm", "flying", "special", 100, 80, 10, {
        targetBoosts: { speed: -1 },
        targetBoostChance: 30,
      }),
      mv("heat-wave", "Heat Wave", "fire", "special", 95, 90, 10, {
        inflictStatus: "burn",
        statusChance: 10,
      }),
      mv("knock-off", "Knock Off", "dark", "physical", 65, 100, 20, {
        contact: true,
        knocksOff: true,
      }),
      mv("nasty-plot", "Nasty Plot", "dark", "status", 0, null, 20, {
        neverMisses: true,
        selfBoosts: { "special-attack": 2 },
      }),
    ],
  },
  zamazenta: {
    key: "zamazenta",
    id: 889,
    showdownSlug: "zamazenta",
    name: "Zamazenta",
    role: { pt: "IronPress Sweeper", en: "IronPress Sweeper", es: "Sweeper Físico", ja: "鉄壁ボディプレス" },
    types: ["fighting"],
    baseStats: evs(92, 130, 115, 80, 115, 138),
    natureId: "jolly",
    evs: evs(88, 0, 252, 0, 0, 168),
    itemId: "leftovers",
    itemLabel: "Leftovers",
    abilitySlug: "dauntless-shield",
    abilityName: "Dauntless Shield",
    moves: [
      mv("body-press", "Body Press", "fighting", "physical", 80, 100, 10, { contact: true }),
      mv("iron-defense", "Iron Defense", "steel", "status", 0, null, 15, {
        neverMisses: true,
        selfBoosts: { defense: 2 },
      }),
      mv("crunch", "Crunch", "dark", "physical", 80, 100, 15, {
        contact: true,
        targetBoosts: { defense: -1 },
        targetBoostChance: 20,
      }),
      mv("ice-fang", "Ice Fang", "ice", "physical", 65, 95, 15, {
        contact: true,
        flinchChance: 10,
        inflictStatus: "freeze",
        statusChance: 10,
      }),
    ],
  },
  "ogerpon-wellspring": {
    key: "ogerpon-wellspring",
    id: 10273,
    fallbackId: 1017,
    showdownSlug: "ogerponwellspring",
    name: "Ogerpon-Wellspring",
    role: { pt: "Breaker Água/Planta", en: "Wellspring Breaker", es: "Rompedor Agua/Planta", ja: "いどのめんエース" },
    types: ["grass", "water"],
    baseStats: evs(80, 120, 84, 60, 96, 110),
    natureId: "jolly",
    evs: evs(0, 252, 0, 0, 4, 252),
    itemId: "wellspring-mask",
    itemLabel: "Wellspring Mask",
    abilitySlug: "water-absorb",
    abilityName: "Water Absorb",
    moves: [
      mv("ivy-cudgel", "Ivy Cudgel", "water", "physical", 100, 100, 10),
      mv("horn-leech", "Horn Leech", "grass", "physical", 75, 100, 10, {
        contact: true,
        drainRatio: 0.5,
      }),
      mv("play-rough", "Play Rough", "fairy", "physical", 90, 90, 10, {
        contact: true,
        targetBoosts: { attack: -1 },
        targetBoostChance: 10,
      }),
      mv("swords-dance", "Swords Dance", "normal", "status", 0, null, 20, {
        neverMisses: true,
        selfBoosts: { attack: 2 },
      }),
    ],
  },
  "iron-valiant": {
    key: "iron-valiant",
    id: 1006,
    showdownSlug: "ironvaliant",
    name: "Iron Valiant",
    role: { pt: "Atacante Misto", en: "Mixed Speed Control", es: "Atacante Mixto", ja: "高速両刀" },
    types: ["fairy", "fighting"],
    baseStats: evs(74, 130, 90, 120, 60, 116),
    natureId: "naive",
    evs: evs(0, 4, 0, 252, 0, 252),
    itemId: "life-orb",
    itemLabel: "Life Orb",
    abilitySlug: "quark-drive",
    abilityName: "Quark Drive",
    moves: [
      mv("moonblast", "Moonblast", "fairy", "special", 95, 100, 15, {
        targetBoosts: { "special-attack": -1 },
        targetBoostChance: 30,
      }),
      mv("close-combat", "Close Combat", "fighting", "physical", 120, 100, 5, {
        contact: true,
        selfBoosts: { defense: -1, "special-defense": -1 },
      }),
      mv("knock-off", "Knock Off", "dark", "physical", 65, 100, 20, {
        contact: true,
        knocksOff: true,
      }),
      mv("thunderbolt", "Thunderbolt", "electric", "special", 90, 100, 15, {
        inflictStatus: "paralyze",
        statusChance: 10,
      }),
    ],
  },
  "roaring-moon": {
    key: "roaring-moon",
    id: 1005,
    showdownSlug: "roaringmoon",
    name: "Roaring Moon",
    role: { pt: "Dragon Dance Sweeper", en: "Dragon Dance Sweeper", es: "Sweeper Dragon Dance", ja: "竜舞エース" },
    types: ["dragon", "dark"],
    baseStats: evs(105, 139, 71, 55, 101, 119),
    natureId: "jolly",
    evs: evs(0, 252, 0, 0, 4, 252),
    itemId: "booster-energy",
    itemLabel: "Booster Energy",
    abilitySlug: "protosynthesis",
    abilityName: "Protosynthesis",
    moves: [
      mv("knock-off", "Knock Off", "dark", "physical", 65, 100, 20, {
        contact: true,
        knocksOff: true,
      }),
      mv("acrobatics", "Acrobatics", "flying", "physical", 55, 100, 15, { contact: true }),
      mv("earthquake", "Earthquake", "ground", "physical", 100, 100, 10),
      mv("dragon-dance", "Dragon Dance", "dragon", "status", 0, null, 20, {
        neverMisses: true,
        selfBoosts: { attack: 1, speed: 1 },
      }),
    ],
  },
  "landorus-therian": {
    key: "landorus-therian",
    id: 10021,
    fallbackId: 645,
    showdownSlug: "landorustherian",
    name: "Landorus-Therian",
    role: { pt: "Intimidate / Pivô", en: "Intimidate Pivot", es: "Pívot Intimidate", ja: "いかくクッション" },
    types: ["ground", "flying"],
    baseStats: evs(89, 145, 90, 105, 80, 91),
    natureId: "impish",
    evs: evs(252, 0, 216, 0, 0, 40),
    itemId: "rocky-helmet",
    itemLabel: "Rocky Helmet",
    abilitySlug: "intimidate",
    abilityName: "Intimidate",
    moves: [
      mv("earthquake", "Earthquake", "ground", "physical", 100, 100, 10),
      mv("u-turn", "U-turn", "bug", "physical", 70, 100, 20, { contact: true, isPivot: true }),
      mv("stone-edge", "Stone Edge", "rock", "physical", 100, 80, 5),
      mv("taunt", "Taunt", "dark", "status", 0, 100, 20),
    ],
  },
  "ting-lu": {
    key: "ting-lu",
    id: 1003,
    showdownSlug: "tinglu",
    name: "Ting-Lu",
    role: { pt: "Muro Especial", en: "Special Tank", es: "Tanque Especial", ja: "特殊耐久の要" },
    types: ["dark", "ground"],
    baseStats: evs(155, 110, 125, 55, 80, 45),
    natureId: "careful",
    evs: evs(252, 4, 0, 0, 252, 0),
    itemId: "leftovers",
    itemLabel: "Leftovers",
    abilitySlug: "vessel-of-ruin",
    abilityName: "Vessel of Ruin",
    moves: [
      mv("earthquake", "Earthquake", "ground", "physical", 100, 100, 10),
      mv("ruination", "Ruination", "dark", "special", 0, 90, 10),
      mv("payback", "Payback", "dark", "physical", 50, 100, 10, { contact: true }),
      mv("protect", "Protect", "normal", "status", 0, null, 10, {
        priority: 4,
        neverMisses: true,
        isProtect: true,
      }),
    ],
  },
  "slowking-galar": {
    key: "slowking-galar",
    id: 10172,
    fallbackId: 199,
    showdownSlug: "slowkinggalar",
    name: "Slowking-Galar",
    role: { pt: "Pivô Especial", en: "Regenerator Wall", es: "Muro Regenerator", ja: "特殊受け" },
    types: ["poison", "psychic"],
    baseStats: evs(95, 65, 80, 110, 110, 30),
    natureId: "sassy",
    evs: evs(252, 0, 16, 0, 240, 0),
    itemId: "heavy-duty-boots",
    itemLabel: "Heavy-Duty Boots",
    abilitySlug: "regenerator",
    abilityName: "Regenerator",
    moves: [
      mv("sludge-bomb", "Sludge Bomb", "poison", "special", 90, 100, 10, {
        inflictStatus: "toxic",
        statusChance: 30,
      }),
      mv("psychic-noise", "Psychic Noise", "psychic", "special", 75, 100, 10),
      mv("flamethrower", "Flamethrower", "fire", "special", 90, 100, 15, {
        inflictStatus: "burn",
        statusChance: 10,
      }),
      mv("thunder-wave", "Thunder Wave", "electric", "status", 0, 90, 20, {
        inflictStatus: "paralyze",
        statusChance: 100,
      }),
    ],
  },
  rillaboom: {
    key: "rillaboom",
    id: 812,
    showdownSlug: "rillaboom",
    name: "Rillaboom",
    role: { pt: "Prioridade / Pivô", en: "Grassy Glide Breaker", es: "Prioridad / Pívot", ja: "グラススライダー" },
    types: ["grass"],
    baseStats: evs(100, 125, 90, 60, 70, 85),
    natureId: "adamant",
    evs: evs(0, 252, 0, 0, 4, 252),
    itemId: "choice-band",
    itemLabel: "Choice Band",
    abilitySlug: "grassy-surge",
    abilityName: "Grassy Surge",
    moves: [
      mv("grassy-glide", "Grassy Glide", "grass", "physical", 55, 100, 20, {
        priority: 1,
        contact: true,
      }),
      mv("wood-hammer", "Wood Hammer", "grass", "physical", 120, 100, 15, {
        contact: true,
        recoilRatio: 0.33,
      }),
      mv("knock-off", "Knock Off", "dark", "physical", 65, 100, 20, {
        contact: true,
        knocksOff: true,
      }),
      mv("u-turn", "U-turn", "bug", "physical", 70, 100, 20, {
        contact: true,
        isPivot: true,
      }),
    ],
  },
  corviknight: {
    key: "corviknight",
    id: 823,
    showdownSlug: "corviknight",
    name: "Corviknight",
    role: { pt: "Muro Físico", en: "Physical Wall", es: "Muro Físico", ja: "物理受け" },
    types: ["flying", "steel"],
    baseStats: evs(98, 87, 105, 53, 85, 67),
    natureId: "impish",
    evs: evs(248, 0, 252, 0, 8, 0),
    itemId: "rocky-helmet",
    itemLabel: "Rocky Helmet",
    abilitySlug: "pressure",
    abilityName: "Pressure",
    moves: [
      mv("brave-bird", "Brave Bird", "flying", "physical", 120, 100, 15, {
        contact: true,
        recoilRatio: 0.33,
      }),
      mv("body-press", "Body Press", "fighting", "physical", 80, 100, 10, { contact: true }),
      mv("u-turn", "U-turn", "bug", "physical", 70, 100, 20, { contact: true, isPivot: true }),
      mv("roost", "Roost", "flying", "status", 0, null, 5, {
        neverMisses: true,
        healRatio: 0.5,
      }),
    ],
  },
  pelipper: {
    key: "pelipper",
    id: 279,
    showdownSlug: "pelipper",
    name: "Pelipper",
    role: { pt: "Setter de Chuva", en: "Drizzle Setter", es: "Invocador de Lluvia", ja: "あめふらし始動" },
    types: ["water", "flying"],
    baseStats: evs(60, 50, 100, 95, 70, 65),
    natureId: "bold",
    evs: evs(248, 0, 252, 0, 8, 0),
    itemId: "damp-rock",
    itemLabel: "Damp Rock",
    abilitySlug: "drizzle",
    abilityName: "Drizzle",
    moves: [
      mv("hurricane", "Hurricane", "flying", "special", 110, 70, 10),
      mv("weather-ball", "Weather Ball", "normal", "special", 50, 100, 10),
      mv("u-turn", "U-turn", "bug", "physical", 70, 100, 20, { contact: true, isPivot: true }),
      mv("roost", "Roost", "flying", "status", 0, null, 5, {
        neverMisses: true,
        healRatio: 0.5,
      }),
    ],
  },
  barraskewda: {
    key: "barraskewda",
    id: 847,
    showdownSlug: "barraskewda",
    name: "Barraskewda",
    role: { pt: "Swift Swim Sweeper", en: "Rain Sweeper", es: "Sweeper de Lluvia", ja: "すいすいエース" },
    types: ["water"],
    baseStats: evs(61, 123, 60, 60, 50, 136),
    natureId: "adamant",
    evs: evs(0, 252, 0, 0, 4, 252),
    itemId: "choice-band",
    itemLabel: "Choice Band",
    abilitySlug: "swift-swim",
    abilityName: "Swift Swim",
    moves: [
      mv("liquidation", "Liquidation", "water", "physical", 85, 100, 10, {
        contact: true,
        targetBoosts: { defense: -1 },
        targetBoostChance: 20,
      }),
      mv("flip-turn", "Flip Turn", "water", "physical", 60, 100, 20, {
        contact: true,
        isPivot: true,
      }),
      mv("close-combat", "Close Combat", "fighting", "physical", 120, 100, 5, {
        contact: true,
        selfBoosts: { defense: -1, "special-defense": -1 },
      }),
      mv("aqua-jet", "Aqua Jet", "water", "physical", 40, 100, 20, {
        priority: 1,
        contact: true,
      }),
    ],
  },
  torkoal: {
    key: "torkoal",
    id: 324,
    showdownSlug: "torkoal",
    name: "Torkoal",
    role: { pt: "Setter de Sol", en: "Drought Setter", es: "Invocador de Sol", ja: "ひでり始動" },
    types: ["fire"],
    baseStats: evs(70, 85, 140, 85, 70, 20),
    natureId: "bold",
    evs: evs(248, 0, 252, 0, 8, 0),
    itemId: "heat-rock",
    itemLabel: "Heat Rock",
    abilitySlug: "drought",
    abilityName: "Drought",
    moves: [
      mv("lava-plume", "Lava Plume", "fire", "special", 80, 100, 15, {
        inflictStatus: "burn",
        statusChance: 30,
      }),
      mv("body-press", "Body Press", "fighting", "physical", 80, 100, 10, { contact: true }),
      mv("earth-power", "Earth Power", "ground", "special", 90, 100, 10, {
        targetBoosts: { "special-defense": -1 },
        targetBoostChance: 10,
      }),
      mv("rapid-spin", "Rapid Spin", "normal", "physical", 50, 100, 40, {
        contact: true,
        selfBoosts: { speed: 1 },
      }),
    ],
  },
  "walking-wake": {
    key: "walking-wake",
    id: 1009,
    showdownSlug: "walkingwake",
    name: "Walking Wake",
    role: { pt: "Abusador de Sol", en: "Sun Wallbreaker", es: "Rompemuros de Sol", ja: "晴れ特殊エース" },
    types: ["water", "dragon"],
    baseStats: evs(99, 83, 91, 125, 83, 109),
    natureId: "timid",
    evs: evs(0, 0, 0, 252, 4, 252),
    itemId: "choice-specs",
    itemLabel: "Choice Specs",
    abilitySlug: "protosynthesis",
    abilityName: "Protosynthesis",
    moves: [
      mv("hydro-steam", "Hydro Steam", "water", "special", 80, 100, 15),
      mv("draco-meteor", "Draco Meteor", "dragon", "special", 130, 90, 5, {
        selfBoosts: { "special-attack": -2 },
      }),
      mv("flamethrower", "Flamethrower", "fire", "special", 90, 100, 15, {
        inflictStatus: "burn",
        statusChance: 10,
      }),
      mv("flip-turn", "Flip Turn", "water", "physical", 60, 100, 20, {
        contact: true,
        isPivot: true,
      }),
    ],
  },
  hatterene: {
    key: "hatterene",
    id: 858,
    showdownSlug: "hatterene",
    name: "Hatterene",
    role: { pt: "Magic Bounce / Calm Mind", en: "Calm Mind Cleric", es: "Calm Mind / Soporte", ja: "マジックミラー" },
    types: ["psychic", "fairy"],
    baseStats: evs(57, 90, 95, 136, 103, 29),
    natureId: "bold",
    evs: evs(252, 0, 204, 0, 52, 0),
    itemId: "leftovers",
    itemLabel: "Leftovers",
    abilitySlug: "magic-bounce",
    abilityName: "Magic Bounce",
    moves: [
      mv("draining-kiss", "Draining Kiss", "fairy", "special", 50, 100, 10, {
        contact: true,
        drainRatio: 0.75,
      }),
      mv("psyshock", "Psyshock", "psychic", "special", 80, 100, 10),
      mv("mystical-fire", "Mystical Fire", "fire", "special", 75, 100, 10, {
        targetBoosts: { "special-attack": -1 },
        targetBoostChance: 100,
      }),
      mv("calm-mind", "Calm Mind", "psychic", "status", 0, null, 20, {
        neverMisses: true,
        selfBoosts: { "special-attack": 1, "special-defense": 1 },
      }),
    ],
  },
  cinderace: {
    key: "cinderace",
    id: 815,
    showdownSlug: "cinderace",
    name: "Cinderace",
    role: { pt: "Libero / Pivô", en: "Libero Pivot", es: "Pívot Libero", ja: "リベロ高速" },
    types: ["fire"],
    baseStats: evs(80, 116, 75, 65, 75, 119),
    natureId: "jolly",
    evs: evs(0, 252, 0, 0, 4, 252),
    itemId: "heavy-duty-boots",
    itemLabel: "Heavy-Duty Boots",
    abilitySlug: "libero",
    abilityName: "Libero",
    moves: [
      mv("pyro-ball", "Pyro Ball", "fire", "physical", 120, 90, 5, {
        inflictStatus: "burn",
        statusChance: 10,
      }),
      mv("high-jump-kick", "High Jump Kick", "fighting", "physical", 130, 90, 10, { contact: true }),
      mv("u-turn", "U-turn", "bug", "physical", 70, 100, 20, { contact: true, isPivot: true }),
      mv("sucker-punch", "Sucker Punch", "dark", "physical", 70, 100, 5, {
        priority: 1,
        contact: true,
        requiresTargetAttack: true,
      }),
    ],
  },
  clefable: {
    key: "clefable",
    id: 36,
    showdownSlug: "clefable",
    name: "Clefable",
    role: { pt: "Magic Guard Wall", en: "Magic Guard Tank", es: "Tanque Magic Guard", ja: "マジックガード" },
    types: ["fairy"],
    baseStats: evs(95, 70, 73, 95, 90, 60),
    natureId: "bold",
    evs: evs(252, 0, 252, 0, 4, 0),
    itemId: "leftovers",
    itemLabel: "Leftovers",
    abilitySlug: "magic-guard",
    abilityName: "Magic Guard",
    moves: [
      mv("moonblast", "Moonblast", "fairy", "special", 95, 100, 15, {
        targetBoosts: { "special-attack": -1 },
        targetBoostChance: 30,
      }),
      mv("flamethrower", "Flamethrower", "fire", "special", 90, 100, 15, {
        inflictStatus: "burn",
        statusChance: 10,
      }),
      mv("calm-mind", "Calm Mind", "psychic", "status", 0, null, 20, {
        neverMisses: true,
        selfBoosts: { "special-attack": 1, "special-defense": 1 },
      }),
      mv("moonlight", "Moonlight", "fairy", "status", 0, null, 5, {
        neverMisses: true,
        healRatio: 0.5,
      }),
    ],
  },
  toxapex: {
    key: "toxapex",
    id: 748,
    showdownSlug: "toxapex",
    name: "Toxapex",
    role: { pt: "Muralha Defensiva", en: "Stall Wall", es: "Muralla Defensiva", ja: "再生力受け" },
    types: ["poison", "water"],
    baseStats: evs(50, 63, 152, 53, 142, 35),
    natureId: "bold",
    evs: evs(252, 0, 252, 0, 4, 0),
    itemId: "rocky-helmet",
    itemLabel: "Rocky Helmet",
    abilitySlug: "regenerator",
    abilityName: "Regenerator",
    moves: [
      mv("surf", "Surf", "water", "special", 90, 100, 15),
      mv("sludge-bomb", "Sludge Bomb", "poison", "special", 90, 100, 10, {
        inflictStatus: "toxic",
        statusChance: 30,
      }),
      mv("toxic", "Toxic", "poison", "status", 0, 90, 10, {
        inflictStatus: "toxic",
        statusChance: 100,
      }),
      mv("recover", "Recover", "normal", "status", 0, null, 5, {
        neverMisses: true,
        healRatio: 0.5,
      }),
    ],
  },
  tyranitar: {
    key: "tyranitar",
    id: 248,
    showdownSlug: "tyranitar",
    name: "Tyranitar",
    role: { pt: "Setter de Areia", en: "Sand Stream Wall", es: "Invocador de Arena", ja: "すなおこし始動" },
    types: ["rock", "dark"],
    baseStats: evs(100, 134, 110, 95, 100, 61),
    natureId: "adamant",
    evs: evs(252, 252, 0, 0, 4, 0),
    itemId: "smooth-rock",
    itemLabel: "Smooth Rock",
    abilitySlug: "sand-stream",
    abilityName: "Sand Stream",
    moves: [
      mv("stone-edge", "Stone Edge", "rock", "physical", 100, 80, 5),
      mv("knock-off", "Knock Off", "dark", "physical", 65, 100, 20, {
        contact: true,
        knocksOff: true,
      }),
      mv("earthquake", "Earthquake", "ground", "physical", 100, 100, 10),
      mv("ice-punch", "Ice Punch", "ice", "physical", 75, 100, 15, {
        contact: true,
        inflictStatus: "freeze",
        statusChance: 10,
      }),
    ],
  },
  excadrill: {
    key: "excadrill",
    id: 530,
    showdownSlug: "excadrill",
    name: "Excadrill",
    role: { pt: "Sand Rush Sweeper", en: "Sand Rush Sweeper", es: "Sweeper de Arena", ja: "すなかきエース" },
    types: ["ground", "steel"],
    baseStats: evs(110, 135, 60, 50, 65, 88),
    natureId: "adamant",
    evs: evs(0, 252, 0, 0, 4, 252),
    itemId: "life-orb",
    itemLabel: "Life Orb",
    abilitySlug: "sand-rush",
    abilityName: "Sand Rush",
    moves: [
      mv("earthquake", "Earthquake", "ground", "physical", 100, 100, 10),
      mv("iron-head", "Iron Head", "steel", "physical", 80, 100, 15, {
        contact: true,
        flinchChance: 30,
      }),
      mv("rapid-spin", "Rapid Spin", "normal", "physical", 50, 100, 40, {
        contact: true,
        selfBoosts: { speed: 1 },
      }),
      mv("swords-dance", "Swords Dance", "normal", "status", 0, null, 20, {
        neverMisses: true,
        selfBoosts: { attack: 2 },
      }),
    ],
  },
  zapdos: {
    key: "zapdos",
    id: 145,
    showdownSlug: "zapdos",
    name: "Zapdos",
    role: { pt: "Static / Controle", en: "Defensive Static", es: "Defensivo Static", ja: "せいでんき受け" },
    types: ["electric", "flying"],
    baseStats: evs(90, 90, 85, 125, 90, 100),
    natureId: "timid",
    evs: evs(248, 0, 212, 0, 0, 48),
    itemId: "heavy-duty-boots",
    itemLabel: "Heavy-Duty Boots",
    abilitySlug: "static",
    abilityName: "Static",
    moves: [
      mv("thunder", "Thunder", "electric", "special", 110, 70, 10, {
        inflictStatus: "paralyze",
        statusChance: 30,
      }),
      mv("hurricane", "Hurricane", "flying", "special", 110, 70, 10),
      mv("heat-wave", "Heat Wave", "fire", "special", 95, 90, 10, {
        inflictStatus: "burn",
        statusChance: 10,
      }),
      mv("roost", "Roost", "flying", "status", 0, null, 5, {
        neverMisses: true,
        healRatio: 0.5,
      }),
    ],
  },
  "samurott-hisui": {
    key: "samurott-hisui",
    id: 10236,
    fallbackId: 503,
    showdownSlug: "samurotthisui",
    name: "Samurott-Hisui",
    role: { pt: "Sharpness Breaker", en: "Sharpness Breaker", es: "Rompedor Sharpness", ja: "きれあじエース" },
    types: ["water", "dark"],
    baseStats: evs(90, 108, 80, 100, 65, 85),
    natureId: "jolly",
    evs: evs(0, 252, 0, 0, 4, 252),
    itemId: "heavy-duty-boots",
    itemLabel: "Heavy-Duty Boots",
    abilitySlug: "sharpness",
    abilityName: "Sharpness",
    moves: [
      mv("ceaseless-edge", "Ceaseless Edge", "dark", "physical", 65, 90, 15, {
        contact: true,
        isSlice: true,
      }),
      mv("razor-shell", "Razor Shell", "water", "physical", 75, 95, 10, {
        contact: true,
        isSlice: true,
        targetBoosts: { defense: -1 },
        targetBoostChance: 50,
      }),
      mv("sacred-sword", "Sacred Sword", "fighting", "physical", 90, 100, 15, {
        contact: true,
        isSlice: true,
      }),
      mv("sucker-punch", "Sucker Punch", "dark", "physical", 70, 100, 5, {
        priority: 1,
        contact: true,
        requiresTargetAttack: true,
      }),
    ],
  },
};

export const SMOGON_TEAM_PRESETS: SmogonTeamPreset[] = [
  {
    id: "hyper-offense",
    name: { pt: "Hyper Offense", en: "Hyper Offense", es: "Hyper Offense", ja: "対面構築 (HO)" },
    archetype: { pt: "Pressão ofensiva imediata", en: "Immediate offensive pressure", es: "Presión ofensiva inmediata", ja: "高火力・高速圧殺" },
    members: ["dragapult", "kingambit", "gholdengo", "raging-bolt", "kyurem", "zamazenta"],
  },
  {
    id: "balance-meta",
    name: { pt: "Balance OU", en: "Balance OU", es: "Balance OU", ja: "スタンダード (Balance)" },
    archetype: { pt: "Controle, pivô e consistência", en: "Control, pivoting & consistency", es: "Control, pivote y consistencia", ja: "サイクル・安定重視" },
    members: ["great-tusk", "gholdengo", "gliscor", "alomomola", "tornadus-therian", "kingambit"],
  },
  {
    id: "bulky-setup",
    name: { pt: "Bulky Setup", en: "Bulky Setup", es: "Bulky Setup", ja: "積みサイクル" },
    archetype: { pt: "Defesa alta com sweeps letais", en: "High bulk with lethal sweepers", es: "Alta defensa con sweepers letales", ja: "耐久＋積みエース" },
    members: ["zamazenta", "raging-bolt", "gliscor", "kingambit", "alomomola", "great-tusk"],
  },
  {
    id: "wallbreakers",
    name: { pt: "Wallbreakers", en: "Wallbreakers", es: "Wallbreakers", ja: "崩し重視" },
    archetype: { pt: "Quebra qualquer muro defensivo", en: "Shatters defensive cores", es: "Rompe núcleos defensivos", ja: "受け崩し・高火力" },
    members: ["kyurem", "dragapult", "great-tusk", "gholdengo", "tornadus-therian", "raging-bolt"],
  },
  {
    id: "rain-offense",
    name: { pt: "Rain Offense", en: "Rain Offense", es: "Lluvia Ofensiva", ja: "雨パ (Rain)" },
    archetype: { pt: "Drizzle + Swift Swim + Thunder", en: "Drizzle + Swift Swim + Thunder", es: "Llovizna + Nado Rápido", ja: "あめふらし＋すいすい" },
    members: ["pelipper", "barraskewda", "zapdos", "ogerpon-wellspring", "great-tusk", "kingambit"],
  },
  {
    id: "sun-proto",
    name: { pt: "Sun Protosynthesis", en: "Sun Protosynthesis", es: "Sol Protosíntesis", ja: "晴れパ (Sun)" },
    archetype: { pt: "Drought + Walking Wake + Roaring Moon", en: "Drought + Walking Wake + Roaring Moon", es: "Sequía + Ondulagua + Bramaluna", ja: "ひでり＋古代パラドックス" },
    members: ["torkoal", "walking-wake", "roaring-moon", "raging-bolt", "hatterene", "great-tusk"],
  },
  {
    id: "sand-core",
    name: { pt: "Sand Rush Core", en: "Sand Rush Core", es: "Núcleo de Arena", ja: "砂パ (Sand)" },
    archetype: { pt: "Tyranitar + Excadrill + suporte", en: "Tyranitar + Excadrill + support", es: "Tyranitar + Excadrill + soporte", ja: "すなおこし＋すなかき" },
    members: ["tyranitar", "excadrill", "slowking-galar", "corviknight", "ogerpon-wellspring", "dragapult"],
  },
  {
    id: "grassy-offense",
    name: { pt: "Grassy Offense", en: "Grassy Offense", es: "Ofensiva Herbal", ja: "グラス対面" },
    archetype: { pt: "Rillaboom + Iron Valiant + Cinderace", en: "Rillaboom + Iron Valiant + Cinderace", es: "Rillaboom + Ferropaladín + Cinderace", ja: "ゴリランダー＋高速エース" },
    members: ["rillaboom", "iron-valiant", "cinderace", "gholdengo", "landorus-therian", "zamazenta"],
  },
  {
    id: "sharpness-pivot",
    name: { pt: "VoltTurn & Sharpness", en: "VoltTurn & Sharpness", es: "VoltTurn y Cortante", ja: "とんぼ・きれあじ" },
    archetype: { pt: "Samurott-H + Landorus-T + pivôs", en: "Samurott-H + Landorus-T + pivots", es: "Samurott-H + Landorus-T + pívots", ja: "ヒスイダイケンキ軸" },
    members: ["samurott-hisui", "landorus-therian", "gholdengo", "slowking-galar", "corviknight", "iron-valiant"],
  },
  {
    id: "fat-balance",
    name: { pt: "Bulky Defense", en: "Bulky Defense", es: "Defensa Sólida", ja: "受けループ寄り" },
    archetype: { pt: "Ting-Lu + Toxapex + Clefable", en: "Ting-Lu + Toxapex + Clefable", es: "Ting-Lu + Toxapex + Clefable", ja: "超耐久サイクル" },
    members: ["ting-lu", "toxapex", "clefable", "corviknight", "gliscor", "alomomola"],
  },
];

export function buildBattlePokemon(
  templateKey: string,
  sidePrefix: "p" | "a",
  index: number
): BattlePokemonState {
  const tpl = SMOGON_TOP_10_SETS[templateKey];
  const level = 100;
  const detail: PokemonDetail = {
    id: tpl.id,
    name: tpl.key,
    displayName: tpl.name,
    types: [...tpl.types],
    artwork: artworkUrl(tpl.id),
    shinyArtwork: artworkUrl(tpl.id),
    sprite: spriteUrl(tpl.id),
    heightMeters: 1,
    weightKg: 50,
    stats: (
      [
        ["hp", "HP"],
        ["attack", "Atk"],
        ["defense", "Def"],
        ["special-attack", "SpA"],
        ["special-defense", "SpD"],
        ["speed", "Spe"],
      ] as [StatKey, string][]
    ).map(([key, label]) => ({
      key,
      label,
      value: tpl.baseStats[key],
    })),
    baseStatTotal: Object.values(tpl.baseStats).reduce((a, b) => a + b, 0),
    abilities: [
      { slug: tpl.abilitySlug, name: tpl.abilityName, isHidden: false },
    ],
    flavorByLang: {},
    genusByLang: {},
    regionName: "Smogon OU",
    cryUrl: null,
    evolutions: [],
  };

  const stats = computeAllFinalStats(detail, {
    pokemonId: tpl.id,
    level,
    natureId: tpl.natureId,
    ivs: DEFAULT_IVS,
    evs: tpl.evs,
    stages: {
      attack: 0,
      defense: 0,
      "special-attack": 0,
      "special-defense": 0,
      speed: 0,
    },
    itemId: tpl.itemId,
    abilitySlug: tpl.abilitySlug,
    burned: false,
    poisoned: false,
    moves: [],
  });

  return {
    uid: `${sidePrefix}-${index}-${tpl.key}`,
    templateKey: tpl.key,
    id: tpl.id,
    fallbackId: tpl.fallbackId,
    showdownSlug: tpl.showdownSlug,
    name: tpl.name,
    types: [...tpl.types],
    originalTypes: [...tpl.types],
    artwork: detail.artwork,
    sprite: detail.sprite,
    animatedFront: showdownFrontUrl(tpl.showdownSlug),
    animatedBack: showdownBackUrl(tpl.showdownSlug),
    animatedFrontAlt: pokeApiShowdownFrontUrl(tpl.id),
    animatedBackAlt: pokeApiShowdownBackUrl(tpl.id),
    detail,
    level,
    natureId: tpl.natureId,
    ivs: { ...DEFAULT_IVS },
    evs: { ...tpl.evs },
    stats,
    currentHp: stats.hp,
    maxHp: stats.hp,
    status: "none",
    toxicCounter: 0,
    itemId: tpl.itemId,
    itemLabel: tpl.itemLabel,
    abilitySlug: tpl.abilitySlug,
    abilityName: tpl.abilityName,
    moves: tpl.moves.map((m) => ({ ...m, maxPp: m.pp })),
    stages: {
      attack: 0,
      defense: 0,
      "special-attack": 0,
      "special-defense": 0,
      speed: 0,
    },
    dauntlessShieldUsed: false,
    protectStreak: 0,
    lockedMoveId: null,
    fainted: false,
    boosterActive: false,
  };
}

export function buildRandomSmogonTeam(
  sidePrefix: "p" | "a",
  size: 3 | 6,
  avoidPresetId?: string,
  forcedPresetId?: string
): { preset: SmogonTeamPreset; team: BattlePokemonState[] } {
  let preset: SmogonTeamPreset;
  if (forcedPresetId) {
    preset = SMOGON_TEAM_PRESETS.find((p) => p.id === forcedPresetId) ?? SMOGON_TEAM_PRESETS[0];
  } else {
    const pool = avoidPresetId
      ? SMOGON_TEAM_PRESETS.filter((p) => p.id !== avoidPresetId)
      : SMOGON_TEAM_PRESETS;
    preset = pool[Math.floor(Math.random() * pool.length)] ?? SMOGON_TEAM_PRESETS[0];
  }
  const ordered = size === 6 ? [...preset.members] : [...preset.members].sort(() => Math.random() - 0.5).slice(0, size);
  return {
    preset,
    team: ordered.map((key, idx) => buildBattlePokemon(key, sidePrefix, idx)),
  };
}
