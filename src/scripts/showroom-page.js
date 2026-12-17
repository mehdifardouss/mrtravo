import { encodeCfg, decodeCfg, summarize, DEFAULT_CFG } from '../lib/config-codec.js';

const query = () => new URLSearchParams(location.search || (location.hash.split('?')[1] || ''));

export function initShowroom(scope = document) {
 const stops = [];
 scope.querySelectorAll('[data-showroom]').forEach((root) => {
  const mode = root.dataset.mode, stage = root.querySelector('[data-stage]'), poster = root.querySelector('[data-poster]');
  const launch = root.querySelector('[data-launch]'), msg = root.querySelector('[data-msg]'), ctl = root.querySelector('[data-controls]');
  const sum = scope.querySelector('[data-summary]'), qlink = scope.querySelector('[data-quote-link]');
  let api = null;
  const fromHash = location.hash.match(/cfg=([\w-]+)/);
  let saved = fromHash ? decodeCfg(fromHash[1]) : null;
  if (!saved) { try { const r = localStorage.getItem('mrtravo:cfg'); saved = r && decodeCfg(r); } catch { /* stockage indisponible */ } }
  const $$ = (s) => [...ctl.querySelectorAll(s)];
  const press = (els, fn) => els.forEach((b) => b.setAttribute('aria-pressed', String(!!fn(b))));

  function render(c) {
    const r = ctl.querySelector('[data-slats]'); r.value = c.slats; ctl.querySelector('[data-out=slats]').textContent = `${Math.round(c.slats)}°`;
    press($$('[data-finish]'), (b) => b.dataset.finish === c.finish);
    $$('[data-led-toggle]').forEach((b) => b.setAttribute('aria-checked', String(c.led.on)));
    press($$('[data-led-color]'), (b) => b.dataset.ledColor.toLowerCase() === String(c.led.color).toLowerCase());
    ctl.querySelector('[data-led-b]').value = c.led.b; ctl.querySelector('[data-out=b]').textContent = `${Math.round(c.led.b)} %`;
    press($$('[data-curtain]:not([data-curtain=B])'), (b) => c.curtains[b.dataset.curtain] === +b.dataset.open);
    press($$('[data-curtain=B]'), (b) => c.curtains.L === +b.dataset.open && c.curtains.R === +b.dataset.open);
    press($$('[data-time]'), (b) => b.dataset.time === c.time);
    press($$('[data-slide]'), (b) => c[b.dataset.slide].open === +b.dataset.open);
    press($$('[data-sfin]'), (b) => c[b.dataset.sfin].finish === b.dataset.v);
    press($$('[data-glass]'), (b) => b.dataset.glass === c.glass);
    if (sum) sum.replaceChildren(...summarize(c).map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    const enc = encodeCfg(c);
    if (qlink) qlink.href = `/devis/#cfg=${enc}`;
    try { localStorage.setItem('mrtravo:cfg', enc); } catch { /* ignoré */ }
  }
  const setDisabled = (v) => { ctl.querySelectorAll('button,input').forEach((e) => { e.disabled = v; }); const h = ctl.querySelector('[data-hint]'); if (h) h.hidden = !v; };
  setDisabled(true);

  launch?.addEventListener('click', async () => {
    launch.disabled = true; msg.textContent = 'Chargement du showroom…';
    try {
      const { mountShowroom } = await import('../3d/index.js');
      api = await mountShowroom(stage, { config: saved, hotspots: mode === 'full', onProgress: (p, l) => { msg.textContent = `${Math.round(p * 100)} % · ${l}`; }, onChange: render });
      poster.remove(); setDisabled(false); render(api.config);
      const v = query().get('vue');
      if (mode === 'pergola') api.view('pergola'); else if (v) api.view(v);
      stage.querySelector('canvas')?.focus({ preventScroll: true });
      addEventListener('pagehide', () => api?.destroy(), { once: true });
    } catch (e) {
      launch.disabled = false;
      msg.textContent = e?.message === 'WEBGL_UNAVAILABLE'
        ? 'La 3D n’est pas disponible sur cet appareil ou ce navigateur (WebGL désactivé). Consultez les solutions ou demandez un devis.'
        : 'Le showroom n’a pas pu se charger. Vérifiez votre connexion puis réessayez.';
    }
  });

  ctl.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled || !api) return; const d = b.dataset;
    if ('slatsPreset' in d) api.setSlats(+d.slatsPreset);
    else if ('finish' in d) api.setFinish(d.finish);
    else if ('ledToggle' in d) api.setLed({ on: !api.config.led.on });
    else if ('ledColor' in d) api.setLed({ color: d.ledColor, on: true });
    else if ('curtain' in d) api.setCurtain(d.curtain, d.open === '1');
    else if ('time' in d) api.setTime(d.time);
    else if ('slide' in d) api.setSlide(d.slide, d.open === '1');
    else if ('sfin' in d) api.setSlideFinish(d.sfin, d.v);
    else if ('glass' in d) api.setGlass(d.glass);
    else if ('view' in d) api.view(d.view);
    else if ('reset' in d) api.reset();
  });
  ctl.addEventListener('input', (e) => {
    const t = e.target; if (!api) return;
    if (t.matches('[data-slats]')) api.setSlats(+t.value);
    else if (t.matches('[data-led-b]')) api.setLed({ b: +t.value });
    else if (t.matches('[data-led-custom]')) api.setLed({ color: t.value, on: true });
  });
  render(saved || DEFAULT_CFG);
  stops.push(() => { api?.destroy(); api = null; });
 });
 return () => stops.forEach((f) => f());
}
initShowroom();
