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
-- Mise à jour automatique : clé (empreinte seulement), journal, et ce que Luc a corrigé lui-même.
CREATE TABLE IF NOT EXISTS cles (
  empreinte TEXT PRIMARY KEY,
  cree_le INTEGER NOT NULL,
  vue_le INTEGER
);
CREATE TABLE IF NOT EXISTS journal (
  id TEXT PRIMARY KEY,
  resume TEXT NOT NULL,
  ajoutes INTEGER NOT NULL,
  modifies INTEGER NOT NULL,
  cree_le INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS manuels (
  prospect_id TEXT NOT NULL,
  champ TEXT NOT NULL,
  PRIMARY KEY (prospect_id, champ)
);
CREATE TABLE IF NOT EXISTS supprimes (cle TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS reprises (nom TEXT PRIMARY KEY);
-- Une seule fois : les fiches déjà modifiées avant le suivi des corrections sont protégées en entier.
INSERT OR IGNORE INTO manuels (prospect_id, champ)
  SELECT p.id, c.value FROM prospects p, json_each('["secteur","nom","ville","departement","code_postal","km","type","etoiles","emplacements","note_google","avis_google","contact","telephone","email","site","priorite","constat","accroche","offre","offre_suite","prix","mensuel","refonte","notes"]') c
  WHERE p.maj_le > p.cree_le AND NOT EXISTS (SELECT 1 FROM reprises WHERE nom = 'manuels');
INSERT OR IGNORE INTO reprises (nom) VALUES ('manuels');
-- Premier message de chaque prospect : préparé, relu et validé par Luc, puis envoyé.
CREATE TABLE IF NOT EXISTS envois (
  prospect_id TEXT PRIMARY KEY,
  site TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  objet TEXT NOT NULL DEFAULT '',
  texte TEXT NOT NULL DEFAULT '',
  formulaire TEXT NOT NULL DEFAULT '',
  formulaire_url TEXT NOT NULL DEFAULT '',
  remarque TEXT NOT NULL DEFAULT '',
  statut TEXT NOT NULL DEFAULT 'a_relire',
  manuel INTEGER NOT NULL DEFAULT 0,
  maj_le INTEGER NOT NULL
);
