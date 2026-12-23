import type { PokemonTypeKey } from "../types/pokemon";

export interface TypeMeta {
  key: PokemonTypeKey;
  label: string;
  color: string;
}

export const POKEMON_TYPES: TypeMeta[] = [
  { key: "normal", label: "Normal", color: "#a8a8a8" },
  { key: "fire", label: "Fogo", color: "#ff7a45" },
  { key: "water", label: "Água", color: "#4da6ff" },
  { key: "electric", label: "Elétrico", color: "#facc15" },
  { key: "grass", label: "Planta", color: "#4ade80" },
  { key: "ice", label: "Gelo", color: "#67e8f9" },
  { key: "fighting", label: "Lutador", color: "#f87171" },
  { key: "poison", label: "Venenoso", color: "#c084fc" },
  { key: "ground", label: "Terrestre", color: "#eab308" },
  { key: "flying", label: "Voador", color: "#93c5fd" },
  { key: "psychic", label: "Psíquico", color: "#f472b6" },
  { key: "bug", label: "Inseto", color: "#a3e635" },
  { key: "rock", label: "Pedra", color: "#d6b88d" },
  { key: "ghost", label: "Fantasma", color: "#a78bfa" },
  { key: "dragon", label: "Dragão", color: "#818cf8" },
  { key: "dark", label: "Sombrio", color: "#9ca3af" },
  { key: "steel", label: "Aço", color: "#cbd5e1" },
  { key: "fairy", label: "Fada", color: "#f9a8d4" },
];

export const TYPE_META_MAP: Record<PokemonTypeKey, TypeMeta> = POKEMON_TYPES.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<PokemonTypeKey, TypeMeta>
);

export interface RegionRange {
  id: string;
  label: string;
  genLabel: string;
  start: number;
  end: number;
}

export const REGIONS: RegionRange[] = [
  { id: "all", label: "Todas", genLabel: "Nacional", start: 1, end: 1025 },
  { id: "kanto", label: "Kanto", genLabel: "Gen 1", start: 1, end: 151 },
  { id: "johto", label: "Johto", genLabel: "Gen 2", start: 152, end: 251 },
  { id: "hoenn", label: "Hoenn", genLabel: "Gen 3", start: 252, end: 386 },
  { id: "sinnoh", label: "Sinnoh", genLabel: "Gen 4", start: 387, end: 493 },
  { id: "unova", label: "Unova", genLabel: "Gen 5", start: 494, end: 649 },
  { id: "kalos", label: "Kalos", genLabel: "Gen 6", start: 650, end: 721 },
  { id: "alola", label: "Alola", genLabel: "Gen 7", start: 722, end: 809 },
  { id: "galar", label: "Galar", genLabel: "Gen 8", start: 810, end: 905 },
  { id: "paldea", label: "Paldea", genLabel: "Gen 9", start: 906, end: 1025 },
];

export function getRegionLabelById(pokemonId: number): string {
  const match = REGIONS.find(
    (r) => r.id !== "all" && pokemonId >= r.start && pokemonId <= r.end
  );
  return match ? `${match.label} · ${match.genLabel}` : "Nacional";
}

export const STAT_LABELS: Record<string, string> = {
  hp: "HP",
  attack: "Ataque",
  defense: "Defesa",
  "special-attack": "Atq. Esp.",
  "special-defense": "Def. Esp.",
  speed: "Velocidade",
};

// Attacking type -> multipliers against defending types (only non-1x entries)
const TYPE_CHART: Record<PokemonTypeKey, Partial<Record<PokemonTypeKey, number>>> = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

export interface DefenseProfile {
  weaknesses: { type: PokemonTypeKey; multiplier: number }[];
  resistances: { type: PokemonTypeKey; multiplier: number }[];
  immunities: PokemonTypeKey[];
}

export function computeDefenseProfile(types: PokemonTypeKey[]): DefenseProfile {
  const weaknesses: { type: PokemonTypeKey; multiplier: number }[] = [];
  const resistances: { type: PokemonTypeKey; multiplier: number }[] = [];
  const immunities: PokemonTypeKey[] = [];

  for (const attacker of POKEMON_TYPES) {
    let multiplier = 1;
    for (const defender of types) {
      const m = TYPE_CHART[attacker.key][defender];
      if (m !== undefined) {
        multiplier *= m;
      }
    }
    if (multiplier === 0) {
      immunities.push(attacker.key);
    } else if (multiplier > 1) {
      weaknesses.push({ type: attacker.key, multiplier });
    } else if (multiplier < 1) {
      resistances.push({ type: attacker.key, multiplier });
    }
  }

  weaknesses.sort((a, b) => b.multiplier - a.multiplier);
  resistances.sort((a, b) => a.multiplier - b.multiplier);

  return { weaknesses, resistances, immunities };
}

export function computeTypeMultiplier(
  attackType: PokemonTypeKey,
  defenderTypes: PokemonTypeKey[]
): number {
  let multiplier = 1;
  for (const defender of defenderTypes) {
    const m = TYPE_CHART[attackType][defender];
    if (m !== undefined) {
      multiplier *= m;
    }
  }
  return multiplier;
}
