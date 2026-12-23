// The title: a living illustration with the name lettered into the sign, and large picture buttons.
import { button, place, div } from './hud.js';
import { makePuppet } from '../art/people.js';
import { animalEl } from '../art/animals.js';
import { titleView, toStage, titleGeom } from '../art/scenes.js';
import { titleMenu, titleTop } from './layout.js';
import { puppetLife } from './puppets.js';
import { resume, startChapter, chapterTitle } from '../flow.js';

export function titleScreen(app) {
  const root = div('screen title', app.ui, 'position:absolute;inset:0;'); app.setScene({ name: 'title', mode: 'story' });
  const fig = div('figs', root, 'position:absolute;inset:0;z-index:6;pointer-events:none;'); const menu = div('menu', root, 'position:absolute;inset:0;z-index:30;');
  let life = []; let btn = {};
  const has = app.hasSave();
  const chapName = () => { const c = app.state.chapter; return c >= 6 ? 'Spring again' : `Chapter ${Math.max(1, Math.min(5, app.state.at.chapter || c))}`; };
  function build() {
    life.forEach((l) => l.stop()); life = []; fig.textContent = ''; menu.textContent = ''; btn = {}; root.querySelectorAll('.signhold').forEach((n) => n.remove());
    const L = app.L; const v = titleView(L.w, L.h); const land = v.land; const s = v.s; const G = titleGeom(v); const P = (x, y) => toStage(v, x, y);
    // characters, drawn in the picture at their places
    const ph = L.phone; const aud = land ? { x: 860, feet: 645, h: 246 } : ph ? { x: 440, feet: 705, h: 262 } : { x: 513, feet: 819, h: 307 }; const pick = land ? { x: -52, feet: 652, h: 178 } : ph ? { x: 150, feet: 700, h: 190 } : { x: 140, feet: 799, h: 266 }; const bis = land ? { x: 470, feet: 614, h: 77 } : ph ? { x: 340, feet: 708, h: 74 } : { x: 60, feet: 819, h: 90 };
    const ap = makePuppet('audrey', Math.round(aud.h * s), { pose: 'idle' }); const [ax, ay] = P(aud.x, aud.feet); ap.el.style.left = `${ax + (land ? 65 * s : 55 * s) - 0.46 * ap.H}px`; ap.el.style.top = `${ay - ap.H}px`; fig.appendChild(ap.el); life.push(puppetLife(ap));
    const pk = animalEl('pickle', Math.round(pick.h * s), 'idle'); const [kx, ky] = P(pick.x, pick.feet); pk.style.left = `${kx}px`; pk.style.top = `${ky - pk.h}px`; fig.appendChild(pk);
    const bs = animalEl('biscuit', Math.round(bis.h * s * 1.25), 'sit'); const [bx, by] = P(bis.x, bis.feet); bs.style.left = `${bx}px`; bs.style.top = `${by - bs.h}px`; fig.appendChild(bs);
    // menu: design rectangles scaled to the stage, never below the finger sizes
    const mk = (name, label, icon, cls, r, sub, onPress, row) => { const b = button(onPress, { icon, label: sub ? '' : label, cls, w: r.w, h: r.h, name, aria: sub ? `${label}. ${sub}` : label }); if (sub) { const col = document.createElement('span'); col.className = 'col'; col.innerHTML = `<span class="lab">${label}</span><span class="sub">${sub}</span>`; b.appendChild(col); b.classList.add('hasub'); } if (row) b.classList.add('rowb'); b.style.position = 'absolute'; b.style.left = `${r.x}px`; b.style.top = `${r.y}px`; b.style.transformOrigin = '0 0'; b.style.transform = `scale(${rects.k})`; menu.appendChild(b); btn[name] = b; return b; };
    const rects = titleMenu(L); const top = titleTop(L);
    if (has) mk('continue', 'Continue', 'next', 'primary', rects.main, chapName(), () => resume(app), true); else mk('begin', 'Begin', 'next', 'primary', rects.main, null, () => { startChapter(app, 1); }, true);
    if (has) { mk('new', 'New game', 'rest', 'second', rects.a, null, () => app.go('confirm')); mk('free', 'Free play', 'free', 'second', rects.b, null, () => app.go('print', { back: 'title' })); mk('ranch', 'Ranch', 'ranch', 'second', rects.c, null, () => app.go('ranch', { back: 'title' })); }
    else { mk('free', 'Free play', 'free', 'second', rects.a, null, () => app.go('print', { back: 'title' })); mk('ranch', 'Ranch', 'ranch', 'second', rects.b, null, () => app.go('ranch', { back: 'title' })); }
    // holding the sign for 600 ms opens the Grown-ups note, like the corner button does
    { const [hx, hy] = P(G.sign[0], G.sign[1]); const [hx2, hy2] = P(G.sign[2], G.sign[3]); const hold = document.createElement('div'); hold.className = 'signhold'; hold.setAttribute('role', 'button'); hold.setAttribute('aria-label', 'Hold to open the note for grown-ups'); hold.style.cssText = `position:absolute;left:${hx}px;top:${hy}px;width:${hx2 - hx}px;height:${hy2 - hy}px;z-index:20;`; let t = 0; hold.addEventListener('pointerdown', () => { t = setTimeout(() => app.go('grownups', { back: 'title' }), 600); }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) hold.addEventListener(ev, () => clearTimeout(t)); fig.parentElement.insertBefore(hold, menu); }
    const home = button(() => app.onHome(), { icon: 'home', label: 'Home', size: 80, cls: 'paper', name: 'home' }); menu.appendChild(home); place(home, L.home);
    // top right: Grown-ups, Voice, Sound
    const st = app.state.settings; const tr = (name, label, icon, on, fn) => { const b = button(fn, { icon, label, w: top[name].w, h: 70, cls: on === false ? 'dim off paper' : 'paper', aria: name === 'voice' ? `Voice, ${on ? 'on' : 'off'}` : name === 'sound' ? `Sound, ${on ? 'on' : 'off'}` : label, name }); b.classList.add('tiny'); b.style.position = 'absolute'; b.style.left = `${top[name].x}px`; b.style.top = `${top[name].y}px`; if (on === false) b.insertAdjacentHTML('beforeend', '<i class="slash"></i>'); menu.appendChild(b); btn[name] = b; };
    tr('grownups', 'Grown-ups', 'grownups', null, () => app.go('grownups', { back: 'title' }));
    tr('voice', 'Voice', 'voice', st.voice, () => { app.update((x) => { x.settings.voice = !x.settings.voice; }); app.speech.setOn(app.state.settings.voice); build(); });
    tr('sound', 'Sound', 'sound', st.sound, () => { app.update((x) => { x.settings.sound = !x.settings.sound; }); build(); });
  }
  build();
  app.hooks = { point: () => null, solved: () => false, lineText: () => 'Texas Grit', button: (n) => { const b = btn[n]; if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; } };
  return { destroy() { life.forEach((l) => l.stop()); }, resize() { build(); }, fonts() { app.refreshScene(); } };
}
