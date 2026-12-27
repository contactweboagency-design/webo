# Générateur de signatures mail Webo

Signatures en HTML pour Webo et ses clients, à l'adresse `signatures.weboagency.fr`.

- **Admin** : `/admin`, un seul compte (Luc). Une signature par type de client, en partant d'une copie ou de zéro.
- **Huit modèles** : portrait et logo, affiche, panorama, portrait centré, carte de visite, gros bouton, logo et filet, texte seul. On change de modèle sans ressaisir le contenu.
- **Images** : photo (zoom, cadrage, forme, contour), logo (seul ou en médaillon, avec ou sans fond), grande photo, bannière en image ou en texte.
- **Aperçu** : mode sombre, téléphone, images bloquées, et compte des caractères (Gmail en accepte 10 000).
- **Installation** : bouton « Copier la signature », ou page `/s/<id>` à envoyer au client, avec les étapes pour Gmail, Outlook, Apple Mail, iPhone et Thunderbird.
- **Fichier** : exporter une signature avec ses images, puis l'importer, pour la sauvegarder ou la transmettre sans passer par ce dépôt public.

| Brique | Rôle |
| --- | --- |
| Worker (`src/worker.js`) | API, connexion, images, page d'installation |
| `public/signature.js` | Validation et rendu HTML, partagé avec l'éditeur (testé par `npm test`) |
| `public/composer.js` | Dessine photo, logo, icônes et bannière dans le navigateur |
| D1 (`webo-signatures`) | Signatures et images |

## À savoir avant de modifier

- Outlook classique affiche les mails avec le moteur de Word : tableaux, styles en ligne et dimensions en pixels seulement. Les arrondis sont dessinés dans les images, jamais en CSS. Les tests le vérifient.
- Les mails envoyés appellent les images sur `signatures.weboagency.fr/i/…`. Ne jamais supprimer une image ni changer cette adresse. Une photo modifiée donne une nouvelle adresse : la signature est à recoller dans la messagerie.

## Mise en ligne

Un push sur `main` qui touche `signatures/**` lance `.github/workflows/signatures.yml` : base,
Worker, secret de session et domaine. `seed.sql` crée une seule fois les huit signatures de Luc (images dans `public/i/`).
Une seule étape à la main, dans Cloudflare : Workers > webo-signatures > Paramètres >
Variables et secrets, ajouter le secret `ADMIN_PASSWORD`. Sans lui, la connexion est refusée.

## Développement local

```sh
cd signatures
npm install
cp .dev.vars.example .dev.vars
npm run db:init:local
npx wrangler d1 execute webo-signatures --local --file=seed.sql
npm run dev          # http://localhost:8787/admin
```
