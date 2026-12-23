// Talk scenes, Notice, choice cards, the new-game question and the soft pause: all one full picture with figures and a plate.
import { noticeMark } from './layout.js';
import { button, plate, place, div, TAB } from './hud.js';
import { makePuppet } from '../art/people.js';
import { animalEl } from '../art/animals.js';
import { LINES, NOTICE_POS, NOTICE_AUDREY, CHAPTER_STORY, NEW_GAME_LINE, PAUSE_LINE, CHAPTER_TITLES } from '../story.js';
import { beatOf, beatDone, playBeat, showJobs, newGame, startChapter, resume } from '../flow.js';
import { puppetLife, talkFor, speechMs } from './puppets.js';
import { view, toStage } from '../art/scenes.js';
import { iconSvg } from '../art/icons.js';
import { brandName } from '../art/ranch-scene.js';

const SCENE_ANIMALS = { 1: ['pearl', 'pickle', 'biscuit'], 2: ['biscuit'], 3: ['biscuit'], 4: ['biscuit'], 5: ['biscuit'] };

function stageFigures(app, root, who, { audrey = true, mood = 'idle', cast = [], epilogue = false, audX = null } = {}) {
  const L = app.L; const out = { puppets: {}, stop: [] }; const land = L.land; const feet = L.h - (L.phone ? 214 : 150);
  const audH = Math.round(L.h * (L.phone ? 0.26 : land ? 0.45 : 0.32)); const adultH = Math.round(audH * 1.3);
  const mk = (id, H, x, z = 10) => { const p = makePuppet(id, H, { pose: 'idle' }); p.el.style.left = `${x - p.L.cx}px`; p.el.style.top = `${feet - H}px`; p.el.style.zIndex = String(z); root.appendChild(p.el); out.stop.push(puppetLife(p).stop); out.puppets[id] = p; return p; };
  if (epilogue) { const order = ['mommy', 'daddy', 'bella', 'hugh', 'tristan', 'olivia', 'mia', 'luke']; const H1 = Math.round(L.h * (land ? 0.3 : 0.2)); order.forEach((id, i) => { const adult = id === 'mommy' || id === 'daddy'; const rowY = land ? 0 : (i % 2 ? 0.07 : 0); const H = adult ? Math.round(H1 * 1.45) : Math.round(H1 * 1.05); const p = mk(id, H, L.w * (0.1 + i * (land ? 0.115 : 0.115)), 8); p.el.style.top = `${feet - H - (land ? 0 : rowY * L.h) - (i % 2 && !land ? 40 : 0)}px`; }); mk('audrey', Math.round(L.h * (land ? 0.42 : 0.3)), L.w * (land ? 0.5 : 0.5), 11); return out; }
  const others = cast.filter((c) => c !== 'audrey').slice(0, 2);
  if (audrey) mk('audrey', audH, audX !== null ? L.w * audX : land ? L.w * 0.2 : L.w * 0.22);
  others.forEach((id, i) => { const H = ['daddy', 'mommy'].includes(id) ? adultH : Math.round(audH * 1.12); mk(id, H, land ? L.w * (0.62 + i * 0.2) : L.w * (0.62 + i * 0.2)); });
  return out;
}
/** Animals that belong to a scene and are not drawn into the picture: the hens at the trough, the shaggy longhorn. Returns their elements. */
export function sceneAnimals(app, root, scene) {
  const L = app.L; const v = view(L.w, L.h); const at = (fx, fy) => toStage(v, fx * v.dw, fy * v.dh); const out = [];
  const add = (kind, h, fx, fy, pose = 'idle', flip = false) => { const a = animalEl(kind, h, pose); const [x, y] = at(fx, fy); a.style.left = `${x - a.w / 2}px`; a.style.top = `${y - a.h}px`; a.style.zIndex = '9'; if (flip) a.firstChild.style.transform = 'scaleX(-1)'; root.appendChild(a); out.push(a); return a; };
  if (scene === 'summer-yard') { add('hen', Math.round(L.h * 0.085), 0.39, 0.83, 'idle'); add('hen', Math.round(L.h * 0.08), 0.435, 0.85, 'rust'); add('hen', Math.round(L.h * 0.075), 0.475, 0.82, 'speck'); }
  if (scene === 'winter-barn') add('button', Math.round(L.h * 0.3), L.land ? 0.36 : 0.5, 0.8, 'idle');
  return out;
}
const GESTURE = ['gesture', 'idle', 'hips', 'gesture', 'reach'];
/** How each person stands while listening: no two neighbours stand alike. */
export const REST_POSE = { audrey: ['idle', ''], daddy: ['hips', ''], mommy: ['idle', ''], tristan: ['lean', 'lean'], bella: ['hips', ''], hugh: ['lean', 'lean'], olivia: ['hips', ''], mia: ['idle', ''], luke: ['lean', 'lean'] };
/** How a speaker stands and looks while saying a line: a greeting waves, an apology looks down, a question thinks, a cheer is glad. */
export function moodOf(text, who) {
  const t = text.trim();
  if (/\b(sorry|I broke|should have said|should have asked)\b/i.test(t)) return { pose: 'sorry', face: 'sorry', tilt: 'sorry' };
  if (/^(Hi|Morning|Hello|Thank you,)/.test(t)) return { pose: 'wave', face: 'idle', tilt: '' };
  if (/\?$/.test(t)) return { pose: 'think', face: 'think', tilt: 'think' };
  if (/(!|Look at|Good ranching|Fine work|lovely|great|Sharp eyes)/.test(t)) return { pose: 'glad', face: 'glad', tilt: '' };
  if (/(Look at the fence|over there|Start with)/.test(t)) return { pose: 'point', face: 'idle', tilt: '' };
  return { pose: GESTURE[(t.length + who.length) % GESTURE.length], face: 'idle', tilt: '' };
}
export function castOf(lines) { const c = []; for (const l of lines) if (l.who !== 'narrator' && l.who !== 'audrey' && !c.includes(l.who)) c.push(l.who); return c; }

export function talkScreen(app, { chapter, beat, line = 0, job = null, then = null }) {
  const b = beatOf(chapter, beat, app.state); const lines = b.lines; let i = Math.min(line, Math.max(0, lines.length - 1)); let destroyed = false; let stopTalk = null;
  const root = div('screen talk', app.ui, 'position:absolute;inset:0;'); app.setScene({ name: b.scene, mode: 'story' });
  const cast = castOf(lines); const fig = stageFigures(app, root, null, { cast, epilogue: beat === 'epilogue' });
  const L = app.L; const bx = L.land ? [L.biscuit.x + 4, L.h - 150] : [8, L.h - 150];
  if (!(beat === 'epilogue')) sceneAnimals(app, root, b.scene);
  const bis = animalEl('biscuit', 90, 'sit'); bis.style.left = `${L.land ? L.w * 0.28 : L.w * 0.5}px`; bis.style.top = `${L.h - 150 - 70}px`; bis.style.zIndex = '10'; root.appendChild(bis); void bx;
  if (chapter === 1 && beat === 'open') for (const [id, x, hh] of [['pearl', 0.78, 120], ['pickle', 0.9, 170]]) { if (!L.land && id === 'pickle') continue; const a = animalEl(id, hh, 'idle'); a.style.left = `${L.w * x - a.w / 2}px`; a.style.top = `${L.h - 150 - hh + 6}px`; a.style.zIndex = '9'; root.appendChild(a); }
  // the Norther opens at dusk with Audrey alone against a big dark mesa: Daddy walks the fence line with a lantern, so there is someone to talk to and a warm light
  if (chapter === 5 && beat === 'open' && !fig.puppets.daddy) { const H = Math.round(L.h * (L.phone ? 0.34 : L.land ? 0.5 : 0.36)); const dad = makePuppet('daddy', H, { pose: 'hold', face: 'idle' }); const feet = L.h - (L.phone ? 214 : 150); const x = L.w * (L.land ? 0.68 : 0.7); dad.el.style.left = `${x - dad.L.cx}px`; dad.el.style.top = `${feet - H}px`; dad.el.style.zIndex = '9'; root.appendChild(dad.el); fig.stop.push(puppetLife(dad).stop);
    const lx = x + H * 0.02; const ly = feet - H * 0.36; const lan = div('lantern', root, `position:absolute;left:${lx - 130}px;top:${ly - 130}px;width:260px;height:260px;z-index:11;pointer-events:none;`); lan.innerHTML = `${[0, 14, 30, 48].map((k) => `<div style="position:absolute;inset:${k}px;border-radius:50%;background:rgba(242,200,91,.16)"></div>`).join('')}<svg viewBox="0 0 40 56" width="${Math.round(H * 0.17)}" height="${Math.round(H * 0.24)}" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-30%)"><path d="M10 12 Q20 -4 30 12" fill="none" stroke="#14173F" stroke-width="3.5"/><rect x="6" y="10" width="28" height="6" fill="#14173F"/><rect x="8" y="16" width="24" height="30" fill="#14173F"/><rect x="11" y="19" width="18" height="24" fill="#F2C85B"/><rect x="15" y="23" width="6" height="12" fill="#F7F1E3"/><rect x="6" y="44" width="28" height="6" fill="#14173F"/></svg>`; }
  const home = button(() => app.onHome(), { icon: 'home', label: 'Home', size: 80, cls: 'paper', name: 'home' }); root.appendChild(home); place(home, L.home);
  const pl = plate({ who: 'narrator', text: '', hear: () => speak(false) }); root.appendChild(pl); pl.classList.add('talkplate');
  const back = button(() => step(-1), { icon: 'back', label: 'Back', size: 84, cls: 'second', name: 'back' }); const next = button(() => step(1), { icon: 'next', label: 'Next', cls: 'primary big', w: 104, h: 84, name: 'next' }); root.append(back, next);
  function layout() {
    const L2 = app.L; place(home, L2.home); const bw = 84; const margin = 16 + L2.safe.l; const bot = L2.h - 24 - L2.safe.b;
    back.style.cssText += `position:absolute;left:${margin}px;top:${bot - 84}px;`; next.style.cssText += `position:absolute;left:${L2.w - margin - 104}px;top:${bot - 84}px;`;
    const pw = Math.min(L2.land ? L2.w * 0.66 : L2.w - 2 * (margin + 100 + 12), L2.w - 2 * (margin + 110)); const px = L2.land ? margin + 100 + 12 : margin + 100 + 12;
    // on a phone the buttons keep the bottom row and the line takes the full width just above them
    if (L2.phone) pl.style.cssText += `left:${12 + L2.safe.l}px;width:${L2.w - 24 - L2.safe.l - L2.safe.r}px;bottom:${24 + 84 + 10 + L2.safe.b}px;top:auto;min-height:64px;font-size:24px;`;
    else pl.style.cssText += `left:${px}px;width:${Math.min(pw, L2.w - px - margin - 104 - 12)}px;bottom:${24 + L2.safe.b}px;top:auto;min-height:92px;font-size:26px;`;
  }
  function show() {
    const l = lines[i]; if (!l) return finish(); pl.set(l.text, l.who); app.at({ screen: 'talk', chapter, beat, line: i, job });
    const all = Object.entries(fig.puppets); stopTalk?.(); const mood = moodOf(l.text, l.who);
    const spx = fig.puppets[l.who] ? parseFloat(fig.puppets[l.who].el.style.left) : null;
    for (const [id, p] of all) { const me = id === l.who; const rp = REST_POSE[id] || ['idle', '']; p.setPose(me ? mood.pose : rp[0]); const mx = parseFloat(p.el.style.left); p.setLook(me || spx === null ? 0 : Math.sign(spx - mx)); p.setFace(me ? mood.face : 'idle'); p.el.dataset.tilt = me ? mood.tilt : rp[1]; }
    const sp = fig.puppets[l.who]; if (sp) stopTalk = talkFor(sp, speechMs(l.text), mood.face);
    speak(true); back.style.visibility = i === 0 && !['open'].includes(beat) ? 'hidden' : (i === 0 ? 'hidden' : 'visible');
    app.hooks.lineText = () => l.text;
  }
  function speak() { app.say(lines[i].text, lines[i].who); }
  function step(d) { if (app.busy || destroyed) return; if (d > 0) { if (i >= lines.length - 1) return finish(); i++; show(); } else if (i > 0) { i--; show(); } }
  function finish() { destroyed = true; app.cancelSpeech(); beatDone(app, chapter, beat, { job, then }); }
  layout(); show();
  app.hooks = { lineText: () => lines[i]?.text || '', line: () => i, beat: () => beat, point: () => null, solved: () => false };
  return { destroy() { destroyed = true; stopTalk?.(); fig.stop.forEach((f) => f()); }, resize() { layout(); } };
}

export function noticeScreen(app, { chapter }) {
  const cs = CHAPTER_STORY[chapter]; const ids = cs.notice; const root = div('screen notice', app.ui, 'position:absolute;inset:0;'); app.setScene({ name: cs.scene, mode: 'story' });
  const L = app.L; const home = button(() => app.onHome(), { icon: 'home', label: 'Home', size: 80, cls: 'paper', name: 'home' }); root.appendChild(home); place(home, L.home);
  const fig = stageFigures(app, root, null, { cast: [], audX: NOTICE_AUDREY[cs.scene] });
  sceneAnimals(app, root, cs.scene);
  const pl = plate({ who: 'narrator', text: 'Tap the glowing things.', hear: () => app.say(pl.txt.textContent) }); root.appendChild(pl);
  const next = button(() => finish(), { icon: 'next', label: 'Next', cls: 'primary big', w: 104, h: 84, name: 'next' }); root.appendChild(next);
  const v = view(L.w, L.h); const targets = []; const found = new Set(app.state.seen.notice.filter((x) => ids.includes(x)));
  function layout() { const L2 = app.L; place(home, L2.home); next.style.cssText += `position:absolute;left:${L2.w - 120 - L2.safe.r}px;top:${L2.h - 108 - L2.safe.b}px;`; const w = Math.min(L2.land ? L2.w * 0.62 : L2.w - 260, L2.w - 260); pl.style.cssText += `left:${116 + L2.safe.l}px;width:${w}px;bottom:${24 + L2.safe.b}px;top:auto;min-height:92px;`; const vv = view(L2.w, L2.h); targets.forEach((t, k) => { const [px, py] = NOTICE_POS[cs.scene][k]; const [x, y] = toStage(vv, px * vv.dw, py * vv.dh); const m = noticeMark(L2, x, y, { x: 116 + L2.safe.l, w, top: L2.h - 24 - L2.safe.b - Math.max(92, pl.offsetHeight) }); t.style.cssText = `position:absolute;left:${m.x}px;top:${m.y}px;width:${m.w}px;height:${m.h}px;`; }); }
  ids.forEach((id, k) => { const t = document.createElement('button'); t.type = 'button'; t.className = 'ntarget'; t.dataset.ref = `notice:${k}`; t.setAttribute('aria-label', `Look closer, ${k + 1}`); t.innerHTML = '<span class="ring" style="inset:0;position:absolute"></span><span class="chk"></span>'; root.appendChild(t); targets.push(t); if (found.has(id)) t.classList.add('got'); t.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); tapT(k); }); });
  function tapT(k) { const id = ids[k]; const l = LINES[id]; pl.set(l.text, 'narrator'); app.say(l.text); targets[k].classList.add('got'); app.sfx('tok'); app.update((s) => { if (!s.seen.notice.includes(id)) s.seen.notice.push(id); }); found.add(id); if (found.size === ids.length) { next.classList.add('pulse'); } }
  function finish() { for (const id of ids) app.update((s) => { if (!s.seen.notice.includes(id)) s.seen.notice.push(id); }); app.cancelSpeech(); const after = beatOf(chapter, 'afterNotice', app.state).lines; if (after.length) playBeat(app, chapter, 'afterNotice', 0); else showJobs(app, chapter); }
  layout(); app.say('Tap the glowing things.');
  app.hooks = { point: (ref) => { const m = /^notice:(\d)$/.exec(ref); if (!m) return null; const r = targets[+m[1]]?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : null; }, lineText: () => pl.txt.textContent, solved: () => false };
  return { destroy() { fig.stop.forEach((f) => f()); }, resize() { layout(); } };
}

/** The little picture on a choice button: who is there and what each choice looks like. */
function pictureFor(art, key, opt) {
  const add = (id, H, pose, face, left, z = 1) => { const p = makePuppet(id, H, { pose, face }); p.el.style.cssText += `left:${left}px;top:${100 - H}px;z-index:${z};`; art.appendChild(p.el); return p; };
  const svg = (x, y, w, h, html) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;`; d.innerHTML = html; art.appendChild(d); };
  if (key === 'chime' && opt === 'told') { add('mommy', 98, 'idle', 'idle', 46); add('audrey', 70, 'idle', 'sorry', -20, 2); svg(150, 74, 46, 28, '<svg viewBox="0 0 46 28" width="46" height="28"><rect x="6" y="2" width="34" height="24" fill="#14173F"/><rect x="10" y="6" width="26" height="16" fill="#DDA03A"/></svg>'); }
  else if (key === 'chime') { svg(6, 56, 64, 52, '<svg viewBox="0 0 64 52" width="64" height="52"><path d="M10 14 H54 L48 50 H16Z" fill="#14173F"/><path d="M14 18 H50 L45 46 H19Z" fill="#C9531C"/><path d="M26 6 L38 6 L36 18 L28 18Z" fill="#14173F"/></svg>'); add('audrey', 84, 'sorry', 'sorry', 74, 2); svg(150, 82, 50, 20, '<svg viewBox="0 0 50 20" width="50" height="20"><path d="M2 18 L12 4 L20 14 L30 2 L48 18Z" fill="#8D3414" stroke="#14173F" stroke-width="3"/></svg>'); }
  else if (opt === 'asked') { add('tristan', 90, 'idle', 'idle', 70); add('audrey', 76, 'point', 'idle', -22, 2); }
  else { add('audrey', 90, 'work', 'work', 6); svg(112, 12, 88, 90, '<svg viewBox="0 0 88 90" width="88" height="90"><rect x="6" y="8" width="76" height="76" fill="#14173F"/><rect x="10" y="12" width="68" height="68" fill="#F7F1E3"/><rect x="10" y="12" width="68" height="20" fill="#C9531C"/><text x="44" y="66" text-anchor="middle" font-family="Andika" font-weight="700" font-size="24" fill="#14173F">SAT</text></svg>'); }
}
export function choiceScreen(app, { chapter, key, choice, job }) {
  const root = div('screen choice', app.ui, 'position:absolute;inset:0;'); app.setScene({ name: choice.scene, mode: 'story' }); app.at({ screen: 'choice', chapter, beat: key, line: 0, job });
  const L = app.L; const home = button(() => app.onHome(), { icon: 'home', label: 'Home', size: 80, cls: 'paper', name: 'home' }); root.appendChild(home); place(home, L.home);
  const prompt = LINES[choice.prompt].text; const pl = plate({ who: 'narrator', text: prompt, hear: () => app.say(prompt) }); root.appendChild(pl);
  const btns = choice.options.map((o) => { const b = button(() => pick(o), { icon: null, label: o.label, cls: 'primary pic', w: 220, h: 230, name: `choice:${o.id === 'asked' ? 'asked' : o.id === 'told' ? 'told' : o.label.startsWith('Keep') ? 'keep' : 'silent'}` }); b.classList.add('pic'); const art = document.createElement('div'); art.className = 'picart'; b.insertBefore(art, b.querySelector('.lab')); pictureFor(art, choice.key, o.id); root.appendChild(b); return b; });
  function layout() { const L2 = app.L; place(home, L2.home); pl.style.cssText += `left:${L2.plate.x}px;top:${L2.plate.y}px;width:${L2.plate.w}px;`; const y = L2.h - 280 - L2.safe.b; const total = 2 * 220 + 40; btns.forEach((b, k) => { b.style.cssText += `position:absolute;left:${(L2.w - total) / 2 + k * 260}px;top:${y}px;`; }); }
  function pick(o) { app.cancelSpeech(); app.update((s) => { s.choices[choice.key] = o.id; }); playBeat(app, chapter, `choice:${choice.key}:${o.id}`, 0, { job }); }
  layout(); app.say(prompt);
  app.hooks = { lineText: () => prompt, point: () => null, solved: () => false };
  return { destroy() {}, resize() { layout(); } };
}

/** "Begin a new ranch?" with a picture and voice; two equal buttons. */
export function confirmScreen(app) {
  const root = div('screen confirm', app.ui, 'position:absolute;inset:0;'); app.setScene({ name: 'title', mode: 'story' });
  const L = app.L; const shade = div('shade', root, 'position:absolute;inset:0;background:rgba(11,13,43,.55);z-index:1;');
  const card = div('card', root, 'position:absolute;z-index:3;background:var(--night);box-shadow:8px 8px 0 #000;padding:26px;');
  // a picture first: the ranch gate under a morning sky, and Audrey holding the sign of the ranch she would put down
  const art = div('cart', card, 'position:relative;height:232px;margin:-26px -26px 16px;overflow:hidden;border-bottom:5px solid var(--paper);'); const brand = brandName(app.state.brand);
  art.innerHTML = `<div style="position:absolute;inset:0 0 40% 0;background:#9ADBD2"></div><div style="position:absolute;inset:60% 0 28% 0;background:#F2D58A"></div><div style="position:absolute;inset:72% 0 0 0;background:#3F8A7E"></div><div style="position:absolute;left:62%;top:38%;width:46px;height:44px;background:#F2C85B;border-radius:50% 50% 0 0;border:4px solid #14173F;border-bottom:0;box-sizing:border-box"></div>
    <svg viewBox="0 0 260 190" width="260" height="190" style="position:absolute;right:8%;top:20px"><rect x="14" y="52" width="14" height="124" fill="#14173F"/><rect x="18" y="56" width="6" height="118" fill="#DDA03A"/><rect x="226" y="52" width="14" height="124" fill="#14173F"/><rect x="230" y="56" width="6" height="118" fill="#DDA03A"/><rect x="8" y="44" width="238" height="14" fill="#14173F"/><rect x="12" y="47" width="230" height="8" fill="#B7822E"/><path d="M70 58 V76 M184 58 V76" stroke="#14173F" stroke-width="3"/><rect x="52" y="74" width="150" height="62" fill="#14173F"/><rect x="57" y="79" width="140" height="52" fill="#F7F1E3"/><text x="127" y="114" text-anchor="middle" font-family="Rye" font-size="26" fill="#C9531C">Ranch</text></svg>`;
  const who = makePuppet('audrey', 178, { pose: 'hold', face: 'idle' }); who.el.style.cssText += 'left:6%;top:42px;'; art.appendChild(who.el); const old = div('oldsign', art, 'position:absolute;left:calc(6% + 44px);top:140px;width:92px;height:50px;background:#DDA03A;border:4px solid #14173F;box-shadow:4px 4px 0 #14173F;display:grid;place-items:center;font:400 19px/1 var(--display);color:#14173F;text-align:center;z-index:3;'); old.textContent = brand;
  const t = NEW_GAME_LINE; const pl = plate({ who: 'narrator', text: t, hear: () => app.say(t) }); card.appendChild(pl); pl.style.cssText += 'position:relative;box-shadow:none;background:transparent;font-size:28px;';
  const keep = button(() => { app.cancelSpeech(); app.go('title'); }, { icon: 'keep', label: 'Keep my ranch', cls: 'primary', w: 210, h: 110, name: 'keep' }); const fresh = button(() => { newGame(app); app.go('title'); }, { icon: 'rest', label: 'New ranch', cls: 'second', w: 210, h: 110, name: 'confirm-new' });
  card.append(keep, fresh); [keep, fresh].forEach((b) => { b.style.position = 'relative'; b.style.margin = '18px 10px 0'; }); card.style.textAlign = 'center';
  function layout() { const L2 = app.L; const w = Math.min(640, L2.w - 32); card.style.cssText += `left:${(L2.w - w) / 2}px;top:0;width:${w}px;box-sizing:border-box;border:5px solid var(--paper);transform-origin:50% 0;transform:none;`;
    // the whole card stays in the window: it keeps its usual place, moves up when the window is short, and shrinks last
    const room = L2.h - 32 - L2.safe.t - L2.safe.b; const ch = card.offsetHeight; const k = Math.min(1, room / ch); const want = Math.max(24, L2.h * (L2.phone ? 0.12 : 0.2)); card.style.top = `${Math.max(16 + L2.safe.t, Math.min(want, L2.h - 16 - L2.safe.b - ch * k))}px`; card.style.transform = k < 1 ? `scale(${k})` : 'none'; }
  layout(); app.say(t);
  app.hooks = { lineText: () => t, point: () => null, solved: () => false };
  return { destroy() {}, resize() { layout(); } };
}

export function pauseScreen(app, { chapter }) {
  const root = div('screen pause', app.ui, 'position:absolute;inset:0;'); app.setScene({ name: 'spring-pen', mode: 'story', hour: 'dusk', season: 'winter' });
  const t = PAUSE_LINE; const pl = plate({ who: 'narrator', text: t, hear: () => app.say(t) }); root.appendChild(pl);
  const rest = button(() => app.go('title'), { icon: 'rest', label: 'Rest', cls: 'primary', w: 180, h: 110, name: 'rest' }); const keep = button(() => app.go('rest', { chapter }), { icon: 'next', label: 'Keep going', cls: 'primary', w: 180, h: 110, name: 'keep-going' }); root.append(rest, keep);
  function layout() { const L2 = app.L; const w = Math.min(640, L2.w - 40); pl.style.cssText += `left:${(L2.w - w) / 2}px;top:${L2.h * 0.3}px;width:${w}px;`; [rest, keep].forEach((b, k) => { b.style.cssText += `position:absolute;left:${L2.w / 2 - 190 + k * 200}px;top:${L2.h * 0.3 + 150}px;`; }); }
  layout(); app.say(t); app.hooks = { lineText: () => t, point: () => null, solved: () => false };
  return { destroy() {}, resize() { layout(); } };
}
export { resume, startChapter, CHAPTER_TITLES, TAB, iconSvg };
