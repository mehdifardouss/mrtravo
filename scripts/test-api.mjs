// Tests de la validation partagée et de la fonction serveur api/devis.js (sans réseau : fetch simulé).
import assert from 'node:assert/strict';
import handler from '../api/devis.js';
import { validateQuote } from '../src/lib/validate.js';
import { encodeCfg, decodeCfg, DEFAULT_CFG, summarize } from '../src/lib/config-codec.js';

const good = { nom: 'Test', prenom: 'Client', email: 'client@example.com', telephone: '+212 600 00 00 00', ville: 'Ville', produit: 'pergola-bois', message: 'Je souhaite une pergola en bois.', consentement: true };
assert.equal(validateQuote(good).ok, true, 'devis valide');
assert.equal(validateQuote({ ...good, email: 'x' }).ok, false, 'email invalide refusé');
assert.equal(validateQuote({ ...good, consentement: false }).ok, false, 'consentement requis');
assert.equal(validateQuote({ ...good, produit: 'inconnu' }).ok, false, 'produit hors liste refusé');
assert.equal(validateQuote({ nom: 'Test', email: 'a@b.co', message: 'Bonjour, une question.', consentement: true }, { kind: 'contact' }).ok, true, 'contact valide');
assert.equal(validateQuote({ ...good, message: 'x'.repeat(5000) }).data.message.length, 2000, 'message tronqué');
const cfg = { ...DEFAULT_CFG, slats: 33, led: { on: true, color: 'cycle', b: 40 } };
assert.deepEqual(decodeCfg(encodeCfg(cfg)).led, cfg.led, 'codec configuration');
assert.equal(decodeCfg('!!!'), null, 'configuration corrompue ignorée');
assert.ok(summarize(cfg).length >= 6);

const mk = (method, body, ip = '1.1.1.1') => { const r = { method, body, headers: { 'x-forwarded-for': ip } }; const o = { code: 0, json: null, headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json(j) { this.json = j; return this; } }; return [r, o]; };
const call = async (method, body, ip) => { const [r, o] = mk(method, body, ip); await handler(r, o); return o; };
delete process.env.RESEND_API_KEY; delete process.env.DEVIS_TO_EMAIL; delete process.env.DEVIS_FROM_EMAIL;
assert.equal((await call('GET')).code, 405, 'GET refusé');
assert.equal((await call('POST', { ...good, email: 'x' }, '2.2.2.2')).code, 400, 'validation serveur');
assert.equal((await call('POST', good, '3.3.3.3')).code, 501, 'non configuré : jamais de faux succès');
assert.equal((await call('POST', { ...good, website: 'robot' }, '4.4.4.4')).json.ignored, true, 'champ piège');
process.env.RESEND_API_KEY = 'k'; process.env.DEVIS_TO_EMAIL = 'to@example.com'; process.env.DEVIS_FROM_EMAIL = 'from@example.com';
let sent = null; globalThis.fetch = async (u, o) => { sent = { u, o }; return { ok: true }; };
const ok = await call('POST', JSON.stringify(good), '5.5.5.5');
assert.equal(ok.code, 200); assert.match(sent.u, /resend/); assert.match(JSON.parse(sent.o.body).text, /pergola-bois/);
globalThis.fetch = async () => ({ ok: false }); assert.equal((await call('POST', good, '6.6.6.6')).code, 502, 'échec fournisseur signalé');
for (let i = 0; i < 5; i++) await call('POST', good, '7.7.7.7'); assert.equal((await call('POST', good, '7.7.7.7')).code, 429, 'limitation de débit');
console.log('✓ API et validation : tous les tests passent');
