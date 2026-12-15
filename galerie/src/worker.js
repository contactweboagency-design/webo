// Galeries clients Webo : un Worker Cloudflare, des fichiers dans R2, des
// données dans D1. Le Worker sert aussi les pages (dossier public/).
import { planZip, ecrireZip } from './zip.js';

const JOUR = 86400000;
const enc = new TextEncoder();

// ---------- Utilitaires ----------
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
const erreur = (message, status = 400) => json({ erreur: message }, status);

function idAleatoire(n = 10) {
  const alpha = 'abcdefghijkmnpqrstuvwxyz23456789';
  const b = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(b, (x) => alpha[x % alpha.length]).join('');
}

function slugifier(texte) {
  return texte.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
}

function echapper(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function lireCookies(request) {
  const out = {};
  for (const part of (request.headers.get('cookie') || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/[+/=]/g, (c) => ({ '+': '-', '/': '_', '=': '' }[c]));
}

function egal(a, b) {
  const x = enc.encode(String(a)), y = enc.encode(String(b));
  if (x.length !== y.length) return false;
  let r = 0;
  for (let i = 0; i < x.length; i++) r |= x[i] ^ y[i];
  return r === 0;
}

async function jeton(env, sujet, dureeMs) {
  const exp = Date.now() + dureeMs;
  return `${exp}.${await hmac(env.SESSION_SECRET, `${sujet}|${exp}`)}`;
}
async function jetonValide(env, sujet, valeur) {
  if (!valeur) return false;
  const [exp, sig] = valeur.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return egal(sig, await hmac(env.SESSION_SECRET, `${sujet}|${exp}`));
}

const cookie = (nom, valeur, maxAge, path = '/') =>
  `${nom}=${encodeURIComponent(valeur)}; Path=${path}; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;

const estAdmin = (env, request) => jetonValide(env, 'admin', lireCookies(request).adm);

const cles = {
  o: (g, f) => `g/${g}/o/${f}`,
  w: (g, f) => `g/${g}/w/${f}`,
  t: (g, f) => `g/${g}/t/${f}`,
  m: (g, f) => `g/${g}/m/${f}`, // version web avec filigrane
  n: (g, f) => `g/${g}/n/${f}`, // vignette avec filigrane
  logo: (g) => `g/${g}/logo`,
  banniere: (g) => `g/${g}/banniere`,
  profil: (p, quoi) => `p/${p}/${quoi}`,
};

// Logo et bannière d'une galerie : les siens d'abord, sinon ceux du profil
// d'entreprise. Une photo choisie comme couverture passe avant la bannière du profil.
function sourceLogo(g) {
  if (g.logo_key) return g.logo_key;
  if (g.profil_id && g.p_logo) return g.p_logo;
  return null;
}
function sourceBanniere(g) {
  if (g.banniere_key) return g.banniere_key;
  if (!g.couverture_id && g.profil_id && g.p_banniere) return g.p_banniere;
  return null;
}

async function servirImage(env, cle, cache = 'private, max-age=300') {
  const obj = cle && await env.FICHIERS.get(cle);
  if (!obj) return new Response('Introuvable', { status: 404 });
  const h = new Headers(); obj.writeHttpMetadata(h); h.set('cache-control', cache);
  return new Response(obj.body, { headers: h });
}

function etatGalerie(g, maintenant = Date.now()) {
  if (g.archivee) return 'archivee';
  if (g.expire_le && g.expire_le < maintenant) return 'expiree';
  return 'active';
}

async function journal(env, galerieId, quoi, detail = '') {
  await env.DB.prepare('INSERT INTO activite (galerie_id, quoi, detail, cree_le) VALUES (?, ?, ?, ?)')
    .bind(galerieId, quoi, detail, Date.now()).run();
}

// ---------- Emails (Brevo) ----------
async function envoyerEmail(env, sujet, html) {
  if (!env.BREVO_API_KEY || !env.EMAIL_ADMIN) return;
  try {
    await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        sender: { name: 'Webo galeries', email: env.EMAIL_EXPEDITEUR || env.EMAIL_ADMIN },
        to: [{ email: env.EMAIL_ADMIN, name: env.NOM_ADMIN || 'Webo' }],
        subject: sujet,
        htmlContent: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#141210">${html}</div>`,
      }),
    });
  } catch (e) {
    console.log('Email non envoyé', e);
  }
}

// Une alerte « ouverture » ou « téléchargement » au plus toutes les 6 heures par galerie.
async function notifier(env, ctx, g, quoi) {
  if (!g.notifier) return;
  const maintenant = Date.now();
  if (maintenant - (g.derniere_notif || 0) < 6 * 3600000) return;
  await env.DB.prepare('UPDATE galeries SET derniere_notif = ? WHERE id = ?').bind(maintenant, g.id).run();
  const lien = `${env.SITE_URL}/admin#${g.id}`;
  ctx.waitUntil(envoyerEmail(env, `${g.client || g.titre} : ${quoi}`,
    `<p><strong>${echapper(g.client || 'Ton client')}</strong> ${quoi === 'galerie ouverte' ? 'vient d\'ouvrir' : 'vient de télécharger des fichiers de'} la galerie <strong>${echapper(g.titre)}</strong>.</p><p><a href="${lien}">Voir la galerie dans l'admin</a></p>`));
}

// ---------- Accès client ----------
async function chargerGalerie(env, id) {
  return env.DB.prepare(`SELECT g.*, p.nom AS p_nom, p.logo_key AS p_logo, p.banniere_key AS p_banniere
    FROM galeries g LEFT JOIN profils p ON p.id = g.profil_id WHERE g.id = ?`).bind(id).first();
}

async function accesClient(env, request, g) {
  if (await estAdmin(env, request)) return { ok: true, admin: true };
  if (etatGalerie(g) === 'expiree') return { ok: false, raison: 'expiree' };
  if (g.mot_de_passe) {
    const v = lireCookies(request)[`g_${g.id}`];
    if (!(await jetonValide(env, `galerie|${g.id}|${g.mot_de_passe}`, v))) return { ok: false, raison: 'mot_de_passe' };
  }
  return { ok: true, admin: false };
}

// ---------- Pages HTML ----------
async function page(env, request, fichier, remplacements = {}) {
  const res = await env.ASSETS.fetch(new URL(`/${fichier}`, request.url));
  let html = await res.text();
  for (const [k, v] of Object.entries(remplacements)) html = html.replaceAll(`{{${k}}}`, v);
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

async function pageGalerie(env, request, id) {
  const g = await chargerGalerie(env, id);
  if (!g) return page(env, request, 'introuvable.html', { TITRE: 'Galerie introuvable' });
  const acces = await accesClient(env, request, g);
  const base = {
    ID: echapper(g.id),
    TITRE: echapper(g.titre),
    CLIENT: echapper(g.client),
    OG_IMAGE: sourceBanniere(g) ? `${env.SITE_URL}/f/${g.id}/banniere` : g.couverture_id ? `${env.SITE_URL}/f/${g.id}/${g.couverture_id}/t` : `${env.SITE_URL}/img/logo-webo.png`,
  };
  if (!acces.ok && acces.raison === 'expiree') return page(env, request, 'expiree.html', base);
  if (!acces.ok) {
    const url = new URL(request.url);
    return page(env, request, 'mot-de-passe.html', { ...base, OG_IMAGE: `${env.SITE_URL}/img/logo-webo.png`, ERREUR: url.searchParams.has('erreur') ? '<p class="erreur">Mot de passe incorrect.</p>' : '' });
  }
  return page(env, request, 'galerie.html', base);
}

// ---------- Fichiers (avec Range pour la vidéo) ----------
async function servirFichier(env, request, g, fid, variante, telecharger, admin = false) {
  const f = await env.DB.prepare('SELECT * FROM fichiers WHERE id = ? AND galerie_id = ?').bind(fid, g.id).first();
  if (!f) return new Response('Introuvable', { status: 404 });
  let v = variante;
  if (f.type === 'video' && v === 'w') v = 'o';
  // Filigrane jusqu'au paiement : le client ne voit que les versions marquées.
  if (g.filigrane && !admin) {
    if (v === 'o') return erreur('Les fichiers en haute définition seront disponibles après règlement.', 403);
    v = v === 'w' ? 'm' : 'n';
    telecharger = false;
  }
  const obj = await env.FICHIERS.get(cles[v](g.id, fid), { range: request.headers, onlyIf: request.headers });
  if (!obj) return new Response('Introuvable', { status: 404 });
  const h = new Headers();
  obj.writeHttpMetadata(h);
  h.set('etag', obj.httpEtag);
  h.set('accept-ranges', 'bytes');
  h.set('cache-control', 'private, max-age=86400');
  if (!('body' in obj)) return new Response(null, { status: 304, headers: h });
  if (telecharger) {
    let nom = f.nom;
    if (v === 'w') nom = nom.replace(/(\.[^.]+)?$/, '-web.jpg');
    h.set('content-disposition', `attachment; filename*=UTF-8''${encodeURIComponent(nom)}`);
  }
  let status = 200;
  if (obj.range && request.headers.has('range')) {
    const debut = obj.range.offset ?? 0;
    const longueur = obj.range.length ?? obj.size - debut;
    h.set('content-range', `bytes ${debut}-${debut + longueur - 1}/${obj.size}`);
    h.set('content-length', String(longueur));
    status = 206;
  } else {
    h.set('content-length', String(obj.size));
  }
  return new Response(obj.body, { status, headers: h });
}

// ---------- ZIP ----------
async function zip(env, ctx, request, g) {
  if (g.filigrane && !(await estAdmin(env, request))) return erreur('Les fichiers en haute définition seront disponibles après règlement.', 403);
  const form = await request.formData();
  const variante = form.get('v') === 'w' ? 'w' : 'o';
  const ids = String(form.get('ids') || '').split(',').filter(Boolean);
  let lignes;
  if (ids.length) {
    const marques = ids.map(() => '?').join(',');
    lignes = (await env.DB.prepare(`SELECT * FROM fichiers WHERE galerie_id = ? AND pret = 1 AND id IN (${marques}) ORDER BY nom`)
      .bind(g.id, ...ids).all()).results;
  } else {
    lignes = (await env.DB.prepare('SELECT * FROM fichiers WHERE galerie_id = ? AND pret = 1 ORDER BY nom').bind(g.id).all()).results;
  }
  if (!lignes.length) return new Response('Aucun fichier', { status: 400 });

  const entrees = lignes.map((f) => {
    const web = variante === 'w' && f.type === 'photo' && f.taille_web > 0;
    return {
      nom: web ? f.nom.replace(/(\.[^.]+)?$/, '-web.jpg') : f.nom,
      taille: web ? f.taille_web : f.taille,
      crc: web ? f.crc_web : f.crc,
      date: f.cree_le,
      key: web ? cles.w(g.id, f.id) : cles.o(g.id, f.id),
    };
  });
  const plan = planZip(entrees);
  const { readable, writable } = new FixedLengthStream(plan.total);
  ctx.waitUntil(ecrireZip(plan, writable, async (key) => (await env.FICHIERS.get(key))?.body));

  const admin = await estAdmin(env, request);
  if (!admin) {
    await env.DB.prepare('UPDATE galeries SET telechargements = telechargements + 1 WHERE id = ?').bind(g.id).run();
    await journal(env, g.id, 'zip', `${lignes.length} fichier(s), ${variante === 'w' ? 'web' : 'pleine qualité'}`);
    await notifier(env, ctx, g, 'téléchargement');
  }
  const nomZip = `${slugifier(g.client || g.titre) || 'galerie'}-${slugifier(g.titre) || g.id}${variante === 'w' ? '-web' : ''}.zip`;
  return new Response(readable, {
    headers: {
      'content-type': 'application/zip',
      'content-length': String(plan.total),
      'content-disposition': `attachment; filename="${nomZip}"`,
      'cache-control': 'no-store',
    },
  });
}

// ---------- API client ----------
async function apiClient(env, ctx, request, g, acces) {
  const fichiers = (await env.DB.prepare(
    'SELECT id, nom, type, taille, taille_web, largeur, hauteur FROM fichiers WHERE galerie_id = ? AND pret = 1 ORDER BY nom'
  ).bind(g.id).all()).results;
  if (!acces.admin) {
    await env.DB.prepare('UPDATE galeries SET vues = vues + 1 WHERE id = ?').bind(g.id).run();
    const visiteur = (new URL(request.url).searchParams.get('v') || '').replace(/[^a-z0-9]/gi, '').slice(0, 16) || 'inconnu';
    await journal(env, g.id, 'ouverture', `${visiteur}|${appareil(request)}`);
    await notifier(env, ctx, g, 'galerie ouverte');
  }
  const commentaires = (await env.DB.prepare('SELECT id, fichier_id, nom, texte, cree_le FROM commentaires WHERE galerie_id = ? ORDER BY cree_le')
    .bind(g.id).all()).results;
  return json({
    id: g.id,
    titre: g.titre,
    client: g.client,
    logo: sourceLogo(g) ? `/f/${g.id}/logo` : null,
    banniere: sourceBanniere(g) ? `/f/${g.id}/banniere` : null,
    couverture: g.couverture_id || fichiers.find((f) => f.type === 'photo')?.id || null,
    expire_le: g.archivee ? null : g.expire_le,
    admin: acces.admin,
    filigrane: !!g.filigrane && !acces.admin,
    partage: !!g.partage,
    fichiers,
    commentaires,
  });
}

function appareil(request) {
  const ua = request.headers.get('user-agent') || '';
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return 'tablette';
  if (/Mobi|iPhone|Android/i.test(ua)) return 'mobile';
  return 'ordinateur';
}

// Commentaire du client sur une photo (demande de retouche, question…)
async function ajouterCommentaire(env, ctx, request, g) {
  const c = await request.json().catch(() => ({}));
  const texte = String(c.texte || '').trim().slice(0, 2000);
  const nom = String(c.nom || '').trim().slice(0, 120);
  const f = await env.DB.prepare('SELECT id, nom FROM fichiers WHERE id = ? AND galerie_id = ?').bind(String(c.fichier_id || ''), g.id).first();
  if (!f || !texte) return erreur('Écrivez votre commentaire.');
  const r = await env.DB.prepare('INSERT INTO commentaires (galerie_id, fichier_id, nom, texte, cree_le) VALUES (?, ?, ?, ?, ?)')
    .bind(g.id, f.id, nom, texte, Date.now()).run();
  await journal(env, g.id, 'commentaire', `${nom || 'Client'} sur ${f.nom}`);
  if (g.notifier) {
    ctx.waitUntil(envoyerEmail(env, `${g.client || g.titre} : commentaire sur ${f.nom}`,
      `<p><strong>${echapper(nom || 'Ton client')}</strong> a commenté <strong>${echapper(f.nom)}</strong> dans la galerie <strong>${echapper(g.titre)}</strong> :</p>
       <p style="padding:12px 16px;background:#F4EFE6;border-radius:12px">${echapper(texte).replace(/\n/g, '<br>')}</p>
       <p><a href="${env.SITE_URL}/admin#${g.id}">Voir dans l'admin</a></p>`));
  }
  return json({ id: r.meta?.last_row_id, ok: true });
}

async function envoyerSelection(env, ctx, request, g) {
  const corps = await request.json().catch(() => ({}));
  const nom = String(corps.nom || '').trim().slice(0, 120);
  const email = String(corps.email || '').trim().slice(0, 200);
  const message = String(corps.message || '').trim().slice(0, 4000);
  const ids = Array.isArray(corps.ids) ? corps.ids.map(String).slice(0, 5000) : [];
  if (!nom || !ids.length) return erreur('Indiquez votre nom et choisissez au moins une photo.');
  const marques = ids.map(() => '?').join(',');
  const fichiers = (await env.DB.prepare(`SELECT id, nom FROM fichiers WHERE galerie_id = ? AND id IN (${marques}) ORDER BY nom`)
    .bind(g.id, ...ids).all()).results;
  if (!fichiers.length) return erreur('Sélection vide.');
  await env.DB.prepare('INSERT INTO selections (galerie_id, nom, email, message, fichiers, cree_le) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(g.id, nom, email, message, JSON.stringify(fichiers.map((f) => f.id)), Date.now()).run();
  await journal(env, g.id, 'selection', `${nom} : ${fichiers.length} favori(s)`);
  const liste = fichiers.map((f) => echapper(f.nom)).join('<br>');
  ctx.waitUntil(envoyerEmail(env, `${g.client || g.titre} : sélection de ${fichiers.length} photo(s)`,
    `<p><strong>${echapper(nom)}</strong>${email ? ` (${echapper(email)})` : ''} t'envoie sa sélection pour la galerie <strong>${echapper(g.titre)}</strong>.</p>
     ${message ? `<p style="padding:12px 16px;background:#F4EFE6;border-radius:12px">${echapper(message).replace(/\n/g, '<br>')}</p>` : ''}
     <p><strong>${fichiers.length} fichier(s) :</strong><br>${liste}</p>
     <p>Noms à copier dans Lightroom :<br><code>${fichiers.map((f) => echapper(f.nom.replace(/\.[^.]+$/, ''))).join(', ')}</code></p>
     <p><a href="${env.SITE_URL}/admin#${g.id}">Voir dans l'admin</a></p>`));
  return json({ ok: true });
}

// ---------- API admin ----------
async function apiAdmin(env, ctx, request, chemin) {
  const methode = request.method;
  const seg = chemin.split('/').filter(Boolean); // après /api/admin/

  if (seg[0] === 'login' && methode === 'POST') {
    const { identifiant, mot_de_passe } = await request.json().catch(() => ({}));
    const userOk = egal(String(identifiant || '').trim().toLowerCase(), String(env.ADMIN_USER || 'luc').toLowerCase());
    const mdpOk = env.ADMIN_PASSWORD && egal(String(mot_de_passe || ''), env.ADMIN_PASSWORD);
    if (!userOk || !mdpOk) {
      await new Promise((r) => setTimeout(r, 800));
      return erreur('Identifiant ou mot de passe incorrect.', 401);
    }
    return json({ ok: true }, 200, { 'set-cookie': cookie('adm', await jeton(env, 'admin', 30 * JOUR), 30 * 86400) });
  }
  if (seg[0] === 'logout') return json({ ok: true }, 200, { 'set-cookie': cookie('adm', '', 0) });

  if (!(await estAdmin(env, request))) return erreur('Non connecté.', 401);

  // Liste des galeries
  if (seg[0] === 'galeries' && seg.length === 1 && methode === 'GET') {
    const galeries = (await env.DB.prepare(`
      SELECT g.*, p.nom AS p_nom, p.logo_key AS p_logo, p.banniere_key AS p_banniere, COUNT(f.id) AS nb, COALESCE(SUM(f.taille + f.taille_web), 0) AS poids,
        (SELECT COUNT(*) FROM selections s WHERE s.galerie_id = g.id) AS nb_selections,
        COALESCE(g.couverture_id, (SELECT f2.id FROM fichiers f2 WHERE f2.galerie_id = g.id AND f2.pret = 1 AND f2.type = 'photo' ORDER BY f2.nom LIMIT 1)) AS couverture
      FROM galeries g LEFT JOIN profils p ON p.id = g.profil_id LEFT JOIN fichiers f ON f.galerie_id = g.id AND f.pret = 1
      GROUP BY g.id ORDER BY g.cree_le DESC`).all()).results;
    const total = galeries.reduce((s, g) => s + g.poids, 0);
    return json({ galeries: galeries.map((g) => ({ ...g, etat: etatGalerie(g), a_banniere: !!sourceBanniere(g), a_logo: !!sourceLogo(g) })), total });
  }

  // Création
  if (seg[0] === 'galeries' && seg.length === 1 && methode === 'POST') {
    const c = await request.json().catch(() => ({}));
    const titre = String(c.titre || '').trim().slice(0, 140);
    if (!titre) return erreur('Donne un titre à la galerie.');
    const profil = c.profil_id ? await env.DB.prepare('SELECT * FROM profils WHERE id = ?').bind(c.profil_id).first() : null;
    const client = String(c.client || profil?.nom || '').trim().slice(0, 140);
    const id = `${slugifier(client || titre) || 'galerie'}-${idAleatoire(8)}`;
    const duree = Number(env.DUREE_JOURS || 90) * JOUR;
    await env.DB.prepare(`INSERT INTO galeries (id, titre, client, mot_de_passe, notifier, archivee, expire_le, cree_le, profil_id, filigrane)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, titre, client, String(c.mot_de_passe || '').trim() || null, c.notifier === false ? 0 : 1,
        c.archivee ? 1 : 0, Date.now() + duree, Date.now(), profil?.id || null, c.filigrane ? 1 : 0).run();
    await journal(env, id, 'creation');
    return json({ id });
  }

  if (seg[0] === 'commentaires' && seg[1]) {
    const id = Number(seg[1]);
    if (methode === 'PATCH') {
      const c = await request.json().catch(() => ({}));
      await env.DB.prepare('UPDATE commentaires SET traite = ? WHERE id = ?').bind(c.traite ? 1 : 0, id).run();
      return json({ ok: true });
    }
    if (methode === 'DELETE') {
      await env.DB.prepare('DELETE FROM commentaires WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }
  }

  if (seg[0] === 'profils') {
    const r = await apiProfils(env, request, seg.slice(1), methode);
    if (r) return r;
  }

  // Opérations sur une galerie
  if (seg[0] === 'galeries' && seg[1]) {
    const g = await chargerGalerie(env, seg[1]);
    if (!g) return erreur('Galerie introuvable.', 404);

    if (seg.length === 2 && methode === 'GET') {
      const fichiers = (await env.DB.prepare('SELECT * FROM fichiers WHERE galerie_id = ? ORDER BY nom').bind(g.id).all()).results;
      const selections = (await env.DB.prepare('SELECT * FROM selections WHERE galerie_id = ? ORDER BY cree_le DESC').bind(g.id).all()).results;
      const activite = (await env.DB.prepare('SELECT * FROM activite WHERE galerie_id = ? ORDER BY cree_le DESC LIMIT 100').bind(g.id).all()).results;
      const commentaires = (await env.DB.prepare('SELECT * FROM commentaires WHERE galerie_id = ? ORDER BY traite, cree_le DESC').bind(g.id).all()).results;
      const stats = await statistiques(env, g.id);
      return json({ galerie: { ...g, etat: etatGalerie(g), a_banniere: !!sourceBanniere(g), a_logo: !!sourceLogo(g) }, fichiers, selections: selections.map((s) => ({ ...s, fichiers: JSON.parse(s.fichiers) })), activite, commentaires, stats });
    }

    if (seg.length === 2 && methode === 'PATCH') {
      const c = await request.json().catch(() => ({}));
      const maj = {};
      if ('titre' in c) maj.titre = String(c.titre).trim().slice(0, 140) || g.titre;
      if ('client' in c) maj.client = String(c.client).trim().slice(0, 140);
      if ('mot_de_passe' in c) maj.mot_de_passe = String(c.mot_de_passe || '').trim() || null;
      if ('notifier' in c) maj.notifier = c.notifier ? 1 : 0;
      if ('archivee' in c) maj.archivee = c.archivee ? 1 : 0;
      if ('filigrane' in c) maj.filigrane = c.filigrane ? 1 : 0;
      if ('partage' in c) maj.partage = c.partage ? 1 : 0;
      if ('couverture_id' in c) maj.couverture_id = c.couverture_id || null;
      if ('profil_id' in c) {
        const p = c.profil_id ? await env.DB.prepare('SELECT id, nom FROM profils WHERE id = ?').bind(c.profil_id).first() : null;
        maj.profil_id = p?.id || null;
        if (p && !String(c.client ?? g.client).trim()) maj.client = p.nom;
      }
      if (c.prolonger) {
        const depart = Math.max(Date.now(), g.expire_le || 0);
        maj.expire_le = depart + Number(env.DUREE_JOURS || 90) * JOUR;
        maj.rappel_envoye = 0;
      }
      const champs = Object.keys(maj);
      if (champs.length) {
        await env.DB.prepare(`UPDATE galeries SET ${champs.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`)
          .bind(...champs.map((k) => maj[k]), g.id).run();
      }
      if (c.couverture_id && g.banniere_key) {
        await env.FICHIERS.delete(g.banniere_key);
        await env.DB.prepare('UPDATE galeries SET banniere_key = NULL WHERE id = ?').bind(g.id).run();
      }
      if (c.prolonger) await journal(env, g.id, 'prolongation');
      return json({ ok: true });
    }

    if (seg.length === 2 && methode === 'DELETE') {
      await supprimerGalerie(env, g.id);
      return json({ ok: true });
    }

    if (seg[2] === 'logo' && methode === 'PUT') {
      await env.FICHIERS.put(cles.logo(g.id), request.body, { httpMetadata: { contentType: request.headers.get('content-type') || 'image/png' } });
      await env.DB.prepare('UPDATE galeries SET logo_key = ? WHERE id = ?').bind(cles.logo(g.id), g.id).run();
      return json({ ok: true });
    }
    if (seg[2] === 'logo' && methode === 'DELETE') {
      await env.FICHIERS.delete(cles.logo(g.id));
      await env.DB.prepare('UPDATE galeries SET logo_key = NULL WHERE id = ?').bind(g.id).run();
      return json({ ok: true });
    }
    // Bannière propre à la galerie (remplace la photo de couverture)
    if (seg[2] === 'banniere' && methode === 'PUT') {
      await env.FICHIERS.put(cles.banniere(g.id), request.body, { httpMetadata: { contentType: request.headers.get('content-type') || 'image/jpeg' } });
      await env.DB.prepare('UPDATE galeries SET banniere_key = ?, couverture_id = NULL WHERE id = ?').bind(cles.banniere(g.id), g.id).run();
      return json({ ok: true });
    }
    if (seg[2] === 'banniere' && methode === 'DELETE') {
      await env.FICHIERS.delete(cles.banniere(g.id));
      await env.DB.prepare('UPDATE galeries SET banniere_key = NULL WHERE id = ?').bind(g.id).run();
      return json({ ok: true });
    }

    // Déclaration d'un fichier avant envoi
    if (seg[2] === 'fichiers' && methode === 'POST') {
      const c = await request.json().catch(() => ({}));
      const type = c.type === 'video' ? 'video' : 'photo';
      const id = idAleatoire(12);
      await env.DB.prepare(`INSERT INTO fichiers (id, galerie_id, nom, type, mime, taille, crc, largeur, hauteur, cree_le)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .bind(id, g.id, String(c.nom || 'fichier').slice(0, 200), type, String(c.mime || 'application/octet-stream'),
          Number(c.taille) || 0, Number(c.crc) >>> 0, Number(c.largeur) || 0, Number(c.hauteur) || 0, Date.now()).run();
      return json({ id });
    }
  }

  // Envoi des octets d'un fichier
  if (seg[0] === 'fichiers' && seg[1]) {
    const f = await env.DB.prepare('SELECT * FROM fichiers WHERE id = ?').bind(seg[1]).first();
    if (!f) return erreur('Fichier introuvable.', 404);
    const g = f.galerie_id;

    if (seg.length === 2 && methode === 'DELETE') {
      await env.FICHIERS.delete([cles.o(g, f.id), cles.w(g, f.id), cles.t(g, f.id), cles.m(g, f.id), cles.n(g, f.id)]);
      await env.DB.prepare('DELETE FROM fichiers WHERE id = ?').bind(f.id).run();
      await env.DB.prepare('DELETE FROM commentaires WHERE fichier_id = ?').bind(f.id).run();
      await env.DB.prepare('UPDATE galeries SET couverture_id = NULL WHERE id = ? AND couverture_id = ?').bind(g, f.id).run();
      return json({ ok: true });
    }

    // PUT /api/admin/fichiers/:id/o|w|t  (envoi en une fois, < 95 Mo)
    if (seg.length === 3 && ['o', 'w', 't', 'm', 'n'].includes(seg[2]) && methode === 'PUT') {
      const mime = seg[2] === 'o' ? f.mime : 'image/jpeg';
      await env.FICHIERS.put(cles[seg[2]](g, f.id), request.body, { httpMetadata: { contentType: mime } });
      return json({ ok: true });
    }

    // Envoi en plusieurs morceaux (gros fichiers, vidéos)
    if (seg[2] === 'multipart') {
      const key = cles.o(g, f.id);
      if (seg.length === 3 && methode === 'POST') {
        const mp = await env.FICHIERS.createMultipartUpload(key, { httpMetadata: { contentType: f.mime } });
        return json({ uploadId: mp.uploadId });
      }
      const mp = env.FICHIERS.resumeMultipartUpload(key, seg[3]);
      if (seg.length === 5 && methode === 'PUT') {
        const part = await mp.uploadPart(Number(seg[4]), request.body);
        return json(part);
      }
      if (seg[4] === 'complete' && methode === 'POST') {
        const { parts } = await request.json();
        await mp.complete(parts);
        return json({ ok: true });
      }
      if (seg[4] === 'abort' && methode === 'POST') {
        await mp.abort();
        return json({ ok: true });
      }
    }

    // Fichier complet : on le rend visible
    if (seg[2] === 'filigrane' && methode === 'POST') {
      await env.DB.prepare('UPDATE fichiers SET filigrane_ok = 1 WHERE id = ?').bind(f.id).run();
      return json({ ok: true });
    }
    if (seg[2] === 'pret' && methode === 'POST') {
      const c = await request.json().catch(() => ({}));
      const head = await env.FICHIERS.head(cles.o(g, f.id));
      if (!head || head.size !== f.taille) return erreur('Le fichier envoyé est incomplet.', 409);
      await env.DB.prepare('UPDATE fichiers SET pret = 1, taille_web = ?, crc_web = ? WHERE id = ?')
        .bind(Number(c.taille_web) || 0, Number(c.crc_web) >>> 0, f.id).run();
      return json({ ok: true });
    }
  }

  return erreur('Route inconnue.', 404);
}

async function supprimerGalerie(env, id) {
  let curseur;
  do {
    const liste = await env.FICHIERS.list({ prefix: `g/${id}/`, cursor: curseur, limit: 1000 });
    if (liste.objects.length) await env.FICHIERS.delete(liste.objects.map((o) => o.key));
    curseur = liste.truncated ? liste.cursor : undefined;
  } while (curseur);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM fichiers WHERE galerie_id = ?').bind(id),
    env.DB.prepare('DELETE FROM selections WHERE galerie_id = ?').bind(id),
    env.DB.prepare('DELETE FROM activite WHERE galerie_id = ?').bind(id),
    env.DB.prepare('DELETE FROM commentaires WHERE galerie_id = ?').bind(id),
    env.DB.prepare('DELETE FROM galeries WHERE id = ?').bind(id),
  ]);
}

// ---------- Tâche quotidienne ----------
async function menage(env) {
  const maintenant = Date.now();
  const delai = Number(env.DELAI_SUPPRESSION_JOURS || 7) * JOUR;

  // Rappel 7 jours avant l'expiration
  const bientot = (await env.DB.prepare(
    'SELECT * FROM galeries WHERE archivee = 0 AND rappel_envoye = 0 AND expire_le BETWEEN ? AND ?'
  ).bind(maintenant, maintenant + 7 * JOUR).all()).results;
  if (bientot.length) {
    const lignes = bientot.map((g) => `<li><strong>${echapper(g.client || '')} ${echapper(g.titre)}</strong> : expire le ${new Date(g.expire_le).toLocaleDateString('fr-FR')}</li>`).join('');
    await envoyerEmail(env, `${bientot.length} galerie(s) expirent bientôt`,
      `<p>Ces galeries expirent dans moins de 7 jours :</p><ul>${lignes}</ul><p>Pour les garder, clique sur « Prolonger » ou « Archiver » dans <a href="${env.SITE_URL}/admin">l'admin</a>.</p>`);
    await env.DB.batch(bientot.map((g) => env.DB.prepare('UPDATE galeries SET rappel_envoye = 1 WHERE id = ?').bind(g.id)));
  }

  // Suppression définitive après le délai de grâce
  const perimees = (await env.DB.prepare('SELECT id FROM galeries WHERE archivee = 0 AND expire_le < ?')
    .bind(maintenant - delai).all()).results;
  for (const g of perimees) await supprimerGalerie(env, g.id);

  // Envois abandonnés depuis plus d'un jour
  const orphelins = (await env.DB.prepare('SELECT id, galerie_id FROM fichiers WHERE pret = 0 AND cree_le < ?')
    .bind(maintenant - JOUR).all()).results;
  for (const f of orphelins) {
    await env.FICHIERS.delete(['o', 'w', 't', 'm', 'n'].map((v) => cles[v](f.galerie_id, f.id)));
    await env.DB.prepare('DELETE FROM fichiers WHERE id = ?').bind(f.id).run();
  }
}

// ---------- Statistiques ----------
async function statistiques(env, gid) {
  const q = (sql) => env.DB.prepare(sql).bind(gid);
  const [base, appareils, top] = await env.DB.batch([
    q(`SELECT
        SUM(quoi = 'ouverture') AS ouvertures,
        COUNT(DISTINCT CASE WHEN quoi = 'ouverture' AND instr(detail, '|') > 0 THEN substr(detail, 1, instr(detail, '|') - 1) END) AS visiteurs,
        MAX(CASE WHEN quoi = 'ouverture' THEN cree_le END) AS derniere_ouverture,
        SUM(quoi = 'zip') AS zips,
        SUM(quoi = 'telechargement') AS unitaires,
        SUM(quoi = 'selection') AS selections,
        SUM(quoi = 'commentaire') AS commentaires
      FROM activite WHERE galerie_id = ?`),
    q(`SELECT substr(detail, instr(detail, '|') + 1) AS appareil, COUNT(*) AS n FROM activite
      WHERE galerie_id = ? AND quoi = 'ouverture' AND instr(detail, '|') > 0 GROUP BY appareil ORDER BY n DESC`),
    q(`SELECT detail AS nom, COUNT(*) AS n FROM activite WHERE galerie_id = ? AND quoi = 'telechargement' AND detail != ''
      GROUP BY detail ORDER BY n DESC LIMIT 5`),
  ]);
  return { ...base.results[0], appareils: appareils.results, top: top.results };
}

// ---------- Page de partage d'une photo (réseaux sociaux) ----------
async function pagePartage(env, request, gid, fid) {
  const g = await chargerGalerie(env, gid);
  const f = g && await env.DB.prepare('SELECT * FROM fichiers WHERE id = ? AND galerie_id = ? AND pret = 1 AND type = ?').bind(fid, g.id, 'photo').first();
  if (!g || !f || !g.partage || etatGalerie(g) === 'expiree') return page(env, request, 'introuvable.html', { TITRE: 'Photo introuvable' });
  const img = `${env.SITE_URL}/s/${g.id}/${f.id}/img`;
  return page(env, request, 'partage.html', {
    TITRE: echapper(g.client ? `${g.client} · ${g.titre}` : g.titre),
    CLIENT: echapper(g.client || ''),
    IMG: img,
    IMG_REL: `/s/${g.id}/${f.id}/img`,
    URL: `${env.SITE_URL}/s/${g.id}/${f.id}`,
    LARGEUR: String(f.largeur || 1600),
    HAUTEUR: String(f.hauteur || 1067),
  });
}

// ---------- Profils d'entreprise ----------
const CHAMPS_PROFIL = { nom: 140, contact: 140, email: 200, telephone: 40, site: 300, notes: 2000 };

function lireProfil(c, base = {}) {
  const p = {};
  for (const [k, max] of Object.entries(CHAMPS_PROFIL)) {
    if (k in c) p[k] = String(c[k] ?? '').trim().slice(0, max);
    else if (k in base) p[k] = base[k];
  }
  return p;
}

async function apiProfils(env, request, seg, methode) {
  // Liste
  if (!seg.length && methode === 'GET') {
    const profils = (await env.DB.prepare(`SELECT p.*, (SELECT COUNT(*) FROM galeries g WHERE g.profil_id = p.id) AS nb_galeries
      FROM profils p ORDER BY p.nom COLLATE NOCASE`).all()).results;
    return json({ profils });
  }
  // Création, vide ou à partir d'une galerie existante (reprend son client et son logo)
  if (!seg.length && methode === 'POST') {
    const c = await request.json().catch(() => ({}));
    const g = c.depuis_galerie ? await chargerGalerie(env, c.depuis_galerie) : null;
    const p = lireProfil(c, g ? { nom: g.client || g.titre } : {});
    if (!p.nom) return erreur('Donne un nom à l\'entreprise.');
    const id = `${slugifier(p.nom) || 'profil'}-${idAleatoire(6)}`;
    let logo = null, banniere = null;
    if (g?.logo_key) {
      const obj = await env.FICHIERS.get(g.logo_key);
      if (obj) { logo = cles.profil(id, 'logo'); await env.FICHIERS.put(logo, obj.body, { httpMetadata: obj.httpMetadata }); }
    }
    if (g?.banniere_key) {
      const obj = await env.FICHIERS.get(g.banniere_key);
      if (obj) { banniere = cles.profil(id, 'banniere'); await env.FICHIERS.put(banniere, obj.body, { httpMetadata: obj.httpMetadata }); }
    }
    await env.DB.prepare(`INSERT INTO profils (id, nom, contact, email, telephone, site, notes, logo_key, banniere_key, cree_le)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, p.nom, p.contact || '', p.email || '', p.telephone || '', p.site || '', p.notes || '', logo, banniere, Date.now()).run();
    if (g) await env.DB.prepare('UPDATE galeries SET profil_id = ? WHERE id = ?').bind(id, g.id).run();
    return json({ id });
  }
  if (!seg[0]) return null;
  const p = await env.DB.prepare('SELECT * FROM profils WHERE id = ?').bind(seg[0]).first();
  if (!p) return erreur('Profil introuvable.', 404);

  if (seg.length === 1 && methode === 'GET') {
    const galeries = (await env.DB.prepare(`SELECT g.id, g.titre, g.archivee, g.expire_le, g.cree_le, g.vues,
        (SELECT COUNT(*) FROM fichiers f WHERE f.galerie_id = g.id AND f.pret = 1) AS nb
      FROM galeries g WHERE g.profil_id = ? ORDER BY g.cree_le DESC`).bind(p.id).all()).results;
    return json({ profil: p, galeries: galeries.map((g) => ({ ...g, etat: etatGalerie(g) })) });
  }
  if (seg.length === 1 && methode === 'PATCH') {
    const c = await request.json().catch(() => ({}));
    const maj = lireProfil(c);
    if ('nom' in maj && !maj.nom) delete maj.nom;
    const champs = Object.keys(maj);
    if (champs.length) {
      await env.DB.prepare(`UPDATE profils SET ${champs.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`)
        .bind(...champs.map((k) => maj[k]), p.id).run();
    }
    // Le nom affiché sur les galeries suit celui du profil.
    if (maj.nom && maj.nom !== p.nom) {
      await env.DB.prepare('UPDATE galeries SET client = ? WHERE profil_id = ? AND client = ?').bind(maj.nom, p.id, p.nom).run();
    }
    return json({ ok: true });
  }
  if (seg.length === 1 && methode === 'DELETE') {
    // Les galeries gardent leur nom de client mais perdent le logo et la bannière du profil.
    await env.FICHIERS.delete([cles.profil(p.id, 'logo'), cles.profil(p.id, 'banniere')]);
    await env.DB.prepare('UPDATE galeries SET profil_id = NULL WHERE profil_id = ?').bind(p.id).run();
    await env.DB.prepare('DELETE FROM profils WHERE id = ?').bind(p.id).run();
    return json({ ok: true });
  }
  if (seg.length === 2 && ['logo', 'banniere'].includes(seg[1])) {
    const quoi = seg[1], col = `${quoi}_key`, cle = cles.profil(p.id, quoi);
    if (methode === 'GET') return servirImage(env, p[col]);
    if (methode === 'PUT') {
      await env.FICHIERS.put(cle, request.body, { httpMetadata: { contentType: request.headers.get('content-type') || 'image/jpeg' } });
      await env.DB.prepare(`UPDATE profils SET ${col} = ? WHERE id = ?`).bind(cle, p.id).run();
      return json({ ok: true });
    }
    if (methode === 'DELETE') {
      await env.FICHIERS.delete(cle);
      await env.DB.prepare(`UPDATE profils SET ${col} = NULL WHERE id = ?`).bind(p.id).run();
      return json({ ok: true });
    }
  }
  return null;
}

// ---------- Routeur ----------
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const p = url.pathname;
    try {
      if (p.startsWith('/api/admin/')) return await apiAdmin(env, ctx, request, p.slice('/api/admin/'.length));
      if (p === '/admin' || p === '/admin/') return await page(env, request, 'admin.html');

      // Pages et API d'une galerie
      let m = p.match(/^\/g\/([a-z0-9-]+)\/?$/);
      if (m && request.method === 'GET') return await pageGalerie(env, request, m[1]);

      m = p.match(/^\/g\/([a-z0-9-]+)\/acces$/);
      if (m && request.method === 'POST') {
        const g = await chargerGalerie(env, m[1]);
        if (!g) return new Response('Introuvable', { status: 404 });
        const form = await request.formData();
        if (g.mot_de_passe && egal(String(form.get('mot_de_passe') || '').trim(), g.mot_de_passe)) {
          const v = await jeton(env, `galerie|${g.id}|${g.mot_de_passe}`, 30 * JOUR);
          return new Response(null, { status: 303, headers: { location: `/g/${g.id}`, 'set-cookie': cookie(`g_${g.id}`, v, 30 * 86400) } });
        }
        await new Promise((r) => setTimeout(r, 800));
        return new Response(null, { status: 303, headers: { location: `/g/${g.id}?erreur` } });
      }

      // Partage public d'une photo, si la galerie l'autorise
      m = p.match(/^\/s\/([a-z0-9-]+)\/([a-z0-9]+)(\/img)?$/);
      if (m && request.method === 'GET') {
        if (!m[3]) return await pagePartage(env, request, m[1], m[2]);
        const g = await chargerGalerie(env, m[1]);
        const photo = g && await env.DB.prepare('SELECT id FROM fichiers WHERE id = ? AND galerie_id = ? AND type = ?').bind(m[2], g.id, 'photo').first();
        if (!photo || !g.partage || etatGalerie(g) === 'expiree') return new Response('Introuvable', { status: 404 });
        const r = await servirFichier(env, request, g, m[2], 'w', false, false);
        if (r.ok) r.headers.set('cache-control', 'public, max-age=3600');
        return r;
      }

      m = p.match(/^\/(api\/g|f|zip)\/([a-z0-9-]+)(?:\/(.*))?$/);
      if (m) {
        const g = await chargerGalerie(env, m[2]);
        if (!g) return erreur('Galerie introuvable.', 404);
        const reste = m[3] || '';
        // Le logo et la vignette de couverture restent visibles pour l'aperçu du lien.
        const public_ = m[1] === 'f' && (reste === 'logo' || (!g.mot_de_passe && (reste === 'banniere' || reste === `${g.couverture_id}/t`)));
        const acces = public_ ? { ok: true, admin: false } : await accesClient(env, request, g);
        if (!acces.ok) return erreur(acces.raison === 'expiree' ? 'Cette galerie a expiré.' : 'Mot de passe requis.', 403);

        if (m[1] === 'api/g' && !reste && request.method === 'GET') return await apiClient(env, ctx, request, g, acces);
        if (m[1] === 'api/g' && reste === 'selection' && request.method === 'POST') return await envoyerSelection(env, ctx, request, g);
        if (m[1] === 'api/g' && reste === 'commentaires' && request.method === 'POST') return await ajouterCommentaire(env, ctx, request, g);
        if (m[1] === 'api/g' && reste === 'telechargement' && request.method === 'POST') {
          if (!acces.admin) {
            await journal(env, g.id, 'telechargement', String((await request.json().catch(() => ({}))).nom || '').slice(0, 200));
            await notifier(env, ctx, g, 'téléchargement');
          }
          return json({ ok: true });
        }
        if (m[1] === 'zip' && request.method === 'POST') return await zip(env, ctx, request, g);
        if (m[1] === 'f' && reste === 'logo') return await servirImage(env, sourceLogo(g), 'public, max-age=300');
        if (m[1] === 'f' && reste === 'banniere') return await servirImage(env, sourceBanniere(g), g.mot_de_passe ? 'private, max-age=300' : 'public, max-age=300');
        const mf = reste.match(/^([a-z0-9]+)\/(o|w|t)$/);
        if (m[1] === 'f' && mf) return await servirFichier(env, request, g, mf[1], mf[2], url.searchParams.has('dl'), acces.admin);
        return erreur('Route inconnue.', 404);
      }

      if (p === '/') return Response.redirect('https://weboagency.fr', 302);
      return await env.ASSETS.fetch(request);
    } catch (e) {
      console.error(e);
      return erreur('Erreur serveur : ' + (e.message || e), 500);
    }
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil(menage(env));
  },
};
