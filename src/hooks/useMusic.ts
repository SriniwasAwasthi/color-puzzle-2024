import { useEffect, useRef, useState, useCallback } from "react";

// Slightly warm concert pitch (432 Hz reference for extra smoothness)
const TUNE = 432 / 440;
function hz(f: number) {
  return f * TUNE;
}

export type TrackId = 0 | 1 | 2 | 3;

interface JazzTrackDef {
  id: TrackId;
  name: string;
  emoji: string;
  desc: string;
  bpm: number;
  swing: number; // 0 = straight (bossa), 0.14 = gentle jazz swing
  chords: number[][]; // 4 bars of rich 7th/9th/13th Rhodes voicings
  bass: number[]; // 16 quarter-note walking bass frequencies (4 per bar)
  melody: number[]; // 32 eighth-note lyrical jazz phrases (0 = rest)
  chordVol: number;
  bassVol: number;
  melVol: number;
  brushVol: number;
}

// ── Track 0: Midnight Rhodes (Fmaj9 → Dm9 → Gm9 → C13, 64 BPM) ──
const T0_CHORDS: number[][] = [
  [hz(174.61), hz(220.00), hz(261.63), hz(329.63), hz(392.00)], // Fmaj9
  [hz(146.83), hz(220.00), hz(261.63), hz(329.63), hz(349.23)], // Dm9
  [hz(196.00), hz(233.08), hz(293.66), hz(349.23), hz(440.00)], // Gm9
  [hz(130.81), hz(233.08), hz(293.66), hz(329.63), hz(440.00)], // C13
];
const T0_BASS: number[] = [
  hz(87.31), hz(110.00), hz(130.81), hz(138.59), // F2 A2 C3 C#3
  hz(73.42), hz(110.00), hz(130.81), hz(103.83), // D2 A2 C3 Ab2
  hz(98.00), hz(116.54), hz(146.83), hz(138.59), // G2 Bb2 D3 C#3
  hz(65.41), hz(98.00),  hz(116.54), hz(82.41),  // C2 G2 Bb2 E2
];
const T0_MELODY: number[] = [
  0,          hz(440.00), hz(523.25), hz(587.33), hz(659.25), 0,          hz(523.25), 0,
  hz(440.00), 0,          hz(392.00), hz(349.23), 0,          0,          0,          0,
  0,          hz(392.00), hz(440.00), hz(523.25), hz(587.33), 0,          hz(440.00), 0,
  hz(392.00), hz(349.23), hz(329.63), 0,          0,          0,          0,          0,
];

// ── Track 1: Velvet Lounge (Cmaj9 → A7#9 → Dm9 → G13, 58 BPM) ────
const T1_CHORDS: number[][] = [
  [hz(130.81), hz(196.00), hz(246.94), hz(293.66), hz(329.63)], // Cmaj9
  [hz(110.00), hz(196.00), hz(246.94), hz(261.63), hz(329.63)], // Am9/A11 color
  [hz(146.83), hz(220.00), hz(261.63), hz(329.63), hz(349.23)], // Dm9
  [hz(196.00), hz(246.94), hz(293.66), hz(329.63), hz(440.00)], // G13
];
const T1_BASS: number[] = [
  hz(65.41),  hz(98.00),  hz(123.47), hz(116.54),
  hz(110.00), hz(82.41),  hz(98.00),  hz(103.83),
  hz(73.42),  hz(110.00), hz(130.81), hz(123.47),
  hz(98.00),  hz(73.42),  hz(82.41),  hz(61.74),
];
const T1_MELODY: number[] = [
  hz(329.63), 0,          hz(392.00), hz(493.88), hz(440.00), 0,          0,          0,
  0,          hz(392.00), hz(329.63), hz(293.66), 0,          0,          0,          0,
  hz(293.66), hz(349.23), hz(440.00), 0,          hz(392.00), hz(329.63), 0,          0,
  0,          hz(293.66), hz(246.94), 0,          0,          0,          0,          0,
];

// ── Track 2: Rainy Café (Bbmaj9 → Gm9 → Ebmaj9 → F9sus4, 62 BPM) ─
const T2_CHORDS: number[][] = [
  [hz(116.54), hz(174.61), hz(220.00), hz(261.63), hz(293.66)], // Bbmaj9
  [hz(196.00), hz(233.08), hz(293.66), hz(349.23), hz(440.00)], // Gm9
  [hz(155.56), hz(196.00), hz(233.08), hz(293.66), hz(349.23)], // Ebmaj9
  [hz(174.61), hz(233.08), hz(261.63), hz(311.13), hz(392.00)], // F9sus4
];
const T2_BASS: number[] = [
  hz(58.27), hz(87.31),  hz(116.54), hz(110.00),
  hz(98.00), hz(116.54), hz(146.83), hz(130.81),
  hz(77.78), hz(116.54), hz(155.56), hz(146.83),
  hz(87.31), hz(116.54), hz(130.81), hz(77.78),
];
const T2_MELODY: number[] = [
  0,          hz(349.23), hz(440.00), 0,          hz(523.25), hz(466.16), 0,          0,
  hz(392.00), 0,          hz(349.23), hz(293.66), 0,          0,          0,          0,
  0,          hz(311.13), hz(349.23), hz(466.16), 0,          hz(392.00), 0,          0,
  hz(349.23), 0,          hz(293.66), 0,          0,          0,          0,          0,
];

// ── Track 3: Autumn Bossa (Am9 → D13 → Gmaj9 → Em9, 74 BPM) ────
const T3_CHORDS: number[][] = [
  [hz(110.00), hz(196.00), hz(246.94), hz(261.63), hz(329.63)], // Am9
  [hz(146.83), hz(185.00), hz(246.94), hz(261.63), hz(329.63)], // D13
  [hz(196.00), hz(246.94), hz(293.66), hz(369.99), hz(440.00)], // Gmaj9
  [hz(164.81), hz(246.94), hz(293.66), hz(369.99), hz(392.00)], // Em9
];
const T3_BASS: number[] = [
  hz(110.00), hz(110.00), hz(82.41),  hz(110.00),
  hz(73.42),  hz(73.42),  hz(110.00), hz(73.42),
  hz(98.00),  hz(98.00),  hz(73.42),  hz(98.00),
  hz(82.41),  hz(82.41),  hz(123.47), hz(98.00),
];
const T3_MELODY: number[] = [
  hz(493.88), 0,          hz(440.00), hz(392.00), 0,          hz(329.63), 0,          0,
  hz(369.99), 0,          hz(440.00), hz(493.88), 0,          0,          0,          0,
  hz(440.00), 0,          hz(392.00), hz(369.99), 0,          hz(293.66), 0,          0,
  hz(329.63), hz(392.00), 0,          hz(293.66), 0,          0,          0,          0,
];

export const TRACKS: JazzTrackDef[] = [
  {
    id: 0,
    name: "Midnight Rhodes",
    emoji: "🎷",
    desc: "Warm Rhodes & upright bass",
    bpm: 64,
    swing: 0.14,
    chords: T0_CHORDS,
    bass: T0_BASS,
    melody: T0_MELODY,
    chordVol: 0.048,
    bassVol: 0.13,
    melVol: 0.085,
    brushVol: 0.012,
  },
  {
    id: 1,
    name: "Velvet Lounge",
    emoji: "🍸",
    desc: "Silky late-night piano",
    bpm: 58,
    swing: 0.16,
    chords: T1_CHORDS,
    bass: T1_BASS,
    melody: T1_MELODY,
    chordVol: 0.052,
    bassVol: 0.125,
    melVol: 0.08,
    brushVol: 0.01,
  },
  {
    id: 2,
    name: "Rainy Café",
    emoji: "☕",
    desc: "Mellow ballad & soft horn",
    bpm: 62,
    swing: 0.12,
    chords: T2_CHORDS,
    bass: T2_BASS,
    melody: T2_MELODY,
    chordVol: 0.05,
    bassVol: 0.13,
    melVol: 0.082,
    brushVol: 0.011,
  },
  {
    id: 3,
    name: "Autumn Bossa",
    emoji: "🍂",
    desc: "Gentle swaying bossa nova",
    bpm: 74,
    swing: 0.0,
    chords: T3_CHORDS,
    bass: T3_BASS,
    melody: T3_MELODY,
    chordVol: 0.046,
    bassVol: 0.12,
    melVol: 0.082,
    brushVol: 0.01,
  },
];

// ─── Soft Jazz Instruments ────────────────────────────────────

/** Warm Fender Rhodes electric piano chord voicing */
function rhodesChord(
  ac: AudioContext,
  dest: AudioNode,
  freqs: number[],
  t: number,
  dur: number,
  vol: number
) {
  const filt = ac.createBiquadFilter();
  filt.type = "lowpass";
  filt.frequency.setValueAtTime(1600, t);
  filt.frequency.exponentialRampToValueAtTime(750, t + dur);
  filt.Q.value = 0.4;
  filt.connect(dest);

  freqs.forEach((freq, idx) => {
    const start = t + idx * 0.016; // gentle rolled piano chord feel
    const body = ac.createOscillator();
    body.type = "sine";
    body.frequency.value = freq;

    const tine = ac.createOscillator();
    tine.type = "sine";
    tine.frequency.value = freq * 2;

    const gBody = ac.createGain();
    gBody.gain.setValueAtTime(0, start);
    gBody.gain.linearRampToValueAtTime(vol, start + 0.035);
    gBody.gain.exponentialRampToValueAtTime(0.001, start + dur);

    const gTine = ac.createGain();
    gTine.gain.setValueAtTime(0, start);
    gTine.gain.linearRampToValueAtTime(vol * 0.16, start + 0.008);
    gTine.gain.exponentialRampToValueAtTime(0.0005, start + 0.14);

    body.connect(gBody);
    gBody.connect(filt);
    tine.connect(gTine);
    gTine.connect(filt);

    body.start(start);
    body.stop(start + dur + 0.05);
    tine.start(start);
    tine.stop(start + 0.18);
  });
}

/** Warm acoustic upright bass pluck */
function uprightBass(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  t: number,
  dur: number,
  vol: number
) {
  if (freq <= 0) return;
  const sub = ac.createOscillator();
  sub.type = "sine";
  sub.frequency.value = freq;

  const woody = ac.createOscillator();
  woody.type = "triangle";
  woody.frequency.value = freq * 2;

  const filt = ac.createBiquadFilter();
  filt.type = "lowpass";
  filt.frequency.setValueAtTime(420, t);
  filt.frequency.exponentialRampToValueAtTime(180, t + dur * 0.8);

  const gSub = ac.createGain();
  gSub.gain.setValueAtTime(0, t);
  gSub.gain.linearRampToValueAtTime(vol, t + 0.022);
  gSub.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.95);

  const gWood = ac.createGain();
  gWood.gain.setValueAtTime(0, t);
  gWood.gain.linearRampToValueAtTime(vol * 0.25, t + 0.012);
  gWood.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

  sub.connect(gSub);
  gSub.connect(filt);
  woody.connect(gWood);
  gWood.connect(filt);
  filt.connect(dest);

  sub.start(t);
  sub.stop(t + dur);
  woody.start(t);
  woody.stop(t + 0.22);
}

/** Silky muted horn / flute-like jazz lead with subtle vibrato */
function smoothJazzLead(
  ac: AudioContext,
  dest: AudioNode,
  freq: number,
  t: number,
  dur: number,
  vol: number
) {
  if (freq <= 0 || vol < 0.004) return;

  const osc = ac.createOscillator();
  osc.type = "sine";
  osc.frequency.value = freq;

  const warm = ac.createOscillator();
  warm.type = "triangle";
  warm.frequency.value = freq;

  // Subtle vibrato LFO
  const lfo = ac.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 4.8;
  const lfoGain = ac.createGain();
  lfoGain.gain.setValueAtTime(0, t);
  lfoGain.gain.linearRampToValueAtTime(1.6, t + 0.25);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);
  lfoGain.connect(warm.frequency);

  const filt = ac.createBiquadFilter();
  filt.type = "lowpass";
  filt.frequency.value = Math.min(1300, freq * 2.4);
  filt.Q.value = 0.5;

  const gMain = ac.createGain();
  gMain.gain.setValueAtTime(0, t);
  gMain.gain.linearRampToValueAtTime(vol * 0.72, t + 0.065);
  gMain.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.95);

  const gWarm = ac.createGain();
  gWarm.gain.setValueAtTime(0, t);
  gWarm.gain.linearRampToValueAtTime(vol * 0.28, t + 0.065);
  gWarm.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.95);

  osc.connect(gMain);
  gMain.connect(filt);
  warm.connect(gWarm);
  gWarm.connect(filt);
  filt.connect(dest);

  osc.start(t);
  osc.stop(t + dur);
  warm.start(t);
  warm.stop(t + dur);
  lfo.start(t);
  lfo.stop(t + dur);
}

/** Ultra-soft brushed snare/ride whisper */
function softBrush(
  ac: AudioContext,
  dest: AudioNode,
  noiseBuffer: AudioBuffer,
  t: number,
  vol: number
) {
  if (vol <= 0.001) return;
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer;

  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 3400;
  bp.Q.value = 1.4;

  const g = ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0005, t + 0.09);

  src.connect(bp);
  bp.connect(g);
  g.connect(dest);

  src.start(t);
  src.stop(t + 0.11);
}

export type MusicState = { score: number; best: number; moveCount: number; feverActive?: boolean };

const MUSIC_VOL_KEY = "puzzle2024-music-vol";

export function useMusic(state: MusicState) {
  const [muted, setMuted] = useState(false);
  const [trackId, setTrackId] = useState<TrackId>(0);
  const [musicVolume, setMusicVolume] = useState(() => {
    try {
      const v = parseFloat(localStorage.getItem(MUSIC_VOL_KEY) ?? "0.48");
      return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.48;
    } catch {
      return 0.48;
    }
  });

  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const freqDataRef = useRef<Uint8Array | null>(null);
  const noiseBufRef = useRef<AudioBuffer | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextRef = useRef(0);
  const stepRef = useRef(0);
  const started = useRef(false);
  const trackIdRef = useRef<TrackId>(0);
  const feverRef = useRef(Boolean(state.feverActive));

  trackIdRef.current = trackId;
  feverRef.current = Boolean(state.feverActive);

  useEffect(() => {
    try {
      localStorage.setItem(MUSIC_VOL_KEY, String(musicVolume));
    } catch {}
  }, [musicVolume]);

  const schedule = useCallback(() => {
    const ac = ctxRef.current;
    const master = masterRef.current;
    if (!ac || !master) return;

    const now = ac.currentTime;

    while (nextRef.current < now + 1.2) {
      const t = nextRef.current;
      const trk = TRACKS[trackIdRef.current];
      const effectiveBpm = feverRef.current ? trk.bpm * 1.1 : trk.bpm;
      const Q = 60 / effectiveBpm; // quarter note
      const E = Q / 2; // eighth note

      // Step operates in 8th notes: 32 steps = 4 bars of 4/4
      const pos = stepRef.current % 32;
      const bar = Math.floor(pos / 8);
      const bPos = pos % 8; // 0..7 eighth-note slots in the bar

      // Gentle swing offset on off-beat eighth notes
      const isOffBeat = bPos % 2 === 1;
      const swingTime = t + (isOffBeat ? E * trk.swing : 0);

      // Comping Rhodes chords (on beat 1 and gentle syncopation on "and" of 2 / beat 3)
      if (bPos === 0) {
        rhodesChord(ac, master, trk.chords[bar], t, Q * 2.4, trk.chordVol);
      } else if ((trk.swing === 0 && bPos === 3) || (trk.swing > 0 && bPos === 5)) {
        rhodesChord(ac, master, trk.chords[bar], swingTime, Q * 1.5, trk.chordVol * 0.72);
      }

      // Walking upright bass on quarter notes (even 8th-note steps)
      if (bPos % 2 === 0) {
        const bassIdx = bar * 4 + bPos / 2;
        uprightBass(ac, master, trk.bass[bassIdx], t, Q * 0.92, trk.bassVol);
      }

      // Soft jazz brushes on ride pattern (beat 1, 2, "and" of 2, 3, 4)
      if (noiseBufRef.current) {
        if (bPos === 0 || bPos === 2 || bPos === 4 || bPos === 6) {
          softBrush(ac, master, noiseBufRef.current, t, trk.brushVol * (bPos === 2 || bPos === 6 ? 1.15 : 0.75));
        } else if (bPos === 3 || bPos === 7) {
          softBrush(ac, master, noiseBufRef.current, swingTime, trk.brushVol * 0.6);
        }
      }

      // Lyrical smooth lead phrase
      const melFreq = trk.melody[pos];
      if (melFreq > 0) {
        smoothJazzLead(ac, master, melFreq, swingTime, Q * 1.35, trk.melVol);
      }

      nextRef.current += E;
      stepRef.current++;
    }

    timerRef.current = setTimeout(schedule, 300);
  }, []);

  const start = useCallback(() => {
    if (started.current) return;
    started.current = true;

    const ac = new AudioContext();
    ctxRef.current = ac;

    // Pre-generate gentle soft noise buffer for jazz brushes
    const buf = ac.createBuffer(1, ac.sampleRate * 0.25, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }
    noiseBufRef.current = buf;

    // Warm lounge room delay
    const delay = ac.createDelay(1.0);
    delay.delayTime.value = 0.34;
    const fbGain = ac.createGain();
    fbGain.gain.value = 0.2;
    const dlpf = ac.createBiquadFilter();
    dlpf.type = "lowpass";
    dlpf.frequency.value = 1150;
    delay.connect(dlpf);
    dlpf.connect(fbGain);
    fbGain.connect(delay);

    // Warm master lowpass filter so it stays velvety and smooth
    const toneFilter = ac.createBiquadFilter();
    toneFilter.type = "lowpass";
    toneFilter.frequency.value = feverRef.current ? 3200 : 1950;
    filterRef.current = toneFilter;

    const analyser = ac.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.85;
    analyserRef.current = analyser;
    freqDataRef.current = new Uint8Array(analyser.frequencyBinCount);

    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 12;
    comp.ratio.value = 3;
    comp.attack.value = 0.015;
    comp.release.value = 0.3;
    toneFilter.connect(analyser);
    analyser.connect(comp);
    comp.connect(ac.destination);

    const master = ac.createGain();
    master.gain.value = muted ? 0 : musicVolume;
    masterRef.current = master;

    const dry = ac.createGain();
    dry.gain.value = 0.74;
    const wet = ac.createGain();
    wet.gain.value = 0.26;
    master.connect(dry);
    dry.connect(toneFilter);
    master.connect(delay);
    delay.connect(wet);
    wet.connect(toneFilter);

    nextRef.current = ac.currentTime + 0.05;
    schedule();
  }, [muted, musicVolume, schedule]);

  const selectTrack = useCallback((id: TrackId) => {
    setTrackId(id);
    trackIdRef.current = id;
    stepRef.current = 0;
    if (ctxRef.current) {
      nextRef.current = ctxRef.current.currentTime + 0.08;
    }
  }, []);

  useEffect(() => {
    const go = () => {
      start();
      window.removeEventListener("keydown", go);
      window.removeEventListener("pointerdown", go);
    };
    window.addEventListener("keydown", go, { once: true });
    window.addEventListener("pointerdown", go, { once: true });
    return () => {
      window.removeEventListener("keydown", go);
      window.removeEventListener("pointerdown", go);
    };
  }, [start]);

  useEffect(() => {
    const master = masterRef.current;
    const ac = ctxRef.current;
    if (!master || !ac) return;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.linearRampToValueAtTime(muted ? 0 : musicVolume, ac.currentTime + 0.3);
  }, [muted, musicVolume]);

  useEffect(() => {
    const filt = filterRef.current;
    const ac = ctxRef.current;
    if (!filt || !ac) return;
    filt.frequency.setTargetAtTime(state.feverActive ? 3200 : 1950, ac.currentTime, 0.35);
  }, [state.feverActive]);

  useEffect(() => {
    const onVis = () => {
      const ac = ctxRef.current;
      if (!ac) return;
      if (document.hidden) {
        ac.suspend().catch(() => {});
      } else {
        ac.resume().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      ctxRef.current?.close().catch(() => {});
    },
    []
  );

  const toggle = useCallback(() => setMuted((m) => !m), []);

  const getEnergy = useCallback((): number => {
    const analyser = analyserRef.current;
    const data = freqDataRef.current;
    if (!analyser || !data || muted) return 0;
    analyser.getByteFrequencyData(data as Uint8Array<ArrayBuffer>);
    let sum = 0;
    for (let i = 0; i < data.length; i++) sum += data[i];
    return Math.min(1, sum / (data.length * 140));
  }, [muted]);

  return {
    muted,
    toggle,
    trackId,
    selectTrack,
    musicVolume,
    setMusicVolume,
    getEnergy,
  };
}
