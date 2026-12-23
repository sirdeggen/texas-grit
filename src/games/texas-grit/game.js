// Texas Grit: mount() builds the stage, the save, the voice and the router. Screens live in ui/.
import { readSave, writeSave, fresh, hasSave } from './save.js';
import { layout } from './ui/layout.js';
import { createSpeech } from './speech.js';
import { frame } from './ui/hud.js';
import { buildScene } from './art/stage-scenes.js';
import { dprNow } from './art/ink.js';
import { createSoundscape } from './sound/soundscape.js';
import { installTestHook } from './testhook.js';
import { SCREENS_MAP } from './ui/screens.js';

const bedFor = (spec) => { const n = spec.name; const h = spec.hour; if (n === 'norther-pasture') return ['norther']; if (n === 'summer-yard') return ['wind', 'cicadas']; if (n === 'fall-grove' || n === 'chime-porch') return ['wind', 'creek']; if (n === 'spring-pen' || n === 'spring-return' || n === 'title') return ['wind', 'birds']; if (n === 'calm-dusk' || n === 'night-sky') return ['wind', 'crickets']; if (n === 'ranch') return h === 'dawn' || h === 'morning' ? ['wind', 'birds'] : h === 'dusk' || h === 'night' ? ['wind', 'crickets', 'chime'] : ['wind']; if (n === 'winter-barn' || n === 'pulley-gate') return ['wind']; return ['wind']; };
export function mount(root, { audio = null, onHome = () => {} } = {}) {
  root.textContent = '';
  const stage = document.createElement('div'); stage.className = 'stage'; root.appendChild(stage);
  const bgHolder = document.createElement('div'); bgHolder.className = 'layer bgs'; stage.appendChild(bgHolder);
  const overHolder = document.createElement('div'); overHolder.className = 'layer overs'; overHolder.style.zIndex = '12'; stage.appendChild(overHolder);
  const ui = document.createElement('div'); ui.className = 'ui'; ui.style.cssText = 'position:absolute;inset:0;z-index:20;'; stage.appendChild(ui);
  stage.appendChild(frame());
  const probe = document.createElement('div'); probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);inset:0;'; stage.appendChild(probe);

  const speech = createSpeech(audio);
  const app = {
    root, stage, ui, audio, onHome, speech, state: readSave(), L: null, screen: null, screenName: null, listeners: new Set(), sitting: 0, hooks: {},
    sfx: () => {},
  };
  const sound = createSoundscape(audio, () => app.state.settings);
  app.sound = sound; app.sfx = (n, o) => sound.play(n, o);
  speech.setOn(app.state.settings.voice);
  let lastSound = app.state.settings.sound; let lastVoice = app.state.settings.voice;
  app.listeners.add((st) => { if (st.settings.voice !== lastVoice) { lastVoice = st.settings.voice; speech.setOn(lastVoice); } if (st.settings.sound !== lastSound) { lastSound = st.settings.sound; sound.sync(); } });

  function safe() { const s = getComputedStyle(probe); return { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 }; }
  function measure() { const r = stage.getBoundingClientRect(); const w = Math.round(r.width) || innerWidth; const h = Math.round(r.height) || innerHeight; app.L = layout(w, h, safe()); stage.classList.toggle('phone', app.L.phone); return app.L; }
  measure();

  /** Change the save and write it at once. */
  app.update = (fn) => { fn(app.state); writeSave(app.state); for (const l of app.listeners) l(app.state); };
  app.at = (patch) => app.update((s) => { s.at = { ...s.at, ...patch }; });
  app.hasSave = () => hasSave(app.state);
  app.say = (text, who = 'narrator') => { sound.duck?.(true); const p = speech.speak(text, who); Promise.resolve(p).then(() => setTimeout(() => sound.duck?.(false), 600), () => sound.duck?.(false)); return p; };
  app.cancelSpeech = () => speech.cancel();

  // ---- scenes -----------------------------------------------------------------------------------------------
  let sceneKey = ''; let sceneSerial = 0; const sceneCache = new Map();
  app.sceneInfo = null;
  app.refreshScene = () => { sceneKey = ''; sceneCache.clear(); if (app.sceneInfo) app.setScene({ ...app.sceneInfo }); };
  app.setScene = async (spec) => {
    const L = app.L; const key = `${spec.name}|${spec.hour || ''}|${spec.season || ''}|${spec.mode || ''}|${spec.extra || ''}|${L.w}x${L.h}`;
    if (key === sceneKey) return; sceneKey = key; const my = ++sceneSerial; app.sceneInfo = { ...spec, w: L.w, h: L.h, ground: L.ground, groundTop: L.groundTop, orientation: L.land ? 'landscape' : 'portrait' };
    let built = sceneCache.get(key);
    if (!built) { built = await buildScene({ ...spec, W: L.w, H: L.h, groundTop: L.groundTop, dpr: dprNow(), land: L.land, L }); sceneCache.set(key, built); while (sceneCache.size > 2) { const [k0, old] = sceneCache.entries().next().value; sceneCache.delete(k0); setTimeout(() => { for (const cv of [old.bg, old.over]) if (cv && !cv.isConnected) { cv.width = 0; cv.height = 0; } }, 1500); } }
    if (my !== sceneSerial) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; const first = !bgHolder.children.length; const prevName = app.prevSceneName; app.prevSceneName = spec.name;
    const mode = reduced || first ? 'fade' : spec.steps ? 'steps' : prevName !== spec.name ? 'wipe' : 'fade';
    const sw = (cv, holder) => { const old = [...holder.children].filter((o) => o !== cv); holder._cur = cv; const drop = (list) => list.forEach((o) => { if (o !== holder._cur) o.remove(); }); cv.style.cssText = `position:absolute;left:0;top:0;width:${L.w}px;height:${L.h}px;`;
      if (mode === 'fade') { cv.style.opacity = '0'; cv.style.transition = `opacity ${reduced ? 150 : 300}ms`; holder.appendChild(cv); requestAnimationFrame(() => requestAnimationFrame(() => { cv.style.opacity = '1'; })); setTimeout(() => drop(old), reduced ? 180 : 340); return; }
      holder.appendChild(cv); if (mode === 'wipe') { cv.style.clipPath = 'inset(0 100% 0 0)'; cv.style.transition = 'clip-path 700ms linear'; requestAnimationFrame(() => requestAnimationFrame(() => { cv.style.clipPath = 'inset(0 0 0 0)'; })); }
      else { let k = 0; const stepTo = ['inset(0 0 66% 0)', 'inset(0 0 33% 0)', 'inset(0 0 0 0)']; cv.style.clipPath = 'inset(0 0 100% 0)'; const run = () => { cv.style.clipPath = stepTo[k++]; if (k < 3) setTimeout(run, 400); }; requestAnimationFrame(run); }
      setTimeout(() => drop(old), mode === 'wipe' ? 760 : 1260); if (holder === bgHolder) roller(mode); };
    const roller = (m) => { if (m !== 'wipe') return; const r = document.createElement('div'); r.className = 'brayer'; stage.appendChild(r); setTimeout(() => r.remove(), 800); };
    sw(built.bg, bgHolder); if (built.over) { built.over.dataset.over = '1'; sw(built.over, overHolder); } else overHolder.textContent = '';
    app.sceneBuilt = built; sound.setBed(bedFor(spec));
  };

  // ---- screens ------------------------------------------------------------------------------------------------
  app.go = (name, params = {}) => {
    if (app.screen?.destroy) { try { app.screen.destroy(); } catch { /* a screen never stops the next one */ } }
    ui.textContent = ''; speech.cancel(); app.hooks = {}; app.busy = false;
    app.screenName = name; const make = SCREENS_MAP[name]; app.screen = make(app, params) || {}; app.params = params;
    return app.screen;
  };
  app.busyFor = (ms) => { app.busy = true; clearTimeout(app._bt); app._bt = setTimeout(() => { app.busy = false; }, ms); };

  let raf = 0; let lastSize = '';
  function relayout() { raf = 0; const before = lastSize; measure(); lastSize = `${app.L.w}x${app.L.h}`; if (before === lastSize) return; sceneKey = ''; app.screen?.resize?.(app.L); if (app.sceneInfo) app.setScene(app.sceneInfo); }
  const ro = new ResizeObserver(() => { if (!raf) raf = requestAnimationFrame(relayout); });
  ro.observe(stage); window.addEventListener('resize', () => { if (!raf) raf = requestAnimationFrame(relayout); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stage.dataset.paused = '1'; sound.pause?.(); speech.cancel(); } else { delete stage.dataset.paused; sound.resume?.(); } });
  if (document.fonts?.addEventListener) document.fonts.addEventListener('loadingdone', () => { app.screen?.fonts?.(); });

  installTestHook(app);
  if (import.meta.env?.DEV) window.__tgApp = app;
  app.go('title');
  app.destroy = () => { ro.disconnect(); app.screen?.destroy?.(); speech.destroy(); sound.stop?.(); };
  return app;
}
export { fresh };
