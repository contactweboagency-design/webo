// Admin des signatures : liste, éditeur avec aperçu en direct, copie vers les messageries.
import { MODELES, POLICES, FORMES, ICONES, BANNIERE, PANORAMA, normaliser, rendre, enTexte } from './signature.js';
import { RESEAUX } from './reseaux.js';
import { composer, reduire, charger, couvrir, tracer } from './composer.js';
import { copierSignature, telechargerJson, toast } from './copier.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LIMITE_GMAIL = 10000;
const PALETTES = [
  ['Webo', '#FF4B23', '#F4EFE6', '#141210'], ['Électrique', '#2B2BD9', '#C8F04B', '#141210'], ['Encre', '#141210', '#F4EFE6', '#141210'],
  ['Forêt', '#2F5239', '#F3F1E7', '#1E2B22'], ['Océan', '#0E5A6E', '#E4F0F2', '#12262C'], ['Argile', '#A6452F', '#F7E9E1', '#3A2019'], ['Lilas', '#6A4BB0', '#EFEAF8', '#251B38'],
];

let sig = null, site = '', signatures = [], sale = false, dernier = null;
const vue = { sombre: false, mobile: false, bloquees: false };

async function api(chemin, { method = 'GET', body } = {}) {
  const fichier = body instanceof Blob;
  const res = await fetch(`/api/admin/${chemin}`, {
    method, headers: body ? { 'content-type': fichier ? body.type : 'application/json' } : {},
    body: fichier ? body : body && JSON.stringify(body),
  });
  if (res.status === 401 && chemin !== 'login') { montrerLogin(); throw new Error(sig || signatures.length ? 'Reconnecte-toi pour continuer.' : ''); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.erreur || `Erreur ${res.status}`);
  return data;
}
/** Exécute une action et montre l'erreur éventuelle. */
const essayer = (fn) => async (...a) => { try { return await fn(...a); } catch (e) { if (e.message) toast(e.message); } };

/** Affiche une signature à l'abri des styles de la page, réduite si elle dépasse. */
function montrer(el, html, largeur = 0, hauteur = 0) {
  const racine = el.shadowRoot || el.attachShadow({ mode: 'open' });
  racine.innerHTML = `<div style="all:initial;display:inline-block"><div style="width:max-content;max-width:520px">${html}</div></div>`;
  const b = racine.firstChild;
  for (const a of racine.querySelectorAll('a')) a.tabIndex = -1;
  const e = Math.min(1, largeur ? largeur / b.offsetWidth : 1, hauteur ? hauteur / b.offsetHeight : 1);
  if (e < 1) b.style.zoom = e;
}

// ---------- Connexion et navigation ----------
function montrerLogin() { $('#vueApp').hidden = true; $('#vueLogin').hidden = false; $('#lId').focus(); }
$('#formLogin').onsubmit = async (e) => {
  e.preventDefault();
  $('#loginErreur').hidden = true;
  try {
    await api('login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
    e.target.reset();
    // Après une session expirée, on garde les modifications en cours.
    if (sig && sale) { $('#vueLogin').hidden = true; $('#vueApp').hidden = false; } else await router();
  } catch (err) { $('#loginErreur').textContent = err.message; $('#loginErreur').hidden = false; }
};
const quitter = () => !sale || confirm('Tes modifications ne sont pas enregistrées. Quitter quand même ?');
$('#btnLogout').onclick = essayer(async () => {
  if (!quitter()) return;
  await api('logout', { method: 'POST' });
  sig = null; sale = false; montrerLogin();
});

let hashActuel = location.hash;
async function router() {
  if (location.hash !== hashActuel && !quitter()) { history.replaceState(null, '', hashActuel || '#'); return; }
  hashActuel = location.hash; sale = false;
  const id = location.hash.slice(1);
  const d = await api('signatures');
  ({ signatures, site } = d);
  $('#cibles').innerHTML = [...new Set(signatures.map((s) => s.contenu.cible).filter(Boolean))].map((c) => `<option value="${esc(c)}">`).join('');
  sig = id ? signatures.find((s) => s.id === id) : null;
  if (id && !sig) { location.hash = ''; return; }
  $('#vueLogin').hidden = true; $('#vueApp').hidden = false;
  $('#vueListe').hidden = !!sig; $('#vueSignature').hidden = !sig;
  if (sig) { remplir(); onglet('modele'); } else afficherListe();
}
addEventListener('hashchange', essayer(router));
addEventListener('beforeunload', (e) => { if (sale) e.preventDefault(); });

// ---------- Liste ----------
function afficherListe() {
  $('#liste').innerHTML = signatures.map((s) => `<a class="vignette" href="#${s.id}"><span class="vignette__vue"><span></span></span>
    <span><strong>${esc(s.contenu.titre)}</strong>${esc([s.contenu.cible, `modèle ${MODELES[s.contenu.modele].nom}`].filter(Boolean).join(', '))}</span></a>`).join('')
    || '<div class="vide">Aucune signature pour l\'instant. Crée la première.</div>';
  $$('.vignette__vue').forEach((el, i) => montrer(el.firstChild, rendre(signatures[i].contenu), el.clientWidth - 32, 240));
}
$('#btnNouvelle').onclick = () => {
  $('#nDepuis').innerHTML = '<option value="">Une signature vide</option>' + signatures.map((s) => `<option value="${s.id}">Copie de ${esc(s.contenu.titre)}</option>`).join('');
  $('#nErreur').hidden = true; $('#formNouvelle').reset(); $('#mNouvelle').hidden = false; $('#nTitre').focus();
};
const fermerModale = () => { $('#mNouvelle').hidden = true; $('#btnNouvelle').focus(); };
$('#btnAnnuler').onclick = fermerModale;
$('#mNouvelle').onkeydown = (e) => { if (e.key === 'Escape') fermerModale(); };
$('#formNouvelle').onsubmit = async (e) => {
  e.preventDefault();
  try {
    const { id } = await api('signatures', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
    $('#mNouvelle').hidden = true; location.hash = id;
  } catch (err) { $('#nErreur').textContent = err.message; $('#nErreur').hidden = false; }
};

// ---------- Fichier : sauvegarder une signature avec ses images, ou la reprendre ----------
const ADRESSE_IMAGE = /\/i\/[a-f0-9]{24}\.(?:png|jpg)/g;
$('#btnExporter').onclick = essayer(async () => {
  if (sale) await enregistrer();
  const { titre } = sig.contenu, contenu = JSON.stringify(sig.contenu), images = {};
  for (const url of new Set(contenu.match(ADRESSE_IMAGE))) {
    const blob = await (await fetch(url)).blob();
    images[url] = await new Promise((ok) => { const l = new FileReader(); l.onload = () => ok(l.result); l.readAsDataURL(blob); });
  }
  telechargerJson({ type: 'signature-webo', contenu: JSON.parse(contenu), images }, titre);
});
$('#fImport').onchange = essayer(async (e) => {
  const f = e.target.files[0]; if (!f) return;
  e.target.value = '';
  let d;
  try { d = JSON.parse(await f.text()); } catch { d = null; }
  if (d?.type !== 'signature-webo' || !d.contenu?.titre) throw new Error('Ce fichier n\'est pas une signature exportée depuis cet outil.');
  let contenu = JSON.stringify(d.contenu);
  for (const [ancienne, donnees] of Object.entries(d.images || {})) {
    const [, mime, base64] = donnees.match(/^data:(image\/(?:png|jpeg));base64,(.+)$/) || [];
    if (!mime) throw new Error('Une image du fichier est abîmée. Exporte la signature à nouveau.');
    const { url } = await api('images', { method: 'POST', body: new Blob([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], { type: mime }) });
    contenu = contenu.replaceAll(ancienne, url);
  }
  const { id } = await api('signatures', { method: 'POST', body: { titre: d.contenu.titre, cible: d.contenu.cible } });
  await api(`signatures/${id}`, { method: 'PUT', body: JSON.parse(contenu) });
  location.hash = id;
});

// ---------- Aperçu ----------
let minuteur, tour = 0;
function modifie() {
  sale = true; etatBoutons();
  clearTimeout(minuteur); minuteur = setTimeout(essayer(apercu), 120);
}
function etatBoutons() {
  $('#btnEnregistrer').disabled = !sale;
  $('#btnEnregistrer').textContent = sale ? 'Enregistrer' : 'Enregistré';
}
/** Contenu validé avec des images dessinées sur place : ce que donnera la signature une fois enregistrée. */
async function avecRendus(contenu) {
  const c = normaliser(contenu);
  c.rendus = await composer(c);
  return c;
}
async function apercu() {
  const n = ++tour, c = await avecRendus(sig.contenu);
  if (n !== tour) return;
  dernier = c;
  let html = rendre(c, { sombre: vue.sombre });
  if (vue.bloquees) html = html.replace(/ src="[^"]*"/g, ' src="data:,"');
  $('#mail').className = `mail${vue.sombre ? ' sombre' : ''}${vue.mobile ? ' mobile' : ''}`;
  $('#rendu').hidden = false;
  montrer($('#rendu'), html, $('#rendu').clientWidth);
  // Les adresses d'images définitives ont toujours la même longueur : le compte est juste avant l'enregistrement.
  const final = html.replace(/ src="[^"]*"/g, ` src="${site}/i/${'0'.repeat(24)}.png"`).length;
  const images = [c.rendus.photo, c.rendus.logo, c.rendus.panorama, c.rendus.banniere, ...Object.values(c.rendus.reseaux)].reduce((s, r) => s + (r?.blob.size || 0), 0);
  $('#poids').classList.toggle('trop', final > LIMITE_GMAIL);
  $('#poids').textContent = final > LIMITE_GMAIL
    ? `Trop long pour Gmail : ${final.toLocaleString('fr-FR')} caractères sur ${LIMITE_GMAIL.toLocaleString('fr-FR')}. Retire un réseau, la mention ou la bannière.`
    : `${final.toLocaleString('fr-FR')} caractères sur les ${LIMITE_GMAIL.toLocaleString('fr-FR')} acceptés par Gmail, ${Math.round(images / 1024)} Ko d'images.`;
}
for (const b of $$('[data-vue]')) b.onclick = essayer(async () => {
  vue[b.dataset.vue] = !vue[b.dataset.vue]; b.setAttribute('aria-pressed', vue[b.dataset.vue]);
  await apercu();
});

// ---------- Enregistrer et copier ----------
/** Bloque les réglages le temps de l'envoi, pour ne rien perdre de ce qui serait tapé entre-temps. */
async function enregistrer() {
  $('#reglages').inert = true;
  try { await envoyerTout(); } finally { $('#reglages').inert = false; }
}
async function envoyerTout() {
  clearTimeout(minuteur);
  const id = sig.id, c = await avecRendus(sig.contenu);
  const envoyer = async (r) => (r ? { url: (await api('images', { method: 'POST', body: r.blob })).url, l: r.l, h: r.h } : null);
  const { reseaux, ...grands } = c.rendus;
  const urls = await Promise.all(Object.entries(grands).map(async ([k, r]) => [k, await envoyer(r)]));
  const icones = await Promise.all(Object.entries(reseaux).map(async ([k, r]) => [k, await envoyer(r)]));
  c.rendus = { ...Object.fromEntries(urls), reseaux: Object.fromEntries(icones) };
  const r = await api(`signatures/${id}`, { method: 'PUT', body: c });
  sig = r.signature; sale = false;
  remplir();
}
/** HTML définitif, avec les adresses publiques des images. Enregistre d'abord si besoin. */
async function htmlFinal() {
  if (sale) await enregistrer();
  return rendre(sig.contenu, { base: site });
}
$('#btnEnregistrer').onclick = essayer(async () => { await enregistrer(); toast('Enregistré'); });
$('#btnCopier').onclick = essayer(async () => { await copierSignature(await htmlFinal(), enTexte(sig.contenu)); toast('Signature copiée, il reste à la coller dans ta messagerie'); });
$('#btnCode').onclick = essayer(async () => { await navigator.clipboard.writeText(await htmlFinal()); toast('Code HTML copié'); });
$('#btnLien').onclick = essayer(async () => { if (sale) await enregistrer(); await navigator.clipboard.writeText($('#lienInstaller').href); toast('Lien copié, prêt à envoyer au client'); });
$('#btnSupprimer').onclick = essayer(async () => {
  if (!confirm(`Supprimer définitivement « ${sig.contenu.titre} » ? Les mails déjà envoyés gardent leurs images.`)) return;
  await api(`signatures/${sig.id}`, { method: 'DELETE' });
  sale = false; location.hash = '';
});

// ---------- Champs ----------
const lire = (k) => k.split('.').reduce((o, x) => o[x], sig.contenu);
function ecrire(k, v) { const p = k.split('.'), f = p.pop(); p.reduce((o, x) => o[x], sig.contenu)[f] = v; }
const optionsDe = (liste) => liste.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('');
$('#f9').innerHTML = optionsDe(Object.entries(ICONES));
$('#f13').innerHTML = optionsDe(Object.entries(POLICES).map(([k, v]) => [k, v[0]]));
$('#f12').innerHTML = optionsDe([['', 'Celle du modèle'], ...Object.entries(FORMES)]);

$('#reglages').addEventListener('input', (e) => {
  const k = e.target.dataset.k; if (!k) return;
  ecrire(k, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
  if (k === 'titre') $('#sTitre').textContent = e.target.value;
  if (k === 'banniere.type') visibles();
  if (k === 'photo.forme') champsImages();
  modifie();
});

function visibles() {
  const c = sig.contenu, m = MODELES[c.modele], b = c.banniere.type;
  const si = {
    forme: m.photo && !m.photo.fixe, medaillon: m.photo?.medaillon, panorama: m.panorama,
    banniere: b !== 'aucune', banniereTexte: b === 'texte', banniereImage: b === 'image',
  };
  for (const el of $$('[data-si]')) el.hidden = !si[el.dataset.si];
  $('#etqTitre').textContent = b === 'image' ? 'Texte si l\'image est bloquée' : 'Titre';
}
function remplir() {
  $('#sTitre').textContent = sig.contenu.titre;
  $('#lienInstaller').href = `${site}/s/${sig.id}`;
  for (const el of $$('#reglages [data-k]')) { if (el.type === 'checkbox') el.checked = lire(el.dataset.k); else el.value = lire(el.dataset.k); }
  for (const el of $$('[data-couleur]')) champCouleur(el);
  visibles(); champsImages(); afficherReseaux(); etatBoutons();
  essayer(apercu)();
  if (!$('#o-modele').hidden) essayer(afficherModeles)();
}
function champCouleur(el) {
  const k = el.dataset.couleur, v = lire(k);
  el.className = 'choix-couleur';
  el.innerHTML = `<label><input type="checkbox"${v ? ' checked' : ''}> ${v ? 'Oui' : 'Non'}</label>${v ? `<input type="color" value="${v}" aria-label="Couleur">` : ''}`;
  $('[type=checkbox]', el).onchange = (e) => { ecrire(k, e.target.checked ? (k === 'logo.fond' ? '#FFFFFF' : sig.contenu.couleurs.accent) : ''); champCouleur(el); $('[type=checkbox]', el).focus(); modifie(); };
  const c = $('[type=color]', el);
  if (c) c.oninput = () => { ecrire(k, c.value); modifie(); };
}

// ---------- Onglets, modèles, palettes ----------
function onglet(nom) {
  for (const b of $$('[role=tab]')) {
    const actif = b.id === `tab-${nom}`;
    b.setAttribute('aria-selected', actif); $(`#${b.getAttribute('aria-controls')}`).hidden = !actif;
  }
  if (nom === 'modele') essayer(afficherModeles)();
}
for (const b of $$('[role=tab]')) b.onclick = () => onglet(b.id.slice(4));

/** Les huit modèles, avec le vrai contenu de la signature. */
async function afficherModeles() {
  const rendus = await Promise.all(Object.keys(MODELES).map((modele) => avecRendus({ ...sig.contenu, modele, banniere: {}, mention: '' })));
  $('#modeles').innerHTML = Object.entries(MODELES).map(([k, m]) =>
    `<button type="button" data-modele="${k}" aria-pressed="${k === sig.contenu.modele}"><span><span></span></span><span><strong>${m.nom}</strong>${m.note}</span></button>`).join('');
  $$('#modeles button').forEach((b, i) => { const cadre = b.firstChild; montrer(cadre.firstChild, rendre(rendus[i]), cadre.clientWidth - 20, 132); });
}
$('#modeles').onclick = (e) => {
  const b = e.target.closest('[data-modele]'); if (!b) return;
  sig.contenu.modele = b.dataset.modele;
  for (const x of $$('#modeles button')) x.setAttribute('aria-pressed', x === b);
  visibles(); champsImages(); modifie();
};
$('#palettes').innerHTML = PALETTES.map(([nom, ...c], i) => `<button type="button" data-p="${i}">${c.map((x) => `<i style="background:${x}"></i>`).join('')}${nom}</button>`).join('');
$('#palettes').onclick = (e) => {
  const b = e.target.closest('[data-p]'); if (!b) return;
  const [, accent, fond, texte] = PALETTES[b.dataset.p];
  sig.contenu.couleurs = { accent, fond, texte };
  if (sig.contenu.photo.anneau) sig.contenu.photo.anneau = accent;
  for (const k of ['accent', 'fond', 'texte']) $(`[data-k="couleurs.${k}"]`).value = sig.contenu.couleurs[k];
  champCouleur($('[data-couleur="photo.anneau"]')); modifie();
};

// ---------- Réseaux ----------
function afficherReseaux() {
  const l = sig.contenu.reseaux;
  $('#reseaux').innerHTML = l.map((r, i) => `<div class="reseau"><label for="r${i}">${RESEAUX[r.type][0]}</label><input id="r${i}" data-i="${i}" inputmode="url" value="${esc(r.url)}" placeholder="Adresse du profil">
    <button type="button" data-haut="${i}" aria-label="Monter ${RESEAUX[r.type][0]}"${i ? '' : ' disabled'}>↑</button><button type="button" data-suppr="${i}" aria-label="Retirer ${RESEAUX[r.type][0]}">✕</button></div>`).join('');
  $('#ajoutReseau').innerHTML = optionsDe([['', 'Choisir'], ...Object.entries(RESEAUX).filter(([k]) => !l.some((r) => r.type === k)).map(([k, v]) => [k, v[0]])]);
}
$('#reseaux').oninput = (e) => { sig.contenu.reseaux[e.target.dataset.i].url = e.target.value; modifie(); };
$('#reseaux').onclick = (e) => {
  const { haut, suppr } = e.target.dataset, l = sig.contenu.reseaux;
  if (haut) l.splice(haut - 1, 0, l.splice(haut, 1)[0]); else if (suppr) l.splice(suppr, 1); else return;
  afficherReseaux(); modifie();
};
$('#ajoutReseau').onchange = (e) => {
  sig.contenu.reseaux.push({ type: e.target.value, url: '' });
  afficherReseaux(); $('#reseaux .reseau:last-child input').focus(); modifie();
};

// ---------- Images : choisir, zoomer, déplacer ----------
function champsImages() { for (const el of $$('[data-image]')) essayer(champImage)(el); }
function cadrePour(quoi) {
  if (quoi === 'panorama') return { ...PANORAMA, forme: 'carre' };
  if (quoi === 'banniere') return { ...BANNIERE, forme: 'carre' };
  const p = MODELES[sig.contenu.modele].photo || MODELES.origine.photo;
  return { l: p.l, h: p.h, forme: p.fixe ? p.forme : sig.contenu.photo.forme || p.forme };
}
async function champImage(el) {
  const quoi = el.dataset.image, o = sig.contenu[quoi], src = o.src;
  el.className = 'image';
  const choisir = `<div class="actions"><label class="btn btn--ghost btn--petit">${src ? 'Changer' : 'Choisir une image'}<input class="sr-only" type="file" accept="image/*"></label>${src ? '<button class="btn btn--petit" type="button">Retirer</button>' : ''}</div>`;
  el.innerHTML = !src ? choisir : quoi === 'logo' ? `<img src="${esc(src)}" alt="Logo actuel">${choisir}`
    : `<canvas tabindex="0" role="img" aria-label="Cadrage de l'image. Flèches du clavier pour la déplacer."></canvas><div class="image__outils"><div class="champ"><label for="z-${quoi}">Zoom</label><input id="z-${quoi}" type="range" min="1" max="4" step="0.02" value="${o.zoom}"></div><p class="muted">Fais glisser l'image pour la recadrer.</p>${choisir}</div>`;
  $('[type=file]', el).onchange = essayer(async (e) => {
    const f = e.target.files[0]; if (!f) return;
    const { url } = await api('images', { method: 'POST', body: await reduire(f) });
    Object.assign(o, { src: url }, quoi === 'logo' ? {} : { zoom: 1, x: 0.5, y: 0.5 });
    champImage(el); modifie();
  });
  const retirer = $('button', el);
  if (retirer) retirer.onclick = () => { o.src = ''; champImage(el); modifie(); };
  if (!src || quoi === 'logo') return;

  const cv = $('canvas', el), { l, h, forme } = cadrePour(quoi), img = await charger(src);
  const k = quoi === 'photo' ? 200 / Math.max(l, h) : 0.8;
  cv.width = l * k * 2; cv.height = h * k * 2; cv.style.width = `${l * k}px`;
  const x = cv.getContext('2d');
  const peindre = () => {
    x.setTransform(k * 2, 0, 0, k * 2, 0, 0); x.clearRect(0, 0, l, h);
    x.globalAlpha = 0.3; couvrir(x, img, l, h, o); x.globalAlpha = 1;
    x.save(); tracer(x, forme, l, h); x.clip(); couvrir(x, img, l, h, o); x.restore();
  };
  // Déplacement en points du cadre, ramené à la part d'image qui dépasse.
  const bouger = (dx, dy) => {
    const e = Math.max(l / img.naturalWidth, h / img.naturalHeight) * o.zoom;
    const rx = img.naturalWidth * e - l, ry = img.naturalHeight * e - h;
    if (rx > 0.5) o.x = Math.min(1, Math.max(0, o.x - dx / rx));
    if (ry > 0.5) o.y = Math.min(1, Math.max(0, o.y - dy / ry));
    peindre(); modifie();
  };
  cv.onpointerdown = (e) => cv.setPointerCapture(e.pointerId);
  cv.onpointermove = (e) => { if (cv.hasPointerCapture(e.pointerId)) { const f = l / cv.clientWidth; bouger(e.movementX * f, e.movementY * f); } };
  cv.onkeydown = (e) => { const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key]; if (d) { e.preventDefault(); bouger(...d); } };
  $('[type=range]', el).oninput = (e) => { o.zoom = Number(e.target.value); peindre(); modifie(); };
  peindre();
}

essayer(router)();
