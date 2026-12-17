import * as THREE from 'three';

/** Points d'intérêt : boutons HTML accessibles, positionnés par projection de la scène 3D. */
export const HOTSPOTS = [
  { id: 'pergola', p: [0, 3.95, -.3], t: 'Pergola bioclimatique', view: 'pergola', href: '/solutions/pergolas-bioclimatiques/',
    d: 'Dans ce showroom, les lames s’orientent de 0 à 80°, l’éclairage LED RGB se règle en couleur et en luminosité, et la structure change de finition.',
    list: ['Lames orientables', 'Finitions aluminium ou effet bois', 'LED RGB intégrées', 'Stores latéraux gauche et droit'] },
  { id: 'stores', p: [5.28, 2.3, -3.2], t: 'Stores latéraux motorisés', view: 'pergola', href: '/solutions/stores-rideaux-motorises/',
    d: 'Le store se déploie en plis le long du côté de la pergola puis se rassemble contre le mur. Chaque côté se commande séparément.',
    list: ['Gauche et droite indépendants', 'Intimité et protection solaire'] },
  { id: 'baie', p: [0, 2.2, -6.1], t: 'Baie vitrée coulissante', view: 'baie', href: '/solutions/vitrage-panoramique-coulissant/',
    d: 'Quatre vantaux répartis sur deux rails se superposent pour dégager une large ouverture centrale. Le cadre existe en aluminium ou en bois.',
    list: ['Vantaux sur deux rails', 'Cadre aluminium ou bois', 'Vitrage clair ou teinté'] },
  { id: 'alu', p: [-15.5, 3.3, 8.5], t: 'Véranda aluminium', view: 'alu', href: '/solutions/verandas-aluminium/',
    d: 'Ossature aluminium aux profilés fins, toiture et parois vitrées, panneaux coulissants. La teinte du cadre se change en direct.',
    list: ['Panneaux coulissants', 'Teintes de cadre', 'Toiture vitrée'] },
  { id: 'bois', p: [15.5, 3.3, 9], t: 'Véranda bois', view: 'bois', href: '/solutions/verandas-bois/',
    d: 'Structure en bois apparente associée à de larges panneaux vitrés. Trois finitions sont proposées dans le showroom : chêne clair, naturel et noyer.',
    list: ['Panneaux coulissants', 'Finitions du bois', 'Toiture vitrée'] },
];

export function buildHotspots(ctx, container, onView) {
  const root = document.createElement('div'); root.className = 'hsc';
  const panel = document.createElement('div'); panel.className = 'pi'; panel.hidden = true; panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', 'Information produit'); panel.tabIndex = -1;
  container.append(root, panel);
  const v = new THREE.Vector3(); let opener = null;
  const close = () => { panel.hidden = true; opener?.focus(); };
  const open = (h, btn) => {
    opener = btn; panel.replaceChildren();
    const x = Object.assign(document.createElement('button'), { className: 'x', type: 'button', textContent: '×' }); x.setAttribute('aria-label', 'Fermer'); x.onclick = close;
    const t = Object.assign(document.createElement('h3'), { textContent: h.t }), d = Object.assign(document.createElement('p'), { textContent: h.d });
    const ul = document.createElement('ul'); ul.style.cssText = 'margin:0 0 .8rem;padding-left:1.1rem;font-size:.88rem;color:#B9BFC4'; h.list.forEach((l) => ul.append(Object.assign(document.createElement('li'), { textContent: l })));
    const acts = document.createElement('div'); acts.className = 'acts';
    const see = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Voir en 3D' }); see.onclick = () => onView(h.view);
    const more = Object.assign(document.createElement('a'), { href: h.href, textContent: 'En savoir plus' });
    const quote = Object.assign(document.createElement('a'), { href: '/devis/', className: 'go', textContent: 'Demander un devis' });
    acts.append(see, more, quote); panel.append(x, t, d, ul, acts); panel.hidden = false; panel.focus();
  };
  const items = HOTSPOTS.map((h) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hs'; b.setAttribute('aria-label', `${h.t} : afficher les informations`); b.onclick = () => open(h, b);
    root.append(b); return { h, b, p: new THREE.Vector3(...h.p) };
  });
  const onKey = (e) => { if (e.key === 'Escape' && !panel.hidden) close(); };
  container.addEventListener('keydown', onKey);
  ctx.hotspots = {
    update() { const W = container.clientWidth, H = container.clientHeight; for (const it of items) { v.copy(it.p).project(ctx.camera); const on = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05; it.b.style.display = on ? '' : 'none'; if (on) it.b.style.transform = `translate(${(v.x * .5 + .5) * W}px,${(-v.y * .5 + .5) * H}px) translate(-50%,-50%)`; } },
    dispose() { container.removeEventListener('keydown', onKey); root.remove(); panel.remove(); },
  };
}
