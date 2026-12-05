# Webo, par Luc Allain

Site de [weboagency.fr](https://www.weboagency.fr), en [Astro](https://astro.build).

## Lancer le site

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # site statique dans dist/
```

## Où modifier quoi

| Quoi | Où |
| --- | --- |
| Couleurs, typo, boutons | `src/styles/global.css` (variables en haut du fichier) |
| Projets à la une | `src/data/projets.ts` et photos dans `src/assets/projets/` |
| Offres, Labo, lien de réservation | `src/data/site.ts` |
| Journal : couverture et images | Pages CMS > Journal (champ « Image de couverture » ; images dans l'article via l'éditeur ; légende = ligne en italique sous l'image) |
| Sections de l'accueil | `src/components/` |
| Logo (masques PNG) | `public/logo/`, à remplacer par des SVG exportés de Figma |

## Charte

- Papier `#F4EFE6`, encre `#141210`, vermillon `#FF4B23`, dégradé du W `#FFB03A → #FF4B23`, bleu électrique `#2B2BD9`, vert citron `#C8F04B`.
- Titres : Bricolage Grotesque 800, largeur 75 %. Texte : Instrument Sans.
- Texte sur vermillon ou sur le dégradé : toujours en encre. Orange et bleu jamais l'un sur l'autre.

Les photos sont des réductions (2000 px) des fichiers originaux ; Astro génère les versions WebP au build.

## Aperçus des pull requests (Cloudflare Pages)

Production : GitHub Pages (workflow `.github/workflows/pages.yml`). Les aperçus de PR passent par Cloudflare Pages (gratuit, sans crédit à surveiller) :

- Projet Cloudflare Pages relié à ce dépôt, branche de production `main`
- Commande de build : `npm run build` · dossier de sortie : `dist` · Node 22 (lu depuis `.nvmrc`)
- Chaque PR ou branche reçoit une URL `https://<branche>.<projet>.pages.dev`, affichée dans la PR.
- Le formulaire de contact passe par Formspree, rien à configurer côté hébergeur.
