import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Sparkles,
  Swords,
  Volume2,
  X,
} from "lucide-react";
import {
  computeDefenseProfile,
  TYPE_META_MAP,
} from "../data/pokemonConstants";
import { TRANSLATIONS, type Language } from "../i18n/translations";
import {
  fetchPokemonDetail,
  formatDexNumber,
} from "../services/pokeapi";
import type { EvolutionStage, PokemonDetail } from "../types/pokemon";
import { battleAudio } from "../utils/battleAudio";
import { AbilityTooltipItem } from "./AbilityTooltipItem";
import { EvolutionChain } from "./EvolutionChain";
import { MegaEmblemIcon } from "./MegaEmblemIcon";
import { PokeballFallback } from "./PokeballFallback";
import { PokemonMovesSection } from "./PokemonMovesSection";
import { TypeIcon } from "./TypeIcon";

interface PokemonDetailModalProps {
  pokemonId: number;
  lang: Language;
  isFavorite: boolean;
  isChampions?: boolean;
  onClose: () => void;
  onNavigate: (newId: number) => void;
  onToggleFavorite: (id: number) => void;
  onOpenCalculator?: (id: number) => void;
  onHover?: () => void;
}

export function PokemonDetailModal({
  pokemonId,
  lang,
  isFavorite,
  isChampions = false,
  onClose,
  onNavigate,
  onToggleFavorite,
  onOpenCalculator,
  onHover,
}: PokemonDetailModalProps) {
  const t = TRANSLATIONS[lang];
  const [detail, setDetail] = useState<PokemonDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isShiny, setIsShiny] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [cryPlaying, setCryPlaying] = useState(false);
  const [cryError, setCryError] = useState(false);
  const [megaAnimKey, setMegaAnimKey] = useState(0);
  const [showMegaBurst, setShowMegaBurst] = useState(false);
  const megaBurstTimerRef = useRef<number | null>(null);
  const pendingMegaAnimRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const triggerMegaBurst = () => {
    setMegaAnimKey((k) => k + 1);
    setShowMegaBurst(true);
    battleAudio.playMegaEvolutionSfx();
    if (megaBurstTimerRef.current) {
      window.clearTimeout(megaBurstTimerRef.current);
    }
    megaBurstTimerRef.current = window.setTimeout(() => {
      setShowMegaBurst(false);
    }, 1150);
  };

  useEffect(() => {
    return () => {
      if (megaBurstTimerRef.current) {
        window.clearTimeout(megaBurstTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setImgFailed(false);
    setCryError(false);

    fetchPokemonDetail(pokemonId)
      .then((data) => {
        if (!active) return;
        setDetail(data);
        setLoading(false);
        if (data.isMega && pendingMegaAnimRef.current === data.id) {
          pendingMegaAnimRef.current = null;
          triggerMegaBurst();
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : t.errorLoadDetail
        );
        setLoading(false);
      });

    return () => {
      active = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setCryPlaying(false);
    };
  }, [pokemonId, t.errorLoadDetail]);

  const navAnchorId = detail?.baseSpeciesId ?? (pokemonId <= 1025 ? pokemonId : 1);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && navAnchorId > 1) onNavigate(navAnchorId - 1);
      if (e.key === "ArrowRight" && navAnchorId < 1025) onNavigate(navAnchorId + 1);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [navAnchorId, onClose, onNavigate]);

  const handlePlayCry = () => {
    if (!detail?.cryUrl) {
      setCryError(true);
      return;
    }
    setCryError(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    const audio = new Audio(detail.cryUrl);
    audio.volume = 0.35;
    audioRef.current = audio;
    setCryPlaying(true);
    audio.onended = () => setCryPlaying(false);
    audio.onerror = () => {
      setCryPlaying(false);
      setCryError(true);
    };
    void audio.play().catch(() => {
      setCryPlaying(false);
      setCryError(true);
    });
  };

  const defense = detail ? computeDefenseProfile(detail.types) : null;

  const handleSelectEvolutionStage = (stage: EvolutionStage) => {
    if (stage.isMega) {
      pendingMegaAnimRef.current = stage.id;
    } else {
      pendingMegaAnimRef.current = null;
    }
    onNavigate(stage.id);
  };

  const formattedDexBadge = detail?.isMega
    ? `MEGA · ${formatDexNumber(detail.baseSpeciesId ?? detail.id)}`
    : formatDexNumber(pokemonId <= 1025 ? pokemonId : detail?.baseSpeciesId ?? pokemonId);

  const descriptionText = detail
    ? detail.flavorByLang[lang] ?? detail.flavorByLang.en ?? ""
    : "";
  const descriptionIsFallback = Boolean(
    detail && !detail.flavorByLang[lang] && detail.flavorByLang.en && lang !== "en"
  );
  const genusText = detail
    ? detail.genusByLang[lang] ?? detail.genusByLang.en ?? ""
    : "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/82 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={detail ? detail.displayName : t.brand}
      onClick={onClose}
    >
      <div
        className="animate-modal-pop relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[1.75rem] bg-[#0b0b0f] border border-[#23232c] shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top controls bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 py-4 bg-[#0b0b0f]/92 backdrop-blur-md border-b border-[#1b1b22]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navAnchorId > 1 && onNavigate(navAnchorId - 1)}
              disabled={navAnchorId <= 1}
              aria-label={t.prevPokemonAria}
              className="w-9 h-9 rounded-full flex items-center justify-center border border-[#262630] text-zinc-300 hover:text-white hover:border-zinc-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navAnchorId < 1025 && onNavigate(navAnchorId + 1)}
              disabled={navAnchorId >= 1025}
              aria-label={t.nextPokemonAria}
              className="w-9 h-9 rounded-full flex items-center justify-center border border-[#262630] text-zinc-300 hover:text-white hover:border-zinc-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <span className="font-[var(--font-mono)] text-xs text-zinc-400 tabular-nums whitespace-nowrap shrink-0">
              {formattedDexBadge}
            </span>
            {detail && (
              <span className="hidden sm:inline text-xs text-zinc-500 truncate">
                {detail.regionName}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(pokemonId)}
              aria-pressed={isFavorite}
              className={`h-9 px-3.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isFavorite
                  ? "border-[#ff4b6e]/50 bg-[#ff4b6e]/12 text-[#ff6f8c]"
                  : "border-[#262630] text-zinc-300 hover:text-white hover:border-zinc-500"
              }`}
            >
              <Heart
                className="w-3.5 h-3.5"
                fill={isFavorite ? "currentColor" : "none"}
              />
              {isFavorite ? t.favorited : t.favorite}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeDetailsAria}
              className="w-9 h-9 rounded-full flex items-center justify-center border border-[#262630] text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 animate-pulse">
              <div className="md:col-span-5">
                <div className="aspect-square rounded-[1.5rem] bg-[#14141a]" />
              </div>
              <div className="md:col-span-7 flex flex-col gap-5 py-2">
                <div className="h-9 w-48 rounded bg-[#1a1a22]" />
                <div className="h-4 w-full rounded bg-[#14141a]" />
                <div className="h-4 w-4/5 rounded bg-[#14141a]" />
                <div className="space-y-3 pt-4">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div key={n} className="h-3.5 w-full rounded bg-[#14141a]" />
                  ))}
                </div>
              </div>
            </div>
          ) : error || !detail ? (
            <div className="py-16 text-center">
              <p className="text-zinc-300 text-sm">
                {error ?? t.notFound}
              </p>
              <button
                type="button"
                onClick={() => onNavigate(pokemonId)}
                className="mt-4 px-4 py-2 text-xs font-medium rounded-full bg-white text-black hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                {t.tryAgain}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-10">
              {/* Primary Split */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                {/* Artwork with Switch 2 glowing rainbow border */}
                <div className="md:col-span-5 flex flex-col gap-4">
                  <div className="prism-always">
                    <div className="prism-glow" aria-hidden="true" />
                    <div className="prism-modal-ring">
                      <div className="prism-modal-surface aspect-square flex items-center justify-center p-8 relative overflow-hidden">
                        {/* Mega Evolution Burst Transformation FX */}
                        {showMegaBurst && (
                          <div
                            key={`mega-fx-${megaAnimKey}`}
                            className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
                            aria-hidden="true"
                          >
                            <div
                              className="mega-burst-flash absolute w-64 h-64 rounded-full"
                              style={{
                                background:
                                  "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(0,229,255,0.65) 35%, rgba(236,72,153,0.45) 65%, transparent 100%)",
                              }}
                            />
                            <div
                              className="mega-dna-ring absolute w-56 h-56 rounded-full border-[3px] border-transparent"
                              style={{
                                background:
                                  "conic-gradient(#00e5ff, #9333ea, #ec4899, #facc15, #00e5ff) border-box",
                                WebkitMask:
                                  "linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)",
                                WebkitMaskComposite: "xor",
                                maskComposite: "exclude",
                              }}
                            />
                            <MegaEmblemIcon className="mega-emblem-pop w-28 h-28 relative z-10" />
                          </div>
                        )}

                        {detail.isMega && (
                          <div
                            className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/65 border border-white/15 backdrop-blur-sm pointer-events-none"
                            title="Mega Evolution"
                          >
                            <MegaEmblemIcon className="w-4 h-4" />
                            <span className="font-[var(--font-mono)] text-[10px] font-semibold tracking-wider bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-amber-200 bg-clip-text text-transparent">
                              MEGA
                            </span>
                          </div>
                        )}

                        {imgFailed ? (
                          <div className="text-zinc-500">
                            <PokeballFallback className="w-24 h-24" />
                          </div>
                        ) : (
                          <img
                            key={`${detail.id}-${isShiny ? "s" : "n"}-${megaAnimKey}`}
                            src={isShiny ? detail.shinyArtwork : detail.artwork}
                            alt={`${detail.displayName}${isShiny ? " brilhante" : ""}`}
                            referrerPolicy="no-referrer"
                            onError={() => setImgFailed(true)}
                            className={`w-full h-full object-contain drop-shadow-[0_18px_32px_rgba(0,0,0,0.75)] select-none ${
                              showMegaBurst && detail.isMega ? "mega-artwork-evolve" : ""
                            }`}
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action row below artwork */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setImgFailed(false);
                        setIsShiny((v) => !v);
                      }}
                      className={`flex-1 h-10 px-4 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                        isShiny
                          ? "border-white/40 bg-white/12 text-white"
                          : "border-[#23232c] bg-[#111116] text-zinc-300 hover:text-white hover:border-zinc-500"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isShiny ? t.shinyForm : t.viewShiny}
                    </button>

                    <button
                      type="button"
                      onClick={handlePlayCry}
                      className="flex-1 h-10 px-4 rounded-xl border border-[#23232c] bg-[#111116] text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-500 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      {cryPlaying
                        ? t.playingCry
                        : cryError
                        ? t.cryUnavailable
                        : t.playCry}
                    </button>
                  </div>

                  {/* Quick Mega Evolution / Base form trigger */}
                  {detail.isMega && detail.baseSpeciesId ? (
                    <button
                      type="button"
                      onClick={() => onNavigate(detail.baseSpeciesId!)}
                      className="w-full h-10 px-4 rounded-xl border border-fuchsia-400/35 bg-fuchsia-500/10 text-fuchsia-100 hover:bg-fuchsia-500/20 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <MegaEmblemIcon className="w-4 h-4 shrink-0" />
                      {lang === "en"
                        ? "Return to Base Form"
                        : lang === "es"
                        ? "Volver a la Forma Base"
                        : lang === "ja"
                        ? "元の姿に戻る"
                        : "Voltar para Forma Base"}
                    </button>
                  ) : detail.megaForms && detail.megaForms.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {detail.megaForms.map((mega) => (
                        <button
                          key={mega.id}
                          type="button"
                          onClick={() => handleSelectEvolutionStage(mega)}
                          className="flex-1 min-w-[140px] h-10 px-3 rounded-xl border border-fuchsia-400/40 bg-gradient-to-r from-cyan-500/12 via-purple-500/15 to-pink-500/12 hover:from-cyan-500/22 hover:via-purple-500/25 hover:to-pink-500/22 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
                        >
                          <MegaEmblemIcon className="w-4 h-4 shrink-0" />
                          <span>{mega.displayName}</span>
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {onOpenCalculator && (
                    <button
                      type="button"
                      onClick={() => onOpenCalculator(detail.baseSpeciesId ?? detail.id)}
                      className="w-full h-10 px-4 rounded-xl bg-white text-[#050505] text-xs font-semibold hover:bg-zinc-200 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Swords className="w-3.5 h-3.5" />
                      {lang === "en"
                        ? "Test in Damage Calculator"
                        : lang === "es"
                        ? "Probar en Calculadora"
                        : lang === "ja"
                        ? "ダメージ計算で使う"
                        : "Calcular dano com este Pokémon"}
                    </button>
                  )}
                </div>

                {/* Right info column */}
                <div className="md:col-span-7 flex flex-col gap-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span className="font-[var(--font-mono)] tabular-nums">
                        {formattedDexBadge}
                      </span>
                      {genusText && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{genusText}</span>
                        </>
                      )}
                    </div>

                    <h2 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold text-white tracking-tight mt-1">
                      {detail.displayName}
                    </h2>

                    <div className="flex items-center gap-3 text-sm font-medium mt-2.5 flex-wrap">
                      {detail.types.map((typeKey, idx) => {
                        const meta = TYPE_META_MAP[typeKey];
                        return (
                          <span
                            key={typeKey}
                            className="inline-flex items-center gap-1.5"
                          >
                            {idx > 0 && (
                              <span className="text-zinc-600 mr-1.5" aria-hidden="true">
                                /
                              </span>
                            )}
                            <TypeIcon type={typeKey} className="w-4 h-4 shrink-0" />
                            <span style={{ color: meta.color }}>
                              {t.types[typeKey]}
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {descriptionText && (
                    <p className="text-[15px] leading-relaxed text-zinc-300 max-w-prose">
                      {descriptionText}
                      {descriptionIsFallback && (
                        <span className="text-xs text-zinc-500 ml-1.5">
                          {t.descriptionFallbackNote}
                        </span>
                      )}
                    </p>
                  )}

                  {/* Clean horizontal spec strip */}
                  <div className="grid grid-cols-3 gap-4 py-4 border-y border-[#1e1e26]">
                    <div>
                      <div className="text-xs text-zinc-500">{t.height}</div>
                      <div className="font-[var(--font-mono)] text-base font-medium text-zinc-100 tabular-nums mt-0.5">
                        {detail.heightMeters.toFixed(1).replace(".", lang === "en" || lang === "ja" ? "." : ",")} m
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-500">{t.weight}</div>
                      <div className="font-[var(--font-mono)] text-base font-medium text-zinc-100 tabular-nums mt-0.5">
                        {detail.weightKg.toFixed(1).replace(".", lang === "en" || lang === "ja" ? "." : ",")} kg
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-500">{t.baseTotal}</div>
                      <div className="font-[var(--font-mono)] text-base font-medium text-zinc-100 tabular-nums mt-0.5">
                        {detail.baseStatTotal}
                      </div>
                    </div>
                  </div>

                  {/* Abilities with hover description tooltip */}
                  <div>
                    <h3 className="text-xs font-medium text-zinc-400 mb-1.5">
                      {t.abilities}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-200">
                      {detail.abilities.map((ab, idx) => (
                        <span
                          key={ab.slug}
                          className="inline-flex items-center gap-2"
                        >
                          {idx > 0 && (
                            <span className="text-zinc-600" aria-hidden="true">
                              ·
                            </span>
                          )}
                          <AbilityTooltipItem
                            ability={ab}
                            lang={lang}
                            isChampions={isChampions}
                          />
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Stats bars */}
                  <div className="flex flex-col gap-2.5">
                    <h3 className="text-xs font-medium text-zinc-400">
                      {t.baseStats}
                    </h3>
                    <div className="flex flex-col gap-2">
                      {detail.stats.map((stat) => {
                        const pct = Math.min(100, (stat.value / 180) * 100);
                        return (
                          <div
                            key={stat.key}
                            className="grid grid-cols-[84px_40px_1fr] items-center gap-3"
                          >
                            <span className="text-xs text-zinc-400 truncate">
                              {t.stats[stat.key] ?? stat.label}
                            </span>
                            <span className="font-[var(--font-mono)] text-xs text-zinc-100 tabular-nums text-right">
                              {stat.value}
                            </span>
                            <div className="h-1.5 rounded-full bg-[#1a1a23] overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{
                                  width: `${pct}%`,
                                  background:
                                    "linear-gradient(90deg, #00e5ff, #3b82f6, #a855f7, #ec4899)",
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Type Effectiveness */}
              {defense && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#1e1e26]">
                  <div>
                    <h3 className="text-xs font-medium text-zinc-400 mb-2.5">
                      {t.weaknesses}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                      {defense.weaknesses.length > 0 ? (
                        defense.weaknesses.map(({ type, multiplier }) => (
                          <span
                            key={type}
                            className="inline-flex items-center gap-1.5"
                          >
                            <TypeIcon type={type} className="w-4 h-4 shrink-0" />
                            <span style={{ color: TYPE_META_MAP[type].color }}>
                              {t.types[type]}
                            </span>
                            <span className="font-[var(--font-mono)] text-[11px] text-zinc-500 tabular-nums">
                              {multiplier}×
                            </span>
                          </span>
                        ))
                      ) : (
                        <span className="text-zinc-500 text-xs">{t.none}</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-medium text-zinc-400 mb-2.5">
                      {t.resistances}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                      {defense.immunities.map((type) => (
                        <span
                          key={type}
                          className="inline-flex items-center gap-1.5"
                        >
                          <TypeIcon type={type} className="w-4 h-4 shrink-0" />
                          <span style={{ color: TYPE_META_MAP[type].color }}>
                            {t.types[type]}
                          </span>
                          <span className="font-[var(--font-mono)] text-[11px] text-zinc-500 tabular-nums">
                            0×
                          </span>
                        </span>
                      ))}
                      {defense.resistances.map(({ type, multiplier }) => (
                        <span
                          key={type}
                          className="inline-flex items-center gap-1.5"
                        >
                          <TypeIcon type={type} className="w-4 h-4 shrink-0" />
                          <span style={{ color: TYPE_META_MAP[type].color }}>
                            {t.types[type]}
                          </span>
                          <span className="font-[var(--font-mono)] text-[11px] text-zinc-500 tabular-nums">
                            {multiplier}×
                          </span>
                        </span>
                      ))}
                      {defense.immunities.length === 0 &&
                        defense.resistances.length === 0 && (
                          <span className="text-zinc-500 text-xs">{t.none}</span>
                        )}
                    </div>
                  </div>
                </div>
              )}

              {/* Evolution Chain with arrows, item icons, and Mega Evolutions */}
              {detail.evolutions.length > 1 && (
                <div className="pt-6 border-t border-[#1e1e26]">
                  <h3 className="text-xs font-medium text-zinc-400 mb-4">
                    {t.evolutionChain}
                  </h3>
                  <EvolutionChain
                    stages={detail.evolutions}
                    activeId={detail.id}
                    lang={lang}
                    levelPrefix={t.levelPrefix}
                    friendshipLabel={t.friendship}
                    tradeLabel={t.trade}
                    onSelect={handleSelectEvolutionStage}
                    onHover={onHover}
                  />
                </div>
              )}

              {/* Learned Moves (Level Up & TM / HM) */}
              {((detail.levelUpMoves && detail.levelUpMoves.length > 0) ||
                (detail.machineMoves && detail.machineMoves.length > 0)) && (
                <PokemonMovesSection
                  key={`moves-${detail.id}`}
                  levelUpMoves={detail.levelUpMoves ?? []}
                  machineMoves={detail.machineMoves ?? []}
                  lang={lang}
                  levelPrefix={t.levelPrefix}
                  isChampions={isChampions}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
