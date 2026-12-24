import { ABILITY_DESC_PT } from "../data/abilityTranslationsPt";
import {
  resolveMoveDescriptionPt,
  synthesizeMoveDescription,
  type RawPokeApiMoveMeta,
  type RawPokeApiStatChange,
} from "../data/moveTranslationsPt";
import {
  formatMegaDisplayName,
  getMegaFormsForSpecies,
  getMegaMetaById,
} from "../data/megaEvolutions";
import {
  getRegionLabelById,
  POKEMON_TYPES,
  STAT_LABELS,
} from "../data/pokemonConstants";
import type { MoveCategory, PokemonMoveData } from "../data/damageData";
import type {
  EvolutionStage,
  PokemonDetail,
  PokemonLearnMove,
  PokemonSummary,
  PokemonTypeKey,
} from "../types/pokemon";

const API_BASE = "https://pokeapi.co/api/v2";
const MAX_POKEMON_ID = 1025;

const OFFICIAL_ARTWORK = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

const SHINY_ARTWORK = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`;

const FALLBACK_SPRITE = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;

export function formatDexNumber(id: number): string {
  return `#${String(id).padStart(4, "0")}`;
}

const SPECIAL_NAMES: Record<string, string> = {
  "nidoran-f": "Nidoran ♀",
  "nidoran-m": "Nidoran ♂",
  "mr-mime": "Mr. Mime",
  "mime-jr": "Mime Jr.",
  "mr-rime": "Mr. Rime",
  "farfetchd": "Farfetch'd",
  "sirfetchd": "Sirfetch'd",
  "ho-oh": "Ho-Oh",
  "porygon-z": "Porygon-Z",
  "type-null": "Type: Null",
  "tapu-koko": "Tapu Koko",
  "tapu-lele": "Tapu Lele",
  "tapu-bulu": "Tapu Bulu",
  "tapu-fini": "Tapu Fini",
  "jangmo-o": "Jangmo-o",
  "hakamo-o": "Hakamo-o",
  "kommo-o": "Kommo-o",
  "great-tusk": "Great Tusk",
  "scream-tail": "Scream Tail",
  "brute-bonnet": "Brute Bonnet",
  "flutter-mane": "Flutter Mane",
  "slither-wing": "Slither Wing",
  "sandy-shocks": "Sandy Shocks",
  "iron-treads": "Iron Treads",
  "iron-bundle": "Iron Bundle",
  "iron-hands": "Iron Hands",
  "iron-jugulis": "Iron Jugulis",
  "iron-moth": "Iron Moth",
  "iron-thorns": "Iron Thorns",
  "iron-valiant": "Iron Valiant",
  "iron-leaves": "Iron Leaves",
  "iron-boulder": "Iron Boulder",
  "iron-crown": "Iron Crown",
  "roaring-moon": "Roaring Moon",
  "walking-wake": "Walking Wake",
  "gouging-fire": "Gouging Fire",
  "raging-bolt": "Raging Bolt",
  "wo-chien": "Wo-Chien",
  "chien-pao": "Chien-Pao",
  "ting-lu": "Ting-Lu",
  "chi-yu": "Chi-Yu",
  "flabebe": "Flabébé",
};

export function formatPokemonName(raw: string): string {
  const clean = raw.toLowerCase().trim();
  if (SPECIAL_NAMES[clean]) return SPECIAL_NAMES[clean];
  return clean
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function extractIdFromUrl(url: string): number {
  const parts = url.replace(/\/$/, "").split("/");
  return Number(parts[parts.length - 1]);
}

let catalogCache: PokemonSummary[] | null = null;
const detailCache = new Map<number, PokemonDetail>();
const moveTypeMap = new Map<string, PokemonTypeKey>();
let moveTypeMapLoaded = false;
let moveTypeMapPromise: Promise<Map<string, PokemonTypeKey>> | null = null;

export function getCachedMoveType(slug: string): PokemonTypeKey | undefined {
  return moveTypeMap.get(slug.toLowerCase().trim());
}

export async function fetchMoveTypeMap(): Promise<Map<string, PokemonTypeKey>> {
  if (moveTypeMapLoaded && moveTypeMap.size > 0) return moveTypeMap;
  if (moveTypeMapPromise) return moveTypeMapPromise;

  moveTypeMapPromise = (async () => {
    await Promise.all(
      POKEMON_TYPES.map(async (t) => {
        try {
          const res = await fetch(`${API_BASE}/type/${t.key}`);
          if (!res.ok) return;
          const data = (await res.json()) as {
            moves?: { name: string }[];
          };
          for (const mv of data.moves ?? []) {
            moveTypeMap.set(mv.name.toLowerCase(), t.key);
          }
        } catch {
          // Non-fatal
        }
      })
    );
    if (moveTypeMap.size > 0) {
      moveTypeMapLoaded = true;
    }
    moveTypeMapPromise = null;
    return moveTypeMap;
  })();

  return moveTypeMapPromise;
}

export async function fetchAllPokemon(): Promise<PokemonSummary[]> {
  if (catalogCache) return catalogCache;

  const listRes = await fetch(`${API_BASE}/pokemon?limit=${MAX_POKEMON_ID}`);
  if (!listRes.ok) {
    throw new Error("Não foi possível carregar a lista de Pokémon.");
  }
  const listData = (await listRes.json()) as {
    results: { name: string; url: string }[];
  };

  // Map id -> ordered types array and move slug -> type using the 18 type endpoints
  const typeMap = new Map<number, { slot: number; type: PokemonTypeKey }[]>();

  await Promise.all(
    POKEMON_TYPES.map(async (t) => {
      try {
        const res = await fetch(`${API_BASE}/type/${t.key}`);
        if (!res.ok) return;
        const data = (await res.json()) as {
          pokemon: { slot: number; pokemon: { name: string; url: string } }[];
          moves?: { name: string }[];
        };
        for (const entry of data.pokemon) {
          const id = extractIdFromUrl(entry.pokemon.url);
          if (id >= 1 && id <= MAX_POKEMON_ID) {
            const arr = typeMap.get(id) ?? [];
            arr.push({ slot: entry.slot, type: t.key });
            typeMap.set(id, arr);
          }
        }
        for (const mv of data.moves ?? []) {
          moveTypeMap.set(mv.name.toLowerCase(), t.key);
        }
      } catch {
        // Non-fatal: individual type metadata can also be filled in detail view
      }
    })
  );
  if (moveTypeMap.size > 0) {
    moveTypeMapLoaded = true;
  }

  const items: PokemonSummary[] = listData.results.map((entry) => {
    const id = extractIdFromUrl(entry.url);
    const orderedTypes = (typeMap.get(id) ?? [])
      .sort((a, b) => a.slot - b.slot)
      .map((item) => item.type);

    return {
      id,
      name: entry.name,
      displayName: formatPokemonName(entry.name),
      types: orderedTypes,
      artwork: OFFICIAL_ARTWORK(id),
      shinyArtwork: SHINY_ARTWORK(id),
      sprite: FALLBACK_SPRITE(id),
    };
  });

  catalogCache = items;
  return items;
}

export const getItemSpriteUrl = (slug: string): string =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${slug}.png`;

interface RawEvolutionDetail {
  min_level?: number | null;
  trigger?: { name: string };
  item?: { name: string } | null;
  held_item?: { name: string } | null;
  min_happiness?: number | null;
  min_affection?: number | null;
  min_beauty?: number | null;
  time_of_day?: string;
  known_move?: { name: string } | null;
  known_move_type?: { name: string } | null;
  trade_species?: { name: string } | null;
  needs_overworld_rain?: boolean;
  turn_upside_down?: boolean;
  relative_physical_stats?: number | null;
}

interface RawEvolutionNode {
  species: { name: string; url: string };
  evolution_details: RawEvolutionDetail[];
  evolves_to: RawEvolutionNode[];
}

function buildHint(d: RawEvolutionDetail): string | undefined {
  const parts: string[] = [];
  if (d.time_of_day === "day") parts.push("day");
  else if (d.time_of_day === "night") parts.push("night");
  else if (d.time_of_day === "dusk") parts.push("dusk");
  if (d.needs_overworld_rain) parts.push("rain");
  if (d.turn_upside_down) parts.push("upside-down");
  if (d.relative_physical_stats === 1) parts.push("Atk>Def");
  else if (d.relative_physical_stats === -1) parts.push("Def>Atk");
  else if (d.relative_physical_stats === 0) parts.push("Atk=Def");
  if (d.trade_species?.name) parts.push(formatPokemonName(d.trade_species.name));
  return parts.length > 0 ? parts.join(" · ") : undefined;
}

function parseTrigger(
  node: RawEvolutionNode
): Pick<
  EvolutionStage,
  "triggerType" | "triggerValue" | "triggerItemSlug" | "triggerHint"
> {
  const details = node.evolution_details?.[0];
  if (!details) return {};
  const triggerHint = buildHint(details);

  if (details.item?.name) {
    return {
      triggerType: "item",
      triggerValue: formatPokemonName(details.item.name),
      triggerItemSlug: details.item.name,
      triggerHint,
    };
  }
  if (details.trigger?.name === "trade") {
    return {
      triggerType: "trade",
      triggerValue: details.held_item?.name
        ? formatPokemonName(details.held_item.name)
        : undefined,
      triggerItemSlug: details.held_item?.name ?? undefined,
      triggerHint,
    };
  }
  if (details.held_item?.name) {
    return {
      triggerType: "item",
      triggerValue: formatPokemonName(details.held_item.name),
      triggerItemSlug: details.held_item.name,
      triggerHint,
    };
  }
  if (details.min_level) {
    return {
      triggerType: "level",
      triggerValue: details.min_level,
      triggerHint,
    };
  }
  if (details.min_happiness) {
    return {
      triggerType: "happiness",
      triggerValue: details.min_happiness,
      triggerHint,
    };
  }
  if (details.min_affection) {
    return {
      triggerType: "affection",
      triggerValue: details.min_affection,
      triggerHint,
    };
  }
  if (details.known_move?.name) {
    return {
      triggerType: "move",
      triggerValue: formatPokemonName(details.known_move.name),
      triggerHint,
    };
  }
  if (details.known_move_type?.name) {
    return {
      triggerType: "move",
      triggerValue: formatPokemonName(details.known_move_type.name),
      triggerHint,
    };
  }
  if (details.min_beauty) {
    return {
      triggerType: "other",
      triggerValue: "Prism Scale",
      triggerItemSlug: "prism-scale",
      triggerHint,
    };
  }
  if (details.trigger?.name) {
    return {
      triggerType: "other",
      triggerValue: formatPokemonName(details.trigger.name),
      triggerHint,
    };
  }
  return {};
}

function flattenEvolutionChain(root: RawEvolutionNode): EvolutionStage[] {
  const stages: EvolutionStage[] = [];
  const queue: { node: RawEvolutionNode; fromId?: number }[] = [{ node: root }];

  while (queue.length > 0 && stages.length < 16) {
    const { node, fromId } = queue.shift()!;
    const id = extractIdFromUrl(node.species.url);
    if (id >= 1 && id <= MAX_POKEMON_ID) {
      stages.push({
        id,
        name: node.species.name,
        displayName: formatPokemonName(node.species.name),
        artwork: OFFICIAL_ARTWORK(id),
        fromId,
        ...parseTrigger(node),
      });
    }
    for (const next of node.evolves_to ?? []) {
      queue.push({ node: next, fromId: id >= 1 && id <= MAX_POKEMON_ID ? id : fromId });
    }
  }
  return stages;
}

function buildMegaStagesForSpecies(speciesId: number): EvolutionStage[] {
  const defs = getMegaFormsForSpecies(speciesId);
  return defs.map((def) => ({
    id: def.id,
    name: def.name,
    displayName: def.displayName,
    artwork: OFFICIAL_ARTWORK(def.id),
    fromId: speciesId,
    triggerType: "mega" as const,
    triggerValue: def.stoneName,
    triggerItemSlug: def.stoneSlug,
    triggerHint: def.specialCondition ? "move" : undefined,
    isMega: true,
    baseSpeciesId: speciesId,
  }));
}

interface RawPokemonMoveEntry {
  move: { name: string };
  version_group_details: {
    level_learned_at: number;
    move_learn_method: { name: string };
    version_group: { name: string };
  }[];
}

const VERSION_GROUP_PRIORITY: string[] = [
  "scarlet-violet",
  "sword-shield",
  "brilliant-diamond-shining-pearl",
  "legends-za",
  "legends-arceus",
  "ultra-sun-ultra-moon",
  "sun-moon",
  "omega-ruby-alpha-sapphire",
  "x-y",
  "black-2-white-2",
  "black-white",
  "heartgold-soulsilver",
  "platinum",
  "diamond-pearl",
  "emerald",
  "firered-leafgreen",
  "ruby-sapphire",
  "crystal",
  "gold-silver",
  "yellow",
  "red-blue",
];

function parsePokemonLearnset(rawMoves?: RawPokemonMoveEntry[]): {
  levelUpMoves: PokemonLearnMove[];
  machineMoves: PokemonLearnMove[];
} {
  if (!rawMoves || rawMoves.length === 0) {
    return { levelUpMoves: [], machineMoves: [] };
  }

  // Group level-up entries by version group so we pick the latest mainline learnset cleanly
  const levelByVersion = new Map<string, Map<string, number>>();
  const machineSet = new Set<string>();

  for (const entry of rawMoves) {
    const slug = entry.move.name;
    for (const det of entry.version_group_details ?? []) {
      const method = det.move_learn_method?.name;
      if (method === "level-up") {
        const vg = det.version_group?.name ?? "unknown";
        let vgMap = levelByVersion.get(vg);
        if (!vgMap) {
          vgMap = new Map<string, number>();
          levelByVersion.set(vg, vgMap);
        }
        const prev = vgMap.get(slug);
        if (prev === undefined || det.level_learned_at < prev) {
          vgMap.set(slug, det.level_learned_at);
        }
      } else if (method === "machine") {
        machineSet.add(slug);
      }
    }
  }

  // Pick the highest-priority mainline version group available for this Pokémon
  let chosenLevelMap: Map<string, number> | undefined;
  for (const vg of VERSION_GROUP_PRIORITY) {
    const candidate = levelByVersion.get(vg);
    if (candidate && candidate.size > 0) {
      chosenLevelMap = candidate;
      break;
    }
  }
  if (!chosenLevelMap) {
    // Fallback to whichever version group has the most entries
    let bestSize = 0;
    for (const map of levelByVersion.values()) {
      if (map.size > bestSize) {
        bestSize = map.size;
        chosenLevelMap = map;
      }
    }
  }

  const levelUpMoves: PokemonLearnMove[] = chosenLevelMap
    ? Array.from(chosenLevelMap.entries())
        .map(([slug, level]) => ({
          slug,
          name: formatPokemonName(slug),
          level,
          type: moveTypeMap.get(slug.toLowerCase()),
        }))
        .sort((a, b) => {
          const la = a.level ?? 0;
          const lb = b.level ?? 0;
          if (la !== lb) return la - lb;
          return a.name.localeCompare(b.name);
        })
    : [];

  const machineMoves: PokemonLearnMove[] = Array.from(machineSet)
    .map((slug) => ({
      slug,
      name: formatPokemonName(slug),
      type: moveTypeMap.get(slug.toLowerCase()),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return { levelUpMoves, machineMoves };
}

function cleanFlavorText(text: string): string {
  return text.replace(/[\f\n\r]+/g, " ").replace(/\s+/g, " ").trim();
}

export async function fetchPokemonDetail(id: number): Promise<PokemonDetail> {
  const cached = detailCache.get(id);
  if (cached) return cached;

  const isMegaId = id > MAX_POKEMON_ID;
  const pokemonRes = await fetch(`${API_BASE}/pokemon/${id}`);

  if (!pokemonRes.ok) {
    throw new Error("Não foi possível carregar os detalhes deste Pokémon.");
  }

  const pData = (await pokemonRes.json()) as {
    id: number;
    name: string;
    height: number;
    weight: number;
    species?: { name: string; url: string };
    types: { slot: number; type: { name: PokemonTypeKey } }[];
    stats: { base_stat: number; stat: { name: string } }[];
    abilities: { is_hidden: boolean; ability: { name: string } }[];
    moves?: RawPokemonMoveEntry[];
    cries?: { latest?: string; legacy?: string };
  };

  const baseSpeciesId =
    pData.species?.url ? extractIdFromUrl(pData.species.url) : id;
  const speciesRes = await fetch(`${API_BASE}/pokemon-species/${baseSpeciesId}`);

  const flavorByLang: Partial<Record<"pt" | "en" | "es" | "ja", string>> = {};
  const genusByLang: Partial<Record<"pt" | "en" | "es" | "ja", string>> = {};
  let evolutions: EvolutionStage[] = [];
  let speciesMegaForms: EvolutionStage[] = [];

  if (speciesRes.ok) {
    const sData = (await speciesRes.json()) as {
      flavor_text_entries: { flavor_text: string; language: { name: string } }[];
      genera: { genus: string; language: { name: string } }[];
      evolution_chain?: { url: string };
      varieties?: { is_default: boolean; pokemon: { name: string; url: string } }[];
    };

    const langMatchers: Record<"pt" | "en" | "es" | "ja", string[]> = {
      pt: ["pt-br", "pt"],
      en: ["en"],
      es: ["es"],
      ja: ["ja", "ja-hrkt"],
    };

    (Object.keys(langMatchers) as ("pt" | "en" | "es" | "ja")[]).forEach(
      (langKey) => {
        const codes = langMatchers[langKey];
        const entry = sData.flavor_text_entries.find((e) =>
          codes.includes(e.language.name.toLowerCase())
        );
        if (entry) {
          flavorByLang[langKey] = cleanFlavorText(entry.flavor_text);
        }
        const genusEntry = sData.genera.find((g) =>
          codes.includes(g.language.name.toLowerCase())
        );
        if (genusEntry) {
          genusByLang[langKey] = genusEntry.genus;
        }
      }
    );

    if (sData.evolution_chain?.url) {
      try {
        const evoRes = await fetch(sData.evolution_chain.url);
        if (evoRes.ok) {
          const evoData = (await evoRes.json()) as { chain: RawEvolutionNode };
          evolutions = flattenEvolutionChain(evoData.chain);
        }
      } catch {
        evolutions = [];
      }
    }

    // Ensure single-stage species with Mega forms still show Base -> Mega
    if (evolutions.length === 0 && baseSpeciesId >= 1 && baseSpeciesId <= MAX_POKEMON_ID) {
      const baseVariety = sData.varieties?.find((v) => v.is_default);
      evolutions = [
        {
          id: baseSpeciesId,
          name: baseVariety?.pokemon.name ?? pData.name,
          displayName: formatPokemonName(baseVariety?.pokemon.name ?? pData.name),
          artwork: OFFICIAL_ARTWORK(baseSpeciesId),
        },
      ];
    }

    // Append Mega Evolutions for every species in the evolution chain that has one
    const seenIds = new Set(evolutions.map((e) => e.id));
    const megaAdditions: EvolutionStage[] = [];
    for (const stage of [...evolutions]) {
      for (const mega of buildMegaStagesForSpecies(stage.id)) {
        if (!seenIds.has(mega.id)) {
          seenIds.add(mega.id);
          megaAdditions.push(mega);
        }
      }
    }
    // Also discover any extra -mega varieties returned directly by PokéAPI
    for (const v of sData.varieties ?? []) {
      if (v.pokemon.name.includes("-mega")) {
        const vid = extractIdFromUrl(v.pokemon.url);
        if (!seenIds.has(vid)) {
          seenIds.add(vid);
          megaAdditions.push({
            id: vid,
            name: v.pokemon.name,
            displayName: formatMegaDisplayName(v.pokemon.name),
            artwork: OFFICIAL_ARTWORK(vid),
            fromId: baseSpeciesId,
            triggerType: "mega",
            triggerValue: "Mega Stone",
            isMega: true,
            baseSpeciesId,
          });
        }
      }
    }
    evolutions = [...evolutions, ...megaAdditions];
    speciesMegaForms = megaAdditions.filter((m) => m.baseSpeciesId === baseSpeciesId);
  }

  const megaMeta = getMegaMetaById(pData.id);
  const isMegaForm = isMegaId && (pData.name.includes("-mega") || Boolean(megaMeta));
  const displayName = megaMeta
    ? megaMeta.def.displayName
    : isMegaForm
    ? formatMegaDisplayName(pData.name)
    : formatPokemonName(pData.name);

  const orderedStats = pData.stats.map((s) => ({
    key: s.stat.name,
    label: STAT_LABELS[s.stat.name] ?? s.stat.name,
    value: s.base_stat,
  }));

  const { levelUpMoves, machineMoves } = parsePokemonLearnset(pData.moves);

  const detail: PokemonDetail = {
    id: pData.id,
    name: pData.name,
    displayName,
    types: pData.types
      .sort((a, b) => a.slot - b.slot)
      .map((t) => t.type.name),
    artwork: OFFICIAL_ARTWORK(pData.id),
    shinyArtwork: SHINY_ARTWORK(pData.id),
    sprite: FALLBACK_SPRITE(pData.id),
    heightMeters: pData.height / 10,
    weightKg: pData.weight / 10,
    stats: orderedStats,
    baseStatTotal: orderedStats.reduce((sum, s) => sum + s.value, 0),
    abilities: pData.abilities.map((a) => ({
      slug: a.ability.name,
      name: formatPokemonName(a.ability.name),
      isHidden: a.is_hidden,
    })),
    flavorByLang,
    genusByLang,
    regionName: getRegionLabelById(baseSpeciesId),
    cryUrl: pData.cries?.latest ?? pData.cries?.legacy ?? null,
    evolutions,
    isMega: isMegaForm,
    baseSpeciesId: isMegaForm ? baseSpeciesId : undefined,
    megaForms: speciesMegaForms,
    levelUpMoves,
    machineMoves,
  };

  detailCache.set(id, detail);
  return detail;
}

const moveListCache = new Map<number, string[]>();
const moveDetailCache = new Map<string, PokemonMoveData>();

export async function fetchPokemonMoveNames(pokemonId: number): Promise<string[]> {
  const cached = moveListCache.get(pokemonId);
  if (cached) return cached;

  const res = await fetch(`${API_BASE}/pokemon/${pokemonId}`);
  if (!res.ok) return [];

  const data = (await res.json()) as {
    moves: { move: { name: string } }[];
  };

  const names = data.moves.map((m) => m.move.name).sort((a, b) => a.localeCompare(b));
  moveListCache.set(pokemonId, names);
  return names;
}

export async function fetchMoveDetail(moveName: string): Promise<PokemonMoveData> {
  const key = moveName.toLowerCase().trim();
  const cached = moveDetailCache.get(key);
  if (cached) return cached;

  const res = await fetch(`${API_BASE}/move/${encodeURIComponent(key)}`);
  if (!res.ok) {
    throw new Error("Não foi possível carregar este golpe.");
  }

  const data = (await res.json()) as {
    name: string;
    power: number | null;
    accuracy: number | null;
    pp?: number | null;
    priority?: number;
    effect_chance?: number | null;
    type: { name: PokemonTypeKey };
    damage_class: { name: MoveCategory };
    target?: { name: string };
    meta?: RawPokeApiMoveMeta | null;
    stat_changes?: RawPokeApiStatChange[];
    effect_entries?: {
      short_effect: string;
      effect: string;
      language: { name: string };
    }[];
    flavor_text_entries?: {
      flavor_text: string;
      language: { name: string };
    }[];
  };

  const langMatchers: Record<"pt" | "en" | "es" | "ja", string[]> = {
    pt: ["pt-br", "pt"],
    en: ["en"],
    es: ["es"],
    ja: ["ja", "ja-hrkt"],
  };

  const effectByLang: Partial<Record<"pt" | "en" | "es" | "ja", string>> = {};
  const chanceStr =
    data.effect_chance !== null && data.effect_chance !== undefined
      ? String(data.effect_chance)
      : "";

  (Object.keys(langMatchers) as ("pt" | "en" | "es" | "ja")[]).forEach(
    (langKey) => {
      const codes = langMatchers[langKey];
      const effectEntry = data.effect_entries?.find((e) =>
        codes.includes(e.language.name.toLowerCase())
      );
      if (effectEntry?.short_effect || effectEntry?.effect) {
        effectByLang[langKey] = cleanFlavorText(
          (effectEntry.short_effect || effectEntry.effect).replace(
            /\$effect_chance%?/g,
            chanceStr ? `${chanceStr}%` : ""
          )
        );
        return;
      }
      // Prefer the most recent flavor_text_entries entry for native ES / JA descriptions
      const flavorEntries = (data.flavor_text_entries ?? []).filter((f) =>
        codes.includes(f.language.name.toLowerCase())
      );
      const latestFlavor = flavorEntries[flavorEntries.length - 1];
      if (latestFlavor?.flavor_text) {
        effectByLang[langKey] = cleanFlavorText(latestFlavor.flavor_text);
      }
    }
  );

  const metaParams = {
    power: data.power,
    category: data.damage_class.name,
    priority: data.priority ?? 0,
    effectChance: data.effect_chance ?? null,
    meta: data.meta ?? null,
    statChanges: data.stat_changes ?? [],
    targetName: data.target?.name,
  };

  // PokéAPI lacks native PT move entries — resolve curated PT / template translation / structured PT synthesis
  if (!effectByLang.pt) {
    effectByLang.pt = resolveMoveDescriptionPt(
      data.name,
      effectByLang.en,
      metaParams
    );
  }
  // Ensure EN / ES / JA also always have a localized description even for newer Gen 9 moves missing flavor text
  (["en", "es", "ja"] as const).forEach((lk) => {
    if (!effectByLang[lk]) {
      effectByLang[lk] = synthesizeMoveDescription({
        lang: lk,
        ...metaParams,
      });
    }
  });

  const moveData: PokemonMoveData = {
    id: data.name,
    name: data.name,
    displayName: formatPokemonName(data.name),
    type: data.type.name,
    power: data.power ?? 0,
    category: data.damage_class.name,
    accuracy: data.accuracy,
    pp: data.pp ?? null,
    priority: data.priority ?? 0,
    effectChance: data.effect_chance ?? null,
    effectByLang,
  };

  moveTypeMap.set(key, data.type.name);
  moveDetailCache.set(key, moveData);
  return moveData;
}

export interface AbilityDescriptionMap {
  nameByLang: Partial<Record<"pt" | "en" | "es" | "ja", string>>;
  byLang: Partial<Record<"pt" | "en" | "es" | "ja", string>>;
}

const abilityDescCache = new Map<string, AbilityDescriptionMap>();

export async function fetchAbilityDescription(
  slug: string
): Promise<AbilityDescriptionMap> {
  const key = slug.toLowerCase().trim();
  const cached = abilityDescCache.get(key);
  if (cached) return cached;

  const res = await fetch(`${API_BASE}/ability/${encodeURIComponent(key)}`);
  if (!res.ok) {
    throw new Error("Não foi possível carregar a descrição desta habilidade.");
  }

  const data = (await res.json()) as {
    names?: {
      name: string;
      language: { name: string };
    }[];
    effect_entries: {
      short_effect: string;
      effect: string;
      language: { name: string };
    }[];
    flavor_text_entries: {
      flavor_text: string;
      language: { name: string };
    }[];
  };

  const langMatchers: Record<"pt" | "en" | "es" | "ja", string[]> = {
    pt: ["pt-br", "pt"],
    en: ["en"],
    es: ["es"],
    ja: ["ja", "ja-hrkt"],
  };

  const nameByLang: Partial<Record<"pt" | "en" | "es" | "ja", string>> = {};
  const byLang: Partial<Record<"pt" | "en" | "es" | "ja", string>> = {};

  (Object.keys(langMatchers) as ("pt" | "en" | "es" | "ja")[]).forEach(
    (langKey) => {
      const codes = langMatchers[langKey];

      const nameEntry = data.names?.find((n) =>
        codes.includes(n.language.name.toLowerCase())
      );
      if (nameEntry?.name) {
        nameByLang[langKey] = nameEntry.name;
      }

      const effectEntry = data.effect_entries.find((e) =>
        codes.includes(e.language.name.toLowerCase())
      );
      if (effectEntry?.short_effect || effectEntry?.effect) {
        byLang[langKey] = cleanFlavorText(
          effectEntry.short_effect || effectEntry.effect
        );
        return;
      }
      const flavorEntry = data.flavor_text_entries.find((f) =>
        codes.includes(f.language.name.toLowerCase())
      );
      if (flavorEntry?.flavor_text) {
        byLang[langKey] = cleanFlavorText(flavorEntry.flavor_text);
      }
    }
  );

  // PokéAPI lacks native PT ability descriptions — fill from our curated PT dictionary
  if (!byLang.pt && ABILITY_DESC_PT[key]) {
    byLang.pt = ABILITY_DESC_PT[key];
  }

  const result: AbilityDescriptionMap = { nameByLang, byLang };
  abilityDescCache.set(key, result);
  return result;
}
