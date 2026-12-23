import { useState } from "react";
import { Heart } from "lucide-react";
import { TYPE_META_MAP } from "../data/pokemonConstants";
import { TRANSLATIONS, type Language } from "../i18n/translations";
import { formatDexNumber } from "../services/pokeapi";
import type { PokemonSummary } from "../types/pokemon";
import { PokeballFallback } from "./PokeballFallback";

interface PokemonCardProps {
  pokemon: PokemonSummary;
  lang: Language;
  isSelected: boolean;
  isFavorite: boolean;
  showShiny?: boolean;
  onSelect: (pokemon: PokemonSummary) => void;
  onToggleFavorite: (id: number) => void;
  onHover?: () => void;
}

export function PokemonCard({
  pokemon,
  lang,
  isSelected,
  isFavorite,
  showShiny = false,
  onSelect,
  onToggleFavorite,
  onHover,
}: PokemonCardProps) {
  const t = TRANSLATIONS[lang];
  const [imgStage, setImgStage] = useState<"official" | "sprite" | "fallback">(
    "official"
  );

  const imageSrc =
    imgStage === "official"
      ? showShiny
        ? pokemon.shinyArtwork
        : pokemon.artwork
      : pokemon.sprite;

  return (
    <article className="group flex flex-col gap-3">
      <div
        className="prism-tile"
        data-selected={isSelected ? "true" : "false"}
        onMouseEnter={onHover}
      >
        <div className="prism-glow" aria-hidden="true" />
        <div className="prism-ring">
          <div className="prism-surface aspect-square flex items-center justify-center">
            <button
              type="button"
              onClick={() => onSelect(pokemon)}
              aria-label={t.openDetailsAria(
                pokemon.displayName,
                formatDexNumber(pokemon.id)
              )}
              className="w-full h-full flex items-center justify-center p-5 cursor-pointer focus-visible:outline-none"
            >
              {imgStage === "fallback" ? (
                <div className="flex flex-col items-center justify-center gap-2 text-zinc-500">
                  <PokeballFallback className="w-14 h-14" />
                </div>
              ) : (
                <img
                  src={imageSrc}
                  alt={pokemon.displayName}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => {
                    if (imgStage === "official") {
                      setImgStage("sprite");
                    } else {
                      setImgStage("fallback");
                    }
                  }}
                  className="w-full h-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-108 group-focus-within:scale-108 select-none"
                />
              )}
              <div className="prism-sheen" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(pokemon.id);
              }}
              aria-label={
                isFavorite
                  ? t.removeFavoriteAria(pokemon.displayName)
                  : t.addFavoriteAria(pokemon.displayName)
              }
              aria-pressed={isFavorite}
              className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                isFavorite
                  ? "bg-black/70 text-[#ff4b6e] opacity-100"
                  : "bg-black/55 text-zinc-400 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 hover:text-white"
              }`}
            >
              <Heart
                className="w-4 h-4"
                fill={isFavorite ? "currentColor" : "none"}
                strokeWidth={2}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Zero-pill unboxed metadata below icon */}
      <button
        type="button"
        onClick={() => onSelect(pokemon)}
        className="flex flex-col items-start text-left px-1 cursor-pointer focus-visible:outline-none"
      >
        <div className="w-full flex items-baseline justify-between gap-2">
          <h3 className="font-[var(--font-display)] text-[15px] font-semibold text-zinc-100 tracking-wide truncate group-hover:text-white transition-colors">
            {pokemon.displayName}
          </h3>
          <span className="font-[var(--font-mono)] text-[12px] text-zinc-500 tabular-nums shrink-0 group-hover:text-zinc-300 transition-colors">
            {formatDexNumber(pokemon.id)}
          </span>
        </div>

        {pokemon.types.length > 0 && (
          <div className="flex items-center gap-1.5 text-[12px] text-zinc-400 mt-0.5 truncate w-full">
            {pokemon.types.map((typeKey, idx) => {
              const meta = TYPE_META_MAP[typeKey];
              return (
                <span key={typeKey} className="inline-flex items-center gap-1.5">
                  {idx > 0 && (
                    <span className="text-zinc-600" aria-hidden="true">
                      ·
                    </span>
                  )}
                  <span style={{ color: meta.color }}>{t.types[typeKey]}</span>
                </span>
              );
            })}
          </div>
        )}
      </button>
    </article>
  );
}
