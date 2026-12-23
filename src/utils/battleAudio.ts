import type { PokemonTypeKey } from "../types/pokemon";

export type BattleMusicTrack = "fast-fight" | "rival" | "route" | "champion";

const STORAGE_MUSIC = "cdex_battle_music";
const STORAGE_SFX = "cdex_battle_sfx";
const STORAGE_TRACK = "cdex_battle_track_v2";
const FAST_FIGHT_AUDIO_URL = "/assets/audio/fast-fight.mp3";

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface TrackDef {
  bpm: number;
  bass: number[]; // MIDI per 8th note (32 steps = 4 bars)
  lead: number[]; // MIDI (0 = rest) per 16th note (32 steps = 2 bars)
  arp: number[]; // MIDI chord tones per 16th
}

type SynthTrackKey = Exclude<BattleMusicTrack, "fast-fight">;

/**
 * 100% original, copyright-free procedural RPG battle themes
 * synthesized live via Web Audio API (no external copyrighted recordings).
 * "fast-fight" uses the CC0 track bundled at /assets/audio/fast-fight.mp3.
 */
const MUSIC_TRACKS: Record<SynthTrackKey, TrackDef> = {
  rival: {
    bpm: 150,
    bass: [
      45, 45, 57, 45, 45, 45, 52, 48,
      41, 41, 53, 41, 43, 43, 55, 47,
      45, 45, 57, 45, 45, 45, 55, 52,
      40, 40, 52, 40, 43, 47, 50, 52,
    ],
    lead: [
      69, 0, 72, 76, 74, 0, 72, 69,
      67, 0, 69, 72, 74, 72, 69, 0,
      76, 0, 79, 81, 79, 0, 76, 74,
      72, 74, 76, 0, 71, 69, 67, 0,
    ],
    arp: [
      57, 60, 64, 69, 57, 60, 64, 69,
      53, 57, 60, 65, 55, 59, 62, 67,
      57, 60, 64, 69, 55, 59, 62, 67,
      52, 56, 59, 64, 55, 59, 62, 64,
    ],
  },
  route: {
    bpm: 136,
    bass: [
      48, 48, 55, 48, 45, 45, 52, 45,
      41, 41, 48, 41, 43, 43, 50, 47,
      48, 48, 55, 48, 45, 45, 52, 48,
      41, 45, 48, 45, 43, 47, 50, 55,
    ],
    lead: [
      72, 0, 76, 79, 81, 0, 79, 76,
      74, 0, 72, 69, 67, 0, 71, 74,
      76, 0, 79, 84, 81, 79, 76, 0,
      72, 0, 74, 76, 74, 72, 71, 0,
    ],
    arp: [
      60, 64, 67, 72, 57, 60, 64, 69,
      53, 57, 60, 65, 55, 59, 62, 67,
      60, 64, 67, 72, 57, 60, 64, 69,
      53, 57, 60, 65, 55, 59, 62, 67,
    ],
  },
  champion: {
    bpm: 162,
    bass: [
      40, 52, 40, 52, 40, 52, 43, 47,
      45, 57, 45, 57, 41, 53, 43, 55,
      40, 52, 40, 52, 40, 52, 45, 47,
      48, 60, 47, 59, 45, 57, 47, 59,
    ],
    lead: [
      76, 76, 79, 83, 82, 0, 79, 76,
      81, 0, 79, 76, 74, 76, 79, 0,
      83, 0, 84, 83, 79, 76, 74, 76,
      72, 74, 76, 79, 78, 76, 75, 0,
    ],
    arp: [
      52, 55, 59, 64, 52, 55, 59, 64,
      57, 60, 64, 69, 55, 59, 62, 67,
      52, 55, 59, 64, 52, 55, 59, 64,
      53, 57, 60, 65, 55, 59, 63, 66,
    ],
  },
};

class BattleAudioEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private loopTimer: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private step = 0;
  private track: BattleMusicTrack = "fast-fight";
  private musicEnabled = true;
  private sfxEnabled = true;
  private running = false;

  constructor() {
    if (typeof window !== "undefined") {
      try {
        const m = localStorage.getItem(STORAGE_MUSIC);
        const s = localStorage.getItem(STORAGE_SFX);
        const t = localStorage.getItem(STORAGE_TRACK);
        if (m === "0") this.musicEnabled = false;
        if (s === "0") this.sfxEnabled = false;
        if (
          t === "fast-fight" ||
          t === "rival" ||
          t === "route" ||
          t === "champion"
        ) {
          this.track = t;
        }
      } catch {
        // Ignore storage errors
      }
    }
  }

  public getPrefs() {
    return {
      musicEnabled: this.musicEnabled,
      sfxEnabled: this.sfxEnabled,
      track: this.track,
    };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.14 : 0;
      this.musicGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.3 : 0;
      this.sfxGain.connect(this.ctx.destination);

      // Reusable white noise buffer for hits, wind, fire, water, snares
      const sampleRate = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, sampleRate, sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < sampleRate; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuf = buf;
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private ensureAudioEl(): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    if (!this.audioEl) {
      const audio = new Audio(FAST_FIGHT_AUDIO_URL);
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0.28;
      this.audioEl = audio;
    }
    return this.audioEl;
  }

  private pauseAudioEl() {
    if (this.audioEl && !this.audioEl.paused) {
      this.audioEl.pause();
    }
  }

  private clearSynthLoop() {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    try {
      localStorage.setItem(STORAGE_MUSIC, enabled ? "1" : "0");
    } catch {}
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(enabled ? 0.14 : 0, this.ctx.currentTime, 0.04);
    }
    if (enabled && this.running) {
      this.ensureContext();
      this.startActiveMusic();
    } else if (!enabled) {
      this.clearSynthLoop();
      this.pauseAudioEl();
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
    try {
      localStorage.setItem(STORAGE_SFX, enabled ? "1" : "0");
    } catch {}
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(enabled ? 0.3 : 0, this.ctx.currentTime, 0.02);
    }
  }

  public setTrack(track: BattleMusicTrack) {
    const prev = this.track;
    this.track = track;
    this.step = 0;
    try {
      localStorage.setItem(STORAGE_TRACK, track);
    } catch {}
    this.clearSynthLoop();
    if (prev === "fast-fight" && track !== "fast-fight") {
      this.pauseAudioEl();
    }
    if (this.running && this.musicEnabled) {
      this.startActiveMusic();
    }
  }

  public unlockAndStartMusic() {
    this.running = true;
    this.ensureContext();
    if (this.musicEnabled) {
      this.startActiveMusic();
    }
  }

  public stopMusic() {
    this.running = false;
    this.clearSynthLoop();
    this.pauseAudioEl();
    if (this.audioEl) {
      this.audioEl.currentTime = 0;
    }
  }

  private startActiveMusic() {
    if (this.track === "fast-fight") {
      this.clearSynthLoop();
      const audio = this.ensureAudioEl();
      if (audio && audio.paused) {
        audio.volume = 0.28;
        void audio.play().catch(() => {
          // Will retry on next user gesture
        });
      }
      return;
    }
    this.pauseAudioEl();
    if (this.loopTimer === null) {
      this.startLoop();
    }
  }

  private startLoop() {
    if (this.track === "fast-fight") return;
    const def = MUSIC_TRACKS[this.track];
    const stepMs = (60 / def.bpm / 2) * 1000; // 8th-note grid
    this.loopTimer = window.setInterval(() => {
      if (!this.running || !this.musicEnabled || !this.ctx || this.ctx.state !== "running") return;
      this.playMusicStep(def, this.step);
      this.step = (this.step + 1) % 32;
    }, stepMs);
  }

  private playTone(
    dest: AudioNode,
    type: OscillatorType,
    freqStart: number,
    duration: number,
    volume: number,
    freqEnd?: number,
    delay = 0
  ) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  private playNoise(
    dest: AudioNode,
    duration: number,
    volume: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd?: number,
    delay = 0,
    q = 1.2
  ) {
    const ctx = this.ctx;
    if (!ctx || !this.noiseBuf) return;
    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + duration);
    }
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(t0);
    src.stop(t0 + duration + 0.03);
  }

  private playMusicStep(def: TrackDef, s: number) {
    if (!this.musicGain || !this.ctx) return;
    const stepSec = 60 / def.bpm / 2;

    // Driving bass
    const b = def.bass[s % def.bass.length];
    if (b > 0) {
      this.playTone(this.musicGain, "triangle", midiToHz(b), stepSec * 0.9, 0.36);
    }

    // Heroic lead melody (starts on full bar cycling)
    const l = def.lead[s % def.lead.length];
    if (l > 0) {
      this.playTone(this.musicGain, "square", midiToHz(l), stepSec * 0.85, 0.12);
    }

    // Subtle arpeggio texture
    const a = def.arp[s % def.arp.length];
    if (a > 0 && s % 2 === 1) {
      this.playTone(this.musicGain, "sawtooth", midiToHz(a), stepSec * 0.45, 0.05);
    }

    // Percussion: Kick on 0/4, Snare on 2/6, Hi-hat every offbeat
    const beat = s % 8;
    if (beat === 0 || beat === 4 || (this.track === "champion" && beat === 3)) {
      this.playTone(this.musicGain, "sine", 135, 0.09, 0.32, 38);
    }
    if (beat === 2 || beat === 6) {
      this.playNoise(this.musicGain, 0.075, 0.15, "bandpass", 1900, 900, 0, 0.9);
    }
    if (s % 2 === 1) {
      this.playNoise(this.musicGain, 0.03, 0.055, "highpass", 6500);
    }
  }

  /* ==================== POKÉBALL SFX ==================== */

  public playPokeballThrow() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    // Curving upward throw whoosh
    this.playTone(this.sfxGain, "sine", 240, 0.22, 0.22, 680);
    this.playNoise(this.sfxGain, 0.2, 0.14, "bandpass", 500, 2200, 0, 2.2);
  }

  public playPokeballPop() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    // Crisp iconic ball-open pop + materializing shimmer
    this.playTone(this.sfxGain, "triangle", 520, 0.08, 0.34, 140);
    this.playNoise(this.sfxGain, 0.14, 0.22, "bandpass", 1600, 4200, 0.02, 1.4);
    this.playTone(this.sfxGain, "sine", 660, 0.18, 0.16, 1320, 0.04);
    this.playTone(this.sfxGain, "sine", 990, 0.22, 0.14, 1760, 0.08);
  }

  public playPokeballRecall() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    // High-tech red recall beam pulling Pokémon back in
    this.playTone(this.sfxGain, "sawtooth", 1480, 0.34, 0.14, 240);
    this.playTone(this.sfxGain, "sine", 1120, 0.3, 0.18, 320, 0.03);
    this.playNoise(this.sfxGain, 0.26, 0.12, "highpass", 2400, 700, 0.04, 1.8);
  }

  /* ==================== MOVE & COMBAT SFX ==================== */

  public playMoveSfx(moveId: string, type: PokemonTypeKey, category: "physical" | "special" | "status") {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const dest = this.sfxGain;

    if (moveId === "protect") {
      this.playTone(dest, "sine", 980, 0.18, 0.22, 1480);
      this.playTone(dest, "triangle", 1320, 0.24, 0.16, 1760, 0.07);
      return;
    }
    if (["recover", "roost", "moonlight", "wish"].includes(moveId)) {
      [523, 659, 784, 1046].forEach((f, i) => {
        this.playTone(dest, "sine", f, 0.22, 0.18, f * 1.02, i * 0.07);
      });
      return;
    }
    if (["swords-dance", "dragon-dance", "calm-mind", "nasty-plot", "iron-defense"].includes(moveId)) {
      [440, 554, 659, 880].forEach((f, i) => {
        this.playTone(dest, "triangle", f, 0.16, 0.22, f * 1.04, i * 0.065);
      });
      return;
    }
    if (["crunch", "psychic-fangs", "ice-fang"].includes(moveId)) {
      this.playNoise(dest, 0.09, 0.32, "bandpass", 1400, 420, 0.04, 1.5);
      this.playTone(dest, "square", 190, 0.08, 0.2, 65, 0.04);
      this.playNoise(dest, 0.11, 0.36, "bandpass", 1600, 380, 0.22, 1.5);
      this.playTone(dest, "square", 160, 0.09, 0.24, 52, 0.22);
      return;
    }
    if (["close-combat", "high-jump-kick", "body-press", "sucker-punch", "play-rough"].includes(moveId)) {
      [0, 0.11, 0.22, 0.33].forEach((d, i) => {
        this.playTone(dest, "sine", 210 - i * 18, 0.12, 0.3, 55, d);
        this.playNoise(dest, 0.08, 0.26, "lowpass", 1800, 260, d);
      });
      return;
    }
    if (["kowtow-cleave", "ceaseless-edge", "sacred-sword", "razor-shell", "knock-off", "acrobatics"].includes(moveId)) {
      this.playNoise(dest, 0.14, 0.28, "bandpass", 3400, 750, 0, 2.2);
      this.playNoise(dest, 0.14, 0.28, "bandpass", 2800, 620, 0.14, 2.2);
      return;
    }

    switch (type) {
      case "fire":
        this.playNoise(dest, 0.45, 0.28, "bandpass", 950, 280, 0, 0.9);
        this.playTone(dest, "sawtooth", 180, 0.32, 0.14, 85, 0.05);
        break;
      case "water":
        this.playNoise(dest, 0.44, 0.25, "bandpass", 650, 2400, 0, 1.8);
        this.playTone(dest, "sine", 320, 0.22, 0.16, 620, 0.08);
        break;
      case "electric":
        this.playNoise(dest, 0.32, 0.26, "highpass", 1800, 520, 0, 1.4);
        this.playTone(dest, "sawtooth", 1200, 0.08, 0.18, 420, 0);
        this.playTone(dest, "square", 1540, 0.09, 0.16, 260, 0.11);
        this.playTone(dest, "sawtooth", 980, 0.14, 0.16, 180, 0.22);
        break;
      case "ice":
        [1320, 1760, 2093, 2637].forEach((f, i) => {
          this.playTone(dest, "triangle", f, 0.2, 0.14, f * 0.92, i * 0.05);
        });
        this.playNoise(dest, 0.24, 0.16, "highpass", 3600);
        break;
      case "ground":
      case "rock":
        this.playTone(dest, "sine", 110, 0.48, 0.38, 36);
        this.playNoise(dest, 0.46, 0.3, "lowpass", 420, 95);
        break;
      case "ghost":
      case "dark":
        this.playTone(dest, "sine", 420, 0.38, 0.2, 165);
        this.playTone(dest, "triangle", 408, 0.38, 0.14, 152, 0.02);
        this.playNoise(dest, 0.3, 0.14, "bandpass", 1200, 320);
        break;
      case "psychic":
      case "fairy":
        [659, 880, 1175, 1397].forEach((f, i) => {
          this.playTone(dest, "sine", f, 0.22, 0.15, f * 1.05, i * 0.055);
        });
        break;
      case "dragon":
        this.playTone(dest, "sawtooth", 145, 0.42, 0.2, 65);
        this.playTone(dest, "sawtooth", 218, 0.42, 0.16, 98, 0.02);
        this.playNoise(dest, 0.35, 0.2, "lowpass", 1100, 220);
        break;
      case "steel":
        this.playTone(dest, "triangle", 1040, 0.2, 0.22, 520);
        this.playTone(dest, "square", 1560, 0.18, 0.12, 780, 0.02);
        break;
      case "grass":
        this.playNoise(dest, 0.28, 0.2, "bandpass", 2200, 900);
        this.playTone(dest, "triangle", 440, 0.18, 0.16, 740, 0.04);
        break;
      case "poison":
        this.playTone(dest, "sine", 280, 0.14, 0.2, 560, 0);
        this.playTone(dest, "sine", 230, 0.14, 0.2, 490, 0.14);
        this.playNoise(dest, 0.22, 0.14, "bandpass", 700, 1500, 0.06);
        break;
      case "flying":
        this.playNoise(dest, 0.38, 0.24, "bandpass", 420, 2600, 0, 2.4);
        break;
      default:
        if (category === "status") {
          this.playTone(dest, "sine", 520, 0.2, 0.18, 780);
        } else {
          this.playTone(dest, "triangle", 220, 0.16, 0.28, 75);
          this.playNoise(dest, 0.12, 0.22, "lowpass", 1200, 220);
        }
    }
  }

  public playHitSfx(superEffective?: boolean, critical?: boolean) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    if (critical) {
      this.playTone(this.sfxGain, "square", 784, 0.09, 0.18, 1046);
      this.playTone(this.sfxGain, "sine", 220, 0.18, 0.36, 48);
      this.playNoise(this.sfxGain, 0.14, 0.28, "lowpass", 1600, 240);
      return;
    }
    if (superEffective) {
      this.playTone(this.sfxGain, "sine", 260, 0.18, 0.36, 52);
      this.playNoise(this.sfxGain, 0.16, 0.3, "bandpass", 1200, 240);
      this.playTone(this.sfxGain, "triangle", 523, 0.12, 0.16, 659, 0.05);
      return;
    }
    this.playTone(this.sfxGain, "sine", 190, 0.13, 0.28, 60);
    this.playNoise(this.sfxGain, 0.1, 0.2, "lowpass", 1100, 260);
  }

  public playKoSfx() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    this.playTone(this.sfxGain, "sawtooth", 390, 0.45, 0.16, 62);
    this.playTone(this.sfxGain, "sine", 260, 0.48, 0.22, 42, 0.04);
  }

  public playVictorySfx() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    [523, 659, 784, 1046, 784, 1046].forEach((f, i) => {
      this.playTone(this.sfxGain!, "triangle", f, i === 5 ? 0.5 : 0.16, 0.24, undefined, i * 0.12);
    });
  }

  public playDefeatSfx() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    [392, 349, 311, 261].forEach((f, i) => {
      this.playTone(this.sfxGain!, "triangle", f, i === 3 ? 0.5 : 0.2, 0.2, undefined, i * 0.16);
    });
  }

  public playMegaEvolutionSfx() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const dest = this.sfxGain;
    // Key Stone resonance chime
    this.playTone(dest, "sine", 880, 0.3, 0.16, 1320, 0);
    this.playTone(dest, "triangle", 659, 0.28, 0.14, 988, 0.06);
    // Ascending harmonic energy surge
    [392, 494, 587, 784, 988, 1175].forEach((f, i) => {
      this.playTone(dest, "sine", f, 0.34, 0.14, f * 1.18, 0.12 + i * 0.08);
    });
    // Crystalline transformation burst
    this.playNoise(dest, 0.45, 0.18, "bandpass", 1200, 4600, 0.52, 1.3);
    this.playTone(dest, "triangle", 1568, 0.55, 0.2, 1046, 0.58);
    this.playTone(dest, "sine", 523, 0.65, 0.22, 523, 0.58);
    this.playTone(dest, "sine", 784, 0.65, 0.16, 784, 0.62);
    this.playTone(dest, "sine", 1046, 0.72, 0.18, 1046, 0.65);
  }
}

export const battleAudio = new BattleAudioEngine();
