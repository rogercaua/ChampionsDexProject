import { useState } from "react";
import {
  ArrowRight,
  Heart,
  Moon,
  RefreshCw,
  Sparkles,
  Sun,
  Swords,
} from "lucide-react";
import type { Language } from "../i18n/translations";
import { formatDexNumber, getItemSpriteUrl } from "../services/pokeapi";
import type { EvolutionStage } from "../types/pokemon";
import { MegaEmblemIcon } from "./MegaEmblemIcon";

interface EvolutionChainProps {
  stages: EvolutionStage[];
  activeId: number;
  lang: Language;
  levelPrefix: string;
  friendshipLabel: string;
  tradeLabel: string;
  onSelect: (stage: EvolutionStage) => void;
  onHover?: () => void;
}

const LABELS = {
  pt: {
    affection: "Afeto",
    day: "Dia",
    night: "Noite",
    dusk: "Entardecer",
    rain: "Chuva",
    upsideDown: "Inverter",
    move: "Golpe",
    mega: "Mega Evolução",
    special: "Especial",
  },
  en: {
    affection: "Affection",
    day: "Day",
    night: "Night",
    dusk: "Dusk",
    rain: "Rain",
    upsideDown: "Upside down",
    move: "Move",
    mega: "Mega Evolution",
    special: "Special",
  },
  es: {
    affection: "Afecto",
    day: "Día",
    night: "Noche",
    dusk: "Atardecer",
    rain: "Lluvia",
    upsideDown: "Invertir",
    move: "Movimiento",
    mega: "Megaevolución",
    special: "Especial",
  },
  ja: {
    affection: "なかよし",
    day: "昼",
    night: "夜",
    dusk: "夕方",
    rain: "雨",
    upsideDown: "逆さ",
    move: "技",
    mega: "メガシンカ",
    special: "特殊",
  },
} as const;

function EvolutionItemIcon({
  slug,
  alt,
  isMega,
}: {
  slug?: string;
  alt: string;
  isMega?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!slug || failed) {
    if (isMega) {
      return <MegaEmblemIcon className="w-6 h-6 shrink-0" />;
    }
    return null;
  }

  return (
    <img
      src={getItemSpriteUrl(slug)}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-7 h-7 object-contain shrink-0 [image-rendering:pixelated] drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]"
    />
  );
}

function formatHint(hint: string | undefined, lang: Language): string | null {
  if (!hint) return null;
  const l = LABELS[lang];
  return hint
    .split(" · ")
    .map((part) => {
      if (part === "day") return l.day;
      if (part === "night") return l.night;
      if (part === "dusk") return l.dusk;
      if (part === "rain") return l.rain;
      if (part === "upside-down") return l.upsideDown;
      if (part === "move") return l.move;
      return part;
    })
    .join(" · ");
}

function EvolutionArrow({
  stage,
  lang,
  levelPrefix,
  friendshipLabel,
  tradeLabel,
}: {
  stage: EvolutionStage;
  lang: Language;
  levelPrefix: string;
  friendshipLabel: string;
  tradeLabel: string;
}) {
  const l = LABELS[lang];
  const isMega = Boolean(stage.isMega || stage.triggerType === "mega");
  const hintText = formatHint(stage.triggerHint, lang);

  let primaryLabel = "";
  let icon: React.ReactNode = null;

  if (isMega) {
    primaryLabel = stage.triggerValue ? String(stage.triggerValue) : l.mega;
    icon = stage.triggerItemSlug ? (
      <EvolutionItemIcon
        key={stage.triggerItemSlug}
        slug={stage.triggerItemSlug}
        alt={primaryLabel}
        isMega
      />
    ) : stage.triggerHint === "move" ? (
      <MegaEmblemIcon className="w-6 h-6 shrink-0" />
    ) : (
      <MegaEmblemIcon className="w-6 h-6 shrink-0" />
    );
  } else if (stage.triggerType === "item") {
    primaryLabel = stage.triggerValue ? String(stage.triggerValue) : "";
    icon = (
      <EvolutionItemIcon
        key={stage.triggerItemSlug}
        slug={stage.triggerItemSlug}
        alt={primaryLabel}
      />
    );
  } else if (stage.triggerType === "trade") {
    primaryLabel = stage.triggerValue
      ? `${tradeLabel} + ${stage.triggerValue}`
      : tradeLabel;
    icon = stage.triggerItemSlug ? (
      <EvolutionItemIcon
        key={stage.triggerItemSlug}
        slug={stage.triggerItemSlug}
        alt={String(stage.triggerValue ?? tradeLabel)}
      />
    ) : (
      <RefreshCw className="w-4 h-4 text-sky-400 shrink-0" />
    );
  } else if (stage.triggerType === "level" && stage.triggerValue !== undefined) {
    primaryLabel = `${levelPrefix} ${stage.triggerValue}`;
  } else if (stage.triggerType === "happiness") {
    primaryLabel = friendshipLabel;
    icon = <Heart className="w-4 h-4 text-pink-400 shrink-0" fill="currentColor" />;
  } else if (stage.triggerType === "affection") {
    primaryLabel = l.affection;
    icon = <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />;
  } else if (stage.triggerType === "move") {
    primaryLabel = stage.triggerValue ? `${stage.triggerValue}` : l.move;
    icon = <Swords className="w-3.5 h-3.5 text-zinc-300 shrink-0" />;
  } else if (stage.triggerValue) {
    primaryLabel = String(stage.triggerValue);
    if (stage.triggerItemSlug) {
      icon = (
        <EvolutionItemIcon
          key={stage.triggerItemSlug}
          slug={stage.triggerItemSlug}
          alt={primaryLabel}
        />
      );
    }
  } else {
    primaryLabel = l.special;
  }

  return (
    <div
      className="flex flex-col items-center justify-center gap-1 min-w-[78px] max-w-[124px] px-1 shrink-0 select-none"
      title={hintText ? `${primaryLabel} (${hintText})` : primaryLabel}
    >
      {/* Condition icon + label above arrow */}
      <div className="flex flex-col items-center justify-center gap-0.5 text-center">
        {icon && (
          <div className="flex items-center justify-center min-h-[26px]">
            {icon}
          </div>
        )}
        <span
          className={`font-[var(--font-mono)] text-[10px] sm:text-[11px] font-medium leading-tight text-center ${
            isMega
              ? "bg-gradient-to-r from-cyan-300 via-fuchsia-300 to-amber-200 bg-clip-text text-transparent font-semibold"
              : "text-zinc-200"
          }`}
        >
          {primaryLabel}
        </span>
        {hintText && !isMega && (
          <span className="inline-flex items-center gap-0.5 text-[10px] text-zinc-400 leading-none">
            {stage.triggerHint === "day" && <Sun className="w-2.5 h-2.5 text-amber-300" />}
            {stage.triggerHint === "night" && <Moon className="w-2.5 h-2.5 text-indigo-300" />}
            {hintText}
          </span>
        )}
        {isMega && stage.triggerHint === "move" && (
          <span className="text-[10px] text-zinc-400 leading-none">
            {l.move}
          </span>
        )}
      </div>

      {/* Directional arrow */}
      {isMega ? (
        <div className="flex items-center w-full max-w-[82px]">
          <div className="h-[3px] flex-1 rounded-full mega-arrow-shimmer shadow-[0_0_8px_rgba(236,72,153,0.55)]" />
          <ArrowRight className="w-4 h-4 -ml-1 text-fuchsia-300 shrink-0 drop-shadow-[0_0_6px_rgba(236,72,153,0.85)]" />
        </div>
      ) : (
        <div className="flex items-center w-full max-w-[74px]">
          <div className="h-[1.5px] flex-1 bg-gradient-to-r from-zinc-600 to-zinc-300 rounded-full" />
          <ArrowRight className="w-4 h-4 -ml-1 text-zinc-300 shrink-0" />
        </div>
      )}
    </div>
  );
}

function StageCard({
  stage,
  active,
  onSelect,
  onHover,
}: {
  stage: EvolutionStage;
  active: boolean;
  onSelect: (stage: EvolutionStage) => void;
  onHover?: () => void;
}) {
  const isMega = Boolean(stage.isMega);

  return (
    <button
      type="button"
      onMouseEnter={onHover}
      onClick={() => {
        if (!active) onSelect(stage);
      }}
      className="group flex flex-col items-center gap-2 text-center cursor-pointer focus-visible:outline-none w-[112px] sm:w-[126px] shrink-0"
    >
      <div
        className={`prism-tile w-full relative ${isMega ? "mega-stage-tile" : ""}`}
        data-selected={active ? "true" : "false"}
      >
        <div
          className={`prism-glow ${isMega && !active ? "mega-tile-aura !opacity-45" : ""}`}
          aria-hidden="true"
        />
        <div className="prism-ring">
          <div className="prism-surface aspect-square flex items-center justify-center p-3 sm:p-3.5 relative">
            {isMega && (
              <div
                className="absolute top-1.5 right-1.5 z-10 pointer-events-none"
                title="Mega Evolution"
              >
                <MegaEmblemIcon className="w-5 h-5 drop-shadow-[0_0_8px_rgba(0,229,255,0.65)]" />
              </div>
            )}
            <img
              src={stage.artwork}
              alt={stage.displayName}
              loading="lazy"
              referrerPolicy="no-referrer"
              className={`w-full h-full object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:scale-105 ${
                isMega ? "scale-[1.03]" : ""
              }`}
            />
            <div className="prism-sheen" aria-hidden="true" />
          </div>
        </div>
      </div>
      <div className="w-full px-0.5">
        <div
          className={`text-xs sm:text-sm font-medium leading-snug truncate ${
            isMega
              ? "bg-gradient-to-r from-cyan-200 via-white to-fuchsia-200 bg-clip-text text-transparent font-semibold"
              : "text-zinc-100"
          }`}
          title={stage.displayName}
        >
          {stage.displayName}
        </div>
        <div className="font-[var(--font-mono)] text-[10px] sm:text-[11px] text-zinc-500 tabular-nums">
          {isMega ? "MEGA" : formatDexNumber(stage.id)}
        </div>
      </div>
    </button>
  );
}

/** Recursive horizontal tree renderer with arrows and branching support */
function EvolutionNodeBranch({
  stage,
  childrenMap,
  activeId,
  lang,
  levelPrefix,
  friendshipLabel,
  tradeLabel,
  onSelect,
  onHover,
}: {
  stage: EvolutionStage;
  childrenMap: Map<number, EvolutionStage[]>;
  activeId: number;
  lang: Language;
  levelPrefix: string;
  friendshipLabel: string;
  tradeLabel: string;
  onSelect: (stage: EvolutionStage) => void;
  onHover?: () => void;
}) {
  const children = childrenMap.get(stage.id) ?? [];

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      <StageCard
        stage={stage}
        active={stage.id === activeId}
        onSelect={onSelect}
        onHover={onHover}
      />

      {children.length > 0 && (
        <div className="flex flex-col justify-center gap-4">
          {children.map((child) => (
            <div key={child.id} className="flex items-center gap-1 sm:gap-2">
              <EvolutionArrow
                stage={child}
                lang={lang}
                levelPrefix={levelPrefix}
                friendshipLabel={friendshipLabel}
                tradeLabel={tradeLabel}
              />
              <EvolutionNodeBranch
                stage={child}
                childrenMap={childrenMap}
                activeId={activeId}
                lang={lang}
                levelPrefix={levelPrefix}
                friendshipLabel={friendshipLabel}
                tradeLabel={tradeLabel}
                onSelect={onSelect}
                onHover={onHover}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function EvolutionChain({
  stages,
  activeId,
  lang,
  levelPrefix,
  friendshipLabel,
  tradeLabel,
  onSelect,
  onHover,
}: EvolutionChainProps) {
  const childrenMap = new Map<number, EvolutionStage[]>();
  const idSet = new Set(stages.map((s) => s.id));
  const roots: EvolutionStage[] = [];

  for (const stage of stages) {
    if (stage.fromId !== undefined && idSet.has(stage.fromId)) {
      const existing = childrenMap.get(stage.fromId) ?? [];
      existing.push(stage);
      childrenMap.set(stage.fromId, existing);
    } else {
      roots.push(stage);
    }
  }

  return (
    <div className="overflow-x-auto pb-2 -mx-1 px-1">
      <div className="inline-flex flex-col gap-5 min-w-max py-2">
        {roots.map((root) => (
          <EvolutionNodeBranch
            key={root.id}
            stage={root}
            childrenMap={childrenMap}
            activeId={activeId}
            lang={lang}
            levelPrefix={levelPrefix}
            friendshipLabel={friendshipLabel}
            tradeLabel={tradeLabel}
            onSelect={onSelect}
            onHover={onHover}
          />
        ))}
      </div>
    </div>
  );
}
