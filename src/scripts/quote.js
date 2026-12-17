import { validateQuote } from '../lib/validate.js';
import { decodeCfg, summarize } from '../lib/config-codec.js';

export function initQuote(scope = document) {
 scope.querySelectorAll('form[data-quote]').forEach((form) => {
  const kind = form.dataset.kind;
  const ok = form.querySelector('[data-ok]'), ko = form.querySelector('[data-ko]');
  const btn = form.querySelector('button[type=submit]');
  const fb = form.querySelector('[data-cfg]');
  let cfgLink = '';

  // Configuration issue du showroom : lien partagé (#cfg=...) ou dernière configuration enregistrée sur cet appareil.
  if (fb) {
    const m = location.hash.match(/cfg=([\w-]+)/);
    const raw = m ? m[1] : localStorage.getItem('mrtravo:cfg');
    const cfg = raw && decodeCfg(raw);
    if (cfg) {
      cfgLink = `${location.origin}/configurateur/#cfg=${raw}`;
      form.elements.configuration.value = `${summarize(cfg).join('\n')}\nLien : ${cfgLink}`;
      fb.hidden = false;
    }
  }
  const clearErr = () => form.querySelectorAll('.err').forEach((e) => (e.textContent = ''));
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    ok.hidden = ko.hidden = true; clearErr();
    const raw = Object.fromEntries(new FormData(form).entries());
    raw.consentement = form.elements.consentement.checked;
    const v = validateQuote(raw, { kind });
    form.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
    if (!v.ok) {
      let first = null;
      for (const [k, msg] of Object.entries(v.errors)) {
        const el = form.elements[k]; const out = form.querySelector(`#e-${k}`);
        if (out) out.textContent = msg; if (el) { el.setAttribute('aria-invalid', 'true'); first ||= el; }
      }
      ko.textContent = 'Merci de corriger les champs signalés.'; ko.hidden = false; first?.focus();
      return;
    }
    btn.disabled = true; const label = btn.textContent; btn.textContent = 'Envoi en cours…';
    try {
      const res = await fetch('/api/devis', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, ...v.data }) });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) { ok.textContent = 'Merci, votre demande a bien été transmise.'; ok.hidden = false; form.reset(); fb && (fb.hidden = true); ok.scrollIntoView({ block: 'nearest' }); }
      else if (res.status === 400 && body.errors) { for (const [k, msg] of Object.entries(body.errors)) { const o = form.querySelector(`#e-${k}`); if (o) o.textContent = msg; } ko.textContent = 'Merci de corriger les champs signalés.'; ko.hidden = false; }
      else throw new Error(String(res.status));
    } catch {
      const mail = form.dataset.email;
      ko.innerHTML = '';
      ko.append('Votre demande n’a pas pu être envoyée : le service d’envoi n’est pas disponible pour le moment.');
      if (mail) { ko.append(' Vous pouvez nous écrire à '); const a = document.createElement('a'); a.href = `mailto:${mail}`; a.textContent = mail; ko.append(a, '.'); }
      ko.hidden = false;
    } finally { btn.disabled = false; btn.textContent = label; }
  });
});
}
initQuote();
