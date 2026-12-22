/**
 * The ranch's sounds: one quiet wooden palette, in G, through the shared mixer.
 * A tap that lands while the last note is still speaking is skipped, so a
 * flurry never stacks into a buzz. The notes stay sine and triangle.
 */

import { withMix } from '../../sound.js';

const G = {
  g3: 196,
  a3: 220,
  b3: 247,
  d4: 294,
  e4: 330,
  g4: 392,
  a4: 440,
  b4: 494,
  d5: 587,
  e5: 659,
};

const ANIMAL = {
  goat: [G.g4, G.e4],
  kid: [G.e5, G.d5],
  chickens: [G.e5, G.b4],
  horse: [G.g3, G.b3],
  calf: [G.g3, G.a3],
  mule: [G.b3, G.g3],
  dog: [G.d4, G.b3],
  ducks: [G.a4, G.b4],
};

const noises = new WeakMap();

function nowMs() {
  return globalThis.performance?.now?.() ?? Date.now();
}

function noiseBuffer(ctx) {
  if (!ctx?.createBuffer) return null;
  let buf = noises.get(ctx);
  if (buf) return buf;
  const rate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.floor(rate * 0.045));
  buf = ctx.createBuffer(1, length, rate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    const env = 1 - i / length;
    data[i] = (Math.random() * 2 - 1) * env * env;
  }
  noises.set(ctx, buf);
  return buf;
}

/** Layered partials, low-passed, started only once the mixer is running. */
function play(audio, partials) {
  withMix(audio, (ctx, dest, time) => {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1500, time);
    filter.Q.setValueAtTime(0.5, time);
    filter.connect(dest);
    for (const part of partials) {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      const when = time + (part.delay || 0);
      const dur = Math.max(0.05, part.dur || 0.2);
      osc.type = part.type || 'sine';
      osc.frequency.setValueAtTime(Math.max(48, part.freq), when);
      if (part.slide) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(48, part.slide), when + dur);
      }
      const peak = Math.max(0.0001, part.gain ?? 0.03);
      amp.gain.setValueAtTime(0.0001, when);
      amp.gain.exponentialRampToValueAtTime(peak, when + Math.min(0.018, dur * 0.35));
      amp.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      osc.connect(amp);
      amp.connect(filter);
      osc.start(when);
      osc.stop(when + dur + 0.03);
    }
    const knock = partials.find((part) => part.knock);
    const buf = knock ? noiseBuffer(ctx) : null;
    if (buf) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.setValueAtTime(knock.knock, time);
      band.Q.setValueAtTime(0.8, time);
      const amp = ctx.createGain();
      amp.gain.setValueAtTime(knock.gain ?? 0.03, time);
      src.connect(band);
      band.connect(amp);
      amp.connect(dest);
      src.start(time);
      src.stop(time + 0.05);
    }
  });
}

/**
 * Sounds for one visit to the ranch. `audio` is the shared mixer from mount().
 */
export function createRanchSound(audio) {
  const last = new Map();
  const allow = (channel, gap) => {
    const now = nowMs();
    const prev = last.get(channel);
    if (prev != null && now - prev < gap) return false;
    last.set(channel, now);
    return true;
  };

  return {
    /** A tool meeting wood, rock, or water. */
    tap(kind = 'chop') {
      if (!allow('tap', kind === 'hammer' ? 48 : 75)) return;
      if (kind === 'water') {
        play(audio, [
          { freq: G.a4, slide: G.e5, dur: 0.16, gain: 0.028 },
          { freq: G.e5, dur: 0.12, gain: 0.012, delay: 0.04 },
        ]);
        return;
      }
      if (kind === 'hay' || kind === 'pecan') {
        play(audio, [
          { freq: G.e4, slide: G.a4, dur: 0.12, gain: 0.022, type: 'triangle' },
          { freq: G.a4, dur: 0.08, gain: 0.01, delay: 0.05, knock: 900 },
        ]);
        return;
      }
      if (kind === 'ice') {
        play(audio, [
          { freq: G.b4, slide: G.e5, dur: 0.1, gain: 0.02 },
          { freq: G.e5, dur: 0.08, gain: 0.012, delay: 0.04, knock: 1800 },
        ]);
        return;
      }
      const low = kind === 'rock' || kind === 'hammer';
      play(audio, [
        { freq: low ? G.g3 : G.b3, dur: low ? 0.09 : 0.11, gain: 0.03, type: 'triangle', knock: low ? 280 : 420 },
        { freq: low ? G.d4 : G.e4, dur: 0.08, gain: 0.012, delay: 0.03 },
      ]);
    },
    /** Something gathered: a short rising fifth, never a fanfare. */
    gain(res) {
      if (!allow('gain', 90)) return;
      if (res === 'water') {
        play(audio, [{ freq: G.a4, slide: G.e5, dur: 0.2, gain: 0.026 }, { freq: G.e5, dur: 0.16, gain: 0.012, delay: 0.06 }]);
        return;
      }
      if (res === 'honey') {
        play(audio, [{ freq: G.e4, slide: G.b4, dur: 0.22, gain: 0.026 }, { freq: G.b4, dur: 0.18, gain: 0.012, delay: 0.08 }]);
        return;
      }
      if (res === 'beam') {
        this.place();
        return;
      }
      play(audio, [
        { freq: G.d4, dur: 0.12, gain: 0.028, type: 'triangle', knock: 360 },
        { freq: G.g4, dur: 0.14, gain: 0.016, delay: 0.06 },
      ]);
    },
    animal(id) {
      if (!allow(`animal:${id}`, 160)) return;
      const pair = ANIMAL[id];
      if (!pair) return;
      play(audio, [
        { freq: pair[0], dur: 0.16, gain: 0.03, type: 'triangle' },
        { freq: pair[1], dur: 0.18, gain: 0.02, delay: 0.09 },
      ]);
    },
    /** A crate finding the wagon bed. Heavier loads sit lower. */
    thud(mass = 1) {
      if (!allow('thud', 70)) return;
      const weight = Math.max(1, Math.min(4, mass));
      const freq = G.g3 - (weight - 1) * 12;
      play(audio, [
        { freq, dur: 0.12, gain: 0.032, type: 'triangle', knock: 180 + weight * 20 },
        { freq: freq * 1.5, dur: 0.1, gain: 0.012, delay: 0.03 },
      ]);
    },
    place() {
      if (!allow('place', 120)) return;
      play(audio, [
        { freq: G.g4, dur: 0.14, gain: 0.026 },
        { freq: G.d5, dur: 0.18, gain: 0.018, delay: 0.07 },
      ]);
    },
    build() {
      if (!allow('build', 400)) return;
      play(audio, [
        { freq: G.g3, dur: 0.16, gain: 0.028, type: 'triangle', knock: 240 },
        { freq: G.b3, dur: 0.18, gain: 0.02, delay: 0.08 },
        { freq: G.d4, dur: 0.22, gain: 0.018, delay: 0.16 },
      ]);
    },
    plant() {
      if (!allow('plant', 100)) return;
      play(audio, [{ freq: G.e4, slide: G.g4, dur: 0.16, gain: 0.024 }]);
    },
    water() {
      if (!allow('water', 100)) return;
      this.tap('water');
    },
    stack() {
      if (!allow('stack', 80)) return;
      play(audio, [{ freq: G.g3, dur: 0.1, gain: 0.03, type: 'triangle', knock: 260 }]);
    },
    ice() {
      if (!allow('ice', 90)) return;
      this.tap('ice');
    },
    blanket() {
      if (!allow('blanket', 200)) return;
      play(audio, [{ freq: G.g4, dur: 0.2, gain: 0.022 }, { freq: G.b4, dur: 0.22, gain: 0.014, delay: 0.08 }]);
    },
    gift() {
      if (!allow('gift', 200)) return;
      play(audio, [
        { freq: G.e4, dur: 0.12, gain: 0.024 },
        { freq: G.g4, dur: 0.16, gain: 0.018, delay: 0.08 },
      ]);
    },
    /** The morning's work is done. One warm chord, then quiet. */
    day() {
      if (!allow('day', 700)) return;
      play(audio, [
        { freq: G.g3, dur: 0.4, gain: 0.022, type: 'triangle' },
        { freq: G.b3, dur: 0.42, gain: 0.018, delay: 0.06 },
        { freq: G.d4, dur: 0.46, gain: 0.016, delay: 0.12 },
        { freq: G.g4, dur: 0.4, gain: 0.014, delay: 0.2 },
      ]);
    },
    /** A checklist picture filling in. Quieter than the end of the morning. */
    goal() {
      if (!allow('goal', 180)) return;
      play(audio, [{ freq: G.b4, dur: 0.12, gain: 0.018 }, { freq: G.d5, dur: 0.14, gain: 0.012, delay: 0.06 }]);
    },
    saw() {
      if (!allow('saw', 60)) return;
      play(audio, [
        { freq: G.e4, slide: G.a4, dur: 0.09, gain: 0.02, type: 'triangle' },
        { freq: G.a4, dur: 0.06, gain: 0.01, knock: 700 },
      ]);
    },
    miss() {
      if (!allow('miss', 160)) return;
      play(audio, [{ freq: G.e4, slide: G.b3, dur: 0.16, gain: 0.02 }]);
    },
    evening() {
      if (!allow('evening', 400)) return;
      play(audio, [
        { freq: G.g4, dur: 0.36, gain: 0.02 },
        { freq: G.d4, dur: 0.42, gain: 0.016, delay: 0.16 },
      ]);
    },
    morning() {
      if (!allow('morning', 300)) return;
      play(audio, [
        { freq: G.d4, dur: 0.14, gain: 0.022 },
        { freq: G.g4, dur: 0.16, gain: 0.018, delay: 0.08 },
        { freq: G.b4, dur: 0.18, gain: 0.014, delay: 0.16 },
      ]);
    },
    arrive() {
      if (!allow('arrive', 400)) return;
      play(audio, [
        { freq: G.g4, dur: 0.16, gain: 0.024 },
        { freq: G.d5, dur: 0.2, gain: 0.016, delay: 0.1 },
      ]);
    },
    tip() {
      if (!allow('tip', 400)) return;
      play(audio, [{ freq: G.e4, slide: G.g3, dur: 0.28, gain: 0.022 }]);
    },
    ribbon() {
      if (!allow('ribbon', 400)) return;
      play(audio, [{ freq: G.b4, dur: 0.18, gain: 0.02, delay: 0.2 }, { freq: G.d5, dur: 0.2, gain: 0.014, delay: 0.32 }]);
    },
    roll() {
      if (!allow('roll', 220)) return;
      play(audio, [{ freq: G.d4, dur: 0.1, gain: 0.016, type: 'triangle', knock: 200 }]);
    },
  };
}
