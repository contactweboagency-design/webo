-- Une ligne par page de liens. « contenu » : JSON validé par src/page.js.
CREATE TABLE IF NOT EXISTS pages (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  publiee INTEGER NOT NULL DEFAULT 0,
  accueil INTEGER NOT NULL DEFAULT 0,
  contenu TEXT NOT NULL,
  cree_le INTEGER NOT NULL,
  maj_le INTEGER NOT NULL
);
-- Images réduites dans le navigateur avant l'envoi (moins de 1 Mo).
CREATE TABLE IF NOT EXISTS images (
  id TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  donnees BLOB NOT NULL,
  cree_le INTEGER NOT NULL
);
-- Compteurs par jour, sans aucune donnée sur le visiteur.
-- quoi : « vue » (cle = provenance), « appareil » ou « clic » (cle = id du lien).
CREATE TABLE IF NOT EXISTS mesures (
  page_id TEXT NOT NULL,
  jour TEXT NOT NULL,
  quoi TEXT NOT NULL,
  cle TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (page_id, jour, quoi, cle)
);
-- Pages déjà créées par seed.sql, pour ne pas recréer celles que Luc supprime.
CREATE TABLE IF NOT EXISTS semis (
  id TEXT PRIMARY KEY
);
