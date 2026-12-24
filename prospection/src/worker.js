// Suivi des prospections de Webo : un Worker Cloudflare et une base D1, réservés à Luc.
import { nettoyer, cleDoublon, jourParis, jourValide, TYPES, RESULTATS } from '../public/regles.js';

const JOUR = 86400000;
const ESSAIS_MAX = 10, ESSAIS_DUREE = 15 * 60000;
const enc = new TextEncoder();

// ---------- Utilitaires ----------
const SECURITE = {
  'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer',
  'content-security-policy': "default-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
};
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...SECURITE, ...headers },
});
const erreur = (message, status = 400) => json({ erreur: message }, status);

function idAleatoire(n = 12) {
  const alpha = 'abcdefghijkmnpqrstuvwxyz23456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => alpha[x % alpha.length]).join('');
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

// ---------- Connexion ----------
const signer = (env, exp) => hmac(env.SESSION_SECRET, `prospection-admin|${exp}`);
const cookie = (valeur, maxAge) => `prosp=${valeur}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;
async function estAdmin(env, request) {
  const brut = (request.headers.get('cookie') || '').match(/(?:^|;\s*)prosp=([^;]*)/)?.[1] || '';
  const [exp, sig] = brut.split('.');
  if (!exp || !sig || !env.SESSION_SECRET || !(Number(exp) > Date.now())) return false;
  return egal(sig, await signer(env, exp));
}
/** Même compte que la galerie ou les pages de liens, sauf si un mot de passe propre est défini ici. */
async function motDePasseOk(env, identifiant, motDePasse) {
  if (env.ADMIN_PASSWORD) {
    const nom = egal(identifiant.trim().toLowerCase(), String(env.ADMIN_USER || 'luc').toLowerCase());
    return egal(motDePasse, env.ADMIN_PASSWORD) && nom;
  }
  const verifier = async (service, site) => {
    if (!service) return false;
    const r = await service.fetch(`https://${site}.weboagency.fr/api/admin/login`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ identifiant, mot_de_passe: motDePasse }),
    });
    await r.body?.cancel();
    return r.status === 200;
  };
  return (await Promise.all([verifier(env.GALERIE, 'galerie'), verifier(env.LIENS, 'liens')])).includes(true);
}
async function connexion(env, request) {
  if (!env.SESSION_SECRET) return erreur('L\'espace n\'est pas encore configuré.', 503);
  const ip = request.headers.get('cf-connecting-ip') || 'local';
  const limite = Date.now() - ESSAIS_DUREE;
  const e = await env.DB.prepare('SELECT n FROM essais WHERE ip = ? AND depuis > ?').bind(ip, limite).first();
  if (e?.n >= ESSAIS_MAX) return erreur('Trop d\'essais. Réessaie dans un quart d\'heure.', 429);
  const c = await request.json().catch(() => ({}));
  if (!(await motDePasseOk(env, String(c.identifiant || ''), String(c.mot_de_passe || '')))) {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM essais WHERE depuis <= ?').bind(limite),
      env.DB.prepare('INSERT INTO essais (ip, n, depuis) VALUES (?, 1, ?) ON CONFLICT DO UPDATE SET n = n + 1').bind(ip, Date.now()),
    ]);
    return erreur('Identifiant ou mot de passe incorrect.', 401);
  }
  await env.DB.prepare('DELETE FROM essais WHERE ip = ?').bind(ip).run();
  const exp = Date.now() + 30 * JOUR;
  return json({ ok: true }, 200, { 'set-cookie': cookie(`${exp}.${await signer(env, exp)}`, 30 * 86400) });
}

// ---------- Base ----------
const lire = (l) => l && { ...l, liens: JSON.parse(l.liens || '[]') };
const valeur = (v) => (Array.isArray(v) ? JSON.stringify(v) : v);
const trouver = async (env, id) => lire(await env.DB.prepare('SELECT * FROM prospects WHERE id = ?').bind(id).first());
// Les noms de colonnes viennent tous de nettoyer(), jamais de la requête.
function insertion(env, p) {
  const l = { ...p, id: idAleatoire(), cree_le: Date.now(), maj_le: Date.now() };
  const k = Object.keys(l);
  return { id: l.id, requete: env.DB.prepare(`INSERT INTO prospects (${k.join(', ')}) VALUES (${k.map(() => '?').join(', ')})`).bind(...k.map((x) => valeur(l[x]))) };
}
function modification(env, id, p) {
  const l = { ...p, maj_le: Date.now() };
  const k = Object.keys(l);
  return env.DB.prepare(`UPDATE prospects SET ${k.map((x) => `${x} = ?`).join(', ')} WHERE id = ?`).bind(...k.map((x) => valeur(l[x])), id);
}
function lireAction(c) {
  if (!Object.hasOwn(TYPES, c?.type)) return null;
  const resultat = (RESULTATS[c.type] || []).some(([k]) => k === c.resultat) ? c.resultat : '';
  return { type: c.type, resultat, jour: jourValide(String(c.jour)) ? c.jour : jourParis(), texte: String(c.texte || '').trim().slice(0, 4000) };
}
const insererAction = (env, prospectId, a, id = idAleatoire()) => env.DB.prepare(
  'INSERT INTO actions (id, prospect_id, type, resultat, jour, texte, cree_le) VALUES (?, ?, ?, ?, ?, ?, ?)')
  .bind(id, prospectId, a.type, a.resultat, a.jour, a.texte, Date.now());
const lireModele = (c) => ({
  nom: String(c.nom || '').trim().slice(0, 120), usage: String(c.usage || '').trim().slice(0, 400),
  objet: String(c.objet || '').trim().slice(0, 200), texte: String(c.texte || '').trim().slice(0, 8000),
});
const insererModele = (env, m, ordre, id = idAleatoire()) => env.DB.prepare(
  'INSERT INTO modeles (id, nom, usage, objet, texte, ordre) VALUES (?, ?, ?, ?, ?, ?)').bind(id, m.nom, m.usage, m.objet, m.texte, ordre);

/** Ajoute les nouveaux. Pour les connus, complète les cases vides sans rien écraser. */
async function importer(env, c) {
  const recus = Array.isArray(c.prospects) ? c.prospects : [];
  if (recus.length > 2000) return erreur('2 000 lignes au maximum par import.', 413);
  const connus = new Map((await env.DB.prepare('SELECT * FROM prospects').all()).results.map((l) => [cleDoublon(l), lire(l)]));
  const requetes = []; let ajoutes = 0, completes = 0, ignores = 0;
  for (const brut of recus) {
    const p = nettoyer(brut || {});
    if (!p.nom) { ignores++; continue; }
    const cle = cleDoublon(p), ancien = connus.get(cle);
    if (!ancien) {
      const { id, requete } = insertion(env, p);
      requetes.push(requete); ajoutes++;
      for (const a of Array.isArray(brut.actions) ? brut.actions : []) { const x = lireAction(a); if (x) requetes.push(insererAction(env, id, x)); }
      connus.set(cle, { ...p, id, liens: p.liens || [] });
      continue;
    }
    const plus = {};
    for (const [k, v] of Object.entries(p)) {
      if (k === 'liens') {
        const neufs = v.filter((l) => !ancien.liens.some((x) => x.url === l.url));
        if (neufs.length) plus.liens = [...ancien.liens, ...neufs].slice(0, 20);
      } else if (k === 'refonte' ? ancien.refonte === 'aucune' && v !== 'aucune' : !['etape', 'priorite', 'secteur'].includes(k) && (ancien[k] ?? '') === '' && v !== '' && v !== null) plus[k] = v;
    }
    if (Object.keys(plus).length) { requetes.push(modification(env, ancien.id, plus)); Object.assign(ancien, plus); completes++; } else ignores++;
  }
  const noms = new Set((await env.DB.prepare('SELECT nom FROM modeles').all()).results.map((m) => m.nom));
  (Array.isArray(c.modeles) ? c.modeles.slice(0, 50) : []).map(lireModele).forEach((m, i) => {
    if (m.nom && !noms.has(m.nom)) { noms.add(m.nom); requetes.push(insererModele(env, m, i)); }
  });
  if (requetes.length) await env.DB.batch(requetes);
  return json({ ajoutes, completes, ignores });
}

// ---------- API ----------
async function api(env, request, seg) {
  const methode = request.method;
  if (seg[0] === 'login' && methode === 'POST') return connexion(env, request);
  if (!(await estAdmin(env, request))) return erreur('Non connecté.', 401);
  if (methode !== 'GET' && !(request.headers.get('content-type') || '').startsWith('application/json')) return erreur('Format refusé.', 415);
  const corps = () => request.json().catch(() => ({}));

  if (seg[0] === 'logout' && methode === 'POST') return json({ ok: true }, 200, { 'set-cookie': cookie('', 0) });
  if (seg[0] === 'donnees' && methode === 'GET') {
    const [p, a, m] = await env.DB.batch([
      env.DB.prepare('SELECT * FROM prospects ORDER BY priorite, km IS NULL, km, nom'),
      env.DB.prepare('SELECT * FROM actions ORDER BY jour DESC, cree_le DESC'),
      env.DB.prepare('SELECT * FROM modeles ORDER BY ordre, nom'),
    ]);
    return json({ prospects: p.results.map(lire), actions: a.results, modeles: m.results });
  }
  if (seg[0] === 'import' && methode === 'POST') return importer(env, await corps());

  if (seg[0] === 'modeles') {
    if (seg.length === 1 && methode === 'POST') {
      const m = lireModele(await corps());
      if (!m.nom) return erreur('Donne un nom au message.');
      const id = idAleatoire();
      await insererModele(env, m, 999, id).run();
      return json({ id });
    }
    if (seg.length === 2 && methode === 'PUT') {
      const m = lireModele(await corps());
      if (!m.nom) return erreur('Donne un nom au message.');
      await env.DB.prepare('UPDATE modeles SET nom = ?, usage = ?, objet = ?, texte = ? WHERE id = ?').bind(m.nom, m.usage, m.objet, m.texte, seg[1]).run();
      return json({ ok: true });
    }
    if (seg.length === 2 && methode === 'DELETE') {
      await env.DB.prepare('DELETE FROM modeles WHERE id = ?').bind(seg[1]).run();
      return json({ ok: true });
    }
  }
  if (seg[0] === 'actions' && seg.length === 2 && methode === 'DELETE') {
    await env.DB.prepare('DELETE FROM actions WHERE id = ?').bind(seg[1]).run();
    return json({ ok: true });
  }
  if (seg[0] !== 'prospects') return erreur('Route inconnue.', 404);

  if (seg.length === 1 && methode === 'POST') {
    const p = nettoyer(await corps());
    if (!p.nom) return erreur('Donne un nom au prospect.');
    const existants = (await env.DB.prepare('SELECT nom, ville FROM prospects').all()).results;
    if (existants.some((x) => cleDoublon(x) === cleDoublon(p))) return erreur('Ce prospect est déjà dans ta liste.', 409);
    const { id, requete } = insertion(env, p);
    await requete.run();
    return json({ prospect: await trouver(env, id) });
  }
  const p = seg[1] && await trouver(env, seg[1]);
  if (!p) return erreur('Prospect introuvable.', 404);
  if (seg.length === 2 && methode === 'PUT') {
    const c = nettoyer(await corps());
    if (c.nom === '') return erreur('Le nom ne peut pas être vide.');
    await modification(env, p.id, c).run();
    return json({ prospect: await trouver(env, p.id) });
  }
  if (seg.length === 2 && methode === 'DELETE') {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM actions WHERE prospect_id = ?').bind(p.id),
      env.DB.prepare('DELETE FROM prospects WHERE id = ?').bind(p.id),
    ]);
    return json({ ok: true });
  }
  if (seg[2] === 'actions' && methode === 'POST') {
    const c = await corps(), a = lireAction(c);
    if (!a) return erreur('Action inconnue.');
    const { etape, prochaine_action, prochaine_date } = nettoyer({ prochaine_action: '', prochaine_date: '', ...c });
    const id = idAleatoire();
    await env.DB.batch([insererAction(env, p.id, a, id), modification(env, p.id, { ...(etape && { etape }), prochaine_action, prochaine_date })]);
    return json({ prospect: await trouver(env, p.id), action: await env.DB.prepare('SELECT * FROM actions WHERE id = ?').bind(id).first() });
  }
  return erreur('Route inconnue.', 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith('/api/')) return await api(env, request, url.pathname.slice(5).split('/').filter(Boolean));
      if (request.method !== 'GET' && request.method !== 'HEAD') return erreur('Route inconnue.', 404);
      const f = await env.ASSETS.fetch(request);
      const res = new Response(f.body, f);
      for (const [k, v] of Object.entries(SECURITE)) res.headers.set(k, v);
      return res;
    } catch (e) {
      console.error(e);
      return erreur('Erreur serveur.', 500);
    }
  },
};
