// Validation partagée entre le formulaire (navigateur) et la fonction serveur api/devis.js.
export const PRODUCTS = [
  'pergola-bioclimatique-aluminium', 'pergola-bois', 'veranda-aluminium', 'veranda-bois',
  'vitrage-panoramique-coulissant', 'fermetures-laterales-vitrees', 'stores-rideaux-motorises',
  'menuiserie-aluminium', 'menuiserie-bois', 'amenagement-exterieur', 'autre',
];
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+()\d][\d\s().+-]{5,24}$/;

/** @returns {{ok:boolean, errors:Record<string,string>, data:Record<string,string>}} */
export function validateQuote(input, { kind = 'devis' } = {}) {
  const d = {
    nom: clean(input.nom, 80), prenom: clean(input.prenom, 80), telephone: clean(input.telephone, 30),
    email: clean(input.email, 120), ville: clean(input.ville, 80), produit: clean(input.produit, 60),
    dimensions: clean(input.dimensions, 120), message: clean(input.message, 2000),
    configuration: clean(input.configuration, 3000), consentement: input.consentement === true || input.consentement === 'on' ? 'oui' : '',
    website: clean(input.website, 50),
  };
  const e = {};
  if (d.nom.length < 2) e.nom = 'Indiquez votre nom (2 caractères minimum).';
  if (kind === 'devis' && d.prenom.length < 2) e.prenom = 'Indiquez votre prénom (2 caractères minimum).';
  if (!EMAIL.test(d.email)) e.email = 'Indiquez une adresse email valide.';
  if (kind === 'devis' && !PHONE.test(d.telephone)) e.telephone = 'Indiquez un numéro de téléphone valide.';
  if (kind === 'devis' && d.ville.length < 2) e.ville = 'Indiquez votre ville.';
  if (kind === 'devis' && !PRODUCTS.includes(d.produit)) e.produit = 'Choisissez un produit dans la liste.';
  if (kind === 'contact' && d.message.length < 10) e.message = 'Votre message doit contenir au moins 10 caractères.';
  if (kind === 'devis' && d.message.length < 10) e.message = 'Décrivez brièvement votre projet (10 caractères minimum).';
  if (!d.consentement) e.consentement = 'Votre accord est nécessaire pour traiter votre demande.';
  return { ok: Object.keys(e).length === 0, errors: e, data: d };
}
