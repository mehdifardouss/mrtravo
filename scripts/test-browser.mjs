// Test facultatif dans un vrai navigateur (WebGL) : charge le showroom, actionne les commandes et enregistre des captures.
// Prérequis : npm i -D puppeteer-core, et un Chrome/Chromium (variable CHROME_PATH). Le site doit être servi (npm run preview).
// Usage : CHROME_PATH=/chemin/chrome node scripts/test-browser.mjs http://localhost:4321
import puppeteer from 'puppeteer-core';
const base = process.argv[2] || 'http://localhost:4321';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH, headless: 'shell', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 900 });
const errors = []; page.on('console', (m) => m.type() === 'error' && errors.push(m.text())); page.on('pageerror', (e) => errors.push(e.message));
await page.goto(`${base}/showroom-3d/`, { waitUntil: 'networkidle0' });
await page.click('[data-launch]'); await page.waitForFunction(() => !document.querySelector('[data-poster]'), { timeout: 120000 });
for (const sel of ['[data-led-toggle]', '[data-time=nuit]', '[data-curtain=B][data-open="0"]', '[data-slide=main][data-open="1"]', '[data-view=alu]']) { await page.click(sel); await new Promise((r) => setTimeout(r, 3000)); }
await (await page.$('[data-stage]')).screenshot({ path: 'capture-showroom.png' });
await browser.close();
if (errors.length) { console.error('✗ Erreurs console :\n' + errors.join('\n')); process.exit(1); }
console.log('✓ Showroom chargé et commandes actionnées sans erreur console (capture-showroom.png)');
