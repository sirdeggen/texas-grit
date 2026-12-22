/**
 * What the ranch says out loud: each card's line, what a tap on a place says, and the lines
 * likely to be said next, so the voice can make them before the tap. Pure: no DOM, no voice.
 */

import { BADGES } from './badges.js';
import { MORNINGS, goalLine, morningById } from './mornings.js';
import { applyStep, dayDone, easeWind, goalsFor, isFree, nextStep, rest, see, spotAction, stepForGoal } from './model.js';
import {
  almanacLine,
  animalLine,
  badgesLine,
  buildLine,
  eveningLine,
  freeLine,
  marketLine,
  seasonLine,
  woodpileLine,
} from './sheets.js';
import { LINES } from './speech.js';

/** The words a card reads out. `replay` adds the replay line to a story; `main` is the real ranch, for the almanac. */
export function sheetLine(sheet, s, { replay = false, main = s } = {}) {
  if (!sheet) return '';
  if (sheet.type === 'intro') return isFree(s) ? freeLine(s) : `${replay ? `${LINES.replay} ` : ''}${morningById(s.current).story}`;
  if (sheet.type === 'done') {
    const morning = isFree(s) ? null : morningById(s.current);
    const last = morning && MORNINGS.filter((item) => item.season === morning.season).pop().id === morning.id;
    return morning ? `${morning.note}${last && !replay ? ` ${seasonLine(morning.season)}` : ''}` : 'The chores are done. The evening is yours.';
  }
  if (sheet.type === 'evening') return s.buildings.bench > 0 ? eveningLine(s) : LINES.evening;
  if (sheet.type === 'animal') return animalLine(s, sheet.id);
  if (sheet.type === 'mule') return animalLine(s, 'mule');
  if (sheet.type === 'build') return buildLine(s, sheet.id);
  if (sheet.type === 'wagon') return LINES.wagon;
  if (sheet.type === 'trail') return sheet.stable ? LINES.arrived : LINES.tipped;
  if (sheet.type === 'market') return marketLine(s);
  if (sheet.type === 'saw') return LINES.saw;
  if (sheet.type === 'woodpile') return woodpileLine(s);
  if (sheet.type === 'almanac') return almanacLine(main);
  if (sheet.type === 'badges') return badgesLine(s);
  return '';
}

/** A goal chip's words: the goal, then how to start on it. */
export function goalChipLine(s, goal) {
  const step = stepForGoal(s, goal);
  const said = goalLine(goal);
  return `${said}${step && step.say !== said ? ` ${step.say}` : ''}`;
}

/** The storm is over. */
export function clearedLine(kind) {
  if (kind === 'thunder') return 'The storm passed. Everyone stayed dry.';
  if (kind === 'freeze') return 'Everyone is warm again.';
  return 'The fence holds. The wind is gone.';
}

/** What a tap on a place of the ranch says straight away: a card's line, a word, or nothing. */
export function tapLine(s, id) {
  if (!id) return '';
  const action = spotAction(s, id);
  if (action.say !== undefined) return action.say;
  return action.sheet ? sheetLine(action.sheet, s) : '';
}

/** The ranch after the start button of a morning card. */
function started(s) {
  let next = see(s, isFree(s) ? 'free' : s.current).state;
  if (next.storm?.phase === 'blow') next = easeWind(next).state;
  return next;
}

/** A word that follows one step of work: the storm clearing, or the log splitting. */
function afterLine(s, step) {
  if (!step?.act || step.act === 'trip' || step.act === 'rest') return '';
  try {
    const { event } = applyStep(s, step);
    if (event?.cleared) return clearedLine(event.cleared);
    if (event?.sawn) return LINES.sawn;
  } catch {
    // A step that needs the wagon or a card says nothing ahead.
  }
  return '';
}

/**
 * Lines likely to be said soon on this screen, the likeliest first: what the glowing place
 * says when tapped, the read-aloud line, the goal chips, then the note, the evening and the
 * next morning's story that the cards read out by themselves.
 */
export function linesAhead({ state, main = state, sheet = null, phase = 'day', replay = false }) {
  const out = [];
  const add = (text) => {
    if (text && !out.includes(text)) out.push(text);
  };
  const tomorrow = () => {
    if (replay) return;
    const next = rest(main).state;
    if (next !== main) add(sheetLine({ type: 'intro' }, next));
  };
  if (phase === 'evening') {
    tomorrow();
    return out;
  }
  const type = sheet?.type;
  if (type === 'done') {
    if (!replay) add(sheetLine({ type: 'evening' }, state));
    tomorrow();
    return out;
  }
  if (type === 'saw') {
    add(LINES.sawAlone);
    add(LINES.sawn);
  }
  if (type === 'wagon') {
    add(LINES.arrived);
    add(LINES.tipped);
  }
  if (type === 'trail') {
    add(sheet.stable ? LINES.arrived : LINES.tipped);
    if (sheet.stable) add(marketLine(state));
  }
  if (type === 'badges') {
    for (const id of [...state.badges].reverse()) add(BADGES.find((badge) => badge.id === id)?.say);
  }
  const s = type === 'intro' ? started(state) : state;
  const step = nextStep(s);
  add(tapLine(s, step.spot));
  add(afterLine(s, step));
  add(step.say);
  for (const goal of goalsFor(s)) add(goalChipLine(s, goal));
  add(sheetLine({ type: 'done' }, s, { replay }));
  if (dayDone(s) && !replay) {
    add(sheetLine({ type: 'evening' }, s));
    tomorrow();
  }
  return out;
}
