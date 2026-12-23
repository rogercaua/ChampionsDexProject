import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  Brain,
  CloudRain,
  Flame,
  MapPin,
  Music,
  RotateCcw,
  Shield,
  Shuffle,
  Skull,
  Snowflake,
  Sparkles,
  Sun,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  Wind,
  Zap,
} from "lucide-react";
import { NATURES } from "../data/damageData";
import { TYPE_META_MAP } from "../data/pokemonConstants";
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
      className={`select-none transition-opacity duration-200 drop-shadow-[0_14px_22px_rgba(0,0,0,0.8)] ${
        isGif
          ? "w-28 h-28 sm:w-36 sm:h-36 object-contain scale-110 [image-rendering:pixelated]"
          : "w-28 h-28 sm:w-36 sm:h-36 object-contain"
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
      ? { icon: CloudRain, label: c.rain, cls: "border-sky-400/45 bg-sky-500/18 text-sky-200" }
      : weather === "sun"
      ? { icon: Sun, label: c.sun, cls: "border-amber-400/45 bg-amber-500/18 text-amber-200" }
      : { icon: Wind, label: c.sand, cls: "border-yellow-600/50 bg-yellow-700/20 text-amber-200" };
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium backdrop-blur-sm ${cfg.cls}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {cfg.label}
      <span className="font-[var(--font-mono)] text-[10px] opacity-80 tabular-nums">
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
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [resolving, setResolving] = useState(false);
  const [activeVfx, setActiveVfx] = useState<BattleMoveVfxEvent | null>(null);
  const [hitSide, setHitSide] = useState<BattleSide | null>(null);
  const [ballEvent, setBallEvent] = useState<BattleBallEvent | null>(null);

  const initPrefs = battleAudio.getPrefs();
  const [musicEnabled, setMusicEnabled] = useState(initPrefs.musicEnabled);
  const [sfxEnabled, setSfxEnabled] = useState(initPrefs.sfxEnabled);
  const [musicTrack, setMusicTrack] = useState<BattleMusicTrack>(initPrefs.track);

  const initialSeedRef = useRef<{ pKeys: string[]; aKeys: string[] }>({
    pKeys: [],
    aKeys: [],
  });
  const localBallIdRef = useRef(5000);
  const logEndRef = useRef<HTMLDivElement | null>(null);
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
    logEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [battle?.log.length]);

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

  return (
    <section className="flex flex-col gap-6" aria-label={c.heading}>
      {/* Arena Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-[clamp(1.85rem,3.6vw,2.65rem)] font-bold tracking-tight text-white">
            {c.heading}
          </h1>
          <p className="text-sm text-zinc-400 mt-1 max-w-2xl">
            {c.subtitle}
            {playerPreset && aiPreset && (
              <span className="text-zinc-500 ml-2 font-[var(--font-mono)] text-xs">
                {playerPreset.name[lang]} {c.vs} {aiPreset.name[lang]}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Arena Scene Selector */}
          <div className="flex items-center h-9 px-2.5 rounded-xl bg-[#0e0e14] border border-[#22222f] gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <select
              value={selectedArenaId}
              onChange={(e) => setSelectedArenaId(e.target.value)}
              aria-label={RANDOM_ARENA_LABEL[lang]}
              className="bg-transparent text-xs text-zinc-200 focus:outline-none cursor-pointer"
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
          </div>

          {/* Team Preset Selector */}
          <select
            value={selectedPresetId}
            onChange={(e) => setSelectedPresetId(e.target.value)}
            aria-label={c.randomPreset}
            className="h-9 px-3 rounded-xl bg-[#0e0e14] border border-[#22222f] text-xs text-zinc-200 focus:outline-none focus:border-zinc-400 cursor-pointer"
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

          {/* Team size toggle */}
          <div className="flex items-center p-1 rounded-xl bg-[#0e0e14] border border-[#22222f]">
            {([3, 6] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setTeamSize(sz)}
                className={`px-3 py-1 rounded-lg text-xs font-[var(--font-mono)] font-medium transition-colors cursor-pointer ${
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
          <div className="flex items-center p-1 rounded-xl bg-[#0e0e14] border border-[#22222f]">
            <button
              type="button"
              onClick={() => setAiMode("scoring")}
              title={c.aiScoringTip}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                aiMode === "scoring"
                  ? "bg-blue-500/25 text-amber-300 border border-blue-400/40"
                  : "text-zinc-400 hover:text-white border border-transparent"
              }`}
            >
              <Shield className="w-3 h-3" />
              {c.aiScoring}
            </button>
            <button
              type="button"
              onClick={() => setAiMode("expectimax")}
              title={c.aiExpectimaxTip}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                aiMode === "expectimax"
                  ? "bg-violet-500/25 text-violet-200 border border-violet-400/40"
                  : "text-zinc-400 hover:text-white border border-transparent"
              }`}
            >
              <Brain className="w-3 h-3" />
              {c.aiExpectimax}
            </button>
          </div>

          {/* Copyright-free Battle Audio controls */}
          <div className="flex items-center h-9 px-1.5 rounded-xl bg-[#0e0e14] border border-[#22222f] gap-1">
            <button
              type="button"
              onClick={toggleMusic}
              title={musicEnabled ? "Mute music" : "Play music"}
              className={`h-7 px-2 rounded-lg text-xs inline-flex items-center gap-1 transition-colors cursor-pointer ${
                musicEnabled
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "text-zinc-500 hover:text-zinc-200"
              }`}
            >
              <Music className="w-3.5 h-3.5" />
            </button>
            <select
              value={musicTrack}
              onChange={(e) => handleTrackChange(e.target.value as BattleMusicTrack)}
              aria-label="Music track"
              className="bg-transparent text-[11px] text-zinc-300 focus:outline-none cursor-pointer pr-0.5"
            >
              {(["fast-fight", "rival", "route", "champion"] as BattleMusicTrack[]).map((tr) => (
                <option key={tr} value={tr} className="bg-[#0e0e14]">
                  {MUSIC_TRACK_LABELS[lang][tr]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={toggleSfx}
              title={sfxEnabled ? "Mute SFX" : "Enable SFX"}
              className={`h-7 px-2 rounded-lg text-xs inline-flex items-center transition-colors cursor-pointer ${
                sfxEnabled ? "text-cyan-300 bg-cyan-500/15" : "text-zinc-500 hover:text-zinc-200"
              }`}
            >
              {sfxEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              battleAudio.unlockAndStartMusic();
              startNewBattle(teamSize, selectedPresetId, selectedArenaId);
            }}
            className="h-9 px-3.5 rounded-xl bg-white text-[#050505] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-zinc-200 transition-colors cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            {c.newBattle}
          </button>
        </div>
      </div>

      {/* Main Battle Stage with Atmospheric OLED Stadium Backdrop */}
      <div className="prism-always">
        <div className="prism-glow" aria-hidden="true" />
        <div className="prism-modal-ring">
          <div
            className={`prism-modal-surface relative overflow-hidden p-5 sm:p-8 flex flex-col gap-6 min-h-[380px] sm:min-h-[430px] justify-between ${(() => {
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

            {/* Layer 1: Authentic 2D Pokémon game battle background */}
            <img
              src={theme.image}
              alt=""
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 w-full h-full object-cover object-center select-none ${
                theme.pixelated ? "[image-rendering:pixelated]" : ""
              }`}
            />

            {/* Layer 2: Soft cinematic vignette for HUD & sprite contrast */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ background: theme.tint }}
            />

            {/* Layer 3: Live Weather Overlay */}
            {battle.weather === "rain" && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 battle-weather-rain opacity-90" />
            )}
            {battle.weather === "sun" && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 battle-weather-sun" />
            )}
            {battle.weather === "sand" && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 battle-weather-sand opacity-90" />
            )}

            {/* Top weather indicator (center-left) */}
            {battle.weather !== "none" && (
              <div className="relative z-10 flex justify-center -mb-4">
                <WeatherBadge weather={battle.weather} turns={battle.weatherTurns} lang={lang} />
              </div>
            )}

            {/* Top row: Opponent AI Info Card (NO ITEM SHOWN!) & Animated Sprite */}
            <div className="relative z-10 flex flex-col-reverse sm:flex-row sm:items-start justify-between gap-4">
              <div className="w-full sm:max-w-sm rounded-2xl bg-[#0a0a12]/82 border border-white/12 p-4 flex flex-col gap-2 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.55)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-semibold text-amber-300 uppercase tracking-wider">
                      {c.aiLabel}
                    </span>
                    <TeamBalls team={battle.ai.team} activeIndex={battle.ai.activeIndex} />
                  </div>
                  <span className="font-[var(--font-mono)] text-[11px] text-zinc-400 tabular-nums">
                    {c.turn(battle.turn)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <h2 className="font-[var(--font-display)] text-lg font-bold text-white truncate">
                      {aActive.name}
                    </h2>
                    <StatusBadge status={aActive.status} />
                  </div>
                  <span className="font-[var(--font-mono)] text-xs font-semibold text-zinc-200 tabular-nums shrink-0">
                    {Math.round(aHpPct)}%
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-[#1a1a26] overflow-hidden border border-white/5">
                  <div
                    className={`h-full transition-all duration-300 ${hpBarColor(aHpPct / 100)}`}
                    style={{ width: `${aHpPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400 flex-wrap">
                  <div className="flex items-center gap-2">
                    {aActive.types.map((tp) => (
                      <span
                        key={tp}
                        className="inline-flex items-center gap-1"
                        style={{ color: TYPE_META_MAP[tp].color }}
                      >
                        <TypeIcon type={tp} className="w-3.5 h-3.5 shrink-0" />
                        {t.types[tp]}
                      </span>
                    ))}
                  </div>
                  {/* Fog-of-war: show ability only, never reveal opponent's held item */}
                  <span className="text-zinc-500 truncate">{aActive.abilityName}</span>
                </div>

                <StagePills stages={aActive.stages} />
              </div>

              {/* Opponent Animated Sprite aligned to upper-right 2D battle pad */}
              <div className="flex items-center justify-center sm:justify-end sm:pr-14 sm:pt-6 pt-2">
                <div className="relative flex flex-col items-center">
                  <div
                    className={`relative z-10 flex items-end justify-center h-32 sm:h-36 ${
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
                    className="w-32 h-6 -mt-3 rounded-[100%] bg-black/45 blur-[3px]"
                  />
                </div>
              </div>
            </div>

            {/* Bottom row: Player Animated Sprite aligned to bottom-left 2D battle pad */}
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
              <div className="flex items-center justify-center sm:justify-start sm:pl-14 sm:pb-2">
                <div className="relative flex flex-col items-center">
                  <div
                    className={`relative z-10 flex items-end justify-center h-32 sm:h-36 ${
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
                    className="w-36 h-7 -mt-3 rounded-[100%] bg-black/50 blur-[4px]"
                  />
                </div>
              </div>

              <div className="w-full sm:max-w-sm rounded-2xl bg-[#0a0a12]/82 border border-white/15 p-4 flex flex-col gap-2 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.55)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold text-cyan-300 uppercase tracking-wider">
                      {c.you}
                    </span>
                    <TeamBalls team={battle.player.team} activeIndex={battle.player.activeIndex} />
                  </div>
                  {battle.player.wish && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-teal-300">
                      <Sparkles className="w-2.5 h-2.5" />
                      {c.wishPending}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <h2 className="font-[var(--font-display)] text-lg font-bold text-white truncate">
                      {pActive.name}
                    </h2>
                    <StatusBadge status={pActive.status} />
                  </div>
                  <span className="font-[var(--font-mono)] text-xs font-semibold text-white tabular-nums shrink-0">
                    {pActive.currentHp} / {pActive.maxHp}
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-[#1a1a26] overflow-hidden border border-white/5">
                  <div
                    className={`h-full transition-all duration-300 ${hpBarColor(pHpPct / 100)}`}
                    style={{ width: `${pHpPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400 flex-wrap">
                  <div className="flex items-center gap-2">
                    {pActive.types.map((tp) => (
                      <span
                        key={tp}
                        className="inline-flex items-center gap-1"
                        style={{ color: TYPE_META_MAP[tp].color }}
                      >
                        <TypeIcon type={tp} className="w-3.5 h-3.5 shrink-0" />
                        {t.types[tp]}
                      </span>
                    ))}
                  </div>
                  <span className="text-zinc-500 truncate">
                    {pActive.abilityName}
                    {pActive.itemLabel ? ` · ${pActive.itemLabel}` : ""}
                  </span>
                </div>

                <StagePills stages={pActive.stages} />
              </div>
            </div>

            {/* Game Over Banner */}
            {isGameOver && (
              <div className="relative z-20 rounded-2xl border border-white/25 bg-[#0a0a10]/95 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <Trophy
                    className={`w-7 h-7 ${
                      battle.phase === "player_win" ? "text-amber-300" : "text-rose-400"
                    }`}
                  />
                  <div>
                    <h3 className="font-[var(--font-display)] text-xl font-bold text-white">
                      {battle.phase === "player_win" ? c.victory : c.defeat}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      {battle.phase === "player_win" ? c.victorySub : c.defeatSub}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRematch}
                    className="h-9 px-4 rounded-xl border border-[#2d2d3d] bg-[#14141e] text-xs font-medium text-zinc-200 hover:text-white hover:border-zinc-400 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {c.rematch}
                  </button>
                  <button
                    type="button"
                    onClick={() => startNewBattle(teamSize, selectedPresetId)}
                    className="h-9 px-4 rounded-xl bg-white text-[#050505] text-xs font-semibold hover:bg-zinc-200 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    {c.newBattle}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Controls & Battle Log */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Moves & Bench */}
        <div className="xl:col-span-7 rounded-2xl bg-[#0c0c11] border border-[#1f1f28] p-4 sm:p-5 flex flex-col gap-5">
          {/* Moves */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-medium text-zinc-300 inline-flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5 text-zinc-400" />
                {c.moves}
              </h3>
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {pActive.moves.map((mv) => {
                const enabled = canUseMove(mv);
                const meta = TYPE_META_MAP[mv.type];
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
                      className={`w-full px-3.5 py-3 rounded-xl border text-left transition-all flex items-center justify-between gap-3 ${
                        enabled
                          ? "bg-[#12121a] border-[#262635] hover:border-white/55 hover:bg-[#191926] cursor-pointer"
                          : "bg-[#0e0e14] border-[#1c1c26] opacity-40 cursor-not-allowed"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <TypeIcon type={mv.type} className="w-5 h-5 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">
                            {mv.displayName}
                          </div>
                          <div className="text-[11px] font-[var(--font-mono)] text-zinc-400 tabular-nums flex items-center gap-1.5">
                            <span style={{ color: meta.color }}>{t.types[mv.type]}</span>
                            <span>·</span>
                            <span>
                              {mv.category === "physical"
                                ? c.physical
                                : mv.category === "special"
                                ? c.special
                                : c.statusCat}
                            </span>
                            {mv.power > 0 && (
                              <>
                                <span>·</span>
                                <span>{mv.power}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className="font-[var(--font-mono)] text-[11px] text-zinc-500 tabular-nums shrink-0">
                        {mv.pp}/{mv.maxPp}
                      </span>
                    </button>
                  </MoveHoverPreview>
                );
              })}
            </div>
          </div>

          {/* Bench / Switch with rich hover tooltip */}
          <div className="flex flex-col gap-2.5 pt-4 border-t border-[#1c1c26]">
            <h3 className="text-xs font-medium text-zinc-300">{c.bench}</h3>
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
                      className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 ${
                        needsSwitch && !disabled
                          ? "border-cyan-400/70 bg-cyan-500/12 hover:bg-cyan-500/20 cursor-pointer"
                          : isActive
                          ? "border-white/35 bg-[#181822]"
                          : mon.fainted
                          ? "border-[#1c1c24] bg-[#0b0b10] opacity-40 cursor-not-allowed"
                          : "border-[#232331] bg-[#111119] hover:border-zinc-400 cursor-pointer"
                      }`}
                    >
                      <img
                        src={mon.sprite}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 object-contain shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-white truncate">
                          {mon.name}
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[#1e1e2b] overflow-hidden mt-1">
                          <div
                            className={`h-full ${hpBarColor(pct / 100)}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="text-[10px] font-[var(--font-mono)] text-zinc-500 tabular-nums mt-0.5">
                          {mon.fainted ? c.fainted : `${mon.currentHp}/${mon.maxHp}`}
                        </div>
                      </div>
                    </button>
                  </TeamMemberHoverCard>
                );
              })}
            </div>
          </div>
        </div>

        {/* Battle Narration Log */}
        <div className="xl:col-span-5 rounded-2xl bg-[#0c0c11] border border-[#1f1f28] p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-medium text-zinc-300">{c.battleLog}</h3>
            <span className="font-[var(--font-mono)] text-[10px] text-zinc-500 tabular-nums">
              {c.turn(battle.turn)}
            </span>
          </div>
          <div className="max-h-72 overflow-y-auto flex flex-col gap-1.5 pr-1 text-xs leading-relaxed">
            {battle.log.map((entry) => (
              <div
                key={entry.id}
                className="flex items-baseline gap-2 border-b border-[#161620] pb-1 last:border-b-0"
              >
                <span className="font-[var(--font-mono)] text-[10px] text-zinc-600 tabular-nums shrink-0">
                  T{entry.turn}
                </span>
                <span className={logToneClass(entry.tone)}>{entry.text}</span>
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
        </div>
      </div>
    </section>
  );
}
