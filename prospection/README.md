# Suivi des prospections Webo

Espace privé de Luc à l'adresse `prospection.weboagency.fr` : qui a été contacté, qui a
répondu, qui relancer, où en est chaque refonte.

**Ce dépôt est public. Aucun nom, numéro ou e-mail de prospect ne doit y entrer**, ni dans
les tests, ni dans un fichier SQL. Les listes s'importent depuis l'espace, une fois connecté.

- **Aujourd'hui** : relances et appels à faire, en retard ou à venir, puis qui contacter en premier.
- **Kanban** : par étape de contact ou par avancement de la refonte. Glisser ou choisir l'étape.
- **Tableau** : tri, filtres, étapes modifiables, import et sauvegarde.
- **Fiche** : « Que s'est-il passé ? » enregistre un e-mail, un appel ou une réponse, et propose
  l'étape et la prochaine action (relance à 6 jours, puis 12, jamais le week-end).
- **Messages** : modèles remplis avec la fiche. Rien n'est envoyé par l'espace.
- **Conversion** : de la liste au client, avec le taux de passage entre paliers.
- **Secteurs** : chaque prospect en a un (« Campings » au départ). Le filtre apparaît dès le deuxième.

## Mise à jour automatique

Tableau > Mise à jour automatique crée une clé (seule son empreinte est gardée). Elle s'envoie dans
l'en-tête `Authorization: Bearer <clé>` et n'ouvre que deux routes, sans suppression possible :

- `GET /api/auto/etat` : prospects, historique, dernières mises à jour.
- `POST /api/auto/maj` : `{ "resume": "…", "essai": true, "prospects": [{ "nom", "ville", … }] }`.
  `essai` montre le résultat sans rien écrire. Le couple nom et ville identifie la fiche.

Les champs corrigés à la main, les étapes de contact, les relances et les fiches supprimées ne
sont jamais modifiés ni recréés.

| Brique | Rôle |
| --- | --- |
| `public/regles.js` | Étapes, relances, paliers, validation, CSV (testé par `npm test`) |
| `src/worker.js` | API et connexion |
| `public/app.js` | Interface |
| D1 (`webo-prospection`) | Prospects, historique, modèles de messages |

## Mise en ligne

Un push sur `main` qui touche `prospection/**` lance `.github/workflows/prospection.yml` :
base, Worker, secret de session et domaine. Secret GitHub requis : `CLOUDFLARE_API_TOKEN`.

La connexion utilise l'identifiant et le mot de passe de la galerie ou des pages de liens,
vérifiés par les Workers `webo-galerie` et `webo-liens`. Pour un mot de passe à part, ajouter le secret `ADMIN_PASSWORD` sur
`webo-prospection` dans Cloudflare. Dix erreurs bloquent les essais un quart d'heure.

## Développement local

```sh
cd prospection
npm install
cp .dev.vars.example .dev.vars
npm run db:init:local
npm run dev          # http://localhost:8787
```
