// Admin des galeries : création, envoi des fichiers, réglages, suivi.
const $ = (s, el = document) => el.querySelector(s);
const QUOTA_GRATUIT = 10e9;
const PART = 50 * 1024 * 1024;      // morceaux de 50 Mo pour les gros fichiers
const MAX_SIMPLE = 90 * 1024 * 1024; // en dessous : envoi en une fois

let galeries = [];
let filtre = 'toutes';
let detail = null;

// ---------- Utilitaires ----------
function poids(o) {
  if (o >= 1e9) return `${(o / 1e9).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} Go`;
  if (o >= 1e6) return `${(o / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`;
  return `${Math.max(1, Math.round(o / 1e3))} Ko`;
}
const dateFr = (ms) => new Date(ms).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const heureFr = (ms) => new Date(ms).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

function toast(texte) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = texte; t.setAttribute('role', 'status');
  document.body.append(t);
  setTimeout(() => t.remove(), 3000);
}

async function api(chemin, options = {}) {
  const res = await fetch(`/api/admin/${chemin}`, {
    ...options,
    headers: options.body && !(options.body instanceof Blob) ? { 'content-type': 'application/json' } : {},
    body: options.body && !(options.body instanceof Blob) ? JSON.stringify(options.body) : options.body,
  });
  if (res.status === 401 && chemin !== 'login') { montrerLogin(); throw new Error('Non connecté'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.erreur || `Erreur ${res.status}`);
  return data;
}

function joursRestants(g) {
  return Math.ceil((g.expire_le - Date.now()) / 86400000);
}
function texteEtat(g) {
  if (g.etat === 'archivee') return 'Archivée, n\'expire jamais';
  if (g.etat === 'expiree') return `Expirée le ${dateFr(g.expire_le)}, supprimée 7 jours après`;
  const j = joursRestants(g);
  return `En ligne jusqu'au ${dateFr(g.expire_le)} (${pluriel(j, 'jour')})`;
}

// ---------- Connexion ----------
function montrerLogin() {
  $('#vueApp').hidden = true; $('#vueLogin').hidden = false; $('#lId').focus();
}
$('#formLogin').onsubmit = async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  try {
    await api('login', { method: 'POST', body: { identifiant: fd.get('identifiant'), mot_de_passe: fd.get('mot_de_passe') } });
    $('#vueLogin').hidden = true;
    route();
  } catch (err) {
    $('#loginErreur').textContent = err.message; $('#loginErreur').hidden = false;
  }
};
$('#btnLogout').onclick = async () => { await api('logout', { method: 'POST' }); montrerLogin(); };

// ---------- Navigation ----------
addEventListener('hashchange', route);
async function route() {
  const id = location.hash.slice(1);
  try {
    if (id) await ouvrirDetail(id);
    else await ouvrirListe();
    $('#vueApp').hidden = false;
  } catch (e) {
    if (e.message !== 'Non connecté') toast(e.message);
  }
}

// ---------- Liste ----------
async function ouvrirListe() {
  const data = await api('galeries');
  galeries = data.galeries;
  majJauge(data.total);
  $('#vueDetail').hidden = true; $('#vueListe').hidden = false;
  detail = null;
  afficherListe();
}
function majJauge(total) {
  $('#jaugeRemplie').style.width = `${Math.min(100, (total / QUOTA_GRATUIT) * 100)}%`;
  $('#jaugeTexte').textContent = `${poids(total)} / 10 Go gratuits`;
}
function afficherListe() {
  const liste = $('#liste');
  const vues = galeries.filter((g) => filtre === 'toutes' || g.etat === filtre);
  if (!vues.length) {
    liste.innerHTML = `<p class="vide-liste muted">${galeries.length ? 'Aucune galerie ici.' : 'Aucune galerie. Crée la première avec « Nouvelle galerie ».'}</p>`;
    return;
  }
  liste.innerHTML = vues.map((g) => {
    const couv = g.couverture ? `/f/${g.id}/${g.couverture}/t` : '';
    let badge = '<span class="badge">En ligne</span>';
    if (g.etat === 'archivee') badge = '<span class="badge badge--archivee">Archivée</span>';
    else if (g.etat === 'expiree') badge = '<span class="badge badge--expiree">Expirée</span>';
    else if (joursRestants(g) <= 7) badge = `<span class="badge badge--alerte">Expire dans ${pluriel(joursRestants(g), 'jour')}</span>`;
    return `<a class="gcarte" href="#${esc(g.id)}">
      <div class="gcarte__img" data-couv="${esc(couv)}" data-id="${esc(g.id)}">${badge}${g.nb_selections ? `<span class="pastille">${pluriel(g.nb_selections, 'sélection')}</span>` : ''}</div>
      <div class="gcarte__corps">
        <strong>${esc(g.titre)}</strong>
        <span>${esc(g.client || 'Sans client')}</span>
        <span>${pluriel(g.nb, 'fichier')} · ${poids(g.poids)} · ${pluriel(g.vues, 'vue')}</span>
      </div></a>`;
  }).join('');
  // Couverture : la première vignette si aucune n'est choisie
  liste.querySelectorAll('.gcarte__img').forEach(async (el) => {
    if (el.dataset.couv) { el.style.backgroundImage = `url(${el.dataset.couv})`; return; }
  });
}
document.querySelectorAll('.filtre').forEach((b) => b.onclick = () => {
  filtre = b.dataset.f;
  document.querySelectorAll('.filtre').forEach((x) => x.classList.toggle('on', x === b));
  afficherListe();
});

// ---------- Nouvelle galerie ----------
document.querySelectorAll('.modale').forEach((m) => m.addEventListener('click', (e) => {
  if (e.target === m || e.target.closest('[data-fermer]')) m.hidden = true;
}));
$('#btnNouvelle').onclick = () => { $('#formNouvelle').reset(); $('#mNouvelle').hidden = false; $('#nTitre').focus(); };
$('#formNouvelle').onsubmit = async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  try {
    const { id } = await api('galeries', { method: 'POST', body: {
      titre: fd.get('titre'), client: fd.get('client'), mot_de_passe: fd.get('mot_de_passe'),
      notifier: fd.has('notifier'), archivee: fd.has('archivee'),
    } });
    $('#mNouvelle').hidden = true;
    location.hash = id;
  } catch (err) { toast(err.message); }
};

// ---------- Détail ----------
const lienClient = (g) => `${location.origin}/g/${g.id}`;

async function ouvrirDetail(id) {
  const data = await api(`galeries/${id}`);
  detail = data;
  api('galeries').then((l) => majJauge(l.total)).catch(() => {});
  const g = data.galerie;
  $('#vueListe').hidden = true; $('#vueDetail').hidden = false;
  $('#dClient').textContent = g.client || 'Sans client';
  $('#dTitre').textContent = g.titre;
  $('#dEtat').textContent = texteEtat(g);
  $('#dLien').textContent = lienClient(g);
  $('#dVoir').href = lienClient(g);
  $('#dMdpInfo').innerHTML = g.mot_de_passe ? `Mot de passe : <strong>${esc(g.mot_de_passe)}</strong>` : '<span class="muted">Accès par lien seul</span>';
  $('#dExpire').textContent = texteEtat(g);
  $('#btnProlonger').hidden = !!g.archivee;

  const f = $('#formReglages');
  f.titre.value = g.titre; f.client.value = g.client; f.mot_de_passe.value = g.mot_de_passe || '';
  f.notifier.checked = !!g.notifier; f.archivee.checked = !!g.archivee;

  $('#logoApercu').innerHTML = g.logo_key ? `<img src="/f/${g.id}/logo?${Date.now()}" alt="Logo">` : '<span class="muted">Aucun logo</span>';
  $('#btnLogoSuppr').hidden = !g.logo_key;

  afficherFichiers();
  afficherSelections();
  const nbZip = data.activite.filter((a) => a.quoi === 'zip').length;
  $('#dStats').textContent = `${pluriel(g.vues, 'ouverture')} · ${pluriel(nbZip + data.activite.filter((a) => a.quoi === 'telechargement').length, 'téléchargement')}`;
  const libelles = { creation: 'Galerie créée', ouverture: 'Ouverture par le client', zip: 'Téléchargement ZIP', telechargement: 'Téléchargement', selection: 'Sélection reçue', prolongation: 'Prolongée de 90 jours' };
  $('#activite').innerHTML = data.activite.map((a) =>
    `<li><span>${esc(libelles[a.quoi] || a.quoi)}${a.detail ? ` <span class="muted">· ${esc(a.detail)}</span>` : ''}</span><time>${heureFr(a.cree_le)}</time></li>`).join('');
  scrollTo(0, 0);
}

function afficherFichiers() {
  const { galerie: g, fichiers } = detail;
  const prets = fichiers.filter((f) => f.pret);
  const total = prets.reduce((s, f) => s + f.taille + f.taille_web, 0);
  $('#dCompte').textContent = `${pluriel(prets.filter((f) => f.type === 'photo').length, 'photo')}, ${pluriel(prets.filter((f) => f.type === 'video').length, 'vidéo')} · ${poids(total)}`;
  const couv = g.couverture_id || prets.find((f) => f.type === 'photo')?.id;
  const box = $('#fichiers');
  box.innerHTML = '';
  for (const f of prets) {
    const el = document.createElement('div');
    el.className = 'fcarte';
    el.innerHTML = `<img loading="lazy" src="/f/${g.id}/${f.id}/t" alt="">
      ${f.id === couv ? '<span class="tag">Couverture</span>' : ''}
      ${f.type === 'video' ? '<span class="tag tag--video">Vidéo</span>' : ''}
      <div class="fcarte__outils">
        ${f.id !== couv ? '<button type="button" data-a="couv">Couverture</button>' : ''}
        <button type="button" data-a="suppr" aria-label="Supprimer ${esc(f.nom)}">✕</button>
      </div>
      <div class="fcarte__info"><b title="${esc(f.nom)}">${esc(f.nom)}</b><span class="muted">${poids(f.taille)}</span></div>`;
    el.querySelector('[data-a="suppr"]').onclick = async () => {
      if (!confirm(`Supprimer « ${f.nom} » ?`)) return;
      await api(`fichiers/${f.id}`, { method: 'DELETE' });
      detail.fichiers = detail.fichiers.filter((x) => x.id !== f.id);
      if (detail.galerie.couverture_id === f.id) detail.galerie.couverture_id = null;
      afficherFichiers();
    };
    const bc = el.querySelector('[data-a="couv"]');
    if (bc) bc.onclick = async () => {
      await api(`galeries/${g.id}`, { method: 'PATCH', body: { couverture_id: f.id } });
      detail.galerie.couverture_id = f.id; afficherFichiers(); toast('Couverture changée');
    };
    box.append(el);
  }
  if (!prets.length) box.innerHTML = '<p class="muted">Aucun fichier pour l\'instant.</p>';
}

function afficherSelections() {
  const { selections, fichiers } = detail;
  const nomDe = (id) => fichiers.find((f) => f.id === id)?.nom || '(supprimé)';
  if (!selections.length) { $('#selections').innerHTML = '<p class="muted">Aucune pour l\'instant.</p>'; return; }
  $('#selections').innerHTML = '';
  for (const s of selections) {
    const noms = s.fichiers.map(nomDe);
    const el = document.createElement('div');
    el.className = 'sel';
    el.innerHTML = `<div><strong>${esc(s.nom)}</strong> <span class="muted">${esc(s.email)} · ${heureFr(s.cree_le)}</span></div>
      <div>${pluriel(noms.length, 'fichier')}</div>
      ${s.message ? `<blockquote>${esc(s.message)}</blockquote>` : ''}
      <div class="actions"><button class="btn btn--ghost btn--petit" type="button">Copier les noms</button></div>`;
    el.querySelector('button').onclick = async () => {
      await navigator.clipboard.writeText(noms.map((n) => n.replace(/\.[^.]+$/, '')).join(', '));
      toast('Noms copiés (à coller dans la recherche Lightroom)');
    };
    $('#selections').append(el);
  }
}

$('#dCopier').onclick = async () => {
  const g = detail.galerie;
  let texte = lienClient(g);
  if (g.mot_de_passe) texte += `\nMot de passe : ${g.mot_de_passe}`;
  await navigator.clipboard.writeText(texte);
  toast(g.mot_de_passe ? 'Lien et mot de passe copiés' : 'Lien copié');
};

$('#formReglages').onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target;
  await api(`galeries/${detail.galerie.id}`, { method: 'PATCH', body: {
    titre: f.titre.value, client: f.client.value, mot_de_passe: f.mot_de_passe.value,
    notifier: f.notifier.checked, archivee: f.archivee.checked,
  } });
  toast('Réglages enregistrés');
  ouvrirDetail(detail.galerie.id);
};
$('#btnProlonger').onclick = async () => {
  await api(`galeries/${detail.galerie.id}`, { method: 'PATCH', body: { prolonger: true } });
  toast('Galerie prolongée de 90 jours');
  ouvrirDetail(detail.galerie.id);
};
$('#btnSupprimer').onclick = async () => {
  const g = detail.galerie;
  if (!confirm(`Supprimer définitivement la galerie « ${g.titre} » et tous ses fichiers ?`)) return;
  await api(`galeries/${g.id}`, { method: 'DELETE' });
  toast('Galerie supprimée');
  location.hash = '';
};
$('#inputLogo').onchange = async (e) => {
  const fichier = e.target.files[0]; if (!fichier) return;
  await api(`galeries/${detail.galerie.id}/logo`, { method: 'PUT', body: fichier });
  e.target.value = '';
  toast('Logo ajouté');
  ouvrirDetail(detail.galerie.id);
};
$('#btnLogoSuppr').onclick = async () => {
  await api(`galeries/${detail.galerie.id}/logo`, { method: 'DELETE' });
  ouvrirDetail(detail.galerie.id);
};

// ---------- Envoi des fichiers ----------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
async function crc32(blob, surProgres) {
  let crc = 0xffffffff;
  const pas = 16 * 1024 * 1024;
  for (let pos = 0; pos < blob.size; pos += pas) {
    const u = new Uint8Array(await blob.slice(pos, pos + pas).arrayBuffer());
    for (let i = 0; i < u.length; i++) crc = CRC_TABLE[(crc ^ u[i]) & 0xff] ^ (crc >>> 8);
    surProgres?.(Math.min(blob.size, pos + pas));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function canvasVersBlob(source, sw, sh, maxCote, qualite) {
  const ratio = Math.min(1, maxCote / Math.max(sw, sh));
  const w = Math.round(sw * ratio), h = Math.round(sh * ratio);
  // Réduction par étapes de moitié : plus net qu'un seul redimensionnement.
  let src = source, cw = sw, ch = sh;
  while (cw / 2 > w) {
    const c = document.createElement('canvas');
    c.width = Math.round(cw / 2); c.height = Math.round(ch / 2);
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    x.drawImage(src, 0, 0, c.width, c.height);
    src = c; cw = c.width; ch = c.height;
  }
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  x.drawImage(src, 0, 0, w, h);
  return new Promise((ok) => c.toBlob(ok, 'image/jpeg', qualite));
}

async function preparerPhoto(fichier) {
  const bmp = await createImageBitmap(fichier, { imageOrientation: 'from-image' });
  const web = await canvasVersBlob(bmp, bmp.width, bmp.height, 2048, 0.86);
  const vignette = await canvasVersBlob(bmp, bmp.width, bmp.height, 900, 0.8);
  const dims = { largeur: bmp.width, hauteur: bmp.height };
  bmp.close();
  return { web, vignette, ...dims };
}

function preparerVideo(fichier) {
  return new Promise((ok, ko) => {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    const urlObj = URL.createObjectURL(fichier);
    v.src = urlObj;
    const finir = async () => {
      try {
        const vignette = await canvasVersBlob(v, v.videoWidth, v.videoHeight, 900, 0.8);
        ok({ vignette, largeur: v.videoWidth, hauteur: v.videoHeight });
      } catch (e) { ko(e); } finally { URL.revokeObjectURL(urlObj); }
    };
    v.onloadedmetadata = () => { v.currentTime = Math.min(1, (v.duration || 2) / 4); };
    v.onseeked = finir;
    v.onerror = () => { URL.revokeObjectURL(urlObj); ko(new Error('Vidéo illisible par le navigateur')); };
  });
}

function envoyer(methode, chemin, corps, surProgres) {
  return new Promise((ok, ko) => {
    const xhr = new XMLHttpRequest();
    xhr.open(methode, `/api/admin/${chemin}`);
    xhr.upload.onprogress = (e) => surProgres?.(e.loaded);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) ok(JSON.parse(xhr.responseText || '{}'));
      else ko(new Error(`Erreur ${xhr.status}`));
    };
    xhr.onerror = () => ko(new Error('Connexion interrompue'));
    xhr.send(corps);
  });
}
async function avecReessais(fn, n = 4) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) { if (i >= n - 1) throw e; await new Promise((r) => setTimeout(r, 1500 * (i + 1))); }
  }
}

// File d'attente
let file = [];
let enCours = false;
let octetsTotal = 0, octetsFaits = 0, debut = 0;

function ajouterFichiers(liste) {
  if (!detail) return;
  const gid = detail.galerie.id;
  const acceptes = [...liste].filter((f) => /^(image\/(jpeg|png|webp)|video\/(mp4|quicktime))$/.test(f.type) || /\.(jpe?g|mp4|mov)$/i.test(f.name));
  if (acceptes.length < liste.length) toast(`${liste.length - acceptes.length} fichier(s) ignoré(s) : formats acceptés JPEG, PNG, WebP, MP4, MOV`);
  for (const f of acceptes) {
    const li = document.createElement('li');
    li.innerHTML = `<span>${esc(f.name)}</span><span class="muted">En attente</span>`;
    $('#fileListe').append(li);
    file.push({ fichier: f, gid, li, fait: 0 });
    octetsTotal += f.size;
  }
  $('#file').hidden = false;
  if (!enCours) traiterFile();
}

function majProgression() {
  const p = octetsTotal ? octetsFaits / octetsTotal : 0;
  $('#fileBarre').style.width = `${(p * 100).toFixed(1)}%`;
  const restants = file.filter((x) => !x.termine).length;
  $('#fileTitre').textContent = restants ? `Envoi en cours : ${pluriel(restants, 'fichier')} restant${restants > 1 ? 's' : ''}` : 'Envoi terminé';
  const s = (Date.now() - debut) / 1000;
  if (s > 2 && restants) {
    const vitesse = octetsFaits / s;
    const reste = (octetsTotal - octetsFaits) / Math.max(vitesse, 1);
    $('#fileVitesse').textContent = `${poids(vitesse)}/s · ${reste > 90 ? `${Math.round(reste / 60)} min` : `${Math.round(reste)} s`} restantes`;
  } else if (!restants) $('#fileVitesse').textContent = '';
}

async function traiterFile() {
  enCours = true; debut = Date.now();
  addEventListener('beforeunload', avertir);
  const travailleurs = Array.from({ length: 3 }, async () => {
    let item;
    while ((item = file.find((x) => !x.pris))) {
      item.pris = true;
      try { await envoyerUn(item); item.li.lastChild.textContent = 'Envoyé'; item.li.lastChild.className = 'ok'; }
      catch (e) { item.li.lastChild.textContent = `Échec : ${e.message}`; item.li.lastChild.className = 'ko'; }
      item.termine = true;
      octetsFaits += item.fichier.size - item.fait;
      majProgression();
    }
  });
  await Promise.all(travailleurs);
  enCours = false;
  removeEventListener('beforeunload', avertir);
  const echecs = file.filter((x) => x.li.lastChild.className === 'ko').length;
  toast(echecs ? `${pluriel(echecs, 'fichier')} en échec` : 'Tous les fichiers sont en ligne');
  file = []; octetsTotal = 0; octetsFaits = 0;
  if (detail) ouvrirDetail(detail.galerie.id);
}
function avertir(e) { e.preventDefault(); e.returnValue = ''; }

async function envoyerUn(item) {
  const { fichier, gid, li } = item;
  const statut = (t) => { li.lastChild.textContent = t; };
  const progres = (n) => { octetsFaits += n - item.fait; item.fait = n; majProgression(); };
  const video = fichier.type.startsWith('video/') || /\.(mp4|mov)$/i.test(fichier.name);

  statut('Préparation…');
  const prep = video ? await preparerVideo(fichier) : await preparerPhoto(fichier);
  statut('Vérification…');
  const crc = await crc32(fichier);
  const crcWeb = prep.web ? await crc32(prep.web) : 0;

  const { id } = await api(`galeries/${gid}/fichiers`, { method: 'POST', body: {
    nom: fichier.name, type: video ? 'video' : 'photo', mime: fichier.type || (video ? 'video/mp4' : 'image/jpeg'),
    taille: fichier.size, crc, largeur: prep.largeur, hauteur: prep.hauteur,
  } });

  await avecReessais(() => envoyer('PUT', `fichiers/${id}/t`, prep.vignette));
  if (prep.web) await avecReessais(() => envoyer('PUT', `fichiers/${id}/w`, prep.web));

  statut('Envoi…');
  if (fichier.size <= MAX_SIMPLE) {
    await avecReessais(() => envoyer('PUT', `fichiers/${id}/o`, fichier, progres));
  } else {
    const { uploadId } = await api(`fichiers/${id}/multipart`, { method: 'POST' });
    const nbParts = Math.ceil(fichier.size / PART);
    const parts = [];
    for (let i = 0; i < nbParts; i++) {
      const morceau = fichier.slice(i * PART, (i + 1) * PART);
      const base = i * PART;
      statut(`Envoi… ${i + 1}/${nbParts}`);
      parts.push(await avecReessais(() => envoyer('PUT', `fichiers/${id}/multipart/${uploadId}/${i + 1}`, morceau, (n) => progres(base + n))));
    }
    await api(`fichiers/${id}/multipart/${uploadId}/complete`, { method: 'POST', body: { parts } });
  }
  progres(fichier.size);
  await api(`fichiers/${id}/pret`, { method: 'POST', body: { taille_web: prep.web?.size || 0, crc_web: crcWeb } });
}

const depot = $('#depot');
$('#btnChoisir').onclick = () => $('#inputFichiers').click();
$('#inputFichiers').onchange = (e) => { ajouterFichiers(e.target.files); e.target.value = ''; };
depot.addEventListener('dragover', (e) => { e.preventDefault(); depot.classList.add('survol'); });
depot.addEventListener('dragleave', () => depot.classList.remove('survol'));
depot.addEventListener('drop', (e) => { e.preventDefault(); depot.classList.remove('survol'); ajouterFichiers(e.dataTransfer.files); });

route();
