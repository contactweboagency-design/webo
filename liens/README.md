# Gestionnaire de liens Webo

Remplace Linktree : une page de liens par marque, à l'adresse `liens.weboagency.fr`
(page de Webo) et `liens.weboagency.fr/<client>` (pages des clients).

- **Admin** : `/admin`, un seul compte (Luc). Aperçu en direct dans l'éditeur.
- **Liens** : image ou icône, texte secondaire, mise en avant, titres de section,
  ordre par glisser-déposer ou flèches, dates d'affichage et de masquage (heure de Paris).
- **Formats de lien** : bouton, tuile photo (deux par ligne), petit bouton (langues, etc.).
- **Présentation des liens** : en boutons, ou en bandeaux photo et liste sur toute la largeur, sans boutons (page du Camping d’Audinac).
- **Apparence** : photo, bannière, réseaux, huit thèmes ou couleurs libres, trois styles
  de titres, trois formes de boutons, haut de page simple ou grande photo plein écran. Le texte passe seul en noir ou en blanc.
- **Nouvelle page client** : vide, ou copie d'une page existante. Elle reste en brouillon
  jusqu'à la case « En ligne ».
- **Statistiques** : visites, clics par lien, provenance, appareils. Des compteurs par
  jour, sans cookie ni donnée sur le visiteur. Les visites de l'admin ne comptent pas.

| Brique | Rôle |
| --- | --- |
| Worker (`src/worker.js`) | Pages, API, connexion, mesure |
| `src/page.js` | Validation du contenu, contraste, rendu HTML (testé par `npm test`) |
| D1 (`webo-liens`) | Pages, images réduites par le navigateur, compteurs |

## Mise en ligne

Un push sur `main` qui touche `liens/**` lance `.github/workflows/liens.yml` : base,
Worker, secret de session et domaine. `seed.sql` crée la page de Webo si la base est
vide, et une seule fois la page `/audinac` (Camping Parc d'Audinac les Bains, sans mention de Webo).
Une seule étape à la main, dans Cloudflare : Workers > webo-liens > Paramètres >
Variables et secrets, ajouter le secret `ADMIN_PASSWORD`. Sans lui, la connexion est refusée.

## Développement local

```sh
cd liens
npm install
cp .dev.vars.example .dev.vars
npm run db:init:local
npx wrangler d1 execute webo-liens --local --file=seed.sql
npm run dev          # http://localhost:8787/admin
```

## Adresse au nom du client

Exemple : `liens.camping-audinaclesbains.com` montre la page `audinac`, sans aucune trace de Webo.

1. Dans `wrangler.toml`, ajouter le domaine et la page à `DOMAINES`. Le déploiement crée la route du Worker.
2. Cloudflare, zone weboagency.fr, SSL/TLS, Custom Hostnames : activer (une seule fois), mettre `liens.weboagency.fr` en « Fallback Origin » (une seule fois), puis « Add Custom Hostname » avec le domaine du client et la validation HTTP.
3. Chez l'hébergeur du domaine du client : un CNAME `liens` vers `liens.weboagency.fr`. Le certificat se crée ensuite tout seul.
