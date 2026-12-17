import * as THREE from 'three';
import { makeFurniture } from './furniture.js';

/** Sol, terrasse, villa (corps principal, 3e étage, ailes), balcons, fenêtres, signature. */
export function buildArchitecture(ctx) {
  const { kit: { B, P, F, spr, blob }, mats: m, scene, specs } = ctx;
  const furn = (ctx.furn = makeFurniture(ctx));
  const brand = (w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m.brL);
  /* sol et terrasse */
  F(700, 700, m.lawn, 0, -.03, 0);
  for (let a = 0; a < 5; a++) for (let b = 0; b < 2; b++) B(3, .12, 1.4, m.slab, -6.4 + a * 3.2, .06, .55 + b * 1.6);
  const bf = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .65), m.brD); bf.rotation.x = -Math.PI / 2; bf.position.set(0, .125, .55); scene.add(bf);
  F(16, 7.2, m.apron, 0, .005, 6.2); B(12.6, .14, 6, m.deck, 0, .07, -3.05); B(13, .14, .3, m.slab, 0, .07, -.05);
  /* corps principal */
  B(22, 4, 8, m.lime, 0, 5.6, -10); B(22.6, .5, 8.6, m.lime, 0, 7.85, -10); B(22.7, .12, 8.7, m.dark, 0, 8.16, -10);
  B(2.2, 3.6, .6, m.lime, -9.9, 1.8, -6.3); B(2.2, 3.6, .6, m.lime, 9.9, 1.8, -6.3);
  B(.4, 3.6, 8, m.plaster, -10.8, 1.8, -10); B(.4, 3.6, 8, m.plaster, 10.8, 1.8, -10); B(22, 3.6, .3, m.intM, 0, 1.8, -13.9);
  F(22, 8, m.oak, 0, .012, -10);
  furn.sofa(-3.4, -12.4, 0, 3.4, .02); furn.sofa(3.4, -12.4, 0, 3.4, .02); furn.sofa(7.2, -10.6, -Math.PI / 2, 1.5, .02); furn.tab(0, -10.8, 1.7, 1, .02); F(4.2, 2.8, m.rug, 0, .02, -10.8);
  B(2.4, 1.8, .1, m.dark, 0, 1.8, -13.7, null, false);
  P(new THREE.SphereGeometry(.5, 18, 14), m.lampM, 0, 2.7, -10.6); P(new THREE.CylinderGeometry(.012, .012, .9, 6), m.dark, 0, 3.15, -10.6);
  [-6.9, 6.9].forEach((x) => { P(new THREE.CylinderGeometry(.05, .07, 1.2, 8), m.trM, x, .6, -12.8); specs.push([x, 1.8, -12.8, .55, .8, .55, 45, .3, .8]); });
  B(17.6, .2, .2, m.dark, 0, 3.5, -6.1); B(17.6, .12, .2, m.dark, 0, .06, -6.1);
  /* fenêtres et ouvertures */
  const win = (x, y, zf, w, h) => { B(w + .3, h + .3, .14, m.dark, x, y, zf + .05, null, false); B(w, h, .16, m.wg, x, y, zf + .07, null, false); };
  const balc = (x, z0, wd, dp, y) => {
    B(wd, .22, dp, m.lime, x, y, z0 + dp / 2); B(wd, 1.05, .04, m.bal, x, y + .66, z0 + dp, null, false);
    B(.04, 1.05, dp, m.bal, x - wd / 2 + .02, y + .66, z0 + dp / 2, null, false); B(.04, 1.05, dp, m.bal, x + wd / 2 - .02, y + .66, z0 + dp / 2, null, false);
    B(wd, .05, .06, m.railM, x, y + 1.2, z0 + dp, null, false); spr(m.spM, x, y - .3, z0 + dp * .6, 2.2); specs.push([x + wd / 2 - .6, y + .5, z0 + dp - .5, .4, .35, .4, 40, .28, .8]);
  };
  [-5.2, -1.75, 1.75, 5.2].forEach((x) => { B(2.5, 1.9, .16, m.dark, x, 5.6, -5.95, null, false); B(2.2, 1.6, .18, m.wg, x, 5.6, -5.93, null, false); [-1, 1].forEach((s) => B(.55, 1.5, .05, m.curtM, x + s * .8, 5.6, -5.82, null, false)); });
  B(3.6, 3.2, .12, m.louM, -9.4, 5.6, -5.94);
  [-8.8, 8.8].forEach((x) => { balc(x, -6, 4.2, 1.9, 3.7); win(x * .99, 5.1, -6, 1.9, 2.4); });
  [-8.2, 8.2].forEach((x) => B(.22, .5, .18, m.wl, x, 2.7, -5.78, null, false));
  [-9.3, 9.3].forEach((x) => { B(.14, .9, .12, m.dark, x, 2.4, -5.9, null, false); const g = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.2), m.gM); g.position.set(x, 2.4, -5.86); scene.add(g); });
  /* 3e étage en retrait et terrasse sur le toit */
  B(13, 3.4, 5.6, m.lime, 0, 9.95, -11.2); B(13.8, .28, 6.4, m.dark, 0, 11.79, -11);
  B(11.4, 2.3, .12, m.dark, 0, 9.8, -8.38, null, false); B(10.9, 2, .14, m.wg, 0, 9.8, -8.36, null, false);
  for (let k = -4; k <= 4; k++) B(.07, 2.1, .16, m.dark, k * 1.2, 9.8, -8.34, null, false);
  B(13, .07, 2.3, m.deck, 0, 8.28, -7.3); B(13, 1, .04, m.bal, 0, 8.8, -6.2, null, false); B(13, .05, .06, m.railM, 0, 9.3, -6.2, null, false);
  [-5.5, -2, 2, 5.5].forEach((x) => { P(new THREE.CylinderGeometry(.35, .3, .7, 12), m.dark, x, 8.6, -7.3); specs.push([x, 9.5, -7.3, .55, .6, .55, 45, .3, .8]); });
  spr(m.spM, 0, 8.6, -8.1, 5);
  /* aile gauche : pierre, porche, balcon */
  B(9, 3.6, 9, m.stone, -15.5, 1.8, -9); B(9, 3.4, 9, m.lime, -15.5, 5.3, -9); B(9.6, .26, 9.6, m.dark, -15.5, 7.13, -9); B(9.8, .08, 9.8, m.lime, -15.5, 7.3, -9);
  B(5.4, 2.9, .14, m.dark, -15.5, 1.45, -4.45, null, false); B(5, 2.55, .16, m.wg, -15.5, 1.4, -4.43, null, false); [-1.65, 0, 1.65].forEach((d) => B(.08, 2.6, .18, m.dark, -15.5 + d, 1.4, -4.4, null, false));
  [-18.6, -12.4].forEach((x) => B(.2, 3.55, .2, m.dark, x, 1.78, -3.0)); balc(-15.5, -4.5, 7, 1.6, 3.7);
  win(-15.5, 5.4, -4.5, 6.4, 1.5); [-17.6, -15.5, -13.4].forEach((x) => B(.07, 1.5, .18, m.dark, x, 5.4, -4.42, null, false)); B(1.6, 3.1, .1, m.garM, -19.5, 5.3, -4.47);
  F(9.4, 3.4, m.apron, -15.5, .006, -3);
  [-19.3, -11.7].forEach((x) => { B(.12, .5, .12, m.dark, x, 2, -4.42, null, false); spr(m.spM, x, 2, -4.3, 2.4); });
  /* aile droite : garage, chambre, balcon */
  B(9, 3.6, 9, m.lime, 15.5, 1.8, -9); B(9, 3.4, 9, m.stone, 15.5, 5.3, -9); B(9.6, .26, 9.6, m.dark, 15.5, 7.13, -9); B(9.8, .08, 9.8, m.lime, 15.5, 7.3, -9);
  B(5.8, 2.9, .12, m.dark, 15.5, 1.45, -4.45, null, false); B(5.4, 2.6, .14, m.garM, 15.5, 1.3, -4.43, null, false); B(1.3, 2.5, .12, m.dark, 19.3, 1.25, -4.45, null, false); B(1.1, 2.3, .14, m.garM, 19.3, 1.2, -4.43, null, false);
  win(12.9, 5.3, -4.5, 2, 1.7); win(18.1, 5.3, -4.5, 2, 1.7); win(15.5, 5.15, -4.5, 1.9, 2.4); balc(15.5, -4.5, 5.4, 1.7, 3.7);
  F(8, 10, m.apron, 15.5, .006, .3);
  [12.4, 18.6].forEach((x) => { B(.12, .5, .12, m.dark, x, 2.6, -4.42, null, false); spr(m.spM, x, 2.6, -4.3, 2.4); });
  /* signature MRTRAVO : plaque sur le pilier et plaque sur la poutre avant de la pergola */
  const p1 = brand(1.9, .48); p1.position.set(9.9, 1.2, -5.98); scene.add(p1);
  const p2 = brand(2.8, .7); p2.position.set(0, 3.28, -.3 + .18); scene.add(p2);
  blob(0, -5.7, 22, 1.6, .02);
  /* clôtures */
  B(.4, 2.4, 44, m.plaster, -34, 1.2, 8); B(.4, 2.4, 44, m.plaster, 34, 1.2, 8);
}
