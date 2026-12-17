/**
 * Informations de l'entreprise. AUCUNE valeur n'est inventée :
 * tout champ à null est simplement masqué sur le site.
 * Renseigner ces champs avec les vraies informations avant la mise en production.
 */
export const company = {
  name: 'MRTRAVO',
  phone: null as string | null,        // ex. "+212 ..."
  whatsapp: null as string | null,     // numéro international sans espaces, ex. "212600000000"
  email: null as string | null,
  address: null as string | null,
  social: { instagram: null as string | null, facebook: null as string | null },
  legal: {
    raisonSociale: null as string | null,
    formeJuridique: null as string | null,
    capital: null as string | null,
    registreCommerce: null as string | null,
    identifiantFiscal: null as string | null,
    siege: null as string | null,
    responsablePublication: null as string | null,
    hebergeur: null as string | null,
  },
};

export const legalComplete = Object.values(company.legal).every((v) => !!v);
export const telHref = company.phone ? `tel:${company.phone.replace(/[^+\d]/g, '')}` : null;
export const waHref = company.whatsapp ? `https://wa.me/${company.whatsapp.replace(/\D/g, '')}` : null;
