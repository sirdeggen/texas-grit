import { railsBoard } from './rails.js';
export const BOARDS = { rails: railsBoard };
export const registerBoard = (kind, fn) => { BOARDS[kind] = fn; };
