// Point d'entrée de l'aperçu autonome : routeur à base de hash + scripts de page (voir make-preview.mjs).
import { initReveal } from '../src/scripts/site.js';
import { initQuote } from '../src/scripts/quote.js';
import { initCatalogue } from '../src/scripts/catalogue.js';
import { initShowroom } from '../src/scripts/showroom-page.js';

const PAGES = window.__PAGES;
const view = document.getElementById('contenu');
let stops = [];
function route() {
  const raw = location.hash.replace(/^#/, '');
  const path = (raw.startsWith('/') ? raw : '/').split(/[?#]/)[0];
  const page = PAGES[path] || PAGES['/404/'];
  stops.forEach((f) => f && f()); stops = [];
  view.innerHTML = page.html; document.title = page.title; scrollTo(0, 0);
  document.querySelectorAll('#nav a').forEach((a) => { const h = a.getAttribute('href'); const on = h === '/' ? path === '/' : path.startsWith(h) && !a.classList.contains('btn'); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  document.getElementById('nav')?.classList.remove('open'); document.querySelector('.menu-btn')?.setAttribute('aria-expanded', 'false');
  initReveal(view); stops = [initQuote(view), initCatalogue(view), initShowroom(view)];
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]'); if (!a) return; const h = a.getAttribute('href');
  if (h === '#contenu') { e.preventDefault(); view.focus(); return; }
  if (h.startsWith('/') && !h.startsWith('//')) { e.preventDefault(); if (('#' + h) === location.hash) route(); else location.hash = '#' + h; }
});
addEventListener('hashchange', route);
route();
