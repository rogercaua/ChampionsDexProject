import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getChampionsMoveOverride, resolveMoveForMode } from "../data/championsOverrides";
import type { PokemonMoveData } from "../data/damageData";
import { getMoveEffectMeta } from "../data/moveEffects";
import { MOVE_DESC_PT } from "../data/moveTranslationsPt";
import { TYPE_META_MAP } from "../data/pokemonConstants";
import { TRANSLATIONS, type Language } from "../i18n/translations";
import { fetchMoveDetail, formatPokemonName } from "../services/pokeapi";
import { TypeIcon } from "./TypeIcon";

const MOVE_TIP_LABELS: Record<
  Language,
  {
    power: string;
    accuracy: string;
    pp: string;
    priority: string;
    physical: string;
    special: string;
    status: string;
    loading: string;
    unavailable: string;
    noExtraEffect: string;
    alwaysHits: string;
  }
> = {
  pt: {
    power: "Poder",
    accuracy: "Precisão",
    pp: "PP",
    priority: "Prior.",
    physical: "Físico",
    special: "Especial",
    status: "Status",
    loading: "Carregando golpe...",
    unavailable: "Detalhes indisponíveis.",
    noExtraEffect: "Sem efeito adicional.",
    alwaysHits: "∞",
  },
  en: {
    power: "Power",
    accuracy: "Accuracy",
    pp: "PP",
    priority: "Prio.",
    physical: "Physical",
    special: "Special",
    status: "Status",
    loading: "Loading move...",
    unavailable: "Details unavailable.",
    noExtraEffect: "No extra effect.",
    alwaysHits: "∞",
  },
  es: {
    power: "Potencia",
    accuracy: "Precisión",
    pp: "PP",
    priority: "Prior.",
    physical: "Físico",
    special: "Especial",
    status: "Estado",
    loading: "Cargando movimiento...",
    unavailable: "Detalles no disponibles.",
    noExtraEffect: "Sin efecto adicional.",
    alwaysHits: "∞",
  },
  ja: {
    power: "威力",
    accuracy: "命中",
    pp: "PP",
    priority: "優先度",
    physical: "物理",
    special: "特殊",
    status: "変化",
    loading: "読み込み中...",
    unavailable: "詳細を取得できません。",
    noExtraEffect: "追加効果なし。",
    alwaysHits: "∞",
  },
};

interface MoveHoverPreviewProps {
  moveName: string;
  initialMove?: PokemonMoveData;
  lang: Language;
  championsMode: boolean;
  children: React.ReactNode;
}

/**
 * Wraps any move button or slot to display a floating, non-clipped tooltip on hover
 * showing power, accuracy, PP, priority, extra effects, and Champions patch changes.
 */
export function MoveHoverPreview({
  moveName,
  initialMove,
  lang,
  championsMode,
  children,
}: MoveHoverPreviewProps) {
  const t = TRANSLATIONS[lang];
  const labels = MOVE_TIP_LABELS[lang];
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; flipBelow: boolean } | null>(
    null
  );
  const [moveData, setMoveData] = useState<PokemonMoveData | null>(initialMove ?? null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const flipBelow = rect.top < 175;
    const clampedLeft = Math.max(
      148,
      Math.min(window.innerWidth - 148, rect.left + rect.width / 2)
    );
    setCoords({
      top: flipBelow ? rect.bottom + 8 : rect.top - 8,
      left: clampedLeft,
      flipBelow,
    });
  };

  const ensureLoaded = () => {
    if (initialMove?.isCustom) return;
    if (moveData?.effectByLang && moveData.pp !== undefined) return;
    if (loading) return;
    setLoading(true);
    setFailed(false);
    fetchMoveDetail(moveName)
      .then((data) => {
        setMoveData(data);
        setLoading(false);
      })
      .catch(() => {
        setFailed(true);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (!open) return;
    const onScrollOrResize = () => updatePosition();
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [open]);

  const resolved = moveData ? resolveMoveForMode(moveData, championsMode) : null;
  const champOverride = championsMode ? getChampionsMoveOverride(moveName) : undefined;
  const effectMeta = getMoveEffectMeta(moveName);

  const displayPp =
    champOverride?.pp !== undefined ? champOverride.pp : resolved?.pp ?? null;

  const cleanMoveSlug = moveName.toLowerCase().trim();
  const curatedPt = lang === "pt" ? MOVE_DESC_PT[cleanMoveSlug] : undefined;

  const extraText =
    effectMeta?.summary?.[lang] ??
    curatedPt ??
    resolved?.effectByLang?.[lang] ??
    resolved?.effectByLang?.en ??
    "";

  const isFallbackEn = Boolean(
    !effectMeta?.summary?.[lang] &&
      !curatedPt &&
      !resolved?.effectByLang?.[lang] &&
      resolved?.effectByLang?.en &&
      lang !== "en"
  );

  const handleEnter = () => {
    updatePosition();
    setOpen(true);
    ensureLoaded();
  };

  const handleLeave = () => {
    setOpen(false);
  };

  return (
    <div
      ref={triggerRef}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
      className="block min-w-0"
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
              top: coords.top,
              left: coords.left,
              transform: coords.flipBelow
                ? "translate(-50%, 0)"
                : "translate(-50%, -100%)",
            }}
            className="animate-modal-pop w-[280px] rounded-xl bg-[#11111a] border border-[#2d2d3d] shadow-[0_20px_56px_rgba(0,0,0,0.92)] p-3.5 text-left z-[100] pointer-events-none"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 min-w-0">
                {resolved && (
                  <TypeIcon type={resolved.type} className="w-4 h-4 shrink-0" />
                )}
                <span className="font-[var(--font-display)] text-xs font-semibold text-white truncate">
                  {resolved?.displayName ?? formatPokemonName(moveName)}
                </span>
              </div>
              {resolved && (
                <span
                  className="text-[10px] font-medium whitespace-nowrap shrink-0"
                  style={{ color: TYPE_META_MAP[resolved.type].color }}
                >
                  {t.types[resolved.type]} ·{" "}
                  {resolved.category === "physical"
                    ? labels.physical
                    : resolved.category === "special"
                    ? labels.special
                    : labels.status}
                </span>
              )}
            </div>

            {loading && !resolved ? (
              <p className="text-[11px] text-zinc-400">{labels.loading}</p>
            ) : failed && !resolved ? (
              <p className="text-[11px] text-zinc-500">{labels.unavailable}</p>
            ) : resolved ? (
              <div className="flex flex-col gap-2">
                {/* Stats row: Power, Accuracy, PP, Priority */}
                <div className="grid grid-cols-3 gap-2 py-2 border-y border-[#212130] font-[var(--font-mono)] tabular-nums">
                  <div>
                    <div className="text-[9px] text-zinc-500 font-sans">
                      {labels.power}
                    </div>
                    <div className="text-xs font-semibold text-white">
                      {resolved.power > 0 ? resolved.power : "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] text-zinc-500 font-sans">
                      {labels.accuracy}
                    </div>
                    <div className="text-xs font-semibold text-white">
                      {resolved.accuracy !== null && resolved.accuracy !== undefined
                        ? `${resolved.accuracy}%`
                        : labels.alwaysHits}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] text-zinc-500 font-sans">
                      {resolved.priority ? labels.priority : labels.pp}
                    </div>
                    <div className="text-xs font-semibold text-white">
                      {resolved.priority
                        ? `${resolved.priority > 0 ? "+" : ""}${resolved.priority}`
                        : displayPp ?? "—"}
                    </div>
                  </div>
                </div>

                {/* Secondary / extra effect */}
                <p className="text-[11px] leading-relaxed text-zinc-300">
                  {extraText || labels.noExtraEffect}
                  {isFallbackEn && extraText && (
                    <span className="text-[10px] text-zinc-500 ml-1">(EN)</span>
                  )}
                </p>

                {/* Champions patch note highlight */}
                {champOverride?.note && (
                  <p className="text-[10px] leading-snug text-amber-300/95 pt-1.5 border-t border-[#232333]">
                    <strong className="font-semibold">
                      Patch {champOverride.patchLabel}:
                    </strong>{" "}
                    {champOverride.note[lang]}
                  </p>
                )}
              </div>
            ) : null}
          </div>,
          document.body
        )}
    </div>
  );
}
