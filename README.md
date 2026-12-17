# MRTRAVO : site commercial premium

Pergolas bioclimatiques, pergolas bois, vérandas aluminium et bois, vitrage panoramique coulissant, stores motorisés, menuiserie et aménagement extérieur. Site statique rapide (Astro) avec showroom 3D (Three.js) chargé à la demande, configurateur de pergola et demande de devis.

## Démarrage de site 

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # production (dossier dist/)
npm run preview      # sert dist/
npm test             # build + tests API, scène 3D et contrôle du site
npm run check:placeholders   # liste ce qu'il reste à renseigner
```

Node 20 ou plus.

## Publier sur GitHub puis Vercel

```bash
git init -b main            # (déjà fait dans l'archive : sautez si le dossier .git existe)
git add . && git commit -m "Site MRTRAVO"
git remote add origin https://github.com/mehdifardouss/mrtravo.git
git push -u origin main
```

Sur https://vercel.com : *Add New → Project → importer le dépôt*. Vercel détecte Astro (aucun réglage de build à saisir). Variables d'environnement (Settings → Environment Variables) :

| Variable | Rôle |
|---|---|
| `RESEND_API_KEY`, `DEVIS_TO_EMAIL`, `DEVIS_FROM_EMAIL` | Réception des devis et messages par email (service [Resend](https://resend.com), domaine d'envoi à vérifier). Sans elles, le formulaire affiche « envoi non disponible » : il ne simule jamais un succès. |
| `SITE_URL` | Seulement avec un domaine personnalisé (sinon l'URL de production Vercel est utilisée pour canonical, sitemap et robots). |

Après le premier déploiement : tester un devis réel, ajouter le domaine, déclarer `https://VOTRE-DOMAINE/sitemap-index.xml` dans Google Search Console, puis mesurer les pages avec PageSpeed Insights.

## Ce qu'il reste à renseigner (rien n'est inventé)

- `src/data/company.ts` : téléphone, WhatsApp, email, adresse, informations légales. Un champ à `null` est simplement masqué. Les pages légales restent en `noindex` tant que les informations légales sont incomplètes.
- `src/data/products.ts` : références produits réelles (génère les fiches `/catalogue/<slug>/`).
- `src/data/projects.ts` : réalisations réelles (la page Réalisations est en `noindex` tant qu'elle est vide).
- Logo (SVG) à intégrer dans `Header.astro` et `public/favicon.svg`.
- Textes : les pages Solutions décrivent chaque catégorie de produit de façon générale (aucun prix, délai, garantie, certification). À enrichir avec les informations réelles.
- Relire la politique de confidentialité avec un conseil juridique.

## Architecture

```
api/devis.js            fonction serveur Vercel (validation, anti-spam, envoi email)
src/data/               contenus et données (company, solutions, faq, products, projects, nav)
src/lib/                validate.js (partagé navigateur/serveur), config-codec.js (configuration dans l'URL)
src/layouts, components pages d'Astro (SEO, JSON-LD, fil d'Ariane, formulaires, commandes)
src/scripts/            menu et apparition, catalogue, formulaire, pages showroom/configurateur
src/3d/                 showroom Three.js, importé dynamiquement après un clic
  core/                 moteur (caméra, tactile, clavier, joystick, qualité adaptative, libération mémoire)
  scene/                matériaux, environnement (ciel physique, jour/soirée/nuit), architecture,
                        pergola (lames, LED RGB, stores), glass (baie coulissante, vérandas), garden, furniture
  characters/           famille (silhouettes provisoires + machine à états)
  ui/                   points d'intérêt accessibles
scripts/                tests, vérificateur de contenus, génération de l'aperçu autonome et de l'image de partage
```

Décisions : site statique (HTML complet pour le SEO, JavaScript nul hors 3D) ; la 3D (≈ 790 Ko, environ 200 Ko compressés) n'est téléchargée qu'au clic sur « Lancer le showroom » ; pas de GSAP (transitions CSS suffisantes) ; validation partagée en quelques lignes plutôt qu'une bibliothèque, pour ne pas alourdir le navigateur.

## Showroom 3D et configurateur

Commandes réelles, toutes reliées à la scène : inclinaison des lames (0 à 80°), finition de la structure, LED RGB (couleur, arc-en-ciel animé, luminosité), stores gauche/droit/les deux, jour/soirée/nuit, baie coulissante (4 vantaux, 2 rails), véranda aluminium et véranda bois (ouverture, teinte, finition), vitrage clair/teinté, 8 points de vue, points d'intérêt avec fiche produit. La configuration est encodée dans l'URL (`#cfg=…`), mémorisée sur l'appareil et jointe automatiquement à la demande de devis.

Navigation : souris (glisser, clic droit ou Maj pour déplacer, molette), tactile (1 doigt tourner, 2 doigts zoomer et déplacer, double tap pour recentrer, joystick), clavier (flèches, ZQSD/WASD, + −, R, F). Rendu mis en pause hors écran et onglet masqué, qualité adaptée à la fluidité, mémoire GPU libérée à la fermeture, solution de repli si WebGL est absent.

## Limites connues

- **Réalisme** : la scène est construite par code (formes et textures générées). Elle est propre mais reste visiblement de la 3D temps réel. Le photoréalisme demande des assets sous licence (voir `assets/LICENCES.md`) : modèles GLB de la villa et du mobilier, HDRI, textures PBR. Le chargement GLB n'est pas encore branché.
- **Personnages** : silhouettes provisoires articulées (père, mère, deux enfants) avec marche, assise, conversation et jeu de balle. Des personnages réalistes exigent des modèles GLB rigués et animés (Ready Player Me, Mixamo, Sketchfab selon licence).
- **Aucun prix, délai ou garantie** n'est affiché.
- Le texte « Les visuels 3D ne représentent pas des réalisations » est affiché volontairement.

## Vérifications effectuées pendant le développement

Réalisées : build de production (23 pages) ; contrôle de chaque page (title, description, un seul h1, canonical, Open Graph, JSON-LD valide, 994 liens internes, sitemap, robots, champs et boutons nommés) ; tests de la fonction `api/devis` avec envoi simulé ; test de la scène 3D avec rendu simulé (toutes les commandes, 20 minutes simulées des personnages sans position invalide ni traversée du mobilier) ; chargement réel du showroom dans Chromium avec WebGL logiciel, sans erreur console, avec captures.

**Non réalisées** (impossibles dans l'environnement de développement) : Lighthouse, test sur téléphones réels, mesure de fluidité sur carte graphique, envoi réel d'email, `git push` et déploiement Vercel.

`scripts/test-browser.mjs` rejoue le test navigateur chez vous (Chrome + `puppeteer-core`). `npm run preview:single` génère `preview.html`, un aperçu autonome du site en un seul fichier.
