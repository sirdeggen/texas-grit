import { titleScreen } from './title.js';
import { talkScreen, noticeScreen, choiceScreen, confirmScreen, pauseScreen } from './talk.js';
import { jobsScreen } from './jobs.js';
import { puzzleScreen } from './puzzle.js';
import { restScreen, ranchScreen } from './rest.js';
import { notesScreen, grownupsScreen } from './notes.js';
import { printScreen } from './print.js';
import { scatterScreen } from './scatter.js';

export const SCREENS_MAP = { title: titleScreen, talk: talkScreen, notice: noticeScreen, choice: choiceScreen, confirm: confirmScreen, pause: pauseScreen, jobs: jobsScreen, puzzle: puzzleScreen, rest: restScreen, ranch: ranchScreen, notes: notesScreen, grownups: grownupsScreen, print: printScreen, scatter: scatterScreen };
