import * as THREE from 'three';
import { ang, cl } from '../core/util.js';
const PI = Math.PI;
const SKIN = [0xE0B08A, 0xC68E5F, 0x8D5B3B, 0xF1CBA5];

// Sièges : y = hauteur du dessus de l'assise ; (ex, ez) = point de sortie après s'être levé.
export const SEATS = {
  SOFA: { x: -3.7, z: -4.95, ry: 0, y: .585, ex: -3.7, ez: -3.95, ery: 0 },
  CHAIR_S: { x: 3, z: -.55, ry: PI, y: .585, ex: 2.1, ez: -.55, ery: -PI / 2 },
  CHAIR_N: { x: 3, z: -2.85, ry: 0, y: .585 },
  K1: { x: -1.4, z: 3.4, ry: 0, y: .16, ex: -1.4, ez: 2.7, ery: 0 },
  K2: { x: -.3, z: 3.4, ry: 0, y: .16, ex: -.3, ez: 2.7, ery: 0 },
};
const groundY = (x, z) => {
  if (x > -7.9 && x < 8.1 && z > -.4 && z < 2.95 && ((x + 7.9) % 3.2) < 3 && ((z + .15) % 1.6) < 1.4) return .12;
  if (Math.abs(x) < 6.4 && z < -.1 && z > -6) return .14; return .005;
};
const rootY = (S, s) => S.y + .09 * s - .95 * s;

/**
 * Famille de quatre personnages (père, mère, deux enfants) : silhouettes PROVISOIRES construites en formes arrondies,
 * avec squelette articulé, machine à états (marcher, s'asseoir, parler, jouer) et gestes.
 * Elles seront remplacées par des modèles GLB réalistes sous licence (voir README).
 */
export function buildFamily(ctx) {
  const { kit: { RB, P }, mats: m, scene } = ctx;
  const cache = {}, pm = (c, r) => cache[c + '_' + r] || (cache[c + '_' + r] = new THREE.MeshStandardMaterial({ color: c, roughness: r }));
  const eye = pm(0x2A1A10, .4), white = pm(0xF2F2EE, .5), mouth = pm(0x7A3A3A, .6), shoe = pm(0x191919, .6);
  const RF = (...a) => { const o = RB(...a); o.castShadow = false; return o; };

  function person(o) {
    const s = o.s || 1, hs = o.kid ? 1.16 : 1, g = new THREE.Group(), T0 = new THREE.Group(), Hd = new THREE.Group();
    const sk = pm(o.skin, .6), sh = pm(o.top, .85), pa = pm(o.pants, .85), ha = pm(o.hair, .9), zf = .012 + .095 * hs, L = [], K = [], A = [], E = [];
    g.scale.setScalar(s); T0.position.y = .96; g.add(T0); Hd.position.y = .66; T0.add(Hd);
    RB(.34, .2, .2, .08, pa, 0, .97, 0, g); RB(o.f ? .31 : .36, .56, .2, .1, sh, 0, .3, 0, T0); RB(.075, .1, .075, .035, sk, 0, .6, 0, T0);
    RB(.17 * hs, .22 * hs, .19 * hs, .075, sk, 0, .07 * hs, .012, Hd); RB(.19 * hs, .12 * hs, .21 * hs, .07, ha, 0, .155 * hs, -.012, Hd);
    if (o.long) RB(.17 * hs, .3 * hs, .07, .03, ha, 0, 0, -.1 * hs, Hd);
    RF(.026, .045, .03, .012, sk, 0, .07 * hs, zf + .005, Hd); RF(.05, .011, .01, .005, mouth, 0, .02 * hs, zf - .002, Hd);
    [-1, 1].forEach((sd) => {
      RF(.034, .02, .01, .004, white, sd * .04 * hs, .098 * hs, zf - .004, Hd); RF(.017, .017, .01, .004, eye, sd * .04 * hs, .098 * hs, zf, Hd);
      RF(.042, .009, .01, .004, ha, sd * .04 * hs, .125 * hs, zf - .004, Hd); RF(.016, .04, .03, .008, sk, sd * .092 * hs, .07 * hs, 0, Hd);
      const lg = new THREE.Group(); lg.position.set(sd * .09, .95, 0); g.add(lg); RB(.15, .46, .15, .065, pa, 0, -.23, 0, lg);
      const kn = new THREE.Group(); kn.position.y = -.46; lg.add(kn); RB(.12, .44, .12, .055, pa, 0, -.22, 0, kn); RB(.1, .07, .24, .03, shoe, 0, -.46, .06, kn); L.push(lg); K.push(kn);
      const ar = new THREE.Group(); ar.position.set(sd * (o.f ? .2 : .23), .54, 0); T0.add(ar); RB(.09, .3, .09, .04, sh, 0, -.15, 0, ar);
      const el = new THREE.Group(); el.position.y = -.3; ar.add(el); RB(.08, .27, .08, .035, sk, 0, -.13, 0, el); RB(.07, .09, .05, .03, sk, 0, -.3, 0, el); A.push(ar); E.push(el);
    });
    scene.add(g); return { g, L, K, A, E, T: T0, H: Hd };
  }
  const glass = (p, i) => P(new THREE.CylinderGeometry(.034, .026, .13, 8), m.bal, 0, -.36, .05, p.E[i]);

  const fam = []; let father, mother, boy, girl;
  const mk = (o, x, z, ry, sch, seat) => {
    const p = person(o), c = { p, s: o.s, x, z, ry, sit: seat ? 1 : 0, walk: 0, ph: Math.random() * 6, sd: Math.random() * 10, sch, i: 0, t: 0, init: false, talk: 0, look: null, kick: 0, cross: o.cross, hy: 0, g: 0, sy: seat ? rootY(seat, o.s) : 0, from: null, d0: 0, arm: 0, mate: null };
    if (seat) { c.x = seat.x; c.z = seat.z; c.ry = seat.ry; } if (o.glass != null) glass(p, o.glass); fam.push(c); return c;
  };
  const walks = (r) => r.map((q) => ({ k: 'walk', x: q[0], z: q[1] }));
  const rl = (c, v) => (v === 'M' ? mother : v === 'F' ? father : v === 'mate' ? c.mate : v || null);
  const nx = (c) => { c.i = (c.i + 1) % c.sch.length; c.t = 0; c.init = false; };

  father = mk({ skin: SKIN[1], hair: 0x1B1410, top: 0x2F3B52, pants: 0xD8CBB3, s: 1.04, glass: 1, cross: 1 }, 0, 0, 0, [{ k: 'wait', d: 1e9, talk: 1, look: 'M' }], SEATS.CHAIR_N);
  mother = mk({ f: 1, long: 1, skin: SKIN[1], hair: 0x2A1D14, top: 0xF2EDE4, pants: 0xBFD4E2, s: .97, glass: 0 }, 0, 0, 0, [
    { k: 'wait', d: 16, talk: 1, look: 'F' }, { k: 'stand', seat: SEATS.SOFA }, ...walks([[-4.9, -3.95], [-4.9, -.4], [2.1, -.4], [2.1, -.55]]),
    { k: 'sit', seat: SEATS.CHAIR_S }, { k: 'wait', d: 26, talk: 1, look: 'F' }, { k: 'stand', seat: SEATS.CHAIR_S },
    ...walks([[2.1, -.4], [-4.9, -.4], [-4.9, -3.95], [-3.7, -3.95]]), { k: 'sit', seat: SEATS.SOFA }], SEATS.SOFA);
  const out = (x1, z1, x2, z2, x3, z3, S) => [{ k: 'catch', d: 40, face: 'mate', look: 'mate' }, { k: 'walk', x: x1, z: z1, T: 8 }, { k: 'walk', x: x2, z: z2, T: 9 }, { k: 'walk', x: x3, z: z3, T: 9 },
    { k: 'sit', seat: S }, { k: 'wait', d: 22, kick: 1 }, { k: 'stand', seat: S }, { k: 'walk', x: x2, z: z2, T: 9 }, { k: 'walk', x: x1, z: z1, T: 9 }];
  boy = mk({ kid: 1, skin: SKIN[1], hair: 0x1B1410, top: 0x9DB59A, pants: 0x3F4A5A, s: .76 }, -1.6, 12.2, 0, [...out(-8.8, 12.2, -8.8, 2.7, -1.4, 2.7, SEATS.K1), { k: 'walk', x: -1.6, z: 12.2, T: 8 }]);
  girl = mk({ kid: 1, f: 1, long: 1, skin: SKIN[1], hair: 0x2A1D14, top: 0xE8B8C0, pants: 0xF2EDE4, s: .62 }, 1.6, 12.2, 0, [...out(8.8, 12.2, 8.8, 2.7, -.3, 2.7, SEATS.K2), { k: 'walk', x: 1.6, z: 12.2, T: 8 }]);
  boy.mate = girl; girl.mate = boy;
  const ball = P(new THREE.SphereGeometry(.11, 14, 10), new THREE.MeshStandardMaterial({ color: 0xE9E9E4, roughness: .5 }), 0, -5, 0); ball.visible = false;

  const step = (c, dt) => {
    const a = c.sch[c.i]; c.t += dt;
    if (!c.init) { c.init = true; c.from = { x: c.x, z: c.z, ry: c.ry }; if (a.k === 'walk') c.d0 = Math.hypot(a.x - c.x, a.z - c.z); }
    if (a.k === 'walk') {
      const dx = a.x - c.x, dz = a.z - c.z, d = Math.hypot(dx, dz), v = a.T ? c.d0 / a.T : (c.s > .9 ? 1.15 : .95), st = v * dt;
      c.talk = 0; c.look = null; c.kick = 0;
      if (d <= st || d < .01) { c.x = a.x; c.z = a.z; nx(c); }
      else { c.x += dx / d * st; c.z += dz / d * st; c.ry += ang(Math.atan2(dx, dz) - c.ry) * Math.min(1, dt * 7); c.ph += dt * (5.4 + v * 1.2); c.walk += (1 - c.walk) * Math.min(1, dt * 6); }
    } else if (a.k === 'wait' || a.k === 'catch') {
      c.walk += (0 - c.walk) * Math.min(1, dt * 6); c.talk = a.talk || 0; c.look = rl(c, a.look); c.kick = a.kick || 0;
      if (a.face) { const f = rl(c, a.face); c.ry += ang(Math.atan2(f.x - c.x, f.z - c.z) - c.ry) * Math.min(1, dt * 4); }
      if (c.t >= a.d) nx(c);
    } else if (a.k === 'sit') {
      const u = Math.min(1, c.t / 1.5), e = u * u * (3 - 2 * u), S = a.seat;
      c.x = c.from.x + (S.x - c.from.x) * e; c.z = c.from.z + (S.z - c.from.z) * e; c.ry = c.from.ry + ang(S.ry - c.from.ry) * e; c.sit = e; c.sy = rootY(S, c.s); c.walk = 0; if (u >= 1) nx(c);
    } else if (a.k === 'stand') {
      const u = Math.min(1, c.t / 1.5), e = u * u * (3 - 2 * u), S = a.seat;
      c.x = S.x + (S.ex - S.x) * e; c.z = S.z + (S.ez - S.z) * e; c.ry = S.ry + ang(S.ery - S.ry) * e; c.sit = 1 - e; c.sy = rootY(S, c.s); c.walk = 0; c.kick = 0; c.talk = 0; if (u >= 1) { c.sit = 0; nx(c); }
    }
  };
  const pose = (c, T, dt) => {
    const p = c.p, k = c.sit, e = k * k * (3 - 2 * k), w = c.walk * (1 - k), s = Math.sin(c.ph), co = Math.cos(c.ph), sd = c.sd, br = Math.sin(T * 1.7 + sd);
    const sp = c.talk && (Math.floor(T / 5 + sd) % 2 === 0), cr = c.cross ? 1 : 0;
    let yaw = Math.sin(T * .35 + sd) * .2 * (1 - w);
    if (c.look) yaw = cl(ang(Math.atan2(c.look.x - c.x, c.look.z - c.z) - c.ry), -1.1, 1.1) + Math.sin(T * .4 + sd) * .12;
    c.hy += (yaw - c.hy) * Math.min(1, dt * 3.5); c.g += ((sp ? 1 : 0) - c.g) * Math.min(1, dt * 3); const G = c.g, sw = .6 * w;
    p.L[0].rotation.x = s * sw - 1.5 * e; p.L[1].rotation.x = -s * sw - (cr ? 1.1 : 1.5) * e;
    p.K[0].rotation.x = Math.max(0, -s) * .9 * w + 1.5 * e + (c.kick ? Math.sin(T * 3) * .45 * e : 0);
    p.K[1].rotation.x = Math.max(0, s) * .9 * w + (cr ? 1.9 : 1.5) * e + (c.kick ? Math.sin(T * 3 + 2.4) * .45 * e : 0); p.L[1].rotation.z = cr * .25 * e;
    p.A[0].rotation.x = -s * .45 * w - .5 * e + Math.sin(T * 1.9 + sd) * .1 * G; p.A[1].rotation.x = s * .45 * w - .5 * e - .5 * G + Math.sin(T * 2.4 + sd) * .2 * G;
    p.E[0].rotation.x = -.2 * (1 - e) - .25 * w - 1.3 * e; p.E[1].rotation.x = -.2 * (1 - e) - .25 * w - 1.3 * e - .3 * G + Math.sin(T * 3.1 + sd) * .3 * G;
    if (c.arm > 0) { p.A[0].rotation.x = p.A[1].rotation.x = -c.arm; p.E[0].rotation.x = p.E[1].rotation.x = -.35; }
    const laugh = Math.max(0, Math.sin(T * .45 + sd * 3) - .93) * 14;
    p.T.rotation.x = .04 * w - .08 * e + Math.sin(T * .5 + sd) * .01 - laugh * .05; p.T.rotation.z = Math.sin(T * 30) * .02 * laugh;
    p.T.scale.set(1, 1 + br * .01, 1 + br * .02); p.H.rotation.y = c.hy; p.H.rotation.x = (sp ? Math.sin(T * 3 + sd) * .05 : Math.sin(T * 1.1 + sd) * .02) - laugh * .15;
    p.g.position.set(c.x, (groundY(c.x, c.z) + Math.abs(co) * .02 * w) * (1 - e) + c.sy * e, c.z); p.g.rotation.y = c.ry;
  };
  ctx.family = { chars: { father, mother, boy, girl }, ball };
  ctx.anim.push((dt, T) => {
    for (const c of fam) { c.arm = 0; step(c, dt); }
    if (boy.sch[boy.i].k === 'catch' && girl.sch[girl.i].k === 'catch') { // jeu de balle entre les enfants
      const per = 1.9, n = Math.floor(boy.t / per), u = (boy.t % per) / per, a = n % 2 ? girl : boy, b = n % 2 ? boy : girl, h1 = a.s * .95, h2 = b.s * .95;
      ball.position.set(a.x + (b.x - a.x) * u, groundY(a.x, a.z) + h1 + (h2 - h1) * u + Math.sin(PI * u) * .9, a.z + (b.z - a.z) * u); ball.rotation.x += dt * 6; ball.visible = true;
      a.arm = 1.3 * Math.sin(PI * Math.min(1, u / .35)); b.arm = u > .45 ? 1.2 : .3;
    } else ball.visible = false;
    for (const c of fam) pose(c, T, dt);
  });
}
