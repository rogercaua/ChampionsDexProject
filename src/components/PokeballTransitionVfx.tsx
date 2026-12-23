import { fxUrl } from "../data/showdownMoveFx";
import type { BattleSide } from "../utils/battleEngine";

export interface PokeballTransitionEvent {
  id: number;
  side: BattleSide | "both";
  mode: "throw" | "recall";
}

interface PokeballTransitionVfxProps {
  event: PokeballTransitionEvent | null;
}

const PAD_POS = {
  ai: { x: 77, y: 29 },
  player: { x: 23, y: 71 },
} as const;

function SingleBallEffect({ side, mode }: { side: BattleSide; mode: "throw" | "recall" }) {
  const pad = PAD_POS[side];
  const isPlayer = side === "player";

  if (mode === "recall") {
    // Floating Pokéball above & slightly toward the trainer side shoots a bright red beam cone down to the Pokémon
    const ballX = isPlayer ? pad.x - 12 : pad.x + 12;
    const ballY = pad.y - 16;

    return (
      <div className="absolute inset-0">
        {/* Red recall energy beam cone pulling Pokémon up into the Pokéball */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pb-recall-beam"
          style={{
            filter: "drop-shadow(0 0 14px rgba(244,63,94,0.95)) drop-shadow(0 0 28px rgba(251,113,133,0.75))",
          }}
        >
          <defs>
            <linearGradient id={`recall-grad-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.96)" />
              <stop offset="30%" stopColor="rgba(251,113,133,0.88)" />
              <stop offset="100%" stopColor="rgba(225,29,72,0.52)" />
            </linearGradient>
          </defs>
          <polygon
            points={`${ballX},${ballY} ${pad.x - 8},${pad.y + 4} ${pad.x + 8},${pad.y + 4}`}
            fill={`url(#recall-grad-${side})`}
          />
          <line
            x1={ballX}
            y1={ballY}
            x2={pad.x}
            y2={pad.y}
            stroke="rgba(255,255,255,0.92)"
            strokeWidth="1.2"
          />
        </svg>

        {/* Bright red absorption flash right at the Pokémon */}
        <div
          className="absolute w-28 h-28 rounded-full pb-recall-core"
          style={{
            left: `${pad.x}%`,
            top: `${pad.y}%`,
            background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(251,113,133,0.85) 40%, rgba(225,29,72,0) 74%)",
          }}
        />

        {/* Hovering Pokéball pulling the beam back in */}
        <img
          src={fxUrl("pokeball")}
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute w-8 h-8 object-contain pb-recall-ball"
          style={{
            left: `${ballX}%`,
            top: `${ballY}%`,
            filter: "drop-shadow(0 0 12px rgba(244,63,94,0.95))",
          }}
        />
      </div>
    );
  }

  return (
    <div className="absolute inset-0">
      {/* Spinning Pokéball thrown along a parabolic arc */}
      <img
        src={fxUrl("pokeball")}
        alt=""
        referrerPolicy="no-referrer"
        draggable={false}
        className={`absolute w-9 h-9 object-contain ${isPlayer ? "pb-throw-player" : "pb-throw-ai"}`}
        style={{
          left: `${pad.x}%`,
          top: `${pad.y}%`,
          filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.75)) drop-shadow(0 0 8px rgba(255,255,255,0.5))",
        }}
      />

      {/* Pop-open white/energy burst right as the Pokémon emerges */}
      <div
        className="absolute w-36 h-36 rounded-full pb-burst-flash"
        style={{
          left: `${pad.x}%`,
          top: `${pad.y}%`,
          background:
            "radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(254,240,138,0.85) 32%, rgba(244,63,94,0.35) 62%, transparent 78%)",
        }}
      />
      <div
        className="absolute w-28 h-28 rounded-full border-[3px] border-white pb-burst-ring"
        style={{
          left: `${pad.x}%`,
          top: `${pad.y}%`,
          boxShadow: "0 0 24px rgba(255,255,255,0.9)",
        }}
      />
      <img
        src={fxUrl("shine")}
        alt=""
        referrerPolicy="no-referrer"
        draggable={false}
        className="absolute w-24 h-24 object-contain pb-burst-shine"
        style={{
          left: `${pad.x}%`,
          top: `${pad.y}%`,
        }}
      />
    </div>
  );
}

export function PokeballTransitionVfx({ event }: PokeballTransitionVfxProps) {
  if (!event) return null;

  const sides: BattleSide[] = event.side === "both" ? ["player", "ai"] : [event.side];

  return (
    <div key={event.id} aria-hidden="true" className="pointer-events-none absolute inset-0 z-25 overflow-hidden">
      {sides.map((s) => (
        <SingleBallEffect key={`${event.id}-${s}-${event.mode}`} side={s} mode={event.mode} />
      ))}
    </div>
  );
}
