// Admin des galeries : création, envoi des fichiers, réglages, suivi.
const $ = (s, el = document) => el.querySelector(s);
const QUOTA_GRATUIT = 10e9;
const PART = 50 * 1024 * 1024;      // morceaux de 50 Mo pour les gros fichiers
const MAX_SIMPLE = 90 * 1024 * 1024; // en dessous : envoi en une fois

let galeries = [];
let filtre = 'toutes';
let detail = null;
let profils = [];
let profilOuvert = null;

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
const VUES = ['#vueListe', '#vueDetail', '#vueProfils', '#vueProfil'];
function montrer(vue) {
  if (vue === '#vueProfils' || vue === '#vueProfil') api('galeries').then((l) => majJauge(l.total)).catch(() => {});
  VUES.forEach((v) => { $(v).hidden = v !== vue; });
  const coteProfils = vue === '#vueProfils' || vue === '#vueProfil';
  $('#ongProfils').classList.toggle('on', coteProfils);
  $('#ongGaleries').classList.toggle('on', !coteProfils);
}
async function chargerProfils() {
  profils = (await api('profils')).profils;
  return profils;
}
function optionsProfils(select, choisi = '') {
  select.innerHTML = '<option value="">Aucun</option>' + profils.map((p) =>
    `<option value="${esc(p.id)}"${p.id === choisi ? ' selected' : ''}>${esc(p.nom)}</option>`).join('');
}
async function route() {
  const id = location.hash.slice(1);
  try {
    if (id === 'profils') await ouvrirProfils();
    else if (id.startsWith('p/')) await ouvrirProfil(id.slice(2));
    else if (id) await ouvrirDetail(id);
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
  montrer('#vueListe');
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
    const couv = g.a_banniere ? `/f/${g.id}/banniere` : g.couverture ? `/f/${g.id}/${g.couverture}/t` : '';
    let badge = '<span class="badge">En ligne</span>';
    if (g.etat === 'archivee') badge = '<span class="badge badge--archivee">Archivée</span>';
    else if (g.etat === 'expiree') badge = '<span class="badge badge--expiree">Expirée</span>';
    else if (joursRestants(g) <= 7) badge = `<span class="badge badge--alerte">Expire dans ${pluriel(joursRestants(g), 'jour')}</span>`;
    return `<a class="gcarte" href="#${esc(g.id)}">
      <div class="gcarte__img" data-couv="${esc(couv)}" data-id="${esc(g.id)}">${badge}${g.nb_selections ? `<span class="pastille">${pluriel(g.nb_selections, 'sélection')}</span>` : ''}${g.a_logo ? `<span class="gcarte__logo"><img src="/f/${esc(g.id)}/logo" alt=""></span>` : ''}</div>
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
async function ouvrirNouvelle(profilId = '') {
  $('#formNouvelle').reset();
  await chargerProfils().catch(() => {});
  optionsProfils($('#nProfil'), profilId);
  $('#nClient').value = profils.find((p) => p.id === profilId)?.nom || '';
  $('#mNouvelle').hidden = false; $('#nTitre').focus();
}
$('#btnNouvelle').onclick = () => ouvrirNouvelle();
$('#nProfil').onchange = (e) => {
  const p = profils.find((x) => x.id === e.target.value);
  if (p) $('#nClient').value = p.nom;
};
$('#formNouvelle').onsubmit = async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  try {
    const { id } = await api('galeries', { method: 'POST', body: {
      titre: fd.get('titre'), client: fd.get('client'), mot_de_passe: fd.get('mot_de_passe'),
      notifier: fd.has('notifier'), archivee: fd.has('archivee'), profil_id: fd.get('profil_id') || null,
      filigrane: fd.has('filigrane'),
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
  await chargerProfils().catch(() => {});
  montrer('#vueDetail');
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
  f.filigrane.checked = !!g.filigrane; f.partage.checked = !!g.partage;
  const manquants = data.fichiers.filter((x) => x.pret && !x.filigrane_ok).length;
  $('#filiInfo').hidden = !g.filigrane;
  $('#filiInfo').textContent = manquants
    ? `Préparation des aperçus avec filigrane : ${pluriel(manquants, 'fichier')} restant${manquants > 1 ? 's' : ''}…`
    : 'Le client voit des aperçus marqués et ne peut rien télécharger. Décoche une fois la prestation réglée.';
  if (g.filigrane && manquants) genererFiligranes();
  optionsProfils(f.profil_id, g.profil_id || '');
  $('#btnVersProfil').hidden = !!g.profil_id;
  $('#lienProfil').hidden = !g.profil_id;
  if (g.profil_id) $('#lienProfil').href = `#p/${g.profil_id}`;

  $('#logoApercu').innerHTML = g.a_logo ? `<img src="/f/${g.id}/logo?${Date.now()}" alt="Logo">` : '<span class="muted">Aucun logo</span>';
  $('#logoSource').hidden = !(g.a_logo && !g.logo_key);
  $('#btnLogoSuppr').hidden = !g.logo_key;

  const ban = $('#banApercu');
  const premiere = data.fichiers.find((x) => x.pret && x.type === 'photo');
  if (g.a_banniere) ban.style.backgroundImage = `url(/f/${g.id}/banniere?${Date.now()})`;
  else if (g.couverture_id || premiere) ban.style.backgroundImage = `url(/f/${g.id}/${g.couverture_id || premiere.id}/t)`;
  else ban.style.backgroundImage = '';
  ban.innerHTML = ban.style.backgroundImage ? '' : '<span class="muted">Aucune</span>';
  $('#banSource').textContent = g.banniere_key ? 'Image propre à cette galerie.'
    : g.a_banniere ? 'Bannière du profil d\'entreprise. Choisis une image ou une photo « Couverture » pour la remplacer ici.'
    : g.couverture_id ? 'Photo choisie comme couverture.'
    : premiere ? 'Première photo de la galerie (par défaut).' : '';
  $('#btnBanSuppr').hidden = !g.banniere_key;

  afficherFichiers();
  afficherSelections();
  afficherCommentaires();
  afficherStats();
  const libelles = { creation: 'Galerie créée', ouverture: 'Ouverture par le client', zip: 'Téléchargement ZIP', telechargement: 'Téléchargement', selection: 'Sélection reçue', prolongation: 'Prolongée de 90 jours', commentaire: 'Commentaire' };
  const numeros = new Map();
  const detailLisible = (a) => {
    if (a.quoi !== 'ouverture' || !a.detail.includes('|')) return a.detail;
    const [v, app] = a.detail.split('|');
    if (!numeros.has(v)) numeros.set(v, numeros.size + 1);
    return `visiteur ${numeros.get(v)}, ${app}`;
  };
  // Numérotation des visiteurs dans l'ordre d'arrivée
  [...data.activite].reverse().forEach(detailLisible);
  $('#activite').innerHTML = data.activite.map((a) => {
    const d = detailLisible(a);
    return `<li><span>${esc(libelles[a.quoi] || a.quoi)}${d ? ` <span class="muted">· ${esc(d)}</span>` : ''}</span><time>${heureFr(a.cree_le)}</time></li>`;
  }).join('');
  scrollTo(0, 0);
}

function afficherFichiers() {
  const { galerie: g, fichiers } = detail;
  const prets = fichiers.filter((f) => f.pret);
  const total = prets.reduce((s, f) => s + f.taille + f.taille_web, 0);
  $('#dCompte').textContent = `${pluriel(prets.filter((f) => f.type === 'photo').length, 'photo')}, ${pluriel(prets.filter((f) => f.type === 'video').length, 'vidéo')} · ${poids(total)}`;
  const couv = g.couverture_id || (g.a_banniere ? null : prets.find((f) => f.type === 'photo')?.id);
  const box = $('#fichiers');
  box.innerHTML = '';
  for (const f of prets) {
    const el = document.createElement('div');
    el.className = 'fcarte';
    el.innerHTML = `<img loading="lazy" src="/f/${g.id}/${f.id}/t" alt="">
      ${f.id === couv ? '<span class="tag">Couverture</span>' : ''}
      ${f.type === 'video' ? '<span class="tag tag--video">Vidéo</span>' : ''}
      ${detail.commentaires.some((c) => c.fichier_id === f.id && !c.traite) ? '<span class="tag tag--com">💬</span>' : ''}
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
      toast('Couverture changée'); ouvrirDetail(g.id);
    };
    box.append(el);
  }
  if (!prets.length) box.innerHTML = '<p class="muted">Aucun fichier pour l\'instant.</p>';
}

function afficherCommentaires() {
  const { commentaires, fichiers, galerie: g } = detail;
  const box = $('#commentaires');
  if (!commentaires.length) { box.innerHTML = '<p class="muted">Aucun pour l\'instant. Le client peut commenter chaque photo depuis la visionneuse.</p>'; return; }
  box.innerHTML = '';
  for (const c of commentaires) {
    const f = fichiers.find((x) => x.id === c.fichier_id);
    const el = document.createElement('div');
    el.className = 'com' + (c.traite ? ' traite' : '');
    el.innerHTML = `${f ? `<img src="/f/${g.id}/${f.id}/t" alt="">` : '<span></span>'}
      <div><strong>${esc(c.nom || 'Client')}</strong> <span class="muted">· ${esc(f?.nom || '(supprimé)')} · ${heureFr(c.cree_le)}</span>
      <p>${esc(c.texte)}</p>
      <div class="actions"><button class="btn btn--ghost btn--petit" type="button" data-a="traite">${c.traite ? 'Rouvrir' : 'Fait'}</button>
      <button class="btn btn--petit" type="button" data-a="suppr">Supprimer</button></div></div>`;
    el.querySelector('[data-a="traite"]').onclick = async () => {
      await api(`commentaires/${c.id}`, { method: 'PATCH', body: { traite: !c.traite } });
      c.traite = c.traite ? 0 : 1; afficherCommentaires(); afficherFichiers();
    };
    el.querySelector('[data-a="suppr"]').onclick = async () => {
      if (!confirm('Supprimer ce commentaire ?')) return;
      await api(`commentaires/${c.id}`, { method: 'DELETE' });
      detail.commentaires = commentaires.filter((x) => x.id !== c.id); afficherCommentaires(); afficherFichiers();
    };
    box.append(el);
  }
}

function afficherStats() {
  const s = detail.stats || {};
  const app = (s.appareils || []).map((a) => `${a.n} ${a.appareil}`).join(', ');
  const cases = [
    ['Ouvertures', s.ouvertures || 0],
    ['Visiteurs uniques', s.visiteurs || 0],
    ['ZIP téléchargés', s.zips || 0],
    ['Fichiers à l\'unité', s.unitaires || 0],
    ['Sélections reçues', s.selections || 0],
    ['Commentaires', s.commentaires || 0],
  ];
  $('#stats').innerHTML = cases.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('');
  let html = '';
  if (s.derniere_ouverture) html += `<p class="muted petit">Dernière ouverture : ${heureFr(s.derniere_ouverture)}${app ? ` · Appareils : ${esc(app)}` : ''}</p>`;
  if (s.top?.length) html += `<p class="petit"><strong>Les plus téléchargées</strong></p><ul class="stats-top">${s.top.map((t) => `<li><span>${esc(t.nom)}</span><span class="muted">${t.n}×</span></li>`).join('')}</ul>`;
  $('#statsTop').innerHTML = html;
}

// ---------- Filigrane ----------
// Les aperçus marqués sont fabriqués dans ce navigateur, à partir de la version web.
let filigraneEnCours = false;
async function dessinerAvecFiligrane(blob) {
  await document.fonts.load('800 40px "Bricolage Grotesque"').catch(() => {});
  const bmp = await createImageBitmap(blob);
  const c = document.createElement('canvas');
  c.width = bmp.width; c.height = bmp.height;
  const x = c.getContext('2d');
  x.drawImage(bmp, 0, 0); bmp.close();
  const taille = Math.max(18, Math.round(Math.max(c.width, c.height) / 18));
  x.save();
  x.translate(c.width / 2, c.height / 2);
  x.rotate(-Math.PI / 7);
  x.font = `800 ${taille}px "Bricolage Grotesque", Arial, sans-serif`;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = 'rgba(255,255,255,.34)';
  x.strokeStyle = 'rgba(20,18,16,.16)'; x.lineWidth = Math.max(1, taille / 28);
  const texte = 'WEBO · APERÇU';
  const pasX = x.measureText(texte).width + taille * 1.6, pasY = taille * 3.2;
  const etendue = Math.hypot(c.width, c.height);
  for (let yy = -etendue; yy < etendue; yy += pasY) {
    const decal = (Math.round(yy / pasY) % 2) * pasX / 2;
    for (let xx = -etendue; xx < etendue; xx += pasX) {
      x.strokeText(texte, xx + decal, yy); x.fillText(texte, xx + decal, yy);
    }
  }
  x.restore();
  return c;
}
async function genererFiligranes() {
  if (filigraneEnCours || !detail) return;
  filigraneEnCours = true;
  const g = detail.galerie;
  try {
    const liste = detail.fichiers.filter((f) => f.pret && !f.filigrane_ok);
    let n = 0;
    for (const f of liste) {
      if (!detail || detail.galerie.id !== g.id) break;
      const source = await (await fetch(`/f/${g.id}/${f.id}/${f.type === 'photo' ? 'w' : 't'}`)).blob();
      const c = await dessinerAvecFiligrane(source);
      if (f.type === 'photo') await avecReessais(() => envoyer('PUT', `fichiers/${f.id}/m`, null, null, canvasVersBlob(c, c.width, c.height, 2048, 0.82)));
      await avecReessais(() => envoyer('PUT', `fichiers/${f.id}/n`, null, null, canvasVersBlob(c, c.width, c.height, 900, 0.8)));
      await api(`fichiers/${f.id}/filigrane`, { method: 'POST' });
      f.filigrane_ok = 1; n++;
      $('#filiInfo').textContent = `Préparation des aperçus avec filigrane : ${n} / ${liste.length}…`;
    }
    if (detail?.galerie.id === g.id) $('#filiInfo').textContent = 'Le client voit des aperçus marqués et ne peut rien télécharger. Décoche une fois la prestation réglée.';
  } catch (e) {
    toast(`Filigrane : ${e.message}`);
  } finally { filigraneEnCours = false; }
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
    notifier: f.notifier.checked, archivee: f.archivee.checked, profil_id: f.profil_id.value || null,
    filigrane: f.filigrane.checked, partage: f.partage.checked,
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
$('#rProfil').onchange = (e) => {
  const p = profils.find((x) => x.id === e.target.value);
  if (p) $('#rClient').value = p.nom;
};
$('#inputBan').onchange = async (e) => {
  const fichier = e.target.files[0]; if (!fichier) return;
  e.target.value = '';
  toast('Envoi de la bannière…');
  await api(`galeries/${detail.galerie.id}/banniere`, { method: 'PUT', body: await preparerBanniere(fichier) });
  toast('Bannière changée');
  ouvrirDetail(detail.galerie.id);
};
$('#btnBanSuppr').onclick = async () => {
  await api(`galeries/${detail.galerie.id}/banniere`, { method: 'DELETE' });
  ouvrirDetail(detail.galerie.id);
};
$('#btnVersProfil').onclick = async () => {
  const g = detail.galerie;
  const { id } = await api('profils', { method: 'POST', body: { depuis_galerie: g.id, nom: $('#rClient').value || g.client || g.titre } });
  toast('Profil créé à partir de cette galerie');
  location.hash = `p/${id}`;
};

// Bannière : réduite à 2400 px dans le navigateur, largement assez pour un écran large.
async function preparerBanniere(fichier) {
  const bmp = await createImageBitmap(fichier, { imageOrientation: 'from-image' });
  const blob = await canvasVersBlob(bmp, bmp.width, bmp.height, 2400, 0.88);
  bmp.close();
  return blob;
}

// ---------- Profils d'entreprise ----------
async function ouvrirProfils() {
  await chargerProfils();
  montrer('#vueProfils');
  detail = null; profilOuvert = null;
  const box = $('#listeProfils');
  if (!profils.length) {
    box.innerHTML = '<p class="vide-liste muted">Aucun profil. Crée le premier avec « Nouveau profil », ou depuis une galerie avec « Enregistrer comme profil ».</p>';
    return;
  }
  const v = Date.now();
  box.innerHTML = profils.map((p) => `<a class="gcarte" href="#p/${esc(p.id)}">
      <div class="gcarte__img"${p.banniere_key ? ` style="background-image:url(/api/admin/profils/${esc(p.id)}/banniere?${v})"` : ''}>
        ${p.logo_key ? `<span class="gcarte__logo"><img src="/api/admin/profils/${esc(p.id)}/logo?${v}" alt=""></span>` : ''}
      </div>
      <div class="gcarte__corps">
        <strong>${esc(p.nom)}</strong>
        <span>${esc([p.contact, p.email].filter(Boolean).join(' · ') || 'Aucun contact')}</span>
        <span>${pluriel(p.nb_galeries, 'galerie')}</span>
      </div></a>`).join('');
}

async function ouvrirProfil(id) {
  const data = await api(`profils/${id}`);
  const p = data.profil;
  profilOuvert = p; detail = null;
  montrer('#vueProfil');
  const v = Date.now();
  $('#pNom').textContent = p.nom;
  const f = $('#formProfil');
  for (const k of ['nom', 'contact', 'email', 'telephone', 'site', 'notes']) f[k].value = p[k] || '';

  const urlLogo = `/api/admin/profils/${p.id}/logo?${v}`, urlBan = `/api/admin/profils/${p.id}/banniere?${v}`;
  $('#pBanniere').style.backgroundImage = p.banniere_key ? `url(${urlBan})` : '';
  $('#pLogoChip').hidden = !p.logo_key;
  if (p.logo_key) $('#pLogoChip img').src = urlLogo;
  $('#pLogoApercu').innerHTML = p.logo_key ? `<img src="${urlLogo}" alt="Logo">` : '<span class="muted">Aucun logo</span>';
  $('#pLogoSuppr').hidden = !p.logo_key;
  $('#pBanApercu').style.backgroundImage = p.banniere_key ? `url(${urlBan})` : '';
  $('#pBanApercu').innerHTML = p.banniere_key ? '' : '<span class="muted">Aucune bannière</span>';
  $('#pBanSuppr').hidden = !p.banniere_key;

  $('#pCompte').textContent = pluriel(data.galeries.length, 'galerie');
  $('#pGaleries').innerHTML = data.galeries.length ? data.galeries.map((g) => `<a class="gcarte" href="#${esc(g.id)}">
      <div class="gcarte__corps"><strong>${esc(g.titre)}</strong>
      <span>${pluriel(g.nb, 'fichier')} · ${g.etat === 'archivee' ? 'Archivée' : g.etat === 'expiree' ? 'Expirée' : `En ligne jusqu'au ${dateFr(g.expire_le)}`}</span>
      <span>Créée le ${dateFr(g.cree_le)}</span></div></a>`).join('')
    : '<p class="muted">Aucune galerie pour l\'instant.</p>';
  scrollTo(0, 0);
}

$('#btnNouveauProfil').onclick = () => { $('#formNouveauProfil').reset(); $('#mProfil').hidden = false; $('#npNom').focus(); };
$('#formNouveauProfil').onsubmit = async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  try {
    const { id } = await api('profils', { method: 'POST', body: Object.fromEntries(fd) });
    $('#mProfil').hidden = true;
    location.hash = `p/${id}`;
  } catch (err) { toast(err.message); }
};
$('#formProfil').onsubmit = async (e) => {
  e.preventDefault();
  await api(`profils/${profilOuvert.id}`, { method: 'PATCH', body: Object.fromEntries(new FormData(e.target)) });
  toast('Profil enregistré');
  ouvrirProfil(profilOuvert.id);
};
$('#pNouvelleGalerie').onclick = () => ouvrirNouvelle(profilOuvert.id);
$('#pInputLogo').onchange = async (e) => {
  const fichier = e.target.files[0]; if (!fichier) return;
  e.target.value = '';
  await api(`profils/${profilOuvert.id}/logo`, { method: 'PUT', body: fichier });
  toast('Logo ajouté'); ouvrirProfil(profilOuvert.id);
};
$('#pLogoSuppr').onclick = async () => {
  await api(`profils/${profilOuvert.id}/logo`, { method: 'DELETE' }); ouvrirProfil(profilOuvert.id);
};
$('#pInputBan').onchange = async (e) => {
  const fichier = e.target.files[0]; if (!fichier) return;
  e.target.value = '';
  toast('Envoi de la bannière…');
  await api(`profils/${profilOuvert.id}/banniere`, { method: 'PUT', body: await preparerBanniere(fichier) });
  toast('Bannière changée'); ouvrirProfil(profilOuvert.id);
};
$('#pBanSuppr').onclick = async () => {
  await api(`profils/${profilOuvert.id}/banniere`, { method: 'DELETE' }); ouvrirProfil(profilOuvert.id);
};
$('#pSupprimer').onclick = async () => {
  const p = profilOuvert;
  if (!confirm(`Supprimer le profil « ${p.nom} » ? Ses galeries restent en ligne, mais perdent le logo et la bannière du profil.`)) return;
  await api(`profils/${p.id}`, { method: 'DELETE' });
  toast('Profil supprimé');
  location.hash = 'profils';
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

async function envoyer(methode, chemin, corps, surProgres, corpsPromis) {
  if (corpsPromis) corps = await corpsPromis;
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
