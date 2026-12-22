import { createVoice } from '../../sound.js';

export const LINES = {
  wagon: 'Load the wagon. The heavy one goes in the middle, so it does not tip on the bumpy trail.',
  tipped: 'The load slid. Set it again. Nothing was lost.',
  arrived: 'Into town. The wagon held.',
  saw: 'The long saw takes two. Audrey holds one handle and Daddy holds the other. Saw back and forth together.',
  sawAlone: 'It takes two. Ask your partner to hold the other handle.',
  sawn: 'Timber! The log is split into a beam for the bridge.',
  evening: 'Good night, ranch.',
  replay: 'Playing a morning again. Everything you earn comes home with you.',
};

/**
 * Words the voice says better spelled for the ear. Only the voice sees these; the cards never
 * change. Each was checked by rendering every ranch sentence that uses it and transcribing the
 * clip: as written, "Mesquite," was heard as "miss quite", "hayloft" as "haloft", "trough" as
 * "trial", "Hearth" as "hearse" and "almanac" as "manac". Pecans get the Texas "pih-KAHN", which
 * was heard right in all ten lines; "puh-kahn" was not.
 */
export const RESPELL = {
  mesquite: 'mess-keet',
  pecan: 'pih-kahn',
  pecans: 'pih-kahns',
  hayloft: 'hay loft',
  trough: 'troff',
  troughs: 'troffs',
  hearth: 'hahrth',
  almanac: 'almanack',
  // "Audrey's hatband" was heard as "hat bend".
  hatband: 'hat band',
};

/**
 * Lines someone on the ranch says, split into who says each part. Everything else is the
 * storyteller's. The parts join back into the line exactly, so the words match the card.
 */
export const CAST_LINES = new Map([
  [LINES.sawn, [{ text: 'Timber!', who: 'daddy' }, { text: 'The log is split into a beam for the bridge.', who: 'narrator' }]],
  [LINES.evening, [{ text: LINES.evening, who: 'audrey' }]],
]);

/** Who says what in one line, in order. */
export function partsOf(text) {
  if (!text) return [];
  return CAST_LINES.get(text) || [{ text, who: 'narrator' }];
}

/** The breath between one speaker and the next, about the pause after a sentence. */
export const BETWEEN_SPEAKERS_MS = 300;

/**
 * Texas Grit's voice: the shared neural voice with the storyteller as narrator. Call speak()
 * inside the tap that asked for the line; a newer line or cancel() cuts off the one before.
 */
export function createSpeech(audio = null) {
  const voice = createVoice({ audio, game: 'texas-grit' });
  let turn = 0;
  const say = ({ text, who }) => voice.speak(text, { who, respell: RESPELL });
  const pause = () => new Promise((resolve) => {
    setTimeout(resolve, BETWEEN_SPEAKERS_MS);
  });
  return {
    /** Resolves { how, done } when the whole line has been said or cut off. */
    speak(text) {
      turn += 1;
      const mine = turn;
      const [first, ...others] = partsOf(text);
      if (!first) return voice.speak('');
      const current = () => mine === turn;
      let said = say(first);
      // The next speaker starts only when the last one finished and nothing newer was asked for.
      for (const part of others) {
        said = said.then((result) => {
          if (!result.done || !current()) return result;
          return pause().then(() => (current() ? say(part) : { ...result, done: false }));
        });
      }
      return said;
    },
    /** Make these lines ahead, quietly; each call replaces the list before it. */
    prepare(texts) {
      const items = [];
      for (const text of texts || []) {
        for (const part of partsOf(text)) items.push({ ...part, respell: RESPELL });
      }
      voice.prepare(items);
    },
    cancel() {
      turn += 1;
      voice.cancel();
    },
    destroy() {
      turn += 1;
      voice.destroy();
    },
    status: () => voice.status(),
  };
}
