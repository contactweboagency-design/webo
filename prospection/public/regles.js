// Règles du suivi, partagées par le navigateur, le Worker et les tests.

export const ETAPES = [
  ['a_contacter', 'À contacter'], ['contacte', 'Contacté'], ['relance', 'Relancé'], ['repondu', 'A répondu'],
  ['rdv', 'Rendez-vous'], ['devis', 'Devis envoyé'], ['gagne', 'Gagné'], ['perdu', 'Sans suite'], ['stop', 'Ne plus contacter'],
];
export const REFONTES = [
  ['aucune', 'Pas lancée'], ['maquette', 'Maquette en cours'], ['prete', 'Maquette prête'],
  ['presentee', 'Maquette présentée'], ['creation', 'Site en création'], ['ligne', 'Site en ligne'],
];
export const TYPES = {
  email: 'E-mail envoyé', relance: 'Relance envoyée', appel: 'Appel', reponse: 'Réponse reçue',
  rdv: 'Rendez-vous', devis: 'Devis envoyé', note: 'Note',
};
export const RESULTATS = {
  appel: [['absent', 'Pas de réponse'], ['message', 'Message laissé'], ['rappeler', 'À rappeler'], ['interesse', 'Intéressé'], ['refus', 'Pas intéressé'], ['stop', 'Ne plus contacter']],
  reponse: [['interesse', 'Intéressé'], ['question', 'Demande des précisions'], ['plus_tard', 'Plus tard'], ['refus', 'Pas intéressé'], ['stop', 'Ne plus contacter']],
};
export const nomDe = (liste, id) => liste.find(([k]) => k === id)?.[1] || '';

const rang = (etape) => ETAPES.findIndex(([k]) => k === etape);
const FERMEES = ['gagne', 'perdu', 'stop'];
export const estActif = (p) => !FERMEES.includes(p.etape) && p.etape !== 'a_contacter';

// ---------- Dates (AAAA-MM-JJ, heure de Paris) ----------
export const jourParis = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
export const jourValide = (j) => /^\d{4}-\d\d-\d\d$/.test(j) && !Number.isNaN(Date.parse(`${j}T12:00:00Z`)) && new Date(`${j}T12:00:00Z`).toISOString().slice(0, 10) === j;
/** Ajoute des jours ; un samedi ou un dimanche passe au lundi. */
export function plusJours(jour, n) {
  const d = new Date(`${jour}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  while ([0, 6].includes(d.getUTCDay())) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Ce que devient un prospect après une action : étape, prochaine action et date.
 * Une simple proposition, que Luc peut corriger avant d'enregistrer.
 */
export function suite(p, actions, { type, resultat = '', jour }) {
  const garde = { etape: p.etape, prochaine_action: p.prochaine_action, prochaine_date: p.prochaine_date };
  const vers = (etape, action = '', jours = 0) => ({
    // On n'annule jamais un progrès : un appel après un devis reste au stade du devis.
    etape: FERMEES.includes(etape) || p.etape === 'perdu' || rang(etape) > rang(p.etape) ? etape : p.etape,
    prochaine_action: action, prochaine_date: action && jours !== null ? plusJours(jour, jours) : '',
  });
  if (p.etape === 'gagne' || p.etape === 'stop' || type === 'note') return garde;
  if (resultat === 'stop') return vers('stop');
  if (resultat === 'refus') return vers('perdu');
  if (type === 'email') return vers('contacte', 'Première relance', 6);
  if (type === 'relance') {
    const deja = actions.filter((a) => a.type === 'relance').length;
    return deja ? vers('relance') : vers('relance', 'Dernière relance', 12);
  }
  if (type === 'appel') {
    if (resultat === 'interesse') return vers('repondu', 'Envoyer l\'audit gratuit', 2);
    if (resultat === 'rappeler') return vers('repondu', 'Rappeler', 7);
    return vers('contacte', 'Rappeler', resultat === 'message' ? 3 : 2);
  }
  if (type === 'reponse') {
    if (resultat === 'plus_tard') return vers('repondu', 'Reprendre contact', 30);
    return vers('repondu', resultat === 'question' ? 'Répondre à ses questions' : 'Proposer un rendez-vous', 1);
  }
  if (type === 'rdv') return { ...vers('rdv', 'Rendez-vous'), prochaine_date: jour };
  if (type === 'devis') return vers('devis', 'Relancer le devis', 7);
  return garde;
}

/** Paliers franchis, même si le prospect a ensuite été classé sans suite. */
export function paliers(p, actions) {
  const a = (...types) => actions.some((x) => types.includes(x.type));
  const r = ['perdu', 'stop'].includes(p.etape) ? 0 : rang(p.etape);
  const gagne = p.etape === 'gagne';
  const devis = gagne || r >= rang('devis') || a('devis');
  const rdv = devis || r >= rang('rdv') || a('rdv');
  const repondu = rdv || r >= rang('repondu') || a('reponse')
    || actions.some((x) => x.type === 'appel' && ['rappeler', 'interesse', 'refus', 'stop'].includes(x.resultat));
  const contacte = repondu || r >= rang('contacte') || a('email', 'relance', 'appel');
  return { contacte, repondu, rdv, devis, gagne };
}

/** « de » suivi d'un nom : d'Aqua Camping, du Camping des Pins, de Bella Vista. */
export const deNom = (nom) => (/^[aeiouyàâéèêëîïôöûü]/i.test(nom) ? `d'${nom}` : /^camping\b/i.test(nom) ? `du ${nom}` : /^les? /i.test(nom) ? nom.replace(/^les /i, 'des ').replace(/^le /i, 'du ') : `de ${nom}`);
export const remplir = (texte, p) => String(texte || '')
  .replace(/\bde \[(Camping|Nom)\]/g, () => deNom(p.nom))
  .replace(/\[(Camping|Nom|Ville|Accroche personnalisée)\]/g, (tout, k) => ({ Ville: p.ville, 'Accroche personnalisée': p.accroche }[k] ?? p.nom) || tout);

// ---------- Validation ----------
const TEXTES = { secteur: 60, nom: 120, ville: 120, departement: 60, code_postal: 12, type: 60, contact: 120, telephone: 40, email: 160, constat: 2000, accroche: 2000, offre: 400, offre_suite: 400, prochaine_action: 160, notes: 8000 };
const NOMBRES = ['km', 'etoiles', 'emplacements', 'note_google', 'avis_google', 'prix', 'mensuel'];
export function adresseWeb(v) {
  const t = String(v || '').trim();
  if (!t) return '';
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`);
    return ['http:', 'https:'].includes(u.protocol) && u.hostname.includes('.') ? u.href.slice(0, 600) : '';
  } catch { return ''; }
}
/** Garde seulement les champs connus et présents, dans le bon format. */
export function nettoyer(c) {
  const out = {};
  for (const [k, max] of Object.entries(TEXTES)) if (c[k] !== undefined) out[k] = String(c[k] ?? '').trim().slice(0, max);
  for (const k of NOMBRES) {
    if (c[k] === undefined) continue;
    const n = typeof c[k] === 'number' ? c[k] : Number.parseFloat(String(c[k] ?? '').replace(/\s/g, '').replace(',', '.'));
    out[k] = Number.isFinite(n) && n >= 0 ? n : null;
  }
  if (c.site !== undefined) out.site = adresseWeb(c.site);
  if (c.priorite !== undefined) out.priorite = String(c.priorite).trim().toUpperCase() === 'A' ? 'A' : 'B';
  if (ETAPES.some(([k]) => k === c.etape)) out.etape = c.etape;
  if (REFONTES.some(([k]) => k === c.refonte)) out.refonte = c.refonte;
  if (c.prochaine_date !== undefined) out.prochaine_date = jourValide(String(c.prochaine_date)) ? c.prochaine_date : '';
  if (Array.isArray(c.liens)) {
    out.liens = c.liens.slice(0, 20).map((l) => ({ nom: String(l?.nom || 'Lien').trim().slice(0, 80), url: adresseWeb(l?.url) })).filter((l) => l.url);
  }
  return out;
}
/** Le premier message d'un prospect, dans le bon format ; null s'il est vide. */
export function lireEnvoi(c) {
  if (!c || typeof c !== 'object') return null;
  const t = (k, max) => String(c[k] ?? '').replace(/\r\n?/g, '\n').trim().slice(0, max);
  const e = {
    site: adresseWeb(c.site), email: t('email', 160), objet: t('objet', 200).replace(/\s+/g, ' '), texte: t('texte', 8000),
    formulaire: t('formulaire', 4000), formulaire_url: adresseWeb(c.formulaire_url), remarque: t('remarque', 600),
  };
  return e.texte || e.formulaire ? e : null;
}
/** Ce qui empêche d'envoyer ce mail, ou une chaîne vide. */
export const manqueEnvoi = (e) => (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(e.email) ? 'Indique l\'adresse e-mail du destinataire.' : !e.objet ? 'Écris l\'objet du mail.' : !e.texte ? 'Écris le texte du mail.' : '');
const simple = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export const cleDoublon = (p) => `${simple(p.nom)}|${simple(p.ville)}`;
export const contient = (p, recherche) => simple([p.nom, p.ville, p.departement, p.contact, p.email, p.type].join(' ')).includes(simple(recherche));

// ---------- Mise à jour automatique ----------
// L'étape de contact, les relances et l'historique restent à Luc.
const RESERVES = ['etape', 'prochaine_action', 'prochaine_date'];
/**
 * Ce qu'une mise à jour automatique peut changer sur une fiche existante.
 * Une valeur saisie par Luc n'est jamais remplacée, une valeur vide n'efface rien.
 */
export function fusionner(ancien, recu, manuels = []) {
  const plus = {}, proteges = [];
  for (const [k, v] of Object.entries(recu)) {
    if (RESERVES.includes(k) || k === 'nom' || k === 'ville' || v === '' || v === null) continue;
    if (k === 'liens') {
      const neufs = v.filter((l) => !ancien.liens.some((x) => x.url === l.url) && !manuels.includes(`lien ${l.url}`));
      if (neufs.length) plus.liens = [...ancien.liens, ...neufs].slice(0, 20);
    } else if (v !== ancien[k]) {
      const vide = ancien[k] === '' || ancien[k] === null || ancien[k] === undefined;
      if (manuels.includes(k) && !vide) proteges.push(k); else plus[k] = v;
    }
  }
  return { plus, proteges };
}

// ---------- CSV ----------
export function lireCsv(texte) {
  const t = texte.replace(/^\uFEFF/, '');
  const tete = t.split('\n', 1)[0];
  const sep = [';', '\t', ','].sort((a, b) => tete.split(b).length - tete.split(a).length)[0];
  const lignes = []; let l = [], c = '', dans = false;
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (dans) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else dans = false; } else c += x; }
    else if (x === '"' && !c) dans = true;
    else if (x === sep) { l.push(c); c = ''; }
    else if (x === '\n') { l.push(c.replace(/\r$/, '')); lignes.push(l); l = []; c = ''; }
    else c += x;
  }
  if (c || l.length) { l.push(c.replace(/\r$/, '')); lignes.push(l); }
  return lignes.filter((x) => x.some((v) => v.trim()));
}
const COLONNES = {
  nom: ['nom', 'camping', 'entreprise', 'client'], ville: ['ville', 'commune'], secteur: ['secteur'], departement: ['departement'], code_postal: ['code postal', 'cp'],
  km: ['km', 'distance'], type: ['type'], etoiles: ['etoiles'], emplacements: ['emplacements'], note_google: ['note google'], avis_google: ['avis google'],
  contact: ['contact', 'interlocuteur'], telephone: ['telephone', 'tel'], email: ['e mail', 'email', 'mail'], site: ['site', 'site web', 'site internet'], priorite: ['priorite'],
  constat: ['ce que j ai vu', 'constat'], accroche: ['accroche personnalisee', 'accroche'], offre: ['a proposer en premier', 'offre'], offre_suite: ['a proposer ensuite'],
  prix: ['ponctuel des ht', 'prix'], mensuel: ['mensuel des ht', 'mensuel'], notes: ['notes'], prochaine_date: ['date de relance'],
};
/** Transforme un tableau exporté en CSV en liste de prospects, d'après le nom des colonnes. */
export function depuisCsv(texte, secteur) {
  const [tete = [], ...lignes] = lireCsv(texte);
  const champs = tete.map((t) => Object.keys(COLONNES).find((k) => COLONNES[k].includes(simple(t))));
  if (!champs.includes('nom')) return [];
  return lignes.map((l) => {
    const p = { secteur };
    champs.forEach((k, i) => { if (k && l[i]?.trim()) p[k] = l[i]; });
    return p;
  }).filter((p) => p.nom);
}
