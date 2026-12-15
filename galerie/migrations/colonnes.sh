#!/bin/sh
# Colonnes ajoutées après la première mise en ligne. SQLite n'a pas
# « ADD COLUMN IF NOT EXISTS » : une colonne déjà là renvoie une erreur, ignorée.
# Usage : sh migrations/colonnes.sh --remote   (ou --local)
ajouter() {
  npx wrangler d1 execute webo-galerie "$1" -y --command "ALTER TABLE $2 ADD COLUMN $3" >/dev/null 2>&1 \
    && echo "Colonne ajoutée : $2.$3" || echo "Déjà présente : $2.$3"
}
ajouter "$1" galeries "profil_id TEXT"
ajouter "$1" galeries "banniere_key TEXT"
ajouter "$1" galeries "filigrane INTEGER NOT NULL DEFAULT 0"
ajouter "$1" galeries "partage INTEGER NOT NULL DEFAULT 1"
ajouter "$1" fichiers "filigrane_ok INTEGER NOT NULL DEFAULT 0"
