// Page galerie côté client : grille, visionneuse, favoris, sélection, ZIP.
const $ = (s) => document.querySelector(s);
const ID = document.body.dataset.id;
const CLE_FAV = `webo-fav-${ID}`;

let data = null;
let fichiers = [];
let favoris = new Set(JSON.parse(localStorage.getItem(CLE_FAV) || '[]'));
let modeSelection = false;
let choisis = new Set();
let filtreFav = false;
let courant = -1;
let vus = []; // fichiers affichés (après filtre)
let commentaires = [];

// Identifiant anonyme de l'appareil, pour compter les visiteurs uniques.
let visiteur = localStorage.getItem('webo-visiteur');
if (!visiteur) { visiteur = Math.random().toString(36).slice(2, 12); localStorage.setItem('webo-visiteur', visiteur); }
const MENTION = '📸 Photo : Luc Allain · Webo (weboagency.fr)';

const url = (f, v) => `/f/${ID}/${f.id}/${v}`;

function poids(o) {
  if (o >= 1e9) return `${(o / 1e9).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Go`;
  if (o >= 1e6) return `${Math.round(o / 1e6).toLocaleString('fr-FR')} Mo`;
  return `${Math.max(1, Math.round(o / 1e3))} Ko`;
}
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

function toast(texte) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = texte; t.setAttribute('role', 'status');
  document.body.append(t);
  setTimeout(() => t.remove(), 3200);
}

// ---------- Chargement ----------
async function charger() {
  const res = await fetch(`/api/g/${ID}?v=${visiteur}`);
  if (!res.ok) { location.reload(); return; }
  data = await res.json();
  fichiers = data.fichiers;
  commentaires = data.commentaires || [];
  if (data.filigrane) {
    document.body.classList.add('filigrane');
    $('#bandeauFili').hidden = false;
    ['#btnTout', '#btnSelect', '#btnDlFav', '#lbDl'].forEach((s) => { $(s).hidden = true; });
    $('#piedExpire').textContent = '';
  }
  $('#lbPart').hidden = !data.partage;
  favoris = new Set([...favoris].filter((id) => fichiers.some((f) => f.id === id)));

  const photos = fichiers.filter((f) => f.type === 'photo').length;
  const videos = fichiers.length - photos;
  const parts = [];
  if (photos) parts.push(pluriel(photos, 'photo'));
  if (videos) parts.push(pluriel(videos, 'vidéo'));
  if (data.expire_le) {
    const date = new Date(data.expire_le).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    parts.push(`disponible jusqu'au ${date}`);
    if (!data.filigrane) $('#piedExpire').textContent = `Pensez à télécharger vos fichiers avant le ${date}.`;
  }
  $('#meta').textContent = parts.join(' · ');

  $('#logoClient img').onerror = () => { $('#logoClient').hidden = true; };
  if (data.logo) { $('#logoClient img').src = data.logo; $('#logoClient img').alt = data.client || ''; $('#logoClient').hidden = false; }
  const couv = fichiers.find((f) => f.id === data.couverture) || fichiers.find((f) => f.type === 'photo');
  const fond = data.banniere || (couv && url(couv, couv.type === 'photo' ? 'w' : 't'));
  if (fond) {
    const img = new Image();
    img.onload = () => { $('#heroImg').style.backgroundImage = `url(${img.src})`; $('#heroImg').classList.add('ok'); };
    img.src = fond;
  }
  if (!fichiers.length) { $('#vide').textContent = 'Les fichiers arrivent bientôt.'; $('#vide').hidden = false; $('#btnTout').disabled = true; }
  majFavoris();
  afficher();
}

// ---------- Grille justifiée ----------
function afficher() {
  vus = filtreFav ? fichiers.filter((f) => favoris.has(f.id)) : fichiers;
  const grille = $('#grille');
  grille.innerHTML = '';
  grille.classList.toggle('selection', modeSelection);
  $('#vide').hidden = !(filtreFav && !vus.length);
  if (filtreFav && !vus.length) $('#vide').textContent = 'Aucun favori pour l\'instant. Touchez le ♥ d\'une photo pour l\'ajouter.';

  const largeur = grille.clientWidth - parseFloat(getComputedStyle(grille).paddingLeft) * 2;
  const cible = window.innerWidth < 640 ? 150 : 280;
  const ecart = 8;
  let rang = [];
  let somme = 0;
  const vider = (dernier) => {
    if (!rang.length) return;
    const dispo = largeur - ecart * (rang.length - 1);
    let h = dispo / somme;
    if (dernier && h > cible * 1.3) h = cible;
    const div = document.createElement('div');
    div.className = 'rang';
    for (const { f, r } of rang) div.append(tuile(f, Math.floor(r * h), Math.round(h)));
    grille.append(div);
    rang = []; somme = 0;
  };
  for (const f of vus) {
    const r = f.largeur && f.hauteur ? f.largeur / f.hauteur : 1.5;
    rang.push({ f, r: Math.min(Math.max(r, 0.4), 3) });
    somme += rang.at(-1).r;
    if (somme * cible >= largeur) vider(false);
  }
  vider(true);
}

const observateur = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { const img = e.target; img.src = img.dataset.src; observateur.unobserve(img); }
}, { rootMargin: '600px' });

function tuile(f, w, h) {
  const el = document.createElement('div');
  el.className = 'tuile' + (choisis.has(f.id) ? ' choisie' : '');
  el.style.width = `${w}px`; el.style.height = `${h}px`;
  el.tabIndex = 0;
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', f.nom);
  const img = document.createElement('img');
  img.alt = ''; img.decoding = 'async'; img.dataset.src = url(f, 't');
  img.onload = () => img.classList.add('ok');
  observateur.observe(img);
  const coeur = document.createElement('button');
  coeur.type = 'button'; coeur.className = 'tuile__coeur' + (favoris.has(f.id) ? ' on' : '');
  coeur.textContent = favoris.has(f.id) ? '♥' : '♡';
  coeur.setAttribute('aria-label', favoris.has(f.id) ? 'Retirer des favoris' : 'Ajouter aux favoris');
  coeur.onclick = (e) => { e.stopPropagation(); basculerFavori(f.id); };
  const caseEl = document.createElement('span'); caseEl.className = 'tuile__case'; caseEl.textContent = choisis.has(f.id) ? '✓' : '';
  el.append(img, coeur, caseEl);
  if (f.type === 'video') { const b = document.createElement('span'); b.className = 'tuile__video'; b.textContent = '▶ Vidéo'; el.append(b); }
  const nbCom = commentaires.filter((c) => c.fichier_id === f.id).length;
  if (nbCom) { const b = document.createElement('span'); b.className = 'tuile__com'; b.textContent = `💬 ${nbCom}`; el.append(b); }
  const agir = () => {
    if (modeSelection) {
      choisis.has(f.id) ? choisis.delete(f.id) : choisis.add(f.id);
      el.classList.toggle('choisie'); caseEl.textContent = choisis.has(f.id) ? '✓' : '';
      majSelection();
    } else ouvrir(vus.indexOf(f));
  };
  el.onclick = agir;
  el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); agir(); } };
  return el;
}

let delaiResize;
addEventListener('resize', () => { clearTimeout(delaiResize); delaiResize = setTimeout(afficher, 150); });

// ---------- Favoris ----------
function basculerFavori(id) {
  favoris.has(id) ? favoris.delete(id) : favoris.add(id);
  localStorage.setItem(CLE_FAV, JSON.stringify([...favoris]));
  majFavoris();
  if (filtreFav) afficher();
  else document.querySelectorAll('.tuile').forEach((t) => {
    if (t.getAttribute('aria-label') !== fichiers.find((f) => f.id === id)?.nom) return;
    const c = t.querySelector('.tuile__coeur');
    c.classList.toggle('on', favoris.has(id)); c.textContent = favoris.has(id) ? '♥' : '♡';
  });
  if (courant >= 0) majCoeurLb();
}
function majFavoris() {
  $('#nbFav').textContent = favoris.size;
  $('#bandeauFav').hidden = !(filtreFav && favoris.size);
}
$('#btnFav').onclick = () => {
  filtreFav = !filtreFav;
  $('#btnFav').setAttribute('aria-pressed', String(filtreFav));
  majFavoris(); afficher();
};

// ---------- Sélection ----------
function majSelection() {
  $('#nbSel').textContent = `${choisis.size} sélectionné${choisis.size > 1 ? 's' : ''}`;
  $('#btnDlSel').disabled = !choisis.size;
}
function modeSel(on) {
  modeSelection = on; choisis.clear();
  $('#barreNormale').hidden = on; $('#barreSelection').hidden = !on;
  majSelection(); afficher();
}
$('#btnSelect').onclick = () => modeSel(true);
$('#btnSelAnnuler').onclick = () => modeSel(false);
$('#btnSelTout').onclick = () => { vus.forEach((f) => choisis.add(f.id)); majSelection(); afficher(); };
$('#btnDlSel').onclick = () => telecharger(fichiers.filter((f) => choisis.has(f.id)));
$('#btnTout').onclick = () => telecharger(fichiers);
$('#btnDlFav').onclick = () => telecharger(fichiers.filter((f) => favoris.has(f.id)));

// ---------- Téléchargements ----------
function ouvrirModale(id) { $(id).hidden = false; $(id).querySelector('button, input')?.focus(); }
document.querySelectorAll('.modale').forEach((m) => {
  m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-fermer]')) m.hidden = true; });
});

let aTelecharger = [];
function telecharger(liste) {
  if (!liste.length) return;
  aTelecharger = liste;
  const photos = liste.filter((f) => f.type === 'photo');
  const tailleO = liste.reduce((s, f) => s + f.taille, 0);
  const tailleW = liste.reduce((s, f) => s + (f.type === 'photo' && f.taille_web ? f.taille_web : f.taille), 0);
  $('#mQualiteTitre').textContent = liste.length === 1 ? 'Télécharger' : `Télécharger ${liste.length} fichiers`;
  $('#mQualiteInfo').textContent = liste.length > 1 ? 'Les fichiers arrivent dans une seule archive ZIP.' : '';
  $('#poidsO').textContent = poids(tailleO);
  $('#poidsW').textContent = poids(tailleW);
  document.querySelector('.choix[data-v="w"]').hidden = !photos.length;
  document.querySelector('.choix[data-v="w"] span').textContent = photos.length < liste.length
    ? 'Photos allégées pour le web, vidéos en qualité d\'origine'
    : 'Plus léger, idéal pour un site ou les réseaux';
  ouvrirModale('#mQualite');
}
document.querySelectorAll('.choix').forEach((b) => b.onclick = () => {
  $('#mQualite').hidden = true;
  const v = b.dataset.v;
  if (aTelecharger.length === 1) return telechargerUn(aTelecharger[0], v);
  const form = $('#formZip');
  form.action = `/zip/${ID}`;
  form.ids.value = aTelecharger.length === fichiers.length ? '' : aTelecharger.map((f) => f.id).join(',');
  form.v.value = v;
  form.submit();
  toast('Le téléchargement démarre…');
  if (modeSelection) modeSel(false);
});

function telechargerUn(f, v) {
  const a = document.createElement('a');
  a.href = `${url(f, v)}?dl`; a.download = '';
  document.body.append(a); a.click(); a.remove();
  fetch(`/api/g/${ID}/telechargement`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nom: f.nom }) });
}

// ---------- Envoi des favoris ----------
$('#btnEnvoyerFav').onclick = () => {
  $('#envoiInfo').textContent = `${pluriel(favoris.size, 'fichier')} dans votre sélection.`;
  $('#envoiErreur').hidden = true;
  ouvrirModale('#mEnvoi');
};
$('#formEnvoi').onsubmit = async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const bouton = e.target.querySelector('[type=submit]');
  bouton.disabled = true;
  const res = await fetch(`/api/g/${ID}/selection`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ nom: fd.get('nom'), email: fd.get('email'), message: fd.get('message'), ids: [...favoris] }),
  });
  bouton.disabled = false;
  if (res.ok) { $('#mEnvoi').hidden = true; toast('Sélection envoyée, merci !'); }
  else { const r = await res.json().catch(() => ({})); $('#envoiErreur').textContent = r.erreur || 'Envoi impossible, réessayez.'; $('#envoiErreur').hidden = false; }
};

// ---------- Visionneuse ----------
const lb = $('#lb');
function ouvrir(i) {
  courant = i; lb.hidden = false; document.body.style.overflow = 'hidden';
  montrer();
  $('#lbFermer').focus();
}
function fermer() {
  $('#lbPanneau').hidden = true;
  lb.hidden = true; document.body.style.overflow = '';
  $('#lbScene').innerHTML = ''; courant = -1;
  fermerMenu();
}
function montrer() {
  const f = vus[courant];
  const scene = $('#lbScene');
  scene.innerHTML = '';
  fermerMenu();
  if (f.type === 'video' && data.filigrane) {
    const img = document.createElement('img');
    img.alt = f.nom; img.src = url(f, 't');
    const p = document.createElement('p'); p.className = 'lb__info';
    p.textContent = 'Vidéo disponible après règlement.';
    scene.append(img, p);
  } else if (f.type === 'video') {
    const v = document.createElement('video');
    v.src = url(f, 'o'); v.controls = true; v.playsInline = true; v.poster = url(f, 't'); v.preload = 'metadata';
    scene.append(v);
  } else {
    const img = document.createElement('img');
    img.alt = f.nom; img.src = url(f, 'w');
    scene.append(img);
    // Précharge la suivante
    const n = vus[courant + 1];
    if (n && n.type === 'photo') new Image().src = url(n, 'w');
  }
  $('#lbCompteur').textContent = `${courant + 1} / ${vus.length}`;
  $('#lbNom').textContent = f.nom;
  $('#lbPrec').hidden = courant === 0;
  $('#lbSuiv').hidden = courant === vus.length - 1;
  $('#lbPart').hidden = !data.partage || f.type !== 'photo';
  majCoeurLb();
  majCommentaires();
}

// ---------- Commentaires ----------
function majCommentaires() {
  const f = vus[courant]; if (!f) return;
  const liste = commentaires.filter((c) => c.fichier_id === f.id);
  $('#lbNbCom').hidden = !liste.length; $('#lbNbCom').textContent = liste.length;
  const quand = (ms) => new Date(ms).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  $('#coms').innerHTML = '';
  if (!liste.length) $('#coms').innerHTML = '<li class="vide-com">Une retouche à demander, une question sur cette photo ? Écrivez-la ici, le photographe la reçoit directement.</li>';
  for (const c of liste) {
    const li = document.createElement('li');
    const sm = document.createElement('small'); sm.textContent = `${c.nom || 'Client'} · ${quand(c.cree_le)}`;
    li.append(sm, document.createTextNode(c.texte));
    $('#coms').append(li);
  }
}
$('#lbCom').onclick = () => {
  const p = $('#lbPanneau'); p.hidden = !p.hidden;
  if (!p.hidden) { $('#cNom').value = localStorage.getItem('webo-nom') || ''; $('#cTexte').focus(); }
};
$('#lbPanFermer').onclick = () => { $('#lbPanneau').hidden = true; };
$('#formCom').onsubmit = async (e) => {
  e.preventDefault();
  const f = vus[courant];
  const texte = $('#cTexte').value.trim(), nom = $('#cNom').value.trim();
  if (!texte) return;
  const bouton = e.target.querySelector('[type=submit]'); bouton.disabled = true;
  const res = await fetch(`/api/g/${ID}/commentaires`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fichier_id: f.id, texte, nom }) });
  bouton.disabled = false;
  if (!res.ok) { toast('Envoi impossible, réessayez.'); return; }
  const r = await res.json();
  if (nom) localStorage.setItem('webo-nom', nom);
  commentaires.push({ id: r.id, fichier_id: f.id, nom, texte, cree_le: Date.now() });
  $('#cTexte').value = '';
  majCommentaires();
  toast('Commentaire envoyé au photographe');
};

// ---------- Partage ----------
$('#lbPart').onclick = () => {
  const f = vus[courant];
  const lien = `${location.origin}/s/${ID}/${f.id}`;
  $('#pTexteMention').textContent = MENTION;
  $('#pFacebook').href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(lien)}`;
  $('#pLinkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(lien)}`;
  $('#pLien').onclick = async () => { await navigator.clipboard.writeText(lien); toast('Lien copié'); };
  $('#pMention').onclick = async () => { await navigator.clipboard.writeText(MENTION); toast('Mention copiée, à coller sous votre publication'); };
  $('#pNatif').hidden = !navigator.share;
  $('#pNatif').onclick = async () => {
    try {
      // Sur mobile, on partage le fichier image lui-même (Instagram, WhatsApp…) avec la mention.
      const blob = await (await fetch(url(f, 'w'))).blob();
      const fichier = new File([blob], f.nom.replace(/(\.[^.]+)?$/, '.jpg'), { type: 'image/jpeg' });
      if (navigator.canShare?.({ files: [fichier] })) await navigator.share({ files: [fichier], text: MENTION });
      else await navigator.share({ url: lien, text: MENTION });
    } catch (e) { if (e.name !== 'AbortError') toast('Partage impossible, copiez le lien.'); }
  };
  ouvrirModale('#mPartage');
};
function majCoeurLb() {
  const f = vus[courant]; if (!f) return;
  const on = favoris.has(f.id);
  $('#lbFav').classList.toggle('on', on); $('#lbFav').textContent = on ? '♥' : '♡';
  $('#lbFav').setAttribute('aria-label', on ? 'Retirer des favoris' : 'Ajouter aux favoris');
}
const aller = (d) => { const i = courant + d; if (i >= 0 && i < vus.length) { courant = i; montrer(); } };
$('#lbPrec').onclick = () => aller(-1);
$('#lbSuiv').onclick = () => aller(1);
$('#lbFermer').onclick = fermer;
$('#lbFav').onclick = () => basculerFavori(vus[courant].id);

function fermerMenu() { lb.querySelector('.lb__menu')?.remove(); }
$('#lbDl').onclick = () => {
  if (lb.querySelector('.lb__menu')) return fermerMenu();
  const f = vus[courant];
  const menu = document.createElement('div');
  menu.className = 'lb__menu';
  const lien = (v, titre, sous) => {
    const a = document.createElement('a'); a.href = '#';
    a.innerHTML = `${titre}<small>${sous}</small>`;
    a.onclick = (e) => { e.preventDefault(); telechargerUn(f, v); fermerMenu(); };
    return a;
  };
  menu.append(lien('o', 'Pleine qualité', poids(f.taille)));
  if (f.type === 'photo' && f.taille_web) menu.append(lien('w', 'Format web', poids(f.taille_web)));
  lb.append(menu);
};

addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('#mPartage').hidden) { $('#mPartage').hidden = true; return; }
    if (lb.hidden) { document.querySelectorAll('.modale').forEach((m) => (m.hidden = true)); return; }
    if (!$('#lbPanneau').hidden) { $('#lbPanneau').hidden = true; return; }
    fermer();
    return;
  }
  if (lb.hidden || e.target.closest?.('textarea, input')) return;
  if (e.key === 'ArrowLeft') aller(-1);
  if (e.key === 'ArrowRight') aller(1);
});
let x0 = null;
$('#lbScene').addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
$('#lbScene').addEventListener('touchend', (e) => {
  if (x0 === null) return;
  const dx = e.changedTouches[0].clientX - x0;
  if (Math.abs(dx) > 50) aller(dx < 0 ? 1 : -1);
  x0 = null;
});

charger();
