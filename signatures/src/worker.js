// Générateur de signatures mail Webo : un Worker Cloudflare et une base D1.
// Un admin (Luc), et une page d'installation par signature à envoyer au client (/s/<id>).
import { normaliser, rendre, enTexte, echapper } from '../public/signature.js';

const JOUR = 86400000;
const IMAGE_MAX = 1000000;
const EXT = { 'image/png': 'png', 'image/jpeg': 'jpg' };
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
    'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer',
    'content-security-policy': "default-src 'none'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  },
});
const hex = (tampon) => Array.from(new Uint8Array(tampon), (x) => x.toString(16).padStart(2, '0')).join('');

function idAleatoire(n = 12) {
  const alpha = 'abcdefghijkmnpqrstuvwxyz23456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => alpha[x % alpha.length]).join('');
}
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
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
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
  return `${exp}.${await hmac(env.SESSION_SECRET, `signatures-admin|${exp}`)}`;
}
async function estAdmin(env, request) {
  const [exp, sig] = (lireCookies(request).adm || '').split('.');
  if (!exp || !sig || !env.SESSION_SECRET || !(Number(exp) > Date.now())) return false;
  return egal(sig, await hmac(env.SESSION_SECRET, `signatures-admin|${exp}`));
}
const cookie = (valeur, maxAge) => `adm=${valeur}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;

const lire = (l) => l && { id: l.id, maj_le: l.maj_le, contenu: normaliser(JSON.parse(l.contenu)) };
const trouver = async (env, id) => lire(await env.DB.prepare('SELECT * FROM signatures WHERE id = ?').bind(id).first());

// ---------- API admin ----------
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

  if (seg[0] === 'images' && methode === 'POST') {
    const mime = request.headers.get('content-type') || '';
    if (!EXT[mime]) return erreur('Format d\'image non pris en charge.', 415);
    const donnees = await request.arrayBuffer();
    if (!donnees.byteLength || donnees.byteLength > IMAGE_MAX) return erreur('Image trop lourde.', 413);
    const id = hex(await crypto.subtle.digest('SHA-256', donnees)).slice(0, 24);
    await env.DB.prepare('INSERT OR IGNORE INTO images (id, mime, donnees, cree_le) VALUES (?, ?, ?, ?)').bind(id, mime, donnees, Date.now()).run();
    return json({ url: `/i/${id}.${EXT[mime]}` });
  }

  if (seg[0] !== 'signatures') return erreur('Route inconnue.', 404);
  if (seg.length === 1 && methode === 'GET') {
    const l = (await env.DB.prepare('SELECT * FROM signatures ORDER BY cree_le, id').all()).results;
    return json({ signatures: l.map(lire), site: env.SITE_URL });
  }
  if (seg.length === 1 && methode === 'POST') {
    const c = await corps();
    const modele = c.depuis ? await trouver(env, String(c.depuis)) : null;
    const contenu = normaliser({ ...(modele?.contenu || {}), titre: c.titre, cible: c.cible });
    if (!contenu.titre) return erreur('Donne un titre à la signature.');
    const id = idAleatoire();
    await env.DB.prepare('INSERT INTO signatures (id, contenu, cree_le, maj_le) VALUES (?, ?, ?, ?)').bind(id, JSON.stringify(contenu), Date.now(), Date.now()).run();
    return json({ id });
  }
  const s = seg[1] && await trouver(env, seg[1]);
  if (!s || seg.length !== 2) return erreur('Signature introuvable.', 404);
  if (methode === 'GET') return json({ signature: s, site: env.SITE_URL });
  if (methode === 'PUT') {
    const contenu = normaliser(await corps());
    if (!contenu.titre) return erreur('Le titre ne peut pas être vide.');
    await env.DB.prepare('UPDATE signatures SET contenu = ?, maj_le = ? WHERE id = ?').bind(JSON.stringify(contenu), Date.now(), s.id).run();
    return json({ signature: await trouver(env, s.id) });
  }
  if (methode === 'DELETE') {
    // Les images restent : des mails déjà envoyés les affichent.
    await env.DB.prepare('DELETE FROM signatures WHERE id = ?').bind(s.id).run();
    return json({ ok: true });
  }
  return erreur('Route inconnue.', 404);
}

// ---------- Pages ----------
const introuvable = () => html(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page introuvable · Webo</title><link rel="icon" href="/img/favicon.png"><link rel="stylesheet" href="/style.css"></head>
<body><main class="ecran"><div class="carte"><span class="signature"><span class="logo" role="img" aria-label="Webo"><i></i><b></b></span></span><h1 class="disp">Page introuvable</h1><p>Cette signature n'existe pas, ou elle a été supprimée. Demandez un nouveau lien à la personne qui vous l'a envoyé.</p></div></main></body></html>`, 404);

async function pageInstallation(env, request, id) {
  const s = await trouver(env, id);
  if (!s) return introuvable();
  const page = await (await env.ASSETS.fetch(new URL('/installer.html', request.url))).text();
  const valeurs = { NOM: echapper(s.contenu.nom || s.contenu.titre), SIGNATURE: rendre(s.contenu, { base: env.SITE_URL }), TEXTE: echapper(enTexte(s.contenu)) };
  return html(page.replace(/<!--(NOM|SIGNATURE|TEXTE)-->/g, (_, k) => valeurs[k]));
}

async function servirImage(env, request, id) {
  const l = await env.DB.prepare('SELECT mime, donnees FROM images WHERE id = ?').bind(id).first();
  // Les images des signatures de départ (seed.sql) sont des fichiers, dans public/i/.
  const fichier = l ? null : await env.ASSETS.fetch(request);
  if (fichier && !fichier.ok) return new Response('Introuvable', { status: 404, headers: { 'cache-control': 'no-store' } });
  return new Response(l ? new Uint8Array(l.donnees) : fichier.body, {
    headers: { 'content-type': l?.mime || fichier.headers.get('content-type'), 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' },
  });
}

export default {
  async fetch(request, env) {
    const p = new URL(request.url).pathname;
    try {
      if (p.startsWith('/api/admin/')) return await apiAdmin(env, request, p.slice(11).split('/').filter(Boolean));
      if (request.method !== 'GET' && request.method !== 'HEAD') return erreur('Route inconnue.', 404);
      if (p === '/') return Response.redirect(new URL('/admin', request.url), 302);
      if (p === '/admin' || p === '/admin/') return html(await (await env.ASSETS.fetch(new URL('/admin.html', request.url))).text());
      const img = p.match(/^\/i\/([a-f0-9]{24})\.(png|jpg)$/);
      if (img) return await servirImage(env, request, img[1]);
      const sig = p.match(/^\/s\/([a-z0-9]{6,20})$/);
      if (sig) return await pageInstallation(env, request, sig[1]);
      const fichier = await env.ASSETS.fetch(request);
      return fichier.status === 404 ? introuvable() : fichier;
    } catch (e) {
      console.error(e);
      return erreur('Erreur serveur.', 500);
    }
  },
};
