// Contrôle du site généré (dossier dist) : SEO, structure HTML, liens internes, sitemap, robots, JSON-LD.
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';

const dist = new URL('../dist/', import.meta.url).pathname;
assert.ok(existsSync(dist), 'lancez d’abord « npm run build »');
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const pages = walk(dist).filter((f) => f.endsWith('.html'));
const titles = new Map(), descs = new Map(); const errors = []; let links = 0;
const urlOf = (f) => '/' + f.slice(dist.length).replace(/index\.html$/, '').replace(/^404\.html$/, '404/');
const sitemap = existsSync(dist + 'sitemap-0.xml') ? readFileSync(dist + 'sitemap-0.xml', 'utf8') : '';
const exists = (p) => { const clean = p.split('#')[0].split('?')[0]; return existsSync(dist + clean.slice(1)) || existsSync(dist + clean.slice(1) + 'index.html') || existsSync(dist + clean.slice(1).replace(/\/$/, '') + '/index.html'); };

for (const f of pages) {
  const u = urlOf(f), d = new JSDOM(readFileSync(f, 'utf8')).window.document, E = (m) => errors.push(`${u} : ${m}`);
  const t = d.title, desc = d.querySelector('meta[name=description]')?.content, noindex = /noindex/.test(d.querySelector('meta[name=robots]')?.content || '');
  if (!t) E('title manquant'); else if (t.length > 75) E(`title trop long (${t.length})`); if (titles.has(t)) E(`title dupliqué avec ${titles.get(t)}`); titles.set(t, u);
  if (!desc || desc.length < 50) E('meta description absente ou trop courte'); else if (desc.length > 200) E('meta description trop longue'); if (descs.has(desc)) E(`description dupliquée avec ${descs.get(desc)}`); descs.set(desc, u);
  if (d.documentElement.lang !== 'fr') E('lang ≠ fr');
  if (!d.querySelector('meta[name=viewport]')) E('viewport manquant');
  const h1 = d.querySelectorAll('h1').length; if (h1 !== 1) E(`${h1} balises h1`);
  const can = d.querySelector('link[rel=canonical]')?.href; if (!can) E('canonical manquant');
  if (!d.querySelector('meta[property="og:title"]')) E('Open Graph manquant');
  if (!d.querySelector('main#contenu')) E('main#contenu manquant');
  d.querySelectorAll('img').forEach((i) => { if (!i.hasAttribute('alt')) E('image sans alt'); });
  d.querySelectorAll('script[type="application/ld+json"]').forEach((s) => { try { JSON.parse(s.textContent); } catch { E('JSON-LD invalide'); } });
  d.querySelectorAll('a[href]').forEach((a) => { const h = a.getAttribute('href'); if (h.startsWith('/') && !h.startsWith('//')) { links++; if (!exists(h)) E(`lien cassé : ${h}`); } });
  d.querySelectorAll('button').forEach((b) => { if (!b.textContent.trim() && !b.getAttribute('aria-label') && !b.getAttribute('title') && !b.getAttribute('aria-labelledby')) E('bouton sans nom accessible'); });
  d.querySelectorAll('input:not([type=hidden]):not([tabindex="-1"]),select,textarea').forEach((i) => { if (!i.getAttribute('aria-label') && !i.closest('label') && !(i.id && d.querySelector(`label[for="${i.id}"]`))) E(`champ sans label : ${i.name || i.type}`); });
  const text = d.body.textContent; if (/undefined|\[object|NaN/.test(text)) E('texte invalide (undefined / [object / NaN)');
  if (/\[À COMPLÉTER\]/.test(text) && !noindex) E('contenu provisoire sur une page indexable');
  const inMap = sitemap.includes(`<loc>${new URL(u, 'http://localhost:4321').href}</loc>`);
  if (noindex && inMap) E('page noindex présente dans le sitemap'); if (!noindex && u !== '/404/' && sitemap && !inMap) E('page indexable absente du sitemap');
}
for (const p of ['robots.txt', 'sitemap-index.xml', 'sitemap-0.xml', 'og.png', 'favicon.svg', '404.html']) if (!existsSync(dist + p)) errors.push(`fichier manquant : ${p}`);
assert.match(readFileSync(dist + 'robots.txt', 'utf8'), /Sitemap: .*sitemap-index\.xml/, 'robots.txt référence le sitemap');
const html = readFileSync(dist + 'index.html', 'utf8'); assert.ok(!/three/i.test(html), 'la 3D n’est pas chargée sur l’accueil');
const sh = readFileSync(dist + 'showroom-3d/index.html', 'utf8'); assert.ok(/data-launch/.test(sh), 'showroom : bouton de lancement présent');
const js = walk(dist + '_astro').filter((f) => f.endsWith('.js')).map((f) => [f, statSync(f).size]).sort((a, b) => b[1] - a[1]);
console.log(`${pages.length} pages, ${links} liens internes vérifiés`); console.log('Plus gros fichiers JS :', js.slice(0, 3).map(([f, s]) => `${f.split('/').pop()} ${(s / 1024).toFixed(0)} Ko`).join(' · '));
if (errors.length) { console.error('✗ Erreurs :\n' + errors.map((e) => '  - ' + e).join('\n')); process.exit(1); }
console.log('✓ Site : structure, SEO, liens, sitemap et accessibilité de base conformes');
