import { useCallback, useState, useEffect } from "react";

// ─── 432 Hz tuning ────────────────────────────────────────────
const TUNE = 432 / 440;
function hz(f: number) { return f * TUNE; }

export type SoundPackId = "crystal" | "lofi" | "chiptune" | "zen";

export interface SoundPackDef {
  id: SoundPackId;
  name: string;
  emoji: string;
  desc: string;
}

export const SOUND_PACKS: SoundPackDef[] = [
  { id: "crystal", name: "Crystal Marimba", emoji: "🔔", desc: "Pure 432 Hz bell chimes" },
  { id: "lofi", name: "Warm Lo-Fi", emoji: "📻", desc: "Soft muted Rhodes keys" },
  { id: "chiptune", name: "Retro 8-Bit", emoji: "🕹️", desc: "Crisp arcade square blips" },
  { id: "zen", name: "Zen Bowls", emoji: "🥣", desc: "Resonant singing bowls" },
];

const SFX_VOL_KEY = "puzzle2024-sfx-vol";
const PACK_KEY = "puzzle2024-sound-pack";

let globalSfxVol = (() => {
  try {
    const v = parseFloat(localStorage.getItem(SFX_VOL_KEY) ?? "0.85");
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.85;
  } catch {
    return 0.85;
  }
})();

let globalPack: SoundPackId = (() => {
  try {
    const p = localStorage.getItem(PACK_KEY) as SoundPackId;
    return SOUND_PACKS.some((sp) => sp.id === p) ? p : "crystal";
  } catch {
    return "crystal";
  }
})();

// ─── Shared AudioContext for all SFX ─────────────────────────
let sfxAc: AudioContext | null = null;
function sfx(): AudioContext {
  if (!sfxAc || sfxAc.state === "closed") {
    sfxAc = new (window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  if (sfxAc.state === "suspended") sfxAc.resume().catch(() => {});
  return sfxAc;
}

const SLIDE_NOTES = [
  hz(261.63), hz(293.66), hz(329.63), hz(392.00), hz(440.00),
  hz(523.25), hz(587.33), hz(659.25), hz(783.99), hz(880.00),
];
let slideIdx = 0;

export function playSlide() {
  if (globalSfxVol <= 0.01) return;
  try {
    const ac = sfx();
    const now = ac.currentTime;
    const freq = SLIDE_NOTES[slideIdx % SLIDE_NOTES.length];
    slideIdx++;

    const volScale = globalSfxVol;
    const osc = ac.createOscillator();
    const over = ac.createOscillator();

    if (globalPack === "chiptune") {
      osc.type = "square";
      over.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.08);
      over.frequency.value = freq * 2;
    } else if (globalPack === "lofi") {
      osc.type = "triangle";
      over.type = "sine";
      osc.frequency.setValueAtTime(freq * 0.5, now);
      over.frequency.value = freq;
    } else if (globalPack === "zen") {
      osc.type = "sine";
      over.type = "sine";
      osc.frequency.setValueAtTime(freq * 0.75, now);
      over.frequency.value = freq * 2.01;
    } else {
      osc.type = "sine";
      over.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.985, now + 0.22);
      over.frequency.value = freq * 2;
    }

    const gMain = ac.createGain();
    gMain.gain.setValueAtTime(0, now);
    gMain.gain.linearRampToValueAtTime((globalPack === "chiptune" ? 0.05 : 0.10) * volScale, now + 0.007);
    gMain.gain.exponentialRampToValueAtTime(0.001, now + (globalPack === "chiptune" ? 0.11 : 0.28));

    const gOver = ac.createGain();
    gOver.gain.setValueAtTime(0, now);
    gOver.gain.linearRampToValueAtTime(0.028 * volScale, now + 0.005);
    gOver.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    const lpf = ac.createBiquadFilter();
    lpf.type = "lowpass";
    lpf.frequency.value = globalPack === "lofi" ? 1100 : globalPack === "chiptune" ? 4500 : 3500;

    osc.connect(gMain);
    gMain.connect(lpf);
    over.connect(gOver);
    gOver.connect(lpf);
    lpf.connect(ac.destination);

    osc.start(now);
    osc.stop(now + 0.30);
    over.start(now);
    over.stop(now + 0.16);
  } catch (_) {}
}

const CHORDS = [
  [261.63, 329.63, 392.00, 523.25].map((f) => f * TUNE),
  [349.23, 440.00, 523.25, 698.46].map((f) => f * TUNE),
  [392.00, 493.88, 587.33, 783.99].map((f) => f * TUNE),
  [440.00, 523.25, 659.25, 880.00].map((f) => f * TUNE),
];

export function playChord(columnIndex: number) {
  if (globalSfxVol <= 0.01) return;
  try {
    const ac = sfx();
    const now = ac.currentTime;
    const chord = CHORDS[columnIndex % CHORDS.length];
    const volScale = globalSfxVol;

    const compressor = ac.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-24, now);
    compressor.knee.setValueAtTime(30, now);
    compressor.ratio.setValueAtTime(12, now);
    compressor.attack.setValueAtTime(0.003, now);
    compressor.release.setValueAtTime(0.25, now);
    compressor.connect(ac.destination);

    chord.forEach((freq) => {
      const osc = ac.createOscillator();
      osc.type = globalPack === "chiptune" ? "square" : globalPack === "zen" ? "sine" : "triangle";
      osc.frequency.value = freq;

      const g = ac.createGain();
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime((globalPack === "chiptune" ? 0.018 : 0.04) * volScale, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + (globalPack === "zen" ? 2.2 : 1.6));

      const lpf = ac.createBiquadFilter();
      lpf.type = "lowpass";
      lpf.frequency.value = globalPack === "lofi" ? 750 : 1200;

      osc.connect(lpf);
      lpf.connect(g);
      g.connect(compressor);

      osc.start(now);
      osc.stop(now + 2.3);
    });
  } catch (_) {}
}

const MERGE_SCALE = [
  hz(261.63), hz(293.66), hz(329.63), hz(392.00),
  hz(440.00), hz(523.25), hz(587.33), hz(659.25), hz(783.99),
];

export function playMerge(value: number, columns?: number[], streak: number = 0) {
  if (globalSfxVol <= 0.01) return;
  try {
    if (columns && columns.length > 0) {
      const uniqueCols = Array.from(new Set(columns));
      uniqueCols.forEach((col) => playChord(col));
    }

    const ac = sfx();
    const now = ac.currentTime;
    const volScale = globalSfxVol;

    const idx = Math.min(Math.floor(Math.log2(Math.max(2, value)) - 1), MERGE_SCALE.length - 1);
    // Lift pitch subtly with Fever streak!
    const streakRatio = 1 + Math.min(streak, 8) * 0.015;
    const freq = MERGE_SCALE[Math.max(0, idx)] * streakRatio;

    const harmonics =
      globalPack === "zen"
        ? [1, 2.756, 5.404]
        : globalPack === "chiptune"
          ? [1, 2, 4]
          : [1, 2.005, 3.010];
    const vols = [0.16, 0.07, 0.025];
    const durs = globalPack === "zen" ? [1.1, 0.7, 0.4] : globalPack === "chiptune" ? [0.22, 0.14, 0.08] : [0.60, 0.38, 0.22];

    harmonics.forEach((mult, h) => {
      const osc = ac.createOscillator();
      osc.type = globalPack === "chiptune" ? "square" : globalPack === "lofi" ? "triangle" : "sine";
      osc.frequency.value = freq * mult;

      const g = ac.createGain();
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(vols[h] * volScale * (globalPack === "chiptune" ? 0.55 : 1), now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + durs[h]);

      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + durs[h] + 0.02);
    });
  } catch (_) {}
}

export function playWin() {
  if (globalSfxVol <= 0.01) return;
  try {
    const ac = sfx();
    const volScale = globalSfxVol;
    [hz(523.25), hz(659.25), hz(783.99), hz(1046.5)].forEach((freq, i) => {
      const t = ac.currentTime + i * 0.11;
      [1, 2.005].forEach((mult, h) => {
        const osc = ac.createOscillator();
        osc.type = globalPack === "chiptune" ? "square" : "sine";
        osc.frequency.value = freq * mult;
        const g = ac.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime((h === 0 ? 0.22 : 0.08) * volScale, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(t);
        osc.stop(t + 0.78);
      });
    });
  } catch (_) {}
}

export function playGameOver() {
  if (globalSfxVol <= 0.01) return;
  try {
    const ac = sfx();
    const now = ac.currentTime;
    const volScale = globalSfxVol;

    const osc1 = ac.createOscillator();
    osc1.type = "sawtooth";
    const osc2 = ac.createOscillator();
    osc2.type = "sawtooth";

    osc1.frequency.setValueAtTime(360, now);
    osc1.frequency.setValueAtTime(340, now + 0.06);
    osc1.frequency.exponentialRampToValueAtTime(62, now + 1.05);

    osc2.frequency.setValueAtTime(356, now);
    osc2.frequency.setValueAtTime(336, now + 0.06);
    osc2.frequency.exponentialRampToValueAtTime(60, now + 1.05);

    const lpf = ac.createBiquadFilter();
    lpf.type = "lowpass";
    lpf.frequency.setValueAtTime(200, now);
    lpf.frequency.linearRampToValueAtTime(2400, now + 0.08);
    lpf.frequency.exponentialRampToValueAtTime(180, now + 1.05);
    lpf.Q.value = 3.5;

    const g = ac.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.0, now + 0.01);
    g.gain.linearRampToValueAtTime(0.28 * volScale, now + 0.07);
    g.gain.setValueAtTime(0.28 * volScale, now + 0.55);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.10);

    osc1.connect(lpf);
    osc2.connect(lpf);
    lpf.connect(g);
    g.connect(ac.destination);

    osc1.start(now);
    osc1.stop(now + 1.12);
    osc2.start(now);
    osc2.stop(now + 1.12);
  } catch (_) {}
}

export function playPortalWarp() {
  if (globalSfxVol <= 0.01) return;
  try {
    const ac = sfx();
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.16);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.12 * globalSfxVol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  } catch (_) {}
}

export function playBossHit() {
  if (globalSfxVol <= 0.01) return;
  try {
    const ac = sfx();
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.18);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.22 * globalSfxVol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  } catch (_) {}
}

export function playAchievement() {
  if (globalSfxVol <= 0.01) return;
  try {
    const ac = sfx();
    [hz(587.33), hz(739.99), hz(880), hz(1174.66)].forEach((freq, i) => {
      const t = ac.currentTime + i * 0.07;
      const osc = ac.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = freq;
      const g = ac.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.14 * globalSfxVol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  } catch (_) {}
}

export function useSounds() {
  const [sfxVolume, setSfxVolumeState] = useState(globalSfxVol);
  const [soundPack, setSoundPackState] = useState<SoundPackId>(globalPack);

  useEffect(() => {
    globalSfxVol = sfxVolume;
    try { localStorage.setItem(SFX_VOL_KEY, String(sfxVolume)); } catch {}
  }, [sfxVolume]);

  useEffect(() => {
    globalPack = soundPack;
    try { localStorage.setItem(PACK_KEY, soundPack); } catch {}
  }, [soundPack]);

  const slide = useCallback(playSlide, []);
  const merge = useCallback((v: number, columns?: number[], streak?: number) => playMerge(v, columns, streak), []);
  const win = useCallback(playWin, []);
  const over = useCallback(playGameOver, []);
  const portal = useCallback(playPortalWarp, []);
  const bossHit = useCallback(playBossHit, []);
  const achievement = useCallback(playAchievement, []);

  return {
    slide,
    merge,
    win,
    over,
    portal,
    bossHit,
    achievement,
    sfxVolume,
    setSfxVolume: setSfxVolumeState,
    soundPack,
    setSoundPack: setSoundPackState,
  };
}
