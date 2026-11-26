// Original generative island music + sound effects, synthesised with the Web Audio API.
// No audio files: nothing to download, no licensing. Starts on the first tap (browser rule).
import { rng } from '../lib/noise.js';

const BPM = 86;
const BEAT = 60 / BPM;
const EIGHTH = BEAT / 2;
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// I - vi - IV - V with colour tones, two bars each (8-bar loop)
const CHORDS = [
  { root: 48, pad: [60, 64, 67, 71], tones: [72, 74, 76, 79, 81] }, // Cmaj7
  { root: 45, pad: [57, 60, 64, 67], tones: [72, 76, 79, 81, 84] }, // Am7
  { root: 41, pad: [57, 60, 64, 65], tones: [72, 74, 77, 79, 81] }, // Fmaj7
  { root: 43, pad: [59, 62, 67, 69], tones: [74, 76, 79, 81, 83] }, // G6
];
// rhythm cells (in eighths, 8 per bar): 1 = note
const RHYTHMS = [
  [1, 0, 0, 1, 0, 0, 1, 0],
  [1, 0, 1, 0, 0, 1, 0, 0],
  [0, 0, 1, 0, 1, 0, 1, 1],
  [1, 0, 0, 0, 1, 0, 1, 0],
  [1, 1, 0, 1, 0, 0, 0, 0],
  [0, 1, 0, 1, 0, 1, 0, 0],
];

class IslandAudio {
  constructor() {
    this.ctx = null;
    let saved = null;
    try {
      saved = localStorage.getItem('bbi-sound');
    } catch {}
    this.enabled = saved !== 'off';
    this.started = false;
    this.listeners = new Set();
  }

  /** Call from any user gesture. Creates the context the first time. */
  unlock() {
    if (!this.enabled) return;
    if (!this.ctx) this._init();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.started) {
      this.started = true;
      this._fade(0.55, 3.5);
      this._startScheduler();
    }
  }

  toggle() {
    this.setEnabled(!this.enabled);
  }
  setEnabled(on) {
    this.enabled = on;
    try {
      localStorage.setItem('bbi-sound', on ? 'on' : 'off');
    } catch {}
    if (on) {
      this.unlock();
      this._fade(0.55, 1.2);
    } else if (this.ctx) this._fade(0, 0.4);
    this.listeners.forEach((fn) => fn(on));
  }
  onChange(fn) {
    this.listeners.add(fn);
  }

  // ------------------------------------------------------------------ setup
  _init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = (this.ctx = new AC({ latencyHint: 'playback' }));
    // iOS: play even when the ringer switch is on silent
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch {}

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(ctx.destination);

    // reverb from a generated impulse
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this._impulse(2.6, 2.4);
    const wet = ctx.createGain();
    wet.gain.value = 0.32;
    this.reverb.connect(wet).connect(this.master);

    this.music = ctx.createGain();
    this.music.gain.value = 0.9;
    this.music.connect(this.master);
    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 0.9;
    this.sfxBus.connect(this.master);
    this.sfxBus.connect(this.reverb);

    this.noise = this._noiseBuffer();
    this._ambience();

    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend();
      else if (this.enabled) this.ctx.resume();
    });
  }

  _fade(to, secs) {
    if (!this.ctx) return;
    const g = this.master.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(to, t + secs);
  }

  _impulse(secs, decay) {
    const ctx = this.ctx, len = Math.floor(ctx.sampleRate * secs);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }
  _noiseBuffer() {
    const ctx = this.ctx, len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  // ------------------------------------------------------------------ ambience: waves + birds
  _ambience() {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    const g = ctx.createGain();
    g.gain.value = 0.025;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.018;
    lfo.connect(lfoGain).connect(g.gain);
    src.connect(lp).connect(g).connect(this.music);
    src.start();
    lfo.start();
    this._nextBird = 4;
  }

  _bird(t) {
    const ctx = this.ctx;
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.random() * 1.6 - 0.8;
    pan.connect(this.music);
    pan.connect(this.reverb);
    const n = 2 + Math.floor(Math.random() * 3);
    const base = 2600 + Math.random() * 1400;
    for (let i = 0; i < n; i++) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const st = t + i * (0.09 + Math.random() * 0.05);
      o.frequency.setValueAtTime(base, st);
      o.frequency.exponentialRampToValueAtTime(base * (1.25 + Math.random() * 0.3), st + 0.05);
      o.frequency.exponentialRampToValueAtTime(base * 0.9, st + 0.08);
      g.gain.setValueAtTime(0, st);
      g.gain.linearRampToValueAtTime(0.018, st + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.09);
      o.connect(g).connect(pan);
      o.start(st);
      o.stop(st + 0.1);
    }
  }

  // ------------------------------------------------------------------ instruments
  _pluck(t, midi, vel = 1, pan = 0) {
    const ctx = this.ctx, f = mtof(midi);
    const out = ctx.createGain();
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3800;
    out.connect(lp).connect(p);
    p.connect(this.music);
    p.connect(this.reverb);
    const partials = [
      [1, 0.5, 1.4],
      [2.003, 0.16, 0.5],
      [3.01, 0.06, 0.18],
    ];
    for (const [mul, amp, dec] of partials) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f * mul;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(amp * vel * 0.16, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + dec + 0.05);
    }
  }

  _pad(t, notes, dur) {
    const ctx = this.ctx;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 850;
    lp.Q.value = 0.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.022, t + 1.4);
    g.gain.setValueAtTime(0.022, t + dur - 0.6);
    g.gain.linearRampToValueAtTime(0, t + dur + 1.6);
    lp.connect(g);
    g.connect(this.music);
    g.connect(this.reverb);
    for (const n of notes) {
      for (const det of [-7, 6]) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = mtof(n);
        o.detune.value = det;
        o.connect(lp);
        o.start(t);
        o.stop(t + dur + 1.8);
      }
    }
  }

  _bass(t, midi, len) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = mtof(midi);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 320;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(lp).connect(g).connect(this.music);
    o.start(t);
    o.stop(t + len + 0.05);
  }

  _kick(t, vel = 1) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22 * vel, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    o.connect(g).connect(this.music);
    o.start(t);
    o.stop(t + 0.3);
  }

  _shaker(t, vel = 1) {
    const ctx = this.ctx;
    const s = ctx.createBufferSource();
    s.buffer = this.noise;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6500;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.03 * vel, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    s.connect(hp).connect(g).connect(this.music);
    s.start(t, Math.random() * 1.5, 0.08);
  }

  _tok(t) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(1150, t);
    o.frequency.exponentialRampToValueAtTime(700, t + 0.04);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g).connect(this.music);
    g.connect(this.reverb);
    o.start(t);
    o.stop(t + 0.08);
  }

  // ------------------------------------------------------------------ composition
  _phrase(seed) {
    // a 2-bar melodic phrase per chord, chosen once per 16-bar section, so it repeats like a real hook
    const r = rng(seed);
    return CHORDS.map((ch) => {
      const notes = [];
      for (let bar = 0; bar < 2; bar++) {
        const rhythm = RHYTHMS[Math.floor(r() * RHYTHMS.length)];
        let idx = Math.floor(r() * ch.tones.length);
        rhythm.forEach((on, i) => {
          if (!on) return;
          idx = Math.max(0, Math.min(ch.tones.length - 1, idx + Math.floor(r() * 3) - 1));
          notes.push({ step: bar * 8 + i, midi: ch.tones[idx] + (r() < 0.12 ? 12 : 0), vel: 0.7 + r() * 0.3 });
        });
      }
      return notes;
    });
  }

  _startScheduler() {
    const ctx = this.ctx;
    this.step = 0; // eighth-note counter
    this.nextTime = ctx.currentTime + 0.2;
    this.section = 0;
    this.phrase = this._phrase(11);
    const tick = () => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      while (this.nextTime < ctx.currentTime + 0.25) {
        this._scheduleStep(this.step, this.nextTime);
        this.step++;
        this.nextTime += EIGHTH;
      }
    };
    this.timer = setInterval(tick, 40);
  }

  _scheduleStep(step, t) {
    const STEPS_PER_CHORD = 16; // 2 bars
    const loopLen = STEPS_PER_CHORD * CHORDS.length; // 8 bars
    const inLoop = step % loopLen;
    const ci = Math.floor(inLoop / STEPS_PER_CHORD);
    const s = inLoop % STEPS_PER_CHORD;
    const ch = CHORDS[ci];
    const loopNo = Math.floor(step / loopLen);

    // new melody every two loops (16 bars); the first loop of a section is sparse (intro feel)
    if (inLoop === 0 && loopNo % 2 === 0 && loopNo > 0) this.phrase = this._phrase(11 + loopNo * 7);
    const swing = s % 2 === 1 ? EIGHTH * 0.12 : 0;
    const tt = t + swing;

    if (s === 0) this._pad(t, ch.pad, STEPS_PER_CHORD * EIGHTH);
    // bass: beat 1, the "and" of 2, beat 3 of each bar
    if (s % 8 === 0) this._bass(t, ch.root, BEAT * 1.4);
    if (s % 8 === 3) this._bass(tt, ch.root + 12, BEAT * 0.5);
    if (s % 8 === 4) this._bass(t, ch.root + (s === 12 ? 7 : 0), BEAT * 1.2);
    // drums come in after the first loop
    if (loopNo >= 1) {
      if (s % 8 === 0) this._kick(t, 1);
      if (s % 8 === 5) this._kick(tt, 0.55);
      if (s % 2 === 1) this._shaker(tt, 0.6 + Math.random() * 0.4);
      if (s % 8 === 6 && Math.random() < 0.6) this._tok(t);
    }
    // melody
    const mel = this.phrase[ci];
    for (const n of mel) {
      if (n.step === s && (loopNo >= 1 || n.step % 4 === 0)) this._pluck(tt, n.midi, n.vel, (Math.random() - 0.5) * 0.5);
    }
    // birds
    this._nextBird -= EIGHTH;
    if (this._nextBird <= 0) {
      this._bird(t);
      this._nextBird = 5 + Math.random() * 9;
    }
  }

  // ------------------------------------------------------------------ sound effects
  _ready() {
    return this.ctx && this.enabled && this.ctx.state === 'running';
  }
  _tone(t, f, { type = 'sine', dur = 0.2, vol = 0.2, to = null, attack = 0.005 } = {}) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.sfxBus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  _noiseHit(t, { dur = 0.3, vol = 0.2, type = 'bandpass', freq = 1200, to = null, q = 0.8 } = {}) {
    const ctx = this.ctx;
    const s = ctx.createBufferSource();
    s.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.sfxBus);
    s.start(t, Math.random(), dur + 0.05);
  }

  sfx(name) {
    if (!this._ready()) return;
    const t = this.ctx.currentTime + 0.01;
    switch (name) {
      case 'rustle':
        this._noiseHit(t, { dur: 0.45, vol: 0.18, freq: 2600, to: 1400, q: 0.6 });
        this._noiseHit(t + 0.12, { dur: 0.3, vol: 0.1, freq: 3200, q: 0.6 });
        break;
      case 'pop':
        this._tone(t, 520, { dur: 0.12, vol: 0.18, to: 980 });
        this._tone(t + 0.07, 780, { dur: 0.12, vol: 0.12, to: 1300 });
        break;
      case 'splash':
        this._noiseHit(t, { dur: 0.5, vol: 0.28, type: 'lowpass', freq: 2400, to: 300 });
        this._tone(t, 420, { dur: 0.18, vol: 0.08, to: 900 });
        break;
      case 'plip':
        this._tone(t, 700, { dur: 0.15, vol: 0.16, to: 1500 });
        break;
      case 'reel':
        for (let i = 0; i < 14; i++) this._noiseHit(t + i * 0.07, { dur: 0.03, vol: 0.12, freq: 3500, q: 4 });
        break;
      case 'bite':
        this._tone(t, 880, { dur: 0.1, vol: 0.15 });
        this._tone(t + 0.12, 1175, { dur: 0.16, vol: 0.15 });
        break;
      case 'win':
        [72, 76, 79, 84].forEach((m, i) => this._tone(t + i * 0.09, mtof(m), { type: 'triangle', dur: 0.4, vol: 0.13 }));
        break;
      case 'fail':
        [67, 66, 65, 61].forEach((m, i) => this._tone(t + i * 0.22, mtof(m), { type: 'triangle', dur: i === 3 ? 0.7 : 0.25, vol: 0.13 }));
        break;
      case 'zap':
        this._tone(t, 220, { type: 'sawtooth', dur: 0.35, vol: 0.06, to: 1800 });
        [79, 84, 88, 91].forEach((m, i) => this._tone(t + 0.1 + i * 0.07, mtof(m), { dur: 0.5, vol: 0.1 }));
        break;
      case 'whoosh':
        this._noiseHit(t, { dur: 0.6, vol: 0.12, freq: 600, to: 2400, q: 1.2 });
        break;
    }
  }
}

export const audio = new IslandAudio();
