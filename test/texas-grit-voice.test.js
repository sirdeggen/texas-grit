import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { fakeAudio, fakeCaches, memoryStorage, tick } from './voice-fakes.js';

// A browser with a voice worker answered by hand, and an iPad voice that records what it says.
const spoken = [];
globalThis.speechSynthesis = {
  getVoices: () => [],
  addEventListener() {},
  cancel() {},
  speak(utterance) {
    spoken.push(utterance);
  },
};
globalThis.SpeechSynthesisUtterance = class {
  constructor(text) {
    this.text = text;
  }
};
const workers = [];
globalThis.Worker = class {
  constructor() {
    this.sent = [];
    workers.push(this);
  }
  postMessage(message) {
    this.sent.push(message);
  }
  terminate() {
    this.terminated = true;
  }
};
globalThis.localStorage = memoryStorage();
globalThis.caches = fakeCaches();

const { BETWEEN_SPEAKERS_MS, CAST_LINES, LINES, RESPELL, createSpeech, partsOf } = await import('../src/games/texas-grit/speech.js');
const { SPEAKERS } = await import('../src/voice/index.js');
const { respell } = await import('../src/voice/text.js');
const { clearedLine, goalChipLine, linesAhead, sheetLine, tapLine } = await import('../src/games/texas-grit/lines.js');
const { MORNINGS, TRIPS, goalLine } = await import('../src/games/texas-grit/mornings.js');
const { freshState, goalsFor, nextStep, playThrough, rest, see, solveMorning, stepForGoal } = await import('../src/games/texas-grit/model.js');
const { balancedFor, simulate } = await import('../src/games/texas-grit/wagon.js');

const wagon = { simulate, layoutFor: (trip) => balancedFor(TRIPS[trip].cargo) };
const DIR = new URL('../src/games/texas-grit/', import.meta.url);
const gameSource = readFileSync(new URL('game.js', DIR), 'utf8');

async function until(check, label, ms = 3000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (check()) return;
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  assert.fail(`waited for ${label}`);
}

/** Long enough for a second speaker to have started, had anyone let it. */
const settle = () => new Promise((resolve) => setTimeout(resolve, BETWEEN_SPEAKERS_MS + 150));

/** Answer every synth request the worker has not answered yet, oldest first. */
function makeAll(worker) {
  const made = [];
  for (;;) {
    const job = worker.sent.find((m) => m.type === 'synth' && !m.answered);
    if (!job) return made;
    job.answered = true;
    made.push({ text: job.text, voice: job.voice, speed: job.speed });
    worker.onmessage({ data: { type: 'done', id: job.id, samples: new Float32Array(2205).fill(0.1), sampleRate: 44100, ms: 5 } });
  }
}

const audio = fakeAudio();
const speech = createSpeech(audio);

test('the storyteller and the cast reach the model with their own voices and the game\'s respellings', async () => {
  speech.prepare([LINES.sawn, 'Chop the mesquite.']);
  await until(() => workers[0]?.sent.some((m) => m.type === 'init'), 'the model to start loading');
  const worker = workers[0];
  worker.onmessage({ data: { type: 'ready' } });
  const made = [];
  for (let i = 0; i < 5; i += 1) {
    made.push(...makeAll(worker));
    await tick();
  }
  assert.deepEqual(made, [
    { text: 'Timber!', voice: 'M4', speed: 0.8 },
    { text: respell('The log is split into a beam for the bridge.', RESPELL), voice: 'F3', speed: 0.78 },
    { text: respell('Chop the mesquite.', RESPELL), voice: 'F3', speed: 0.78 },
  ]);
});

test('a made line plays at once through the shared audio, one speaker after the other', async () => {
  const said = speech.speak(LINES.sawn);
  assert.equal(audio.started.length, 1, 'Daddy starts inside the tap');
  const ended = Date.now();
  audio.started[0].onended();
  await until(() => audio.started.length === 2, 'the storyteller to follow');
  assert.ok(Date.now() - ended >= BETWEEN_SPEAKERS_MS - 20, 'a breath between speakers');
  audio.started[1].onended();
  assert.deepEqual(await said, { how: 'model', done: true });
  assert.equal(spoken.length, 0, 'the iPad voice never spoke');
});

test('a newer line or cancel cuts the old one off, and its second speaker never starts', async () => {
  const first = speech.speak(LINES.sawn);
  const second = speech.speak('Chop the mesquite.');
  assert.deepEqual(await first, { how: 'model', done: false });
  assert.equal(audio.started[2].stopped, true);
  assert.equal(audio.started.length, 4);
  audio.started[3].onended();
  assert.deepEqual(await second, { how: 'model', done: true });

  const third = speech.speak(LINES.sawn);
  speech.cancel();
  assert.deepEqual(await third, { how: 'model', done: false });
  await settle();
  assert.equal(audio.started.length, 5, 'nothing more started after cancel');
  assert.equal(audio.started[4].stopped, true);

  // Cancel in the breath between Daddy and the storyteller: the storyteller never starts.
  const fourth = speech.speak(LINES.sawn);
  audio.started[5].onended();
  await tick();
  speech.cancel();
  assert.deepEqual(await fourth, { how: 'model', done: false });
  await settle();
  assert.equal(audio.started.length, 6);
});

test('with the model gone, the iPad voice says every line, with each speaker\'s pitch', async () => {
  workers[0].onerror({ preventDefault() {} });
  assert.equal(speech.status().model, 'failed');
  const storm = speech.speak('The storm comes first.');
  assert.equal(spoken.at(-1).text, 'The storm comes first.', 'spoken inside the tap');
  spoken.at(-1).onend();
  assert.deepEqual(await storm, { how: 'system', done: true });

  // With Web Audio not started yet, even a made line goes to the iPad voice, part by part.
  audio.ctx.state = 'suspended';
  const sawn = speech.speak(LINES.sawn);
  assert.deepEqual([spoken.at(-1).text, spoken.at(-1).pitch], ['Timber!', 0.9]);
  spoken.at(-1).onend();
  await until(() => spoken.length === 3, 'the second part');
  assert.deepEqual([spoken.at(-1).text, spoken.at(-1).pitch], ['The log is split into a beam for the bridge.', 1]);
  spoken.at(-1).onend();
  assert.deepEqual(await sawn, { how: 'system', done: true });

  // Rapid taps: the newer line cuts the older one, and the older line's next part never comes.
  const cut = speech.speak(LINES.sawn);
  const night = speech.speak(LINES.evening);
  assert.deepEqual(await cut, { how: 'system', done: false });
  assert.deepEqual([spoken.at(-1).text, spoken.at(-1).pitch], ['Good night, ranch.', 1.1]);
  spoken.at(-1).onend();
  assert.deepEqual(await night, { how: 'system', done: true });
  await settle();
  assert.deepEqual(spoken.slice(3).map((u) => u.text), ['Timber!', 'Good night, ranch.']);
  assert.equal(audio.started.length, 6, 'no model audio while the context is not running');
});

test('Home and destroy stop the voice for good', async () => {
  audio.ctx.state = 'running';
  const line = speech.speak('The storm comes first.');
  speech.destroy();
  assert.deepEqual(await line, { how: 'system', done: false });
  assert.deepEqual(await speech.speak('Good night, ranch.'), { how: 'none', done: false });
  assert.doesNotThrow(() => speech.prepare(['Into town. The wagon held.']));
  const { sharedEngine } = await import('../src/voice/engine.js');
  assert.equal(sharedEngine().status().mounted, 0);
  sharedEngine().destroy();
});

test('the cast says only its own parts, and the parts join back into the line on the card', () => {
  for (const [line, parts] of CAST_LINES) {
    assert.ok(Object.values(LINES).includes(line), line);
    assert.equal(parts.map((part) => part.text).join(' '), line);
    for (const part of parts) assert.ok(SPEAKERS.includes(part.who), part.who);
  }
  assert.deepEqual(partsOf(LINES.sawn).map((part) => part.who), ['daddy', 'narrator']);
  assert.deepEqual(partsOf(LINES.evening), [{ text: 'Good night, ranch.', who: 'audrey' }]);
  assert.deepEqual(partsOf(MORNINGS[0].story), [{ text: MORNINGS[0].story, who: 'narrator' }]);
  assert.deepEqual(partsOf(''), []);
});

test('respellings are for the voice only, and each one is a word the ranch really says', () => {
  const sources = readdirSync(DIR).filter((file) => file.endsWith('.js') && file !== 'speech.js').map((file) => readFileSync(new URL(file, DIR), 'utf8')).join('\n');
  for (const [word, spokenForm] of Object.entries(RESPELL)) {
    assert.match(sources, new RegExp(`\\b${word}\\b`, 'i'), `${word} is in a line`);
    assert.equal(respell(word, RESPELL), spokenForm);
  }
  // Whole words only, the capital kept, and the card's own words untouched.
  const story = MORNINGS[0].story;
  assert.match(respell(story, RESPELL), /Chop mess-keet for rails/);
  assert.match(story, /Chop mesquite for rails/);
  assert.equal(respell('Mesquite, one chop at a time.', RESPELL), 'Mess-keet, one chop at a time.');
  assert.equal(respell('A full sack of pecans. Shake the pecan tree.', RESPELL), 'A full sack of pih-kahns. Shake the pih-kahn tree.');
  assert.equal(respell('Warm Hearth.', RESPELL), 'Warm Hahrth.');
});

test('the lines made ahead are the ones the next taps and cards will say', () => {
  const fresh = freshState();
  const day = see(fresh, 'fence').state;
  const ahead = linesAhead({ state: day });
  assert.equal(ahead[0], nextStep(day).say, 'the hint first');
  for (const goal of goalsFor(day)) assert.ok(ahead.includes(goalChipLine(day, goal)));
  assert.equal(ahead.at(-1), MORNINGS[0].note, 'the note the done card reads');
  assert.deepEqual(linesAhead({ state: fresh, sheet: { type: 'intro' } }), ahead, 'the story card gets the day ready');

  // A tap on the glowing place that opens a card says the card's line: make that first.
  const market = see(playThrough(2, wagon), 'market').state;
  assert.equal(nextStep(market).spot, 'chickens');
  assert.equal(linesAhead({ state: market })[0], tapLine(market, 'chickens'));
  assert.equal(tapLine(market, 'chickens'), sheetLine({ type: 'animal', id: 'chickens' }, market));
  assert.deepEqual(linesAhead({ state: market, sheet: { type: 'wagon' } }).slice(0, 2), [LINES.arrived, LINES.tipped]);

  // The done card: the evening, then the next morning's story. The evening: that story.
  const done = solveMorning(day, wagon).state;
  const tomorrow = rest(done).state;
  assert.deepEqual(linesAhead({ state: done, sheet: { type: 'done' } }), [LINES.evening, MORNINGS[1].story]);
  assert.deepEqual(linesAhead({ state: done, phase: 'evening' }), [MORNINGS[1].story]);
  assert.equal(tomorrow.current, MORNINGS[1].id);
  assert.deepEqual(linesAhead({ state: done, sheet: { type: 'done' }, replay: true }), [], 'a replay has no evening');

  // The saw card: the nudge for a lone sawyer and the cheer when the log splits.
  const bridge = playThrough(15, wagon);
  bridge.seen.bridge = true;
  assert.deepEqual(linesAhead({ state: bridge, sheet: { type: 'saw' } }).slice(0, 2), [LINES.sawAlone, LINES.sawn]);

  // A storm morning: the first job after the wind eases.
  const norther = playThrough(1, wagon);
  assert.equal(linesAhead({ state: norther, sheet: { type: 'intro' } })[0], 'Find the broken rail and tap it home.');
  assert.equal(clearedLine('norther'), 'The fence holds. The wind is gone.');

  // Over a whole year, every list is short, has no blanks and no repeats.
  let state = freshState();
  for (let i = 0; i < MORNINGS.length; i += 1) {
    for (const extra of [{}, { sheet: { type: 'intro' } }, { sheet: { type: 'done' } }, { phase: 'evening' }]) {
      const list = linesAhead({ state, ...extra });
      assert.ok(list.length <= 10, `${state.current}: ${list.length}`);
      assert.equal(new Set(list).size, list.length);
      assert.ok(list.every((text) => typeof text === 'string' && text.trim()));
    }
    state = rest(solveMorning(see(state, state.current).state, wagon).state).state;
  }
});

test('a goal chip says the goal, then how to start on it', () => {
  const state = see(freshState(), 'fence').state;
  const [wood] = goalsFor(state);
  assert.equal(goalChipLine(state, wood), `${goalLine(wood)} ${stepForGoal(state, wood).say}`);
});

test('the game speaks only through the shared voice, makes lines ahead, and lets it go on destroy', () => {
  for (const name of readdirSync(DIR).filter((file) => file.endsWith('.js'))) {
    const source = readFileSync(new URL(name, DIR), 'utf8');
    assert.doesNotMatch(source, /speechSynthesis|SpeechSynthesisUtterance|new (webkit)?AudioContext/, name);
  }
  assert.match(gameSource, /const speech = createSpeech\(audio\);/);
  assert.match(gameSource, /destroy\(\) \{\n\s+alive = false;\n\s+speech\.destroy\(\);/);
  assert.match(gameSource, /renderHint\(s\);\n\s+prepareAhead\(s\);/);
  assert.match(gameSource, /speech\.prepare\(lines\)/);
});

test('the almanac says the voices are made by a computer (the voice license asks for it)', async () => {
  const { VOICE_CREDIT } = await import('../src/voice/index.js');
  const { almanacHtml } = await import('../src/games/texas-grit/sheets.js');
  assert.ok(almanacHtml(freshState()).includes(VOICE_CREDIT));
});
