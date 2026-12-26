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
| Journal : programmer un article | Lui donner une date future : il paraît tout seul ce matin-là (reconstruction quotidienne du site). `npm run dev` montre aussi les articles à venir |
| Sections de l'accueil | `src/components/` |
| Logo (masques PNG) | `public/logo/`, à remplacer par des SVG exportés de Figma |

## Charte

- Papier `#F4EFE6`, encre `#141210`, vermillon `#FF4B23`, dégradé du W `#FFB03A → #FF4B23`, bleu électrique `#2B2BD9`, vert citron `#C8F04B`.
- Titres : Bricolage Grotesque 800, largeur 75 %. Texte : Instrument Sans.
- Texte sur vermillon ou sur le dégradé : toujours en encre. Orange et bleu jamais l'un sur l'autre.

Les photos sont des réductions (2000 px) des fichiers originaux ; Astro génère les versions WebP au build.
