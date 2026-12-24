import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  Brain,
  CloudRain,
  Flame,
  MapPin,
  Music,
  RotateCcw,
  ScrollText,
  Shield,
  Shuffle,
  Skull,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Sun,
  Swords,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Wind,
  Zap,
} from "lucide-react";
import { NATURES } from "../data/damageData";
import { computeTypeMultiplier, TYPE_META_MAP } from "../data/pokemonConstants";
import type { PokemonTypeKey } from "../types/pokemon";
import { getMoveFxRecipe } from "../data/showdownMoveFx";
import {
  buildBattlePokemon,
  buildRandomSmogonTeam,
  SMOGON_TEAM_PRESETS,
  type BattleMoveMeta,
  type BattlePokemonState,
  type SmogonTeamPreset,
} from "../data/smogonTeams";
import { TRANSLATIONS, type Language } from "../i18n/translations";
import { chooseAiAction, chooseBestAiSwitchIndex, type BattleAiMode } from "../utils/battleAi";
import { battleAudio, type BattleMusicTrack } from "../utils/battleAudio";
import {
  cloneBattleState,
  createInitialBattleState,
  performSwitch,
  resolveBattleTurn,
  type BattleAction,
  type BattleBallEvent,
  type BattleMoveVfxEvent,
  type BattleSide,
  type BattleState,
  type BattleTimelineStep,
  type BattleWeather,
  type LogTone,
} from "../utils/battleEngine";
import { BattleMoveVfx } from "./BattleMoveVfx";
import { MoveHoverPreview } from "./MoveHoverTooltip";
import { PokeballFallback } from "./PokeballFallback";
import { PokeballTransitionVfx } from "./PokeballTransitionVfx";
import { TypeIcon } from "./TypeIcon";

interface ArenaTheme {
  id: string;
  image: string;
  name: Record<Language, string>;
  tint: string;
  pixelated?: boolean;
}

const ARENA_THEMES: ArenaTheme[] = [
  {
    id: "route",
    image: "/assets/arenas/bg-route.png",
    name: { pt: "Rota Clássica", en: "Classic Route", es: "Ruta Clásica", ja: "クラシック道路" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.22) 100%)",
    pixelated: true,
  },
  {
    id: "forest",
    image: "/assets/arenas/bg-forest.png",
    name: { pt: "Floresta", en: "Forest", es: "Bosque", ja: "森" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.24) 100%)",
    pixelated: true,
  },
  {
    id: "meadow",
    image: "/assets/arenas/bg-meadow.png",
    name: { pt: "Campo Aberto", en: "Meadow", es: "Pradera", ja: "草原" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.22) 100%)",
    pixelated: true,
  },
  {
    id: "desert",
    image: "/assets/arenas/bg-desert.png",
    name: { pt: "Deserto", en: "Desert", es: "Desierto", ja: "砂漠" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.22) 100%)",
    pixelated: true,
  },
  {
    id: "city",
    image: "/assets/arenas/bg-city.png",
    name: { pt: "Cidade", en: "City", es: "Ciudad", ja: "都市" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.26) 100%)",
    pixelated: true,
  },
  {
    id: "beach",
    image: "/assets/arenas/bg-beach.png",
    name: { pt: "Praia", en: "Beach", es: "Playa", ja: "ビーチ" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.2) 100%)",
    pixelated: true,
  },
  {
    id: "volcano",
    image: "/assets/arenas/bg-volcanocave.png",
    name: { pt: "Caverna Vulcânica", en: "Volcano Cave", es: "Cueva Volcánica", ja: "火山の洞窟" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.26) 100%)",
    pixelated: true,
  },
  {
    id: "icecave",
    image: "/assets/arenas/bg-icecave.png",
    name: { pt: "Caverna de Gelo", en: "Ice Cave", es: "Cueva de Hielo", ja: "氷の洞窟" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.22) 100%)",
    pixelated: true,
  },
  {
    id: "mountain",
    image: "/assets/arenas/bg-mountain.png",
    name: { pt: "Montanha", en: "Mountain", es: "Montaña", ja: "山道" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.22) 100%)",
    pixelated: true,
  },
  {
    id: "thunderplains",
    image: "/assets/arenas/bg-thunderplains.png",
    name: { pt: "Planície Elétrica", en: "Thunder Plains", es: "Llanura Eléctrica", ja: "雷平原" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.24) 100%)",
    pixelated: true,
  },
  {
    id: "river",
    image: "/assets/arenas/bg-river.png",
    name: { pt: "Rio / Lagoa", en: "River", es: "Río", ja: "川辺" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.22) 100%)",
    pixelated: true,
  },
  {
    id: "cave",
    image: "/assets/arenas/bg-earthycave.png",
    name: { pt: "Caverna Rochosa", en: "Earthy Cave", es: "Cueva Rocosa", ja: "岩の洞窟" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.24) 100%)",
    pixelated: true,
  },
  {
    id: "deepsea",
    image: "/assets/arenas/bg-deepsea.png",
    name: { pt: "Fundo do Mar", en: "Deep Sea", es: "Mar Profundo", ja: "深海" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.24) 100%)",
    pixelated: true,
  },
  {
    id: "stadium",
    image: "/assets/arenas/bg-spl.png",
    name: { pt: "Estádio Showdown", en: "Showdown Stadium", es: "Estadio Showdown", ja: "スタジアム" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.28) 100%)",
    pixelated: false,
  },
  {
    id: "space",
    image: "/assets/arenas/bg-space.jpg",
    name: { pt: "Espaço", en: "Space", es: "Espacio", ja: "宇宙" },
    tint: "linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.26) 100%)",
    pixelated: false,
  },
];

const MUSIC_TRACK_LABELS: Record<Language, Record<BattleMusicTrack, string>> = {
  pt: { "fast-fight": "Fast Fight (Padrão)", rival: "Rival", route: "Rota", champion: "Campeão" },
  en: { "fast-fight": "Fast Fight (Default)", rival: "Rival", route: "Route", champion: "Champion" },
  es: { "fast-fight": "Fast Fight (Predet.)", rival: "Rival", route: "Ruta", champion: "Campeón" },
  ja: { "fast-fight": "Fast Fight (標準)", rival: "ライバル", route: "道路", champion: "チャンピオン" },
};

const RANDOM_ARENA_LABEL: Record<Language, string> = {
  pt: "Cenário aleatório",
  en: "Random stage",
  es: "Escenario aleatorio",
  ja: "ランダム会場",
};

const BATTLE_MOVE_TYPE_STYLES: Record<
  PokemonTypeKey,
  { enabled: string; badge: string }
> = {
  normal: {
    enabled:
      "bg-zinc-500/12 border-zinc-400/35 hover:bg-zinc-500/22 hover:border-zinc-300/65",
    badge: "text-zinc-200",
  },
  fire: {
    enabled:
      "bg-orange-500/14 border-orange-400/40 hover:bg-orange-500/24 hover:border-orange-300/75",
    badge: "text-orange-200",
  },
  water: {
    enabled:
      "bg-sky-500/14 border-sky-400/40 hover:bg-sky-500/24 hover:border-sky-300/75",
    badge: "text-sky-200",
  },
  electric: {
    enabled:
      "bg-yellow-400/14 border-yellow-400/40 hover:bg-yellow-400/24 hover:border-yellow-300/75",
    badge: "text-yellow-200",
  },
  grass: {
    enabled:
      "bg-emerald-500/14 border-emerald-400/40 hover:bg-emerald-500/24 hover:border-emerald-300/75",
    badge: "text-emerald-200",
  },
  ice: {
    enabled:
      "bg-cyan-400/14 border-cyan-300/40 hover:bg-cyan-400/24 hover:border-cyan-200/75",
    badge: "text-cyan-200",
  },
  fighting: {
    enabled:
      "bg-red-500/14 border-red-400/40 hover:bg-red-500/24 hover:border-red-300/75",
    badge: "text-red-200",
  },
  poison: {
    enabled:
      "bg-purple-500/16 border-purple-400/42 hover:bg-purple-500/26 hover:border-purple-300/75",
    badge: "text-purple-200",
  },
  ground: {
    enabled:
      "bg-amber-500/14 border-amber-400/40 hover:bg-amber-500/24 hover:border-amber-300/75",
    badge: "text-amber-200",
  },
  flying: {
    enabled:
      "bg-blue-400/14 border-blue-300/40 hover:bg-blue-400/24 hover:border-blue-200/75",
    badge: "text-blue-200",
  },
  psychic: {
    enabled:
      "bg-pink-500/14 border-pink-400/40 hover:bg-pink-500/24 hover:border-pink-300/75",
    badge: "text-pink-200",
  },
  bug: {
    enabled:
      "bg-lime-500/14 border-lime-400/40 hover:bg-lime-500/24 hover:border-lime-300/75",
    badge: "text-lime-200",
  },
  rock: {
    enabled:
      "bg-stone-500/18 border-amber-200/35 hover:bg-stone-500/28 hover:border-amber-200/65",
    badge: "text-amber-100",
  },
  ghost: {
    enabled:
      "bg-violet-500/16 border-violet-400/42 hover:bg-violet-500/26 hover:border-violet-300/75",
    badge: "text-violet-200",
  },
  dragon: {
    enabled:
      "bg-indigo-500/16 border-indigo-400/42 hover:bg-indigo-500/26 hover:border-indigo-300/75",
    badge: "text-indigo-200",
  },
  dark: {
    enabled:
      "bg-slate-600/22 border-slate-400/40 hover:bg-slate-600/34 hover:border-slate-300/70",
    badge: "text-slate-200",
  },
  steel: {
    enabled:
      "bg-slate-400/14 border-slate-300/40 hover:bg-slate-400/24 hover:border-slate-200/70",
    badge: "text-slate-100",
  },
  fairy: {
    enabled:
      "bg-rose-400/14 border-rose-300/40 hover:bg-rose-400/24 hover:border-rose-200/75",
    badge: "text-rose-200",
  },
};

const AI_TRAINER_NAMES = [
  "Cynthia",
  "Red",
  "Blue",
  "Steven",
  "Lance",
  "Leon",
  "Nemona",
  "Volo",
  "N",
  "Iris",
  "Raihan",
  "Kieran",
  "Diantha",
  "Wallace",
  "Sabrina",
  "Giovanni",
  "Misty",
  "Erika",
  "Clair",
  "Alder",
  "Kukui",
  "Arven",
  "Penny",
  "Silver",
  "Barry",
  "Wally",
] as const;

function pickRandomAiTrainerName(exclude?: string): string {
  const pool = exclude
    ? AI_TRAINER_NAMES.filter((name) => name !== exclude)
    : [...AI_TRAINER_NAMES];
  return pool[Math.floor(Math.random() * pool.length)] ?? AI_TRAINER_NAMES[0];
}

const POSSIBLE_ITEMS_BY_KEY: Record<string, string[]> = {
  "great-tusk": ["Booster Energy", "Heavy-Duty Boots", "Leftovers", "Rocky Helmet"],
  gholdengo: ["Air Balloon", "Choice Scarf", "Choice Specs", "Leftovers"],
  kingambit: ["Black Glasses", "Heavy-Duty Boots", "Leftovers", "Lum Berry"],
  dragapult: ["Choice Band", "Choice Specs", "Heavy-Duty Boots", "Leftovers"],
  "raging-bolt": ["Booster Energy", "Choice Specs", "Heavy-Duty Boots", "Leftovers"],
  kyurem: ["Choice Specs", "Heavy-Duty Boots", "Loaded Dice", "Never-Melt Ice"],
  gliscor: ["Heavy-Duty Boots", "Leftovers", "Toxic Orb"],
  alomomola: ["Assault Vest", "Heavy-Duty Boots", "Leftovers", "Rocky Helmet"],
  "tornadus-therian": ["Assault Vest", "Choice Specs", "Heavy-Duty Boots", "Rocky Helmet"],
  zamazenta: ["Choice Band", "Heavy-Duty Boots", "Leftovers", "Life Orb"],
  "ogerpon-wellspring": ["Wellspring Mask"],
  "iron-valiant": ["Booster Energy", "Choice Specs", "Expert Belt", "Life Orb"],
  "roaring-moon": ["Booster Energy", "Choice Band", "Heavy-Duty Boots", "Leftovers"],
  "landorus-therian": ["Choice Scarf", "Leftovers", "Rocky Helmet", "Soft Sand"],
  "ting-lu": ["Heavy-Duty Boots", "Leftovers", "Red Card", "Rocky Helmet"],
  "slowking-galar": ["Assault Vest", "Black Sludge", "Heavy-Duty Boots", "Shuca Berry"],
  rillaboom: ["Assault Vest", "Choice Band", "Life Orb", "Terrain Extender"],
  corviknight: ["Heavy-Duty Boots", "Leftovers", "Rocky Helmet", "Shed Shell"],
  pelipper: ["Choice Specs", "Damp Rock", "Heavy-Duty Boots", "Rocky Helmet"],
  barraskewda: ["Choice Band", "Heavy-Duty Boots", "Life Orb", "Mystic Water"],
  torkoal: ["Charcoal", "Heat Rock", "Heavy-Duty Boots", "Leftovers"],
  "walking-wake": ["Booster Energy", "Choice Specs", "Heavy-Duty Boots", "Life Orb"],
  hatterene: ["Assault Vest", "Focus Sash", "Leftovers", "Rocky Helmet"],
  cinderace: ["Choice Band", "Heavy-Duty Boots", "Life Orb", "Protective Pads"],
  clefable: ["Heavy-Duty Boots", "Leftovers", "Life Orb", "Rocky Helmet"],
  toxapex: ["Black Sludge", "Heavy-Duty Boots", "Leftovers", "Rocky Helmet"],
  tyranitar: ["Assault Vest", "Choice Band", "Leftovers", "Smooth Rock"],
  excadrill: ["Air Balloon", "Focus Sash", "Leftovers", "Life Orb"],
  zapdos: ["Choice Specs", "Heavy-Duty Boots", "Leftovers", "Rocky Helmet"],
  "samurott-hisui": ["Assault Vest", "Choice Scarf", "Focus Sash", "Heavy-Duty Boots"],
};

function calcSpeedAt(
  base: number,
  level: number,
  iv: number,
  ev: number,
  natureMult: number
): number {
  return Math.floor(
    (Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + 5) *
      natureMult
  );
}

function stageMultiplier(stage: number): number {
  if (stage >= 0) return (2 + stage) / 2;
  return 2 / (2 - stage);
}

function getOpponentSpeedIntel(
  pokemon: BattlePokemonState,
  weather: BattleWeather
) {
  const baseSpeed =
    pokemon.detail.stats.find((s) => s.key === "speed")?.value ?? 80;
  const level = pokemon.level || 100;

  const min = calcSpeedAt(baseSpeed, level, 0, 0, 0.9);
  const neutral0 = calcSpeedAt(baseSpeed, level, 31, 0, 1.0);
  const max = calcSpeedAt(baseSpeed, level, 31, 252, 1.1);

  const possibleItems =
    POSSIBLE_ITEMS_BY_KEY[pokemon.templateKey] ?? [
      "Heavy-Duty Boots",
      "Leftovers",
      "Choice Scarf",
      "Life Orb",
    ];
  const hasScarfPossibility =
    pokemon.itemId !== null && possibleItems.includes("Choice Scarf");
  const scarfMax = hasScarfPossibility ? Math.floor(max * 1.5) : null;

  let liveMult = 1;
  const liveReasons: string[] = [];

  if (pokemon.stages.speed !== 0) {
    liveMult *= stageMultiplier(pokemon.stages.speed);
    liveReasons.push(
      `${pokemon.stages.speed > 0 ? `+${pokemon.stages.speed}` : pokemon.stages.speed} Spe`
    );
  }
  if (pokemon.status === "paralyze") {
    liveMult *= 0.5;
    liveReasons.push("PAR ×0.5");
  }
  if (weather === "rain" && pokemon.abilitySlug === "swift-swim") {
    liveMult *= 2;
    liveReasons.push("Swift Swim ×2");
  }
  if (weather === "sand" && pokemon.abilitySlug === "sand-rush") {
    liveMult *= 2;
    liveReasons.push("Sand Rush ×2");
  }

  return {
    baseSpeed,
    min,
    neutral0,
    max,
    scarfMax,
    possibleItems,
    hasLiveMod: liveReasons.length > 0,
    liveMin: Math.floor(min * liveMult),
    liveMax: Math.floor(max * liveMult),
    liveReasons,
  };
}

const OPPONENT_TIP_COPY: Record<
  Language,
  {
    speedRange: string;
    baseSpe: string;
    minLabel: string;
    neutralLabel: string;
    maxLabel: string;
    scarfMax: string;
    liveSpeed: string;
    possibleItems: string;
    itemRemoved: string;
  }
> = {
  pt: {
    speedRange: "SPD (Velocidade) Estimada",
    baseSpe: "Base",
    minLabel: "Mín (0 IV · 0 EV · -Spe)",
    neutralLabel: "Neutro (31 IV · 0 EV)",
    maxLabel: "Máx (31 IV · 252 EV · +Spe)",
    scarfMax: "Com Choice Scarf (máx.)",
    liveSpeed: "SPD atual c/ modificadores",
    possibleItems: "Possíveis Itens",
    itemRemoved: "Sem item (removido)",
  },
  en: {
    speedRange: "Estimated SPD (Speed)",
    baseSpe: "Base",
    minLabel: "Min (0 IV · 0 EV · -Spe)",
    neutralLabel: "Neutral (31 IV · 0 EV)",
    maxLabel: "Max (31 IV · 252 EV · +Spe)",
    scarfMax: "With Choice Scarf (max)",
    liveSpeed: "Current SPD w/ modifiers",
    possibleItems: "Possible Items",
    itemRemoved: "No item (knocked off)",
  },
  es: {
    speedRange: "SPD (Velocidad) Estimada",
    baseSpe: "Base",
    minLabel: "Mín (0 IV · 0 EV · -Vel)",
    neutralLabel: "Neutro (31 IV · 0 EV)",
    maxLabel: "Máx (31 IV · 252 EV · +Vel)",
    scarfMax: "Con Choice Scarf (máx.)",
    liveSpeed: "SPD actual c/ modificadores",
    possibleItems: "Posibles Objetos",
    itemRemoved: "Sin objeto (retirado)",
  },
  ja: {
    speedRange: "想定すばやさ (SPD) 範囲",
    baseSpe: "種族値",
    minLabel: "最遅 (0IV・0EV・下降)",
    neutralLabel: "無振り (31IV・0EV)",
    maxLabel: "最速 (31IV・252EV・上昇)",
    scarfMax: "スカーフ込み最速",
    liveSpeed: "補正込み実数値範囲",
    possibleItems: "想定持ち物",
    itemRemoved: "持ち物なし（消失）",
  },
};

const BATTLE_COPY: Record<
  Language,
  {
    heading: string;
    subtitle: string;
    newBattle: string;
    rematch: string;
    turn: (n: number) => string;
    you: string;
    aiLabel: string;
    aiScoring: string;
    aiExpectimax: string;
    aiScoringTip: string;
    aiExpectimaxTip: string;
    randomPreset: string;
    moves: string;
    bench: string;
    benchShort: string;
    switchRequired: string;
    victory: string;
    defeat: string;
    victorySub: string;
    defeatSub: string;
    battleLog: string;
    locked: string;
    wishPending: string;
    fainted: string;
    healthy: string;
    activeNow: string;
    nature: string;
    status: string;
    types: string;
    ability: string;
    item: string;
    physical: string;
    special: string;
    statusCat: string;
    vs: string;
    rain: string;
    sun: string;
    sand: string;
    settings: string;
    stage: string;
    team: string;
    format: string;
    aiEngine: string;
    music: string;
    immune: string;
    keysHint: string;
    resolvingTurn: string;
  }
> = {
  pt: {
    heading: "Random Battle 1v1",
    subtitle: "Enfrente uma IA com 10 times predefinidos (30 sets do Top 200 Smogon OU).",
    newBattle: "Nova batalha",
    rematch: "Revanche",
    turn: (n) => `Turno ${n}`,
    you: "Você",
    aiLabel: "IA Adversária",
    aiScoring: "Run & Bun",
    aiExpectimax: "Expectimax",
    aiScoringTip: "Pontuação Gen 3–4 / Run & Bun / Radical Red (inclui leitura anti-troca)",
    aiExpectimaxTip: "Busca probabilística 1 turno (estilo Foul Play / poke-env)",
    randomPreset: "Time aleatório",
    moves: "Golpes",
    bench: "Equipe (trocar)",
    benchShort: "Equipe",
    switchRequired: "Escolha o próximo Pokémon para entrar em campo!",
    victory: "Vitória!",
    defeat: "Derrota!",
    victorySub: "Você superou a IA do Top 200 Smogon.",
    defeatSub: "A IA levou a melhor desta vez. Tente uma revanche!",
    battleLog: "Narração",
    locked: "Choice lock",
    wishPending: "Wish ativo",
    fainted: "Desmaiado",
    healthy: "Saudável",
    activeNow: "Em campo",
    nature: "Nature",
    status: "Status",
    types: "Tipo",
    ability: "Habilidade",
    item: "Item",
    physical: "Físico",
    special: "Especial",
    statusCat: "Status",
    vs: "VS",
    rain: "Chuva",
    sun: "Sol",
    sand: "Areia",
    settings: "Configurar",
    stage: "Cenário",
    team: "Time",
    format: "Formato",
    aiEngine: "IA",
    music: "Música",
    immune: "Imune",
    keysHint: "Atalhos: teclas 1–4",
    resolvingTurn: "Em ação...",
  },
  en: {
    heading: "Random Battle 1v1",
    subtitle: "Face an AI piloting 10 predefined teams (30 Smogon OU Top 200 sets).",
    newBattle: "New battle",
    rematch: "Rematch",
    turn: (n) => `Turn ${n}`,
    you: "You",
    aiLabel: "Opponent AI",
    aiScoring: "Run & Bun",
    aiExpectimax: "Expectimax",
    aiScoringTip: "Gen 3–4 / Run & Bun / Radical Red scoring (with anti-switch reads)",
    aiExpectimaxTip: "1-turn probabilistic lookahead (Foul Play / poke-env style)",
    randomPreset: "Random team",
    moves: "Moves",
    bench: "Team (switch)",
    benchShort: "Team",
    switchRequired: "Pick the next Pokémon to send out!",
    victory: "Victory!",
    defeat: "Defeat!",
    victorySub: "You defeated the Smogon Top 200 AI.",
    defeatSub: "The AI won this round. Ready for a rematch?",
    battleLog: "Battle log",
    locked: "Choice locked",
    wishPending: "Wish pending",
    fainted: "Fainted",
    healthy: "Healthy",
    activeNow: "Active",
    nature: "Nature",
    status: "Status",
    types: "Type",
    ability: "Ability",
    item: "Item",
    physical: "Physical",
    special: "Special",
    statusCat: "Status",
    vs: "VS",
    rain: "Rain",
    sun: "Sun",
    sand: "Sand",
    settings: "Settings",
    stage: "Stage",
    team: "Team",
    format: "Format",
    aiEngine: "AI",
    music: "Music",
    immune: "Immune",
    keysHint: "Keys: 1–4",
    resolvingTurn: "In action...",
  },
  es: {
    heading: "Random Battle 1v1",
    subtitle: "Enfréntate a una IA con 10 equipos predefinidos (30 sets del Top 200 Smogon OU).",
    newBattle: "Nueva batalla",
    rematch: "Revancha",
    turn: (n) => `Turno ${n}`,
    you: "Tú",
    aiLabel: "IA Rival",
    aiScoring: "Run & Bun",
    aiExpectimax: "Expectimax",
    aiScoringTip: "Puntuación Gen 3–4 / Run & Bun / Radical Red",
    aiExpectimaxTip: "Búsqueda probabilística de 1 turno (Foul Play / poke-env)",
    randomPreset: "Equipo aleatorio",
    moves: "Movimientos",
    bench: "Equipo (cambiar)",
    benchShort: "Equipo",
    switchRequired: "¡Elige el siguiente Pokémon!",
    victory: "¡Victoria!",
    defeat: "¡Derrota!",
    victorySub: "Venciste a la IA del Top 200 de Smogon.",
    defeatSub: "La IA ganó esta vez. ¿Otra revancha?",
    battleLog: "Registro",
    locked: "Bloqueado",
    wishPending: "Wish activo",
    fainted: "Debilitado",
    healthy: "Sano",
    activeNow: "En campo",
    nature: "Naturaleza",
    status: "Estado",
    types: "Tipo",
    ability: "Habilidad",
    item: "Objeto",
    physical: "Físico",
    special: "Especial",
    statusCat: "Estado",
    vs: "VS",
    rain: "Lluvia",
    sun: "Sol",
    sand: "Arena",
    settings: "Ajustes",
    stage: "Escenario",
    team: "Equipo",
    format: "Formato",
    aiEngine: "IA",
    music: "Música",
    immune: "Inmune",
    keysHint: "Teclas: 1–4",
    resolvingTurn: "En acción...",
  },
  ja: {
    heading: "ランダムバトル 1v1",
    subtitle: "Smogon OU Top200（30体・10構築）を操るAIと1対1で対戦。",
    newBattle: "新規バトル",
    rematch: "再戦",
    turn: (n) => `ターン ${n}`,
    you: "あなた",
    aiLabel: "対戦AI",
    aiScoring: "Run & Bun",
    aiExpectimax: "Expectimax",
    aiScoringTip: "Gen3–4 / Run & Bun / Radical Red スコアリングAI",
    aiExpectimaxTip: "期待値1手先読み (Foul Play / poke-env系)",
    randomPreset: "ランダム構築",
    moves: "技",
    bench: "控え（交代）",
    benchShort: "控え",
    switchRequired: "次に出すポケモンを選んでください！",
    victory: "勝利！",
    defeat: "敗北…",
    victorySub: "Smogon Top200 AIに勝利しました。",
    defeatSub: "今回はAIの勝利。再戦しましょう！",
    battleLog: "ログ",
    locked: "こだわり固定",
    wishPending: "ねがいごと待機",
    fainted: "ひんし",
    healthy: "良好",
    activeNow: "出場中",
    nature: "性格",
    status: "状態",
    types: "タイプ",
    ability: "特性",
    item: "持ち物",
    physical: "物理",
    special: "特殊",
    statusCat: "変化",
    vs: "VS",
    rain: "雨",
    sun: "晴れ",
    sand: "砂嵐",
    settings: "設定",
    stage: "会場",
    team: "チーム",
    format: "形式",
    aiEngine: "AI",
    music: "BGM",
    immune: "無効",
    keysHint: "キー: 1〜4",
    resolvingTurn: "行動中...",
  },
};

function hpBarColor(ratio: number): string {
  if (ratio > 0.5) return "bg-emerald-400";
  if (ratio > 0.25) return "bg-amber-400";
  return "bg-rose-500";
}

function logToneClass(tone: LogTone): string {
  switch (tone) {
    case "player":
      return "text-cyan-300";
    case "ai":
      return "text-amber-300";
    case "super":
      return "text-emerald-300 font-medium";
    case "crit":
      return "text-yellow-300 font-semibold";
    case "heal":
      return "text-teal-300";
    case "status":
      return "text-violet-300";
    case "ko":
      return "text-rose-400 font-semibold";
    default:
      return "text-zinc-300";
  }
}

function StatusBadge({ status }: { status: BattlePokemonState["status"] }) {
  if (status === "none") return null;
  if (status === "burn") {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-orange-500/20 border border-orange-400/40 text-[10px] font-semibold text-orange-300">
        <Flame className="w-2.5 h-2.5" />
        BRN
      </span>
    );
  }
  if (status === "toxic" || status === "poison") {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-500/20 border border-purple-400/40 text-[10px] font-semibold text-purple-300">
        <Skull className="w-2.5 h-2.5" />
        {status === "toxic" ? "TOX" : "PSN"}
      </span>
    );
  }
  if (status === "paralyze") {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-yellow-500/20 border border-yellow-400/40 text-[10px] font-semibold text-yellow-300">
        <Zap className="w-2.5 h-2.5" />
        PAR
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-[10px] font-semibold text-sky-300">
      <Snowflake className="w-2.5 h-2.5" />
      FRZ
    </span>
  );
}

function StagePills({ stages }: { stages: BattlePokemonState["stages"] }) {
  const map: [keyof BattlePokemonState["stages"], string][] = [
    ["attack", "Atk"],
    ["defense", "Def"],
    ["special-attack", "SpA"],
    ["special-defense", "SpD"],
    ["speed", "Spe"],
  ];
  const active = map.filter(([k]) => stages[k] !== 0);
  if (active.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {active.map(([k, label]) => {
        const val = stages[k];
        return (
          <span
            key={k}
            className={`px-1.5 py-0.5 rounded text-[10px] font-[var(--font-mono)] tabular-nums border ${
              val > 0
                ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                : "bg-rose-500/15 border-rose-400/35 text-rose-300"
            }`}
          >
            {val > 0 ? `+${val}` : val} {label}
          </span>
        );
      })}
    </div>
  );
}

/**
 * Renders animated Showdown GIF sprites with graceful fallbacks:
 * 1) play.pokemonshowdown.com animated front/back GIF
 * 2) PokeAPI GitHub Showdown animated GIF
 * 3) Official static artwork (and fallback base form ID if alternate form fails)
 * 4) PokeballFallback icon
 */
function AnimatedFighterSprite({
  pokemon,
  side,
}: {
  pokemon: BattlePokemonState;
  side: "player" | "ai";
}) {
  const fallbackList = [
    side === "player" ? pokemon.animatedBack : pokemon.animatedFront,
    side === "player" ? pokemon.animatedBackAlt : pokemon.animatedFrontAlt,
    pokemon.artwork,
    ...(pokemon.fallbackId
      ? [
          `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.fallbackId}.png`,
        ]
      : []),
  ];

  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
  }, [pokemon.uid]);

  if (step >= fallbackList.length) {
    return <PokeballFallback className="w-20 h-20 text-zinc-600" />;
  }

  const isGif = step <= 1;

  return (
    <img
      src={fallbackList[step]}
      alt={pokemon.name}
      referrerPolicy="no-referrer"
      onError={() => setStep((s) => s + 1)}
      className={`select-none transition-opacity duration-200 drop-shadow-[0_14px_22px_rgba(0,0,0,0.82)] ${
        isGif
          ? "w-24 h-24 sm:w-32 sm:h-32 lg:w-36 lg:h-36 object-contain scale-105 sm:scale-110 [image-rendering:pixelated]"
          : "w-24 h-24 sm:w-32 sm:h-32 lg:w-36 lg:h-36 object-contain"
      } ${!isGif && side === "player" ? "scale-x-[-1]" : ""} ${
        pokemon.fainted ? "opacity-20 translate-y-4 grayscale" : ""
      }`}
    />
  );
}

function WeatherBadge({
  weather,
  turns,
  lang,
}: {
  weather: BattleWeather;
  turns: number;
  lang: Language;
}) {
  if (weather === "none") return null;
  const c = BATTLE_COPY[lang];
  const cfg =
    weather === "rain"
      ? {
          icon: CloudRain,
          label: c.rain,
          boxCls: "border-sky-400/75 shadow-[0_6px_22px_rgba(2,132,199,0.45)]",
          iconCls: "text-sky-300",
          turnCls: "bg-sky-500/28 text-sky-100 border-sky-400/50",
        }
      : weather === "sun"
      ? {
          icon: Sun,
          label: c.sun,
          boxCls: "border-amber-400/80 shadow-[0_6px_22px_rgba(217,119,6,0.48)]",
          iconCls: "text-amber-300",
          turnCls: "bg-amber-500/28 text-amber-100 border-amber-400/55",
        }
      : {
          icon: Wind,
          label: c.sand,
          boxCls: "border-yellow-500/80 shadow-[0_6px_22px_rgba(161,98,7,0.48)]",
          iconCls: "text-yellow-300",
          turnCls: "bg-yellow-500/28 text-yellow-100 border-yellow-400/55",
        };
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full border bg-[#090910]/90 text-white text-xs font-semibold tracking-wide backdrop-blur-md ${cfg.boxCls}`}
    >
      <Icon className={`w-4 h-4 shrink-0 ${cfg.iconCls}`} />
      <span>{cfg.label}</span>
      <span
        className={`font-[var(--font-mono)] text-[11px] font-bold px-1.5 py-0.5 rounded-full border leading-none tabular-nums ${cfg.turnCls}`}
      >
        {turns}
      </span>
    </span>
  );
}

/**
 * Non-clipped portal hover card for player's bench Pokémon:
 * Shows Types, Nature, Status/HP/Stats, Ability/Item, and all 4 Moves.
 */
function TeamMemberHoverCard({
  pokemon,
  lang,
  children,
}: {
  pokemon: BattlePokemonState;
  lang: Language;
  children: ReactNode;
}) {
  const t = TRANSLATIONS[lang];
  const c = BATTLE_COPY[lang];
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; below: boolean } | null>(null);
  const anchorRef = useRef<HTMLDivElement | null>(null);

  const updatePos = () => {
    const el = anchorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = 288;
    const left = Math.max(12, Math.min(window.innerWidth - width - 12, rect.left + rect.width / 2 - width / 2));
    const below = rect.top < 270;
    setCoords({
      top: below ? rect.bottom + 8 : rect.top - 8,
      left,
      below,
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePos();
    const onScroll = () => updatePos();
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
  }, [open]);

  const natureObj = NATURES.find((n) => n.id === pokemon.natureId);
  const natureMod =
    natureObj?.plus && natureObj?.minus
      ? ` (+${t.stats[natureObj.plus]}, -${t.stats[natureObj.minus]})`
      : "";

  const statusText = pokemon.fainted
    ? c.fainted
    : pokemon.status === "burn"
    ? "BRN"
    : pokemon.status === "toxic"
    ? "TOX"
    : pokemon.status === "poison"
    ? "PSN"
    : pokemon.status === "paralyze"
    ? "PAR"
    : pokemon.status === "freeze"
    ? "FRZ"
    : c.healthy;

  return (
    <div
      ref={anchorRef}
      className="block min-w-0"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            style={{
              position: "fixed",
              left: coords.left,
              top: coords.top,
              transform: coords.below ? "translateY(0)" : "translateY(-100%)",
              width: 288,
            }}
            className="z-[70] pointer-events-none rounded-2xl bg-[#0c0c14]/98 border border-white/20 shadow-[0_22px_55px_rgba(0,0,0,0.92)] p-3.5 backdrop-blur-md flex flex-col gap-2.5"
          >
            {/* Header: sprite, name, HP */}
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1f1f2d]">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={pokemon.animatedFront}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = pokemon.sprite;
                  }}
                  className="w-9 h-9 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{pokemon.name}</div>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    {pokemon.types.map((tp) => (
                      <span
                        key={tp}
                        className="inline-flex items-center gap-1 text-[10px] font-medium"
                        style={{ color: TYPE_META_MAP[tp].color }}
                      >
                        <TypeIcon type={tp} className="w-3.5 h-3.5 shrink-0" />
                        {t.types[tp]}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <span className="font-[var(--font-mono)] text-[11px] font-semibold text-zinc-200 tabular-nums shrink-0">
                {pokemon.currentHp}/{pokemon.maxHp}
              </span>
            </div>

            {/* Nature, Status, Ability, Item */}
            <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px]">
              <div className="truncate">
                <span className="text-zinc-500">{c.nature}: </span>
                <span className="text-zinc-200 font-medium">
                  {natureObj?.name ?? pokemon.natureId}
                  <span className="text-zinc-400">{natureMod}</span>
                </span>
              </div>
              <div className="truncate text-right">
                <span className="text-zinc-500">{c.status}: </span>
                <span className={pokemon.fainted ? "text-rose-400 font-semibold" : "text-zinc-200 font-medium"}>
                  {statusText}
                </span>
              </div>
              <div className="truncate">
                <span className="text-zinc-500">{c.ability}: </span>
                <span className="text-zinc-200">{pokemon.abilityName}</span>
              </div>
              <div className="truncate text-right">
                <span className="text-zinc-500">{c.item}: </span>
                <span className="text-zinc-200">{pokemon.itemLabel ?? "—"}</span>
              </div>
            </div>

            {/* Final Stats Strip */}
            <div className="grid grid-cols-6 gap-1 rounded-lg bg-[#14141f] border border-[#222232] px-2 py-1.5 text-center font-[var(--font-mono)] tabular-nums">
              {(
                [
                  ["hp", "HP"],
                  ["attack", "Atk"],
                  ["defense", "Def"],
                  ["special-attack", "SpA"],
                  ["special-defense", "SpD"],
                  ["speed", "Spe"],
                ] as const
              ).map(([k, lbl]) => (
                <div key={k} className="leading-tight">
                  <div className="text-[8px] text-zinc-500">{lbl}</div>
                  <div className="text-[10px] font-semibold text-zinc-200">
                    {pokemon.stats[k]}
                  </div>
                </div>
              ))}
            </div>

            {/* Moves */}
            <div className="flex flex-col gap-1">
              <div className="text-[10px] font-medium text-zinc-400">{c.moves}</div>
              <div className="grid grid-cols-2 gap-1">
                {pokemon.moves.map((mv) => (
                  <div
                    key={mv.id}
                    className="rounded-md bg-[#13131e] border border-[#212130] px-1.5 py-1 flex items-center gap-1.5 min-w-0"
                  >
                    <TypeIcon type={mv.type} className="w-3.5 h-3.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-medium text-zinc-100 truncate">
                        {mv.displayName}
                      </div>
                      <div className="text-[9px] font-[var(--font-mono)] text-zinc-500 tabular-nums">
                        {mv.power > 0 ? mv.power : "—"} ·{" "}
                        {mv.accuracy !== null ? `${mv.accuracy}%` : "∞"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

/**
 * Non-clipped portal hover card for the active opponent Pokémon:
 * Shows Speed (SPD) range across different Natures / IVs / EVs and plausible Smogon items
 * without ever leaking the AI's hidden held item.
 */
function OpponentHoverCard({
  pokemon,
  weather,
  trainerName,
  lang,
  className,
  children,
}: {
  pokemon: BattlePokemonState;
  weather: BattleWeather;
  trainerName: string;
  lang: Language;
  className?: string;
  children: ReactNode;
}) {
  const t = TRANSLATIONS[lang];
  const c = BATTLE_COPY[lang];
  const tip = OPPONENT_TIP_COPY[lang];
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; below: boolean } | null>(null);
  const anchorRef = useRef<HTMLDivElement | null>(null);

  const updatePos = () => {
    const el = anchorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = 304;
    const left = Math.max(
      12,
      Math.min(window.innerWidth - width - 12, rect.left + rect.width / 2 - width / 2)
    );
    const below = rect.top < 275;
    setCoords({
      top: below ? rect.bottom + 8 : rect.top - 8,
      left,
      below,
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePos();
    const onScroll = () => updatePos();
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
  }, [open]);

  const intel = getOpponentSpeedIntel(pokemon, weather);
  const hpPct = Math.max(0, Math.min(100, Math.round((pokemon.currentHp / pokemon.maxHp) * 100)));

  return (
    <div
      ref={anchorRef}
      className={className}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="tooltip"
            style={{
              position: "fixed",
              left: coords.left,
              top: coords.top,
              transform: coords.below ? "translateY(0)" : "translateY(-100%)",
              width: 304,
            }}
            className="z-[80] pointer-events-none rounded-2xl bg-[#0c0c14]/98 border border-amber-400/30 shadow-[0_22px_55px_rgba(0,0,0,0.92)] p-3.5 backdrop-blur-md flex flex-col gap-2.5 text-left"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1f1f2d]">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={pokemon.animatedFront}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = pokemon.sprite;
                  }}
                  className="w-9 h-9 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white truncate">
                      {pokemon.name}
                    </span>
                    <span className="font-[var(--font-mono)] text-[10px] text-zinc-500">
                      Lv.{pokemon.level}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    {pokemon.types.map((tp) => (
                      <span
                        key={tp}
                        className="inline-flex items-center gap-1 text-[10px] font-medium"
                        style={{ color: TYPE_META_MAP[tp].color }}
                      >
                        <TypeIcon type={tp} className="w-3.5 h-3.5 shrink-0" />
                        {t.types[tp]}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[10px] font-semibold text-amber-300 truncate max-w-[82px]">
                  {trainerName}
                </div>
                <div className="font-[var(--font-mono)] text-[11px] font-semibold text-zinc-200 tabular-nums">
                  {hpPct}%
                </div>
              </div>
            </div>

            {/* Ability */}
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-zinc-500">{c.ability}</span>
              <span className="text-zinc-200 font-medium">{pokemon.abilityName}</span>
            </div>

            {/* SPD (Speed) Range Box */}
            <div className="rounded-xl bg-[#13131f] border border-[#242436] p-2.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold text-cyan-300">
                  {tip.speedRange}
                </span>
                <span className="font-[var(--font-mono)] text-xs font-bold text-white tabular-nums">
                  {intel.min} – {intel.max}
                </span>
              </div>

              <div className="flex flex-col gap-1 text-[10px] font-[var(--font-mono)] tabular-nums border-t border-[#222234] pt-1.5">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="font-sans">{tip.minLabel}</span>
                  <span className="text-zinc-200">{intel.min}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="font-sans">{tip.neutralLabel}</span>
                  <span className="text-zinc-200">{intel.neutral0}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="font-sans">{tip.maxLabel}</span>
                  <span className="text-white font-semibold">{intel.max}</span>
                </div>
                {intel.scarfMax && (
                  <div className="flex items-center justify-between text-amber-300/90 pt-0.5">
                    <span className="font-sans">{tip.scarfMax}</span>
                    <span className="font-semibold">{intel.scarfMax}</span>
                  </div>
                )}
              </div>

              {intel.hasLiveMod && (
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#222234] text-[10px]">
                  <span className="text-emerald-300 truncate">
                    {tip.liveSpeed} ({intel.liveReasons.join(", ")})
                  </span>
                  <span className="font-[var(--font-mono)] font-bold text-emerald-200 tabular-nums shrink-0">
                    {intel.liveMin} – {intel.liveMax}
                  </span>
                </div>
              )}

              <div className="text-[9px] text-zinc-500 font-[var(--font-mono)]">
                {tip.baseSpe} SPD: {intel.baseSpeed}
              </div>
            </div>

            {/* Possible Held Items (Fog-of-war preserved) */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-medium text-zinc-400">
                {tip.possibleItems}
              </span>
              {pokemon.itemId === null ? (
                <span className="text-[11px] text-zinc-500 italic">
                  {tip.itemRemoved}
                </span>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {intel.possibleItems.map((itemName) => (
                    <span
                      key={itemName}
                      className="px-2 py-0.5 rounded-md bg-[#161624] border border-[#2a2a3d] text-[10px] font-medium text-zinc-200"
                    >
                      {itemName}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

function TeamBalls({ team, activeIndex }: { team: BattlePokemonState[]; activeIndex: number }) {
  return (
    <div className="flex items-center gap-1" aria-hidden="true">
      {team.map((m, idx) => (
        <span
          key={m.uid}
          title={m.name}
          className={`w-2.5 h-2.5 rounded-full border transition-all ${
            m.fainted
              ? "bg-zinc-800 border-zinc-700"
              : idx === activeIndex
              ? "bg-white border-white shadow-[0_0_8px_rgba(255,255,255,0.75)]"
              : "bg-emerald-400/80 border-emerald-300/60"
          }`}
        />
      ))}
    </div>
  );
}

interface RandomBattleArenaProps {
  lang: Language;
  onHoverSound?: () => void;
}

export function RandomBattleArena({ lang, onHoverSound }: RandomBattleArenaProps) {
  const t = TRANSLATIONS[lang];
  const c = BATTLE_COPY[lang];

  const [teamSize, setTeamSize] = useState<3 | 6>(3);
  const [aiMode, setAiMode] = useState<BattleAiMode>("scoring");
  const [selectedPresetId, setSelectedPresetId] = useState<string>("random");
  const [selectedArenaId, setSelectedArenaId] = useState<string>("random");
  const [themeIndex, setThemeIndex] = useState(0);
  const [playerPreset, setPlayerPreset] = useState<SmogonTeamPreset | null>(null);
  const [aiPreset, setAiPreset] = useState<SmogonTeamPreset | null>(null);
  const [aiTrainerName, setAiTrainerName] = useState<string>(() =>
    pickRandomAiTrainerName()
  );
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [resolving, setResolving] = useState(false);
  const [activeVfx, setActiveVfx] = useState<BattleMoveVfxEvent | null>(null);
  const [hitSide, setHitSide] = useState<BattleSide | null>(null);
  const [ballEvent, setBallEvent] = useState<BattleBallEvent | null>(null);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<"moves" | "bench" | "log">("moves");

  const initPrefs = battleAudio.getPrefs();
  const [musicEnabled, setMusicEnabled] = useState(initPrefs.musicEnabled);
  const [sfxEnabled, setSfxEnabled] = useState(initPrefs.sfxEnabled);
  const [musicTrack, setMusicTrack] = useState<BattleMusicTrack>(initPrefs.track);

  const initialSeedRef = useRef<{ pKeys: string[]; aKeys: string[] }>({
    pKeys: [],
    aKeys: [],
  });
  const localBallIdRef = useRef(5000);
  const desktopLogEndRef = useRef<HTMLDivElement | null>(null);
  const mobileLogEndRef = useRef<HTMLDivElement | null>(null);
  const vfxTimersRef = useRef<number[]>([]);

  const clearVfxTimers = () => {
    for (const id of vfxTimersRef.current) {
      window.clearTimeout(id);
    }
    vfxTimersRef.current = [];
  };

  const triggerSoundForStep = (step: BattleTimelineStep, prevLogLen: number) => {
    if (step.ballEvent) {
      if (step.ballEvent.mode === "recall") {
        battleAudio.playPokeballRecall();
      } else {
        battleAudio.playPokeballThrow();
        const popId = window.setTimeout(() => battleAudio.playPokeballPop(), 440);
        vfxTimersRef.current.push(popId);
      }
    }
    if (step.vfx) {
      battleAudio.playMoveSfx(step.vfx.moveId, step.vfx.type, step.vfx.category);
    } else if (step.hitSide) {
      const recent = step.snapshot.log.slice(prevLogLen);
      const isCrit = recent.some((l) => l.tone === "crit");
      const isSuper = recent.some((l) => l.tone === "super");
      const isKo = recent.some((l) => l.tone === "ko");
      battleAudio.playHitSfx(isSuper, isCrit);
      if (isKo) {
        const koId = window.setTimeout(() => battleAudio.playKoSfx(), 180);
        vfxTimersRef.current.push(koId);
      }
    }
  };

  const playTimeline = (steps: BattleTimelineStep[], onDone: () => void) => {
    clearVfxTimers();
    if (steps.length === 0) {
      setActiveVfx(null);
      setHitSide(null);
      setBallEvent(null);
      onDone();
      return;
    }

    let elapsed = 0;
    let prevLogLen = battle?.log.length ?? 0;

    steps.forEach((step) => {
      const waitMs = step.vfx
        ? getMoveFxRecipe(
            step.vfx.moveId,
            step.vfx.type,
            step.vfx.category,
            step.vfx.weather
          ).durationMs + step.holdMs
        : step.holdMs;

      const capturedPrevLog = prevLogLen;
      prevLogLen = step.snapshot.log.length;

      const tId = window.setTimeout(() => {
        setBattle(step.snapshot);
        setActiveVfx(step.vfx);
        setHitSide(step.hitSide);
        setBallEvent(step.ballEvent ?? null);
        triggerSoundForStep(step, capturedPrevLog);
      }, elapsed);
      vfxTimersRef.current.push(tId);
      elapsed += waitMs;
    });

    const lastStep = steps[steps.length - 1];
    const endId = window.setTimeout(() => {
      setActiveVfx(null);
      setHitSide(null);
      setBallEvent(null);
      if (lastStep.snapshot.phase === "player_win") {
        battleAudio.playVictorySfx();
      } else if (lastStep.snapshot.phase === "ai_win") {
        battleAudio.playDefeatSfx();
      }
      onDone();
    }, elapsed + 40);
    vfxTimersRef.current.push(endId);
  };

  useEffect(() => {
    return () => {
      clearVfxTimers();
      battleAudio.stopMusic();
    };
  }, []);

  const playOpeningBalls = () => {
    const id = ++localBallIdRef.current;
    setBallEvent({ id, side: "both", mode: "throw" });
    battleAudio.playPokeballThrow();
    const popId = window.setTimeout(() => battleAudio.playPokeballPop(), 440);
    const doneId = window.setTimeout(() => {
      setBallEvent(null);
      setResolving(false);
    }, 860);
    vfxTimersRef.current.push(popId, doneId);
  };

  const resolveThemeIndex = (arenaId: string): number => {
    if (arenaId === "random") {
      return Math.floor(Math.random() * ARENA_THEMES.length);
    }
    const found = ARENA_THEMES.findIndex((a) => a.id === arenaId);
    return found >= 0 ? found : 0;
  };

  const startNewBattle = (
    size: 3 | 6 = teamSize,
    forcedPreset: string = selectedPresetId,
    arenaId: string = selectedArenaId
  ) => {
    clearVfxTimers();
    setActiveVfx(null);
    setHitSide(null);
    const pGen = buildRandomSmogonTeam(
      "p",
      size,
      undefined,
      forcedPreset !== "random" ? forcedPreset : undefined
    );
    const aGen = buildRandomSmogonTeam("a", size, pGen.preset.id);
    initialSeedRef.current = {
      pKeys: pGen.team.map((m) => m.templateKey),
      aKeys: aGen.team.map((m) => m.templateKey),
    };
    setPlayerPreset(pGen.preset);
    setAiPreset(aGen.preset);
    setAiTrainerName((prev) => pickRandomAiTrainerName(prev));
    setThemeIndex(resolveThemeIndex(arenaId));
    setBattle(createInitialBattleState(pGen.team, aGen.team, lang));
    setResolving(true);
    playOpeningBalls();
  };

  const handleRematch = () => {
    battleAudio.unlockAndStartMusic();
    clearVfxTimers();
    setActiveVfx(null);
    setHitSide(null);
    const { pKeys, aKeys } = initialSeedRef.current;
    if (pKeys.length === 0 || aKeys.length === 0) {
      startNewBattle(teamSize);
      return;
    }
    const pTeam = pKeys.map((k, i) => buildBattlePokemon(k, "p", i));
    const aTeam = aKeys.map((k, i) => buildBattlePokemon(k, "a", i));
    setBattle(createInitialBattleState(pTeam, aTeam, lang));
    setResolving(true);
    playOpeningBalls();
  };

  useEffect(() => {
    startNewBattle(teamSize, selectedPresetId, selectedArenaId);
  }, [teamSize, selectedPresetId]);

  useEffect(() => {
    if (selectedArenaId !== "random") {
      setThemeIndex(resolveThemeIndex(selectedArenaId));
    }
  }, [selectedArenaId]);

  useEffect(() => {
    desktopLogEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    if (mobileTab === "log") {
      mobileLogEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [battle?.log.length, mobileTab]);

  // Auto-switch mobile command deck to Bench when forced to send out a replacement
  useEffect(() => {
    if (battle?.phase === "player_switch_required") {
      setMobileTab("bench");
    } else if (battle?.phase === "playing" && mobileTab === "bench") {
      setMobileTab("moves");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [battle?.phase]);

  const toggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    battleAudio.setMusicEnabled(next);
    if (next) battleAudio.unlockAndStartMusic();
  };

  const toggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    battleAudio.setSfxEnabled(next);
  };

  const handleTrackChange = (track: BattleMusicTrack) => {
    setMusicTrack(track);
    battleAudio.setTrack(track);
    if (musicEnabled) battleAudio.unlockAndStartMusic();
  };

  const keyboardActionRef = useRef<((idx: number) => void) | null>(null);

  // Desktop keyboard shortcuts (keys 1-4) for fast move selection
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (document.activeElement?.tagName ?? "").toUpperCase();
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const idx = ["1", "2", "3", "4"].indexOf(e.key);
      if (idx === -1) return;
      if (keyboardActionRef.current) {
        e.preventDefault();
        keyboardActionRef.current(idx);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!battle) return null;

  const theme = ARENA_THEMES[themeIndex] ?? ARENA_THEMES[0];
  const pActive = battle.player.team[battle.player.activeIndex];
  const aActive = battle.ai.team[battle.ai.activeIndex];
  const pHpPct = Math.max(0, Math.min(100, (pActive.currentHp / pActive.maxHp) * 100));
  const aHpPct = Math.max(0, Math.min(100, (aActive.currentHp / aActive.maxHp) * 100));

  const runAction = (playerAction: BattleAction) => {
    battleAudio.unlockAndStartMusic();
    if (resolving) return;
    if (battle.phase === "player_win" || battle.phase === "ai_win") return;

    if (battle.phase === "player_switch_required") {
      if (playerAction.type !== "switch") return;
      setResolving(true);
      const steps: BattleTimelineStep[] = [];
      const outgoing = battle.player.team[battle.player.activeIndex];
      if (outgoing && !outgoing.fainted) {
        steps.push({
          snapshot: cloneBattleState(battle),
          vfx: null,
          hitSide: null,
          ballEvent: { id: ++localBallIdRef.current, side: "player", mode: "recall" },
          holdMs: 600,
        });
      }
      const next = cloneBattleState(battle);
      performSwitch(next, "player", playerAction.targetIndex, lang, false);
      const aiFainted = next.ai.team[next.ai.activeIndex].fainted;
      next.phase = "playing";
      steps.push({
        snapshot: cloneBattleState(next),
        vfx: null,
        hitSide: null,
        ballEvent: { id: ++localBallIdRef.current, side: "player", mode: "throw" },
        holdMs: 840,
      });
      if (aiFainted) {
        const afterAi = cloneBattleState(next);
        const aiNext = chooseBestAiSwitchIndex(afterAi, true);
        if (aiNext !== null) {
          performSwitch(afterAi, "ai", aiNext, lang, false);
          steps.push({
            snapshot: afterAi,
            vfx: null,
            hitSide: null,
            ballEvent: { id: ++localBallIdRef.current, side: "ai", mode: "throw" },
            holdMs: 840,
          });
        }
      }
      playTimeline(steps, () => setResolving(false));
      return;
    }

    setResolving(true);
    const aiAction = chooseAiAction(battle, aiMode);
    const outcome = resolveBattleTurn(
      battle,
      playerAction,
      aiAction,
      lang,
      (st) => chooseBestAiSwitchIndex(st, true)
    );

    const steps = [...outcome.timeline];

    if (outcome.aiNeedsPostKoSwitch && outcome.state.phase !== "player_win") {
      const afterSwitch = cloneBattleState(outcome.state);
      const aiNext = chooseBestAiSwitchIndex(afterSwitch, true);
      if (aiNext !== null) {
        performSwitch(afterSwitch, "ai", aiNext, lang, false);
        if (steps.length > 0) {
          steps[steps.length - 1] = { ...steps[steps.length - 1], holdMs: 500 };
        }
        steps.push({
          snapshot: afterSwitch,
          vfx: null,
          hitSide: null,
          ballEvent: { id: ++localBallIdRef.current, side: "ai", mode: "throw" },
          holdMs: 840,
        });
      }
    }

    playTimeline(steps, () => setResolving(false));
  };

  const isGameOver = battle.phase === "player_win" || battle.phase === "ai_win";
  const needsSwitch = battle.phase === "player_switch_required";

  const canUseMove = (mv: BattleMoveMeta): boolean => {
    if (isGameOver || needsSwitch || resolving) return false;
    if (mv.pp <= 0) return false;
    if (pActive.lockedMoveId && pActive.lockedMoveId !== mv.id) return false;
    return true;
  };

  keyboardActionRef.current = (idx: number) => {
    const mv = pActive.moves[idx];
    if (!mv || !canUseMove(mv)) return;
    runAction({ type: "move", moveId: mv.id });
  };

  const playerAlive = battle.player.team.filter((m) => !m.fainted).length;
  const aiAlive = battle.ai.team.filter((m) => !m.fainted).length;
  const latestLog = battle.log[battle.log.length - 1];

  const renderEffectivenessHint = (mv: BattleMoveMeta) => {
    if (mv.category === "status") return null;
    const mult = computeTypeMultiplier(mv.type, aActive.types);
    if (mult === 1) return null;
    if (mult === 0) {
      return (
        <span className="font-[var(--font-mono)] text-[10px] font-semibold px-1.5 py-0.5 rounded bg-zinc-900/90 border border-zinc-600/50 text-zinc-400">
          0× · {c.immune}
        </span>
      );
    }
    if (mult >= 2) {
      return (
        <span className="font-[var(--font-mono)] text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 tabular-nums">
          {mult}×
        </span>
      );
    }
    return (
      <span className="font-[var(--font-mono)] text-[10px] font-medium px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-400/35 text-rose-300 tabular-nums">
        {mult}×
      </span>
    );
  };

  const renderSettingsControls = (mobile: boolean) => {
    const ctrlHeight = mobile ? "h-11" : "h-9";
    return (
      <div
        className={
          mobile
            ? "grid grid-cols-1 sm:grid-cols-2 gap-2.5"
            : "flex flex-wrap items-center gap-2"
        }
      >
        {/* Arena Stage Selector */}
        <label className={`flex items-center ${ctrlHeight} px-3 rounded-xl bg-[#111119] border border-[#232332] gap-2 min-w-0`}>
          <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <select
            value={selectedArenaId}
            onChange={(e) => setSelectedArenaId(e.target.value)}
            aria-label={RANDOM_ARENA_LABEL[lang]}
            className="w-full bg-transparent text-xs text-zinc-200 focus:outline-none cursor-pointer truncate"
          >
            <option value="random" className="bg-[#0e0e14]">
              {RANDOM_ARENA_LABEL[lang]}
            </option>
            {ARENA_THEMES.map((sc) => (
              <option key={sc.id} value={sc.id} className="bg-[#0e0e14]">
                {sc.name[lang]}
              </option>
            ))}
          </select>
        </label>

        {/* Team Preset Selector */}
        <select
          value={selectedPresetId}
          onChange={(e) => setSelectedPresetId(e.target.value)}
          aria-label={c.randomPreset}
          className={`${ctrlHeight} px-3 rounded-xl bg-[#111119] border border-[#232332] text-xs text-zinc-200 focus:outline-none focus:border-zinc-400 cursor-pointer`}
        >
          <option value="random" className="bg-[#0e0e14]">
            {c.randomPreset} ({SMOGON_TEAM_PRESETS.length})
          </option>
          {SMOGON_TEAM_PRESETS.map((preset) => (
            <option key={preset.id} value={preset.id} className="bg-[#0e0e14]">
              {preset.name[lang]}
            </option>
          ))}
        </select>

        {/* Format + AI Engine row */}
        <div className={mobile ? "flex items-center gap-2 sm:col-span-2 flex-wrap" : "flex items-center gap-2"}>
          {/* Team size toggle */}
          <div className={`flex items-center p-1 rounded-xl bg-[#111119] border border-[#232332] ${mobile ? "h-11" : "h-9"}`}>
            {([3, 6] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setTeamSize(sz)}
                className={`${mobile ? "h-9 px-3.5" : "h-7 px-3"} rounded-lg text-xs font-[var(--font-mono)] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  teamSize === sz
                    ? "bg-white text-[#050505]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {sz}v{sz}
              </button>
            ))}
          </div>

          {/* AI Engine toggle */}
          <div className={`flex items-center p-1 rounded-xl bg-[#111119] border border-[#232332] ${mobile ? "h-11 flex-1 sm:flex-none" : "h-9"}`}>
            <button
              type="button"
              onClick={() => setAiMode("scoring")}
              title={c.aiScoringTip}
              className={`${mobile ? "h-9 flex-1 justify-center px-3" : "h-7 px-2.5"} rounded-lg text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                aiMode === "scoring"
                  ? "bg-blue-500/25 text-amber-300 border border-blue-400/40"
                  : "text-zinc-400 hover:text-white border border-transparent"
              }`}
            >
              <Shield className="w-3 h-3 shrink-0" />
              {c.aiScoring}
            </button>
            <button
              type="button"
              onClick={() => setAiMode("expectimax")}
              title={c.aiExpectimaxTip}
              className={`${mobile ? "h-9 flex-1 justify-center px-3" : "h-7 px-2.5"} rounded-lg text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                aiMode === "expectimax"
                  ? "bg-violet-500/25 text-violet-200 border border-violet-400/40"
                  : "text-zinc-400 hover:text-white border border-transparent"
              }`}
            >
              <Brain className="w-3 h-3 shrink-0" />
              {c.aiExpectimax}
            </button>
          </div>

          {/* Music Track Selector */}
          <label className={`flex items-center ${ctrlHeight} px-3 rounded-xl bg-[#111119] border border-[#232332] gap-2 ${mobile ? "w-full sm:w-auto" : ""}`}>
            <Music className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <select
              value={musicTrack}
              onChange={(e) => handleTrackChange(e.target.value as BattleMusicTrack)}
              aria-label={c.music}
              className="w-full bg-transparent text-xs text-zinc-200 focus:outline-none cursor-pointer"
            >
              {(["fast-fight", "rival", "route", "champion"] as BattleMusicTrack[]).map((tr) => (
                <option key={tr} value={tr} className="bg-[#0e0e14]">
                  {MUSIC_TRACK_LABELS[lang][tr]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    );
  };

  const renderLogEntries = (endRef: React.RefObject<HTMLDivElement | null>) => (
    <>
      {battle.log.map((entry) => (
        <div
          key={entry.id}
          className="flex items-baseline gap-2.5 border-b border-[#161622] pb-1.5 last:border-b-0"
        >
          <span className="font-[var(--font-mono)] text-[10px] text-zinc-600 tabular-nums shrink-0 w-6">
            T{entry.turn}
          </span>
          <span className={logToneClass(entry.tone)}>{entry.text}</span>
        </div>
      ))}
      <div ref={endRef} />
    </>
  );

  return (
    <section className="flex flex-col gap-3.5 sm:gap-5" aria-label={c.heading}>
      {/* Compact Arena Header — puts Battle Stage immediately above the fold on mobile & PC */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-[var(--font-display)] text-xl sm:text-[clamp(1.65rem,2.6vw,2.2rem)] font-bold tracking-tight text-white leading-tight truncate">
              {c.heading}
            </h1>
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-zinc-400 mt-0.5 truncate">
              <span className="font-[var(--font-mono)] tabular-nums text-zinc-300">
                {teamSize}v{teamSize}
              </span>
              <span aria-hidden="true">·</span>
              <span>{aiMode === "scoring" ? c.aiScoring : c.aiExpectimax}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{theme.name[lang]}</span>
              {playerPreset && aiPreset && (
                <>
                  <span aria-hidden="true" className="hidden md:inline">·</span>
                  <span className="hidden md:inline text-zinc-500 truncate">
                    {playerPreset.name[lang]} {c.vs} {aiPreset.name[lang]}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Quick Music & SFX toggles */}
            <button
              type="button"
              onClick={toggleMusic}
              title={musicEnabled ? "Mute music" : "Play music"}
              aria-label={musicEnabled ? "Mute music" : "Play music"}
              className={`h-10 w-10 sm:h-9 sm:w-9 rounded-xl border inline-flex items-center justify-center transition-colors cursor-pointer ${
                musicEnabled
                  ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                  : "bg-[#0e0e14] border-[#22222f] text-zinc-500 hover:text-zinc-200"
              }`}
            >
              <Music className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleSfx}
              title={sfxEnabled ? "Mute SFX" : "Enable SFX"}
              aria-label={sfxEnabled ? "Mute SFX" : "Enable SFX"}
              className={`h-10 w-10 sm:h-9 sm:w-9 rounded-xl border inline-flex items-center justify-center transition-colors cursor-pointer ${
                sfxEnabled
                  ? "bg-cyan-500/15 border-cyan-400/35 text-cyan-300"
                  : "bg-[#0e0e14] border-[#22222f] text-zinc-500 hover:text-zinc-200"
              }`}
            >
              {sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Mobile collapsible settings trigger */}
            <button
              type="button"
              onClick={() => setMobileSettingsOpen((v) => !v)}
              aria-expanded={mobileSettingsOpen}
              aria-label={c.settings}
              className={`lg:hidden h-10 px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                mobileSettingsOpen
                  ? "bg-white/14 border-white/40 text-white"
                  : "bg-[#0e0e14] border-[#22222f] text-zinc-300 hover:text-white"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{c.settings}</span>
            </button>

            {/* Primary CTA: New Battle */}
            <button
              type="button"
              onClick={() => {
                battleAudio.unlockAndStartMusic();
                startNewBattle(teamSize, selectedPresetId, selectedArenaId);
              }}
              className="h-10 sm:h-9 px-3.5 sm:px-4 rounded-xl bg-white text-[#050505] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-zinc-200 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5 shrink-0" />
              <span>{c.newBattle}</span>
            </button>
          </div>
        </div>

        {/* Desktop always-visible single-line settings bar */}
        <div className="hidden lg:flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#0b0b11] border border-[#1d1d28]">
          {renderSettingsControls(false)}
          <span className="font-[var(--font-mono)] text-[11px] text-zinc-500 tabular-nums whitespace-nowrap shrink-0">
            {c.turn(battle.turn)}
          </span>
        </div>

        {/* Mobile expandable settings panel */}
        {mobileSettingsOpen && (
          <div className="lg:hidden rounded-2xl bg-[#0b0b11] border border-[#1f1f2c] p-3.5">
            {renderSettingsControls(true)}
          </div>
        )}
      </div>

      {/* Main Responsive Workspace: Single focused stack on Mobile/Tablet, 2-Column Arena + Side Log on PC */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 xl:gap-5 items-start">
        {/* Left / Primary Column: 2D Battle Stage + Command Deck */}
        <div className="xl:col-span-8 flex flex-col gap-3.5 sm:gap-4 min-w-0">
          {/* 2D Battle Stage with Diagonal Authentic Positioning */}
          <div className="prism-always">
            <div className="prism-glow" aria-hidden="true" />
            <div className="prism-modal-ring">
              <div
                className={`prism-modal-surface relative overflow-hidden h-[315px] sm:h-[390px] lg:h-[420px] ${(() => {
                  if (!activeVfx) return "";
                  const r = getMoveFxRecipe(
                    activeVfx.moveId,
                    activeVfx.type,
                    activeVfx.category,
                    activeVfx.weather
                  );
                  const parity = activeVfx.id % 2 === 0 ? "a" : "b";
                  if (r.shake === "quake") return `vfx-shake-quake-${parity}`;
                  if (r.shake === "heavy" || activeVfx.superEffective || activeVfx.critical) {
                    return `vfx-shake-heavy-${parity}`;
                  }
                  if (r.shake === "light") return `vfx-shake-light-${parity}`;
                  return "";
                })()}`}
              >
                <BattleMoveVfx event={activeVfx} />
                <PokeballTransitionVfx event={ballEvent} />

                {/* Layer 1: Authentic 2D Pokémon battle background */}
                <img
                  src={theme.image}
                  alt=""
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 w-full h-full object-cover object-center select-none ${
                    theme.pixelated ? "[image-rendering:pixelated]" : ""
                  }`}
                />

                {/* Layer 2: Soft vignette for HUD contrast */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{ background: theme.tint }}
                />

                {/* Layer 3: Live Weather Overlay */}
                {battle.weather === "rain" && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 battle-weather-rain opacity-90"
                  />
                )}
                {battle.weather === "sun" && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 battle-weather-sun"
                  />
                )}
                {battle.weather === "sand" && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 battle-weather-sand opacity-90"
                  />
                )}

                {/* Weather Badge (high-contrast, non-overlapping on mobile & desktop) */}
                {battle.weather !== "none" && (
                  <div className="absolute top-2 right-2 sm:top-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-20">
                    <WeatherBadge
                      weather={battle.weather}
                      turns={battle.weatherTurns}
                      lang={lang}
                    />
                  </div>
                )}

                {/* Top-Left: Opponent AI HUD Card with hover intel (SPD range + possible items) */}
                <OpponentHoverCard
                  pokemon={aActive}
                  weather={battle.weather}
                  trainerName={aiTrainerName}
                  lang={lang}
                  className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 z-10 w-[56%] max-w-[215px] sm:w-[300px] sm:max-w-none"
                >
                  <div
                    tabIndex={0}
                    className="rounded-xl sm:rounded-2xl bg-[#090910]/86 border border-white/14 hover:border-amber-300/45 px-2.5 py-2 sm:p-3.5 flex flex-col gap-1.5 sm:gap-2 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.6)] transition-colors cursor-help focus:outline-none focus-visible:border-amber-300/70"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                        <span
                          title={c.aiLabel}
                          className="text-[10px] font-semibold text-amber-300 tracking-wide truncate max-w-[84px] sm:max-w-[120px]"
                        >
                          {aiTrainerName}
                        </span>
                        <TeamBalls team={battle.ai.team} activeIndex={battle.ai.activeIndex} />
                      </div>
                      <span className="font-[var(--font-mono)] text-[10px] sm:text-[11px] text-zinc-400 tabular-nums shrink-0">
                        T{battle.turn}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h2 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-white truncate">
                          {aActive.name}
                        </h2>
                        <StatusBadge status={aActive.status} />
                      </div>
                      <span className="font-[var(--font-mono)] text-[11px] sm:text-xs font-semibold text-zinc-100 tabular-nums shrink-0">
                        {Math.round(aHpPct)}%
                      </span>
                    </div>

                    <div className="w-full h-2 sm:h-2.5 rounded-full bg-[#1a1a26] overflow-hidden border border-white/10">
                      <div
                        className={`h-full transition-all duration-300 ${hpBarColor(aHpPct / 100)}`}
                        style={{ width: `${aHpPct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-zinc-400">
                      <div className="flex items-center gap-1.5 shrink-0">
                        {aActive.types.map((tp) => (
                          <span
                            key={tp}
                            className="inline-flex items-center gap-1"
                            style={{ color: TYPE_META_MAP[tp].color }}
                          >
                            <TypeIcon type={tp} className="w-3.5 h-3.5 shrink-0" />
                            <span className="hidden sm:inline">{t.types[tp]}</span>
                          </span>
                        ))}
                      </div>
                      <span className="text-zinc-400 truncate">{aActive.abilityName}</span>
                    </div>

                    <StagePills stages={aActive.stages} />
                  </div>
                </OpponentHoverCard>

                {/* Upper-Right: Opponent Animated Sprite aligned to 77% / 29% battle pad (hoverable for SPD & items) */}
                <OpponentHoverCard
                  pokemon={aActive}
                  weather={battle.weather}
                  trainerName={aiTrainerName}
                  lang={lang}
                  className="absolute top-[11%] right-[4%] sm:top-[10%] sm:right-[10%] z-10 flex flex-col items-center cursor-help"
                >
                  <div
                    className={`relative z-10 flex items-end justify-center h-24 sm:h-32 lg:h-36 ${
                      ballEvent && (ballEvent.side === "ai" || ballEvent.side === "both")
                        ? ballEvent.mode === "recall"
                          ? "pkmn-recall"
                          : "pkmn-summon"
                        : hitSide === "ai"
                        ? "animate-battle-hit"
                        : activeVfx && activeVfx.side === "ai" && activeVfx.targetSide !== "ai"
                        ? "animate-battle-lunge-left"
                        : ""
                    }`}
                  >
                    <AnimatedFighterSprite pokemon={aActive} side="ai" />
                  </div>
                  <div
                    aria-hidden="true"
                    className="w-24 sm:w-32 h-4 sm:h-6 -mt-2.5 sm:-mt-3 rounded-[100%] bg-black/45 blur-[3px]"
                  />
                </OpponentHoverCard>

                {/* Lower-Left: Player Animated Sprite aligned to 23% / 71% battle pad */}
                <div className="pointer-events-none absolute bottom-[44px] left-[4%] sm:bottom-[50px] sm:left-[10%] z-10 flex flex-col items-center">
                  <div
                    className={`relative z-10 flex items-end justify-center h-24 sm:h-32 lg:h-36 ${
                      ballEvent && (ballEvent.side === "player" || ballEvent.side === "both")
                        ? ballEvent.mode === "recall"
                          ? "pkmn-recall"
                          : "pkmn-summon"
                        : hitSide === "player"
                        ? "animate-battle-hit"
                        : activeVfx && activeVfx.side === "player" && activeVfx.targetSide !== "player"
                        ? "animate-battle-lunge-right"
                        : ""
                    }`}
                  >
                    <AnimatedFighterSprite pokemon={pActive} side="player" />
                  </div>
                  <div
                    aria-hidden="true"
                    className="w-28 sm:w-36 h-5 sm:h-7 -mt-2.5 sm:-mt-3 rounded-[100%] bg-black/50 blur-[4px]"
                  />
                </div>

                {/* Bottom-Right: Player HUD Card */}
                <div className="absolute bottom-[46px] right-2.5 sm:bottom-[54px] sm:right-4 z-10 w-[58%] max-w-[225px] sm:w-[310px] sm:max-w-none rounded-xl sm:rounded-2xl bg-[#090910]/86 border border-white/16 px-2.5 py-2 sm:p-3.5 flex flex-col gap-1.5 sm:gap-2 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.6)]">
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                      <span className="text-[10px] font-semibold text-cyan-300 tracking-wide shrink-0">
                        {c.you}
                      </span>
                      <TeamBalls team={battle.player.team} activeIndex={battle.player.activeIndex} />
                    </div>
                    {battle.player.wish && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-teal-300 shrink-0">
                        <Sparkles className="w-2.5 h-2.5" />
                        {c.wishPending}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h2 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-white truncate">
                        {pActive.name}
                      </h2>
                      <StatusBadge status={pActive.status} />
                    </div>
                    <span className="font-[var(--font-mono)] text-[11px] sm:text-xs font-semibold text-white tabular-nums shrink-0">
                      {pActive.currentHp}/{pActive.maxHp}
                    </span>
                  </div>

                  <div className="w-full h-2 sm:h-2.5 rounded-full bg-[#1a1a26] overflow-hidden border border-white/10">
                    <div
                      className={`h-full transition-all duration-300 ${hpBarColor(pHpPct / 100)}`}
                      style={{ width: `${pHpPct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-zinc-400">
                    <div className="flex items-center gap-1.5 shrink-0">
                      {pActive.types.map((tp) => (
                        <span
                          key={tp}
                          className="inline-flex items-center gap-1"
                          style={{ color: TYPE_META_MAP[tp].color }}
                        >
                          <TypeIcon type={tp} className="w-3.5 h-3.5 shrink-0" />
                          <span className="hidden sm:inline">{t.types[tp]}</span>
                        </span>
                      ))}
                    </div>
                    <span className="text-zinc-400 truncate">
                      {pActive.abilityName}
                      {pActive.itemLabel ? ` · ${pActive.itemLabel}` : ""}
                    </span>
                  </div>

                  <StagePills stages={pActive.stages} />
                </div>

                {/* Bottom Live Battle Dialogue Strip — shows latest action right on the stage */}
                <div className="absolute inset-x-0 bottom-0 h-9 sm:h-10 z-15 bg-[#07070d]/92 border-t border-white/12 backdrop-blur-md px-3 sm:px-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0 text-xs">
                    {latestLog ? (
                      <>
                        <span className="font-[var(--font-mono)] text-[10px] text-zinc-500 tabular-nums shrink-0">
                          T{latestLog.turn}
                        </span>
                        <span className={`truncate ${logToneClass(latestLog.tone)}`}>
                          {latestLog.text}
                        </span>
                      </>
                    ) : (
                      <span className="text-zinc-400 truncate">{c.subtitle}</span>
                    )}
                  </div>
                  {resolving && (
                    <span className="text-[10px] font-[var(--font-mono)] text-zinc-400 shrink-0 whitespace-nowrap">
                      {c.resolvingTurn}
                    </span>
                  )}
                </div>

                {/* Centered Game Over Overlay */}
                {isGameOver && (
                  <div className="absolute inset-0 z-30 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="animate-modal-pop w-full max-w-md rounded-2xl border border-white/20 bg-[#0b0b13]/96 p-5 sm:p-6 flex flex-col items-center text-center gap-4 shadow-[0_24px_64px_rgba(0,0,0,0.92)]">
                      <Trophy
                        className={`w-9 h-9 ${
                          battle.phase === "player_win" ? "text-amber-300" : "text-rose-400"
                        }`}
                      />
                      <div>
                        <h3 className="font-[var(--font-display)] text-2xl font-bold text-white">
                          {battle.phase === "player_win" ? c.victory : c.defeat}
                        </h3>
                        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                          {battle.phase === "player_win" ? c.victorySub : c.defeatSub}
                        </p>
                        <div className="mt-2 font-[var(--font-mono)] text-xs text-zinc-300 tabular-nums">
                          {c.you} {playerAlive} — {aiAlive} {aiTrainerName} · {c.turn(battle.turn)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={handleRematch}
                          className="flex-1 sm:flex-none h-11 px-4 rounded-xl border border-[#2d2d3d] bg-[#14141e] text-xs font-medium text-zinc-200 hover:text-white hover:border-zinc-400 inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          {c.rematch}
                        </button>
                        <button
                          type="button"
                          onClick={() => startNewBattle(teamSize, selectedPresetId, selectedArenaId)}
                          className="flex-1 sm:flex-none h-11 px-5 rounded-xl bg-white text-[#050505] text-xs font-semibold hover:bg-zinc-200 inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Shuffle className="w-3.5 h-3.5" />
                          {c.newBattle}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile/Tablet Thumb-Friendly Command Switcher (hidden on xl desktop where all 3 are visible) */}
          <div
            role="tablist"
            aria-label="Battle controls"
            className="xl:hidden grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#0c0c12] border border-[#1f1f2b]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === "moves"}
              onClick={() => setMobileTab("moves")}
              className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                mobileTab === "moves"
                  ? "bg-white text-[#050505]"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Swords className="w-3.5 h-3.5 shrink-0" />
              <span>{c.moves}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === "bench"}
              onClick={() => setMobileTab("bench")}
              className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                mobileTab === "bench"
                  ? "bg-white text-[#050505]"
                  : needsSwitch
                  ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/50"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>{c.benchShort}</span>
              <span
                className={`font-[var(--font-mono)] text-[10px] tabular-nums ${
                  mobileTab === "bench" ? "text-zinc-700" : "text-zinc-500"
                }`}
              >
                {playerAlive}/{battle.player.team.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === "log"}
              onClick={() => setMobileTab("log")}
              className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                mobileTab === "log"
                  ? "bg-white text-[#050505]"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <ScrollText className="w-3.5 h-3.5 shrink-0" />
              <span>{c.battleLog}</span>
              <span
                className={`font-[var(--font-mono)] text-[10px] tabular-nums ${
                  mobileTab === "log" ? "text-zinc-700" : "text-zinc-500"
                }`}
              >
                T{battle.turn}
              </span>
            </button>
          </div>

          {/* Command Deck Card (Moves + Bench on desktop; Active Mobile Tab on < xl) */}
          <div className="rounded-2xl bg-[#0c0c12] border border-[#1e1e29] p-3.5 sm:p-5 flex flex-col gap-5">
            {/* Moves Section */}
            <div
              className={`${
                mobileTab === "moves" ? "flex" : "hidden xl:flex"
              } flex-col gap-2.5`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-medium text-zinc-300 inline-flex items-center gap-1.5">
                  <Swords className="w-3.5 h-3.5 text-zinc-400" />
                  {c.moves}
                </h3>
                <div className="flex items-center gap-3">
                  {pActive.lockedMoveId && (
                    <span className="text-[11px] text-amber-300 font-medium">
                      {c.locked}
                    </span>
                  )}
                  {needsSwitch && (
                    <span className="text-[11px] text-cyan-300 font-medium">
                      {c.switchRequired}
                    </span>
                  )}
                  {!needsSwitch && !pActive.lockedMoveId && (
                    <span className="hidden xl:inline text-[11px] text-zinc-500 font-[var(--font-mono)]">
                      {c.keysHint}
                    </span>
                  )}
                </div>
              </div>

              {/* 2x2 Type-Colored Move Grid (both mobile & PC!) */}
              <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                {pActive.moves.map((mv, mvIdx) => {
                  const enabled = canUseMove(mv);
                  const meta = TYPE_META_MAP[mv.type];
                  const typeStyle = BATTLE_MOVE_TYPE_STYLES[mv.type];
                  const ppRatio = mv.maxPp > 0 ? mv.pp / mv.maxPp : 0;
                  const ppColor =
                    mv.pp <= 0
                      ? "text-rose-400"
                      : ppRatio <= 0.25
                      ? "text-amber-300"
                      : "text-zinc-300";

                  return (
                    <MoveHoverPreview
                      key={mv.id}
                      moveName={mv.name}
                      initialMove={mv}
                      lang={lang}
                      championsMode={false}
                    >
                      <button
                        type="button"
                        disabled={!enabled}
                        onMouseEnter={enabled ? onHoverSound : undefined}
                        onClick={() => runAction({ type: "move", moveId: mv.id })}
                        className={`w-full min-h-[68px] sm:min-h-[72px] px-2.5 sm:px-3.5 py-2.5 sm:py-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 active:scale-[0.985] ${
                          enabled
                            ? `${typeStyle.enabled} cursor-pointer`
                            : "bg-[#0e0e15] border-[#1c1c26] opacity-40 cursor-not-allowed"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5 min-w-0">
                          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                            <TypeIcon
                              type={mv.type}
                              className="w-4 h-4 sm:w-5 sm:h-5 shrink-0"
                            />
                            <span className="text-xs sm:text-sm font-semibold text-white truncate">
                              {mv.displayName}
                            </span>
                          </div>
                          <span className="hidden xl:inline-flex items-center justify-center w-4 h-4 rounded bg-black/35 border border-white/10 font-[var(--font-mono)] text-[9px] text-zinc-400 shrink-0">
                            {mvIdx + 1}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px] font-[var(--font-mono)] tabular-nums">
                          <div className="flex items-center gap-1 sm:gap-1.5 text-zinc-300 min-w-0 truncate">
                            <span
                              className="hidden sm:inline font-sans font-medium"
                              style={{ color: meta.color }}
                            >
                              {t.types[mv.type]}
                            </span>
                            <span className="hidden sm:inline text-zinc-500">·</span>
                            <span className="text-zinc-300 truncate">
                              {mv.category === "physical"
                                ? c.physical
                                : mv.category === "special"
                                ? c.special
                                : c.statusCat}
                            </span>
                            {mv.power > 0 && (
                              <>
                                <span className="text-zinc-500">·</span>
                                <span className="text-white font-semibold">{mv.power}</span>
                              </>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {renderEffectivenessHint(mv)}
                            <span className={`${ppColor} font-medium`}>
                              {mv.pp}/{mv.maxPp}
                            </span>
                          </div>
                        </div>
                      </button>
                    </MoveHoverPreview>
                  );
                })}
              </div>
            </div>

            {/* Bench / Switch Section */}
            <div
              className={`${
                mobileTab === "bench" ? "flex" : "hidden xl:flex"
              } flex-col gap-2.5 xl:pt-4 xl:border-t xl:border-[#1c1c26]`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-medium text-zinc-300 inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-zinc-400" />
                  {c.bench}
                </h3>
                {needsSwitch ? (
                  <span className="text-[11px] text-cyan-300 font-medium">
                    {c.switchRequired}
                  </span>
                ) : (
                  <span className="font-[var(--font-mono)] text-[11px] text-zinc-500 tabular-nums">
                    {playerAlive}/{battle.player.team.length}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {battle.player.team.map((mon, idx) => {
                  const isActive = idx === battle.player.activeIndex;
                  const disabled = isActive || mon.fainted || isGameOver || resolving;
                  const pct = Math.max(0, Math.min(100, (mon.currentHp / mon.maxHp) * 100));
                  return (
                    <TeamMemberHoverCard key={mon.uid} pokemon={mon} lang={lang}>
                      <button
                        type="button"
                        disabled={disabled}
                        onMouseEnter={!disabled ? onHoverSound : undefined}
                        onClick={() => runAction({ type: "switch", targetIndex: idx })}
                        className={`w-full min-h-[64px] p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 active:scale-[0.985] ${
                          needsSwitch && !disabled
                            ? "border-cyan-400/75 bg-cyan-500/14 hover:bg-cyan-500/22 cursor-pointer"
                            : isActive
                            ? "border-white/35 bg-[#181824]"
                            : mon.fainted
                            ? "border-[#1c1c24] bg-[#0b0b10] opacity-40 cursor-not-allowed"
                            : "border-[#232332] bg-[#11111a] hover:border-zinc-400 hover:bg-[#171724] cursor-pointer"
                        }`}
                      >
                        <img
                          src={mon.sprite}
                          alt=""
                          referrerPolicy="no-referrer"
                          className={`w-9 h-9 object-contain shrink-0 ${
                            mon.fainted ? "grayscale" : ""
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-white truncate">
                              {mon.name}
                            </span>
                            <div className="flex items-center gap-0.5 shrink-0">
                              {mon.types.map((tp) => (
                                <TypeIcon key={tp} type={tp} className="w-3 h-3" />
                              ))}
                            </div>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-[#1e1e2b] overflow-hidden mt-1.5">
                            <div
                              className={`h-full transition-all duration-300 ${hpBarColor(pct / 100)}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between gap-1 mt-1">
                            <span className="text-[10px] font-[var(--font-mono)] text-zinc-400 tabular-nums truncate">
                              {mon.fainted
                                ? c.fainted
                                : isActive
                                ? `${mon.currentHp}/${mon.maxHp} · ${c.activeNow}`
                                : `${mon.currentHp}/${mon.maxHp}`}
                            </span>
                            {!mon.fainted && mon.status !== "none" && (
                              <StatusBadge status={mon.status} />
                            )}
                          </div>
                        </div>
                      </button>
                    </TeamMemberHoverCard>
                  );
                })}
              </div>
            </div>

            {/* Mobile/Tablet Log Tab Panel */}
            {mobileTab === "log" && (
              <div className="xl:hidden flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-medium text-zinc-300 inline-flex items-center gap-1.5">
                    <ScrollText className="w-3.5 h-3.5 text-zinc-400" />
                    {c.battleLog}
                  </h3>
                  <span className="font-[var(--font-mono)] text-[10px] text-zinc-500 tabular-nums">
                    {c.turn(battle.turn)}
                  </span>
                </div>
                <div className="max-h-[300px] overflow-y-auto flex flex-col gap-2 pr-1 text-xs leading-relaxed">
                  {renderLogEntries(mobileLogEndRef)}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Desktop Column (xl+): Full-Height Matchup Summary & Live Battle Log */}
        <aside className="hidden xl:flex xl:col-span-4 flex-col rounded-2xl bg-[#0c0c12] border border-[#1e1e29] overflow-hidden xl:h-[678px] xl:sticky xl:top-20">
          {/* Matchup Overview Strip */}
          <div className="px-4 py-3.5 border-b border-[#1c1c28] bg-[#0f0f17] flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[11px] font-semibold text-cyan-300">{c.you}</span>
                <TeamBalls team={battle.player.team} activeIndex={battle.player.activeIndex} />
              </div>
              <span className="font-[var(--font-mono)] text-[10px] text-zinc-500 tabular-nums">
                {playerAlive} — {aiAlive}
              </span>
              <div className="flex items-center gap-2 min-w-0">
                <TeamBalls team={battle.ai.team} activeIndex={battle.ai.activeIndex} />
                <span
                  title={c.aiLabel}
                  className="text-[11px] font-semibold text-amber-300 truncate max-w-[96px]"
                >
                  {aiTrainerName}
                </span>
              </div>
            </div>
            {playerPreset && aiPreset && (
              <div className="text-[11px] text-zinc-400 truncate text-center">
                {playerPreset.name[lang]} <span className="text-zinc-600">{c.vs}</span>{" "}
                {aiPreset.name[lang]}
              </div>
            )}
          </div>

          {/* Log Header */}
          <div className="px-4 py-2.5 border-b border-[#181824] flex items-center justify-between gap-2">
            <h3 className="text-xs font-medium text-zinc-300 inline-flex items-center gap-1.5">
              <ScrollText className="w-3.5 h-3.5 text-zinc-400" />
              {c.battleLog}
            </h3>
            <span className="font-[var(--font-mono)] text-[11px] text-zinc-500 tabular-nums">
              {c.turn(battle.turn)}
            </span>
          </div>

          {/* Scrollable Log Body */}
          <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2 text-xs leading-relaxed">
            {renderLogEntries(desktopLogEndRef)}
          </div>
        </aside>
      </div>
    </section>
  );
}
