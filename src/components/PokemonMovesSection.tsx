import { useEffect, useMemo, useState } from "react";
import { ArrowUpCircle, Disc3, Search, X } from "lucide-react";
import { TRANSLATIONS, type Language } from "../i18n/translations";
import { fetchMoveTypeMap, getCachedMoveType } from "../services/pokeapi";
import type { PokemonLearnMove, PokemonTypeKey } from "../types/pokemon";
import { MoveHoverPreview } from "./MoveHoverTooltip";
import { TypeIcon } from "./TypeIcon";

interface PokemonMovesSectionProps {
  levelUpMoves: PokemonLearnMove[];
  machineMoves: PokemonLearnMove[];
  lang: Language;
  levelPrefix: string;
  isChampions: boolean;
}

const TYPE_TILE_STYLES: Record<
  PokemonTypeKey,
  { card: string; badge: string }
> = {
  normal: {
    card: "bg-zinc-500/10 border-zinc-400/30 hover:bg-zinc-500/20 hover:border-zinc-300/60",
    badge: "bg-zinc-400/15 border-zinc-300/25 text-zinc-200",
  },
  fire: {
    card: "bg-orange-500/12 border-orange-400/35 hover:bg-orange-500/22 hover:border-orange-400/70",
    badge: "bg-orange-500/20 border-orange-400/35 text-orange-200",
  },
  water: {
    card: "bg-sky-500/12 border-sky-400/35 hover:bg-sky-500/22 hover:border-sky-400/70",
    badge: "bg-sky-500/20 border-sky-400/35 text-sky-200",
  },
  electric: {
    card: "bg-yellow-400/12 border-yellow-400/35 hover:bg-yellow-400/22 hover:border-yellow-300/70",
    badge: "bg-yellow-400/20 border-yellow-400/35 text-yellow-200",
  },
  grass: {
    card: "bg-emerald-500/12 border-emerald-400/35 hover:bg-emerald-500/22 hover:border-emerald-400/70",
    badge: "bg-emerald-500/20 border-emerald-400/35 text-emerald-200",
  },
  ice: {
    card: "bg-cyan-400/12 border-cyan-300/35 hover:bg-cyan-400/22 hover:border-cyan-300/70",
    badge: "bg-cyan-400/20 border-cyan-300/35 text-cyan-200",
  },
  fighting: {
    card: "bg-red-500/12 border-red-400/35 hover:bg-red-500/22 hover:border-red-400/70",
    badge: "bg-red-500/20 border-red-400/35 text-red-200",
  },
  poison: {
    card: "bg-purple-500/14 border-purple-400/38 hover:bg-purple-500/24 hover:border-purple-400/70",
    badge: "bg-purple-500/22 border-purple-400/35 text-purple-200",
  },
  ground: {
    card: "bg-amber-500/12 border-amber-400/35 hover:bg-amber-500/22 hover:border-amber-400/70",
    badge: "bg-amber-500/20 border-amber-400/35 text-amber-200",
  },
  flying: {
    card: "bg-blue-400/12 border-blue-300/35 hover:bg-blue-400/22 hover:border-blue-300/70",
    badge: "bg-blue-400/20 border-blue-300/35 text-blue-200",
  },
  psychic: {
    card: "bg-pink-500/12 border-pink-400/35 hover:bg-pink-500/22 hover:border-pink-400/70",
    badge: "bg-pink-500/20 border-pink-400/35 text-pink-200",
  },
  bug: {
    card: "bg-lime-500/12 border-lime-400/35 hover:bg-lime-500/22 hover:border-lime-400/70",
    badge: "bg-lime-500/20 border-lime-400/35 text-lime-200",
  },
  rock: {
    card: "bg-stone-500/16 border-amber-200/30 hover:bg-stone-500/26 hover:border-amber-200/60",
    badge: "bg-amber-200/16 border-amber-200/30 text-amber-100",
  },
  ghost: {
    card: "bg-violet-500/14 border-violet-400/38 hover:bg-violet-500/24 hover:border-violet-400/70",
    badge: "bg-violet-500/22 border-violet-400/35 text-violet-200",
  },
  dragon: {
    card: "bg-indigo-500/14 border-indigo-400/38 hover:bg-indigo-500/24 hover:border-indigo-400/70",
    badge: "bg-indigo-500/22 border-indigo-400/35 text-indigo-200",
  },
  dark: {
    card: "bg-slate-600/20 border-slate-400/35 hover:bg-slate-600/30 hover:border-slate-300/60",
    badge: "bg-slate-500/25 border-slate-400/35 text-slate-200",
  },
  steel: {
    card: "bg-slate-400/12 border-slate-300/35 hover:bg-slate-400/22 hover:border-slate-200/65",
    badge: "bg-slate-300/18 border-slate-300/35 text-slate-100",
  },
  fairy: {
    card: "bg-rose-400/12 border-rose-300/35 hover:bg-rose-400/22 hover:border-rose-300/70",
    badge: "bg-rose-400/20 border-rose-300/35 text-rose-200",
  },
};

const FALLBACK_TILE_STYLE = {
  card: "bg-[#111118] border-[#20202c] hover:border-zinc-500 hover:bg-[#171722]",
  badge: "bg-white/8 border-white/10 text-zinc-300",
};

const COPY: Record<
  Language,
  {
    title: string;
    levelUpTab: string;
    machineTab: string;
    searchPlaceholder: string;
    hoverHint: string;
    evoBadge: string;
    emptySearch: string;
    emptyList: string;
  }
> = {
  pt: {
    title: "Movimentos Aprendidos",
    levelUpTab: "Por Nível",
    machineTab: "TM / HM",
    searchPlaceholder: "Filtrar golpe...",
    hoverHint: "Passe o mouse em um golpe para ver tipo, dano, precisão e efeitos.",
    evoBadge: "Evo",
    emptySearch: "Nenhum golpe encontrado para esta busca.",
    emptyList: "Nenhum movimento registrado nesta categoria.",
  },
  en: {
    title: "Learned Moves",
    levelUpTab: "Level Up",
    machineTab: "TM / HM",
    searchPlaceholder: "Filter move...",
    hoverHint: "Hover over any move to inspect type, power, accuracy, and effects.",
    evoBadge: "Evo",
    emptySearch: "No moves match this search.",
    emptyList: "No moves recorded in this category.",
  },
  es: {
    title: "Movimientos Aprendidos",
    levelUpTab: "Por Nivel",
    machineTab: "MT / MO",
    searchPlaceholder: "Filtrar movimiento...",
    hoverHint: "Pasa el cursor sobre un movimiento para ver tipo, potencia, precisión y efectos.",
    evoBadge: "Evo",
    emptySearch: "No se encontraron movimientos para esta búsqueda.",
    emptyList: "No hay movimientos registrados en esta categoría.",
  },
  ja: {
    title: "覚える技",
    levelUpTab: "レベルアップ",
    machineTab: "わざマシン / ひでん",
    searchPlaceholder: "技を検索...",
    hoverHint: "技にカーソルを合わせるとタイプ・威力・命中・効果が表示されます。",
    evoBadge: "進化",
    emptySearch: "一致する技が見つかりません。",
    emptyList: "このカテゴリの技はありません。",
  },
};

export function PokemonMovesSection({
  levelUpMoves,
  machineMoves,
  lang,
  levelPrefix,
  isChampions,
}: PokemonMovesSectionProps) {
  const c = COPY[lang];
  const t = TRANSLATIONS[lang];
  const [tab, setTab] = useState<"level" | "machine">(
    levelUpMoves.length > 0 ? "level" : "machine"
  );
  const [query, setQuery] = useState("");
  const [typeMapTick, setTypeMapTick] = useState(0);

  // Ensure move types are loaded if detail modal opened before the catalog finished
  useEffect(() => {
    const allMoves = [...levelUpMoves, ...machineMoves];
    const missingAny = allMoves.some(
      (mv) => !mv.type && !getCachedMoveType(mv.slug)
    );
    if (!missingAny) return;

    let cancelled = false;
    fetchMoveTypeMap().then(() => {
      if (!cancelled) {
        setTypeMapTick((n) => n + 1);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [levelUpMoves, machineMoves]);

  const activeList = tab === "level" ? levelUpMoves : machineMoves;

  const enrichedList = useMemo(() => {
    return activeList.map((mv) => ({
      ...mv,
      resolvedType: mv.type ?? getCachedMoveType(mv.slug),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeList, typeMapTick]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return enrichedList;
    return enrichedList.filter((mv) => {
      const typeLabel = mv.resolvedType
        ? t.types[mv.resolvedType].toLowerCase()
        : "";
      return (
        mv.name.toLowerCase().includes(q) ||
        mv.slug.toLowerCase().includes(q) ||
        (mv.resolvedType && mv.resolvedType.includes(q)) ||
        typeLabel.includes(q)
      );
    });
  }, [enrichedList, query, t.types]);

  if (levelUpMoves.length === 0 && machineMoves.length === 0) return null;

  return (
    <div className="pt-6 border-t border-[#1e1e26]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="text-xs font-medium text-zinc-400">{c.title}</h3>
          <p className="text-[11px] text-zinc-500 mt-0.5">{c.hoverHint}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented tabs: Level Up vs TM / HM */}
          <div
            role="tablist"
            aria-label={c.title}
            className="inline-flex items-center p-1 rounded-xl bg-[#101018] border border-[#222230]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "level"}
              onClick={() => setTab("level")}
              className={`h-7 px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                tab === "level"
                  ? "bg-white text-[#050505]"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <ArrowUpCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{c.levelUpTab}</span>
              <span
                className={`font-[var(--font-mono)] text-[10px] tabular-nums ${
                  tab === "level" ? "text-zinc-700" : "text-zinc-500"
                }`}
              >
                {levelUpMoves.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "machine"}
              onClick={() => setTab("machine")}
              className={`h-7 px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                tab === "machine"
                  ? "bg-white text-[#050505]"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Disc3 className="w-3.5 h-3.5 shrink-0" />
              <span>{c.machineTab}</span>
              <span
                className={`font-[var(--font-mono)] text-[10px] tabular-nums ${
                  tab === "machine" ? "text-zinc-700" : "text-zinc-500"
                }`}
              >
                {machineMoves.length}
              </span>
            </button>
          </div>

          {/* Compact search box */}
          <div className="relative flex-1 sm:flex-none sm:w-44">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={c.searchPlaceholder}
              className="w-full h-9 pl-8 pr-7 rounded-xl bg-[#101018] border border-[#222230] text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Move list grid */}
      {filtered.length === 0 ? (
        <div className="py-8 text-center rounded-2xl bg-[#101016] border border-[#1d1d26] text-xs text-zinc-500">
          {query.trim() ? c.emptySearch : c.emptyList}
        </div>
      ) : (
        <div className="max-h-[268px] overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {filtered.map((mv) => {
            const tileStyle = mv.resolvedType
              ? TYPE_TILE_STYLES[mv.resolvedType]
              : FALLBACK_TILE_STYLE;

            return (
              <MoveHoverPreview
                key={`${tab}-${mv.slug}`}
                moveName={mv.slug}
                lang={lang}
                championsMode={isChampions}
              >
                <div
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-colors cursor-default ${tileStyle.card}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {mv.resolvedType && (
                      <TypeIcon
                        type={mv.resolvedType}
                        className="w-4 h-4 shrink-0"
                      />
                    )}
                    <span className="text-xs font-medium text-white truncate">
                      {mv.name}
                    </span>
                  </div>
                  {tab === "level" ? (
                    <span
                      className={`font-[var(--font-mono)] text-[10px] font-semibold px-2 py-0.5 rounded-md border tabular-nums shrink-0 ${tileStyle.badge}`}
                    >
                      {mv.level && mv.level > 0
                        ? `${levelPrefix} ${mv.level}`
                        : c.evoBadge}
                    </span>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1 font-[var(--font-mono)] text-[10px] font-medium px-1.5 py-0.5 rounded-md border shrink-0 ${tileStyle.badge}`}
                    >
                      <Disc3 className="w-2.5 h-2.5" />
                      TM/HM
                    </span>
                  )}
                </div>
              </MoveHoverPreview>
            );
          })}
        </div>
      )}
    </div>
  );
}
