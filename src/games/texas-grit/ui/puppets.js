// Small life for puppets: blinking, and a mouth that moves while a line plays.
export function puppetLife(p, { blink = true } = {}) {
  let t = 0; let stopped = false; const rnd = (a, b) => a + Math.random() * (b - a);
  const loop = () => { if (stopped || !blink) return; t = setTimeout(() => { if (stopped) return; if (p.face === 'idle') { p.setFace('blink'); setTimeout(() => { if (!stopped && p.face === 'blink') p.setFace('idle'); }, 130); } loop(); }, rnd(3200, 5200)); };
  loop();
  return { stop() { stopped = true; clearTimeout(t); } };
}
/** Alternate the mouth every 140 ms for as long as `ms`. Returns a stopper. */
export function talkFor(p, ms, rest = 'idle') {
  let on = false; const id = setInterval(() => { on = !on; p.setFace(on ? 'talk' : rest); }, 140); const end = setTimeout(() => { clearInterval(id); p.setFace(rest); }, ms);
  return () => { clearInterval(id); clearTimeout(end); p.setFace(rest); };
}
export const speechMs = (text) => Math.min(9000, 600 + text.length * 62);
