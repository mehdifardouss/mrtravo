// Encodage de la configuration du showroom dans l'URL (#cfg=...) pour la partager et pré-remplir le devis.
export const DEFAULT_CFG = {
  slats: 55, finish: 'anthracite',
  led: { on: false, color: '#FFD9A0', b: 70 },
  curtains: { L: 1, R: 1 }, time: 'soiree', glass: 'clair',
  main: { open: 0, finish: 'anthracite' }, alu: { open: 0, finish: 'anthracite' }, wood: { open: 0, finish: 'chene' },
};
const b64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
export const encodeCfg = (cfg) => b64(JSON.stringify(cfg));
export function decodeCfg(str) {
  try {
    const o = JSON.parse(unb64(str));
    return { ...DEFAULT_CFG, ...o, led: { ...DEFAULT_CFG.led, ...o.led }, curtains: { ...DEFAULT_CFG.curtains, ...o.curtains },
      main: { ...DEFAULT_CFG.main, ...o.main }, alu: { ...DEFAULT_CFG.alu, ...o.alu }, wood: { ...DEFAULT_CFG.wood, ...o.wood } };
  } catch { return null; }
}
export const FINISHES = { anthracite: 'Anthracite', blanc: 'Blanc', bronze: 'Bronze', noir: 'Noir sablé', gris: 'Gris aluminium', bois: 'Effet bois' };
export const WOODS = { chene: 'Chêne clair', naturel: 'Naturel', noyer: 'Noyer' };
const TIMES = { jour: 'Jour', soiree: 'Soirée', nuit: 'Nuit' };
export function summarize(c) {
  const st = (v) => (v ? 'ouvert' : 'fermé');
  return [
    `Pergola : lames à ${Math.round(c.slats)}°, finition ${FINISHES[c.finish] || c.finish}`,
    `Éclairage LED : ${c.led.on ? `activé, ${c.led.color === 'cycle' ? 'arc-en-ciel' : c.led.color}, ${Math.round(c.led.b)} %` : 'éteint'}`,
    `Stores latéraux : gauche ${c.curtains.L ? 'ouvert' : 'fermé'}, droit ${c.curtains.R ? 'ouvert' : 'fermé'}`,
    `Baie coulissante : ${st(c.main.open)}, cadre ${FINISHES[c.main.finish] || c.main.finish}`,
    `Véranda aluminium : ${st(c.alu.open)}, cadre ${FINISHES[c.alu.finish] || c.alu.finish}`,
    `Véranda bois : ${st(c.wood.open)}, finition ${WOODS[c.wood.finish] || c.wood.finish}`,
    `Vitrage : ${c.glass === 'teinte' ? 'teinté' : 'clair'} · Ambiance : ${TIMES[c.time] || c.time}`,
  ];
}
