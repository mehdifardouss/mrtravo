import * as THREE from 'three';
import { cl, ang } from './util.js';

export const VIEWS = { // [cibleX, cibleY, cibleZ, lacet, tangage, rayon]
  ensemble: [0, 3.4, -4, .5, .22, 62], jardin: [0, 1.9, -3.1, .1, .08, 9.8], pergola: [0, 1.5, -3.4, -.4, .18, 12], piscine: [0, .5, 6, -.75, .16, 21],
  sous: [0, 2.4, -3.2, .15, -.1, 4.8], baie: [0, 1.9, -6, .12, .06, 13], alu: [-15.5, 1.7, 9, .55, .14, 13.5], bois: [15.5, 1.7, 9.5, -.55, .14, 13.5],
};
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

/** Caméra orbitale (souris, tactile, clavier, joystick), boucle de rendu, pause hors écran, qualité adaptative, libération mémoire. */
export function createEngine(ctx, container) {
  const { renderer, scene, camera: cam, mobile, reduced } = ctx, cv = renderer.domElement, ac = new AbortController(), opt = { signal: ac.signal };
  const PRM = Math.min(window.devicePixelRatio || 1, mobile ? 1.6 : 2); let PR = PRM, tier = 0;
  renderer.setPixelRatio(PR);
  const tg = new THREE.Vector3(0, 1.9, -3), tT = tg.clone();
  let yaw = .9, yT = .9, pit = .4, pT = .4, rd = 64, rT = 64, mult = 1, vi = 'jardin', dirty = false, idle = 0, dr = false, btn = 0, lx = 0, ly = 0, tx0 = 0, ty0 = 0, tt0 = 0, lastTap = 0, pd = 0, pcx = 0, pcy = 0, yv = 0, pv = 0;
  const pts = new Map(), keys = {}, joy = { x: 0, y: 0 };
  const view = (n) => { const v = VIEWS[n] || VIEWS.jardin; vi = n in VIEWS ? n : 'jardin'; tT.set(v[0], v[1], v[2]); yT = v[3]; pT = v[4]; rT = v[5] * mult; yv = pv = 0; dirty = false; idle = performance.now(); ctx.onView?.(vi); };
  const zoom = (f) => { rT = cl(rT * f, 2.4, 66); dirty = true; };
  const pan = (dx, dy) => { const k = rd * .0018, c = Math.cos(yaw), s = Math.sin(yaw); tT.x = cl(tT.x - c * dx * k - s * dy * k, -26, 26); tT.z = cl(tT.z + s * dx * k - c * dy * k, -9, 28); dirty = true; };
  const hint = () => ctx.onInteract?.();
  /* pointeur */
  cv.addEventListener('pointerdown', (e) => { try { cv.setPointerCapture(e.pointerId); } catch { /* ignoré */ } cv.focus({ preventScroll: true }); pts.set(e.pointerId, [e.clientX, e.clientY]); btn = e.button; dr = true; lx = tx0 = e.clientX; ly = ty0 = e.clientY; tt0 = performance.now(); yv = pv = 0; pd = 0; dirty = true; hint(); }, opt);
  cv.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) return;
    if (pts.size > 1) { p[0] = e.clientX; p[1] = e.clientY; const [a, b] = [...pts.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2; if (pd) { zoom(pd / q); pan(cx - pcx, cy - pcy); } pd = q; pcx = cx; pcy = cy; return; }
    const dx = e.clientX - lx, dy = e.clientY - ly; p[0] = lx = e.clientX; p[1] = ly = e.clientY;
    if (e.pointerType === 'mouse' && (btn === 2 || btn === 1 || e.shiftKey || e.ctrlKey)) pan(dx, dy); else { yv = dx * .0055; pv = dy * .0045; yT -= yv; pT = cl(pT + pv, -.15, 1.2); }
  }, opt);
  const up = (e) => { const was = pts.get(e.pointerId); pts.delete(e.pointerId); pd = 0; if (pts.size) { const r = [...pts.values()][0]; lx = r[0]; ly = r[1]; } else { dr = false; if (was && e.type === 'pointerup' && Math.hypot(e.clientX - tx0, e.clientY - ty0) < 8 && performance.now() - tt0 < 260) { const nw = performance.now(); if (nw - lastTap < 320) view('jardin'); lastTap = nw; } } };
  cv.addEventListener('pointerup', up, opt); cv.addEventListener('pointercancel', up, opt); cv.addEventListener('contextmenu', (e) => e.preventDefault(), opt);
  cv.addEventListener('wheel', (e) => { if (container.dataset.scroll === '1' && !(e.ctrlKey || e.metaKey)) return; e.preventDefault(); zoom(Math.exp(e.deltaY * .0012)); hint(); }, { ...opt, passive: false });
  cv.addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); if (k === 'r' || k === '0' || k === 'home') { view('jardin'); return; } if (k === 'f') { fullscreen(); return; } keys[k] = true; if (k.startsWith('arrow')) e.preventDefault(); hint(); }, opt);
  cv.addEventListener('keyup', (e) => { delete keys[e.key.toLowerCase()]; }, opt); cv.addEventListener('blur', () => { for (const k in keys) delete keys[k]; }, opt);
  /* boutons rapides et joystick (tactile) */
  const qa = document.createElement('div'); qa.className = 'qa'; qa.setAttribute('role', 'toolbar'); qa.setAttribute('aria-label', 'Actions rapides');
  const mkBtn = (label, d, fn, pressed) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; b.innerHTML = icon(d); if (pressed != null) b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', fn); qa.append(b); return b; };
  const joyEl = document.createElement('div'); joyEl.className = 'joy'; joyEl.innerHTML = '<i></i>'; joyEl.setAttribute('aria-hidden', 'true'); const knob = joyEl.firstChild;
  const fullscreen = () => { if (document.fullscreenElement) document.exitFullscreen(); else container.requestFullscreen?.(); };
  const jb = mkBtn('Afficher ou masquer le joystick', 'M12 3v4M12 17v4M3 12h4M17 12h4M8 8l-2-2M16 8l2-2M8 16l-2 2M16 16l2 2', () => { const on = joyEl.classList.toggle('on'); jb.setAttribute('aria-pressed', String(on)); }, false);
  mkBtn('Revenir à la vue initiale', 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-5h4v5', () => view('jardin'));
  if (container.requestFullscreen) mkBtn('Plein écran', 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', fullscreen);
  container.append(qa, joyEl);
  const jmv = (e) => { const r = joyEl.getBoundingClientRect(), R0 = r.width / 2 - 24; let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const mg = Math.hypot(dx, dy); if (mg > R0) { dx *= R0 / mg; dy *= R0 / mg; } joy.x = dx / R0; joy.y = dy / R0; knob.style.transform = `translate(${dx}px,${dy}px)`; };
  joyEl.addEventListener('pointerdown', (e) => { joyEl.setPointerCapture(e.pointerId); jmv(e); }, opt);
  joyEl.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') jmv(e); }, opt);
  const jup = () => { joy.x = joy.y = 0; knob.style.transform = ''; }; joyEl.addEventListener('pointerup', jup, opt); joyEl.addEventListener('pointercancel', jup, opt);
  if (window.matchMedia?.('(pointer:coarse)').matches) { joyEl.classList.add('on'); jb.setAttribute('aria-pressed', 'true'); }
  /* taille */
  const resize = () => { const w = container.clientWidth || 800, h = container.clientHeight || 500, r = w / h; renderer.setSize(w, h, false); cam.aspect = r; cam.updateProjectionMatrix(); const m = r < .75 ? 1.7 : r < 1.2 ? 1.3 : 1; if (m !== mult) { mult = m; if (!dirty) view(vi); } };
  let ro = null; if ('ResizeObserver' in window) { ro = new ResizeObserver(resize); ro.observe(container); }
  /* boucle */
  let raf = 0, running = false, last = 0, T = 0, fpsA = 60, qt = 0, first = false, inView = true;
  const frame = (now) => {
    if (!running) return; raf = requestAnimationFrame(frame);
    const raw = Math.max(.001, (now - last) / 1000); last = now; const dt = Math.min(.05, raw); T += dt; if (raw < .5) fpsA += (1 / raw - fpsA) * .04;
    ctx.U.uT.value = reduced ? 0 : T; for (const f of ctx.anim) f(dt, T);
    const f = reduced ? 1 : (T < 3.2 ? .04 : .09);
    if (keys.arrowleft) { yT -= .025; dirty = true; } if (keys.arrowright) { yT += .025; dirty = true; } if (keys.arrowup) { pT = cl(pT + .015, -.15, 1.2); dirty = true; } if (keys.arrowdown) { pT = cl(pT - .015, -.15, 1.2); dirty = true; }
    if (keys.w || keys.z) pan(0, 6); if (keys.s) pan(0, -6); if (keys.a || keys.q) pan(6, 0); if (keys.d) pan(-6, 0); if (keys['+'] || keys['=']) zoom(.985); if (keys['-']) zoom(1.015);
    if (joy.x || joy.y) pan(-joy.x * 7, -joy.y * 7);
    if (!dr) { yT -= yv; pT = cl(pT + pv, -.15, 1.2); yv *= .9; pv *= .9; } yT = cl(yT, -1.9, 1.9);
    tg.lerp(tT, f); yaw += (yT - yaw) * f; pit += (pT - pit) * f; rd += (rT - rd) * f;
    const sw = (!dr && !reduced && !dirty && performance.now() - idle > 4000) ? Math.sin(T * .3) * .03 : 0, y = yaw + sw, cp = Math.cos(pit);
    cam.position.set(cl(tg.x + rd * Math.sin(y) * cp, -95, 95), Math.max(.5, tg.y + rd * Math.sin(pit)), cl(tg.z + rd * Math.cos(y) * cp, -95, 95)); cam.lookAt(tg);
    renderer.render(scene, cam); ctx.hotspots?.update();
    if (!first) { first = true; ctx.onFirstFrame?.(); }
    if (T > 4 && now - qt > 1800) { qt = now; if (fpsA < 38) { if (PR > .85) { PR = Math.max(.8, PR - .2); renderer.setPixelRatio(PR); resize(); } else if (tier < 1) { tier = 1; ctx.lights.sun.shadow.mapSize.set(1024, 1024); ctx.lights.sun.shadow.map?.dispose(); ctx.lights.sun.shadow.map = null; if (ctx.grass) ctx.grass.count = Math.floor(ctx.grass.count * .5); } } else if (fpsA > 57 && PR < PRM) { PR = Math.min(PRM, PR + .1); renderer.setPixelRatio(PR); resize(); } }
  };
  const start = () => { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const sync = () => (document.hidden || !inView ? stop() : start());
  let io = null; if ('IntersectionObserver' in window) { io = new IntersectionObserver((es) => { inView = es[0].isIntersecting; sync(); }, { threshold: .02 }); io.observe(container); }
  document.addEventListener('visibilitychange', sync, opt);
  /** Libère la mémoire GPU et retire tous les écouteurs. */
  const dispose = () => {
    stop(); ac.abort(); io?.disconnect(); ro?.disconnect(); ctx.hotspots?.dispose();
    const mats = new Set(), texs = new Set();
    scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => mats.add(m)); });
    mats.forEach((m) => { for (const k in m) if (m[k] && m[k].isTexture) texs.add(m[k]); m.dispose(); }); texs.forEach((t) => t.dispose());
    Object.values(ctx.tex || {}).forEach((t) => t.dispose?.()); ctx.env?.dispose?.(); renderer.dispose(); renderer.forceContextLoss?.(); cv.remove(); qa.remove(); joyEl.remove();
  };
  resize(); view('jardin'); rd = rT * 1.5; yaw = .9;
  return { view, resetView: () => view('jardin'), start, stop, dispose, fullscreen, zoom, resize, toggleJoystick: () => jb.click() };
}
