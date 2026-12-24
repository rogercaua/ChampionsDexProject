import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  Heart,
  ScrollText,
  Search,
  Shuffle,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { ChampionsPatchNotes } from "./components/ChampionsPatchNotes";
import { DamageCalculator } from "./components/DamageCalculator";
import { LanguageSelector } from "./components/LanguageSelector";
import { PokemonCard } from "./components/PokemonCard";
import { PokemonDetailModal } from "./components/PokemonDetailModal";
import { RandomBattleArena } from "./components/RandomBattleArena";
import { TypeIcon } from "./components/TypeIcon";
import {
  CHAMPIONS_CURRENT_REGULATION,
  CHAMPIONS_CURRENT_VERSION,
  CHAMPIONS_ROSTER,
  CHAMPIONS_ROSTER_MAP,
  type ChampionsPatchVersion,
} from "./data/championsDexData";
import {
  POKEMON_TYPES,
  REGIONS,
} from "./data/pokemonConstants";
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  type Language,
} from "./i18n/translations";
import { fetchAllPokemon } from "./services/pokeapi";
import type { PokemonSummary, PokemonTypeKey } from "./types/pokemon";
import { playHoverTick, playSelectChime } from "./utils/sound";

const FAVORITES_STORAGE_KEY = "pokedex_prisma_favorites_v1";
const LANG_STORAGE_KEY = "pokedex_prisma_lang_v1";
const PAGE_SIZE = 48;
const GITHUB_REPO_URL =
  (import.meta.env.VITE_GITHUB_REPO_URL as string | undefined) ||
  "https://github.com";

function loadLanguage(): Language {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === "pt" || raw === "en" || raw === "es" || raw === "ja") {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return "pt";
}

function loadFavorites(): number[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((n): n is number => typeof n === "number")
      : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => loadLanguage());
  const t = TRANSLATIONS[lang];
  const [activeDex, setActiveDex] = useState<"pokedex" | "champions">("pokedex");
  const [viewMode, setViewMode] = useState<"pokedex" | "calculator" | "battle">("pokedex");
  const [championsFilter, setChampionsFilter] = useState<
    "all" | ChampionsPatchVersion | "mega"
  >("all");
  const [showPatchNotes, setShowPatchNotes] = useState(false);
  const [calcAttackerId, setCalcAttackerId] = useState<number | undefined>(
    undefined
  );

  const [pokemonList, setPokemonList] = useState<PokemonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedType, setSelectedType] = useState<PokemonTypeKey | "all">("all");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [showShiny, setShowShiny] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [favorites, setFavorites] = useState<number[]>(() => loadFavorites());
  const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(
    null
  );

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const regionsSectionRef = useRef<HTMLDivElement | null>(null);
  const typesSectionRef = useRef<HTMLDivElement | null>(null);
  const lastHoverSoundRef = useRef<number>(0);

  const loadCatalog = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchAllPokemon()
      .then((items) => {
        setPokemonList(items);
        setLoading(false);
      })
      .catch((err: unknown) => {
        setError(
          err instanceof Error
            ? err.message
            : "Erro ao conectar com a PokéAPI."
        );
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
    const opt = LANGUAGE_OPTIONS.find((item) => item.code === lang);
    if (opt) {
      document.documentElement.lang = opt.htmlLang;
    }
    document.title = TRANSLATIONS[lang].pageTitle;
  }, [lang]);

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  const filteredPokemon = useMemo(() => {
    const query = searchQuery.trim().toLowerCase().replace(/^#/, "");
    const region = REGIONS.find((r) => r.id === selectedRegion) ?? REGIONS[0];

    return pokemonList.filter((p) => {
      if (activeDex === "champions") {
        const entry = CHAMPIONS_ROSTER_MAP.get(p.id);
        if (!entry) return false;
        if (championsFilter === "mega" && !entry.hasMega) return false;
        if (
          championsFilter !== "all" &&
          championsFilter !== "mega" &&
          entry.patch !== championsFilter
        ) {
          return false;
        }
      } else {
        if (p.id < region.start || p.id > region.end) return false;
      }

      if (onlyFavorites && !favoriteSet.has(p.id)) return false;
      if (selectedType !== "all" && !p.types.includes(selectedType)) {
        return false;
      }
      if (query) {
        const paddedId = String(p.id).padStart(4, "0");
        const rawId = String(p.id);
        return (
          p.displayName.toLowerCase().includes(query) ||
          p.name.toLowerCase().includes(query) ||
          paddedId.includes(query) ||
          rawId === query
        );
      }
      return true;
    });
  }, [
    pokemonList,
    searchQuery,
    selectedRegion,
    selectedType,
    onlyFavorites,
    favoriteSet,
    activeDex,
    championsFilter,
  ]);

  const visiblePokemon = useMemo(
    () => filteredPokemon.slice(0, visibleCount),
    [filteredPokemon, visibleCount]
  );

  // Reset visible count whenever filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, selectedRegion, selectedType, onlyFavorites, activeDex, championsFilter]);

  const handleToggleFavorite = useCallback((id: number) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleCardHover = useCallback(() => {
    if (!soundEnabled) return;
    const now = performance.now();
    // Throttle slightly so sweeping quickly across icons sounds crisp, not noisy
    if (now - lastHoverSoundRef.current > 70) {
      lastHoverSoundRef.current = now;
      playHoverTick();
    }
  }, [soundEnabled]);

  const handleSelectPokemon = useCallback(
    (id: number) => {
      if (soundEnabled) playSelectChime();
      setSelectedPokemonId(id);
    },
    [soundEnabled]
  );

  const handleRandomPokemon = useCallback(() => {
    const pool = filteredPokemon.length > 0 ? filteredPokemon : pokemonList;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    handleSelectPokemon(pick.id);
  }, [filteredPokemon, pokemonList, handleSelectPokemon]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedRegion("all");
    setSelectedType("all");
    setChampionsFilter("all");
    setOnlyFavorites(false);
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    (activeDex === "pokedex" && selectedRegion !== "all") ||
    (activeDex === "champions" && championsFilter !== "all") ||
    selectedType !== "all" ||
    onlyFavorites;

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-[#f4f4f6]">
      {/* Top Bar split between Pokédex and ChampionsDex */}
      <header className="sticky top-0 z-30 bg-[#050505]/90 backdrop-blur-md border-b border-[#18181f]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Brand Switcher: Pokédex (Pokéball) | ChampionsDex (Pokémon Champions) */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0e0e14] border border-[#1e1e28] shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveDex("pokedex");
                setViewMode("pokedex");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              aria-pressed={activeDex === "pokedex" && viewMode === "pokedex"}
              className={`h-8 px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-[var(--font-display)] font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                activeDex === "pokedex" && viewMode === "pokedex"
                  ? "bg-[#1e1417] border-[#ee2f36]/60 text-white shadow-[0_0_16px_rgba(238,47,54,0.22)]"
                  : "border-transparent text-zinc-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="w-[18px] h-[18px] shrink-0"
              >
                <defs>
                  <linearGradient id="pkbTop" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff474e" />
                    <stop offset="100%" stopColor="#d91e27" />
                  </linearGradient>
                </defs>
                {/* White bottom hemisphere */}
                <circle cx="12" cy="12" r="9.5" fill="#f5f5f7" stroke="#18181f" strokeWidth="1.7" />
                {/* Red top hemisphere */}
                <path
                  d="M2.5 12A9.5 9.5 0 0 1 21.5 12H2.5Z"
                  fill="url(#pkbTop)"
                  stroke="#18181f"
                  strokeWidth="1.7"
                />
                {/* Top gloss arc */}
                <path
                  d="M7.5 6.8a6 6 0 0 1 5.2-2"
                  stroke="#ffffff"
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                {/* Center band */}
                <rect x="2.2" y="10.7" width="19.6" height="2.6" fill="#18181f" />
                {/* Center button */}
                <circle cx="12" cy="12" r="3.4" fill="#f5f5f7" stroke="#18181f" strokeWidth="1.7" />
                <circle cx="12" cy="12" r="1.3" fill="#ffffff" />
              </svg>
              <span>{t.brand}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveDex("champions");
                setViewMode("pokedex");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              aria-pressed={activeDex === "champions" && viewMode === "pokedex"}
              className={`h-8 px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-[var(--font-display)] font-semibold inline-flex items-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                activeDex === "champions" && viewMode === "pokedex"
                  ? "bg-[#111c33] border-[#3b82f6]/65 text-white shadow-[0_0_18px_rgba(255,203,5,0.22)]"
                  : "border-transparent text-zinc-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="w-[18px] h-[18px] shrink-0"
              >
                <defs>
                  <linearGradient id="champBg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#2673ff" />
                    <stop offset="100%" stopColor="#0f3ca3" />
                  </linearGradient>
                  <linearGradient id="champGold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffe438" />
                    <stop offset="55%" stopColor="#ffbc05" />
                    <stop offset="100%" stopColor="#ff7a00" />
                  </linearGradient>
                </defs>
                {/* Pokémon Champions royal-blue stadium badge */}
                <path
                  d="M12 2.2 20.5 5.4v6.3c0 5.1-3.6 8.8-8.5 10.3-4.9-1.5-8.5-5.2-8.5-10.3V5.4L12 2.2Z"
                  fill="url(#champBg)"
                  stroke="#0b1838"
                  strokeWidth="1.5"
                />
                {/* Inner blue rim accent */}
                <path
                  d="M12 4.2 18.6 6.7v4.9c0 4-2.8 7-6.6 8.3-3.8-1.3-6.6-4.3-6.6-8.3V6.7L12 4.2Z"
                  stroke="#60a5fa"
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                />
                {/* Yellow-orange Champion Cup / Star Crest */}
                <path
                  d="M8.1 7.6h7.8v2.2c0 2.1-1.5 3.8-3.3 4.1V16h2.2v1.7H9.2V16h2.2v-2.1c-1.8-.3-3.3-2-3.3-4.1V7.6Z"
                  fill="url(#champGold)"
                  stroke="#181204"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
                <path
                  d="M8.1 8.5H6.5a1.6 1.6 0 0 0 1.6 2.8M15.9 8.5h1.6a1.6 1.6 0 0 1-1.6 2.8"
                  stroke="#ffde00"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
              <span>{t.championsBrand}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setViewMode("battle");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              aria-pressed={viewMode === "battle"}
              title={t.navBattle}
              className={`h-8 px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-[var(--font-display)] font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                viewMode === "battle"
                  ? "bg-[#131d1a] border-emerald-400/60 text-white shadow-[0_0_16px_rgba(16,185,129,0.22)]"
                  : "border-transparent text-zinc-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="w-[18px] h-[18px] shrink-0"
              >
                <defs>
                  <linearGradient id="rbGlow" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="50%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#a78bfa" />
                  </linearGradient>
                </defs>
                <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="#101820" stroke="url(#rbGlow)" strokeWidth="1.6" />
                <path
                  d="M7.5 16.5 16.5 7.5M12.5 7.5h4v4M16.5 16.5l-3.2-3.2M7.5 7.5l3.2 3.2"
                  stroke="url(#rbGlow)"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="hidden sm:inline">{t.navBattle}</span>
            </button>
          </div>

          <nav
            aria-label={t.brand}
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-zinc-400"
          >
            <button
              type="button"
              onClick={() => {
                setViewMode("pokedex");
                setOnlyFavorites(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === "pokedex" && !onlyFavorites ? "text-white" : ""
              }`}
            >
              {t.navExplore}
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("pokedex");
                setOnlyFavorites(true);
                setTimeout(() => {
                  regionsSectionRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }, 40);
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === "pokedex" && onlyFavorites ? "text-white" : ""
              }`}
            >
              {t.navFavorites} ({favorites.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("calculator");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                viewMode === "calculator" ? "text-white" : ""
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              {t.navCalculator}
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSelector value={lang} onChange={setLang} />
            <button
              type="button"
              onClick={handleRandomPokemon}
              disabled={pokemonList.length === 0}
              className="hidden sm:inline-flex h-9 px-4 rounded-full bg-white text-[#050505] text-xs font-semibold items-center gap-1.5 hover:bg-zinc-200 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              {t.random}
            </button>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="h-9 w-9 rounded-full border border-[#23232e] bg-[#0e0e14] text-zinc-300 hover:text-white hover:border-zinc-400 hover:bg-[#171722] inline-flex items-center justify-center transition-colors shrink-0"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                className="w-4 h-4"
              >
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
            </a>
          </div>
        </div>
      </header>

      <main id="topo" className="flex-1 w-full max-w-[1360px] mx-auto px-5 sm:px-8 pt-8 sm:pt-10 pb-20">
        {/* Compact mobile switcher */}
        <div className="flex md:hidden items-center gap-1 p-1 rounded-xl bg-[#0e0e14] border border-[#1f1f28] mb-6 w-fit">
          <button
            type="button"
            onClick={() => setViewMode("pokedex")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === "pokedex"
                ? "bg-white text-[#050505]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            {t.navExplore}
          </button>
          <button
            type="button"
            onClick={() => setViewMode("calculator")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === "calculator"
                ? "bg-white text-[#050505]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            {t.navCalculator}
          </button>
          <button
            type="button"
            onClick={() => setViewMode("battle")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === "battle"
                ? "bg-white text-[#050505]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" />
            {t.navBattle}
          </button>
        </div>

        {viewMode === "battle" ? (
          <RandomBattleArena lang={lang} onHoverSound={handleCardHover} />
        ) : viewMode === "calculator" ? (
          <DamageCalculator
            pokemonList={pokemonList}
            lang={lang}
            initialAttackerId={calcAttackerId}
            initialChampionsMode={activeDex === "champions"}
            onHoverSound={handleCardHover}
          />
        ) : (
        <>
        {/* Compact Console Header */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8">
          <div className="max-w-2xl">
            <h1 className="font-[var(--font-display)] text-[clamp(2rem,4vw,3.15rem)] font-bold tracking-tight leading-[1.08] text-white [text-wrap:balance]">
              {activeDex === "champions" ? t.championsTitle : t.heroTitle}
            </h1>
            <p className="text-[15px] text-zinc-400 mt-2.5 max-w-xl leading-relaxed">
              {activeDex === "champions" ? t.championsSubtitle : t.heroSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-4 flex-wrap shrink-0">
            {activeDex === "champions" && (
              <button
                type="button"
                onClick={() => setShowPatchNotes((prev) => !prev)}
                aria-expanded={showPatchNotes}
                className={`h-9 px-3.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  showPatchNotes
                    ? "border-white/50 bg-white/12 text-white"
                    : "border-[#262634] bg-[#0e0e14] text-zinc-200 hover:text-white hover:border-zinc-400"
                }`}
              >
                <ScrollText className="w-3.5 h-3.5" />
                {t.patchNotesBtn} (v{CHAMPIONS_CURRENT_VERSION})
              </button>
            )}

            <div className="flex items-center gap-2 text-xs text-zinc-400 tabular-nums font-[var(--font-mono)]">
              <span>
                {t.catalogCount}:{" "}
                {(() => {
                  const total =
                    activeDex === "champions"
                      ? CHAMPIONS_ROSTER.length
                      : pokemonList.length || 1025;
                  return filteredPokemon.length === total
                    ? total
                    : `${filteredPokemon.length} / ${total}`;
                })()}
              </span>
            </div>
          </div>
        </section>

        {activeDex === "champions" && showPatchNotes && (
          <ChampionsPatchNotes
            lang={lang}
            onClose={() => setShowPatchNotes(false)}
          />
        )}

        {/* Search & Controls Toolbar */}
        <section className="flex flex-col gap-4 pb-8 border-b border-[#18181f]">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-lg">
              <Search className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchAria}
                className="w-full h-11 pl-11 pr-10 rounded-xl bg-[#0e0e13] border border-[#22222b] text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label={t.clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Utility Controls */}
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              <button
                type="button"
                onClick={() => setOnlyFavorites((v) => !v)}
                aria-pressed={onlyFavorites}
                className={`h-11 px-4 rounded-xl border text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  onlyFavorites
                    ? "bg-[#1a1419] border-[#ff4b6e]/50 text-[#ff708c]"
                    : "bg-[#0e0e13] border-[#22222b] text-zinc-300 hover:text-white hover:border-zinc-500"
                }`}
              >
                <Heart
                  className="w-3.5 h-3.5"
                  fill={onlyFavorites ? "currentColor" : "none"}
                />
                {t.favorites}
              </button>

              <button
                type="button"
                onClick={() => setShowShiny((v) => !v)}
                aria-pressed={showShiny}
                className={`h-11 px-4 rounded-xl border text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showShiny
                    ? "bg-white/12 border-white/40 text-white"
                    : "bg-[#0e0e13] border-[#22222b] text-zinc-300 hover:text-white hover:border-zinc-500"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {t.shiny}
              </button>

              <button
                type="button"
                onClick={() => setSoundEnabled((v) => !v)}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? t.soundTurnOffAria : t.soundTurnOnAria}
                className={`h-11 px-3.5 rounded-xl border text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  soundEnabled
                    ? "bg-[#0e0e13] border-[#22222b] text-zinc-200 hover:border-zinc-500"
                    : "bg-[#0e0e13] border-[#22222b] text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">
                  {soundEnabled ? t.soundOn : t.soundOff}
                </span>
              </button>
            </div>
          </div>

          {/* Regions Selector (Pokédex) or Patch Filter (ChampionsDex) */}
          <div
            ref={regionsSectionRef}
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5"
            role="group"
            aria-label={activeDex === "champions" ? CHAMPIONS_CURRENT_REGULATION : t.filterRegionAria}
          >
            {activeDex === "champions"
              ? (
                  [
                    { id: "all", label: t.patchAll },
                    { id: "1.3", label: t.patch13 },
                    { id: "1.2", label: t.patch12 },
                    { id: "1.1", label: t.patch11 },
                    { id: "1.0", label: t.patch10 },
                    { id: "mega", label: t.patchMega },
                  ] as const
                ).map((item) => {
                  const active = championsFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setChampionsFilter(item.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? "bg-white text-[#050505]"
                          : "bg-[#101016] text-zinc-400 hover:text-white hover:bg-[#191922]"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })
              : REGIONS.map((region) => {
                  const active = selectedRegion === region.id;
                  return (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => setSelectedRegion(region.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? "bg-white text-[#050505]"
                          : "bg-[#101016] text-zinc-400 hover:text-white hover:bg-[#191922]"
                      }`}
                    >
                      {region.id === "all" ? t.allRegions : region.label}
                    </button>
                  );
                })}
          </div>

          {/* Types Selector */}
          <div
            ref={typesSectionRef}
            className="flex flex-wrap items-center gap-1.5 py-0.5"
            role="group"
            aria-label={t.filterTypeAria}
          >
            <button
              type="button"
              onClick={() => setSelectedType("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedType === "all"
                  ? "border-white/50 bg-white/10 text-white"
                  : "border-transparent text-zinc-400 hover:text-white hover:bg-[#121218]"
              }`}
            >
              {t.allTypes}
            </button>
            {POKEMON_TYPES.map((typeItem) => {
              const active = selectedType === typeItem.key;
              return (
                <button
                  key={typeItem.key}
                  type="button"
                  onClick={() =>
                    setSelectedType((prev) =>
                      prev === typeItem.key ? "all" : typeItem.key
                    )
                  }
                  style={
                    active
                      ? {
                          borderColor: `${typeItem.color}88`,
                          color: typeItem.color,
                          backgroundColor: `${typeItem.color}18`,
                        }
                      : undefined
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? ""
                      : "border-transparent text-zinc-400 hover:text-white hover:bg-[#121218]"
                  }`}
                >
                  <TypeIcon type={typeItem.key} className="w-4 h-4 shrink-0" />
                  {t.types[typeItem.key]}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <div className="flex items-center gap-3 text-xs text-zinc-400 pt-1">
              <span>
                {t.activeFilters}
                {selectedType !== "all" ? ` · ${t.types[selectedType]}` : ""}
                {activeDex === "pokedex" && selectedRegion !== "all"
                  ? ` · ${REGIONS.find((r) => r.id === selectedRegion)?.label}`
                  : ""}
                {activeDex === "champions" && championsFilter !== "all"
                  ? ` · ${
                      championsFilter === "1.3"
                        ? t.patch13
                        : championsFilter === "1.2"
                        ? t.patch12
                        : championsFilter === "1.1"
                        ? t.patch11
                        : championsFilter === "1.0"
                        ? t.patch10
                        : t.patchMega
                    }`
                  : ""}
                {onlyFavorites ? ` · ${t.favorites}` : ""}
              </span>
              <button
                type="button"
                onClick={clearFilters}
                className="text-white underline underline-offset-4 hover:text-zinc-300 transition-colors cursor-pointer"
              >
                {t.clearFilters}
              </button>
            </div>
          )}
        </section>

        {/* Main Switch 2 Rainbow-Border Icon Grid */}
        <section className="pt-8" aria-label={t.pokemonListAria}>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-5 gap-y-8">
              {Array.from({ length: 18 }).map((_, idx) => (
                <div key={idx} className="flex flex-col gap-3 animate-pulse">
                  <div className="aspect-square rounded-[1.25rem] bg-[#101015] border border-[#1a1a22]" />
                  <div className="h-4 w-2/3 rounded bg-[#14141b]" />
                  <div className="h-3 w-1/3 rounded bg-[#101016]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="py-24 text-center flex flex-col items-center gap-4">
              <p className="text-zinc-300 text-sm max-w-md">{error}</p>
              <button
                type="button"
                onClick={loadCatalog}
                className="h-10 px-5 rounded-full bg-white text-[#050505] text-xs font-semibold hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                {t.tryAgain}
              </button>
            </div>
          ) : filteredPokemon.length === 0 ? (
            <div className="py-24 text-center flex flex-col items-center gap-3">
              <p className="font-[var(--font-display)] text-lg font-semibold text-white">
                {t.noResultsTitle}
              </p>
              <p className="text-sm text-zinc-400 max-w-sm">
                {onlyFavorites ? t.noResultsFavorites : t.noResultsFilters}
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-2 h-10 px-5 rounded-full bg-white text-[#050505] text-xs font-semibold hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                {t.showAll}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-5 gap-y-8">
                {visiblePokemon.map((pokemon) => (
                  <PokemonCard
                    key={pokemon.id}
                    pokemon={pokemon}
                    lang={lang}
                    isSelected={selectedPokemonId === pokemon.id}
                    isFavorite={favoriteSet.has(pokemon.id)}
                    showShiny={showShiny}
                    onSelect={(item) => handleSelectPokemon(item.id)}
                    onToggleFavorite={handleToggleFavorite}
                    onHover={handleCardHover}
                  />
                ))}
              </div>

              {visibleCount < filteredPokemon.length && (
                <div className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="h-11 px-6 rounded-full bg-white text-[#050505] text-sm font-semibold hover:bg-zinc-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.loadMore(filteredPokemon.length - visibleCount)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(filteredPokemon.length)}
                    className="h-11 px-6 rounded-full border border-[#262632] text-zinc-300 text-sm font-medium hover:text-white hover:border-zinc-500 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.showAll}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
        </>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#18181f] bg-[#050505]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <span>{t.footerCredit}</span>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            {t.backToTop}
          </button>
        </div>
      </footer>

      {/* Detail Modal */}
      {selectedPokemonId !== null && (
        <PokemonDetailModal
          pokemonId={selectedPokemonId}
          lang={lang}
          isFavorite={favoriteSet.has(selectedPokemonId)}
          isChampions={activeDex === "champions"}
          onClose={() => setSelectedPokemonId(null)}
          onNavigate={handleSelectPokemon}
          onToggleFavorite={handleToggleFavorite}
          onOpenCalculator={(id) => {
            setSelectedPokemonId(null);
            setCalcAttackerId(id);
            setViewMode("calculator");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onHover={handleCardHover}
        />
      )}
    </div>
  );
}
