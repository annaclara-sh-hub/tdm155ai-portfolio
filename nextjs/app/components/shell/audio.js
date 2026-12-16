"use client";

// The archive's sound engine: one AudioContext for the whole site, one soundtrack per CD, crossfades between them,
// a global mute, and an analyser for the players' waveforms.
//
// Each CD's soundtrack.src (archive/cds.mjs) is a 30-second clip of a song in public/audio/. A CD whose src is null
// plays an original loop composed here, in code, at run time, instead.
//
// Browsers only allow sound after a user gesture, so nothing starts on page load: the click, tap or Enter that
// opens a CD calls unlock(), and a visitor who lands on a week page directly gets a play button.

const MUTE_KEY = "cd-archive-muted";
const VOLUME_KEY = "cd-archive-volume";
const FADE = 1.6;
const PREVIEW = 10; // a generated loop plays for ten seconds, fading out over the last OUTRO
const SONG = 30; // a song file (public/audio/, 30-second clips) plays all of its 30 seconds
const OUTRO = 1.5;

const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

function store(key, value) {
  try {
    if (value === undefined) return window.localStorage.getItem(key);
    window.localStorage.setItem(key, String(value));
  } catch {
    return null;
  }
  return null;
}

// ---------- instruments ----------

function env(gainNode, t, { attack = 0.005, peak = 0.3, decay = 0.2, sustain = 0, release = 0.1, dur = 0.2 }) {
  const g = gainNode.gain;
  g.setValueAtTime(0.0001, t);
  g.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  const s = Math.max(peak * sustain, 0.0001);
  g.exponentialRampToValueAtTime(s, t + attack + decay);
  g.setValueAtTime(s, t + Math.max(dur, attack + decay));
  g.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + decay) + release);
  return t + Math.max(dur, attack + decay) + release + 0.05;
}

function tone(ctx, out, t, freq, opts = {}) {
  const { type = "sine", cutoff = 8000, q = 0.7, detune = 0, sweep = 0, ...e } = opts;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (sweep) osc.frequency.exponentialRampToValueAtTime(Math.max(freq * sweep, 20), t + (e.dur || 0.2));
  osc.detune.value = detune;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = cutoff;
  filter.Q.value = q;
  const g = ctx.createGain();
  osc.connect(filter).connect(g).connect(out);
  const end = env(g, t, e);
  osc.start(t);
  osc.stop(end);
}

let noiseBuffer = null;
function noise(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuffer.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuffer;
}

function hiss(ctx, out, t, { type = "highpass", freq = 7000, q = 0.8, peak = 0.08, dur = 0.03, release = 0.04, attack = 0.002 } = {}) {
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx);
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  src.connect(f).connect(g).connect(out);
  const end = env(g, t, { attack, peak, decay: dur, sustain: 0.001, dur, release });
  src.start(t, Math.random() * 0.5);
  src.stop(end);
}

const kick = (ctx, out, t, peak = 0.7) => tone(ctx, out, t, 150, { type: "sine", sweep: 0.3, peak, attack: 0.002, decay: 0.18, dur: 0.18, release: 0.08 });
const hat = (ctx, out, t, peak = 0.05, open = false) => hiss(ctx, out, t, { peak, dur: open ? 0.12 : 0.02, release: open ? 0.1 : 0.03 });
const snare = (ctx, out, t, peak = 0.18) => {
  hiss(ctx, out, t, { type: "bandpass", freq: 1800, q: 0.6, peak, dur: 0.09, release: 0.08 });
  tone(ctx, out, t, 190, { type: "triangle", sweep: 0.6, peak: peak * 0.6, decay: 0.06, dur: 0.06, release: 0.04 });
};
const chord = (ctx, out, t, notes, opts) => notes.forEach((n, i) => tone(ctx, out, t, hz(n), { detune: (i - 1) * 4, ...opts }));

// ---------- the twelve loops (original, written for this site) ----------
// Each: { bpm, swing, steps: steps per bar (16ths), bars, play(ctx, bus, t, step, bar, sixteenth) }
// bus = { dry, wet } where wet goes through delay + reverb.

const loops = {
  1: { // dreamy electronic-pop: bright arpeggios, warm soft percussion
    bpm: 100, bars: 4,
    play(c, b, t, s, bar, d) {
      const prog = [[65, 69, 72, 76], [57, 60, 64, 67], [62, 65, 69, 72], [58, 62, 65, 69]][bar];
      const arp = [0, 1, 2, 3, 2, 1, 2, 3];
      if (s % 2 === 0) tone(c, b.wet, t, hz(prog[arp[(s / 2) % 8]] + 12), { type: "triangle", peak: 0.07, decay: 0.25, dur: 0.1, release: 0.3, cutoff: 3500 });
      if (s === 0) chord(c, b.wet, t, prog, { type: "sine", peak: 0.05, attack: 0.4, decay: 0.6, sustain: 0.7, dur: d * 14, release: 0.8 });
      if (s === 0 || s === 8) kick(c, b.dry, t, 0.45);
      if (s % 4 === 2) hat(c, b.dry, t, 0.03);
      if (s === 0) tone(c, b.dry, t, hz(prog[0] - 24), { type: "sine", peak: 0.25, decay: 0.3, sustain: 0.5, dur: d * 6, release: 0.2 });
    },
  },
  2: { // playful electronic: funky square bass, blips, retro game chirps
    bpm: 112, bars: 2,
    play(c, b, t, s, bar, d) {
      const bass = [36, null, 36, 48, null, 36, null, 43, 36, null, 46, null, 36, 48, null, 43];
      if (bass[s] != null) tone(c, b.dry, t, hz(bass[s] + (bar ? 5 : 0)), { type: "square", cutoff: 900, q: 6, peak: 0.08, decay: 0.12, dur: d * 0.8, release: 0.05 });
      if (s === 4 || s === 12) { snare(c, b.dry, t, 0.12); chord(c, b.wet, t, bar ? [65, 69, 72] : [60, 64, 67], { type: "square", cutoff: 2400, peak: 0.025, decay: 0.08, dur: 0.05, release: 0.05 }); }
      if (s % 4 === 0) kick(c, b.dry, t, 0.5);
      if (s % 2 === 1) hat(c, b.dry, t, 0.025);
      if (bar === 1 && s === 14) tone(c, b.wet, t, hz(84), { type: "square", sweep: 2, peak: 0.03, decay: 0.08, dur: 0.08, release: 0.05 });
    },
  },
  3: { // warm understated instrumental: soft electric-piano chords, brushed time, walking bass
    bpm: 84, bars: 4, swing: 0.16,
    play(c, b, t, s, bar, d) {
      const prog = [[62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71], [57, 61, 64, 67]][bar];
      const walk = [[38, 41, 45, 48], [43, 47, 50, 49], [36, 40, 43, 47], [45, 44, 43, 42]][bar];
      if (s % 4 === 0) tone(c, b.dry, t, hz(walk[s / 4]), { type: "sine", peak: 0.22, decay: 0.3, sustain: 0.3, dur: d * 3, release: 0.1 });
      if (s === 0 || s === 7) chord(c, b.wet, t, prog, { type: "sine", peak: 0.045, attack: 0.01, decay: 0.9, sustain: 0.25, dur: d * 5, release: 0.6, cutoff: 2200 });
      if (s % 4 === 0 || s % 4 === 3) hiss(c, b.dry, t, { type: "bandpass", freq: 4500, q: 0.5, peak: 0.02, dur: 0.08, release: 0.1, attack: 0.02 });
    },
  },
  4: { // disco: four on the floor, octave bass, open hats, string stabs
    bpm: 120, bars: 2,
    play(c, b, t, s, bar, d) {
      const root = bar ? 41 : 45;
      if (s % 4 === 0) kick(c, b.dry, t, 0.65);
      if (s % 4 === 2) hat(c, b.dry, t, 0.05, true);
      if (s === 4 || s === 12) snare(c, b.dry, t, 0.12);
      if (s % 2 === 0) tone(c, b.dry, t, hz(root + (s % 4 === 2 ? 12 : 0)), { type: "sawtooth", cutoff: 700, q: 3, peak: 0.07, decay: 0.12, dur: d * 0.7, release: 0.05 });
      if (s === 3 || s === 11) chord(c, b.wet, t, bar ? [65, 69, 72, 76] : [69, 72, 76, 79], { type: "sawtooth", cutoff: 3000, peak: 0.022, attack: 0.01, decay: 0.15, sustain: 0.4, dur: d * 1.5, release: 0.25 });
    },
  },
  5: { // laid-back funk / instrumental hip-hop: lazy boom-bap, mellow chords
    bpm: 88, bars: 2, swing: 0.2,
    play(c, b, t, s, bar, d) {
      if (s === 0 || s === 10) kick(c, b.dry, t, 0.6);
      if (s === 4 || s === 12) snare(c, b.dry, t, 0.16);
      if (s % 2 === 0) hat(c, b.dry, t, 0.025);
      if (s === 0) chord(c, b.wet, t, bar ? [60, 63, 67, 70] : [58, 62, 65, 69], { type: "triangle", peak: 0.04, attack: 0.05, decay: 0.8, sustain: 0.4, dur: d * 12, release: 0.5, cutoff: 1800 });
      const bl = [34, null, null, 34, null, null, 41, null, 34, null, 46, null, null, 41, 39, null];
      if (bl[s] != null) tone(c, b.dry, t, hz(bl[s] + (bar ? 2 : 0)), { type: "sine", peak: 0.25, decay: 0.2, sustain: 0.4, dur: d * 1.2, release: 0.08 });
    },
  },
  6: { // experimental synth-pop: sequenced arps through a sweeping filter
    bpm: 108, bars: 4,
    play(c, b, t, s, bar, d) {
      const seq = [60, 67, 72, 67, 63, 70, 75, 70];
      const shift = [0, -4, 3, -2][bar];
      const sweep = 600 + 2600 * (0.5 + 0.5 * Math.sin((bar * 16 + s) / 10));
      tone(c, b.wet, t, hz(seq[s % 8] + shift), { type: "square", cutoff: sweep, q: 8, peak: 0.035, decay: 0.08, dur: d * 0.5, release: 0.05 });
      if (s % 4 === 0) kick(c, b.dry, t, 0.5);
      if (s === 4 || s === 12) hiss(c, b.dry, t, { type: "bandpass", freq: 1200, q: 1, peak: 0.12, dur: 0.05, release: 0.12 });
      if (s === 0) tone(c, b.dry, t, hz(36 + shift), { type: "sawtooth", cutoff: 400, peak: 0.12, attack: 0.02, decay: 0.4, sustain: 0.6, dur: d * 14, release: 0.2 });
    },
  },
  7: { // rhythm-driven: tight bass, claps, plucky stabs that land on the cut
    bpm: 124, bars: 2,
    play(c, b, t, s, bar, d) {
      if (s % 4 === 0) kick(c, b.dry, t, 0.65);
      if (s === 4 || s === 12) { hiss(c, b.dry, t, { type: "bandpass", freq: 1500, q: 1.2, peak: 0.14, dur: 0.04, release: 0.1 }); }
      hat(c, b.dry, t, s % 2 ? 0.035 : 0.015);
      const bl = [null, 40, null, 40, null, 40, 43, null, null, 40, null, 40, 47, null, 45, null];
      if (bl[s] != null) tone(c, b.dry, t, hz(bl[s] - (bar ? 2 : 0)), { type: "sawtooth", cutoff: 600, q: 4, peak: 0.08, decay: 0.08, dur: d * 0.6, release: 0.04 });
      if (s === 6 || s === 14) chord(c, b.wet, t, [64, 67, 71], { type: "triangle", peak: 0.04, decay: 0.12, dur: 0.06, release: 0.2 });
    },
  },
  8: { // mellow late-night: soft pad, plucked chord tones, no drums
    bpm: 72, bars: 4,
    play(c, b, t, s, bar, d) {
      const prog = [[60, 64, 67, 71], [57, 60, 64, 67], [65, 69, 72, 76], [62, 65, 69, 72]][bar];
      if (s === 0) chord(c, b.wet, t, prog.map((n) => n - 12), { type: "triangle", peak: 0.035, attack: 1.2, decay: 1, sustain: 0.8, dur: d * 15, release: 1.5, cutoff: 1200 });
      const pick = [0, null, 2, null, 1, null, 3, 2, null, 0, null, 2, 3, null, 1, null];
      if (pick[s] != null) tone(c, b.wet, t, hz(prog[pick[s]]), { type: "triangle", peak: 0.05, decay: 0.6, dur: 0.1, release: 0.6, cutoff: 2500 });
      if (s === 8) hiss(c, b.dry, t, { type: "lowpass", freq: 900, peak: 0.01, dur: 0.3, release: 0.3, attack: 0.1 });
    },
  },
  9: { // dramatic reality-TV: drone, orchestral stabs, EDM pulse, suspense
    bpm: 128, bars: 4,
    play(c, b, t, s, bar, d) {
      if (s === 0 && bar % 2 === 0) tone(c, b.wet, t, hz(33), { type: "sawtooth", cutoff: 300, peak: 0.12, attack: 0.5, decay: 1, sustain: 0.8, dur: d * 28, release: 1 });
      if (s % 2 === 1) hat(c, b.dry, t, 0.03);
      if (bar === 3 && (s === 0 || s === 3 || s === 6)) { chord(c, b.wet, t, [57, 60, 64, 69], { type: "sawtooth", cutoff: 2500, peak: 0.04, decay: 0.3, dur: 0.15, release: 0.5 }); kick(c, b.dry, t, 0.8); }
      if (bar < 3 && s % 4 === 0) kick(c, b.dry, t, 0.45);
      if (s % 4 === 2) tone(c, b.dry, t, hz(bar === 2 ? 46 : 45), { type: "square", cutoff: 500, peak: 0.05, decay: 0.08, dur: d * 0.6, release: 0.04 });
      if (bar === 1 && s === 8) tone(c, b.wet, t, hz(76), { type: "sine", peak: 0.05, attack: 0.02, decay: 0.5, dur: d * 6, release: 0.6, sweep: 0.97 });
    },
  },
  10: { // ambient modular: random pentatonic pings in long echoes, a drone
    bpm: 90, bars: 4,
    play(c, b, t, s, bar, d) {
      if (s === 0 && bar === 0) tone(c, b.wet, t, hz(36), { type: "sine", peak: 0.12, attack: 2, decay: 2, sustain: 0.8, dur: d * 60, release: 2 });
      const scale = [60, 63, 65, 67, 70, 72, 75];
      if (Math.random() < 0.28) tone(c, b.wet, t, hz(scale[Math.floor(Math.random() * scale.length)] + (Math.random() < 0.3 ? 12 : 0)), { type: Math.random() < 0.5 ? "sine" : "triangle", peak: 0.05, decay: 0.4, dur: 0.05, release: 0.8 });
      if (s % 8 === 4 && Math.random() < 0.5) hiss(c, b.wet, t, { type: "bandpass", freq: 3000 + Math.random() * 4000, q: 8, peak: 0.02, dur: 0.2, release: 0.3, attack: 0.1 });
    },
  },
  11: { // chiptune: square lead, triangle bass, noise drums
    bpm: 140, bars: 4,
    play(c, b, t, s, bar, d) {
      const mel = [[72, null, 76, 79, 76, null, 72, null, 74, null, 77, 81, 79, null, 77, null], [76, null, 79, 84, 83, null, 79, null, 81, 79, 77, null, 74, null, 72, null]][bar % 2];
      if (mel[s] != null) tone(c, b.dry, t, hz(mel[s] - (bar >= 2 ? 3 : 0)), { type: "square", cutoff: 6000, peak: 0.035, decay: 0.05, sustain: 0.6, dur: d * 0.8, release: 0.03 });
      if (s % 2 === 0) tone(c, b.dry, t, hz((bar >= 2 ? 45 : 48) + (s % 4 === 2 ? 12 : 0)), { type: "triangle", peak: 0.14, decay: 0.05, sustain: 0.6, dur: d * 0.8, release: 0.02 });
      if (s % 8 === 0) kick(c, b.dry, t, 0.45);
      if (s % 8 === 4) hiss(c, b.dry, t, { type: "highpass", freq: 2000, peak: 0.08, dur: 0.05, release: 0.04 });
      if (s % 2 === 1) hat(c, b.dry, t, 0.02);
    },
  },
  12: { // minimal piano and ambient electronics, slowly building
    bpm: 66, bars: 8,
    play(c, b, t, s, bar, d) {
      const notes = [[64, 67, 71], [62, 65, 69], [60, 64, 67], [59, 62, 67]][bar % 4];
      if (s === 0) tone(c, b.wet, t, hz(notes[0] - 24), { type: "sine", peak: 0.09, attack: 1.5, decay: 1, sustain: 0.9, dur: d * 15, release: 2 });
      if (s === 0 || s === 6 || (bar >= 4 && s === 11)) tone(c, b.wet, t, hz(notes[(s / 3 + bar) % 3 | 0] + 12), { type: "sine", peak: 0.08, attack: 0.005, decay: 1.6, dur: 0.1, release: 1.6, cutoff: 3000 });
      if (bar >= 4 && s % 4 === 0) tone(c, b.wet, t, hz(notes[2] + 24), { type: "sine", peak: 0.012, attack: 0.3, decay: 0.4, dur: 0.3, release: 0.8 });
      if (bar === 7 && s === 8) hiss(c, b.wet, t, { type: "lowpass", freq: 600, peak: 0.02, dur: 1.2, release: 1, attack: 0.6 });
    },
  },
};

function impulse(ctx, seconds = 2.4) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  return buf;
}

// ---------- the engine ----------

class Engine {
  constructor() {
    this.ctx = null;
    this.track = null; // { n, gain, stop, title, composer }
    this.listeners = new Set();
    this.muted = false;
    this.volume = 0.8;
    this.wanted = null; // the CD that should be playing once sound is allowed
    if (typeof window !== "undefined") {
      this.muted = store(MUTE_KEY) === "1";
      const v = parseFloat(store(VOLUME_KEY));
      if (!Number.isNaN(v)) this.volume = Math.min(1, Math.max(0, v));
    }
  }

  get unlocked() {
    return !!this.ctx && this.ctx.state === "running";
  }

  state() {
    return { unlocked: this.unlocked, playing: !!this.track, n: this.track?.n ?? null, muted: this.muted, volume: this.volume, startedAt: this.track?.startedAt ?? 0, length: this.track?.length ?? 0 };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.state());
    return () => this.listeners.delete(fn);
  }

  emit() {
    const s = this.state();
    this.listeners.forEach((fn) => fn(s));
  }

  // Call from a user gesture.
  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.out = this.ctx.createGain();
      this.out.gain.value = this.muted ? 0 : this.volume;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 512;
      this.out.connect(this.analyser).connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") this.ctx.resume().then(() => this.emit());
    this.emit();
  }

  // Start (or crossfade to) a CD's soundtrack. Without a prior gesture it just remembers the wish.
  play(cd) {
    this.wanted = cd;
    if (!this.ctx) return this.emit();
    if (this.track?.n === cd.n) return;
    this.stop(FADE);
    const track = cd.soundtrack?.src ? this.fileTrack(cd) : this.loopTrack(cd);
    const length = cd.soundtrack?.src ? SONG : PREVIEW;
    track.length = length;
    track.timer = setTimeout(() => {
      if (this.track !== track) return;
      this.wanted = null;
      this.stop(OUTRO);
    }, (length - OUTRO) * 1000);
    this.track = track;
    this.emit();
  }

  toggle(cd) {
    if (this.track && this.track.n === cd.n) {
      this.wanted = null;
      this.stop(0.5);
    } else {
      this.unlock();
      this.play(cd);
    }
  }

  stop(fade = FADE) {
    const old = this.track;
    this.track = null;
    if (old) clearTimeout(old.timer);
    if (old && this.ctx) {
      const now = this.ctx.currentTime;
      old.gain.gain.cancelScheduledValues(now);
      old.gain.gain.setValueAtTime(old.gain.gain.value, now);
      old.gain.gain.linearRampToValueAtTime(0, now + fade);
      setTimeout(() => old.stop(), fade * 1000 + 100);
    }
    this.emit();
  }

  setMuted(muted) {
    this.muted = muted;
    store(MUTE_KEY, muted ? "1" : "0");
    if (this.ctx) this.out.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.08);
    this.emit();
  }

  setVolume(volume) {
    this.volume = volume;
    store(VOLUME_KEY, volume);
    if (this.ctx && !this.muted) this.out.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.05);
    this.emit();
  }

  levels(array) {
    if (!this.analyser) return false;
    this.analyser.getByteTimeDomainData(array);
    return true;
  }

  elapsed() {
    if (!this.track || !this.ctx) return 0;
    return this.ctx.currentTime - this.track.startedAt;
  }

  makeGain() {
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + FADE);
    gain.connect(this.out);
    return gain;
  }

  fileTrack(cd) {
    const gain = this.makeGain();
    const element = new Audio(cd.soundtrack.src);
    if (cd.soundtrack.start) element.currentTime = cd.soundtrack.start; // start: seconds into the song
    element.crossOrigin = "anonymous";
    const source = this.ctx.createMediaElementSource(element);
    source.connect(gain);
    element.play().catch(() => {});
    return {
      n: cd.n, gain, element, startedAt: this.ctx.currentTime, length: 0,
      stop: () => { element.pause(); source.disconnect(); gain.disconnect(); },
    };
  }

  // The reverb only serves the generated loops. Its impulse is a few hundred thousand random samples, so it is built
  // the first time a loop needs it rather than inside the click that opens a CD (where it held up the first frame of
  // the opening animation).
  reverbBus() {
    if (!this.reverb) {
      this.reverb = this.ctx.createConvolver();
      this.reverb.buffer = impulse(this.ctx);
      const reverbGain = this.ctx.createGain();
      reverbGain.gain.value = 0.35;
      this.reverb.connect(reverbGain).connect(this.out);
    }
    return this.reverb;
  }

  loopTrack(cd) {
    const ctx = this.ctx;
    const loop = loops[cd.n] || loops[1];
    const gain = this.makeGain();
    const dry = ctx.createGain();
    dry.connect(gain);
    const wet = ctx.createGain();
    const delay = ctx.createDelay(2);
    delay.delayTime.value = (60 / loop.bpm) * 0.75;
    const feedback = ctx.createGain();
    feedback.gain.value = cd.n === 10 ? 0.55 : 0.32;
    wet.connect(gain);
    wet.connect(delay);
    delay.connect(feedback).connect(delay);
    delay.connect(gain);
    const send = ctx.createGain();
    send.gain.value = 0.6;
    wet.connect(send).connect(this.reverbBus());
    const sixteenth = 60 / loop.bpm / 4;
    let next = ctx.currentTime + 0.08;
    let step = 0;
    const bars = loop.bars || 4;
    const tick = () => {
      while (next < ctx.currentTime + 0.15) {
        const s = step % 16;
        const bar = Math.floor(step / 16) % bars;
        const swing = loop.swing && s % 2 === 1 ? sixteenth * loop.swing : 0;
        try { loop.play(ctx, { dry, wet }, next + swing, s, bar, sixteenth); } catch { /* one bad note shouldn't stop the loop */ }
        next += sixteenth;
        step++;
      }
    };
    tick();
    const timer = setInterval(tick, 25);
    return {
      n: cd.n, gain, startedAt: ctx.currentTime, length: sixteenth * 16 * bars,
      stop: () => { clearInterval(timer); setTimeout(() => { gain.disconnect(); }, 3000); },
    };
  }
}

let engine = null;
export function getEngine() {
  if (!engine) engine = new Engine();
  return engine;
}
