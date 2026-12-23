import { newScenePrint } from './scenes.js';
export async function drawInterior(spec) { const P = newScenePrint(spec.W, spec.H, 5, spec.dpr); P.finish(); return { bg: P.cv, over: null }; }
