import test from 'node:test';
import assert from 'node:assert/strict';
import { createSoundscape, MOTIFS, motifFor, NOTE, MIN_GAP, MAX_SOURCES, BED_GAIN, BPM } from '../src/games/texas-grit/sound/soundscape.js';

function fakeAudio() {
  const made = { osc: 0, started: 0 }; const node = () => ({ connect() {}, start() { made.started++; }, stop() {}, frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, value: 0 }, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, value: 0 }, detune: { value: 0 }, Q: { value: 0 }, type: '' });
  const ctx = { currentTime: 0, sampleRate: 8000, createOscillator() { made.osc++; return node(); }, createGain: node, createBiquadFilter: node, createBuffer: (c, l) => ({ getChannelData: () => new Float32Array(l) }), createBufferSource: () => ({ ...node(), buffer: null }) };
  return { made, audio: { play: (fn) => fn(ctx, { connect() {} }, 0) } };
}
test('the motifs are on the D Dorian pentatonic and every chapter has one', () => {
  const allowed = new Set(Object.keys(NOTE)); for (const k of [1, 2, 3, 4, 5, 'title']) { const [notes, beats] = MOTIFS[k]; assert.equal(notes.length, beats.length); for (const s of notes) assert.ok(allowed.has(s), s); } assert.equal(BPM, 78);
  assert.deepEqual(MOTIFS[1][0], ['D4', 'F4s', 'A4', 'F4s', 'E4', 'D4', 'A3', 'D4']); assert.deepEqual(MOTIFS[5][1], [1.5, 0.5, 1, 1, 1, 1, 1, 3]); assert.ok(motifFor('epilogue')[0].length > 20);
});
test('a sound of the same id is skipped inside 70 ms; sound off is silent', () => {
  const { audio, made } = fakeAudio(); let on = true; const sc = createSoundscape(audio, () => ({ sound: on })); sc.play('tok'); const a = made.started; assert.ok(a > 0); sc.play('tok'); assert.equal(made.started, a); on = false; sc.play('refuse'); assert.equal(made.started, a); assert.equal(MIN_GAP, 0.07);
});
test('nothing plays while the page is hidden, and the source cap holds', () => { const { audio, made } = fakeAudio(); const sc = createSoundscape(audio, () => ({ sound: true })); sc.pause(); sc.play('snap'); assert.equal(made.started, 0); sc.resume(); sc.play('snap'); assert.ok(made.started > 0); assert.equal(MAX_SOURCES, 12); assert.ok(sc.alive <= MAX_SOURCES); });
test('bed gains are quiet', () => { for (const g of Object.values(BED_GAIN)) assert.ok(g <= 0.12); assert.equal(BED_GAIN.norther, 0.12); });
test('a bed plays once: syncing with unchanged settings never restarts it, and Sound off stops it', () => {
  const { audio, made } = fakeAudio(); let on = true; const sc = createSoundscape(audio, () => ({ sound: on }));
  sc.setBed(['wind']); const first = made.started; assert.ok(first > 0, 'the bed started'); sc.sync(); sc.sync(); sc.setBed(['wind']); assert.equal(made.started, first, 'no new sources');
  on = false; sc.sync(); sc.play('snap'); assert.equal(made.started, first, 'Sound off is silent'); on = true; sc.sync(); assert.ok(made.started > first, 'Sound on starts it again');
});
