-- Une ligne par signature. « contenu » : JSON validé par public/signature.js.
CREATE TABLE IF NOT EXISTS signatures (
  id TEXT PRIMARY KEY,
  contenu TEXT NOT NULL,
  cree_le INTEGER NOT NULL,
  maj_le INTEGER NOT NULL
);
-- Images déjà envoyées dans des mails : ne jamais les supprimer, sinon les anciens mails perdent leur photo.
-- L'identifiant est l'empreinte du fichier : la même image n'est rangée qu'une fois.
CREATE TABLE IF NOT EXISTS images (
  id TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  donnees BLOB NOT NULL,
  cree_le INTEGER NOT NULL
);
-- Signatures déjà créées par seed.sql, pour ne pas recréer celles que Luc supprime.
CREATE TABLE IF NOT EXISTS semis (
  id TEXT PRIMARY KEY
);
