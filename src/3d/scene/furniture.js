import * as THREE from 'three';

/** Mobilier réutilisable. Hauteur d'assise : 0,445 m au-dessus du sol (utile aux personnages). */
export function makeFurniture(ctx) {
  const { kit: { B, P, RB, blob }, mats: m, scene } = ctx;
  const sofa = (x, z, ry, len, yb = .14) => {
    const g = new THREE.Group(); g.position.set(x, yb, z); g.rotation.y = ry; scene.add(g);
    B(len, .26, .9, m.wk, 0, .15, 0, g); B(len, .5, .14, m.wk, 0, .55, -.38, g);
    [-1, 1].forEach((s) => B(.14, .4, .9, m.wk, s * (len / 2 - .07), .33, 0, g));
    const n = Math.max(1, Math.round(len)), w = (len - .3) / n;
    for (let i = 0; i < n; i++) { const cx = -(len - .3) / 2 + w * (i + .5); RB(w - .03, .17, .78, .07, m.cu, cx, .36, .05, g); RB(w - .03, .46, .2, .09, m.cu, cx, .68, -.26, g); }
    blob(x, z, len + .8, 1.9, yb + .004);
  };
  const tab = (x, z, w, d, yb = .14) => {
    B(w, .08, d, m.tw, x, yb + .32, z);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((q) => B(.07, .28, .07, m.tw, x + q[0] * (w / 2 - .08), yb + .18, z + q[1] * (d / 2 - .08)));
    blob(x, z, w + .8, d + .8, yb + .004);
  };
  const chair = (x, z, ry) => {
    const g = new THREE.Group(); g.position.set(x, .14, z); g.rotation.y = ry; scene.add(g);
    RB(.46, .07, .46, .03, m.cu, 0, .41, 0, g); B(.46, .4, .05, m.wk, 0, .65, -.22, g);
    [[-.19, -.19], [.19, -.19], [-.19, .19], [.19, .19]].forEach((q) => B(.04, .38, .04, m.dark, q[0], .19, q[1], g));
    blob(x, z, .9, .9, .144);
  };
  const lounger = (x, z) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI; scene.add(g);
    B(.8, .14, 1.9, m.dark, 0, .34, 0, g); RB(.74, .14, 1.8, .06, m.cu, 0, .46, 0, g);
    const b = RB(.74, .14, .95, .06, m.cu, 0, .76, -.82, g); b.rotation.x = -.9;
    [[-.35, -.85], [.35, -.85], [-.35, .85], [.35, .85]].forEach((q) => B(.05, .3, .05, m.dark, q[0], .15, q[1], g));
    blob(x, z, 1.8, 2.8, .018);
  };
  const roundTable = (x, z) => {
    P(new THREE.CylinderGeometry(.75, .75, .05, 32), m.cream, x, .14 + .76, z); P(new THREE.CylinderGeometry(.06, .06, .74, 10), m.dark, x, .14 + .37, z); P(new THREE.CylinderGeometry(.35, .35, .03, 20), m.dark, x, .155, z);
    blob(x, z, 2.2, 2.2, .144);
  };
  return { sofa, tab, chair, lounger, roundTable };
}

/** Salon d'extérieur sous la pergola, table ronde et transats. */
export function placeFurniture(ctx) {
  const f = ctx.furn, { kit: { B } , mats: m } = ctx;
  f.sofa(-2.8, -5, 0, 3.6); f.sofa(2.8, -5, 0, 3.6); f.tab(0, -3.4, 1.5, 1);
  f.roundTable(3, -1.7); f.chair(3, -2.85, 0); f.chair(3, -.55, Math.PI); f.chair(1.85, -1.7, Math.PI / 2); f.chair(4.15, -1.7, -Math.PI / 2);
  [-8, -5.6, 5.4, 7.8].forEach((x) => f.lounger(x, 10.8)); B(.5, .4, .5, m.dark, -6.8, .2, 10.8); B(.5, .4, .5, m.dark, 6.6, .2, 10.8);
}
