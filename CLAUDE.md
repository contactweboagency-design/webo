# Webo, par Luc Allain — contexte du dépôt

Site de **weboagency.fr** (Astro, statique). Luc Allain est freelance solo, basé à Strasbourg, clients partout en France. Réponds à Luc en français.

## Marque et offre

- Marque « Webo, par Luc Allain ». Cible : TPE et indépendants, campings/tourisme, santé/bien-être. Immatriculé RCS Toulouse (confirmé).
- Pôles : Site web, SEO, Gestion de communication (réseaux + mailing), Contenus (photo/vidéo/drone), Création d'application. Pas de print.
- CTA unique « Réserver un appel » → page de réservation Google Agenda (`reservation` dans `src/content/reglages/site.json`).
- Site : le client reste propriétaire et peut partir avec (frais de transfert seulement). Forfait 95 €/mois (hébergement, domaine, maintenance ; grosses modifs sur devis). Paliers : Essentiel dès 790 €, Vitrine dès 1 490 €, Sur mesure dès 2 490 €. Réseaux : Présence 390 €, Régulier 690 €, Complet 1 290 €/mois. Tous les prix sont HT. SEO, emailing, app : pas encore de prix.
- Les projets fictifs (école, maquettes) vont dans **Labo**, jamais dans Projets.

## Direction artistique (ne pas déroger)

- Papier `#F4EFE6`, encre `#141210`, vermillon `#FF4B23`, bleu électrique `#2B2BD9`, vert citron `#C8F04B`, dégradé du W `#FFB03A → #FF4B23`. Variables en haut de `src/styles/global.css`.
- Titres Bricolage Grotesque 800 condensé, texte Instrument Sans.
- Texte sur vermillon ou sur le dégradé : toujours en encre. Orange et bleu ne se superposent jamais.

## Stack et structure

- Astro, `trailingSlash: 'never'` (URLs sans slash final, comme l'ancien Webflow), `build.format: 'file'`.
- `src/pages/` routes ; `src/components/` sections ; `src/layouts/Base.astro` ; `src/data/*.ts` charge les contenus ; `src/assets/` images (Astro génère les WebP).
- `scripts/plugin-images-journal.mjs` : images/légendes des articles ; `scripts/liens-relatifs.py` : liens relatifs pour l'aperçu sous `/webo/`.
- Commandes : `npm install`, `npm run dev` (4321), `npm run build`.

## Contenus éditables (Pages CMS)

Luc édite via Pages CMS (app.pagescms.org, connexion GitHub), pas dans le code. Les contenus vivent dans `src/content/` :

- `projets/*.json`, `labo/*.json`, `offres/*.json` (champ `ordre` = tri), `reglages/site.json` et `avis.json`, `pages/*.json` (accueil, a-propos, contact, projets, labo, journal, mentions-legales, pied-de-page), `journal/*.md` (schéma dans `src/content.config.ts`).
- **`.pages.yml` doit être mis à jour dès qu'on ajoute un champ** (sinon Luc ne le voit pas dans l'éditeur). Il est écrit à la main/généré, `settings.content.merge: true`.
- Textes : `md()` (`src/data/contenu.ts`) gère `**gras**`, `==surligné==` (`<mark>`), `[lien](/url)`, retour ligne ; ligne vide = paragraphe (`paragraphes()`). Rendu via `set:html` : cibler `:global(mark)`/`:global(strong)` dans les styles scoped.
- Images : chemins `src/assets/...` résolus par `image()` ; extensions en majuscules (`.JPG`) acceptées, mais un chemin cassé casse le build.
- Pages sans éditeur : les textes fixes non listés dans `src/content/pages/` restent dans le code.

## Déploiement

- GitHub Pages, workflow `.github/workflows/pages.yml` : build à chaque push sur `main` (~2 min). Domaine `www.weboagency.fr` (DNS chez IONOS, HTTPS forcé). Ne jamais toucher aux enregistrements MX/SPF/DKIM/Brevo d'IONOS.
- Pas de 301 possibles : les anciennes URLs Webflow sont des pages de redirection statiques via `redirects` dans `astro.config.mjs` ; les jokers `/work/*` et `/blog-categories/*` sont gérés dans `src/pages/404.astro`. `public/_redirects` est un résidu Netlify, ignoré en prod.
- Formulaire de contact : Formspree (repli `mailto`). Mentions légales à jour avec GitHub et Formspree.
- Travail par branche + PR vers `main` ; ne pas pousser sur `main` sans validation de Luc. Pas de crédit Netlify (retrait en cours, PR #6) ; aperçus de PR prévus via Cloudflare Pages.

## Conventions

- Contenu dans les JSON, pas dans le code. Garder les URLs existantes (SEO) et ajouter une redirection si on en change une.
- Chiffres du camping Audinac : issus du CRM du client (GA4 mal branché) ; camping 4 étoiles.
- Photos : réductions ~2000 px des originaux (disques de Luc), jamais d'originaux lourds dans le dépôt.

## Points ouverts

- Prix SEO, emailing et application.
- Formulaire Formspree (id créé) à surveiller ; portrait, captures et visuels clients encore à fournir par Luc.
- Bug signalé sur le site de Katia (mot du titre qui déborde sur mobile).
