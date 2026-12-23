import { useEffect, useRef, useState, type CSSProperties } from "react";
import { TYPE_META_MAP } from "../data/pokemonConstants";
import {
  fxUrl,
  getMoveFxRecipe,
  PRELOAD_FX_FILES,
  type FxLayer,
} from "../data/showdownMoveFx";
import type { BattleMoveVfxEvent } from "../utils/battleEngine";
import { TypeIcon } from "./TypeIcon";

const ANCHOR_PCT = {
  ai: { x: 0.77, y: 0.28 },
  player: { x: 0.23, y: 0.70 },
  center: { x: 0.50, y: 0.48 },
} as const;

let fxPreloaded = false;
function preloadShowdownFxOnce(): void {
  if (fxPreloaded || typeof window === "undefined") return;
  fxPreloaded = true;
  for (const name of PRELOAD_FX_FILES) {
    const img = new Image();
    img.referrerPolicy = "no-referrer";
    img.src = fxUrl(name);
  }
}

interface BattleMoveVfxProps {
  event: BattleMoveVfxEvent | null;
}

export function BattleMoveVfx({ event }: BattleMoveVfxProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 800, h: 400 });

  useEffect(() => {
    preloadShowdownFxOnce();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setSize({ w: r.width, h: r.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const recipe = event
    ? getMoveFxRecipe(event.moveId, event.type, event.category, event.weather)
    : null;

  const getAnchorPx = (anchor: "attacker" | "target" | "center", ev: BattleMoveVfxEvent) => {
    const pct =
      anchor === "center"
        ? ANCHOR_PCT.center
        : anchor === "attacker"
        ? ANCHOR_PCT[ev.side]
        : ANCHOR_PCT[ev.targetSide];
    return { x: pct.x * size.w, y: pct.y * size.h };
  };

  const renderLayer = (layer: FxLayer, idx: number, ev: BattleMoveVfxEvent) => {
    const isProjectile = layer.motion === "travel" || layer.motion === "arc";
    const isSiphon = layer.motion === "siphon";
    const isWave = layer.motion === "wave";

    const defaultAnchor: "attacker" | "target" | "center" = isProjectile
      ? "attacker"
      : isSiphon
      ? "target"
      : isWave
      ? "center"
      : "target";

    const anchorKey = layer.anchor ?? defaultAnchor;
    const origin = getAnchorPx(anchorKey, ev);
    const dest = isProjectile
      ? getAnchorPx("target", ev)
      : isSiphon
      ? getAnchorPx("attacker", ev)
      : origin;

    const tx = Math.round(dest.x - origin.x);
    const ty = Math.round(dest.y - origin.y);
    const toRight = ev.targetSide === "ai";

    const motionClass = `fx-${layer.motion}`;

    const style: CSSProperties = {
      left: origin.x,
      top: origin.y,
      width: layer.size,
      height: layer.size,
      objectFit: "contain",
      filter: layer.filter,
      opacity: layer.opacity,
      "--tx": `${tx}px`,
      "--ty": `${ty}px`,
      "--tx-start": `${toRight ? -size.w * 0.42 : size.w * 0.42}px`,
      "--tx-end": `${toRight ? size.w * 0.42 : -size.w * 0.42}px`,
      "--dx": `${layer.dx ?? 0}px`,
      "--dy": `${layer.dy ?? 0}px`,
      "--vx": `${layer.vx ?? 0}px`,
      "--vy": `${layer.vy ?? 0}px`,
      "--rot": `${layer.rotate ?? 0}deg`,
      "--ang": `${layer.angle ?? 0}deg`,
      "--op": `${layer.opacity ?? 0.92}`,
      "--dur": `${layer.duration ?? 440}ms`,
      "--del": `${layer.delay ?? 0}ms`,
      imageRendering: "auto",
    } as CSSProperties;

    return (
      <img
        key={`${ev.id}-${idx}-${layer.fx}`}
        src={fxUrl(layer.fx)}
        alt=""
        referrerPolicy="no-referrer"
        draggable={false}
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
        className={`absolute pointer-events-none select-none will-change-transform ${motionClass}`}
        style={style}
      />
    );
  };

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      {event && recipe && (
        <div key={event.id} className="absolute inset-0">
          {/* Authentic battlefield dim (Draco Meteor, Shadow Ball, Thunder, Nasty Plot, Moonlight, Wish) */}
          {recipe.dim && (
            <div
              className="absolute inset-0 vfx-dim"
              style={{ background: `rgba(2, 2, 10, ${recipe.dim})` }}
            />
          )}

          {/* Impact screen flash */}
          {(recipe.flash || event.superEffective || event.critical) && (
            <div
              className="absolute inset-0 vfx-flash"
              style={{
                background: event.critical
                  ? "radial-gradient(circle at 50% 50%, rgba(254,249,195,0.68), transparent 72%)"
                  : recipe.flash ??
                    `radial-gradient(circle at ${ANCHOR_PCT[event.targetSide].x * 100}% ${
                      ANCHOR_PCT[event.targetSide].y * 100
                    }%, ${TYPE_META_MAP[event.type].color}66, transparent 62%)`,
              }}
            />
          )}

          {/* Floating move announcement banner */}
          <div
            className="vfx-banner absolute top-3.5 left-1/2 z-30 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#090910]/92 border backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.8)]"
            style={{ borderColor: `${TYPE_META_MAP[event.type].color}99` }}
          >
            <TypeIcon type={event.type} className="w-3.5 h-3.5 shrink-0" />
            <span className="text-[11px] font-medium text-zinc-400">
              {event.attackerName}
            </span>
            <span className="text-zinc-600 text-[10px]">→</span>
            <span
              className="text-xs font-bold"
              style={{ color: TYPE_META_MAP[event.type].color }}
            >
              {event.moveName}
            </span>
          </div>

          {/* Authentic Pokémon Showdown FX sprite layers */}
          {recipe.layers.map((layer, idx) => renderLayer(layer, idx, event))}
        </div>
      )}
    </div>
  );
}
