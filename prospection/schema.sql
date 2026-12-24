-- Aucune donnée de prospect dans le dépôt, qui est public : tout s'importe depuis l'espace.
CREATE TABLE IF NOT EXISTS prospects (
  id TEXT PRIMARY KEY,
  secteur TEXT NOT NULL DEFAULT 'Campings',
  nom TEXT NOT NULL,
  ville TEXT NOT NULL DEFAULT '',
  departement TEXT NOT NULL DEFAULT '',
  code_postal TEXT NOT NULL DEFAULT '',
  km REAL,
  type TEXT NOT NULL DEFAULT '',
  etoiles REAL,
  emplacements REAL,
  note_google REAL,
  avis_google REAL,
  contact TEXT NOT NULL DEFAULT '',
  telephone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  site TEXT NOT NULL DEFAULT '',
  priorite TEXT NOT NULL DEFAULT 'B',
  constat TEXT NOT NULL DEFAULT '',
  accroche TEXT NOT NULL DEFAULT '',
  offre TEXT NOT NULL DEFAULT '',
  offre_suite TEXT NOT NULL DEFAULT '',
  prix REAL,
  mensuel REAL,
  etape TEXT NOT NULL DEFAULT 'a_contacter',
  refonte TEXT NOT NULL DEFAULT 'aucune',
  prochaine_action TEXT NOT NULL DEFAULT '',
  prochaine_date TEXT NOT NULL DEFAULT '',
  liens TEXT NOT NULL DEFAULT '[]',
  notes TEXT NOT NULL DEFAULT '',
  cree_le INTEGER NOT NULL,
  maj_le INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS actions (
  id TEXT PRIMARY KEY,
  prospect_id TEXT NOT NULL,
  type TEXT NOT NULL,
  resultat TEXT NOT NULL DEFAULT '',
  jour TEXT NOT NULL,
  texte TEXT NOT NULL DEFAULT '',
  cree_le INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS actions_prospect ON actions (prospect_id);
CREATE TABLE IF NOT EXISTS modeles (
  id TEXT PRIMARY KEY,
  nom TEXT NOT NULL,
  usage TEXT NOT NULL DEFAULT '',
  objet TEXT NOT NULL DEFAULT '',
  texte TEXT NOT NULL DEFAULT '',
  ordre INTEGER NOT NULL DEFAULT 0
);
-- Connexions ratées, pour freiner les essais de mots de passe.
CREATE TABLE IF NOT EXISTS essais (
  ip TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  depuis INTEGER NOT NULL
);
