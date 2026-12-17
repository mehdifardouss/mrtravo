# Licences des ressources

Le projet n'embarque actuellement **aucune ressource externe** : toutes les textures et formes du showroom sont générées par code, et les polices sont auto-hébergées via Fontsource (licence SIL OFL : Syne, Instrument Sans).

Avant d'ajouter une ressource (modèle, texture, HDRI, photo), la consigner ici : nom, auteur, URL, licence, date de téléchargement, modifications.

| Ressource | Auteur | Source | Licence | Date | Notes |
|---|---|---|---|---|---|
| (à remplir) | | | | | |

## Sources recommandées
- **Poly Haven** (https://polyhaven.com) : HDRI, textures PBR et modèles, licence CC0 (usage commercial libre).
- **Sketchfab** : vérifier la licence de chaque modèle (CC0 / CC-BY : attribution requise ; éviter « NonCommercial »).
- **Mixamo** : personnages et animations gratuits avec un compte Adobe ; vérifier les conditions d'utilisation avant redistribution des fichiers.
- **Unsplash / Pexels** : photographies libres ; ne jamais les présenter comme des réalisations de MRTRAVO.

## Ressources attendues pour atteindre le photoréalisme
- `public/hdri/` : un ciel HDRI (1k ou 2k, format .hdr) pour l'éclairage d'environnement.
- `public/models/famille/` : 4 personnages rigués (père, mère, deux enfants) au format GLB, avec animations (marche, assis, debout, gestes).
- `public/models/mobilier/` : canapés, tables, chaises, transats en GLB compressé (Draco ou Meshopt).
- Textures PBR (bois, pierre, béton, aluminium) en WebP ou KTX2, 1k pour mobile, 2k pour ordinateur.
