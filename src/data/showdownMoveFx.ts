import type { PokemonTypeKey } from "../types/pokemon";
import type { BattleWeather } from "../utils/battleEngine";

export const SHOWDOWN_FX_BASE = "https://play.pokemonshowdown.com/fx/";

export function fxUrl(file: string): string {
  return `${SHOWDOWN_FX_BASE}${file}.png`;
}

export type FxMotion =
  | "travel"
  | "arc"
  | "rain"
  | "slam"
  | "slash"
  | "jaw-top"
  | "jaw-bottom"
  | "orbit"
  | "rise"
  | "wave"
  | "siphon"
  | "bolt"
  | "burst"
  | "spin"
  | "pop"
  | "dome"
  | "rise-from-ground"
  | "fling-away";

export interface FxLayer {
  /** Filename inside https://play.pokemonshowdown.com/fx/ (without .png) */
  fx: string;
  motion: FxMotion;
  /** Size in px */
  size: number;
  /** Delay in ms from move start */
  delay?: number;
  /** Duration in ms */
  duration?: number;
  /** Offset in px relative to anchor */
  dx?: number;
  dy?: number;
  /** Vector delta in px (for burst / rain / fling) */
  vx?: number;
  vy?: number;
  /** Base rotation in deg */
  rotate?: number;
  /** CSS filter (e.g., hue-rotate / brightness / sepia / saturate for recoloring official sprites) */
  filter?: string;
  /** Opacity (0-1) */
  opacity?: number;
  /** Orbit angle in deg (for Swords Dance / Dragon Dance) */
  angle?: number;
  /** Anchor override (default inferred from motion) */
  anchor?: "attacker" | "target" | "center";
  /** Flip horizontally when player attacks AI or vice versa */
  flipX?: boolean;
}

export interface MoveFxRecipe {
  /** Screen flash color overlay (CSS background) */
  flash?: string;
  /** Screen shake intensity */
  shake?: "none" | "light" | "heavy" | "quake";
  /** Total playback duration in ms */
  durationMs: number;
  /** Optional dark battlefield dim (e.g. Shadow Ball / Draco Meteor / Nasty Plot) */
  dim?: number;
  /** Layers of authentic Showdown FX sprites */
  layers: FxLayer[];
}

export const PRELOAD_FX_FILES = [
  "fireball",
  "bluefireball",
  "flareball",
  "electroball",
  "lightning",
  "iceball",
  "icicle",
  "icicle-pink",
  "waterwisp",
  "shell",
  "leaf1",
  "leaf2",
  "energyball",
  "petal",
  "shadowball",
  "blackwisp",
  "purplewisp",
  "mistball",
  "moon",
  "angry",
  "poisonwisp",
  "poisoncaltrop",
  "mudwisp",
  "rock1",
  "rock2",
  "rock3",
  "rocks",
  "caltrop",
  "fist",
  "fist1",
  "foot",
  "impact",
  "hitmarker",
  "leftslash",
  "rightslash",
  "leftclaw",
  "rightclaw",
  "leftchop",
  "rightchop",
  "topbite",
  "bottombite",
  "sword",
  "feather",
  "heart",
  "shine",
  "sound",
  "wisp",
  "gear",
  "greenmetal1",
  "greenmetal2",
  "item",
  "switchleft",
  "switchright",
  "weather-strongwind",
];

/**
 * Helper to create a multi-projectile stream (Flamethrower, Ice Beam, Hydro Steam, etc.)
 */
function streamLayers(
  fx: string,
  count: number,
  size: number,
  stepMs: number,
  filter?: string,
  arc = false
): FxLayer[] {
  return Array.from({ length: count }, (_, i) => ({
    fx,
    motion: arc ? "arc" : "travel",
    size: size + (i % 2) * 8,
    delay: i * stepMs,
    duration: 420,
    dy: (i % 2 === 0 ? -1 : 1) * 6,
    filter,
  }));
}

/**
 * Helper to burst particles radially around the target.
 */
function burstLayers(
  fxList: string[],
  vectors: [number, number][],
  size: number,
  delayBase: number,
  filter?: string,
  anchor: "target" | "attacker" = "target"
): FxLayer[] {
  return vectors.map(([vx, vy], i) => ({
    fx: fxList[i % fxList.length],
    motion: "burst",
    size,
    delay: delayBase + i * 28,
    duration: 460,
    vx,
    vy,
    rotate: i * 45,
    filter,
    anchor,
  }));
}

/**
 * Iconic Pokémon Showdown / Gen 3–5 / Fan-game move animations
 * built directly with authentic https://play.pokemonshowdown.com/fx/*.png sprites.
 */
export const SHOWDOWN_MOVE_FX: Record<string, MoveFxRecipe> = {
  /* ==================== STATUS / SETUP ==================== */
  "swords-dance": {
    durationMs: 880,
    shake: "none",
    dim: 0.25,
    flash: "rgba(255,255,255,0.22)",
    layers: [
      ...[0, 90, 180, 270].map((angle, i) => ({
        fx: "sword",
        motion: "orbit" as const,
        size: 56,
        delay: i * 60,
        duration: 760,
        angle,
        anchor: "attacker" as const,
      })),
      { fx: "shine", motion: "pop", size: 78, delay: 320, duration: 480, anchor: "attacker" },
      { fx: "shine", motion: "pop", size: 42, delay: 420, duration: 420, dx: 26, dy: -22, anchor: "attacker" },
    ],
  },
  "dragon-dance": {
    durationMs: 880,
    shake: "light",
    dim: 0.28,
    flash: "rgba(251,146,60,0.22)",
    layers: [
      ...[0, 120, 240].map((angle, i) => ({
        fx: "flareball",
        motion: "orbit" as const,
        size: 46,
        delay: i * 45,
        duration: 740,
        angle,
        anchor: "attacker" as const,
      })),
      ...[0, 180].map((angle, i) => ({
        fx: "purplewisp",
        motion: "orbit" as const,
        size: 40,
        delay: 80 + i * 50,
        duration: 700,
        angle,
        anchor: "attacker" as const,
      })),
      { fx: "shine", motion: "rise", size: 54, delay: 260, duration: 540, anchor: "attacker" },
    ],
  },
  "calm-mind": {
    durationMs: 860,
    shake: "none",
    dim: 0.22,
    flash: "rgba(192,132,252,0.22)",
    layers: [
      { fx: "mistball", motion: "rise", size: 76, delay: 0, duration: 680, opacity: 0.78, anchor: "attacker" },
      { fx: "shine", motion: "pop", size: 68, delay: 140, duration: 580, anchor: "attacker" },
      { fx: "purplewisp", motion: "orbit", size: 38, delay: 60, duration: 720, angle: 40, anchor: "attacker" },
      { fx: "purplewisp", motion: "orbit", size: 38, delay: 60, duration: 720, angle: 220, anchor: "attacker" },
    ],
  },
  "nasty-plot": {
    durationMs: 880,
    shake: "none",
    dim: 0.34,
    flash: "rgba(139,92,246,0.18)",
    layers: [
      { fx: "angry", motion: "pop", size: 52, delay: 40, duration: 580, dx: 24, dy: -46, anchor: "attacker" },
      { fx: "blackwisp", motion: "rise", size: 50, delay: 80, duration: 560, dx: -26, dy: -10, anchor: "attacker" },
      { fx: "blackwisp", motion: "rise", size: 46, delay: 160, duration: 560, dx: 24, dy: -8, anchor: "attacker" },
      { fx: "purplewisp", motion: "pop", size: 62, delay: 280, duration: 500, anchor: "attacker" },
      { fx: "angry", motion: "pop", size: 46, delay: 340, duration: 480, dx: -28, dy: -42, anchor: "attacker" },
    ],
  },
  "iron-defense": {
    durationMs: 860,
    shake: "light",
    dim: 0.2,
    flash: "rgba(226,232,240,0.22)",
    layers: [
      { fx: "greenmetal1", motion: "orbit", size: 52, delay: 0, duration: 720, angle: 0, filter: "grayscale(1) brightness(1.45)", anchor: "attacker" },
      { fx: "greenmetal2", motion: "orbit", size: 52, delay: 60, duration: 720, angle: 120, filter: "grayscale(1) brightness(1.45)", anchor: "attacker" },
      { fx: "greenmetal1", motion: "orbit", size: 52, delay: 120, duration: 720, angle: 240, filter: "grayscale(1) brightness(1.45)", anchor: "attacker" },
      { fx: "shine", motion: "pop", size: 78, delay: 260, duration: 520, anchor: "attacker" },
    ],
  },
  protect: {
    durationMs: 840,
    shake: "none",
    flash: "rgba(103,232,249,0.24)",
    layers: [
      { fx: "mistball", motion: "dome", size: 162, delay: 0, duration: 760, filter: "hue-rotate(150deg) saturate(1.8)", anchor: "attacker", opacity: 0.52 },
      { fx: "shine", motion: "pop", size: 68, delay: 120, duration: 560, dx: -26, dy: -28, anchor: "attacker" },
      { fx: "shine", motion: "pop", size: 48, delay: 260, duration: 460, dx: 28, dy: 20, anchor: "attacker" },
    ],
  },
  recover: {
    durationMs: 860,
    shake: "none",
    flash: "rgba(110,231,183,0.22)",
    layers: [
      { fx: "wisp", motion: "rise", size: 44, delay: 0, duration: 600, dx: -28, filter: "hue-rotate(95deg) saturate(2.4)", anchor: "attacker" },
      { fx: "wisp", motion: "rise", size: 48, delay: 90, duration: 600, dx: 28, filter: "hue-rotate(95deg) saturate(2.4)", anchor: "attacker" },
      { fx: "shine", motion: "rise", size: 64, delay: 160, duration: 620, dx: 0, anchor: "attacker" },
      { fx: "heart", motion: "rise", size: 36, delay: 240, duration: 560, dx: -16, dy: -16, filter: "hue-rotate(90deg) brightness(1.2)", anchor: "attacker" },
      { fx: "shine", motion: "pop", size: 52, delay: 340, duration: 440, dx: 20, dy: -22, anchor: "attacker" },
    ],
  },
  roost: {
    durationMs: 860,
    shake: "none",
    flash: "rgba(255,255,255,0.2)",
    layers: [
      ...burstLayers(
        ["feather", "feather", "shine"],
        [[-48, -32], [48, -30], [-34, 24], [36, 26], [0, -52]],
        34,
        40,
        undefined,
        "attacker"
      ),
      { fx: "shine", motion: "rise", size: 64, delay: 140, duration: 600, anchor: "attacker" },
    ],
  },
  moonlight: {
    durationMs: 920,
    shake: "none",
    dim: 0.42,
    flash: "rgba(254,240,138,0.22)",
    layers: [
      { fx: "moon", motion: "pop", size: 112, delay: 0, duration: 840, dy: -56, anchor: "center" },
      { fx: "shine", motion: "rise", size: 56, delay: 160, duration: 620, dx: -24, anchor: "attacker" },
      { fx: "shine", motion: "rise", size: 66, delay: 260, duration: 620, dx: 20, anchor: "attacker" },
      { fx: "heart", motion: "rise", size: 36, delay: 320, duration: 540, anchor: "attacker" },
    ],
  },
  wish: {
    durationMs: 920,
    shake: "none",
    dim: 0.36,
    flash: "rgba(254,249,195,0.28)",
    layers: [
      { fx: "shine", motion: "rain", size: 78, delay: 0, duration: 600, vx: -70, vy: 70, anchor: "attacker" },
      { fx: "shine", motion: "pop", size: 88, delay: 320, duration: 540, anchor: "attacker" },
      { fx: "shine", motion: "rise", size: 42, delay: 360, duration: 500, dx: -28, anchor: "attacker" },
      { fx: "shine", motion: "rise", size: 42, delay: 420, duration: 500, dx: 28, anchor: "attacker" },
    ],
  },
  toxic: {
    durationMs: 880,
    shake: "light",
    dim: 0.28,
    flash: "rgba(168,85,247,0.26)",
    layers: [
      ...streamLayers("poisonwisp", 3, 46, 80, undefined, true),
      { fx: "poisoncaltrop", motion: "burst", size: 36, delay: 300, duration: 480, vx: -42, vy: 28 },
      { fx: "poisoncaltrop", motion: "burst", size: 36, delay: 340, duration: 480, vx: 42, vy: 28 },
      { fx: "purplewisp", motion: "rise", size: 60, delay: 280, duration: 540 },
    ],
  },
  "thunder-wave": {
    durationMs: 860,
    shake: "light",
    flash: "rgba(254,240,138,0.28)",
    layers: [
      { fx: "electroball", motion: "travel", size: 48, delay: 0, duration: 300 },
      { fx: "lightning", motion: "bolt", size: 120, delay: 240, duration: 480, dx: -16, dy: -26 },
      { fx: "lightning", motion: "bolt", size: 100, delay: 360, duration: 440, dx: 22, dy: -20 },
      { fx: "electroball", motion: "slam", size: 64, delay: 300, duration: 460 },
    ],
  },
  taunt: {
    durationMs: 820,
    shake: "light",
    flash: "rgba(244,63,94,0.18)",
    layers: [
      { fx: "angry", motion: "pop", size: 60, delay: 40, duration: 640, dx: -26, dy: -38 },
      { fx: "angry", motion: "pop", size: 70, delay: 160, duration: 620, dx: 26, dy: -46 },
      { fx: "angry", motion: "pop", size: 50, delay: 320, duration: 480, dx: 0, dy: -16 },
    ],
  },

  /* ==================== BITING / FANGS (OFFICIAL GEN 3-9 JAWS) ==================== */
  crunch: {
    durationMs: 860,
    shake: "heavy",
    dim: 0.25,
    flash: "rgba(255,255,255,0.25)",
    layers: [
      { fx: "topbite", motion: "jaw-top", size: 126, delay: 0, duration: 580, dy: -14 },
      { fx: "bottombite", motion: "jaw-bottom", size: 126, delay: 0, duration: 580, dy: 14 },
      { fx: "impact", motion: "slam", size: 96, delay: 220, duration: 440 },
      { fx: "hitmarker", motion: "pop", size: 52, delay: 240, duration: 360 },
    ],
  },
  "psychic-fangs": {
    durationMs: 860,
    shake: "heavy",
    flash: "rgba(236,72,153,0.3)",
    layers: [
      { fx: "topbite", motion: "jaw-top", size: 126, delay: 0, duration: 580, dy: -14, filter: "sepia(1) hue-rotate(280deg) saturate(3.2) brightness(1.1)" },
      { fx: "bottombite", motion: "jaw-bottom", size: 126, delay: 0, duration: 580, dy: 14, filter: "sepia(1) hue-rotate(280deg) saturate(3.2) brightness(1.1)" },
      { fx: "icicle-pink", motion: "burst", size: 42, delay: 220, duration: 420, vx: -46, vy: -30 },
      { fx: "icicle-pink", motion: "burst", size: 42, delay: 240, duration: 420, vx: 46, vy: -30 },
      { fx: "impact", motion: "slam", size: 88, delay: 220, duration: 420, filter: "hue-rotate(285deg) saturate(2)" },
    ],
  },
  "ice-fang": {
    durationMs: 860,
    shake: "heavy",
    flash: "rgba(103,232,249,0.28)",
    layers: [
      { fx: "topbite", motion: "jaw-top", size: 118, delay: 0, duration: 560, dy: -12, filter: "sepia(1) hue-rotate(165deg) saturate(3) brightness(1.2)" },
      { fx: "bottombite", motion: "jaw-bottom", size: 118, delay: 0, duration: 560, dy: 12, filter: "sepia(1) hue-rotate(165deg) saturate(3) brightness(1.2)" },
      ...burstLayers(["icicle"], [[-50, -34], [50, -34], [-40, 32], [44, 30]], 38, 220),
    ],
  },

  /* ==================== FIGHTING / FIST FLURRIES ==================== */
  "close-combat": {
    durationMs: 920,
    shake: "heavy",
    dim: 0.28,
    flash: "rgba(251,146,60,0.28)",
    layers: [
      { fx: "fist", motion: "slam", size: 64, delay: 0, duration: 280, dx: -32, dy: -22, rotate: -18 },
      { fx: "foot", motion: "slam", size: 60, delay: 110, duration: 280, dx: 30, dy: 18, rotate: 14 },
      { fx: "fist1", motion: "slam", size: 66, delay: 220, duration: 280, dx: 26, dy: -26, rotate: 24 },
      { fx: "fist", motion: "slam", size: 64, delay: 330, duration: 280, dx: -24, dy: 24, rotate: -22 },
      { fx: "impact", motion: "slam", size: 118, delay: 420, duration: 420 },
      { fx: "hitmarker", motion: "pop", size: 58, delay: 440, duration: 360 },
    ],
  },
  "body-press": {
    durationMs: 840,
    shake: "heavy",
    flash: "rgba(251,146,60,0.28)",
    layers: [
      { fx: "impact", motion: "slam", size: 136, delay: 120, duration: 500 },
      { fx: "fist1", motion: "slam", size: 78, delay: 160, duration: 420 },
      ...burstLayers(["rock1", "rock2", "wisp"], [[-54, 20], [54, 20], [-42, -32], [44, -28]], 30, 200),
    ],
  },
  "high-jump-kick": {
    durationMs: 880,
    shake: "heavy",
    flash: "rgba(254,202,202,0.3)",
    layers: [
      { fx: "foot", motion: "rain", size: 84, delay: 0, duration: 380, vx: -20, vy: 50, rotate: -24 },
      { fx: "impact", motion: "slam", size: 124, delay: 260, duration: 460 },
      { fx: "hitmarker", motion: "pop", size: 62, delay: 280, duration: 380 },
    ],
  },
  "sucker-punch": {
    durationMs: 800,
    shake: "heavy",
    dim: 0.35,
    flash: "rgba(255,255,255,0.22)",
    layers: [
      { fx: "blackwisp", motion: "travel", size: 52, delay: 0, duration: 240 },
      { fx: "fist", motion: "slam", size: 86, delay: 160, duration: 380, filter: "brightness(0.7) contrast(1.4)" },
      { fx: "impact", motion: "slam", size: 112, delay: 190, duration: 420 },
    ],
  },
  payback: {
    durationMs: 860,
    shake: "heavy",
    dim: 0.3,
    flash: "rgba(168,85,247,0.22)",
    layers: [
      { fx: "fist1", motion: "slam", size: 82, delay: 100, duration: 440, filter: "sepia(1) hue-rotate(245deg) saturate(2.5)" },
      { fx: "blackwisp", motion: "slam", size: 96, delay: 140, duration: 500 },
      { fx: "impact", motion: "slam", size: 108, delay: 200, duration: 420 },
    ],
  },
  "ice-punch": {
    durationMs: 860,
    shake: "heavy",
    flash: "rgba(56,189,248,0.3)",
    layers: [
      { fx: "fist", motion: "slam", size: 84, delay: 80, duration: 420, filter: "sepia(1) hue-rotate(165deg) saturate(3.2) brightness(1.15)" },
      ...burstLayers(["icicle", "iceball"], [[-54, -36], [54, -32], [-46, 36], [48, 32], [0, -56]], 38, 180),
      { fx: "impact", motion: "slam", size: 96, delay: 140, duration: 420 },
    ],
  },

  /* ==================== SLASHES / CLAWS / SWORDS / KNOCK OFF ==================== */
  "kowtow-cleave": {
    durationMs: 880,
    shake: "heavy",
    dim: 0.36,
    flash: "rgba(148,163,184,0.22)",
    layers: [
      { fx: "leftslash", motion: "slash", size: 132, delay: 40, duration: 420, filter: "brightness(0.45) contrast(1.8)" },
      { fx: "rightslash", motion: "slash", size: 132, delay: 160, duration: 420, filter: "brightness(0.6) hue-rotate(245deg) saturate(2)" },
      { fx: "blackwisp", motion: "burst", size: 46, delay: 180, duration: 480, vx: -50, vy: 28 },
      { fx: "blackwisp", motion: "burst", size: 46, delay: 200, duration: 480, vx: 50, vy: -26 },
      { fx: "hitmarker", motion: "pop", size: 60, delay: 260, duration: 380 },
    ],
  },
  "ceaseless-edge": {
    durationMs: 900,
    shake: "heavy",
    dim: 0.32,
    flash: "rgba(56,189,248,0.2)",
    layers: [
      { fx: "leftclaw", motion: "slash", size: 118, delay: 0, duration: 380, filter: "brightness(0.6) contrast(1.5)" },
      { fx: "rightclaw", motion: "slash", size: 118, delay: 120, duration: 380, filter: "brightness(0.6) contrast(1.5)" },
      ...burstLayers(["caltrop"], [[-58, 34], [-22, 46], [24, 44], [58, 30]], 32, 260),
      { fx: "impact", motion: "slam", size: 96, delay: 220, duration: 400 },
    ],
  },
  "sacred-sword": {
    durationMs: 880,
    shake: "heavy",
    flash: "rgba(255,255,255,0.34)",
    layers: [
      { fx: "sword", motion: "slash", size: 136, delay: 40, duration: 460, rotate: -38 },
      { fx: "leftslash", motion: "slash", size: 140, delay: 160, duration: 420, filter: "brightness(1.4)" },
      { fx: "shine", motion: "pop", size: 88, delay: 220, duration: 480 },
    ],
  },
  "razor-shell": {
    durationMs: 860,
    shake: "heavy",
    flash: "rgba(56,189,248,0.28)",
    layers: [
      { fx: "shell", motion: "travel", size: 58, delay: 0, duration: 320 },
      { fx: "rightslash", motion: "slash", size: 124, delay: 200, duration: 420, filter: "sepia(1) hue-rotate(175deg) saturate(3)" },
      ...burstLayers(["waterwisp"], [[-46, -24], [46, -24], [-34, 28], [36, 28]], 38, 240),
    ],
  },
  "knock-off": {
    durationMs: 900,
    shake: "heavy",
    flash: "rgba(251,191,36,0.2)",
    layers: [
      { fx: "leftchop", motion: "slash", size: 112, delay: 0, duration: 360 },
      { fx: "rightchop", motion: "slash", size: 112, delay: 140, duration: 360 },
      { fx: "impact", motion: "slam", size: 92, delay: 180, duration: 380 },
      /* Iconic Showdown detail: knocks an item spinning off the target! */
      { fx: "item", motion: "fling-away", size: 42, delay: 220, duration: 600, vx: 82, vy: -52 },
    ],
  },
  acrobatics: {
    durationMs: 860,
    shake: "light",
    flash: "rgba(186,230,253,0.22)",
    layers: [
      { fx: "leftslash", motion: "slash", size: 112, delay: 0, duration: 340, filter: "hue-rotate(165deg)" },
      { fx: "rightslash", motion: "slash", size: 112, delay: 150, duration: 340, filter: "hue-rotate(165deg)" },
      ...burstLayers(["feather"], [[-46, -26], [46, -26], [0, -48]], 30, 180),
      { fx: "impact", motion: "slam", size: 92, delay: 240, duration: 380 },
    ],
  },
  "play-rough": {
    durationMs: 920,
    shake: "heavy",
    flash: "rgba(244,114,182,0.26)",
    layers: [
      { fx: "wisp", motion: "slam", size: 84, delay: 0, duration: 360, dx: -22, dy: 10 },
      { fx: "heart", motion: "burst", size: 36, delay: 80, duration: 480, vx: -52, vy: -34 },
      { fx: "fist", motion: "slam", size: 64, delay: 140, duration: 300, dx: 24, dy: -16 },
      { fx: "shine", motion: "burst", size: 40, delay: 220, duration: 460, vx: 52, vy: -32 },
      { fx: "impact", motion: "slam", size: 104, delay: 280, duration: 420 },
      { fx: "heart", motion: "burst", size: 34, delay: 320, duration: 460, vx: 42, vy: 28 },
    ],
  },
  "u-turn": {
    durationMs: 880,
    shake: "light",
    flash: "rgba(163,230,53,0.22)",
    layers: [
      { fx: "switchright", motion: "travel", size: 66, delay: 0, duration: 320, filter: "hue-rotate(60deg) saturate(1.8)" },
      { fx: "impact", motion: "slam", size: 98, delay: 240, duration: 400 },
      { fx: "switchleft", motion: "siphon", size: 62, delay: 340, duration: 400, filter: "hue-rotate(60deg) saturate(1.8)" },
    ],
  },
  "flip-turn": {
    durationMs: 880,
    shake: "light",
    flash: "rgba(56,189,248,0.26)",
    layers: [
      { fx: "waterwisp", motion: "travel", size: 62, delay: 0, duration: 320 },
      { fx: "impact", motion: "slam", size: 98, delay: 220, duration: 400 },
      { fx: "switchleft", motion: "siphon", size: 60, delay: 320, duration: 400, filter: "hue-rotate(155deg) saturate(2)" },
      ...burstLayers(["waterwisp"], [[-42, -26], [42, -22]], 34, 240),
    ],
  },
  "dragon-darts": {
    durationMs: 900,
    shake: "heavy",
    flash: "rgba(129,140,248,0.26)",
    layers: [
      { fx: "flareball", motion: "travel", size: 46, delay: 0, duration: 300, filter: "hue-rotate(200deg) saturate(2.4)" },
      { fx: "impact", motion: "slam", size: 86, delay: 220, duration: 320, dx: -16, dy: -8 },
      { fx: "flareball", motion: "travel", size: 46, delay: 280, duration: 300, dy: 14, filter: "hue-rotate(200deg) saturate(2.4)" },
      { fx: "impact", motion: "slam", size: 96, delay: 500, duration: 360, dx: 18, dy: 10 },
    ],
  },

  /* ==================== FIRE MOVES ==================== */
  flamethrower: {
    durationMs: 900,
    shake: "light",
    flash: "rgba(249,115,22,0.26)",
    layers: [
      ...streamLayers("fireball", 5, 48, 70),
      { fx: "flareball", motion: "slam", size: 102, delay: 360, duration: 440 },
    ],
  },
  "pyro-ball": {
    durationMs: 920,
    shake: "heavy",
    flash: "rgba(239,68,68,0.34)",
    layers: [
      { fx: "flareball", motion: "arc", size: 78, delay: 0, duration: 460 },
      { fx: "fireball", motion: "arc", size: 52, delay: 80, duration: 420 },
      { fx: "impact", motion: "slam", size: 128, delay: 340, duration: 460, filter: "sepia(1) hue-rotate(-30deg) saturate(3)" },
      ...burstLayers(["fireball"], [[-58, -36], [58, -34], [-48, 36], [48, 34]], 40, 360),
    ],
  },
  "mystical-fire": {
    durationMs: 880,
    shake: "light",
    dim: 0.25,
    flash: "rgba(192,132,252,0.26)",
    layers: [
      ...streamLayers("bluefireball", 3, 48, 80, "hue-rotate(70deg) saturate(1.8)", true),
      { fx: "purplewisp", motion: "orbit", size: 46, delay: 220, duration: 580, angle: 0 },
      { fx: "purplewisp", motion: "orbit", size: 46, delay: 220, duration: 580, angle: 180 },
    ],
  },
  "heat-wave": {
    durationMs: 900,
    shake: "light",
    flash: "rgba(251,146,60,0.32)",
    layers: [
      { fx: "fireball", motion: "wave", size: 96, delay: 0, duration: 720, dy: -16 },
      { fx: "flareball", motion: "wave", size: 108, delay: 110, duration: 700, dy: 12, opacity: 0.85 },
      { fx: "fireball", motion: "wave", size: 84, delay: 220, duration: 640, dy: 30, opacity: 0.78 },
    ],
  },
  "lava-plume": {
    durationMs: 900,
    shake: "heavy",
    flash: "rgba(239,68,68,0.32)",
    layers: [
      { fx: "flareball", motion: "rise-from-ground", size: 96, delay: 0, duration: 540, dx: -34 },
      { fx: "fireball", motion: "rise-from-ground", size: 106, delay: 90, duration: 560, dx: 0 },
      { fx: "flareball", motion: "rise-from-ground", size: 96, delay: 180, duration: 540, dx: 34 },
      ...burstLayers(["fireball", "rock1"], [[-52, -46], [52, -44], [0, -66]], 36, 260),
    ],
  },

  /* ==================== ELECTRIC MOVES ==================== */
  thunderbolt: {
    durationMs: 880,
    shake: "heavy",
    dim: 0.34,
    flash: "rgba(254,240,138,0.36)",
    layers: [
      { fx: "lightning", motion: "bolt", size: 168, delay: 0, duration: 620, dy: -46 },
      { fx: "electroball", motion: "slam", size: 96, delay: 120, duration: 480 },
      ...burstLayers(["electroball"], [[-50, -34], [50, -34], [-42, 28], [42, 28]], 34, 180),
    ],
  },
  thunder: {
    durationMs: 940,
    shake: "quake",
    dim: 0.48,
    flash: "rgba(254,249,195,0.44)",
    layers: [
      { fx: "lightning", motion: "bolt", size: 196, delay: 0, duration: 640, dx: -24, dy: -54 },
      { fx: "lightning", motion: "bolt", size: 210, delay: 160, duration: 640, dx: 0, dy: -60 },
      { fx: "lightning", motion: "bolt", size: 184, delay: 310, duration: 540, dx: 24, dy: -48 },
      { fx: "impact", motion: "slam", size: 128, delay: 200, duration: 500, filter: "sepia(1) saturate(3) brightness(1.3)" },
    ],
  },
  thunderclap: {
    durationMs: 840,
    shake: "heavy",
    dim: 0.3,
    flash: "rgba(254,240,138,0.4)",
    layers: [
      { fx: "electroball", motion: "travel", size: 70, delay: 0, duration: 220 },
      { fx: "lightning", motion: "bolt", size: 164, delay: 140, duration: 520, dy: -44 },
      { fx: "impact", motion: "slam", size: 108, delay: 170, duration: 420, filter: "sepia(1) saturate(3)" },
    ],
  },

  /* ==================== ICE MOVES ==================== */
  "ice-beam": {
    durationMs: 900,
    shake: "light",
    flash: "rgba(103,232,249,0.28)",
    layers: [
      ...streamLayers("iceball", 5, 42, 62),
      ...burstLayers(["icicle"], [[-50, -34], [50, -34], [-40, 32], [44, 30], [0, -56]], 44, 320),
    ],
  },
  "freeze-dry": {
    durationMs: 880,
    shake: "light",
    flash: "rgba(165,243,252,0.34)",
    layers: [
      ...burstLayers(["icicle", "iceball"], [[-54, -42], [54, -40], [-48, 34], [48, 34], [0, -64], [0, 50]], 42, 80),
      { fx: "shine", motion: "pop", size: 84, delay: 220, duration: 480 },
    ],
  },
  "ice-spinner": {
    durationMs: 880,
    shake: "heavy",
    flash: "rgba(103,232,249,0.26)",
    layers: [
      { fx: "icicle", motion: "orbit", size: 48, delay: 0, duration: 640, angle: 0 },
      { fx: "icicle", motion: "orbit", size: 48, delay: 50, duration: 640, angle: 120 },
      { fx: "icicle", motion: "orbit", size: 48, delay: 100, duration: 640, angle: 240 },
      { fx: "impact", motion: "slam", size: 100, delay: 240, duration: 440, filter: "hue-rotate(165deg) saturate(2)" },
    ],
  },

  /* ==================== GROUND / ROCK MOVES ==================== */
  earthquake: {
    durationMs: 940,
    shake: "quake",
    flash: "rgba(180,83,9,0.28)",
    layers: [
      { fx: "mudwisp", motion: "wave", size: 112, delay: 0, duration: 760, dy: 28, opacity: 0.9 },
      { fx: "rocks", motion: "rise-from-ground", size: 132, delay: 80, duration: 600, dy: 24 },
      ...burstLayers(["rock1", "rock2", "rock3"], [[-64, -42], [62, -38], [-44, -62], [46, -58], [0, -70], [-20, -24]], 36, 140),
    ],
  },
  "earth-power": {
    durationMs: 900,
    shake: "heavy",
    flash: "rgba(217,119,6,0.3)",
    layers: [
      { fx: "rocks", motion: "rise-from-ground", size: 110, delay: 0, duration: 540, dy: 26 },
      { fx: "flareball", motion: "rise-from-ground", size: 100, delay: 100, duration: 560, filter: "hue-rotate(-10deg) brightness(1.1)" },
      { fx: "mudwisp", motion: "rise-from-ground", size: 88, delay: 160, duration: 520, dx: -30 },
      { fx: "mudwisp", motion: "rise-from-ground", size: 88, delay: 200, duration: 520, dx: 30 },
    ],
  },
  "stone-edge": {
    durationMs: 900,
    shake: "heavy",
    flash: "rgba(253,230,138,0.22)",
    layers: [
      { fx: "rock1", motion: "rise-from-ground", size: 58, delay: 0, duration: 480, dx: -44, dy: 14 },
      { fx: "rock2", motion: "rise-from-ground", size: 68, delay: 90, duration: 480, dx: -14, dy: 6 },
      { fx: "rock3", motion: "rise-from-ground", size: 78, delay: 170, duration: 500, dx: 20, dy: 0 },
      { fx: "rock1", motion: "rise-from-ground", size: 56, delay: 240, duration: 460, dx: 48, dy: 10 },
      { fx: "impact", motion: "slam", size: 112, delay: 260, duration: 440 },
    ],
  },

  /* ==================== WATER MOVES ==================== */
  surf: {
    durationMs: 940,
    shake: "heavy",
    flash: "rgba(56,189,248,0.3)",
    layers: [
      { fx: "waterwisp", motion: "wave", size: 120, delay: 0, duration: 760, dy: -10, opacity: 0.92 },
      { fx: "waterwisp", motion: "wave", size: 132, delay: 100, duration: 740, dy: 18, opacity: 0.9 },
      { fx: "waterwisp", motion: "wave", size: 110, delay: 220, duration: 660, dy: 34, opacity: 0.8 },
    ],
  },
  scald: {
    durationMs: 880,
    shake: "light",
    flash: "rgba(56,189,248,0.28)",
    layers: [
      ...streamLayers("waterwisp", 4, 52, 68),
      { fx: "wisp", motion: "rise", size: 68, delay: 260, duration: 520, dx: -18, opacity: 0.78 },
      { fx: "wisp", motion: "rise", size: 64, delay: 320, duration: 500, dx: 18, opacity: 0.72 },
    ],
  },
  "hydro-steam": {
    durationMs: 900,
    shake: "heavy",
    flash: "rgba(56,189,248,0.32)",
    layers: [
      ...streamLayers("waterwisp", 3, 56, 70),
      ...streamLayers("fireball", 2, 40, 120, "opacity(0.75)", false),
      { fx: "wisp", motion: "rise", size: 84, delay: 300, duration: 520, opacity: 0.8 },
    ],
  },
  liquidation: {
    durationMs: 880,
    shake: "heavy",
    flash: "rgba(14,165,233,0.3)",
    layers: [
      { fx: "waterwisp", motion: "slam", size: 118, delay: 80, duration: 480 },
      { fx: "impact", motion: "slam", size: 108, delay: 140, duration: 420, filter: "hue-rotate(165deg) saturate(2.4)" },
      ...burstLayers(["waterwisp"], [[-52, -32], [52, -28], [-44, 30], [46, 30]], 38, 180),
    ],
  },
  "aqua-jet": {
    durationMs: 780,
    shake: "light",
    flash: "rgba(56,189,248,0.28)",
    layers: [
      { fx: "waterwisp", motion: "travel", size: 70, delay: 0, duration: 240 },
      { fx: "waterwisp", motion: "travel", size: 54, delay: 60, duration: 240 },
      { fx: "impact", motion: "slam", size: 96, delay: 190, duration: 380, filter: "hue-rotate(165deg) saturate(2)" },
    ],
  },
  "ivy-cudgel": {
    durationMs: 880,
    shake: "heavy",
    flash: "rgba(56,189,248,0.28)",
    layers: [
      { fx: "waterwisp", motion: "slam", size: 98, delay: 80, duration: 460 },
      { fx: "leftslash", motion: "slash", size: 120, delay: 120, duration: 380, filter: "sepia(1) hue-rotate(155deg) saturate(3)" },
      ...burstLayers(["leaf1", "waterwisp"], [[-50, -34], [50, -32], [-40, 28], [40, 28]], 36, 200),
    ],
  },

  /* ==================== DRAGON MOVES ==================== */
  "draco-meteor": {
    durationMs: 960,
    shake: "quake",
    dim: 0.48,
    flash: "rgba(251,146,60,0.34)",
    layers: [
      { fx: "flareball", motion: "rain", size: 72, delay: 0, duration: 420, vx: -58, vy: 112, dx: 48, dy: -96 },
      { fx: "flareball", motion: "rain", size: 80, delay: 140, duration: 420, vx: -42, vy: 116, dx: 20, dy: -102 },
      { fx: "flareball", motion: "rain", size: 70, delay: 260, duration: 420, vx: -62, vy: 112, dx: 64, dy: -94 },
      { fx: "impact", motion: "slam", size: 116, delay: 290, duration: 400, dx: -16 },
      { fx: "impact", motion: "slam", size: 132, delay: 420, duration: 440, dx: 12 },
      { fx: "purplewisp", motion: "burst", size: 48, delay: 420, duration: 460, vx: -56, vy: -30 },
      { fx: "purplewisp", motion: "burst", size: 48, delay: 420, duration: 460, vx: 56, vy: -26 },
    ],
  },
  "dragon-pulse": {
    durationMs: 880,
    shake: "heavy",
    flash: "rgba(139,92,246,0.3)",
    layers: [
      ...streamLayers("purplewisp", 3, 58, 70, undefined, false),
      { fx: "shadowball", motion: "travel", size: 68, delay: 90, duration: 420, filter: "hue-rotate(-30deg) saturate(2)" },
      { fx: "impact", motion: "slam", size: 112, delay: 320, duration: 440, filter: "hue-rotate(250deg) saturate(2)" },
    ],
  },

  /* ==================== GHOST / DARK / POISON / STEEL ==================== */
  "shadow-ball": {
    durationMs: 900,
    shake: "heavy",
    dim: 0.36,
    flash: "rgba(139,92,246,0.28)",
    layers: [
      { fx: "shadowball", motion: "travel", size: 72, delay: 0, duration: 460 },
      { fx: "blackwisp", motion: "travel", size: 46, delay: 90, duration: 420 },
      { fx: "purplewisp", motion: "travel", size: 42, delay: 160, duration: 420 },
      { fx: "shadowball", motion: "slam", size: 96, delay: 380, duration: 380 },
      ...burstLayers(["blackwisp", "purplewisp"], [[-50, -32], [50, -32], [-44, 32], [44, 32]], 38, 400),
    ],
  },
  "sludge-bomb": {
    durationMs: 880,
    shake: "light",
    flash: "rgba(168,85,247,0.28)",
    layers: [
      { fx: "poisonwisp", motion: "arc", size: 64, delay: 0, duration: 420 },
      { fx: "poisonwisp", motion: "arc", size: 52, delay: 100, duration: 400 },
      ...burstLayers(["poisonwisp", "purplewisp"], [[-54, -28], [54, -26], [-42, 34], [44, 32], [0, -48]], 40, 320),
    ],
  },
  "make-it-rain": {
    durationMs: 940,
    shake: "heavy",
    flash: "rgba(250,204,21,0.34)",
    layers: [
      { fx: "shine", motion: "rain", size: 52, delay: 0, duration: 500, vx: -14, vy: 92, dx: -36, dy: -64, filter: "sepia(1) saturate(4) hue-rotate(8deg)" },
      { fx: "caltrop", motion: "rain", size: 38, delay: 70, duration: 480, vx: 10, vy: 88, dx: -12, dy: -70, filter: "sepia(1) saturate(5) brightness(1.35)" },
      { fx: "shine", motion: "rain", size: 58, delay: 140, duration: 500, vx: -6, vy: 96, dx: 20, dy: -68, filter: "sepia(1) saturate(4) hue-rotate(8deg)" },
      { fx: "caltrop", motion: "rain", size: 40, delay: 200, duration: 480, vx: -12, vy: 88, dx: 38, dy: -60, filter: "sepia(1) saturate(5) brightness(1.35)" },
      { fx: "greenmetal1", motion: "slam", size: 78, delay: 280, duration: 440, filter: "sepia(1) saturate(4) brightness(1.3)" },
      { fx: "shine", motion: "pop", size: 96, delay: 340, duration: 480, filter: "sepia(1) saturate(4)" },
    ],
  },
  "iron-head": {
    durationMs: 840,
    shake: "heavy",
    flash: "rgba(226,232,240,0.3)",
    layers: [
      { fx: "greenmetal1", motion: "travel", size: 68, delay: 0, duration: 300, filter: "grayscale(1) brightness(1.4)" },
      { fx: "impact", motion: "slam", size: 118, delay: 220, duration: 440 },
      { fx: "shine", motion: "pop", size: 76, delay: 250, duration: 420 },
    ],
  },
  "rapid-spin": {
    durationMs: 840,
    shake: "light",
    flash: "rgba(255,255,255,0.22)",
    layers: [
      { fx: "gear", motion: "spin", size: 84, delay: 0, duration: 440, anchor: "attacker" },
      { fx: "gear", motion: "travel", size: 68, delay: 140, duration: 340 },
      { fx: "impact", motion: "slam", size: 94, delay: 380, duration: 380 },
    ],
  },
  ruination: {
    durationMs: 920,
    shake: "quake",
    dim: 0.45,
    flash: "rgba(139,92,246,0.32)",
    layers: [
      { fx: "blackwisp", motion: "slam", size: 120, delay: 60, duration: 540 },
      { fx: "rocks", motion: "rise-from-ground", size: 122, delay: 140, duration: 560, filter: "brightness(0.55) hue-rotate(250deg)" },
      { fx: "purplewisp", motion: "burst", size: 52, delay: 260, duration: 460, vx: -56, vy: -32 },
      { fx: "purplewisp", motion: "burst", size: 52, delay: 260, duration: 460, vx: 56, vy: -32 },
    ],
  },

  /* ==================== FAIRY / PSYCHIC ==================== */
  moonblast: {
    durationMs: 940,
    shake: "heavy",
    dim: 0.36,
    flash: "rgba(244,114,182,0.3)",
    layers: [
      { fx: "moon", motion: "pop", size: 108, delay: 0, duration: 760, dx: -16, dy: -56, anchor: "attacker" },
      { fx: "mistball", motion: "travel", size: 64, delay: 180, duration: 400, filter: "sepia(1) hue-rotate(285deg) saturate(2.8)" },
      { fx: "mistball", motion: "slam", size: 98, delay: 460, duration: 400, filter: "sepia(1) hue-rotate(285deg) saturate(2.8)" },
      ...burstLayers(["shine", "petal"], [[-50, -34], [50, -30], [-42, 32], [44, 28]], 36, 460),
    ],
  },
  "draining-kiss": {
    durationMs: 900,
    shake: "light",
    flash: "rgba(244,114,182,0.28)",
    layers: [
      { fx: "heart", motion: "slam", size: 64, delay: 40, duration: 420 },
      { fx: "heart", motion: "siphon", size: 38, delay: 260, duration: 480 },
      { fx: "petal", motion: "siphon", size: 34, delay: 340, duration: 460 },
      { fx: "shine", motion: "pop", size: 56, delay: 620, duration: 280, anchor: "attacker" },
    ],
  },
  "psychic-noise": {
    durationMs: 880,
    shake: "light",
    flash: "rgba(232,121,249,0.26)",
    layers: [
      { fx: "sound", motion: "travel", size: 70, delay: 0, duration: 380, filter: "sepia(1) hue-rotate(270deg) saturate(3)" },
      { fx: "sound", motion: "travel", size: 84, delay: 120, duration: 380, filter: "sepia(1) hue-rotate(270deg) saturate(3)" },
      { fx: "purplewisp", motion: "slam", size: 92, delay: 300, duration: 440 },
    ],
  },
  psyshock: {
    durationMs: 880,
    shake: "heavy",
    flash: "rgba(236,72,153,0.3)",
    layers: [
      { fx: "icicle-pink", motion: "rain", size: 56, delay: 0, duration: 420, vx: -16, vy: 76, dx: -24, dy: -56 },
      { fx: "icicle-pink", motion: "rain", size: 62, delay: 110, duration: 420, vx: -8, vy: 80, dx: 4, dy: -62 },
      { fx: "icicle-pink", motion: "rain", size: 54, delay: 220, duration: 420, vx: 12, vy: 76, dx: 28, dy: -52 },
      { fx: "impact", motion: "slam", size: 102, delay: 280, duration: 420, filter: "hue-rotate(285deg) saturate(2)" },
    ],
  },

  /* ==================== GRASS MOVES ==================== */
  "grassy-glide": {
    durationMs: 840,
    shake: "light",
    flash: "rgba(52,211,153,0.28)",
    layers: [
      { fx: "leaf1", motion: "travel", size: 46, delay: 0, duration: 320 },
      { fx: "leaf2", motion: "travel", size: 44, delay: 70, duration: 320 },
      { fx: "petal", motion: "travel", size: 42, delay: 130, duration: 320, filter: "hue-rotate(85deg) saturate(1.8)" },
      { fx: "impact", motion: "slam", size: 98, delay: 240, duration: 400, filter: "hue-rotate(90deg) saturate(2)" },
    ],
  },
  "wood-hammer": {
    durationMs: 900,
    shake: "quake",
    flash: "rgba(34,197,94,0.26)",
    layers: [
      { fx: "impact", motion: "slam", size: 134, delay: 100, duration: 500, filter: "sepia(1) hue-rotate(40deg) saturate(2)" },
      ...burstLayers(["leaf1", "leaf2"], [[-58, -36], [58, -34], [-48, 36], [48, 34], [0, -60]], 38, 160),
    ],
  },
  "horn-leech": {
    durationMs: 900,
    shake: "heavy",
    flash: "rgba(52,211,153,0.26)",
    layers: [
      { fx: "leftslash", motion: "slash", size: 112, delay: 0, duration: 360, filter: "sepia(1) hue-rotate(75deg) saturate(2.5)" },
      { fx: "energyball", motion: "siphon", size: 38, delay: 240, duration: 460 },
      { fx: "energyball", motion: "siphon", size: 32, delay: 340, duration: 460 },
      { fx: "shine", motion: "pop", size: 58, delay: 620, duration: 280, filter: "hue-rotate(90deg)", anchor: "attacker" },
    ],
  },

  /* ==================== FLYING / WIND ==================== */
  hurricane: {
    durationMs: 920,
    shake: "heavy",
    dim: 0.28,
    flash: "rgba(186,230,253,0.26)",
    layers: [
      { fx: "weather-strongwind", motion: "spin", size: 138, delay: 0, duration: 760, opacity: 0.9 },
      ...burstLayers(["feather", "wisp"], [[-58, -38], [58, -36], [-44, 34], [48, 32]], 36, 140),
    ],
  },
  "bleakwind-storm": {
    durationMs: 920,
    shake: "heavy",
    dim: 0.28,
    flash: "rgba(125,211,252,0.28)",
    layers: [
      { fx: "weather-strongwind", motion: "spin", size: 138, delay: 0, duration: 760, filter: "hue-rotate(15deg) brightness(1.15)", opacity: 0.92 },
      ...burstLayers(["feather", "wisp"], [[-56, -34], [56, -34], [-44, 34], [44, 34]], 36, 120),
    ],
  },
  "brave-bird": {
    durationMs: 920,
    shake: "quake",
    flash: "rgba(56,189,248,0.34)",
    layers: [
      { fx: "bluefireball", motion: "travel", size: 78, delay: 0, duration: 360 },
      { fx: "feather", motion: "travel", size: 42, delay: 70, duration: 340 },
      { fx: "impact", motion: "slam", size: 128, delay: 260, duration: 480, filter: "hue-rotate(175deg) saturate(2)" },
      ...burstLayers(["feather", "bluefireball"], [[-60, -34], [60, -30], [-48, 34], [48, 34]], 36, 280),
    ],
  },
};

export function getMoveFxRecipe(
  moveId: string,
  moveType: PokemonTypeKey,
  category: "physical" | "special" | "status",
  weather: BattleWeather = "none"
): MoveFxRecipe {
  if (moveId === "weather-ball") {
    const ballFx =
      weather === "sun"
        ? "fireball"
        : weather === "rain"
        ? "waterwisp"
        : weather === "sand"
        ? "rock1"
        : "mistball";
    const flash =
      weather === "sun"
        ? "rgba(249,115,22,0.3)"
        : weather === "rain"
        ? "rgba(56,189,248,0.3)"
        : weather === "sand"
        ? "rgba(217,119,6,0.28)"
        : "rgba(255,255,255,0.24)";
    return {
      durationMs: 840,
      shake: "light",
      flash,
      layers: [
        { fx: ballFx, motion: "travel", size: 68, delay: 0, duration: 400 },
        { fx: "impact", motion: "slam", size: 100, delay: 320, duration: 400 },
      ],
    };
  }

  const exact = SHOWDOWN_MOVE_FX[moveId];
  if (exact) return exact;

  // Authentic Showdown sprite fallback by type/category for any other move
  if (category === "status") {
    return {
      durationMs: 820,
      shake: "none",
      layers: [
        { fx: "shine", motion: "rise", size: 64, delay: 0, duration: 600, anchor: "attacker" },
        { fx: "wisp", motion: "pop", size: 58, delay: 180, duration: 500, anchor: "attacker" },
      ],
    };
  }

  const typeSpriteMap: Partial<Record<PokemonTypeKey, string>> = {
    fire: "fireball",
    water: "waterwisp",
    electric: "electroball",
    grass: "energyball",
    ice: "iceball",
    fighting: "fist",
    poison: "poisonwisp",
    ground: "mudwisp",
    flying: "feather",
    psychic: "mistball",
    bug: "leaf1",
    rock: "rock1",
    ghost: "shadowball",
    dragon: "flareball",
    dark: "blackwisp",
    steel: "greenmetal1",
    fairy: "heart",
  };
  const fx = typeSpriteMap[moveType] ?? "impact";

  return {
    durationMs: 820,
    shake: category === "physical" ? "heavy" : "light",
    layers:
      category === "special"
        ? [
            { fx, motion: "travel", size: 64, delay: 0, duration: 400 },
            { fx: "impact", motion: "slam", size: 96, delay: 320, duration: 400 },
          ]
        : [
            { fx: "leftslash", motion: "slash", size: 112, delay: 0, duration: 360 },
            { fx, motion: "slam", size: 84, delay: 140, duration: 420 },
          ],
  };
}
