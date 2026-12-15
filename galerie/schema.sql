CREATE TABLE IF NOT EXISTS galeries (
  id TEXT PRIMARY KEY,
  titre TEXT NOT NULL,
  client TEXT NOT NULL DEFAULT '',
  logo_key TEXT,
  couverture_id TEXT,
  mot_de_passe TEXT,
  notifier INTEGER NOT NULL DEFAULT 1,
  archivee INTEGER NOT NULL DEFAULT 0,
  expire_le INTEGER,
  rappel_envoye INTEGER NOT NULL DEFAULT 0,
  cree_le INTEGER NOT NULL,
  derniere_notif INTEGER NOT NULL DEFAULT 0,
  vues INTEGER NOT NULL DEFAULT 0,
  telechargements INTEGER NOT NULL DEFAULT 0,
  profil_id TEXT,
  banniere_key TEXT,
  filigrane INTEGER NOT NULL DEFAULT 0,
  partage INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS fichiers (
  id TEXT PRIMARY KEY,
  galerie_id TEXT NOT NULL,
  nom TEXT NOT NULL,
  type TEXT NOT NULL,
  mime TEXT NOT NULL,
  taille INTEGER NOT NULL,
  crc INTEGER NOT NULL,
  taille_web INTEGER NOT NULL DEFAULT 0,
  crc_web INTEGER NOT NULL DEFAULT 0,
  largeur INTEGER NOT NULL DEFAULT 0,
  hauteur INTEGER NOT NULL DEFAULT 0,
  pret INTEGER NOT NULL DEFAULT 0,
  filigrane_ok INTEGER NOT NULL DEFAULT 0,
  cree_le INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS fichiers_galerie ON fichiers(galerie_id, nom);
CREATE TABLE IF NOT EXISTS selections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  galerie_id TEXT NOT NULL,
  nom TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  fichiers TEXT NOT NULL,
  cree_le INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS activite (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  galerie_id TEXT NOT NULL,
  quoi TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  cree_le INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS activite_galerie ON activite(galerie_id, cree_le);
CREATE TABLE IF NOT EXISTS profils (
  id TEXT PRIMARY KEY,
  nom TEXT NOT NULL,
  contact TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  telephone TEXT NOT NULL DEFAULT '',
  site TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  logo_key TEXT,
  banniere_key TEXT,
  cree_le INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS commentaires (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  galerie_id TEXT NOT NULL,
  fichier_id TEXT NOT NULL,
  nom TEXT NOT NULL DEFAULT '',
  texte TEXT NOT NULL,
  traite INTEGER NOT NULL DEFAULT 0,
  cree_le INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS commentaires_galerie ON commentaires(galerie_id, cree_le);
