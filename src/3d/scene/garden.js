import * as THREE from 'three';

/** Piscine, palmiers, bananiers, arbres, haies fleuries, pelouse animée par le vent, bornes lumineuses. */
export function buildGarden(ctx) {
  const { kit: { B, P, F, spr, blob }, mats: m, scene, mobile, specs, fls } = ctx;
  const PI = Math.PI, d0 = new THREE.Object3D();
  /* piscine */
  F(12, 4.4, m.wt, 0, .08, 5.8); const cm = new THREE.MeshStandardMaterial({ color: 0xE4DCCB, roughness: .85 });
  B(12.8, .16, .4, cm, 0, .08, 3.4); B(12.8, .16, .4, cm, 0, .08, 8.2); B(.4, .16, 5, cm, -6.2, .08, 5.8); B(.4, .16, 5, cm, 6.2, .08, 5.8);
  [[-4.4, 4.1], [0, 4.1], [4.4, 4.1], [-4.4, 7.5], [0, 7.5], [4.4, 7.5]].forEach((q) => spr(m.spC, q[0], .14, q[1], 2));
  ctx.anim.push((dt) => { ctx.tex.water.offset.x += .0004 * dt * 60; ctx.tex.water.offset.y += .00025 * dt * 60; });
  /* palmiers */
  const FG = (() => {
    const P0 = [], C0 = [], N = 34, L = 4.4, c = new THREE.Color(); const V = (x, y, z, t) => { P0.push(x, y, z); c.setHSL(.26 + Math.random() * .02, .55, .1 + .24 * t); C0.push(c.r, c.g, c.b); };
    for (let i = 0; i < N; i++) { const t = (i + 1) / (N + 1), px = L * t, py = L * (.5 * t - .8 * t * t), ln = (.25 + .75 * Math.sin(PI * Math.min(1, t * 1.12))) * L * .36 + .1, w = .07; for (let s = -1; s <= 1; s += 2) { V(px - w, py, 0, 0); V(px + w, py, 0, 0); V(px + ln * .42, py - ln * .5, s * ln * .8, 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P0, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C0, 3)); g.computeVertexNormals(); return g;
  })();
  const palm = (x, z, h, lean) => {
    const tg = new THREE.CylinderGeometry(.2, .34, h, 12, 10), pa = tg.attributes.position, cx = lean * h * .1;
    for (let i = 0; i < pa.count; i++) { const y = pa.getY(i) + h / 2; pa.setX(i, pa.getX(i) + cx * (y / h) * (y / h)); } tg.computeVertexNormals();
    P(tg, m.trunkM, x, h / 2, z);
    const im = new THREE.InstancedMesh(FG, m.frM, mobile ? 14 : 20);
    for (let i = 0; i < im.count; i++) { d0.position.set(x + cx, h, z); d0.rotation.order = 'YXZ'; d0.rotation.set(0, i / im.count * 6.283 + Math.random() * .25, Math.random() * .5 + .1); d0.scale.setScalar(.95 + Math.random() * .35); d0.updateMatrix(); im.setMatrixAt(i, d0.matrix); }
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im); blob(x, z, 2.6, 2.6, .02); spr(m.spM, x, .6, z, 3.4);
  };
  [[-19, 2, 11, .5], [-23, -4, 9, -.4], [-18, 15, 8, .3], [-26, 10, 10, -.3], [19, 3, 11.5, -.45], [23, -3, 9, .3], [18, 17, 8, -.3], [26, 11, 10, .4]].forEach((q) => palm(...q));
  /* bananiers */
  const bl = new THREE.PlaneGeometry(.9, 2.9, 2, 8); bl.translate(0, 1.45, 0); const bp = bl.attributes.position; for (let i = 0; i < bp.count; i++) { const by = bp.getY(i); bp.setZ(i, bp.getZ(i) + by * by * .12); } bl.computeVertexNormals();
  const BN = [[-7, -1, 1.1], [-6.9, -5.4, 1.2], [6.9, -5.4, 1], [7, -.9, .95]], bm = new THREE.InstancedMesh(bl, m.banM, BN.length * 11); let bi = 0;
  BN.forEach((q) => { for (let j = 0; j < 11; j++) { d0.position.set(q[0], 0, q[1]); d0.rotation.order = 'YXZ'; d0.rotation.set(.35 + Math.random() * .5, j / 11 * 6.283 + Math.random() * .4, 0); d0.scale.setScalar(q[2] * (.85 + Math.random() * .3)); d0.updateMatrix(); bm.setMatrixAt(bi++, d0.matrix); } spr(m.spM, q[0], .5, q[1], 3.2); });
  bm.castShadow = bm.receiveShadow = true; bm.frustumCulled = false; scene.add(bm);
  /* arbres : tronc, branches, rameaux (instanciés) et bouquets de feuilles */
  const WD = [], specsF = [], specsB = [];
  const treeAt = (x, z, h, sp, far) => {
    const qf = (mobile ? .45 : 1) * (far ? .5 : 1), td = new THREE.Vector3((Math.random() - .5) * .14, 1, (Math.random() - .5) * .14).normalize(), tl = h * .66, S = far ? specsB : specsF;
    WD.push([x, 0, z, td.x, td.y, td.z, tl, .26 + h * .022]);
    S.push([x + td.x * tl, td.y * tl + sp * .2, z + td.z * tl, sp * .55, sp * .4, sp * .55, Math.round(900 * qf), .85, .85]);
    const nb = 5 + (Math.random() * 3 | 0);
    for (let i = 0; i < nb; i++) {
      const t = .4 + Math.random() * .55, bx = x + td.x * tl * t, by = td.y * tl * t, bz = z + td.z * tl * t, a = i / nb * 6.283 + Math.random() * .8, e = .4 + Math.random() * .5;
      const dx = Math.cos(a) * Math.cos(e), dy = Math.sin(e), dz = Math.sin(a) * Math.cos(e), bl2 = sp * (.5 + Math.random() * .3);
      WD.push([bx, by, bz, dx, dy, dz, bl2, .1 + h * .008]);
      S.push([bx + dx * bl2 + dx * sp * .1, by + dy * bl2 + sp * .1, bz + dz * bl2 + dz * sp * .1, sp * .36, sp * .28, sp * .36, Math.round(300 * qf), .85, .85]);
      for (let j = 0; j < 2; j++) {
        const tt = .55 + Math.random() * .3, sx = bx + dx * bl2 * tt, sy = by + dy * bl2 * tt, sz = bz + dz * bl2 * tt, a2 = a + (j ? 1 : -1) * (.7 + Math.random() * .5), tl2 = bl2 * .45, ux = Math.cos(a2) * .7, uy = .4 + Math.random() * .3, uz = Math.sin(a2) * .7;
        WD.push([sx, sy, sz, ux, uy, uz, tl2, .05]); S.push([sx + ux * tl2, sy + uy * tl2, sz + uz * tl2, sp * .22, sp * .18, sp * .22, Math.round(130 * qf), .8, .85]);
      }
    }
    if (!far) blob(x, z, 5, 5, .02);
  };
  [[-30, -2, 13, 8], [-27, 15, 12, 7.5], [-33, 6, 14, 8.5], [-24, -14, 12, 7.5], [30, -1, 13.5, 8], [27, 16, 12, 7.5], [33, 7, 14.5, 8.5], [24, -13, 12.5, 7.5]].forEach((q) => treeAt(q[0], q[1], q[2], q[3], false));
  [[0, -40, 16, 9], [-14, -36, 15, 9], [14, -36, 15, 9], [-44, -6, 15, 9], [44, -6, 15, 9], [-40, 18, 14, 8], [40, 18, 14, 8]].forEach((q) => treeAt(q[0], q[1], q[2], q[3], true));
  /* haies fleuries le long des murs */
  for (let z = -8; z <= 28; z += 3) [-33.2, 33.2].forEach((x) => { specs.push([x, 1.1, z, 1.2, .9, 1.7, mobile ? 50 : 90, .5, .8]); fls.push([x, 1.4, z, 1.2, .8, 1.6, mobile ? 20 : 45]); });
  [[-9, 2, 1.4], [9, 2, 1.4], [-12, 13, 1.6], [12, 13, 1.6]].forEach((q) => { specs.push([q[0], .8, q[1], q[2], .8, q[2], mobile ? 60 : 120, .45, .8]); fls.push([q[0], 1, q[1], q[2], .7, q[2], mobile ? 25 : 55]); });
  const many = (S, geo, material, depth, col, cast = true) => {
    if (!S.length) return null; let n = 0; S.forEach((q) => { n += q[6]; });
    const im = new THREE.InstancedMesh(geo, material, n), d = new THREE.Object3D(), c = new THREE.Color(); let o = 0;
    S.forEach((q) => { for (let i = 0; i < q[6]; i++) { const u = Math.random() * 6.283, v = Math.acos(2 * Math.random() - 1), r = Math.cbrt(Math.random()); d.position.set(q[0] + Math.sin(v) * Math.cos(u) * q[3] * r, q[1] + Math.cos(v) * q[4] * r, q[2] + Math.sin(v) * Math.sin(u) * q[5] * r); d.rotation.set(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28); d.scale.setScalar(q[7] * (.7 + Math.random() * .6)); d.updateMatrix(); im.setMatrixAt(o, d.matrix); col(c, q); im.setColorAt(o, c); o++; } });
    if (depth) im.customDepthMaterial = depth; im.frustumCulled = false; im.castShadow = cast; im.receiveShadow = true; scene.add(im); return im;
  };
  const leafG = new THREE.PlaneGeometry(1, 1.25); leafG.translate(0, .5, 0);
  many(specs, leafG, m.leafM, m.leafD, (c, q) => c.setHSL(.26 + Math.random() * .06, .35, (q[8] || .85) * (.8 + Math.random() * .2)));
  const fol = (c) => c.setHSL(.22 + Math.random() * .1, .3, .7 + Math.random() * .25);
  many(specsF, leafG, m.folM, m.folD, fol); many(specsB, leafG, m.folM, m.folD, fol, false);
  const fg2 = new THREE.SphereGeometry(.07, 5, 4), pal = [0xE0457B, 0xF06AA8, 0xB83280, 0xFFFFFF, 0xF7C6DA];
  many(fls.map((q) => [q[0], q[1], q[2], q[3], q[4], q[5], q[6], 1, 0]), fg2, new THREE.MeshStandardMaterial({ roughness: .7 }), null, (c) => c.setHex(pal[Math.random() * pal.length | 0]));
  const wg0 = new THREE.CylinderGeometry(.55, 1, 1, 7); wg0.translate(0, .5, 0);
  const wdm = new THREE.InstancedMesh(wg0, m.barkM, WD.length), wq = new THREE.Quaternion(), wup = new THREE.Vector3(0, 1, 0), wv = new THREE.Vector3(), wo = new THREE.Object3D();
  WD.forEach((w, i) => { wv.set(w[3], w[4], w[5]).normalize(); wq.setFromUnitVectors(wup, wv); wo.position.set(w[0], w[1], w[2]); wo.quaternion.copy(wq); wo.scale.set(w[7], w[6], w[7]); wo.updateMatrix(); wdm.setMatrixAt(i, wo.matrix); });
  wdm.castShadow = wdm.receiveShadow = true; wdm.frustumCulled = false; scene.add(wdm);
  /* pelouse : brins instanciés avec vent */
  const gg = new THREE.BufferGeometry();
  gg.setAttribute('position', new THREE.Float32BufferAttribute([-.03, 0, 0, .03, 0, 0, 0, 1, 0, .03, 0, 0, -.03, 0, 0, 0, 1, 0, 0, 0, -.03, 0, 0, .03, 0, 1, 0, 0, 0, .03, 0, 0, -.03, 0, 1, 0], 3));
  gg.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(12).fill([0, 1, 0]).flat(), 3));
  const grM = new THREE.MeshStandardMaterial({ roughness: .8 });
  grM.onBeforeCompile = (s) => { s.uniforms.uT = ctx.U.uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat hh=position.y;transformed.x+=sin(uT*1.6+instanceMatrix[3].x*.6+instanceMatrix[3].z*.4)*.14*hh;transformed.z+=cos(uT*1.3+instanceMatrix[3].z*.5)*.09*hh;'); };
  const okG = (x, z) => !(x > -20.5 && x < -10.5 && z < -1.2) && !(x > 11.2 && x < 19.8 && z < 5.5) && !(x > 11.4 && x < 19.6 && z > 6.4 && z < 12.6) && !(x > -19.6 && x < -11.4 && z > 6 && z < 12) && !(x > -6.5 && x < 6.5 && z < -.1) && !(z < -6) && !(x > -8.2 && x < 8.2 && z > 2.5 && z < 10.4) && !(x > -7.9 && x < 8.1 && z > -.4 && z < 2.95 && ((x + 7.9) % 3.2) < 3 && ((z + .15) % 1.6) < 1.4);
  const NB = mobile ? 20000 : 64000, gm = new THREE.InstancedMesh(gg, grM, NB), dd = new THREE.Object3D(), cc = new THREE.Color(); let n = 0, tries = 0;
  while (n < NB && tries < NB * 3) { tries++; const gx = (Math.random() - .5) * 64, gz = -1 + Math.random() * 28; if (!okG(gx, gz)) continue; dd.position.set(gx, 0, gz); dd.rotation.set((Math.random() - .5) * .3, Math.random() * 6.28, 0); dd.scale.set(1, .16 + Math.random() * .3, 1); dd.updateMatrix(); gm.setMatrixAt(n, dd.matrix); cc.setHSL(.24 + Math.random() * .06, .5, .2 + Math.random() * .14); gm.setColorAt(n, cc); n++; }
  gm.count = n; gm.frustumCulled = false; gm.receiveShadow = true; scene.add(gm); ctx.grass = gm;
  /* bornes lumineuses */
  [[-10, 12], [10, 12], [-20, 6], [20, 6], [-9.5, 2], [9.5, 2], [-20, 18], [20, 18]].forEach((q) => { B(.22, .9, .22, m.dark, q[0], .45, q[1]); B(.16, .22, .16, m.lampE, q[0], .8, q[1], null, false); spr(m.spM, q[0], .7, q[1], 1.8); blob(q[0], q[1], .9, .9, .02); });
}
