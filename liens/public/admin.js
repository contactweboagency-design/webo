// Admin des pages de liens : liste, éditeur avec aperçu en direct, statistiques.
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pluriel = (n, mot) => `${n.toLocaleString('fr-FR')} ${mot}${n > 1 ? 's' : ''}`;
const dateFr = (j) => new Date(`${j}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
const dessin = (trace) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${trace}</svg>`;

const THEMES = [
  ['Webo', '#F4EFE6', '#141210', '#FF4B23', '#FFB03A'], ['Nuit', '#141210', '#2A2623', '#FFB03A', ''],
  ['Bleu', '#2B2BD9', '#F4EFE6', '#C8F04B', ''], ['Forêt', '#F3F1E7', '#2F5239', '#C97B3D', ''],
  ['Océan', '#E4F0F2', '#0E3B4A', '#1C8C9C', ''], ['Argile', '#F7E9E1', '#6B2F22', '#D9735A', ''],
  ['Lilas', '#EFEAF8', '#35254F', '#8E6BD1', ''], ['Neutre', '#FFFFFF', '#1D1D1F', '#E4E4E7', ''],
];
const COULEURS = [['fond', 'Fond'], ['bouton', 'Boutons'], ['accent', 'Mise en avant']];

let page = null, choix = null, site = '', sale = false, ouvertes = new Set(), pages = [];

function toast(texte) {
  $('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = texte; t.setAttribute('role', 'status');
  document.body.append(t);
  setTimeout(() => t.remove(), 3200);
}
async function api(chemin, { method = 'GET', body } = {}) {
  const fichier = body instanceof Blob;
  const res = await fetch(`/api/admin/${chemin}`, {
    method, headers: body ? { 'content-type': fichier ? body.type : 'application/json' } : {},
    body: fichier ? body : body && JSON.stringify(body),
  });
  if (res.status === 401 && chemin !== 'login') { montrerLogin(); throw new Error(page || pages.length ? 'Reconnecte-toi pour continuer.' : ''); }
  if ((res.headers.get('content-type') || '').startsWith('text/html')) return res.text();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.erreur || `Erreur ${res.status}`);
  return data;
}
/** Exécute une action et montre l'erreur éventuelle. */
const essayer = (fn) => async (...a) => { try { return await fn(...a); } catch (e) { if (e.message) toast(e.message); } };

// ---------- Connexion et navigation ----------
function montrerLogin() { $('#vueApp').hidden = true; $('#vueLogin').hidden = false; $('#lId').focus(); }
$('#formLogin').onsubmit = async (e) => {
  e.preventDefault();
  $('#loginErreur').hidden = true;
  try {
    await api('login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
    e.target.reset();
    // Après une session expirée, on garde les modifications en cours.
    if (page && sale) { $('#vueLogin').hidden = true; $('#vueApp').hidden = false; } else await router();
  } catch (err) { $('#loginErreur').textContent = err.message; $('#loginErreur').hidden = false; }
};
$('#btnLogout').onclick = essayer(async () => {
  if (!quitter()) return;
  await api('logout', { method: 'POST' });
  page = null; montrerLogin();
});
const quitter = () => !sale || confirm('Tes modifications ne sont pas enregistrées. Quitter quand même ?');

let hashActuel = location.hash;
async function router() {
  if (location.hash !== hashActuel && !quitter()) { history.replaceState(null, '', hashActuel || '#'); return; }
  hashActuel = location.hash; sale = false;
  const id = location.hash.slice(1);
  if (id) {
    const d = await api(`pages/${id}`);
    ({ page, choix, site } = d);
    ouvertes = new Set();
  } else {
    page = null;
    const d = await api('pages');
    ({ pages, site } = d);
  }
  $('#vueLogin').hidden = true; $('#vueApp').hidden = false;
  $('#vueListe').hidden = !!id; $('#vuePage').hidden = !id;
  if (id) { afficherPage(); onglet('liens'); } else afficherListe();
}
addEventListener('hashchange', essayer(router));
addEventListener('beforeunload', (e) => { if (sale) e.preventDefault(); });

// ---------- Liste ----------
const adressePublique = (p) => `${site}${p.accueil ? '' : `/${p.slug}`}`;
const sansProtocole = (u) => u.replace(/^https?:\/\//, '');
function afficherListe() {
  $('#liste').innerHTML = pages.map((p) => {
    const t = p.contenu.theme;
    return `<a class="pcarte" href="#${p.id}">
      <div class="pcarte__haut disp" style="background:${t.accent2 ? `linear-gradient(35deg, ${t.accent2}, ${t.accent})` : t.accent};color:${encre(t.accent)}">${esc(p.contenu.nom)}</div>
      <div class="pcarte__bas"><strong>${esc(sansProtocole(adressePublique(p)))}</strong>
      <span class="etat ${p.publiee ? '' : 'off'}">${p.publiee ? 'En ligne' : 'Brouillon'}</span>
      <span>${pluriel(p.vues, 'visite')} et ${pluriel(p.clics, 'clic')} en 30 jours</span></div></a>`;
  }).join('') || '<div class="vide">Aucune page pour l\'instant. Crée la première.</div>';
}
function encre(hex) {
  const [r, v, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + v * 0.587 + b * 0.114 > 120 ? '#141210' : '#fff';
}
$('#btnNouvelle').onclick = () => {
  $('#nDepuis').innerHTML = '<option value="">Une page vide</option>' + pages.map((p) => `<option value="${p.id}">Copie de ${esc(p.contenu.nom)}</option>`).join('');
  $('#nErreur').hidden = true; $('#formNouvelle').reset(); $('#mNouvelle').hidden = false; $('#nNom').focus();
};
const fermerModale = () => { $('#mNouvelle').hidden = true; $('#btnNouvelle').focus(); };
$('#btnAnnuler').onclick = fermerModale;
$('#mNouvelle').onkeydown = (e) => { if (e.key === 'Escape') fermerModale(); };
$('#formNouvelle').onsubmit = async (e) => {
  e.preventDefault();
  try {
    const { id } = await api('pages', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
    $('#mNouvelle').hidden = true; location.hash = id;
  } catch (err) { $('#nErreur').textContent = err.message; $('#nErreur').hidden = false; }
};

// ---------- Éditeur ----------
let minuteur;
function modifie() {
  sale = true; $('#btnEnregistrer').textContent = 'Enregistrer'; $('#btnEnregistrer').disabled = false;
  clearTimeout(minuteur); minuteur = setTimeout(essayer(apercu), 250);
}
async function apercu() {
  const cadre = $('#cadre'), haut = cadre.contentWindow?.scrollY || 0;
  const source = await api('apercu', { method: 'POST', body: page.contenu });
  cadre.onload = () => cadre.contentWindow.scrollTo(0, haut);
  cadre.srcdoc = source;
}
function afficherEntete() {
  const url = adressePublique(page);
  $('#pNom').textContent = page.contenu.nom;
  $('#pLien').href = url; $('#pLien').textContent = sansProtocole(url);
  $('#pPubliee').checked = page.publiee;
  $('#btnAccueil').hidden = page.accueil;
  $('#btnEnregistrer').disabled = !sale; $('#btnEnregistrer').textContent = sale ? 'Enregistrer' : 'Enregistré';
}
function afficherPage() {
  const c = page.contenu;
  afficherEntete(); afficherLiens(); afficherReseaux(); afficherStyle();
  $('#fNom').value = c.nom; $('#fAccroche').value = c.accroche; $('#fBio').value = c.bio; $('#fSlug').value = page.slug;
  $('#fSite').textContent = `${sansProtocole(site)}/`; $('#fMention').checked = c.mention;
  for (const el of document.querySelectorAll('#o-apparence [data-image]')) champImage(el, c, el.dataset.image, el.dataset.image === 'banniere' ? [1800, 1200] : [400, 400]);
  essayer(apercu)();
}
function onglet(nom) {
  for (const b of document.querySelectorAll('[role=tab]')) {
    const actif = b.id === `tab-${nom}`;
    b.setAttribute('aria-selected', actif); $(`#${b.getAttribute('aria-controls')}`).hidden = !actif;
  }
  if (nom === 'stats') essayer(afficherStats)();
}
for (const b of document.querySelectorAll('[role=tab]')) b.onclick = () => onglet(b.id.slice(4));

$('#btnEnregistrer').onclick = essayer(async () => {
  clearTimeout(minuteur);
  const r = await api(`pages/${page.id}`, { method: 'PUT', body: { slug: page.slug, publiee: page.publiee, contenu: page.contenu } });
  page = r.page; sale = false;
  afficherPage(); toast(page.publiee ? 'Enregistré et en ligne' : 'Enregistré en brouillon');
});
$('#btnCopier').onclick = essayer(async () => { await navigator.clipboard.writeText(adressePublique(page)); toast('Lien copié'); });
$('#pPubliee').onchange = (e) => { page.publiee = e.target.checked; modifie(); };
$('#btnApercu').onclick = (e) => { e.target.textContent = $('#apercu').classList.toggle('ouvert') ? 'Fermer l\'aperçu' : 'Voir l\'aperçu'; };
$('#btnAccueil').onclick = essayer(async () => {
  await api(`pages/${page.id}/accueil`, { method: 'POST' });
  page.accueil = true; afficherEntete(); toast(`Cette page s'ouvre maintenant sur ${sansProtocole(site)}`);
});
$('#btnSupprimer').onclick = essayer(async () => {
  if (!confirm(`Supprimer définitivement la page « ${page.contenu.nom} » et ses statistiques ?`)) return;
  await api(`pages/${page.id}`, { method: 'DELETE' });
  sale = false; location.hash = '';
});

// ---------- Liens ----------
const nouvelId = () => Math.random().toString(36).slice(2, 9);
const ajouter = (l) => { page.contenu.liens.unshift({ id: nouvelId(), actif: true, titre: '', ...l }); afficherLiens(); modifie(); $('#liens input').focus(); };
$('#btnLien').onclick = () => ajouter({ type: 'lien', url: '', sous: '', image: '', icone: '', une: false, format: 'bouton', debut: '', fin: '' });
$('#btnTitre').onclick = () => ajouter({ type: 'titre' });

function deplacer(de, vers) {
  const l = page.contenu.liens;
  if (vers < 0 || vers >= l.length || de === vers) return;
  l.splice(vers, 0, l.splice(de, 1)[0]);
  afficherLiens(); modifie();
}
function infos(l) {
  if (l.type === 'titre') return '';
  return [l.une && 'Mis en avant', l.debut && `à partir du ${dateFr(l.debut)}`, l.fin && `jusqu'au ${dateFr(l.fin)} inclus`].filter(Boolean).join(', ');
}
let glisse = null;
function afficherLiens() {
  const boite = $('#liens'), liens = page.contenu.liens;
  boite.innerHTML = liens.length ? '' : '<div class="vide">Aucun lien. Ajoute le premier : ton site, ta page de contact, ta dernière offre.</div>';
  liens.forEach((l, i) => {
    const el = document.createElement('div'), titre = l.type === 'titre', ouvert = ouvertes.has(l.id);
    el.className = `item${titre ? ' item--titre' : ''}${l.actif ? '' : ' masque'}`;
    el.innerHTML = `<button class="poignee" type="button" draggable="true" aria-hidden="true" tabindex="-1" title="Glisser pour déplacer">⠿</button>
      <div class="item__champs"><input data-k="titre" aria-label="${titre ? 'Titre de section' : 'Texte du lien'}" placeholder="${titre ? 'Titre de section' : 'Texte du lien'}" maxlength="120" value="${esc(l.titre)}">
      ${titre ? '' : `<input data-k="url" aria-label="Adresse du lien" placeholder="Adresse, email ou téléphone" inputmode="url" value="${esc(l.url)}"><span class="item__info">${esc(infos(l))}</span>`}</div>
      <div class="item__outils"><button type="button" data-a="haut" aria-label="Monter"${i ? '' : ' disabled'}>↑</button><button type="button" data-a="bas" aria-label="Descendre"${i < liens.length - 1 ? '' : ' disabled'}>↓</button>
      <button type="button" data-a="actif">${l.actif ? 'Masquer' : 'Afficher'}</button>${titre ? '' : `<button type="button" data-a="plus" aria-expanded="${ouvert}">Options</button>`}<button type="button" data-a="suppr" aria-label="Supprimer">✕</button></div>`;
    el.oninput = (e) => {
      const k = e.target.dataset.k; if (!k) return;
      l[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      if (!titre) $('.item__info', el).textContent = infos(l);
      modifie();
    };
    const actions = {
      haut: () => { deplacer(i, i - 1); $(`#liens .item:nth-child(${i}) [data-a=haut]`)?.focus(); },
      bas: () => { deplacer(i, i + 1); $(`#liens .item:nth-child(${i + 2}) [data-a=bas]`)?.focus(); },
      actif: () => { l.actif = !l.actif; afficherLiens(); modifie(); },
      plus: () => { if (!ouvertes.delete(l.id)) ouvertes.add(l.id); afficherLiens(); $(`#liens .item:nth-child(${i + 1}) [data-a=plus]`).focus(); },
      suppr: () => { if (!l.titre || confirm(`Supprimer « ${l.titre} » ?`)) { liens.splice(i, 1); afficherLiens(); modifie(); } },
    };
    el.onclick = (e) => actions[e.target.dataset.a]?.();
    const p = $('.poignee', el);
    p.ondragstart = (e) => { glisse = i; el.classList.add('glisse'); e.dataTransfer.setData('text/plain', ''); e.dataTransfer.setDragImage(el, 20, 20); };
    p.ondragend = () => { glisse = null; afficherLiens(); };
    el.ondragover = (e) => { if (glisse !== null) { e.preventDefault(); el.classList.add('cible'); } };
    el.ondragleave = () => el.classList.remove('cible');
    el.ondrop = (e) => { e.preventDefault(); if (glisse !== null) deplacer(glisse, glisse < i ? i - 1 : i); };
    if (ouvert && !titre) el.append(options(l));
    boite.append(el);
  });
}
function options(l) {
  const d = document.createElement('div');
  d.className = 'item__plus';
  d.innerHTML = `<label class="case"><input type="checkbox" data-k="une"${l.une ? ' checked' : ''}> Mettre en avant (grand bouton coloré)</label>
    <div class="champ"><label for="m-${l.id}">Format</label><select id="m-${l.id}" data-k="format">${choix.formats.map(([k, n]) => `<option value="${k}"${k === l.format ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="champ"><label for="s-${l.id}">Texte secondaire</label><input id="s-${l.id}" data-k="sous" maxlength="160" value="${esc(l.sous)}"></div>
    <div class="grille2"><div class="champ"><label for="d-${l.id}">Afficher à partir du</label><input id="d-${l.id}" type="date" data-k="debut" value="${l.debut}"></div>
    <div class="champ"><label for="f-${l.id}">Masquer après le</label><input id="f-${l.id}" type="date" data-k="fin" value="${l.fin}"></div></div>
    <div class="champ"><span class="etiquette">Image</span><div class="zone-image"></div></div>
    <div class="champ"><span class="etiquette">Ou une icône</span><div class="icones">${[['', 'Aucune', ''], ...choix.icones].map(([k, nom, trace]) =>
      `<button type="button" data-icone="${k}" aria-pressed="${l.icone === k}" title="${nom}" aria-label="${nom}">${trace ? dessin(trace) : '✕'}</button>`).join('')}</div></div>`;
  champImage($('.zone-image', d), l, 'image', [800, 450]);
  $('.icones', d).onclick = (e) => {
    const b = e.target.closest('[data-icone]'); if (!b) return;
    l.icone = b.dataset.icone;
    for (const x of d.querySelectorAll('[data-icone]')) x.setAttribute('aria-pressed', x === b);
    modifie();
  };
  return d;
}

// ---------- Images : réduites ici, puis envoyées ----------
async function reduire(fichier, [l, h]) {
  const img = await createImageBitmap(fichier).catch(() => { throw new Error('Cette image ne peut pas être lue. Essaie en JPEG ou en PNG.'); });
  const e = Math.min(1, Math.max(l / img.width, h / img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * e); c.height = Math.round(img.height * e);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  // Safari ne sait pas écrire le WebP et rend un PNG : garder alors la transparence si c'est léger, sinon JPEG.
  let b = await new Promise((r) => c.toBlob(r, 'image/webp', 0.85));
  if (b.size > 900000) b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82));
  return b;
}
function champImage(el, objet, cle, taille) {
  el.className = 'image';
  el.innerHTML = `${objet[cle] ? `<img src="${esc(objet[cle])}" alt="">` : ''}<label class="btn btn--ghost btn--petit">${objet[cle] ? 'Changer' : 'Choisir une image'}<input class="sr-only" type="file" accept="image/*"></label>${objet[cle] ? '<button class="btn btn--petit" type="button">Retirer</button>' : ''}`;
  $('input', el).onchange = essayer(async (e) => {
    const f = e.target.files[0]; if (!f) return;
    objet[cle] = (await api('images', { method: 'POST', body: await reduire(f, taille) })).url;
    champImage(el, objet, cle, taille); modifie();
  });
  const r = $('button', el);
  if (r) r.onclick = () => { objet[cle] = ''; champImage(el, objet, cle, taille); modifie(); };
}

// ---------- Profil et apparence ----------
$('#fNom').oninput = (e) => { page.contenu.nom = e.target.value; $('#pNom').textContent = e.target.value; modifie(); };
$('#fAccroche').oninput = (e) => { page.contenu.accroche = e.target.value; modifie(); };
$('#fBio').oninput = (e) => { page.contenu.bio = e.target.value; modifie(); };
$('#fSlug').oninput = (e) => { page.slug = e.target.value; modifie(); };
$('#fMention').onchange = (e) => { page.contenu.mention = e.target.checked; modifie(); };
$('#fPolice').onchange = (e) => { page.contenu.theme.police = e.target.value; modifie(); };
$('#fForme').onchange = (e) => { page.contenu.theme.forme = e.target.value; modifie(); };
$('#fDisposition').onchange = (e) => { page.contenu.theme.disposition = e.target.value; modifie(); };
$('#fEntete').onchange = (e) => { page.contenu.theme.entete = e.target.value; modifie(); };

function afficherReseaux() {
  const liste = page.contenu.reseaux, nom = Object.fromEntries(choix.reseaux);
  $('#reseaux').innerHTML = liste.map((r, i) => `<div class="reseau"><label for="r-${i}">${nom[r.type]}</label><input id="r-${i}" data-i="${i}" value="${esc(r.url)}" placeholder="${r.type === 'email' ? 'adresse@exemple.fr' : r.type === 'telephone' ? '06 12 34 56 78' : 'Adresse du profil'}"><button class="btn btn--petit" type="button" data-i="${i}" aria-label="Retirer ${nom[r.type]}">✕</button></div>`).join('');
  $('#reseaux').oninput = (e) => { liste[e.target.dataset.i].url = e.target.value; modifie(); };
  $('#reseaux').onclick = (e) => { if (e.target.matches('button')) { liste.splice(e.target.dataset.i, 1); afficherReseaux(); modifie(); } };
  const s = $('#ajoutReseau');
  s.innerHTML = '<option value="">+ Ajouter</option>' + choix.reseaux.filter(([k]) => !liste.some((r) => r.type === k)).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
  s.onchange = () => { liste.push({ type: s.value, url: '' }); afficherReseaux(); $(`#r-${liste.length - 1}`).focus(); };
}
function afficherStyle() {
  const t = page.contenu.theme;
  const liste = (o, v) => o.map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${n}</option>`).join('');
  $('#fPolice').innerHTML = liste(choix.polices, t.police); $('#fForme').innerHTML = liste(choix.formes, t.forme); $('#fEntete').innerHTML = liste(choix.entetes, t.entete); $('#fDisposition').innerHTML = liste(choix.dispositions, t.disposition);
  $('#themes').innerHTML = THEMES.map(([nom, fond, bouton, accent], i) => `<button type="button" data-t="${i}" style="background:${fond};color:${encre(fond)}">${nom}<i style="background:${accent}"></i><i style="background:${bouton}"></i></button>`).join('');
  $('#themes').onclick = (e) => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    const [, fond, bouton, accent, accent2] = THEMES[b.dataset.t];
    Object.assign(t, { fond, bouton, accent, accent2 }); afficherStyle(); modifie();
  };
  $('#couleurs').innerHTML = COULEURS.map(([k, n]) => `<label><input type="color" data-k="${k}" value="${t[k]}">${n}</label>`).join('');
  // Une couleur choisie à la main remplace le dégradé du thème.
  $('#couleurs').oninput = (e) => { t[e.target.dataset.k] = e.target.value; if (e.target.dataset.k === 'accent') t.accent2 = ''; modifie(); };
}

// ---------- Statistiques ----------
$('#periode').onchange = essayer(afficherStats);
async function afficherStats() {
  const s = await api(`pages/${page.id}/stats?jours=${$('#periode').value}`);
  if (!s.vues && !s.clics) { $('#stats').innerHTML = '<div class="vide">Aucune visite sur cette période. Mets le lien dans ta bio et reviens voir ici.</div>'; return; }
  const max = Math.max(1, ...s.serie.map((j) => j.vues));
  const rangs = (titre, l, nom) => `<div class="bloc"><h2>${titre}</h2><div>${l.map((r) => `<div class="rang"><span>${esc(nom(r))}</span><b>${r.n.toLocaleString('fr-FR')}</b><i style="--p:${Math.round((r.n / l[0].n) * 100)}%"></i></div>`).join('') || '<p class="muted">Rien sur cette période.</p>'}</div></div>`;
  $('#stats').innerHTML = `<div class="bloc"><div class="chiffres"><div><b>${s.vues.toLocaleString('fr-FR')}</b>visites</div><div><b>${s.clics.toLocaleString('fr-FR')}</b>clics</div><div><b>${s.vues ? (s.clics / s.vues).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) : 0}</b>clic par visite</div></div>
    <div class="barres" role="img" aria-label="Visites par jour, au plus ${max}">${s.serie.map((j) => `<i style="height:${(j.vues / max) * 100}%" title="${dateFr(j.jour)} : ${pluriel(j.vues, 'visite')}, ${pluriel(j.clics, 'clic')}"></i>`).join('')}</div>
    <div class="axe"><span>${dateFr(s.serie[0].jour)}</span><span>Visites par jour, ${max} au plus</span><span>Aujourd'hui</span></div></div>
    ${rangs('Liens les plus cliqués', s.liens, (r) => r.nom)}<div class="grille2">${rangs('Provenance', s.sources, (r) => r.cle)}${rangs('Appareils', s.appareils, (r) => r.cle)}</div>`;
}

essayer(router)();
