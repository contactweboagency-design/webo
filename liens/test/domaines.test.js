import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

const page = (slug, nom, publiee = 1) => ({ id: slug, slug, publiee, accueil: 0, contenu: JSON.stringify({ nom, mention: false, avatar: '/img/a.png', liens: [{ id: 'x', titre: 'Lien', url: 'a.fr' }] }) });
const PAGES = { audinac: page('audinac', 'Camping'), cachee: page('cachee', 'Cachée', 0), '': page('webo', 'Webo') };
const ecrits = [];
const env = {
  SITE_URL: 'https://liens.weboagency.fr', DOMAINES: '{"liens.camping.fr":"audinac","liens.cache.fr":"cachee"}',
  ASSETS: { fetch: async () => new Response('fichier') },
  DB: {
    prepare: (sql) => ({ args: [], bind(...a) { this.args = a; return this; }, first: async function () { return PAGES[sql.includes('accueil = 1') ? '' : this.args[0]]; } }),
    batch: async (l) => { ecrits.push(...l.map((s) => s.args)); },
  },
};
const voir = (url, init) => worker.fetch(new Request(url, init), env);

test('domaine client : sa page à la racine, sans trace de Webo', async () => {
  const r = await voir('https://liens.camping.fr/');
  const h = await r.text();
  assert.equal(r.status, 200);
  assert.match(h, /<h1>Camping<\/h1>/);
  assert.match(h, /canonical" href="https:\/\/liens\.camping\.fr\/"/);
  assert.doesNotMatch(h, /webo/i);
});

test('domaine client : ni admin, ni autre page', async () => {
  for (const p of ['/admin', '/admin.html', '/admin.js', '/style.css', '/cachee', '/api/admin/pages']) {
    const r = await voir(`https://liens.camping.fr${p}`);
    assert.equal(r.status, 302, p);
    assert.equal(r.headers.get('location'), 'https://liens.camping.fr/', p);
  }
  assert.equal((await voir('https://liens.camping.fr/api/admin/login', { method: 'POST', body: '{}' })).status, 404);
  assert.equal(await (await voir('https://liens.camping.fr/page.css')).text(), 'fichier');
});

test('domaine client : page dépubliée, message neutre', async () => {
  const r = await voir('https://liens.cache.fr/');
  assert.equal(r.status, 404);
  assert.doesNotMatch(await r.text(), /webo/i);
});

test('domaine client : les visites vont à la page du client', async () => {
  await voir('https://liens.camping.fr/api/mesure', { method: 'POST', headers: { 'user-agent': 'iPhone' }, body: JSON.stringify({ page: '/', quoi: 'clic', cle: 'x' }) });
  assert.equal(ecrits.length, 1);
  assert.equal(ecrits[0][0], 'audinac');
});

test('liens.weboagency.fr : rien ne change', async () => {
  assert.match(await (await voir('https://liens.weboagency.fr/')).text(), /<h1>Webo<\/h1>/);
  assert.match(await (await voir('https://liens.weboagency.fr/audinac')).text(), /canonical" href="https:\/\/liens\.weboagency\.fr\/audinac"/);
  assert.equal((await voir('https://liens.weboagency.fr/admin')).status, 200);
});
