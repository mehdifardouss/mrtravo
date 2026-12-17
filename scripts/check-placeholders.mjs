// Liste ce qui reste à fournir avant la mise en production. Option --strict : code de sortie 1 s'il manque quelque chose.
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/data/company.ts', import.meta.url), 'utf8');
const missing = [...src.matchAll(/^\s+(\w+): null as/gm)].map((m) => `company.${m[1]}`).concat([...src.matchAll(/^\s{4}(\w+): null,/gm)].map((m) => `company.legal.${m[1]}`));
const empty = ['products', 'projects'].filter((f) => /\[\];\s*$/m.test(readFileSync(new URL(`../src/data/${f}.ts`, import.meta.url), 'utf8')));
console.log('À renseigner avant la mise en production :');
missing.forEach((m) => console.log('  - ' + m));
empty.forEach((e) => console.log(`  - src/data/${e}.ts est vide (pages ${e === 'projects' ? 'Réalisations non indexées' : 'fiches produits non générées'})`));
console.log('  - models/ : modèles GLB réalistes (personnages, mobilier) et textures/HDRI sous licence, voir assets/LICENCES.md');
console.log('  - variables Vercel : RESEND_API_KEY, DEVIS_TO_EMAIL, DEVIS_FROM_EMAIL (formulaires), SITE_URL si domaine personnalisé');
if (process.argv.includes('--strict') && (missing.length || empty.length)) process.exit(1);
