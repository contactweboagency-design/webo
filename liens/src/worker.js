// Gestionnaire de liens Webo : un Worker Cloudflare et une base D1.
// Une page publique par marque (liens.weboagency.fr/nom) et un admin commun.
import { normaliser, rendre, jourParis, POLICES, FORMES, ENTETES, DISPOSITIONS, FORMATS } from './page.js';
import { ICONES, RESEAUX } from './icones.js';

const JOUR = 86400000;
const IMAGE_MAX = 1000000;
const RESERVES = new Set(['admin', 'api', 'i', 'img', 'fonts']);
const enc = new TextEncoder();

// ---------- Utilitaires ----------
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
const erreur = (message, status = 400) => json({ erreur: message }, status);
const html = (corps, status = 200) => new Response(corps, {
  status,
  headers: {
    'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff',
    'content-security-policy': "default-src 'none'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; connect-src 'self'; frame-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  },
});

function idAleatoire(n = 10) {
  const alpha = 'abcdefghijkmnpqrstuvwxyz23456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => alpha[x % alpha.length]).join('');
}
const slugifier = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50).replace(/-+$/, '');

function lireCookies(request) {
  const out = {};
  for (const part of (request.headers.get('cookie') || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}
async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return Array.from(new Uint8Array(sig), (x) => x.toString(16).padStart(2, '0')).join('');
}
function egal(a, b) {
  const x = enc.encode(String(a)), y = enc.encode(String(b));
  if (x.length !== y.length) return false;
  let r = 0;
  for (let i = 0; i < x.length; i++) r |= x[i] ^ y[i];
  return r === 0;
}
async function jeton(env, dureeMs) {
  const exp = Date.now() + dureeMs;
  return `${exp}.${await hmac(env.SESSION_SECRET, `liens-admin|${exp}`)}`;
}
async function estAdmin(env, request) {
  const [exp, sig] = (lireCookies(request).adm || '').split('.');
  if (!exp || !sig || !env.SESSION_SECRET || !(Number(exp) > Date.now())) return false;
  return egal(sig, await hmac(env.SESSION_SECRET, `liens-admin|${exp}`));
}
const cookie = (valeur, maxAge) => `adm=${valeur}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;

const lirePage = (l) => l && { ...l, publiee: !!l.publiee, accueil: !!l.accueil, contenu: normaliser(JSON.parse(l.contenu)) };

async function trouverPage(env, chemin) {
  const slug = chemin.replace(/^\/|\/$/g, '');
  const q = slug ? env.DB.prepare('SELECT * FROM pages WHERE slug = ?').bind(slug) : env.DB.prepare('SELECT * FROM pages WHERE accueil = 1');
  return lirePage(await q.first());
}

// ---------- Adresses des clients ----------
// Un domaine de client (variable DOMAINES) ne montre que sa page, à la racine : ni admin, ni autre page, ni Webo.
const domaineClient = (env, hote) => JSON.parse(env.DOMAINES || '{}')[hote];
const PUBLIC_CLIENT = /^\/(page\.(css|js)|fonts\/.+|img\/.+|i\/[a-z0-9]{16}|api\/mesure)?$/;
const absente = () => html('<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page introuvable</title></head><body style="font:18px/1.5 system-ui,sans-serif;padding:15vh 24px;text-align:center"><h1>Page introuvable</h1><p>Cette page n\'est pas en ligne pour le moment.</p></body></html>', 404);

// ---------- Mesure d'audience ----------
const SOURCES = [
  ['Instagram', /instagram/i], ['TikTok', /tiktok|musical_ly|bytedance/i], ['LinkedIn', /linkedin|lnkd\.in/i],
  ['Facebook', /facebook|fb\.com|FBAN|FBAV/i], ['YouTube', /youtube|youtu\.be/i], ['WhatsApp', /whatsapp|wa\.me/i],
  ['Google', /google\.|GoogleBusiness/i], ['Email', /mail\.|brevo|sendib|newsletter|^email$/i],
];
function provenance(ua, ref, utm) {
  // Les navigateurs intégrés aux applis se signalent dans l'agent, pas dans le référent.
  let hote = '';
  try { hote = new URL(ref).hostname; } catch { /* pas de référent */ }
  for (const indice of [utm, hote]) {
    const s = indice && SOURCES.find(([, re]) => re.test(indice));
    if (s) return s[0];
  }
  const appli = SOURCES.slice(0, 4).find(([, re]) => re.test(ua));
  if (appli) return appli[0];
  return hote ? 'Autres sites' : 'Accès direct';
}

async function mesurer(env, request) {
  const rien = new Response(null, { status: 204 });
  const ua = request.headers.get('user-agent') || '';
  if (/bot|crawl|spider|preview|headless/i.test(ua) && !env.MESURER_TOUT) return rien;
  if (await estAdmin(env, request)) return rien;
  const c = await request.json().catch(() => null);
  if (!c || typeof c.page !== 'string') return rien;
  const p = await trouverPage(env, domaineClient(env, new URL(request.url).hostname) || c.page);
  if (!p?.publiee) return rien;
  const lignes = [];
  if (c.quoi === 'vue') {
    lignes.push(['vue', provenance(ua, String(c.ref || ''), String(c.utm || '').slice(0, 60))]);
    lignes.push(['appareil', /iPad|Tablet/i.test(ua) ? 'Tablette' : /Mobi|iPhone|Android/i.test(ua) ? 'Mobile' : 'Ordinateur']);
  } else if (c.quoi === 'clic') {
    // Seulement les liens qui existent : impossible de remplir la base avec autre chose.
    const connus = [...p.contenu.liens.map((l) => l.id), ...p.contenu.reseaux.map((r) => `r-${r.type}`), 'webo'];
    if (connus.includes(c.cle)) lignes.push(['clic', c.cle]);
  }
  if (lignes.length) {
    const jour = jourParis();
    await env.DB.batch(lignes.map(([quoi, cle]) => env.DB.prepare(
      'INSERT INTO mesures (page_id, jour, quoi, cle, n) VALUES (?, ?, ?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1').bind(p.id, jour, quoi, cle)));
  }
  return rien;
}

async function statistiques(env, p, jours) {
  const depuis = jourParis(new Date(Date.now() - (jours - 1) * JOUR));
  const q = (sql) => env.DB.prepare(sql).bind(p.id, depuis);
  const [parCle, parJour] = await env.DB.batch([
    q('SELECT quoi, cle, SUM(n) AS n FROM mesures WHERE page_id = ? AND jour >= ? GROUP BY quoi, cle ORDER BY n DESC'),
    q("SELECT jour, SUM(CASE WHEN quoi = 'vue' THEN n ELSE 0 END) AS vues, SUM(CASE WHEN quoi = 'clic' THEN n ELSE 0 END) AS clics FROM mesures WHERE page_id = ? AND jour >= ? GROUP BY jour"),
  ]);
  const de = (quoi) => parCle.results.filter((r) => r.quoi === quoi).map(({ cle, n }) => ({ cle, n }));
  const total = (l) => l.reduce((s, r) => s + r.n, 0);
  const index = new Map(parJour.results.map((r) => [r.jour, r]));
  const nomLien = (cle) => p.contenu.liens.find((l) => l.id === cle)?.titre
    || (cle === 'webo' ? 'Page créée par Webo' : cle.startsWith('r-') ? RESEAUX[cle.slice(2)]?.[0] : null) || 'Lien supprimé';
  return {
    jours, vues: total(de('vue')), clics: total(de('clic')),
    sources: de('vue'), appareils: de('appareil'), liens: de('clic').map((r) => ({ ...r, nom: nomLien(r.cle) })),
    serie: Array.from({ length: jours }, (_, i) => {
      const jour = jourParis(new Date(Date.now() - (jours - 1 - i) * JOUR));
      return { jour, vues: index.get(jour)?.vues || 0, clics: index.get(jour)?.clics || 0 };
    }),
  };
}

// ---------- API admin ----------
// Listes proposées dans l'éditeur : [valeur, nom affiché, tracé de l'icône].
const CHOIX = {
  icones: Object.entries(ICONES).map(([k, [nom, trace]]) => [k, nom, trace]),
  reseaux: Object.entries(RESEAUX).map(([k, [nom, trace]]) => [k, nom, trace]),
  polices: Object.entries(POLICES).map(([k, v]) => [k, v.nom]),
  formes: Object.entries(FORMES).map(([k, v]) => [k, v[0]]),
  entetes: Object.entries(ENTETES),
  dispositions: Object.entries(DISPOSITIONS),
  formats: Object.entries(FORMATS),
};

async function slugLibre(env, souhait, saufId = '') {
  const base = slugifier(souhait);
  if (base.length < 2) return { erreur: 'L\'adresse doit contenir au moins 2 lettres ou chiffres.' };
  if (RESERVES.has(base)) return { erreur: 'Cette adresse est réservée, choisis-en une autre.' };
  const pris = await env.DB.prepare('SELECT id FROM pages WHERE slug = ? AND id != ?').bind(base, saufId).first();
  return pris ? { erreur: `L'adresse /${base} est déjà prise.` } : { slug: base };
}

// Images que plus aucune page n'utilise, après un jour (le temps d'enregistrer la page).
const nettoyerImages = (env) => env.DB.prepare(
  'DELETE FROM images WHERE cree_le < ? AND NOT EXISTS (SELECT 1 FROM pages WHERE instr(contenu, images.id) > 0)').bind(Date.now() - JOUR);

async function apiAdmin(env, request, seg) {
  const methode = request.method;
  const corps = () => request.json().catch(() => ({}));

  if (seg[0] === 'login' && methode === 'POST') {
    const c = await corps();
    const userOk = egal(String(c.identifiant || '').trim().toLowerCase(), String(env.ADMIN_USER || 'luc').toLowerCase());
    const mdpOk = !!env.ADMIN_PASSWORD && egal(String(c.mot_de_passe || ''), env.ADMIN_PASSWORD);
    if (!userOk || !mdpOk) {
      await new Promise((r) => setTimeout(r, 800));
      return erreur('Identifiant ou mot de passe incorrect.', 401);
    }
    return json({ ok: true }, 200, { 'set-cookie': cookie(await jeton(env, 30 * JOUR), 30 * 86400) });
  }
  if (!(await estAdmin(env, request))) return erreur('Non connecté.', 401);
  if (seg[0] === 'logout' && methode === 'POST') return json({ ok: true }, 200, { 'set-cookie': cookie('', 0) });

  if (seg[0] === 'apercu' && methode === 'POST') return html(rendre(await corps(), { apercu: true }));

  if (seg[0] === 'images' && methode === 'POST') {
    const mime = request.headers.get('content-type') || '';
    if (!['image/webp', 'image/jpeg', 'image/png'].includes(mime)) return erreur('Format d\'image non pris en charge.', 415);
    const donnees = await request.arrayBuffer();
    if (!donnees.byteLength || donnees.byteLength > IMAGE_MAX) return erreur('Image trop lourde.', 413);
    const id = idAleatoire(16);
    await env.DB.prepare('INSERT INTO images (id, mime, donnees, cree_le) VALUES (?, ?, ?, ?)').bind(id, mime, donnees, Date.now()).run();
    return json({ url: `/i/${id}` });
  }

  if (seg[0] !== 'pages') return erreur('Route inconnue.', 404);

  if (seg.length === 1 && methode === 'GET') {
    const depuis = jourParis(new Date(Date.now() - 29 * JOUR));
    const pages = (await env.DB.prepare(`SELECT p.*,
        (SELECT COALESCE(SUM(n), 0) FROM mesures m WHERE m.page_id = p.id AND m.quoi = 'vue' AND m.jour >= ?1) AS vues,
        (SELECT COALESCE(SUM(n), 0) FROM mesures m WHERE m.page_id = p.id AND m.quoi = 'clic' AND m.jour >= ?1) AS clics
      FROM pages p ORDER BY p.accueil DESC, p.maj_le DESC`).bind(depuis).all()).results;
    return json({ pages: pages.map(lirePage), site: env.SITE_URL });
  }
  if (seg.length === 1 && methode === 'POST') {
    const c = await corps();
    const nom = String(c.nom || '').trim();
    if (!nom) return erreur('Donne un nom à la page.');
    const s = await slugLibre(env, c.slug || nom);
    if (s.erreur) return erreur(s.erreur, 409);
    const modele = c.depuis ? lirePage(await env.DB.prepare('SELECT * FROM pages WHERE id = ?').bind(c.depuis).first()) : null;
    const contenu = normaliser({ ...(modele?.contenu || {}), nom });
    const id = idAleatoire();
    await env.DB.prepare('INSERT INTO pages (id, slug, publiee, accueil, contenu, cree_le, maj_le) VALUES (?, ?, 0, 0, ?, ?, ?)')
      .bind(id, s.slug, JSON.stringify(contenu), Date.now(), Date.now()).run();
    return json({ id });
  }

  const p = seg[1] && lirePage(await env.DB.prepare('SELECT * FROM pages WHERE id = ?').bind(seg[1]).first());
  if (!p) return erreur('Page introuvable.', 404);

  if (seg.length === 2 && methode === 'GET') return json({ page: p, site: env.SITE_URL, choix: CHOIX });
  if (seg.length === 2 && methode === 'PUT') {
    const c = await corps();
    const s = await slugLibre(env, c.slug || p.slug, p.id);
    if (s.erreur) return erreur(s.erreur, 409);
    const contenu = normaliser(c.contenu || p.contenu);
    if (!contenu.nom) return erreur('Le nom ne peut pas être vide.');
    await env.DB.batch([
      env.DB.prepare('UPDATE pages SET slug = ?, publiee = ?, contenu = ?, maj_le = ? WHERE id = ?')
        .bind(s.slug, c.publiee ? 1 : 0, JSON.stringify(contenu), Date.now(), p.id),
      nettoyerImages(env),
    ]);
    return json({ page: lirePage(await env.DB.prepare('SELECT * FROM pages WHERE id = ?').bind(p.id).first()) });
  }
  if (seg.length === 2 && methode === 'DELETE') {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM mesures WHERE page_id = ?').bind(p.id),
      env.DB.prepare('DELETE FROM pages WHERE id = ?').bind(p.id),
      nettoyerImages(env),
    ]);
    return json({ ok: true });
  }
  if (seg[2] === 'accueil' && methode === 'POST') {
    await env.DB.prepare('UPDATE pages SET accueil = (id = ?)').bind(p.id).run();
    return json({ ok: true });
  }
  if (seg[2] === 'stats' && methode === 'GET') {
    const jours = Number(new URL(request.url).searchParams.get('jours'));
    return json(await statistiques(env, p, [7, 30, 90].includes(jours) ? jours : 30));
  }
  return erreur('Route inconnue.', 404);
}

const introuvable = () => html(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page introuvable · Webo</title><link rel="icon" href="/img/favicon.png"><link rel="stylesheet" href="/style.css"></head>
<body><main class="ecran"><div class="carte"><span class="signature"><span class="logo" role="img" aria-label="Webo"><i></i><b></b></span></span><h1 class="disp">Page introuvable</h1><p>Cette page de liens n'existe pas, ou elle n'est plus en ligne.</p><a class="btn btn--sig" href="https://www.weboagency.fr">Aller sur weboagency.fr</a></div></main></body></html>`, 404);

// ---------- Routeur ----------
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname;
    const client = domaineClient(env, url.hostname);
    const lecture = request.method === 'GET' || request.method === 'HEAD';
    try {
      if (client && !PUBLIC_CLIENT.test(p)) return lecture ? Response.redirect(`${url.origin}/`, 302) : absente();
      if (p.startsWith('/api/admin/')) return await apiAdmin(env, request, p.slice(11).split('/').filter(Boolean));
      if (p === '/api/mesure' && request.method === 'POST') return await mesurer(env, request);
      if (!lecture) return erreur('Route inconnue.', 404);

      if (p === '/admin' || p === '/admin/') {
        const res = await env.ASSETS.fetch(new URL('/admin.html', request.url));
        return html(await res.text());
      }
      const img = p.match(/^\/i\/([a-z0-9]{16})$/);
      if (img) {
        const l = await env.DB.prepare('SELECT mime, donnees FROM images WHERE id = ?').bind(img[1]).first();
        if (!l) return new Response('Introuvable', { status: 404 });
        return new Response(new Uint8Array(l.donnees), {
          headers: { 'content-type': l.mime, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' },
        });
      }
      if (/^\/([a-z0-9-]+\/?)?$/.test(p)) {
        const pageLiens = await trouverPage(env, client || p);
        if (client) return pageLiens?.publiee ? html(rendre(pageLiens.contenu, { url: `${url.origin}/`, site: url.origin })) : absente();
        if (!pageLiens || (!pageLiens.publiee && !(await estAdmin(env, request)))) {
          return p === '/' && !pageLiens ? Response.redirect('https://www.weboagency.fr', 302) : introuvable();
        }
        const canonique = env.SITE_URL + (pageLiens.accueil ? '/' : `/${pageLiens.slug}`);
        return html(rendre(pageLiens.contenu, { url: canonique, site: env.SITE_URL }));
      }
      const fichier = await env.ASSETS.fetch(request);
      if (fichier.status !== 404) return fichier;
      return client ? absente() : introuvable();
    } catch (e) {
      console.error(e);
      return erreur('Erreur serveur.', 500);
    }
  },
};
