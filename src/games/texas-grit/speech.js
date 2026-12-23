import { createVoice } from '../../sound.js';
import { WHO, ALL_LINES, fill } from './story.js';

/** Words the voice says better spelled for the ear. Only the voice sees these; the cards never change. */
export const RESPELL = {
  mesquite: 'mess-keet', pecan: 'pih-kahn', pecans: 'pih-kahns', trough: 'troff', troughs: 'troffs', cenizo: 'sen-ee-so', windlass: 'wind lass',
  Fahrenheit: 'fair en height', fulcrum: 'full krum', heeler: 'heel er', Orion: 'oh rye un', cicadas: 'sih kay dahs', mobile: 'mo beel', bluebonnet: 'blue bonnet',
};
export const BETWEEN_SPEAKERS_MS = 300;
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export function numberWords(n) { n = Math.max(0, Math.min(99, Math.round(n))); if (n < 20) return NUM[n]; return TENS[Math.floor(n / 10)] + (n % 10 ? `-${NUM[n % 10]}` : ''); }
/** The lines of the game that have a voice other than the narrator's: split into who says each part. Every part joins back to the line. */
export function partsOf(text, who = 'narrator') { return text ? [{ text, who }] : []; }
export const CAST_LINES = new Map(ALL_LINES.filter((l) => l.who !== 'narrator').map((l) => [l.text, [{ text: l.text, who: l.who }]]));
export function fillText(text, vars) { return fill(text, vars); }

/** Texas Grit's voice: the shared neural voice with the storyteller as narrator. */
export function createSpeech(audio = null) {
  const voice = createVoice({ audio, game: 'texas-grit' }); let on = true;
  return {
    speak(text, who = 'narrator') { if (!on || !text) return Promise.resolve({ how: 'off', done: true }); return voice.speak(text, { who, respell: RESPELL }); },
    prepare(items) { if (!on) return; try { voice.prepare((items || []).map((i) => ({ text: i.text, who: i.who || 'narrator', respell: RESPELL }))); } catch { /* quiet */ } },
    cancel() { voice.cancel(); },
    destroy() { voice.destroy(); },
    setOn(v) { on = v; if (!v) voice.cancel(); },
    status: () => voice.status(),
  };
}
export { WHO };
