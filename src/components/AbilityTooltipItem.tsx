import { useEffect, useRef, useState } from "react";
import { getChampionsAbilityOverride } from "../data/championsOverrides";
import { TRANSLATIONS, type Language } from "../i18n/translations";
import {
  fetchAbilityDescription,
  type AbilityDescriptionMap,
} from "../services/pokeapi";
import type { PokemonAbility } from "../types/pokemon";

interface AbilityTooltipItemProps {
  ability: PokemonAbility;
  lang: Language;
  isChampions?: boolean;
}

const LOADING_LABEL: Record<Language, string> = {
  pt: "Carregando descrição...",
  en: "Loading description...",
  es: "Cargando descripción...",
  ja: "説明を読み込み中...",
};

const ERROR_LABEL: Record<Language, string> = {
  pt: "Descrição indisponível.",
  en: "Description unavailable.",
  es: "Descripción no disponible.",
  ja: "説明を取得できませんでした。",
};

export function AbilityTooltipItem({
  ability,
  lang,
  isChampions = false,
}: AbilityTooltipItemProps) {
  const t = TRANSLATIONS[lang];
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [descMap, setDescMap] = useState<AbilityDescriptionMap | null>(null);
  const containerRef = useRef<HTMLSpanElement | null>(null);

  const championsOverride = getChampionsAbilityOverride(ability.slug);

  const loadDescription = () => {
    if (descMap || loading) return;
    setLoading(true);
    setError(false);
    fetchAbilityDescription(ability.slug)
      .then((data) => {
        setDescMap(data);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const descriptionText =
    isChampions && championsOverride
      ? championsOverride.summary[lang]
      : descMap
      ? descMap.byLang[lang] ?? descMap.byLang.en ?? ""
      : "";
  const localizedName = descMap?.nameByLang[lang] ?? ability.name;
  const isFallbackEn = Boolean(
    !(isChampions && championsOverride) &&
      descMap &&
      !descMap.byLang[lang] &&
      descMap.byLang.en &&
      lang !== "en"
  );

  return (
    <span
      ref={containerRef}
      className="relative inline-flex items-center gap-1.5"
      onMouseEnter={() => {
        setOpen(true);
        loadDescription();
      }}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onFocus={() => {
          setOpen(true);
          loadDescription();
        }}
        onBlur={() => setOpen(false)}
        onClick={() => {
          setOpen((v) => !v);
          loadDescription();
        }}
        aria-describedby={open ? `ability-tip-${ability.slug}` : undefined}
        className="text-zinc-200 hover:text-white underline decoration-dotted decoration-zinc-500 hover:decoration-white underline-offset-4 transition-colors cursor-help focus-visible:outline-none focus-visible:text-white"
      >
        {localizedName}
        {ability.isHidden && (
          <span className="text-zinc-500 text-xs ml-1 no-underline inline-block">
            {t.hiddenAbility}
          </span>
        )}
      </button>

      {isChampions && championsOverride?.badge && (
        <span className="text-[10px] font-[var(--font-mono)] font-medium text-amber-300/90 tabular-nums">
          {championsOverride.badge[lang]}
        </span>
      )}

      {open && (
        <span
          id={`ability-tip-${ability.slug}`}
          role="tooltip"
          className="animate-modal-pop absolute left-0 sm:left-1/2 sm:-translate-x-1/2 bottom-full mb-2.5 w-64 sm:w-80 rounded-xl bg-[#111119] border border-[#2c2c3a] shadow-[0_18px_48px_rgba(0,0,0,0.88)] p-3.5 text-left z-50 pointer-events-none"
        >
          <span className="flex items-baseline justify-between gap-2 mb-1">
            <span className="font-[var(--font-display)] text-xs font-semibold text-white">
              {localizedName}
            </span>
            {championsOverride && isChampions ? (
              <span className="text-[10px] font-[var(--font-mono)] text-amber-300">
                {championsOverride.patchLabel}
              </span>
            ) : ability.isHidden ? (
              <span className="text-[10px] text-zinc-400">
                {t.hiddenAbility}
              </span>
            ) : null}
          </span>
          <span className="block text-xs leading-relaxed text-zinc-300 font-normal">
            {isChampions && championsOverride ? (
              championsOverride.summary[lang]
            ) : loading ? (
              LOADING_LABEL[lang]
            ) : error || !descriptionText ? (
              ERROR_LABEL[lang]
            ) : (
              <>
                {descriptionText}
                {isFallbackEn && (
                  <span className="text-[10px] text-zinc-500 ml-1">
                    {t.descriptionFallbackNote}
                  </span>
                )}
              </>
            )}
          </span>
          {!isChampions && championsOverride && (
            <span className="block mt-2 pt-2 border-t border-[#232330] text-[11px] leading-snug text-amber-300/90">
              <strong className="font-semibold">{championsOverride.patchLabel}:</strong>{" "}
              {championsOverride.summary[lang]}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
