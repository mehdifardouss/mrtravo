import * as THREE from 'three';
export const cl = (v, a, b) => Math.max(a, Math.min(b, v));
export const ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const ang = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

/** Texture procédurale dessinée sur un canvas 2D. */
export function tex(w, h, fn, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
export function noise(g, w, h, n, a) {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
}
export function radial(g, s, a0, a1, c) {
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, `rgba(${c},${a0})`); r.addColorStop(1, `rgba(${c},${a1})`); g.fillStyle = r; g.fillRect(0, 0, s, s);
}
export function mat(c, r = .8, m = 0, map = null, bump = 0) {
  const o = { color: map ? 0xffffff : c, roughness: r, metalness: m };
  if (map) { o.map = map; if (bump) { o.bumpMap = map; o.bumpScale = bump; } }
  return new THREE.MeshStandardMaterial(o);
}
/** Finition d'une structure : 'wood', 'w<hex>' (bois teinté) ou une couleur d'aluminium. */
export function setFinish(m, c) {
  const wood = m.userData.wood;
  if (c === 'wood' || (c[0] === 'w' && c.length === 7)) {
    m.map = wood; m.bumpMap = wood; m.bumpScale = .8; m.roughness = .55; m.metalness = 0;
    m.color.set(c === 'wood' ? 0xffffff : parseInt(c.slice(1), 16));
  } else { m.map = null; m.bumpMap = null; m.color.set(c); m.roughness = .4; m.metalness = .55; }
  m.needsUpdate = true;
}
export function finishMat(wood, c) { const m = new THREE.MeshStandardMaterial({ color: 0xffffff }); m.userData.wood = wood; setFinish(m, c); return m; }
export const FINISH = { anthracite: '#2B3238', blanc: '#F2F2EE', bronze: '#6B4F3A', noir: '#101214', gris: '#8C979D', bois: 'wood' };
export const WOOD = { chene: 'wFFE2B8', naturel: 'wood', noyer: 'w9C7254' };

/** Constructeurs de géométrie partagés (ajoutent à la scène ou à un parent). */
export function makeKit(scene, mats) {
  const B = (w, h, d, m, x, y, z, p, cast = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast !== false; o.receiveShadow = true; (p || scene).add(o); return o; };
  const P = (g, m, x, y, z, p) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; (p || scene).add(o); return o; };
  const F = (w, h, m, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; scene.add(o); return o; };
  const RB = (w, h, d, r, m, x, y, z, p) => {
    const g = new THREE.BoxGeometry(w, h, d, 5, 4, 5), pa = g.attributes.position, hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r, v = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); c.set(cl(v.x, -hx, hx), cl(v.y, -hy, hy), cl(v.z, -hz, hz)); v.sub(c); if (v.lengthSq() > 1e-9) v.normalize().multiplyScalar(r); v.add(c); pa.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return P(g, m, x, y, z, p);
  };
  const blob = (x, z, w, d, y = .016) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mats.ao); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); scene.add(o); return o; };
  const spr = (m, x, y, z, s) => { const o = new THREE.Sprite(m); o.position.set(x, y, z); o.scale.set(s, s, 1); scene.add(o); return o; };
  return { B, P, F, RB, blob, spr };
}
