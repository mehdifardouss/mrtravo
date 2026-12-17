import * as THREE from 'three';
import { cl } from '../core/util.js';
const PI = Math.PI;

/** Pergola bioclimatique : structure, lames orientables, LED RGB intégrées, stores latéraux déformables. */
export function buildPergola(ctx) {
  const { kit: { B }, mats: m, scene, mobile, lights: L } = ctx;
  const ZF = -.3, ZC = -3.06, PW = 5.6, NS = 17;
  [-PW, PW].forEach((x) => { B(.44, 3.4, .44, m.fm, x, 1.7, ZF); B(.3, 3.4, .3, m.fm, x * 1.045, 1.7, ZF); });
  B(11.8, .36, .3, m.fm, 0, 3.28, -5.82); B(12, .38, .34, m.fm, 0, 3.28, ZF); [-PW, PW].forEach((x) => B(.3, .34, 5.9, m.fm, x, 3.28, ZC));
  const slats = []; for (let i = 0; i < NS; i++) slats.push(B(.72, .08, 6, m.fm, -5.2 + i * .65, 3.6, ZC));
  const pg = new THREE.CylinderGeometry(.045, .045, .14, 8); pg.rotateX(PI / 2);
  const pins = new THREE.InstancedMesh(pg, m.dark, NS * 2), o = new THREE.Object3D();
  for (let i = 0; i < NS; i++) [-6.02, -.06].forEach((z, j) => { o.position.set(-5.2 + i * .65, 3.6, z); o.updateMatrix(); pins.setMatrixAt(i * 2 + j, o.matrix); });
  pins.castShadow = true; scene.add(pins);
  B(.5, .3, .34, m.dark, 5.8, 3.7, -5.3); // boîtier moteur
  /* LED RGB intégrées sous les poutres + halo */
  [[11.2, .05, .07, 0, ZF - .15, 0], [11.2, .05, .07, 0, -5.68, 0], [.07, .05, 5.6, -5.5, ZC, 1], [.07, .05, 5.6, 5.5, ZC, 1]].forEach((q) => {
    B(q[0], q[1], q[2], m.ledM, q[3], 3.075, q[4], null, false);
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(q[5] ? q[2] : q[0], .6), m.glowM); gp.position.set(q[3], 2.78, q[4]); if (q[5]) gp.rotation.y = PI / 2; gp.renderOrder = 3; scene.add(gp);
  });
  [-4.5, -1.5, 1.5, 4.5].forEach((x) => [ZF - .15, -5.68].forEach((z) => { B(.1, .03, .1, m.lampE, x, 3.08, z, null, false); ctx.kit.spr(m.spM, x, 2.95, z, 1.3); }));
  const LL = (mobile ? [[0, -1.8], [0, -4.6]] : [[-3, -1.8], [3, -1.8], [-3, -4.6], [3, -4.6]]).map((q) => { const l = new THREE.PointLight(0xFF3D8B, 0, 9, 2); l.position.set(q[0], 2.95, q[1]); scene.add(l); return l; });
  /* rails et stores */
  [-1, 1].forEach((sd) => { B(.06, .06, 5.7, m.railM, sd * 5.28, 3.1, ZC + .02, null, false); [-5.6, -3, -.4].forEach((z) => B(.3, .05, .06, m.railM, sd * 5.38, 3.1, z, null, false)); });
  const mkC = (side) => {
    const NX = mobile ? 80 : 120, NY = 10, g = new THREE.PlaneGeometry(1, 1, NX, NY), pa = g.attributes.position, n = pa.count, U0 = new Float32Array(n), V0 = new Float32Array(n);
    for (let i = 0; i < n; i++) { U0[i] = pa.getX(i) + .5; V0[i] = .5 - pa.getY(i); }
    const mesh = new THREE.Mesh(g, m.cloth); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
    const x0 = side * 5.28, c = { p: 1, t: 1 };
    c.up = (p, t) => {
      const s = p * p * (3 - 2 * p), k = 1 - .88 * s, amp = .018 + .05 * s;
      for (let j = 0; j < n; j++) { const u = U0[j], v = V0[j], ph = u * 14 * 6.2832 + v * .7; pa.setXYZ(j, x0 + amp * Math.sin(ph) * (1 + .18 * Math.sin(u * 9.1 + 1)) * (1 - .12 * v) + Math.sin(t * .9 + u * 3 + v * 1.3) * .01 * (.3 + s) * v, 3.06 - 2.92 * v, -5.78 + 5.5 * k * u); }
      pa.needsUpdate = true; g.computeVertexNormals();
    };
    c.up(1, 0); return c;
  };
  const curt = { L: mkC(-1), R: mkC(1) };
  /* état et API */
  const slat = { cur: 0, tar: 55 * PI / 180 }, led = { on: false, mode: 'c', col: new THREE.Color('#FFD9A0'), cur: new THREE.Color('#FFD9A0'), b: .7, i: 0 };
  const api = ctx.pergola = {
    slats, led, curt,
    setSlats: (deg) => { slat.tar = cl(deg, 0, 80) * PI / 180; },
    setLed: ({ on, color, b }) => {
      if (on != null) led.on = !!on; if (b != null) led.b = cl(b, 10, 100) / 100;
      if (color) { if (color === 'cycle') led.mode = 'cycle'; else { led.mode = 'c'; led.col.set(color); } }
    },
    setCurtain: (side, open) => { (side === 'B' ? ['L', 'R'] : [side]).forEach((s) => { curt[s].t = open ? 1 : 0; }); },
    moving: () => curt.L.p !== curt.L.t || curt.R.p !== curt.R.t,
  };
  const tc = new THREE.Color();
  ctx.anim.push((dt, T) => {
    slat.cur += (slat.tar - slat.cur) * (1 - Math.exp(-dt * (ctx.reduced ? 60 : 3)));
    for (let i = 0; i < slats.length; i++) slats[i].rotation.z = slat.cur;
    if (led.mode === 'cycle') led.col.setHSL((T * .05) % 1, .9, .55);
    const k = 1 - Math.exp(-dt * 4); led.cur.lerp(led.col, k); led.i += ((led.on ? led.b : 0) - led.i) * k;
    const d = ctx.env.d;
    tc.copy(led.cur); m.ledM.emissive.copy(tc); m.ledM.emissiveIntensity = led.i * (3.2 + 2.4 * d);
    m.glowM.color.copy(led.cur).multiplyScalar(led.i * (.85 + .7 * d));
    for (const l of LL) { l.color.copy(tc); l.intensity = led.i * (3.6 + 2.4 * d) * PI; }
    L.pg.intensity = d * 2.4 * PI * (1 - .75 * led.i);
    for (const s of ['L', 'R']) { const c = curt[s]; if (c.p !== c.t) { c.p += (c.t > c.p ? 1 : -1) * dt / 3; if ((c.t && c.p >= 1) || (!c.t && c.p <= 0)) c.p = c.t; c.up(c.p, T); } }
  });
}
