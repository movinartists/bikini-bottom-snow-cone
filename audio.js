// Web Audio API Beat Synthesizer for Bikini Bottom Snow Cone 3D Cover-Flow Player
// Synthesizes 5 distinct, musical demo beat loops with zero external audio files.

export const BEAT_TRACKS = [
  {
    id: "sodium-streetlights",
    artistSlug: "soraia-vance",
    artistName: "Soraia Vance",
    title: "Sodium Streetlights",
    style: "Late-Night R&B",
    bpm: 86,
    durationSec: 32,
    accent: "#D9381E",
    accentAlt: "#FFB81C",
    year: "2026",
    city: "Providence, RI",
    badge: "EXAMPLE DROP · 01",
    coverPattern: "rings",
    description: "Warm Rhodes minor-9th chords, analog sub-bass, and swung rimshot groove."
  },
  {
    id: "blackstone-concrete",
    artistSlug: "kilo-401",
    artistName: "Kilo 401",
    title: "Blackstone Concrete",
    style: "Boom-Bap",
    bpm: 92,
    durationSec: 32,
    accent: "#FFB81C",
    accentAlt: "#D9381E",
    year: "2026",
    city: "Pawtucket, RI",
    badge: "EXAMPLE DROP · 02",
    coverPattern: "slash",
    description: "Dusty 90s boom-bap drums, choppy jazz stabs, and heavyweight bassline."
  },
  {
    id: "low-tide-telemetry",
    artistSlug: "the-glass-harbor",
    artistName: "The Glass Harbor",
    title: "Low Tide Telemetry",
    style: "Indie Synth",
    bpm: 112,
    durationSec: 32,
    accent: "#1FB6AA",
    accentAlt: "#9A2FB5",
    year: "2026",
    city: "Newport, RI",
    badge: "EXAMPLE DROP · 03",
    coverPattern: "grid",
    description: "Shimmering chorus synth arpeggios over a driving coastal indie pulse."
  },
  {
    id: "calor-401",
    artistSlug: "miel-and-static",
    artistName: "Miel & Static",
    title: "Calor 401",
    style: "Lo-Fi Rhodes / Afro",
    bpm: 104,
    durationSec: 32,
    accent: "#F5A623",
    accentAlt: "#1FB6AA",
    year: "2026",
    city: "Cranston, RI",
    badge: "EXAMPLE DROP · 04",
    coverPattern: "waves",
    description: "Syncopated log-drum bounce, sunlit lo-fi Rhodes chords, and crisp percussion."
  },
  {
    id: "substation-09",
    artistSlug: "dante-marrow",
    artistName: "Dante Marrow",
    title: "Substation 09",
    style: "Dark Trap 808",
    bpm: 134,
    durationSec: 32,
    accent: "#9A2FB5",
    accentAlt: "#D9381E",
    year: "2026",
    city: "Providence, RI",
    badge: "EXAMPLE DROP · 05",
    coverPattern: "prism",
    description: "Gliding 808 subs, rapid-fire trap hi-hat rolls, and eerie metallic bells."
  }
];

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

export class BeatEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.noiseBuffer = null;
    this.trackIndex = 0;
    this.isPlaying = false;
    this.isMuted = false;
    this.step = 0;
    this.timerId = null;
    this.nextStepTime = 0;
    this.elapsedSec = 0;
    this.lastTickWall = 0;
    this.listeners = new Set();
    this.freqData = new Uint8Array(32);
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    const state = this.getState();
    this.listeners.forEach(fn => fn(state));
  }

  getState() {
    const track = BEAT_TRACKS[this.trackIndex];
    return {
      trackIndex: this.trackIndex,
      track,
      isPlaying: this.isPlaying,
      isMuted: this.isMuted,
      elapsedSec: this.elapsedSec,
      durationSec: track.durationSec,
      progress: Math.min(1, this.elapsedSec / track.durationSec)
    };
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.72;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.76;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      // Pre-generate 1s white noise buffer for snares/hats
      const sr = this.ctx.sampleRate;
      this.noiseBuffer = this.ctx.createBuffer(1, sr, sr);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < sr; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  setTrack(index, autoPlay = false) {
    const len = BEAT_TRACKS.length;
    this.trackIndex = ((index % len) + len) % len;
    this.step = 0;
    this.elapsedSec = 0;
    if (autoPlay) {
      this.play(this.trackIndex);
    } else {
      this.emit();
    }
  }

  play(index = this.trackIndex) {
    this.ensureContext();
    const len = BEAT_TRACKS.length;
    const nextIdx = ((index % len) + len) % len;
    if (nextIdx !== this.trackIndex) {
      this.trackIndex = nextIdx;
      this.step = 0;
      this.elapsedSec = 0;
    }
    if (!this.isPlaying) {
      this.isPlaying = true;
      this.nextStepTime = this.ctx.currentTime + 0.04;
      this.lastTickWall = performance.now();
      this.scheduler();
    }
    this.emit();
  }

  pause() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.emit();
  }

  toggle() {
    if (this.isPlaying) this.pause();
    else this.play(this.trackIndex);
  }

  next() {
    this.setTrack(this.trackIndex + 1, this.isPlaying);
  }

  prev() {
    this.setTrack(this.trackIndex - 1, this.isPlaying);
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.72, this.ctx.currentTime, 0.02);
    }
    this.emit();
  }

  seek(ratio) {
    const track = BEAT_TRACKS[this.trackIndex];
    const clamped = Math.max(0, Math.min(1, ratio));
    this.elapsedSec = clamped * track.durationSec;
    this.step = Math.floor((clamped * 64)) % 64;
    this.emit();
  }

  scheduler() {
    if (!this.isPlaying || !this.ctx) return;
    const nowWall = performance.now();
    const dt = (nowWall - this.lastTickWall) / 1000;
    this.lastTickWall = nowWall;
    const track = BEAT_TRACKS[this.trackIndex];
    this.elapsedSec = (this.elapsedSec + dt) % track.durationSec;

    const stepDur = (60 / track.bpm) / 4; // 16th note
    while (this.nextStepTime < this.ctx.currentTime + 0.12) {
      this.triggerStep(this.trackIndex, this.step, this.nextStepTime, stepDur);
      this.nextStepTime += stepDur;
      this.step = (this.step + 1) % 64;
    }
    this.timerId = setTimeout(() => this.scheduler(), 35);
  }

  // --- Synth Primitives ---
  kick(t, pitchStart = 140, pitchEnd = 42, dur = 0.24, gainVal = 0.65) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(pitchStart, t);
    osc.frequency.exponentialRampToValueAtTime(pitchEnd, t + 0.065);
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  sub808(t, midi, dur = 0.42, gainVal = 0.55) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const freq = midiToFreq(midi);
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 1.8, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.04);
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  snare(t, dur = 0.16, gainVal = 0.34, toneFreq = 190) {
    // Noise burst
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1100;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(gainVal, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(hp);
    hp.connect(ng);
    ng.connect(this.masterGain);
    src.start(t);
    src.stop(t + dur + 0.01);

    // Snare body
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(toneFreq, t);
    osc.frequency.exponentialRampToValueAtTime(toneFreq * 0.6, t + 0.08);
    og.gain.setValueAtTime(gainVal * 0.55, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(og);
    og.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  hat(t, dur = 0.055, gainVal = 0.13) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 6800;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.masterGain);
    src.start(t);
    src.stop(t + dur + 0.01);
  }

  chord(t, midis, dur = 0.9, type = "triangle", gainVal = 0.12, filterHz = 1400) {
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(filterHz, t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(320, filterHz * 0.45), t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    lp.connect(g);
    g.connect(this.masterGain);

    for (const m of midis) {
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = midiToFreq(m);
      osc.connect(lp);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    }
  }

  note(t, midi, dur = 0.22, type = "sawtooth", gainVal = 0.12, filterHz = 1800) {
    const osc = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(midiToFreq(midi), t);
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(filterHz, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  triggerStep(trackIdx, step, t, stepDur) {
    const s = step % 16;
    const bar = Math.floor(step / 16);

    if (trackIdx === 0) {
      // 0: Late-Night R&B (86 BPM) — Soraia Vance
      const swing = (s % 2 === 1) ? stepDur * 0.14 : 0;
      const ts = t + swing;
      if (s === 0 || s === 7 || s === 10) this.kick(ts, 120, 38, 0.28, 0.56);
      if (s === 4 || s === 12) this.snare(ts, 0.13, 0.24, 240);
      if (s % 2 === 0 || s === 15) this.hat(ts, 0.045, s % 4 === 0 ? 0.11 : 0.06);
      const chords = [
        [53, 57, 60, 64, 67], // Fmaj9
        [50, 53, 57, 60, 64], // Dm9
        [48, 52, 55, 59, 62], // Cmaj9
        [45, 48, 52, 55, 59]  // Am9
      ];
      if (s === 0) {
        this.chord(ts, chords[bar], stepDur * 11, "triangle", 0.11, 1300);
        this.sub808(ts, chords[bar][0] - 12, stepDur * 8, 0.38);
      }
      if (s === 10) this.chord(ts, chords[bar], stepDur * 4, "sine", 0.08, 1000);
    } else if (trackIdx === 1) {
      // 1: Boom-Bap (92 BPM) — Kilo 401
      const swing = (s % 2 === 1) ? stepDur * 0.18 : 0;
      const ts = t + swing;
      if (s === 0 || s === 6 || s === 10 || (bar === 3 && s === 11)) this.kick(ts, 155, 44, 0.22, 0.72);
      if (s === 4 || s === 12) this.snare(ts, 0.17, 0.4, 185);
      if (s % 2 === 0) this.hat(ts, 0.05, s % 4 === 2 ? 0.14 : 0.08);
      const stabs = [
        [55, 58, 62, 65], // Gm7
        [53, 57, 60, 63], // F7
        [51, 55, 58, 62], // Ebmaj7
        [50, 53, 57, 60]  // Dm7
      ];
      if (s === 0 || s === 6) this.chord(ts, stabs[bar], stepDur * 3.5, "sawtooth", 0.08, 950);
      if (s === 0 || s === 10) this.note(ts, stabs[bar][0] - 12, stepDur * 3.5, "triangle", 0.28, 420);
    } else if (trackIdx === 2) {
      // 2: Indie Synth (112 BPM) — The Glass Harbor
      if (s % 4 === 0) this.kick(t, 130, 46, 0.19, 0.54);
      if (s === 4 || s === 12) this.snare(t, 0.15, 0.28, 210);
      if (s % 2 === 1) this.hat(t, 0.07, 0.12);
      const roots = [48, 45, 41, 43]; // C, A, F, G
      const arpOffsets = [12, 16, 19, 23, 24, 19, 16, 14];
      const root = roots[bar];
      if (s % 2 === 0) {
        const arpNote = root + arpOffsets[(s / 2) % arpOffsets.length];
        this.note(t, arpNote, stepDur * 1.9, "sawtooth", 0.085, 2200);
        this.note(t, root, stepDur * 1.8, "triangle", 0.18, 520);
      }
      if (s === 0) this.chord(t, [root + 12, root + 16, root + 19, root + 23], stepDur * 14, "triangle", 0.075, 1600);
    } else if (trackIdx === 3) {
      // 3: Lo-Fi Rhodes / Afrobeats (104 BPM) — Miel & Static
      if (s === 0 || s === 6 || s === 8 || s === 14) this.kick(t, 135, 48, 0.18, 0.55);
      if (s === 3 || s === 11) this.snare(t, 0.09, 0.22, 310); // rimshot bounce
      if (s % 2 === 0) this.hat(t, 0.04, s % 4 === 0 ? 0.1 : 0.06);
      const chords = [
        [52, 56, 59, 63], // Emaj7
        [49, 52, 56, 59], // C#m7
        [45, 49, 52, 56], // Amaj7
        [47, 51, 54, 57]  // B7
      ];
      if (s === 0 || s === 10) this.chord(t, chords[bar], stepDur * 5, "sine", 0.13, 1500);
      // Log drum bass pattern
      if (s === 0 || s === 6 || s === 12) this.sub808(t, chords[bar][0] - 12, stepDur * 2.5, 0.42);
    } else {
      // 4: Dark Trap 808 (134 BPM) — Dante Marrow
      const bassNotes = [36, 36, 39, 34]; // C2, C2, Eb2, Bb1
      if (s === 0 || s === 6 || s === 10) {
        this.kick(t, 150, 40, 0.18, 0.62);
        this.sub808(t, bassNotes[bar], stepDur * 5.2, 0.52);
      }
      if (s === 8) this.snare(t, 0.14, 0.36, 230);
      // Trap hi-hat rolls
      this.hat(t, 0.035, s % 2 === 0 ? 0.12 : 0.07);
      if (s === 13 || s === 14) {
        this.hat(t + stepDur * 0.33, 0.025, 0.08);
        this.hat(t + stepDur * 0.66, 0.025, 0.09);
      }
      const bells = [72, 75, 79, 74, 70, 72, 75, 79];
      if (s % 4 === 0) {
        this.note(t, bells[(bar * 2 + (s / 4)) % bells.length], stepDur * 3.8, "triangle", 0.08, 2800);
      }
    }
  }

  getVisualizerBars(barCount = 24) {
    const out = new Array(barCount).fill(0.14);
    if (this.isPlaying && this.analyser) {
      this.analyser.getByteFrequencyData(this.freqData);
      for (let i = 0; i < barCount; i++) {
        const bin = Math.floor((i / barCount) * (this.freqData.length * 0.85));
        const val = (this.freqData[bin] || 0) / 255;
        out[i] = Math.max(0.14, Math.min(1, val * 1.15));
      }
    } else {
      const t = performance.now() / 700;
      for (let i = 0; i < barCount; i++) {
        out[i] = 0.16 + 0.1 * Math.abs(Math.sin(t + i * 0.45));
      }
    }
    return out;
  }
}

export const beatEngine = new BeatEngine();
