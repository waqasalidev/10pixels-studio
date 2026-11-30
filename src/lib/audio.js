/**
 * Site audio. Everything is synthesised with the Web Audio API, so there are no
 * audio files, licences or downloads: a slow ambient pad, soft UI ticks and a whoosh.
 * Optional: drop your own loop at /public/audio/ambient.mp3 and it replaces the pad.
 */
const KEY = 'tp-sound';
let ctx = null;
let master = null;
let compressor = null;
let padGain = null;
let filter = null;
let noiseBuffer = null;
let lastIntensity = -1;
let padOscs = [];
let currentMood = 'hero';
let on = false;

const MOODS = {
  space: { freqs: [55.00, 82.41, 123.47, 164.81], cutoff: 420 },       // A1, E2, B2, E3 (deep cosmic)
  hero: { freqs: [65.41, 98.00, 130.81, 155.56], cutoff: 500 },        // C2, G2, C3, Eb3 (warm studio)
  showreel: { freqs: [87.31, 130.81, 155.56, 196.00], cutoff: 760 },   // F2, C3, Eb3, G3 (cinematic)
  shutter: { freqs: [103.83, 130.81, 155.56, 196.00], cutoff: 620 },   // Ab2, C3, Eb3, G3 (darkroom)
  studio: { freqs: [77.78, 116.54, 155.56, 174.61], cutoff: 840 },     // Eb2, Bb2, Eb3, F3 (3D lounge)
  projects: { freqs: [73.42, 110.00, 146.83, 185.00], cutoff: 720 },   // D2, A2, D3, F#3 (gallery)
  services: { freqs: [82.41, 123.47, 164.81, 207.65], cutoff: 680 },   // E2, B2, E3, G#3 (crisp craft)
  insights: { freqs: [98.00, 146.83, 185.00, 220.00], cutoff: 560 },   // G2, D3, F#3, A3 (editorial calm)
  careers: { freqs: [110.00, 164.81, 207.65, 246.94], cutoff: 790 },   // A2, E3, G#3, B3 (hopeful)
  recognition: { freqs: [130.81, 164.81, 196.00, 246.94], cutoff: 880 }, // C3, E3, G3, B3 (shimmer)
  privacy: { freqs: [61.74, 92.50, 123.47, 146.83], cutoff: 400 },     // B1, F#2, B2, D3 (minimal)
  work: { freqs: [98.00, 130.81, 146.83, 196.00], cutoff: 580 },       // G2, C3, D3, G3 (open resolve)
};

function build() {
  const AC = window.AudioContext || window.webkitAudioContext;
  // 'playback' gives a larger audio buffer so 3D/scroll work does not cause underruns or crackling
  ctx = new AC({ latencyHint: 'playback' });

  compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -14;
  compressor.knee.value = 18;
  compressor.ratio.value = 6;
  compressor.attack.value = 0.005;
  compressor.release.value = 0.2;
  compressor.connect(ctx.destination);

  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(compressor);

  filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 500;
  filter.Q.value = 0.7;
  padGain = ctx.createGain();
  padGain.gain.value = 0.14;
  filter.connect(padGain);
  padGain.connect(master);

  // pre-generate 1s white noise buffer once to avoid main-thread allocation on whoosh/shutter
  const noiseLen = ctx.sampleRate;
  noiseBuffer = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
  const nd = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseLen; i++) nd[i] = Math.random() * 2 - 1;

  // chord: 4 voices, each pair detuned for width; frequencies glide smoothly per section mood
  padOscs = [];
  MOODS.hero.freqs.forEach((f, i) => {
    [-6, 6].forEach((det) => {
      const o = ctx.createOscillator();
      o.type = i % 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      o.detune.value = det;
      const g = ctx.createGain();
      g.gain.value = 0.18;
      o.connect(g);
      g.connect(filter);
      o.start();
      padOscs.push({ osc: o, voice: i });
    });
  });

  // slow breathing on the filter via detune (cents) so it never fights intensity() frequency automation
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 350;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.detune);
  lfo.start();

  // optional user-supplied loop replaces the synth pad
  fetch('/audio/ambient.mp3', { method: 'HEAD' })
    .then((r) => {
      if (!r.ok || !(r.headers.get('content-type') || '').includes('audio')) return;
      const el = new Audio('/audio/ambient.mp3');
      el.loop = true;
      const src = ctx.createMediaElementSource(el);
      const g = ctx.createGain();
      g.gain.value = 0.7;
      src.connect(g);
      g.connect(master);
      padGain.gain.value = 0;
      el.play().catch(() => { });
    })
    .catch(() => { });
}

function env(node, t, peak, attack, release) {
  node.gain.cancelScheduledValues(t);
  node.gain.setValueAtTime(0.0001, t);
  node.gain.exponentialRampToValueAtTime(peak, t + attack);
  node.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
}

export const audio = {
  get enabled() { return on; },
  stored() { try { return localStorage.getItem(KEY) === 'on'; } catch { return false; } },

  async enable() {
    if (!ctx) build();
    await ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.6);
    on = true;
    try { localStorage.setItem(KEY, 'on'); } catch { }
  },

  disable() {
    on = false;
    try { localStorage.setItem(KEY, 'off'); } catch { }
    if (!ctx) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    setTimeout(() => { if (!on) ctx.suspend(); }, 900);
  },

  /** short glassy tick for hover / click */
  tick(freq = 880, vol = 0.05) {
    if (!on || !ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => { });
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 1.5, t + 0.08);
    env(g, t, vol, 0.005, 0.14);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + 0.25);
  },

  /** filtered noise sweep for menu / modal open and close */
  whoosh(up = true) {
    if (!on || !ctx || !noiseBuffer) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => { });
    const t = ctx.currentTime;
    const n = ctx.createBufferSource();
    n.buffer = noiseBuffer;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(up ? 300 : 2400, t);
    f.frequency.exponentialRampToValueAtTime(up ? 2400 : 300, t + 0.7);
    const g = ctx.createGain();
    env(g, t, 0.08, 0.25, 0.5);
    n.connect(f);
    f.connect(g);
    g.connect(master);
    n.start(t);
    n.stop(t + 0.9);
  },

  /** mechanical shutter: two short, dry clicks */
  shutter() {
    if (!on || !ctx || !noiseBuffer) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => { });
    [0, 0.075].forEach((off, i) => {
      const t = ctx.currentTime + off;
      const n = ctx.createBufferSource();
      n.buffer = noiseBuffer;
      const f = ctx.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.value = i ? 1800 : 1200;
      const g = ctx.createGain();
      env(g, t, i ? 0.25 : 0.35, 0.002, 0.045);
      n.connect(f); f.connect(g); g.connect(master);
      n.start(t);
      n.stop(t + 0.06);
    });
  },

  glass() {
    if (!on || !ctx) return;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.5);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
    const n = ctx.createBufferSource();
    n.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 2600;
    const g = ctx.createGain();
    g.gain.value = 0.28;
    n.connect(f); f.connect(g); g.connect(master);
    n.start(t);
    for (let k = 0; k < 7; k++) {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = 2400 + Math.random() * 3600;
      env(og, t + Math.random() * 0.12, 0.03, 0.003, 0.25 + Math.random() * 0.25);
      o.connect(og); og.connect(master);
      o.start(t); o.stop(t + 0.8);
    }
  },

  /** friendly two-note chime for the robot's greeting */
  chime() {
    if (!on || !ctx) return;
    [660, 990].forEach((fq, i) => {
      const t = ctx.currentTime + i * 0.14;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = fq;
      env(g, t, 0.07, 0.01, 0.5);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 0.7);
    });
  },


  /** deep boom with a noise crack. power ~ 0.5 .. 1.5 */
  blast(power = 1) {
    if (!on || !ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.6);
    env(og, t, 0.55 * Math.min(1.3, power), 0.01, 0.8);
    o.connect(og); og.connect(master);
    o.start(t); o.stop(t + 1);
    if (!this._boomNoise || this._boomNoise.sampleRate !== ctx.sampleRate) {
      const len = Math.floor(ctx.sampleRate * 0.7);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      this._boomNoise = buf;
    }
    const n = ctx.createBufferSource();
    n.buffer = this._boomNoise;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(5000, t);
    f.frequency.exponentialRampToValueAtTime(300, t + 0.6);
    const g = ctx.createGain();
    g.gain.value = 0.3 * Math.min(1.3, power);
    n.connect(f); f.connect(g); g.connect(master);
    n.start(t);
  },

  /** 0..1: opens the pad's filter as the hero rotates through 360° */
  intensity(p) {
    if (!on || !ctx || !filter) return;
    if (Math.abs(p - lastIntensity) < 0.005) return;
    lastIntensity = p;
    filter.frequency.setTargetAtTime(380 + p * 1500, ctx.currentTime, 0.25);
  },

  /** Smoothly glides the background ambient chord & warmth to match the current section or page */
  mood(name) {
    const m = MOODS[name];
    if (!m || name === currentMood) return;
    currentMood = name;
    if (!on || !ctx || !padOscs.length) return;
    const t = ctx.currentTime;
    padOscs.forEach(({ osc, voice }) => {
      osc.frequency.setTargetAtTime(m.freqs[voice], t, 1.4);
    });
    if (filter) filter.frequency.setTargetAtTime(m.cutoff, t, 1.4);
  },

  /** Plays a gentle signature arpeggio unique to each page when navigating */
  pageChime(name) {
    if (!on || !ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => { });
    const m = MOODS[name] || MOODS.hero;
    const notes = [m.freqs[1] * 2, m.freqs[2] * 2, m.freqs[3] * 2];
    notes.forEach((fq, i) => {
      const t = ctx.currentTime + i * 0.09;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = i === 2 ? 'sine' : 'triangle';
      o.frequency.value = fq;
      env(g, t, 0.04, 0.01, 0.45);
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + 0.65);
    });
  },
};
