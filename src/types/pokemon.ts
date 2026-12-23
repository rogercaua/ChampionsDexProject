export type PokemonTypeKey =
  | "normal"
  | "fire"
  | "water"
  | "electric"
  | "grass"
  | "ice"
  | "fighting"
  | "poison"
  | "ground"
  | "flying"
  | "psychic"
  | "bug"
  | "rock"
  | "ghost"
  | "dragon"
  | "dark"
  | "steel"
  | "fairy";

export interface PokemonSummary {
  id: number;
  name: string;
  displayName: string;
  types: PokemonTypeKey[];
  artwork: string;
  shinyArtwork: string;
  sprite: string;
}

export interface PokemonStat {
  key: string;
  label: string;
  value: number;
}

export interface PokemonAbility {
  slug: string;
  name: string;
  isHidden: boolean;
}

export interface EvolutionStage {
  id: number;
  name: string;
  displayName: string;
  artwork: string;
  /** Parent stage ID in the evolution tree (used to draw directional arrows) */
  fromId?: number;
  triggerType?:
    | "level"
    | "item"
    | "happiness"
    | "affection"
    | "trade"
    | "move"
    | "mega"
    | "other";
  triggerValue?: string | number;
  /** PokéAPI item slug used to render the official item sprite icon */
  triggerItemSlug?: string;
  /** Optional secondary condition (e.g. "Dia", "Noite", "Chuva", "Troca") */
  triggerHint?: string;
  /** True when this stage is a Mega Evolution form */
  isMega?: boolean;
  /** Base species ID (1..1025) when this stage is a Mega Evolution */
  baseSpeciesId?: number;
}

export interface PokemonDetail {
  id: number;
  name: string;
  displayName: string;
  types: PokemonTypeKey[];
  artwork: string;
  shinyArtwork: string;
  sprite: string;
  heightMeters: number;
  weightKg: number;
  stats: PokemonStat[];
  baseStatTotal: number;
  abilities: PokemonAbility[];
  flavorByLang: Partial<Record<"pt" | "en" | "es" | "ja", string>>;
  genusByLang: Partial<Record<"pt" | "en" | "es" | "ja", string>>;
  regionName: string;
  cryUrl: string | null;
  evolutions: EvolutionStage[];
  isMega?: boolean;
  baseSpeciesId?: number;
  megaForms?: EvolutionStage[];
}
