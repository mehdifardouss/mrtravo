import * as THREE from 'three';
import { setFinish } from '../core/util.js';

/** Baie coulissante à 4 vantaux sur 2 rails, et deux vérandas de démonstration (aluminium et bois). */
export function buildGlass(ctx) {
  const { kit: { B, F, spr }, mats: m, scene } = ctx;
  const mkSlide = (cx, y0, z, w, h, fm, n = 4) => {
    const pw = w / n, P = []; const o = { p: 0, t: 0 };
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group(), bx = cx - w / 2 + pw * (i + .5); g.position.set(bx, y0, z + (i % 2 ? -.13 : 0)); scene.add(g);
      const gm = new THREE.Mesh(new THREE.PlaneGeometry(pw - .12, h - .16), m.gl); gm.position.y = h / 2; gm.renderOrder = 2; g.add(gm);
      B(pw, .07, .1, fm, 0, h - .035, 0, g, false); B(pw, .07, .1, fm, 0, .035, 0, g, false); B(.07, h, .1, fm, -pw / 2 + .035, h / 2, 0, g, false); B(.07, h, .1, fm, pw / 2 - .035, h / 2, 0, g, false);
      B(.03, .45, .05, fm, (i % 2 ? -1 : 1) * (pw / 2 - .14), h * .5, .07, g, false);
      P.push({ g, bx });
    }
    o.up = () => { const e = o.p * o.p * (3 - 2 * o.p); P.forEach((q, i) => { q.g.position.x = q.bx + (i === 1 ? -pw * e : i === n - 2 ? pw * e : 0); }); };
    o.up(); return o;
  };
  const veranda = (cx, cz, w, d, hb, hf, fm, wood) => {
    const tau = Math.atan((hb - hf) / d), len = Math.hypot(d, hb - hf), yc = (hb + hf) / 2;
    [[-w / 2, -d / 2, hb], [w / 2, -d / 2, hb], [-w / 2, d / 2, hf], [w / 2, d / 2, hf]].forEach((q) => B(.16, q[2], .16, fm, cx + q[0], q[2] / 2, cz + q[1]));
    B(w + .2, .16, .16, fm, cx, hb, cz - d / 2); B(w + .2, .16, .16, fm, cx, hf, cz + d / 2);
    [-w / 2, w / 2].forEach((x) => { B(.12, .12, len, fm, cx + x, yc, cz).rotation.x = tau; });
    for (let i = 1; i < 5; i++) B(.08, .1, len, fm, cx - w / 2 + w * i / 5, yc + .05, cz).rotation.x = tau;
    const rg = new THREE.Mesh(new THREE.PlaneGeometry(w + .1, len), m.gl); rg.rotation.x = -Math.PI / 2 + tau; rg.position.set(cx, yc + .11, cz); scene.add(rg);
    [-1, 1].forEach((sd) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(d, 0); sh.lineTo(d, hf); sh.lineTo(0, hb); sh.closePath(); const sg = new THREE.Mesh(new THREE.ShapeGeometry(sh), m.gl); sg.rotation.y = -Math.PI / 2; sg.position.set(cx + sd * w / 2, 0, cz - d / 2); scene.add(sg); });
    B(w, hb, .2, m.plaster, cx, hb / 2, cz - d / 2 - .1);
    if (wood) B(w, .1, d, m.deck, cx, .05, cz); else F(w, d, m.apron, cx, .008, cz);
    ctx.furn.sofa(cx, cz - d / 2 + .8, 0, 3, .01); ctx.furn.tab(cx, cz - .2, 1.3, .9, .01); spr(m.spM, cx, hf - .3, cz, 3);
    return mkSlide(cx, 0, cz + d / 2, w, hf - .1, fm, 4);
  };
  ctx.slides = {
    main: mkSlide(0, .12, -6.1, 17.6, 3.38, m.slM, 4),
    alu: veranda(-15.5, 9, 7, 5, 3.2, 2.6, m.avM, false),
    wood: veranda(15.5, 9.5, 7, 5, 3.2, 2.6, m.wvM, true),
  };
  ctx.anim.push((dt) => { for (const o of Object.values(ctx.slides)) if (o.p !== o.t) { o.p += (o.t > o.p ? 1 : -1) * dt / 2.8; if ((o.t && o.p >= 1) || (!o.t && o.p <= 0)) o.p = o.t; o.up(); } });
  ctx.glassTint = (tint) => { if (tint) { m.gl.color.set(0x3E5359); m.gl.opacity = .55; } else { m.gl.color.set(0xA7C7CF); m.gl.opacity = .28; } };
  ctx.finish = (target, c) => setFinish({ main: m.slM, alu: m.avM, wood: m.wvM, pergola: m.fm }[target], c);
}
