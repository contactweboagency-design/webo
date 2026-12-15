# Galeries clients Webo

Espace de galeries privées pour envoyer photos et vidéos aux clients, à l'adresse
`galerie.weboagency.fr`. Remplace PeakTime.

- **Admin** : `/admin` (identifiant + mot de passe). Création de galerie, envoi
  des fichiers par glisser-déposer (sans limite de taille), logo du client, mot de
  passe facultatif, prolongation, archivage, suppression, sélections reçues, activité.
- **Galerie client** : `/g/<id>`. Grille, visionneuse (photos et vidéos), favoris
  envoyés au photographe, sélection multiple, ZIP de tout ou d'une sélection, en
  pleine qualité ou en format web.
- **Automatique** : version web (2 048 px) et vignette créées dans le navigateur à
  l'envoi ; expiration à 90 jours, rappel par email 7 jours avant, suppression
  7 jours après l'expiration (sauf galeries archivées) ; email à chaque ouverture
  (au plus une fois toutes les 6 h par galerie) et à chaque sélection reçue.

## Fonctionnement

| Brique | Rôle | Coût à ce volume |
| --- | --- | --- |
| Cloudflare Worker (`src/worker.js`) | Pages, API, accès, ZIP en flux | Gratuit (100 000 requêtes/jour) |
| Cloudflare R2 (`webo-galerie`) | Fichiers | 10 Go gratuits, puis 0,015 $/Go/mois, téléchargements gratuits |
| Cloudflare D1 (`webo-galerie`) | Galeries, fichiers, sélections, activité | Gratuit |
| Brevo | Emails à Luc | Gratuit (300/jour) |

Le ZIP est fabriqué à la volée sans compression : les CRC32 sont calculés par le
navigateur à l'envoi, donc le Worker ne fait qu'enchaîner les octets (ZIP64
au-delà de 4 Go).

## Installation (une fois)

```sh
cd galerie
npm install
npx wrangler login                        # ouvre Cloudflare dans le navigateur
npx wrangler r2 bucket create webo-galerie
npx wrangler d1 create webo-galerie       # copier l'id affiché dans wrangler.toml
npm run db:init
npx wrangler secret put ADMIN_USER        # ex. luc
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put SESSION_SECRET    # une longue chaîne aléatoire
npx wrangler secret put EMAIL_ADMIN       # adresse qui reçoit les alertes
npx wrangler secret put BREVO_API_KEY     # facultatif : sans clé, pas d'email
npm run deploy
```

Adresse `galerie.weboagency.fr` : Cloudflare exige que le domaine `weboagency.fr`
soit géré par Cloudflare (changement des serveurs DNS chez IONOS, en recopiant
les enregistrements existants : GitHub Pages, MX et SPF IONOS, Brevo). Ensuite,
dans Cloudflare : Workers > webo-galerie > Domaines > ajouter `galerie.weboagency.fr`.
En attendant, la galerie marche sur l'adresse `webo-galerie.<compte>.workers.dev`
(mettre cette adresse dans `SITE_URL` de `wrangler.toml`).

L'expéditeur des emails (`EMAIL_EXPEDITEUR`, par défaut `EMAIL_ADMIN`) doit être
validé dans Brevo.

## Développement local

```sh
cd galerie
cp .dev.vars.example .dev.vars
npm run db:init:local
npm run dev          # http://localhost:8787/admin
```

## Fonctions ajoutées (déc. 2026)

- **Profils d'entreprise** (onglet Profils) : nom, contact, email, téléphone, site, notes, logo et bannière. Une galerie liée à un profil reprend son nom, son logo et sa bannière ; renommer le profil renomme ses galeries. « Enregistrer comme profil » crée un profil depuis une galerie existante.
- **Bannière** par galerie : image envoyée, sinon photo « Couverture », sinon bannière du profil, sinon première photo.
- **Commentaires** : le client commente une photo depuis la visionneuse ; Luc reçoit un email et les traite dans l'admin.
- **Filigrane jusqu'au paiement** (option par galerie) : aperçus marqués « WEBO · APERÇU » fabriqués dans le navigateur de l'admin (variantes `m` et `n` dans R2), téléchargements et vidéos bloqués côté serveur. Décocher une fois la prestation réglée.
- **Statistiques** : ouvertures, visiteurs uniques (identifiant anonyme par appareil), appareils, ZIP, fichiers les plus téléchargés.
- **Partage** : page publique `/s/<galerie>/<photo>` avec la mention « Photo : Luc Allain · Webo », boutons Facebook, LinkedIn, copie du lien et partage natif sur mobile. Désactivable par galerie.

Les colonnes ajoutées aux tables existantes sont créées par `migrations/colonnes.sh` (lancé par le workflow).
