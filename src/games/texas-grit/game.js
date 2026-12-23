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

  function safe() { const s = getComputedStyle(probe); return { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 }; }
  function measure() { const r = stage.getBoundingClientRect(); const w = Math.round(r.width) || innerWidth; const h = Math.round(r.height) || innerHeight; app.L = layout(w, h, safe()); return app.L; }
  measure();

  /** Change the save and write it at once. */
  app.update = (fn) => { fn(app.state); writeSave(app.state); for (const l of app.listeners) l(app.state); };
  app.at = (patch) => app.update((s) => { s.at = { ...s.at, ...patch }; });
  app.hasSave = () => hasSave(app.state);
  app.say = (text, who = 'narrator') => speech.speak(text, who);
  app.cancelSpeech = () => speech.cancel();

  // ---- scenes -----------------------------------------------------------------------------------------------
  let sceneKey = ''; let sceneSerial = 0; const sceneCache = new Map();
  app.sceneInfo = null;
  app.setScene = async (spec) => {
    const L = app.L; const key = `${spec.name}|${spec.hour || ''}|${spec.season || ''}|${spec.mode || ''}|${spec.extra || ''}|${L.w}x${L.h}`;
    if (key === sceneKey) return; sceneKey = key; const my = ++sceneSerial; app.sceneInfo = { ...spec, w: L.w, h: L.h, ground: L.ground, groundTop: L.groundTop, orientation: L.land ? 'landscape' : 'portrait' };
    let built = sceneCache.get(key);
    if (!built) { built = await buildScene({ ...spec, W: L.w, H: L.h, groundTop: L.groundTop, dpr: dprNow(), land: L.land, L }); if (sceneCache.size > 6) sceneCache.delete(sceneCache.keys().next().value); sceneCache.set(key, built); }
    if (my !== sceneSerial) return;
    const sw = (cv, holder, z) => { const old = [...holder.children]; cv.style.cssText = `position:absolute;left:0;top:0;width:${L.w}px;height:${L.h}px;opacity:0;transition:opacity 300ms;`; holder.appendChild(cv); requestAnimationFrame(() => requestAnimationFrame(() => { cv.style.opacity = '1'; })); setTimeout(() => old.forEach((o) => o.remove()), 340); };
    sw(built.bg, bgHolder); if (built.over) { built.over.dataset.over = '1'; sw(built.over, overHolder); } else overHolder.textContent = '';
    app.sceneBuilt = built;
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
