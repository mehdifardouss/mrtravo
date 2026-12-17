import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// L'URL du site vient de l'environnement : jamais de domaine inventé.
// Vercel fournit VERCEL_PROJECT_PRODUCTION_URL ; sinon définir SITE_URL.
const host = process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:4321');

// Pages non indexables tant que leur contenu réel n'est pas fourni.
const NOINDEX = ['/mentions-legales/', '/politique-de-confidentialite/', '/realisations/'];

export default defineConfig({
  site: host,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  integrations: [sitemap({ filter: (page) => !NOINDEX.some((p) => page.endsWith(p)) })],
  vite: { build: { chunkSizeWarningLimit: 900 } },
});
