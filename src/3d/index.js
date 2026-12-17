import * as THREE from 'three';
import { makeKit, FINISH, WOOD } from './core/util.js';
import { buildMaterials } from './scene/materials.js';
import { buildEnvironment, TIMES } from './scene/environment.js';
import { buildArchitecture } from './scene/architecture.js';
import { placeFurniture } from './scene/furniture.js';
import { buildPergola } from './scene/pergola.js';
import { buildGlass } from './scene/glass.js';
import { buildGarden } from './scene/garden.js';
import { buildFamily } from './characters/family.js';
import { buildHotspots } from './ui/hotspots.js';
import { createEngine } from './core/engine.js';
import { DEFAULT_CFG } from '../lib/config-codec.js';

const tick = () => new Promise((r) => setTimeout(r, 0));

/**
 * Monte le showroom 3D dans `container`. Retourne une API de pilotage (toutes les commandes agissent sur la scène).
 * Lève l'erreur 'WEBGL_UNAVAILABLE' si WebGL n'est pas disponible.
 */
export async function mountShowroom(container, opts = {}) {
  const { onProgress = () => {}, onChange = () => {}, config = null, hotspots = true } = opts;
  const canvas = document.createElement('canvas'); canvas.tabIndex = 0; canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Propriété en 3D avec pergola, vérandas et baie coulissante. Les mêmes commandes sont disponibles dans le panneau.');
  container.prepend(canvas);
  let renderer;
  try { renderer = (opts._createRenderer || ((c) => new THREE.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance' })))(canvas); } catch { canvas.remove(); throw new Error('WEBGL_UNAVAILABLE'); }
  const mobile = innerWidth < 760 || /Android|iPhone|iPad/i.test(navigator.userAgent), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .55;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, .2, 700);
  const ctx = { THREE, scene, camera, renderer, mobile, reduced, U: { uT: { value: 0 } }, anim: [], specs: [], fls: [], flags: { placeholderCharacters: true } };
  const stages = [['Matériaux', () => buildMaterials(ctx)], ['Ciel et lumière', () => { ctx.kit = makeKit(scene, ctx.mats); buildEnvironment(ctx); }], ['Villa', () => buildArchitecture(ctx)],
    ['Mobilier', () => placeFurniture(ctx)], ['Pergola', () => buildPergola(ctx)], ['Vitrages et vérandas', () => buildGlass(ctx)], ['Jardin', () => buildGarden(ctx)], ['Personnages', () => buildFamily(ctx)]];
  for (let i = 0; i < stages.length; i++) { onProgress(i / stages.length, stages[i][0]); await tick(); stages[i][1](); }
  ctx.onInteract = opts.onInteract; ctx.onView = opts.onView;
  const engine = createEngine(ctx, container);
  if (hotspots) buildHotspots(ctx, container, (v) => engine.view(v));
  const cfg = JSON.parse(JSON.stringify(DEFAULT_CFG)), subs = new Set([onChange]);
  const emit = () => subs.forEach((f) => f(JSON.parse(JSON.stringify(cfg))));
  const api = {
    get config() { return JSON.parse(JSON.stringify(cfg)); },
    flags: ctx.flags, engine,
    setSlats(deg) { cfg.slats = deg; ctx.pergola.setSlats(deg); emit(); },
    setFinish(id) { cfg.finish = id; ctx.finish('pergola', FINISH[id]); emit(); },
    setLed(p) { Object.assign(cfg.led, p); ctx.pergola.setLed({ on: cfg.led.on, color: cfg.led.color, b: cfg.led.b }); emit(); },
    setCurtain(side, open) { (side === 'B' ? ['L', 'R'] : [side]).forEach((s) => { cfg.curtains[s] = open ? 1 : 0; }); ctx.pergola.setCurtain(side, open); emit(); },
    setTime(id) { cfg.time = id; ctx.env.goTo(TIMES[id]); emit(); },
    setGlass(g) { cfg.glass = g; ctx.glassTint(g === 'teinte'); emit(); },
    setSlide(which, open) { cfg[which].open = open ? 1 : 0; ctx.slides[which].t = open ? 1 : 0; emit(); },
    setSlideFinish(which, id) { cfg[which].finish = id; ctx.finish(which, (which === 'wood' ? WOOD : FINISH)[id]); emit(); },
    view: (n) => engine.view(n), resetView: () => engine.resetView(), fullscreen: () => engine.fullscreen(),
    setConfig(c) {
      const n = { ...DEFAULT_CFG, ...c };
      api.setSlats(n.slats); api.setFinish(n.finish); api.setLed(n.led); api.setCurtain('L', n.curtains.L); api.setCurtain('R', n.curtains.R); api.setGlass(n.glass); api.setTime(n.time);
      for (const w of ['main', 'alu', 'wood']) { api.setSlide(w, n[w].open); api.setSlideFinish(w, n[w].finish); }
    },
    reset() { api.setConfig(DEFAULT_CFG); engine.resetView(); },
    onChange(f) { subs.add(f); return () => subs.delete(f); },
    start: engine.start, stop: engine.stop,
    destroy() { engine.dispose(); subs.clear(); },
  };
  Object.defineProperty(api, '_ctx', { value: ctx }); // accès réservé aux tests
  ctx.env.setTime(TIMES[cfg.time]); ctx.env.envLater();
  api.setConfig(config || DEFAULT_CFG);
  onProgress(1, 'Prêt');
  await new Promise((resolve) => { ctx.onFirstFrame = resolve; engine.start(); setTimeout(resolve, 4000); });
  return api;
}
