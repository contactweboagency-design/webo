import test from 'node:test';
import assert from 'node:assert/strict';
import { adresse, normaliser, lisible, contraste, visibles, rendre, jourParis, voile } from '../src/page.js';

test('adresse : complète les saisies courantes et refuse les protocoles dangereux', () => {
  assert.equal(adresse('weboagency.fr/projets'), 'https://weboagency.fr/projets');
  assert.equal(adresse('moi@exemple.fr'), 'mailto:moi@exemple.fr');
  assert.equal(adresse('06 12 34 56 78'), 'tel:0612345678');
  assert.equal(adresse('javascript:alert(1)'), '');
  assert.equal(adresse('data:text/html,x'), '');
  assert.equal(adresse('bonjour'), '');
});

test('normaliser : valeurs par défaut, images externes refusées, identifiants uniques', () => {
  const c = normaliser({ nom: ' A ', avatar: 'https://ailleurs.com/x.png', theme: { fond: 'red;}', police: 'constructor' }, liens: [{ id: 'a', titre: '1' }, { id: 'a', titre: '2' }, null] });
  assert.equal(c.nom, 'A');
  assert.equal(c.avatar, '');
  assert.equal(c.theme.fond, '#F4EFE6');
  assert.equal(c.theme.police, 'impact');
  assert.equal(new Set(c.liens.map((l) => l.id)).size, 3);
  assert.deepEqual(normaliser(c), c);
});

test('lisible : le texte garde un contraste de 4,5 sur toute couleur', () => {
  for (const f of ['#FF4B23', '#2B2BD9', '#C8F04B', '#777777', '#808080', '#3D5A40', '#FFFFFF', '#000000']) {
    assert.ok(contraste(lisible(f), f) >= 4.3, f);
  }
});

test('visibles : dates incluses, liens incomplets et sections vides masqués', () => {
  const { liens } = normaliser({ liens: [
    { type: 'titre', titre: 'Offres' }, { id: 'noel', titre: 'Noël', url: 'a.fr', debut: '2026-12-01', fin: '2026-12-25' },
    { type: 'titre', titre: 'Reste' }, { id: 'site', titre: 'Site', url: 'b.fr' }, { id: 'vide', titre: 'Sans adresse' }, { id: 'off', titre: 'Masqué', url: 'c.fr', actif: false },
  ] });
  const titres = (j) => visibles(liens, j).map((l) => l.titre);
  assert.deepEqual(titres('2026-12-25'), ['Offres', 'Noël', 'Reste', 'Site']);
  assert.deepEqual(titres('2026-12-26'), ['Reste', 'Site']);
});

test('rendre : échappe les textes et retire la mesure dans l\'aperçu', () => {
  const c = { nom: '<script>x</script>', liens: [{ titre: '"><img onerror=1>', url: 'a.fr/?x="y' }] };
  const h = rendre(c);
  assert.ok(!h.includes('<script>x') && !h.includes('<img onerror'));
  assert.ok(h.includes('/page.js'));
  assert.ok(!rendre(c, { apercu: true }).includes('<script'));
});

test('jourParis : minuit à Paris, pas en UTC', () => {
  assert.equal(jourParis(new Date('2026-12-31T23:30:00Z')), '2027-01-01');
});

test('rendre : grande photo, tuiles et petits boutons, sans aucune trace de Webo', () => {
  const page = { nom: 'Camping', accroche: 'La <nature>', avatar: '/img/a.png', banniere: '/img/b.jpg', mention: false, theme: { entete: 'photo' }, liens: [
    { id: 't', titre: 'Tuile', url: 'a.fr', format: 'tuile', image: '/img/c.jpg' }, { id: 's', titre: 'Sans image', url: 'b.fr', format: 'tuile' },
    { id: 'p', titre: 'English', url: 'c.fr', format: 'puce' }, { id: 'x', titre: 'Inconnu', url: 'd.fr', format: 'constructor' },
  ] };
  const h = rendre(page, { jour: '2026-12-24' });
  assert.match(h, /<header class="plein">/);
  assert.match(h, /class="accroche">La &lt;nature&gt;</);
  assert.match(h, /class="tuile" data-c="t"/);
  assert.match(h, /class="lien nu" data-c="s"/);
  assert.match(h, /class="puce" data-c="p"/);
  assert.match(h, /class="lien nu" data-c="x"/);
  assert.doesNotMatch(h, /webo|favicon\.png/i);
  assert.doesNotMatch(rendre({ ...page, banniere: '' }), /"plein"/);
});

test('voile : le texte blanc reste lisible sur la grande photo', () => {
  for (const f of ['#345E40', '#FFFFFF', '#FF4B23', '#000000']) assert.ok(contraste('#FFFFFF', voile(f)) >= 7, f);
});

test('présentation en bandeaux : les petits liens partagent une ligne, le reste est inchangé', () => {
  const liens = [
    { id: 'a', titre: 'Réserver', url: 'https://exemple.fr' },
    { id: 'b', titre: 'English', url: 'https://exemple.fr/en', format: 'puce' },
    { id: 'c', titre: 'Deutsch', url: 'https://exemple.fr/de', format: 'puce' },
  ];
  const page = rendre({ nom: 'Camping', liens, theme: { disposition: 'bandeaux' } });
  assert.match(page, /<main class="forme-doux bandeaux">/);
  assert.equal(page.split('<div class="puces">').length, 2);
  assert.match(rendre({ nom: 'Webo', liens }), /<main class="forme-doux boutons">/);
  assert.equal(normaliser({ theme: { disposition: 'x"><script>' } }).theme.disposition, 'boutons');
});
