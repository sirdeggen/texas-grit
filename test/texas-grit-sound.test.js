import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createRanchSound } from '../src/games/texas-grit/soundscape.js';

const soundSource = readFileSync(new URL('../src/games/texas-grit/soundscape.js', import.meta.url), 'utf8');
const gameSource = readFileSync(new URL('../src/games/texas-grit/game.js', import.meta.url), 'utf8');

test('ranch sound goes through the shared mixer and never uses a square wave', () => {
  assert.match(soundSource, /withMix/);
  assert.doesNotMatch(soundSource, /type:\s*['"]square['"]/);
  assert.match(gameSource, /createRanchSound\(audio\)/);
  assert.match(gameSource, /import\('\.\/bed\.js'\)/);
  assert.doesNotMatch(gameSource, /type:\s*'square'/);
  assert.doesNotMatch(gameSource, /audio\.(tone|chime|whoosh|ready|golden|celebrate)\(/);
  const played = [];
  const audio = { play(fn) { played.push(fn); } };
  const sound = createRanchSound(audio);
  sound.place();
  sound.place();
  assert.equal(played.length, 1, 'a second tap while the note is speaking is skipped');
  sound.day();
  assert.equal(played.length, 2);
});
