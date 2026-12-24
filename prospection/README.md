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
