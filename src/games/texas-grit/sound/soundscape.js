// Everything you hear is made here with Web Audio through withMix: quiet, in D Dorian pentatonic, with a twang for the ranch's voice.
import { withMix } from '../../../sound.js';

export const NOTE = { D3: 146.83, A3: 220.0, B3: 246.94, D4: 293.66, E4: 329.63, F4s: 369.99, A4: 440.0, B4: 493.88, D5: 587.33, E5: 659.25, F5s: 739.99, A5: 880.0 };
const n = (s) => NOTE[s.replace('#', 's')];
/** The chapter motifs: [notes, beats], twang, 78 bpm. */
export const MOTIFS = {
  1: [['D4', 'F4s', 'A4', 'F4s', 'E4', 'D4', 'A3', 'D4'], [1, 1, 1, 1, 1, 1, 1, 2]],
  2: [['A3', 'D4', 'E4', 'F4s', 'E4', 'D4', 'B3', 'D4'], [1, 1, 1, 1, 1, 1, 1, 2]],
  3: [['F4s', 'E4', 'D4', 'A3', 'D4', 'F4s', 'A4', 'F4s'], [1, 1, 1, 1, 1, 1, 1, 2]],
  4: [['D5', 'A4', 'F4s', 'A4', 'D5', 'E5', 'D5', 'A4'], [1, 1, 1, 1, 1, 1, 1, 2]],
  5: [['D4', 'A3', 'D4', 'F4s', 'A4', 'F4s', 'E4', 'D4'], [1.5, 0.5, 1, 1, 1, 1, 1, 3]],
  title: [['D4', 'A4', 'F4s', 'D4'], [1, 1, 1, 3]],
};
export const BPM = 78;
export const MIN_GAP = 0.07; export const MAX_SOURCES = 12; export const BED_GAIN = { wind: 0.04, norther: 0.12, birds: 0.03, cicadas: 0.03, creek: 0.03, crickets: 0.02, chime: 0.03 };
export const motifFor = (key) => (key === 'epilogue' ? [[...[1, 2, 3, 4, 5].flatMap((c) => MOTIFS[c][0].slice(-4)), 'D3', 'A3', 'D4', 'F4s'], [...Array(20).fill(0.5), 0.2, 0.2, 0.2, 2]] : MOTIFS[key] || MOTIFS[1]);

export function createSoundscape(audio, getSettings = () => ({ sound: true })) {
  const last = new Map(); let alive = 0; let hidden = false; let bed = null;
  const on = () => getSettings().sound !== false && !hidden;
  const gate = (id, now) => { const t = last.get(id) ?? -Infinity; if (now - t < MIN_GAP * 1000) return false; last.set(id, now); return true; };
  const track = (src, dur) => { alive++; src.onended = () => { alive--; }; void dur; };
  const osc = (ctx, dest, t, type, f0, f1, dur, g, extra) => { if (alive >= MAX_SOURCES) return; const o = ctx.createOscillator(); const e = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + 0.006); e.gain.exponentialRampToValueAtTime(0.0001, t + dur); let tail = o; if (extra) tail = extra(ctx, o); tail.connect?.(e); if (tail === o) o.connect(e); e.connect(dest); o.start(t); o.stop(t + dur + 0.05); track(o, dur); return o; };
  const noise = (ctx, dest, t, dur, type, freq, q, g, sweepTo) => { if (alive >= MAX_SOURCES) return; const len = Math.max(1, Math.floor(ctx.sampleRate * dur)); const buf = ctx.createBuffer(1, len, ctx.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(); s.buffer = buf; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); if (sweepTo) f.frequency.linearRampToValueAtTime(sweepTo, t + dur); f.Q.value = q; const e = ctx.createGain(); e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(e); e.connect(dest); s.start(t); track(s, dur); };
  const twang = (ctx, dest, t, f, g = 0.12) => { const a = ctx.createOscillator(); const b = ctx.createOscillator(); a.type = 'sawtooth'; b.type = 'square'; a.frequency.value = f; b.frequency.value = f; b.detune.value = 4; const bg = ctx.createGain(); bg.gain.value = 0.25; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2400, t); lp.frequency.exponentialRampToValueAtTime(900, t + 0.5); const e = ctx.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + 0.004); e.gain.exponentialRampToValueAtTime(0.0001, t + 1.1); a.connect(lp); b.connect(bg); bg.connect(lp); lp.connect(e); e.connect(dest); a.start(t); b.start(t); a.stop(t + 1.15); b.stop(t + 1.15); track(a, 1.1); noise(ctx, dest, t, 0.008, 'bandpass', 3000, 1, 0.05); };
  const bell = (ctx, dest, t, f, g = 0.1, long = 1) => { [[1, 1, 1.8], [2.76, 0.5, 1.2], [5.4, 0.25, 0.7], [8.93, 0.12, 0.4]].forEach(([m, a, d]) => osc(ctx, dest, t, 'sine', f * m, f * m, d * long, g * a)); };
  const tok = (ctx, dest, t, f0 = 420, f1 = 170, g = 0.22) => { osc(ctx, dest, t, 'triangle', f0, f1, 0.07, g); noise(ctx, dest, t, 0.02, 'bandpass', 1800, 1, g * 0.4); };
  const thump = (ctx, dest, t) => { osc(ctx, dest, t, 'sine', 70, 45, 0.14, 0.3); noise(ctx, dest, t, 0.09, 'lowpass', 200, 1, 0.1); };
  const E = {
    tok: (c, d, t) => tok(c, d, t, 420, 170, 0.18), lift: (c, d, t) => tok(c, d, t, 520, 240, 0.12), drop: (c, d, t) => tok(c, d, t, 330, 130, 0.26),
    snap: (c, d, t) => { tok(c, d, t, 330, 200, 0.2); tok(c, d, t + 0.025, 220, 120, 0.2); osc(c, d, t, 'sine', 90, 90, 0.08, 0.14); },
    refuse: (c, d, t) => tok(c, d, t, 150, 120, 0.2), rustle: (c, d, t) => noise(c, d, t, 0.12, 'bandpass', 3500, 1, 0.05), snip: (c, d, t) => { noise(c, d, t, 0.04, 'highpass', 4000, 1, 0.08); osc(c, d, t, 'sine', 2000, 2000, 0.02, 0.05); },
    thump: (c, d, t) => thump(c, d, t), click: (c, d, t) => noise(c, d, t, 0.002, 'highpass', 2500, 1, 0.06),
    done: (c, d, t) => { thump(c, d, t); ['D4', 'F4s', 'A4', 'D5'].forEach((s, i) => twang(c, d, t + 0.25 + i * 0.14, n(s), 0.09)); bell(c, d, t + 0.25 + 3 * 0.14, n('D5'), 0.05); },
    level: (c, d, t) => { bell(c, d, t, NOTE.A4, 0.08); noise(c, d, t, 0.01, 'highpass', 2500, 1, 0.05); },
    glow: (c, d, t) => { bell(c, d, t, NOTE.D5, 0.08, 1.4); osc(c, d, t, 'sine', NOTE.D5, NOTE.D5, 1.2, 0.03); osc(c, d, t, 'sine', NOTE.D5 + 3, NOTE.D5 + 3, 1.2, 0.03); },
    bark: (c, d, t) => osc(c, d, t, 'square', 520, 380, 0.09, 0.02), bleat: (c, d, t) => osc(c, d, t, 'sawtooth', 300, 240, 0.4, 0.025), cluck: (c, d, t) => { osc(c, d, t, 'triangle', 600, 600, 0.04, 0.03); osc(c, d, t + 0.09, 'triangle', 600, 600, 0.04, 0.03); },
    snort: (c, d, t) => noise(c, d, t, 0.14, 'lowpass', 600, 1, 0.05), low: (c, d, t) => { osc(c, d, t, 'sine', 130, 110, 0.5, 0.05); osc(c, d, t, 'sine', 260, 220, 0.4, 0.015); },
    gouge: (c, d, t, o) => noise(c, d, t, 0.06, 'bandpass', 1200 + 2200 * (o?.speed ?? 0.5), 2, 0.035),
    bell: (c, d, t, o) => bell(c, d, t, o?.f || NOTE.A4, 0.08), turn: (c, d, t) => { noise(c, d, t, 0.03, 'highpass', 2500, 1, 0.06); osc(c, d, t, 'sawtooth', 90, 90, 0.06, 0.03); },
  };
  function motif(c, d, t, key) { const [notes, beats] = motifFor(key); const beat = 60 / BPM; let at = t; notes.forEach((s, i) => { twang(c, d, at, NOTE[s.replace('#', 's')] ?? n(s), 0.08); at += (beats[i] ?? 1) * beat; }); if (key === 'epilogue') twang(c, d, at, NOTE.D4, 0.07); }
  return {
    play(name, opts) { if (!on()) return; const now = performance.now(); if (name !== 'gouge' && !gate(name, now)) return; if (name === 'gouge' && now - (last.get('g') ?? -Infinity) < 60) return; if (name === 'gouge') last.set('g', now);
      withMix(audio, (ctx, dest, t) => { try { if (name === 'motif') motif(ctx, dest, t, opts?.chapter ?? 1); else if (name === 'twang') twang(ctx, dest, t, opts?.f || NOTE.D4); else (E[name] || E.tok)(ctx, dest, t, opts); } catch { /* a sound never breaks a tap */ } }); },
    setBed(name) { bed = name; },
    stop() { bed = null; }, pause() { hidden = true; }, resume() { hidden = false; }, get bed() { return bed; }, get alive() { return alive; }, E: Object.keys(E),
  };
}
