// Fonction serveur Vercel : réception des demandes de devis et de contact.
// Envoi par email via Resend. Sans variables d'environnement, répond 501 (jamais de faux succès).
import { validateQuote } from '../src/lib/validate.js';

const hits = new Map(); // limitation simple par IP (par instance : protection de base, pas absolue)
const esc = (s) => String(s).replace(/[<>]/g, '');

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'method_not_allowed' }); }
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'inconnue';
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  if (recent.length >= 5) return res.status(429).json({ ok: false, error: 'too_many_requests' });
  recent.push(now); hits.set(ip, recent);

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { return res.status(400).json({ ok: false, error: 'invalid_json' }); } }
  if (!body || typeof body !== 'object') return res.status(400).json({ ok: false, error: 'invalid_body' });
  const kind = body.kind === 'contact' ? 'contact' : 'devis';
  const v = validateQuote(body, { kind });
  if (v.data.website) return res.status(200).json({ ok: true, ignored: true }); // champ piège rempli : robot
  if (!v.ok) return res.status(400).json({ ok: false, errors: v.errors });

  const { RESEND_API_KEY: key, DEVIS_TO_EMAIL: to, DEVIS_FROM_EMAIL: from } = process.env;
  if (!key || !to || !from) return res.status(501).json({ ok: false, error: 'not_configured' });

  const d = v.data;
  const lines = [`Type : ${kind === 'devis' ? 'Demande de devis' : 'Message de contact'}`, `Nom : ${esc(d.prenom)} ${esc(d.nom)}`.trim(), `Email : ${esc(d.email)}`,
    d.telephone && `Téléphone : ${esc(d.telephone)}`, d.ville && `Ville : ${esc(d.ville)}`, d.produit && `Produit : ${esc(d.produit)}`, d.dimensions && `Dimensions : ${esc(d.dimensions)}`,
    '', 'Message :', esc(d.message), d.configuration && `\nConfiguration :\n${esc(d.configuration)}`].filter((x) => x !== false && x !== '' || x === '');
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: d.email, subject: `${kind === 'devis' ? 'Demande de devis' : 'Contact'} : ${esc(d.nom)}`, text: lines.join('\n') }) });
    if (!r.ok) return res.status(502).json({ ok: false, error: 'send_failed' });
    return res.status(200).json({ ok: true });
  } catch { return res.status(502).json({ ok: false, error: 'send_failed' }); }
}
