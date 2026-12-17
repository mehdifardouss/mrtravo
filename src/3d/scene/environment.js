import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { cl, ss } from '../core/util.js';
const PI = Math.PI;
const EL = [[0, 8], [.12, 28], [.5, 68], [.8, 30], [.9, 10], [.95, 2], [.98, -6], [1, -16]]; // élévation du soleil (°) selon le temps t
const elev = (t) => { let k = 0; while (k < EL.length - 2 && t > EL[k + 1][0]) k++; return EL[k][1] + (EL[k + 1][1] - EL[k][1]) * cl((t - EL[k][0]) / (EL[k + 1][0] - EL[k][0]), 0, 1); };
export const TIMES = { jour: .45, soiree: .93, nuit: 1 };

/** Ciel physique, soleil, lune, étoiles, nuages, brouillard, éclairage et cycle jour/nuit. */
export function buildEnvironment(ctx) {
  const { scene, renderer, mobile, mats: m, kit } = ctx;
  const L = (ctx.lights = {});
  L.hemi = new THREE.HemisphereLight(0xBFD8E4, 0x6D7A52, .25 * PI); scene.add(L.hemi);
  L.sun = new THREE.DirectionalLight(0xFFF0D8, 2.2 * PI); L.sun.castShadow = true;
  const sm = mobile ? 2048 : 4096; L.sun.shadow.mapSize.set(sm, sm);
  const sh = L.sun.shadow.camera; sh.left = -30; sh.right = 30; sh.top = 30; sh.bottom = -30; sh.near = 1; sh.far = 260;
  L.sun.shadow.bias = -.0003; L.sun.shadow.normalBias = .04; scene.add(L.sun, L.sun.target); L.sun.target.position.set(0, 0, -2);
  const pl = (c, d, x, y, z) => { const l = new THREE.PointLight(c, 0, d, 2); l.position.set(x, y, z); scene.add(l); return l; };
  L.pg = pl(0xFFC27A, 13, 0, 2.9, -3.2); L.ig = pl(0xFFC27A, 16, 0, 2.8, -10); L.wlt = pl(0x4FD8E8, 10, 0, .5, 5.8);
  L.moon = new THREE.DirectionalLight(0x7F97D8, 0); L.moon.position.set(-60, 80, -70); scene.add(L.moon);
  scene.fog = new THREE.Fog(0xCFE0EC, 90, 330);

  const env = (ctx.env = { t: TIMES.soiree, d: 0, deg: 0, tween: null });
  const sky = new Sky(); sky.scale.setScalar(450000); scene.add(sky);
  const es = new THREE.Scene(), sk2 = new Sky(); sk2.scale.setScalar(450000); es.add(sk2);
  const su = [sky.material.uniforms, sk2.material.uniforms];
  // Dôme nocturne : recouvre le ciel physique (qui ne devient jamais vraiment noir).
  const nM = new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, uniforms: { op: { value: 0 } },
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}',
    fragmentShader: 'uniform float op;varying vec3 v;void main(){float h=clamp(v.y,0.,1.);vec3 c=mix(vec3(.06,.09,.2),vec3(.01,.02,.06),pow(h,.5));gl_FragColor=vec4(c,op);}' });
  const ndG = new THREE.SphereGeometry(400, 24, 14), nd = new THREE.Mesh(ndG, nM); nd.renderOrder = -1; nd.frustumCulled = false; scene.add(nd); es.add(new THREE.Mesh(ndG, nM));
  const moonM = new THREE.SpriteMaterial({ map: ctx.tex.moon, transparent: true, depthWrite: false, fog: false, opacity: 0 });
  const moonH = new THREE.SpriteMaterial({ map: ctx.tex.glow, color: 0x9DB4FF, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 });
  const ms = new THREE.Sprite(moonM); ms.position.set(-120, 210, -300); ms.scale.set(24, 24, 1); scene.add(ms);
  const mh = new THREE.Sprite(moonH); mh.position.copy(ms.position); mh.scale.set(130, 130, 1); scene.add(mh);
  const sp0 = new Float32Array(1500);
  for (let i = 0; i < 500; i++) { const u = Math.random() * 6.283, y = .05 + Math.random() * .95, r = Math.sqrt(1 - y * y); sp0[i * 3] = Math.cos(u) * r * 380; sp0[i * 3 + 1] = y * 380; sp0[i * 3 + 2] = Math.sin(u) * r * 380; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp0, 3));
  const starM = new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: false, color: 0xFFFFFF, transparent: true, opacity: 0, fog: false, depthWrite: false }); scene.add(new THREE.Points(sg, starM));
  for (let i = 0; i < 9; i++) { const cs = new THREE.Sprite(m.cM), az = (Math.random() - .5) * 2.6, el = .1 + Math.random() * .32; cs.position.set(Math.sin(az) * 330, 40 + el * 300, -Math.cos(az) * 330); cs.scale.set(150 + Math.random() * 130, 55 + Math.random() * 30, 1); scene.add(cs); }

  let pm = null, envRT = null, tm = 0;
  try { pm = new THREE.PMREMGenerator(renderer); } catch { pm = null; }
  const c1 = new THREE.Color(), c2 = new THREE.Color(), c3 = new THREE.Color(), dv = new THREE.Vector3(), warm = new THREE.Color(0xFFB77A), neu = new THREE.Color(0xFFF3DC), ws = new THREE.Color(0xFFC27A), ns = new THREE.Color(0xFFF1D0);
  env.refreshEnv = () => { try { if (!pm) return; const rt = pm.fromScene(es, 0, .1, 100); envRT?.dispose(); envRT = rt; scene.environment = rt.texture; } catch { /* IBL facultatif */ } };
  env.envLater = () => { clearTimeout(tm); tm = setTimeout(env.refreshEnv, 150); };
  env.setTime = (t) => {
    t = cl(t, 0, 1); env.t = t;
    const a = PI * t, deg = elev(t), e = deg * PI / 180, se = Math.max(0, Math.sin(e)), d = ss(16, -4, deg), hh = Math.hypot(-Math.cos(a) * .95, .55), ce = Math.cos(e), nn = ss(-2, -10, deg);
    env.d = d; env.deg = deg;
    dv.set(-Math.cos(a) * .95 / hh * ce, Math.sin(e), .55 / hh * ce);
    su.forEach((u) => { u.sunPosition.value.copy(dv).multiplyScalar(450000); u.rayleigh.value = 1 + 2.4 * (1 - se); u.turbidity.value = 5 + 2 * (1 - se); u.mieCoefficient.value = .004; u.mieDirectionalG.value = .85; });
    c1.setHex(0xCFE3F0).lerp(c2.setHex(0xF3B58C), ss(35, 8, deg)).lerp(c3.setHex(0x0A1124), d);
    scene.fog.color.copy(c1); L.hemi.color.copy(c1);
    L.sun.position.copy(dv); L.sun.position.y = Math.max(L.sun.position.y, 3); L.sun.position.multiplyScalar(110);
    L.sun.color.copy(warm).lerp(neu, Math.pow(se, .5));
    L.sun.intensity = se * 2.4 * (1 - .45 * d) * PI; L.sun.castShadow = se > .03;
    L.hemi.intensity = (.04 + .3 * se + .05 * d) * PI; renderer.toneMappingExposure = .55 + .12 * d;
    nM.uniforms.op.value = nn; L.moon.intensity = .5 * nn * PI; moonM.opacity = nn; moonH.opacity = .5 * nn;
    m.spM.opacity = d * .9; m.spC.opacity = d * .9; m.gM.opacity = d * .8; m.wl.opacity = d; m.brL.color.setScalar(.85 + .3 * d);
    m.lampE.color.setRGB(.2 + .8 * d, .17 + .67 * d, .1 + .45 * d);
    m.wg.emissiveIntensity = d * .8; m.curtM.emissiveIntensity = d * .5; m.intM.emissiveIntensity = .05 + d * .4; m.lampM.emissiveIntensity = .1 + d * 1.6; m.wt.emissiveIntensity = .12 + d;
    L.wlt.intensity = d * 2.4 * PI; L.ig.intensity = d * 1.5 * PI;
    starM.opacity = ss(-3, -13, deg);
    c1.setHex(0xFFFFFF).lerp(c2.setHex(0xFFAE86), ss(30, 6, deg)).lerp(c3.setHex(0x2A3252), d); m.cM.color.copy(c1); m.cM.opacity = .92 - .4 * d;
    ctx.onTime?.forEach((f) => f(d));
  };
  /** Transition douce vers un moment de la journée. */
  env.goTo = (t) => { env.tween = t; };
  ctx.anim.push((dt) => {
    if (env.tween == null) return;
    const nv = env.t + (env.tween - env.t) * (1 - Math.exp(-dt * 2.6));
    if (Math.abs(env.tween - nv) < .002) { env.setTime(env.tween); env.tween = null; env.envLater(); } else env.setTime(nv);
  });
  env.dispose = () => { clearTimeout(tm); envRT?.dispose(); pm?.dispose?.(); };
  ctx.anim.push((dt, T) => { su[0].time.value = T; });
  env.setTime(env.t); env.refreshEnv();
}
