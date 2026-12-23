import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search, Trophy, X } from "lucide-react";
import { CHAMPIONS_ROSTER_MAP } from "../data/championsDexData";
import { POKEMON_TYPES, TYPE_META_MAP } from "../data/pokemonConstants";
import { TRANSLATIONS, type Language } from "../i18n/translations";
import { formatDexNumber } from "../services/pokeapi";
import type { PokemonSummary, PokemonTypeKey } from "../types/pokemon";
import { PokeballFallback } from "./PokeballFallback";
import { TypeIcon } from "./TypeIcon";

const PICKER_COPY: Record<
  Language,
  {
    swapTitle: (role: string) => string;
    searchPlaceholder: string;
    all: string;
    championsOnly: string;
    results: (n: number) => string;
    emptyTitle: string;
    emptyHint: string;
    loadMore: string;
    current: string;
    close: string;
    clearSearch: string;
  }
> = {
  pt: {
    swapTitle: (role) => `Trocar ${role}`,
    searchPlaceholder: "Buscar por nome ou #número...",
    all: "Todos",
    championsOnly: "Champions",
    results: (n) => `${n} ${n === 1 ? "Pokémon" : "Pokémon"}`,
    emptyTitle: "Nenhum Pokémon encontrado",
    emptyHint: "Tente buscar outro nome, número ou limpar os filtros.",
    loadMore: "Mostrar mais",
    current: "Atual",
    close: "Fechar",
    clearSearch: "Limpar busca",
  },
  en: {
    swapTitle: (role) => `Change ${role}`,
    searchPlaceholder: "Search by name or #number...",
    all: "All",
    championsOnly: "Champions",
    results: (n) => `${n} ${n === 1 ? "Pokémon" : "Pokémon"}`,
    emptyTitle: "No Pokémon found",
    emptyHint: "Try another name, number, or clear the filters.",
    loadMore: "Show more",
    current: "Current",
    close: "Close",
    clearSearch: "Clear search",
  },
  es: {
    swapTitle: (role) => `Cambiar ${role}`,
    searchPlaceholder: "Buscar por nombre o #número...",
    all: "Todos",
    championsOnly: "Champions",
    results: (n) => `${n} ${n === 1 ? "Pokémon" : "Pokémon"}`,
    emptyTitle: "Ningún Pokémon encontrado",
    emptyHint: "Prueba otro nombre, número o limpia los filtros.",
    loadMore: "Mostrar más",
    current: "Actual",
    close: "Cerrar",
    clearSearch: "Limpiar búsqueda",
  },
  ja: {
    swapTitle: (role) => `${role}を変更`,
    searchPlaceholder: "名前または図鑑番号で検索...",
    all: "すべて",
    championsOnly: "Champions",
    results: (n) => `${n} 匹`,
    emptyTitle: "該当するポケモンがいません",
    emptyHint: "別の名前・番号を試すか、フィルターを解除してください。",
    loadMore: "さらに表示",
    current: "選択中",
    close: "閉じる",
    clearSearch: "検索をクリア",
  },
};

const PAGE_SIZE = 60;

interface PokemonIconTileProps {
  pokemon: PokemonSummary;
  isSelected: boolean;
  currentLabel: string;
  onSelect: (id: number) => void;
  onHoverSound?: () => void;
}

function PokemonIconTile({
  pokemon,
  isSelected,
  currentLabel,
  onSelect,
  onHoverSound,
}: PokemonIconTileProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <button
      type="button"
      data-selected={isSelected ? "true" : undefined}
      onClick={() => onSelect(pokemon.id)}
      onMouseEnter={onHoverSound}
      aria-label={`${pokemon.displayName} ${formatDexNumber(pokemon.id)}${isSelected ? ` (${currentLabel})` : ""}`}
      className="picker-white-tile group w-full text-left focus:outline-none cursor-pointer"
    >
      <div className="picker-white-glow" aria-hidden="true" />
      <div className="picker-white-ring h-full">
        <div className="picker-white-surface h-full flex flex-col items-center p-2.5 sm:p-3 gap-1.5">
          <div className="w-full flex items-center justify-between gap-1 text-[10px] font-[var(--font-mono)] tabular-nums leading-none">
            <span className="text-zinc-500">{formatDexNumber(pokemon.id)}</span>
            {isSelected && (
              <span
                className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)] shrink-0"
                title={currentLabel}
              />
            )}
          </div>
          <div className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
            {!imgFailed ? (
              <img
                src={pokemon.artwork}
                alt={pokemon.displayName}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] transition-transform duration-150 group-hover:scale-105"
              />
            ) : (
              <PokeballFallback className="w-8 h-8 text-zinc-600" />
            )}
          </div>
          <span className="w-full text-center text-[11px] font-medium text-zinc-200 group-hover:text-white truncate">
            {pokemon.displayName}
          </span>
        </div>
      </div>
    </button>
  );
}

interface PokemonPickerModalProps {
  open: boolean;
  roleLabel: string;
  currentPokemonId: number;
  pokemonList: PokemonSummary[];
  lang: Language;
  championsMode?: boolean;
  onSelect: (id: number) => void;
  onClose: () => void;
  onHoverSound?: () => void;
}

export function PokemonPickerModal({
  open,
  roleLabel,
  currentPokemonId,
  pokemonList,
  lang,
  championsMode = false,
  onSelect,
  onClose,
  onHoverSound,
}: PokemonPickerModalProps) {
  const t = TRANSLATIONS[lang];
  const c = PICKER_COPY[lang];

  const [query, setQuery] = useState("");
  const [selectedType, setSelectedType] = useState<PokemonTypeKey | null>(null);
  const [championsOnly, setChampionsOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Reset search and lock body scroll when opened
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelectedType(null);
    setChampionsOnly(false);
    setVisibleCount(PAGE_SIZE);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => inputRef.current?.focus());

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    return pokemonList.filter((p) => {
      if (championsOnly && !CHAMPIONS_ROSTER_MAP.has(p.id)) return false;
      if (selectedType && !p.types.includes(selectedType)) return false;
      if (!q) return true;
      return (
        p.displayName.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        String(p.id).padStart(4, "0").includes(q) ||
        String(p.id) === q
      );
    });
  }, [pokemonList, query, selectedType, championsOnly]);

  // Reset paging when filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [query, selectedType, championsOnly]);

  // Auto-load more icons while scrolling inside modal
  useEffect(() => {
    if (!open) return;
    const node = sentinelRef.current;
    const root = scrollContainerRef.current;
    if (!node || !root || visibleCount >= filtered.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filtered.length));
        }
      },
      { root, rootMargin: "200px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [open, visibleCount, filtered.length]);

  if (!open || typeof document === "undefined") return null;

  const displayed = filtered.slice(0, visibleCount);
  const currentPokemon = pokemonList.find((p) => p.id === currentPokemonId);

  const handlePick = (id: number) => {
    onSelect(id);
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={c.swapTitle(roleLabel)}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="prism-always w-full max-w-4xl max-h-[86vh] flex flex-col animate-modal-pop">
        <div className="prism-glow" aria-hidden="true" />
        <div className="prism-modal-ring flex flex-col min-h-0 max-h-[86vh]">
          <div className="prism-modal-surface flex flex-col min-h-0 max-h-[calc(86vh-5px)] overflow-hidden">
            {/* Header */}
            <div className="px-5 pt-5 pb-4 border-b border-[#1f1f29] flex flex-col gap-3.5 shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-white tracking-tight">
                      {c.swapTitle(roleLabel)}
                    </h2>
                    {currentPokemon && (
                      <span className="text-xs text-zinc-400 font-[var(--font-mono)] tabular-nums truncate">
                        {formatDexNumber(currentPokemon.id)} {currentPokemon.displayName}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-0.5 font-[var(--font-mono)] tabular-nums">
                    {c.results(filtered.length)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label={c.close}
                  className="w-9 h-9 rounded-xl border border-[#262634] bg-[#12121a] text-zinc-400 hover:text-white hover:border-zinc-500 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && filtered.length > 0) {
                      e.preventDefault();
                      handlePick(filtered[0].id);
                    }
                  }}
                  placeholder={c.searchPlaceholder}
                  className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#12121a] border border-[#282836] text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-400 transition-colors"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                    aria-label={c.clearSearch}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Filter strip: optional Champions toggle + Types */}
              <div className="flex flex-wrap items-center gap-1.5 pb-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedType(null);
                    setChampionsOnly(false);
                  }}
                  className={`h-7 px-2.5 rounded-lg border text-[11px] font-medium shrink-0 transition-colors cursor-pointer ${
                    !selectedType && !championsOnly
                      ? "border-white/45 bg-white/12 text-white"
                      : "border-[#242430] text-zinc-400 hover:text-white"
                  }`}
                >
                  {c.all}
                </button>

                {championsMode && (
                  <button
                    type="button"
                    onClick={() => setChampionsOnly((prev) => !prev)}
                    aria-pressed={championsOnly}
                    className={`h-7 px-2.5 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer ${
                      championsOnly
                        ? "border-blue-400/60 bg-blue-500/18 text-amber-300"
                        : "border-[#242430] text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Trophy className="w-3 h-3" />
                    {c.championsOnly}
                  </button>
                )}

                <span className="h-4 w-px bg-[#22222d] mx-0.5 shrink-0" aria-hidden="true" />

                {POKEMON_TYPES.map((tp) => {
                  const active = selectedType === tp.key;
                  const meta = TYPE_META_MAP[tp.key];
                  return (
                    <button
                      key={tp.key}
                      type="button"
                      onClick={() =>
                        setSelectedType((prev) => (prev === tp.key ? null : tp.key))
                      }
                      aria-pressed={active}
                      className={`h-7 px-2 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer ${
                        active
                          ? "bg-white/10 text-white"
                          : "border-[#22222d] text-zinc-400 hover:text-zinc-200 hover:border-[#343444]"
                      }`}
                      style={
                        active
                          ? { borderColor: `${meta.color}99`, color: meta.color }
                          : undefined
                      }
                    >
                      <TypeIcon type={tp.key} className="w-3.5 h-3.5 shrink-0" />
                      {t.types[tp.key]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Icon Grid */}
            <div
              ref={scrollContainerRef}
              className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5"
            >
              {displayed.length === 0 ? (
                <div className="py-16 text-center flex flex-col items-center gap-2">
                  <PokeballFallback className="w-10 h-10 text-zinc-700" />
                  <p className="text-sm font-medium text-zinc-300 mt-1">
                    {c.emptyTitle}
                  </p>
                  <p className="text-xs text-zinc-500">{c.emptyHint}</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-3">
                    {displayed.map((p) => (
                      <PokemonIconTile
                        key={p.id}
                        pokemon={p}
                        isSelected={p.id === currentPokemonId}
                        currentLabel={c.current}
                        onSelect={handlePick}
                        onHoverSound={onHoverSound}
                      />
                    ))}
                  </div>

                  {visibleCount < filtered.length && (
                    <div
                      ref={sentinelRef}
                      className="pt-5 flex justify-center"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setVisibleCount((prev) =>
                            Math.min(prev + PAGE_SIZE, filtered.length)
                          )
                        }
                        className="h-9 px-4 rounded-xl border border-[#282836] bg-[#12121a] text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors cursor-pointer"
                      >
                        {c.loadMore} ({filtered.length - visibleCount})
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
