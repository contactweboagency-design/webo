import test from 'node:test';
import assert from 'node:assert/strict';
import { MODELES, normaliser, rendre, adresse, lienTelephone, contraste, accentTexte, enTexte, surFond } from '../public/signature.js';

const r = (l, h) => ({ url: `/i/${'a'.repeat(24)}.png`, l, h });
const complet = (modele, plus = {}) => normaliser({
  titre: 'Test', modele, nom: 'Ève <Martin>', fonction: 'Gérante', entreprise: 'Camping & Cie', telephone: '06 12 34 56 78', portable: '07 11 22 33 44', slogan: 'À bientôt', fonctionGras: true, email: 'eve@exemple.fr',
  site: 'exemple.fr', adresse: '1 rue du Lac\n09200 Lac', mention: 'Ouvert d\'avril à octobre', bouton: { texte: 'Réserver', url: 'exemple.fr/r?a=1&b=2' },
  banniere: { type: 'texte', titre: 'Offre', url: 'exemple.fr' }, reseaux: ['instagram', 'facebook', 'linkedin', 'youtube', 'tiktok', 'whatsapp'].map((type) => ({ type, url: `exemple.fr/${type}` })),
  rendus: { photo: r(100, 100), logo: r(90, 40), panorama: r(480, 150), banniere: r(480, 110), reseaux: Object.fromEntries(['instagram', 'facebook', 'linkedin', 'youtube', 'tiktok', 'whatsapp'].map((k) => [k, r(24, 24)])) },
  ...plus,
});

for (const modele of Object.keys(MODELES)) {
  test(`${modele} : HTML accepté par les messageries`, () => {
    const html = rendre(complet(modele), { base: 'https://signatures.weboagency.fr' });
    assert.ok(html.length < 10000, `${html.length} caractères, Gmail en accepte 10 000`);
    assert.doesNotMatch(html, /border-radius|background-image|display:\s*(flex|grid)|position:|<style|<div|class=|<script|<svg|undefined|null|NaN|false/);
    for (const img of html.match(/<img[^>]*>/g) || []) {
      assert.match(img, /src="https:\/\/signatures\.weboagency\.fr\/i\/[a-f0-9]{24}\.png"/);
      assert.match(img, / width="\d+" height="\d+" alt="[^"]+"/);
    }
    assert.match(html, /Ève &lt;Martin&gt;/);
    assert.match(html, /href="tel:\+33612345678"/);
    assert.match(html, /href="tel:\+33711223344"/);
    assert.equal(html.match(/À bientôt/g).length, 1);
    assert.equal(html.match(/<(table|tr|td|a|span)\b/g).length, html.match(/<\/(table|tr|td|a|span)>/g).length);
  });
  test(`${modele} : tient avec un nom seul`, () => {
    const html = rendre(normaliser({ titre: 'x', modele, nom: 'Eve' }));
    assert.match(html, /Eve/);
    assert.doesNotMatch(html, /<img|undefined|null|NaN|false/);
  });
}
test('texte seul : aucune image sans bannière', () => {
  assert.doesNotMatch(rendre(complet('texte', { banniere: {} })), /<img/);
});
test('contenu : tout ce qui n\'est pas prévu est écarté', () => {
  const c = normaliser({ modele: '__proto__', police: 'comic', couleurs: { accent: 'red' }, photo: { src: 'https://pirate.fr/x.png', zoom: 99 }, reseaux: [{ type: 'constructor', url: 'x.fr' }], rendus: { photo: { url: 'javascript:1', l: 1, h: 1 } } });
  assert.equal(c.modele, 'origine'); assert.equal(c.police, 'arial'); assert.equal(c.couleurs.accent, '#FF4B23');
  assert.equal(c.photo.src, ''); assert.equal(c.photo.zoom, 5); assert.deepEqual(c.reseaux, []); assert.equal(c.rendus.photo, null);
  assert.deepEqual(normaliser(c), c);
});
test('adresses et téléphones', () => {
  assert.equal(adresse('monsite.fr'), 'https://monsite.fr/');
  assert.equal(adresse('a@b.fr'), 'mailto:a@b.fr');
  assert.equal(adresse('javascript:alert(1)'), '');
  assert.equal(lienTelephone('+33 (0)6 12 34 56 78'), 'tel:+33612345678');
  assert.equal(lienTelephone('+32 470 12 34 56'), 'tel:+32470123456');
});
test('couleurs lisibles', () => {
  assert.equal(surFond('#FF4B23'), '#141210');
  assert.equal(surFond('#2B2BD9'), '#FFFFFF');
  for (const x of ['#C8F04B', '#FF4B23', '#FFFFFF']) assert.ok(contraste(accentTexte(x, '#FFFFFF'), '#FFFFFF') >= 4.5);
  assert.ok(contraste(accentTexte('#2B2BD9', '#1F1F1F'), '#1F1F1F') >= 4.5);
});
test('version texte', () => assert.match(enTexte(complet('origine')), /^Ève <Martin>\nGérante, Camping & Cie\n06 12 34 56 78\n07 11 22 33 44/));
test('origine : les numéros sont nommés seulement quand il y en a deux', () => {
  assert.match(rendre(complet('origine')), /1 rue du Lac<br>09200 Lac.*Tél : .*Portable : /s);
  assert.doesNotMatch(rendre(complet('origine', { portable: '' })), /Tél :/);
});
