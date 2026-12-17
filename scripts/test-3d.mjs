// Test de la scène 3D sans carte graphique : jsdom + moteur Three.js réel + rendu simulé.
// Vérifie la construction, toutes les commandes, les personnages (pas de NaN, pas de collision avec le mobilier) et la libération mémoire.
// Ne vérifie PAS le rendu visuel (impossible sans navigateur WebGL).
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body><div id="c"></div></body>', { pretendToBeVisual: true, url: 'http://localhost/' });
const w = dom.window;
const g2d = new Proxy({}, { get: (t, k) => (k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true });
w.HTMLCanvasElement.prototype.getContext = () => g2d;
Object.assign(globalThis, { window: w, document: w.document, AbortController: w.AbortController, matchMedia: () => ({ matches: false }), devicePixelRatio: 1 });
let queue = []; globalThis.requestAnimationFrame = (f) => (queue.push(f), queue.length); globalThis.cancelAnimationFrame = () => { queue = []; };
const setEnv = (ua, width) => { Object.defineProperty(globalThis, 'navigator', { value: { userAgent: ua }, configurable: true }); globalThis.innerWidth = width; };
const { mountShowroom } = await import('../src/3d/index.js');
let clock = 1000; const pump = (n, step = 50) => { for (let i = 0; i < n; i++) { const fs = queue.splice(0); clock += step; fs.forEach((f) => f(clock)); } };
const renderer = () => (c) => ({ domElement: c, shadowMap: {}, setPixelRatio() {}, setSize() {}, render() { this.frames = (this.frames || 0) + 1; }, dispose() { this.disposed = true; }, forceContextLoss() {}, toneMappingExposure: 1 });

async function run(label, ua, width) {
  setEnv(ua, width); queue = [];
  const el = document.getElementById('c'); el.replaceChildren();
  await assert.rejects(mountShowroom(el, { _createRenderer() { throw new Error('x'); } }), /WEBGL_UNAVAILABLE/, 'repli sans WebGL');
  const timer = setInterval(() => pump(1), 5);
  const api = await mountShowroom(el, { _createRenderer: renderer() });
  clearInterval(timer);
  const ctx = api._ctx; assert.ok(ctx.pergola && ctx.slides.main && ctx.family, 'scène complète');
  const R = (f) => Math.round(f * 1000) / 1000;
  // commandes : chacune doit agir sur l'objet 3D correspondant
  api.setSlats(80); api.setFinish('bois'); api.setLed({ on: true, color: '#FF3D8B', b: 80 }); api.setCurtain('B', false); api.setTime('nuit'); api.setGlass('teinte');
  api.setSlide('main', true); api.setSlide('alu', true); api.setSlide('wood', true); api.setSlideFinish('alu', 'blanc'); api.setSlideFinish('wood', 'noyer'); api.setSlideFinish('main', 'bois');
  for (const v of ['ensemble', 'jardin', 'pergola', 'baie', 'alu', 'bois', 'piscine', 'sous']) { api.view(v); pump(5); }
  api.view('pergola'); pump(400);
  assert.ok(Math.abs(ctx.pergola.slats[0].rotation.z - 80 * Math.PI / 180) < .02, 'lames à 80°');
  assert.equal(ctx.mats.fm.map, ctx.tex.wood, 'finition effet bois');
  assert.ok(ctx.pergola.led.i > .6, 'LED allumées'); assert.ok(R(ctx.pergola.led.cur.r) > R(ctx.pergola.led.cur.g), 'LED rose');
  assert.equal(ctx.pergola.curt.L.p, 0); assert.equal(ctx.pergola.curt.R.p, 0);
  assert.ok(Math.abs(ctx.env.t - 1) < .01 && ctx.env.d > .95, 'ambiance nuit');
  assert.equal(R(ctx.mats.gl.opacity), .55, 'vitrage teinté');
  assert.ok(ctx.slides.main.p === 1 && ctx.slides.alu.p === 1 && ctx.slides.wood.p === 1, 'panneaux ouverts');
  assert.ok(ctx.slides.main.up && Math.abs(ctx.slides.main.p) <= 1);
  assert.equal(ctx.mats.avM.map, null, 'cadre alu uni'); assert.equal(ctx.mats.slM.map, ctx.tex.wood, 'cadre baie en bois');
  assert.equal(api.config.slats, 80); api.setCurtain('L', true); pump(120); assert.equal(ctx.pergola.curt.L.p, 1, 'store gauche rouvert'); assert.equal(ctx.pergola.curt.R.p, 0, 'store droit indépendant');
  api.reset(); pump(200); assert.equal(api.config.slats, 55, 'réinitialisation'); assert.equal(ctx.pergola.led.on, false);
  // personnages : 20 minutes simulées
  const ch = ctx.family.chars, seen = { mother: new Set() }; let bad = 0, minTable = 9, minCoffee = 9, minSofa = 9;
  const dRect = (x, z, x0, x1, z0, z1) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
  for (let i = 0; i < 24000; i++) {
    pump(1); seen.mother.add(ch.mother.i);
    for (const [k, c] of Object.entries(ch)) { const p = c.p.g.position; if (![p.x, p.y, p.z].every(Number.isFinite) || p.y < -1.5 || p.y > 1) bad++; if (k === 'mother' && c.sit === 0 && c.walk > .5) { minTable = Math.min(minTable, Math.hypot(c.x - 3, c.z + 1.7)); minCoffee = Math.min(minCoffee, dRect(c.x, c.z, -.75, .75, -3.9, -2.9)); minSofa = Math.min(minSofa, dRect(c.x, c.z, -4.6, -1, -5.45, -4.5), dRect(c.x, c.z, 1, 4.6, -5.45, -4.5)); } }
  }
  assert.equal(bad, 0, 'aucune position invalide');
  assert.ok(seen.mother.size >= 10, `la mère enchaîne toutes ses actions (${seen.mother.size})`);
  assert.ok(minTable > 1.05, `la mère ne traverse pas la table (${R(minTable)})`); assert.ok(minCoffee > .25, `ni la table basse (${R(minCoffee)})`); assert.ok(minSofa > .2, `ni les canapés (${R(minSofa)})`);
  assert.ok(ch.boy.p.g.position.z > 2 && Math.abs(ch.boy.p.g.position.x) < 12, 'enfants dans la zone prévue');
  assert.ok([ctx.camera.position.x, ctx.camera.position.y, ctx.camera.position.z].every(Number.isFinite), 'caméra valide');
  let n = 0; ctx.scene.traverse(() => n++);
  const frames = api._ctx.renderer.frames; api.destroy(); assert.ok(ctx.renderer.disposed, 'libération du moteur'); assert.equal(el.querySelector('canvas'), null, 'canvas retiré');
  console.log(`✓ 3D ${label} : ${n} objets, ${frames} images simulées, tous les contrôles agissent sur la scène`);
}
await run('mobile', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)', 390);
await run('ordinateur', 'Mozilla/5.0 (X11; Linux x86_64)', 1440);
process.exit(0);
