import test from 'node:test';
import assert from 'node:assert/strict';
import { suite, paliers, plusJours, jourValide, nettoyer, adresseWeb, cleDoublon, depuisCsv, remplir, deNom, fusionner, lireEnvoi, manqueEnvoi } from '../public/regles.js';

const p = (x = {}) => ({ etape: 'a_contacter', prochaine_action: '', prochaine_date: '', ...x });

test('plusJours : le week-end passe au lundi', () => {
  assert.equal(plusJours('2027-01-04', 5), '2027-01-11'); // samedi 9
  assert.equal(plusJours('2026-12-31', 1), '2027-01-01');
  assert.ok(jourValide('2028-02-29')); assert.ok(!jourValide('2027-02-29')); assert.ok(!jourValide('demain'));
});

test('suite : e-mail, relance, dernière relance, puis plus rien de prévu', () => {
  const a = suite(p(), [], { type: 'email', jour: '2027-01-04' });
  assert.deepEqual(a, { etape: 'contacte', prochaine_action: 'Première relance', prochaine_date: '2027-01-11' });
  const b = suite(p(a), [{ type: 'email' }], { type: 'relance', jour: '2027-01-11' });
  assert.deepEqual([b.etape, b.prochaine_action], ['relance', 'Dernière relance']);
  const c = suite(p(b), [{ type: 'email' }, { type: 'relance' }], { type: 'relance', jour: '2027-01-25' });
  assert.deepEqual(c, { etape: 'relance', prochaine_action: '', prochaine_date: '' });
});

test('suite : ne recule jamais, mais un refus classe et une réponse rouvre', () => {
  assert.equal(suite(p({ etape: 'devis' }), [], { type: 'appel', resultat: 'absent', jour: '2027-01-04' }).etape, 'devis');
  assert.deepEqual(suite(p({ etape: 'devis', prochaine_date: '2027-01-08' }), [], { type: 'reponse', resultat: 'refus', jour: '2027-01-04' }), { etape: 'perdu', prochaine_action: '', prochaine_date: '' });
  assert.equal(suite(p({ etape: 'perdu' }), [], { type: 'reponse', resultat: 'interesse', jour: '2027-01-04' }).etape, 'repondu');
  assert.equal(suite(p({ etape: 'stop' }), [], { type: 'email', jour: '2027-01-04' }).etape, 'stop');
  assert.equal(suite(p({ etape: 'contacte', prochaine_date: '2027-01-08' }), [], { type: 'note', jour: '2027-01-04' }).prochaine_date, '2027-01-08');
  assert.equal(suite(p(), [], { type: 'rdv', jour: '2027-01-09' }).prochaine_date, '2027-01-09');
});

test('paliers : un prospect perdu garde ce qu\'il a franchi', () => {
  assert.deepEqual(paliers(p({ etape: 'perdu' }), [{ type: 'email' }, { type: 'reponse' }]), { contacte: true, repondu: true, rdv: false, devis: false, gagne: false });
  assert.equal(paliers(p({ etape: 'contacte' }), [{ type: 'appel', resultat: 'absent' }]).repondu, false);
  assert.ok(Object.values(paliers(p({ etape: 'gagne' }), [])).every(Boolean));
  assert.ok(Object.values(paliers(p(), [])).every((x) => !x));
});

test('nettoyer : champs inconnus, adresses dangereuses et valeurs fausses écartés', () => {
  const c = nettoyer({ id: 'x', 'nom = 1; --': 1, nom: ' A ', site: 'javascript:alert(1)', etape: 'nimporte', km: '12,5', prix: 'cher', prochaine_date: '2027-13-01', liens: [{ nom: 'F', url: 'figma.com/a' }, { url: 'data:x' }] });
  assert.deepEqual(c, { nom: 'A', km: 12.5, prix: null, site: '', prochaine_date: '', liens: [{ nom: 'F', url: 'https://figma.com/a' }] });
  assert.equal(adresseWeb('http://a.fr'), 'http://a.fr/');
});

test('depuisCsv : guillemets, séparateur français et noms de colonnes', () => {
  const l = depuisCsv('\uFEFFCamping;Ville;Km;Téléphone;Accroche personnalisée\r\n"Le ""Lac""";Barr;12,5;03 88;"Une ligne;\nune autre"\r\n;Vide;;;\r\n', 'Campings');
  assert.deepEqual(l, [{ secteur: 'Campings', nom: 'Le "Lac"', ville: 'Barr', km: '12,5', telephone: '03 88', accroche: 'Une ligne;\nune autre' }]);
  assert.deepEqual(depuisCsv('a,b\n1,2', 'x'), []);
  assert.equal(cleDoublon({ nom: 'Été, l\'Étang', ville: 'Sélestat' }), cleDoublon({ nom: 'ete l etang', ville: 'SELESTAT' }));
});

test('remplir : une accroche manquante reste visible', () => {
  assert.equal(remplir('[Camping] à [Ville] : [Accroche personnalisée]', { nom: 'A$&', ville: 'B', accroche: '' }), 'A$& à B : [Accroche personnalisée]');
});

test('deNom : la bonne liaison dans les messages', () => {
  assert.deepEqual(['Aqua Camping', 'Camping des Pins', 'Les Pins', 'Bella Vista'].map(deNom), ['d\'Aqua Camping', 'du Camping des Pins', 'des Pins', 'de Bella Vista']);
  assert.equal(remplir('Le site de [Camping]', { nom: 'Aqua Camping' }), 'Le site d\'Aqua Camping');
});

test('fusionner : complète et corrige, sans toucher à ce que Luc a saisi', () => {
  const ancien = { nom: 'A', prix: 980, refonte: 'maquette', telephone: '', offre: 'x', liens: [{ nom: 'F', url: 'https://a.fr/' }] };
  const recu = { nom: 'A', prix: 1400, refonte: 'prete', telephone: '03', offre: '', etape: 'gagne', prochaine_date: '2027-01-04', liens: [{ nom: 'F', url: 'https://a.fr/' }, { nom: 'G', url: 'https://b.fr/' }, { nom: 'H', url: 'https://c.fr/' }] };
  const r = fusionner(ancien, recu, ['prix', 'telephone', 'lien https://c.fr/']);
  assert.deepEqual(r, { plus: { refonte: 'prete', telephone: '03', liens: [ancien.liens[0], { nom: 'G', url: 'https://b.fr/' }] }, proteges: ['prix'] });
});

test('lireEnvoi : garde les champs connus, refuse un message vide', () => {
  const e = lireEnvoi({ site: 'javascript:x', email: ' a@b.fr ', objet: 'Un\nobjet', texte: 'Bonjour\r\nLuc', statut: 'valide' });
  assert.deepEqual([e.site, e.email, e.objet, e.texte, e.statut], ['', 'a@b.fr', 'Un objet', 'Bonjour\nLuc', undefined]);
  assert.equal(lireEnvoi({ email: 'a@b.fr' }), null); assert.equal(lireEnvoi(null), null);
  assert.equal(manqueEnvoi(e), ''); assert.ok(manqueEnvoi({ ...e, email: 'a@b.fr, c@d.fr' })); assert.ok(manqueEnvoi({ ...e, objet: '' }));
});
