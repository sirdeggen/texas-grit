import { buildScene } from './stage-scenes.js';
export async function drawRanch(spec) { return buildScene({ ...spec, name: 'spring-pen' }); }
