import type { PokemonTypeKey } from "../types/pokemon";

export type StatKey = "hp" | "attack" | "defense" | "special-attack" | "special-defense" | "speed";

export interface NatureDef {
  id: string;
  name: string;
  plus?: Exclude<StatKey, "hp">;
  minus?: Exclude<StatKey, "hp">;
}

export const NATURES: NatureDef[] = [
  { id: "hardy", name: "Hardy" },
  { id: "lonely", name: "Lonely", plus: "attack", minus: "defense" },
  { id: "brave", name: "Brave", plus: "attack", minus: "speed" },
  { id: "adamant", name: "Adamant", plus: "attack", minus: "special-attack" },
  { id: "naughty", name: "Naughty", plus: "attack", minus: "special-defense" },
  { id: "bold", name: "Bold", plus: "defense", minus: "attack" },
  { id: "docile", name: "Docile" },
  { id: "relaxed", name: "Relaxed", plus: "defense", minus: "speed" },
  { id: "impish", name: "Impish", plus: "defense", minus: "special-attack" },
  { id: "lax", name: "Lax", plus: "defense", minus: "special-defense" },
  { id: "timid", name: "Timid", plus: "speed", minus: "attack" },
  { id: "hasty", name: "Hasty", plus: "speed", minus: "defense" },
  { id: "serious", name: "Serious" },
  { id: "jolly", name: "Jolly", plus: "speed", minus: "special-attack" },
  { id: "naive", name: "Naive", plus: "speed", minus: "special-defense" },
  { id: "modest", name: "Modest", plus: "special-attack", minus: "attack" },
  { id: "mild", name: "Mild", plus: "special-attack", minus: "defense" },
  { id: "quiet", name: "Quiet", plus: "special-attack", minus: "speed" },
  { id: "bashful", name: "Bashful" },
  { id: "rash", name: "Rash", plus: "special-attack", minus: "special-defense" },
  { id: "calm", name: "Calm", plus: "special-defense", minus: "attack" },
  { id: "gentle", name: "Gentle", plus: "special-defense", minus: "defense" },
  { id: "sassy", name: "Sassy", plus: "special-defense", minus: "speed" },
  { id: "careful", name: "Careful", plus: "special-defense", minus: "special-attack" },
  { id: "quirky", name: "Quirky" },
];

export interface BattleItemDef {
  id: string;
  name: string;
  shortEffect: Record<"pt" | "en" | "es" | "ja", string>;
  typeBoost?: PokemonTypeKey;
}

export const BATTLE_ITEMS: BattleItemDef[] = [
  {
    id: "none",
    name: "None",
    shortEffect: {
      pt: "Sem item",
      en: "No item",
      es: "Sin objeto",
      ja: "持ち物なし",
    },
  },
  {
    id: "life-orb",
    name: "Life Orb",
    shortEffect: {
      pt: "1.3× dano",
      en: "1.3× damage",
      es: "1.3× daño",
      ja: "威力 1.3×",
    },
  },
  {
    id: "choice-band",
    name: "Choice Band",
    shortEffect: {
      pt: "1.5× Ataque",
      en: "1.5× Attack",
      es: "1.5× Ataque",
      ja: "こうげき 1.5×",
    },
  },
  {
    id: "choice-specs",
    name: "Choice Specs",
    shortEffect: {
      pt: "1.5× Atq. Esp.",
      en: "1.5× Sp. Atk",
      es: "1.5× At. Esp.",
      ja: "とくこう 1.5×",
    },
  },
  {
    id: "expert-belt",
    name: "Expert Belt",
    shortEffect: {
      pt: "1.2× super efetivo",
      en: "1.2× super effective",
      es: "1.2× súper eficaz",
      ja: "ばつぐん 1.2×",
    },
  },
  {
    id: "muscle-band",
    name: "Muscle Band",
    shortEffect: {
      pt: "1.1× físico",
      en: "1.1× physical",
      es: "1.1× físico",
      ja: "物理 1.1×",
    },
  },
  {
    id: "wise-glasses",
    name: "Wise Glasses",
    shortEffect: {
      pt: "1.1× especial",
      en: "1.1× special",
      es: "1.1× especial",
      ja: "特殊 1.1×",
    },
  },
  {
    id: "assault-vest",
    name: "Assault Vest",
    shortEffect: {
      pt: "1.5× Def. Esp. (defensor)",
      en: "1.5× Sp. Def (defender)",
      es: "1.5× Def. Esp. (defensor)",
      ja: "とくぼう 1.5× (防御)",
    },
  },
  {
    id: "eviolite",
    name: "Eviolite",
    shortEffect: {
      pt: "1.5× Def/Def. Esp.",
      en: "1.5× Def/Sp. Def",
      es: "1.5× Def/Def. Esp.",
      ja: "防御・特防 1.5×",
    },
  },
  {
    id: "light-ball",
    name: "Light Ball",
    shortEffect: {
      pt: "2× Atq/Atq. Esp. (Pikachu)",
      en: "2× Atk/Sp. Atk (Pikachu)",
      es: "2× Atq/At. Esp. (Pikachu)",
      ja: "攻撃・特攻 2× (ピカチュウ)",
    },
  },
  {
    id: "thick-club",
    name: "Thick Club",
    shortEffect: {
      pt: "2× Atq (Cubone/Marowak)",
      en: "2× Atk (Cubone/Marowak)",
      es: "2× Atq (Cubone/Marowak)",
      ja: "攻撃 2× (カラカラ/ガラガラ)",
    },
  },
  {
    id: "focus-sash",
    name: "Focus Sash",
    shortEffect: {
      pt: "Resiste a 1 HP (cheio)",
      en: "Survives at 1 HP (full)",
      es: "Aguanta a 1 PS (lleno)",
      ja: "HP満タン時 1耐え",
    },
  },
  {
    id: "charcoal",
    name: "Charcoal",
    typeBoost: "fire",
    shortEffect: { pt: "1.2× Fogo", en: "1.2× Fire", es: "1.2× Fuego", ja: "ほのお 1.2×" },
  },
  {
    id: "mystic-water",
    name: "Mystic Water",
    typeBoost: "water",
    shortEffect: { pt: "1.2× Água", en: "1.2× Water", es: "1.2× Agua", ja: "みず 1.2×" },
  },
  {
    id: "magnet",
    name: "Magnet",
    typeBoost: "electric",
    shortEffect: { pt: "1.2× Elétrico", en: "1.2× Electric", es: "1.2× Eléctrico", ja: "でんき 1.2×" },
  },
  {
    id: "miracle-seed",
    name: "Miracle Seed",
    typeBoost: "grass",
    shortEffect: { pt: "1.2× Planta", en: "1.2× Grass", es: "1.2× Planta", ja: "くさ 1.2×" },
  },
  {
    id: "never-melt-ice",
    name: "Never-Melt Ice",
    typeBoost: "ice",
    shortEffect: { pt: "1.2× Gelo", en: "1.2× Ice", es: "1.2× Hielo", ja: "こおり 1.2×" },
  },
  {
    id: "black-belt",
    name: "Black Belt",
    typeBoost: "fighting",
    shortEffect: { pt: "1.2× Lutador", en: "1.2× Fighting", es: "1.2× Lucha", ja: "かくとう 1.2×" },
  },
  {
    id: "poison-barb",
    name: "Poison Barb",
    typeBoost: "poison",
    shortEffect: { pt: "1.2× Venenoso", en: "1.2× Poison", es: "1.2× Veneno", ja: "どく 1.2×" },
  },
  {
    id: "soft-sand",
    name: "Soft Sand",
    typeBoost: "ground",
    shortEffect: { pt: "1.2× Terrestre", en: "1.2× Ground", es: "1.2× Tierra", ja: "じめん 1.2×" },
  },
  {
    id: "sharp-beak",
    name: "Sharp Beak",
    typeBoost: "flying",
    shortEffect: { pt: "1.2× Voador", en: "1.2× Flying", es: "1.2× Volador", ja: "ひこう 1.2×" },
  },
  {
    id: "twisted-spoon",
    name: "Twisted Spoon",
    typeBoost: "psychic",
    shortEffect: { pt: "1.2× Psíquico", en: "1.2× Psychic", es: "1.2× Psíquico", ja: "エスパー 1.2×" },
  },
  {
    id: "silver-powder",
    name: "Silver Powder",
    typeBoost: "bug",
    shortEffect: { pt: "1.2× Inseto", en: "1.2× Bug", es: "1.2× Bicho", ja: "むし 1.2×" },
  },
  {
    id: "hard-stone",
    name: "Hard Stone",
    typeBoost: "rock",
    shortEffect: { pt: "1.2× Pedra", en: "1.2× Rock", es: "1.2× Roca", ja: "いわ 1.2×" },
  },
  {
    id: "spell-tag",
    name: "Spell Tag",
    typeBoost: "ghost",
    shortEffect: { pt: "1.2× Fantasma", en: "1.2× Ghost", es: "1.2× Fantasma", ja: "ゴースト 1.2×" },
  },
  {
    id: "dragon-fang",
    name: "Dragon Fang",
    typeBoost: "dragon",
    shortEffect: { pt: "1.2× Dragão", en: "1.2× Dragon", es: "1.2× Dragón", ja: "ドラゴン 1.2×" },
  },
  {
    id: "black-glasses",
    name: "Black Glasses",
    typeBoost: "dark",
    shortEffect: { pt: "1.2× Sombrio", en: "1.2× Dark", es: "1.2× Siniestro", ja: "あく 1.2×" },
  },
  {
    id: "metal-coat",
    name: "Metal Coat",
    typeBoost: "steel",
    shortEffect: { pt: "1.2× Aço", en: "1.2× Steel", es: "1.2× Acero", ja: "はがね 1.2×" },
  },
  {
    id: "fairy-feather",
    name: "Fairy Feather",
    typeBoost: "fairy",
    shortEffect: { pt: "1.2× Fada", en: "1.2× Fairy", es: "1.2× Hada", ja: "フェアリー 1.2×" },
  },
  {
    id: "silk-scarf",
    name: "Silk Scarf",
    typeBoost: "normal",
    shortEffect: { pt: "1.2× Normal", en: "1.2× Normal", es: "1.2× Normal", ja: "ノーマル 1.2×" },
  },
];

export type MoveCategory = "physical" | "special" | "status";

export interface PokemonMoveData {
  id: string;
  name: string;
  displayName: string;
  type: PokemonTypeKey;
  power: number;
  category: MoveCategory;
  accuracy: number | null;
  pp?: number | null;
  priority?: number;
  effectChance?: number | null;
  effectByLang?: Partial<Record<"pt" | "en" | "es" | "ja", string>>;
  isCustom?: boolean;
}

export type StatValues = Record<StatKey, number>;

export interface PokemonBuildConfig {
  pokemonId: number;
  level: number;
  natureId: string;
  itemId: string;
  abilitySlug?: string;
  ivs: StatValues;
  evs: StatValues;
  stages: Record<Exclude<StatKey, "hp">, number>;
  burned: boolean;
  poisoned?: boolean;
  moves: PokemonMoveData[];
}

export const DEFAULT_IVS: StatValues = {
  hp: 31,
  attack: 31,
  defense: 31,
  "special-attack": 31,
  "special-defense": 31,
  speed: 31,
};

export const DEFAULT_EVS: StatValues = {
  hp: 0,
  attack: 0,
  defense: 0,
  "special-attack": 0,
  "special-defense": 0,
  speed: 0,
};

export const DEFAULT_STAGES: Record<Exclude<StatKey, "hp">, number> = {
  attack: 0,
  defense: 0,
  "special-attack": 0,
  "special-defense": 0,
  speed: 0,
};

export const STAT_ORDER: StatKey[] = [
  "hp",
  "attack",
  "defense",
  "special-attack",
  "special-defense",
  "speed",
];

export function createDefaultBuild(pokemonId: number): PokemonBuildConfig {
  return {
    pokemonId,
    level: 50,
    natureId: "hardy",
    itemId: "none",
    abilitySlug: undefined,
    ivs: { ...DEFAULT_IVS },
    evs: { ...DEFAULT_EVS },
    stages: { ...DEFAULT_STAGES },
    burned: false,
    poisoned: false,
    moves: [],
  };
}
