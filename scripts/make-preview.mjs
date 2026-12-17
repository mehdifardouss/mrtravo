// Assemble le site généré (dist) en UN seul fichier HTML autonome : navigation par hash, CSS et JS en ligne (3D incluse).
// Utile pour partager un aperçu sans hébergement. Usage : npm run build && node scripts/make-preview.mjs [sortie.html]
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'vite';
import { JSDOM } from 'jsdom';

const dist = new URL('../dist/', import.meta.url).pathname, out = process.argv[2] || new URL('../preview.html', import.meta.url).pathname;
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const pages = {};
for (const f of walk(dist).filter((x) => x.endsWith('.html'))) {
  const url = '/' + f.slice(dist.length).replace(/index\.html$/, '').replace(/^404\.html$/, '404/');
  const d = new JSDOM(readFileSync(f, 'utf8')).window.document;
  pages[url] = { title: d.title, html: d.querySelector('main#contenu').innerHTML };
}
const home = new JSDOM(readFileSync(dist + 'index.html', 'utf8')).window.document;
const header = home.querySelector('.hd').outerHTML.replace(/ aria-current="page"/g, ''), footer = home.querySelector('.ft').outerHTML;
const css = walk(dist + '_astro').filter((f) => f.endsWith('.css')).map((f) => readFileSync(f, 'utf8')).join('\n').replace(/@font-face\s*\{[^}]*\}/g, '');
const res = await build({ configFile: false, logLevel: 'error', build: { write: false, minify: true, target: 'es2020', lib: { entry: new URL('./preview-entry.js', import.meta.url).pathname, name: 'MR', formats: ['iife'], fileName: 'p' }, rollupOptions: { output: { inlineDynamicImports: true } } } });
const code = (Array.isArray(res) ? res[0] : res).output.find((o) => o.type === 'chunk').code.replace(/<\/script/gi, '<\\/script');
const json = JSON.stringify(pages).replace(/</g, '\\u003c');
const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>MRTRAVO | Aperçu du site</title>
<meta name="claude:search" content="Aperçu de développement du site commercial MRTRAVO : pergolas bioclimatiques, vérandas aluminium et bois, vitrage panoramique coulissant, stores motorisés et menuiserie. Contient le showroom 3D interactif, le configurateur de pergola et la demande de devis. Palette jaune, noir et blanc cassé, navigation par pages.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..700&family=Syne:wght@600..800&display=swap" rel="stylesheet">
<script>document.documentElement.classList.add('js')</script>
<style>${css}
:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
.pv{background:#D6A52A;color:#111214;font:600 .82rem/1.4 system-ui,sans-serif;text-align:center;padding:.45rem 1rem}
</style></head><body>
<div class="pv" role="note">Aperçu de développement : site en construction. L’envoi des formulaires n’est pas actif dans cet aperçu.</div>
<a class="skip" href="#contenu">Aller au contenu</a>
${header}
<main id="contenu" tabindex="-1"></main>
${footer}
<script>window.__PAGES=${json};</script>
<script>${code}</script>
</body></html>`;
writeFileSync(out, html);
console.log(`Aperçu : ${out} (${(html.length / 1024).toFixed(0)} Ko, ${Object.keys(pages).length} pages)`);
