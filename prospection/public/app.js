// Suivi des prospections : aujourd'hui, kanban, tableau, conversion, messages et fiches.
import {
  ETAPES, REFONTES, TYPES, RESULTATS, nomDe, estActif, jourParis, plusJours, suite, paliers, remplir, contient, depuisCsv, manqueEnvoi,
} from './regles.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nombre = (n) => Number(n).toLocaleString('fr-FR');
const euros = (n) => `${nombre(n)} €`;
const pluriel = (n, mot) => `${nombre(n)} ${mot}${n > 1 ? 's' : ''}`;
const dateFr = (j, options = { day: 'numeric', month: 'short' }) => new Date(`${j}T12:00:00`).toLocaleDateString('fr-FR', { ...options, ...(j.slice(0, 4) !== aujourdhui().slice(0, 4) && { year: 'numeric' }) });
const aujourdhui = () => jourParis();
const options = (liste, valeur) => liste.map(([k, n]) => `<option value="${esc(k)}"${k === valeur ? ' selected' : ''}>${esc(n)}</option>`).join('');
const COULEURS = {
  a_contacter: '#A79F95', contacte: '#2B2BD9', relance: '#7C7CEB', repondu: '#FFB03A', rdv: '#FF7A3D', devis: '#FF4B23', gagne: '#2D9A3F', perdu: '#77706A', stop: '#141210',
  aucune: '#A79F95', maquette: '#7C7CEB', prete: '#2B2BD9', presentee: '#FFB03A', creation: '#FF4B23', ligne: '#2D9A3F',
};
const puce = (liste, id) => `<span class="puce" style="--c:${COULEURS[id]}">${nomDe(liste, id)}</span>`;

let prospects = [], actions = [], modeles = [], envois = [];
const lireLocal = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const garderLocal = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* navigation privée */ } };
let secteur = lireLocal('secteur', '');
const filtre = { q: '', etape: '', refonte: '', priorite: '', departement: '' };
let axe = lireLocal('axe', 'etape'), tri = { cle: 'priorite', sens: 1 }, ouvertes = new Set();

const actionsDe = (id) => actions.filter((a) => a.prospect_id === id);
const envoiDe = (id) => envois.find((e) => e.prospect_id === id);
const trouver = (id) => prospects.find((p) => p.id === id);
const visibles = () => prospects.filter((p) => !secteur || p.secteur === secteur);

// ---------- Outils ----------
function toast(texte) {
  $('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = texte; t.setAttribute('role', 'status');
  // Dans une fenêtre ouverte, sinon le message passe derrière.
  ([...document.querySelectorAll('dialog[open]')].pop() || document.body).append(t);
  setTimeout(() => t.remove(), 3500);
}
async function api(chemin, { method = 'GET', body } = {}) {
  const res = await fetch(`/api/${chemin}`, {
    method, headers: method === 'GET' ? {} : { 'content-type': 'application/json' }, body: method === 'GET' ? undefined : JSON.stringify(body || {}),
  }).catch(() => { throw new Error('Pas de connexion. Rien n\'a été enregistré.'); });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && chemin !== 'login') { montrerLogin(); throw new Error(''); }
  if (!res.ok) throw new Error(data.erreur || `Erreur ${res.status}`);
  return data;
}
const essayer = (fn) => async (...a) => { try { return await fn(...a); } catch (e) { if (e.message) toast(e.message); } };

// ---------- Connexion ----------
function montrerLogin() {
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  $('#vueApp').hidden = true; $('#vueLogin').hidden = false; $('#lId').focus();
}
$('#formLogin').onsubmit = async (e) => {
  e.preventDefault();
  $('#loginErreur').hidden = true;
  try {
    await api('login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
    e.target.reset(); await charger();
  } catch (err) { $('#loginErreur').textContent = err.message; $('#loginErreur').hidden = false; }
};
$('#btnLogout').onclick = essayer(async () => { await api('logout', { method: 'POST' }); montrerLogin(); });

async function charger() {
  ({ prospects, actions, modeles, envois } = await api('donnees'));
  $('#vueLogin').hidden = true; $('#vueApp').hidden = false;
  afficher();
}

// ---------- Navigation ----------
const VUES = { aujourdhui: vueAujourdhui, envois: vueEnvois, kanban: vueKanban, tableau: vueTableau, conversion: vueConversion, messages: vueMessages };
const vueActive = () => (VUES[location.hash.slice(1)] ? location.hash.slice(1) : 'aujourdhui');
function afficher() {
  const secteurs = [...new Set(prospects.map((p) => p.secteur))].sort();
  if (!secteurs.includes(secteur)) secteur = '';
  $('#secteur').hidden = secteurs.length < 2;
  $('#secteur').innerHTML = options([['', 'Tous les secteurs'], ...secteurs.map((s) => [s, s])], secteur);
  for (const a of document.querySelectorAll('.nav a')) { if (a.hash === `#${vueActive()}`) { a.setAttribute('aria-current', 'page'); a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.offsetLeft - 40; } else a.removeAttribute('aria-current'); }
  if (!prospects.length && vueActive() !== 'messages') {
    $('#vue').innerHTML = `<div class="titre"><h1 class="disp">Prospection</h1></div><div class="vide"><h2>Ta liste est vide</h2><p>Importe ton fichier de prospects. L'espace accepte ses propres sauvegardes et tout tableau exporté en CSV.</p><button class="btn btn--sig" type="button" data-importer>Importer une liste</button></div>`;
    return;
  }
  VUES[vueActive()]();
}
addEventListener('hashchange', () => { if (!$('#vueApp').hidden) { afficher(); scrollTo(0, 0); } });
$('#secteur').onchange = (e) => { secteur = e.target.value; garderLocal('secteur', secteur); filtre.departement = ''; afficher(); };
document.addEventListener('click', (e) => {
  const f = e.target.closest('[data-fiche]');
  if (f) ouvrirFiche(f.dataset.fiche, f.dataset.type);
  else if (e.target.closest('[data-importer]')) ouvrirImport();
  else if (e.target.closest('[data-auto]')) essayer(ouvrirAuto)();
});

// ---------- Aujourd'hui ----------
function ligne(p, droite, bouton) {
  return `<li><div><button class="nom" type="button" data-fiche="${p.id}">${esc(p.nom)}</button><span class="sous">${esc(p.ville)}${p.telephone ? ` · <a href="tel:${esc(p.telephone.replace(/[^\d+]/g, ''))}">${esc(p.telephone)}</a>` : ''}</span></div>
    <div>${droite}</div><button class="btn btn--ghost btn--petit" type="button" data-fiche="${p.id}"${bouton ? ` data-type="${bouton}"` : ''}>${bouton ? 'Noter' : 'Ouvrir'}</button></li>`;
}
function vueAujourdhui() {
  const liste = visibles(), auj = aujourdhui(), semaine = plusJours(auj, 7);
  const prevus = liste.filter((p) => p.prochaine_date && !['stop', 'perdu'].includes(p.etape)).sort((a, b) => a.prochaine_date.localeCompare(b.prochaine_date));
  const dus = prevus.filter((p) => p.prochaine_date <= auj), venir = prevus.filter((p) => p.prochaine_date > auj && p.prochaine_date <= semaine);
  const decider = liste.filter((p) => estActif(p) && !p.prochaine_date);
  const avance = (p) => REFONTES.findIndex(([k]) => k === p.refonte);
  const premiers = liste.filter((p) => p.etape === 'a_contacter' && !p.prochaine_date && (p.priorite === 'A' || p.refonte !== 'aucune'))
    .sort((a, b) => avance(b) - avance(a) || a.priorite.localeCompare(b.priorite) || (a.km ?? 999) - (b.km ?? 999));
  const quand = (p) => `<strong>${esc(p.prochaine_action || 'À faire')}</strong><span class="sous${p.prochaine_date < auj ? ' retard' : ''}">${p.prochaine_date < auj ? `En retard, prévu le ${dateFr(p.prochaine_date)}` : p.prochaine_date === auj ? 'Aujourd\'hui' : dateFr(p.prochaine_date, { weekday: 'long', day: 'numeric', month: 'long' })}</span>`;
  const section = (titre, l, contenu, vide = '') => (l.length || vide ? `<section class="section"><h2>${titre} <span class="n">${l.length}</span></h2>${l.length ? `<ul class="lignes">${contenu}</ul>` : `<p class="muted">${vide}</p>`}</section>` : '');
  const relire = liste.filter((p) => envoiDe(p.id)?.statut === 'a_relire').length;
  const restants = liste.filter((p) => p.etape === 'a_contacter').length;
  $('#vue').innerHTML = `<div class="titre"><div><h1 class="disp">Aujourd'hui</h1><p>${dus.length ? `${pluriel(dus.length, 'action')} à faire.` : 'Rien en attente.'} ${pluriel(restants, 'prospect')} encore à contacter.</p>${relire ? `<p><a href="#envois">${pluriel(relire, 'message')} à relire avant envoi</a></p>` : ''}</div></div>
    ${section('À faire maintenant', dus, dus.map((p) => ligne(p, quand(p), 'auto')).join(''), 'Aucune relance ni aucun appel prévu pour aujourd\'hui.')}
    ${section('Dans les 7 prochains jours', venir, venir.map((p) => ligne(p, quand(p))).join(''))}
    ${section('À décider', decider, decider.map((p) => ligne(p, `${puce(ETAPES, p.etape)}<span class="sous">Aucune prochaine action prévue</span>`)).join(''))}
    ${section('À contacter en premier', premiers, premiers.slice(0, 12).map((p) => ligne(p, p.refonte === 'aucune' ? `<span class="sous">${esc(p.offre)}</span>` : puce(REFONTES, p.refonte))).join(''))}
    ${premiers.length > 12 ? '<p class="section"><a href="#tableau">Voir toute la liste dans le tableau</a></p>' : ''}`;
}

// ---------- Envois : relire, valider, envoyer ----------
const STATUTS = [['a_relire', 'À relire'], ['valide', 'Validé, prêt à partir'], ['envoye', 'Envoyé']];
Object.assign(COULEURS, { a_relire: '#FFB03A', valide: '#2B2BD9', envoye: '#2D9A3F' });
const depliees = new Set();
const externe = (url, texte, style = 'btn--ghost') => `<a class="btn ${style} btn--petit" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${texte}</a>`;
function carteEnvoi(p) {
  const e = envoiDe(p.id), i = p.id, fini = e.statut === 'envoye', stop = p.etape === 'stop', lu = fini ? ' readonly' : '';
  return `<details class="envoi bloc" data-envoi="${i}"${depliees.has(i) ? ' open' : ''}><summary><span><strong>${esc(p.nom)}</strong><span class="sous">${esc(p.ville)}${e.email ? '' : ' · pas d\'adresse e-mail'}</span></span>${puce(STATUTS, e.statut)}</summary>
    <form><div class="actions">${e.site ? externe(e.site, 'Voir le nouveau site', 'btn--encre') : ''}${p.site ? externe(p.site, 'Voir leur site actuel') : ''}<button class="btn btn--petit" type="button" data-fiche="${i}">Ouvrir la fiche</button></div>
      ${stop ? '<p class="erreur">Cette personne a demandé à ne plus être contactée.</p>' : ''}${e.remarque ? `<p class="remarque">${esc(e.remarque)}</p>` : ''}
      <div class="deux"><section><h2>Le mail</h2>
        <div class="champ"><label for="ee-${i}">Destinataire</label><input id="ee-${i}" name="email" type="email" maxlength="160" placeholder="Adresse à trouver"${lu} value="${esc(e.email)}"></div>
        <div class="champ"><label for="eo-${i}">Objet</label><input id="eo-${i}" name="objet" maxlength="200"${lu} value="${esc(e.objet)}"></div>
        <div class="champ"><label for="et-${i}">Texte</label><textarea id="et-${i}" name="texte" rows="20" maxlength="8000"${lu}>${esc(e.texte)}</textarea></div>
        <p class="muted">Ta signature s'ajoute en dessous à l'envoi.</p>
        ${fini || stop ? '' : `<div class="actions">${e.statut === 'valide' ? '<button class="btn btn--ghost btn--petit" type="button" data-e="annuler">Annuler la validation</button>' : '<button class="btn btn--sig btn--petit" type="button" data-e="valider">Valider ce mail</button>'}<button class="btn btn--petit" type="button" data-e="mail">Noter comme envoyé</button></div>`}</section>
      <section><h2>Le formulaire de contact</h2>
        <div class="champ"><label for="ef-${i}">Texte à coller</label><textarea id="ef-${i}" name="formulaire" rows="14" maxlength="4000"${lu}>${esc(e.formulaire)}</textarea></div>
        <div class="actions"><button class="btn btn--encre btn--petit" type="button" data-e="copier">Copier le texte</button>${e.formulaire_url && !stop ? externe(e.formulaire_url, 'Ouvrir leur page de contact') : ''}</div>
        ${fini || stop ? '' : '<p class="muted">Mail ou formulaire, un seul des deux suffit. Une fois le formulaire rempli sur leur site, note-le ici : le mail ne partira pas.</p><div class="actions"><button class="btn btn--petit" type="button" data-e="formulaire">Envoyé par le formulaire</button></div>'}</section></div>
      ${fini ? '' : '<div class="actions enregistrer" hidden><button class="btn btn--encre btn--petit" type="submit">Enregistrer mes corrections</button></div>'}</form></details>`;
}
function vueEnvois() {
  const liste = visibles().filter((p) => envoiDe(p.id)), n = (s) => liste.filter((p) => envoiDe(p.id).statut === s).length;
  $('#vue').innerHTML = `<div class="titre"><div><h1 class="disp">Envois</h1><p>${liste.length ? 'Ouvre un camping, corrige si besoin, puis valide son mail. Rien ne part sans ta validation.' : 'Aucun message préparé pour l\'instant.'}</p></div></div>
    ${STATUTS.filter(([k]) => n(k)).map(([k, nom]) => `<section class="section"><h2>${nom} <span class="n">${n(k)}</span></h2><div class="envois">${liste.filter((p) => envoiDe(p.id).statut === k).map(carteEnvoi).join('')}</div></section>`).join('')}`;
  for (const d of document.querySelectorAll('.envoi')) brancherEnvoi(d);
}
function brancherEnvoi(d) {
  const id = d.dataset.envoi, f = $('form', d), champs = () => Object.fromEntries(new FormData(f));
  // Une correction non enregistrée ne doit pas être perdue par un nouveau dessin de la page.
  const poser = (e) => { envois[envois.findIndex((x) => x.prospect_id === id)] = e; };
  const redessiner = () => { const h = scrollY; vueEnvois(); scrollTo(0, h); };
  const corriges = () => [...document.querySelectorAll('.envoi')].some((x) => x !== d && !$('.enregistrer', x)?.hidden && $('.enregistrer', x));
  const pret = () => { if (corriges()) throw new Error('Enregistre d\'abord tes corrections sur l\'autre camping ouvert.'); };
  d.ontoggle = () => { if (d.open) depliees.add(id); else depliees.delete(id); };
  const enregistrer = async (valider, message) => {
    pret(); poser((await api(`prospects/${id}/envoi`, { method: 'PUT', body: { ...champs(), valider } })).envoi); redessiner(); toast(message);
  };
  const partir = async (canal) => {
    pret();
    const c = champs(), e = envoiDe(id);
    if (Object.keys(c).some((k) => c[k].replace(/\r\n/g, '\n') !== e[k])) await api(`prospects/${id}/envoi`, { method: 'PUT', body: c });
    const r = await api(`prospects/${id}/envoi`, { method: 'POST', body: { canal } });
    prospects[prospects.findIndex((x) => x.id === id)] = r.prospect; actions.unshift(r.action); poser(r.envoi); redessiner();
    toast(r.prospect.prochaine_date ? `Noté. ${r.prospect.prochaine_action} le ${dateFr(r.prospect.prochaine_date)}` : 'Noté');
  };
  f.oninput = () => { const z = $('.enregistrer', d); if (z) z.hidden = false; };
  f.onsubmit = essayer(async (ev) => { ev.preventDefault(); await enregistrer(false, envoiDe(id).statut === 'valide' ? 'Enregistré. Ce mail est à valider de nouveau.' : 'Enregistré'); });
  f.onclick = essayer(async (ev) => {
    const b = ev.target.closest('[data-e]'); if (!b) return;
    const faire = {
      copier: async () => { await navigator.clipboard.writeText(f.elements.formulaire.value); toast('Texte copié'); },
      valider: async () => { const m = manqueEnvoi(champs()); if (m) throw new Error(m); await enregistrer(true, 'Mail validé'); },
      annuler: () => enregistrer(false, 'Validation annulée'),
      mail: async () => { if (confirm('As-tu déjà envoyé ce mail toi-même ? Il sera noté comme envoyé et ne partira pas une deuxième fois.')) await partir('mail'); },
      formulaire: () => partir('formulaire'),
    };
    b.disabled = true;
    try { await faire[b.dataset.e](); } finally { b.disabled = false; }
  });
}

// ---------- Filtres ----------
const filtrer = () => visibles().filter((p) => (!filtre.q || contient(p, filtre.q)) && ['etape', 'refonte', 'priorite', 'departement'].every((k) => !filtre[k] || p[k] === filtre[k]));
function barreFiltres(cles) {
  const listes = {
    etape: [['', 'Tous les contacts'], ...ETAPES], refonte: [['', 'Toutes les refontes'], ...REFONTES], priorite: [['', 'Toutes priorités'], ['A', 'Priorité A'], ['B', 'Priorité B']],
    departement: [['', 'Tous les départements'], ...[...new Set(visibles().map((p) => p.departement).filter(Boolean))].sort().map((d) => [d, d])],
  };
  return `<input type="search" id="q" placeholder="Chercher un nom, une ville" aria-label="Chercher" value="${esc(filtre.q)}">${cles.map((k) => `<select data-filtre="${k}" aria-label="${listes[k][0][1]}">${options(listes[k], filtre[k])}</select>`).join('')}`;
}
function brancherFiltres(redessiner) {
  $('#q').oninput = (e) => { filtre.q = e.target.value; redessiner(); };
  for (const s of document.querySelectorAll('[data-filtre]')) s.onchange = () => { filtre[s.dataset.filtre] = s.value; redessiner(); };
}
const changer = essayer(async (id, champs, message) => {
  try {
    const { prospect } = await api(`prospects/${id}`, { method: 'PUT', body: champs });
    prospects[prospects.findIndex((p) => p.id === id)] = prospect;
    if (message) toast(message);
  } finally { afficher(); }
});
/** Changer d'étape à la main : une affaire close n'a plus de relance prévue. */
const champsEtape = (axeChange, v) => ({ [axeChange]: v, ...(axeChange === 'etape' && ['perdu', 'stop', 'gagne'].includes(v) && { prochaine_action: '', prochaine_date: '' }) });

// ---------- Kanban ----------
function vueKanban() {
  // Un filtre sur l'axe affiché viderait les autres colonnes sans l'expliquer.
  filtre.etape = ''; filtre.refonte = '';
  $('#vue').innerHTML = `<div class="titre"><h1 class="disp">Kanban</h1><div class="segment" role="group" aria-label="Classer par">
      <button type="button" data-axe="etape" aria-pressed="${axe === 'etape'}">Contact</button><button type="button" data-axe="refonte" aria-pressed="${axe === 'refonte'}">Refonte</button></div></div>
    <div class="filtres">${barreFiltres(['priorite', 'departement'])}</div><div class="kanban" id="kanban"></div>`;
  for (const b of document.querySelectorAll('[data-axe]')) b.onclick = () => { axe = b.dataset.axe; garderLocal('axe', axe); vueKanban(); };
  brancherFiltres(dessinerKanban); dessinerKanban();
}
function dessinerKanban() {
  const boite = $('#kanban'), gauche = boite.scrollLeft, liste = filtrer(), cols = axe === 'etape' ? ETAPES : REFONTES, auj = aujourdhui(), MAX = 20;
  boite.innerHTML = cols.map(([id, nom]) => {
    const l = liste.filter((p) => p[axe] === id), tout = ouvertes.has(id);
    return `<section class="colonne" data-col="${id}"><h2><span class="puce" style="--c:${COULEURS[id]}">${nom}</span><span class="muted">${l.length}</span></h2>${(tout ? l : l.slice(0, MAX)).map((p) => `<article class="kcarte" draggable="true" data-id="${p.id}">
      <div class="haut"><button class="nom" type="button" data-fiche="${p.id}">${esc(p.nom)}</button><span class="prio prio--${p.priorite}" title="Priorité ${p.priorite}">${p.priorite}</span></div>
      <span class="sous">${esc(p.ville)}</span>${axe === 'etape' ? (p.refonte !== 'aucune' ? puce(REFONTES, p.refonte) : '') : (p.etape !== 'a_contacter' ? puce(ETAPES, p.etape) : '')}
      ${p.prochaine_date ? `<span class="sous${p.prochaine_date < auj ? ' retard' : ''}">${esc(p.prochaine_action || 'À faire')}, ${dateFr(p.prochaine_date)}</span>` : ''}
      <select data-deplacer aria-label="Déplacer ${esc(p.nom)}">${options(cols, id)}</select></article>`).join('')}
      ${!tout && l.length > MAX ? `<button class="btn btn--petit plus" type="button" data-tout="${id}">Voir les ${l.length - MAX} autres</button>` : ''}</section>`;
  }).join('');
  boite.scrollLeft = gauche;
  const deplacer = async (id, vers) => { const p = trouver(id); if (p && p[axe] !== vers) await changer(id, champsEtape(axe, vers), `${p.nom} : ${nomDe(cols, vers)}`); };
  boite.onchange = (e) => { if (e.target.matches('[data-deplacer]')) deplacer(e.target.closest('[data-id]').dataset.id, e.target.value); };
  boite.onclick = (e) => { const b = e.target.closest('[data-tout]'); if (b) { ouvertes.add(b.dataset.tout); dessinerKanban(); } };
  boite.ondragstart = (e) => { const c = e.target.closest?.('.kcarte'); if (c) { e.dataTransfer.setData('text/plain', c.dataset.id); e.dataTransfer.effectAllowed = 'move'; c.classList.add('glisse'); } };
  boite.ondragend = () => { for (const c of boite.querySelectorAll('.glisse, .cible')) c.classList.remove('glisse', 'cible'); };
  for (const col of boite.querySelectorAll('.colonne')) {
    col.ondragover = (e) => { e.preventDefault(); col.classList.add('cible'); };
    col.ondragleave = (e) => { if (!col.contains(e.relatedTarget)) col.classList.remove('cible'); };
    col.ondrop = (e) => { e.preventDefault(); deplacer(e.dataTransfer.getData('text/plain'), col.dataset.col); };
  }
}

// ---------- Tableau ----------
const COLONNES = [['nom', 'Prospect'], ['priorite', 'Priorité'], ['km', 'Km'], ['etape', 'Contact'], ['refonte', 'Refonte'], ['derniere', 'Dernier échange'], ['prochaine_date', 'Prochaine action'], ['prix', 'Dès (TTC)']];
function vueTableau() {
  $('#vue').innerHTML = `<div class="titre"><h1 class="disp">Tableau</h1><div class="actions"><button class="btn btn--ghost btn--petit" type="button" data-auto>Mise à jour automatique</button><button class="btn btn--ghost btn--petit" type="button" data-importer>Importer</button><button class="btn btn--ghost btn--petit" type="button" id="btnSauver">Télécharger une sauvegarde</button></div></div>
    <div class="filtres">${barreFiltres(['etape', 'refonte', 'priorite', 'departement'])}<span class="muted" id="compte" role="status"></span></div>
    <div class="defile"><table><thead><tr>${COLONNES.map(([k, n]) => `<th scope="col" data-th="${k}"><button type="button">${n}</button></th>`).join('')}</tr></thead><tbody id="corps"></tbody></table></div>`;
  $('#btnSauver').onclick = sauvegarder;
  $('thead').onclick = (e) => { const k = e.target.closest('[data-th]')?.dataset.th; if (k) { tri = { cle: k, sens: tri.cle === k ? -tri.sens : 1 }; dessinerTableau(); } };
  $('#corps').onchange = (e) => { const s = e.target.closest('[data-champ]'); if (s) changer(s.closest('tr').dataset.id, champsEtape(s.dataset.champ, s.value), 'Enregistré'); };
  brancherFiltres(dessinerTableau); dessinerTableau();
}
function dessinerTableau() {
  const dernier = new Map(); for (const a of actions) if (a.type !== 'note' && !dernier.has(a.prospect_id)) dernier.set(a.prospect_id, a);
  const auj = aujourdhui(), rang = { etape: ETAPES, refonte: REFONTES };
  const val = (p) => (tri.cle === 'derniere' ? dernier.get(p.id)?.jour : rang[tri.cle] ? rang[tri.cle].findIndex(([k]) => k === p[tri.cle]) : p[tri.cle]);
  const vide = (v) => v === null || v === undefined || v === '';
  // Les cases vides restent toujours en bas.
  const liste = filtrer().sort((a, b) => {
    const x = val(a), y = val(b);
    if (vide(x) || vide(y)) return vide(x) - vide(y);
    return tri.sens * (typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'fr')) || (a.km ?? 999) - (b.km ?? 999);
  });
  for (const th of document.querySelectorAll('[data-th]')) { if (th.dataset.th === tri.cle) th.setAttribute('aria-sort', tri.sens > 0 ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort'); }
  $('#compte').textContent = pluriel(liste.length, 'prospect');
  $('#corps').innerHTML = liste.map((p) => {
    const d = dernier.get(p.id);
    return `<tr data-id="${p.id}"><td><button class="nom" type="button" data-fiche="${p.id}">${esc(p.nom)}</button><span class="sous">${esc(p.ville)}</span></td>
      <td><span class="prio prio--${p.priorite}">${p.priorite}</span></td><td class="nb">${p.km === null ? '' : nombre(p.km)}</td>
      <td><select data-champ="etape" aria-label="Contact, ${esc(p.nom)}">${options(ETAPES, p.etape)}</select></td><td><select data-champ="refonte" aria-label="Refonte, ${esc(p.nom)}">${options(REFONTES, p.refonte)}</select></td>
      <td>${d ? `${TYPES[d.type]}<span class="sous">${dateFr(d.jour)}</span>` : ''}</td>
      <td>${p.prochaine_date ? `${esc(p.prochaine_action || 'À faire')}<span class="sous${p.prochaine_date < auj ? ' retard' : ''}">${dateFr(p.prochaine_date)}</span>` : ''}</td><td class="nb">${p.prix === null ? '' : euros(p.prix)}</td></tr>`;
  }).join('') || `<tr><td colspan="${COLONNES.length}">Aucun prospect ne correspond à ces filtres.</td></tr>`;
}
function sauvegarder() {
  const contenu = {
    prospects: prospects.map(({ id, cree_le, maj_le, ...p }) => ({ ...p, actions: actionsDe(id).map(({ type, resultat, jour, texte }) => ({ type, resultat, jour, texte })),
      ...(envoiDe(id) && { envoi: (({ prospect_id, manuel, maj_le: _, ...e }) => e)(envoiDe(id)) }) })),
    modeles: modeles.map(({ id, ordre, ...m }) => m),
  };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(contenu, null, 1)], { type: 'application/json' }));
  a.download = `prospection-webo-${aujourdhui()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// ---------- Conversion ----------
function vueConversion() {
  const liste = visibles(), par = new Map();
  for (const a of actions) { if (!par.has(a.prospect_id)) par.set(a.prospect_id, []); par.get(a.prospect_id).push(a); }
  const atteints = liste.map((p) => paliers(p, par.get(p.id) || []));
  const n = (k) => atteints.filter((x) => x[k]).length, total = liste.length;
  const etapes = [['Dans la liste', total], ['Contactés', n('contacte')], ['Ont répondu', n('repondu')], ['Rendez-vous', n('rdv')], ['Devis', n('devis')], ['Gagnés', n('gagne')]];
  const ids = new Set(liste.map((p) => p.id)), depuis = jourParis(new Date(Date.now() - 30 * 86400000));
  const recentes = actions.filter((a) => ids.has(a.prospect_id) && a.jour >= depuis);
  const somme = (e) => liste.filter((p) => p.etape === e).reduce((s, p) => s + (p.prix || 0), 0);
  const court = (l) => { const max = Math.max(1, ...l.map((x) => x[1])); return l.map(([nom, v]) => `<div class="palier palier--court"><span>${nom}</span><span class="barre"><i style="--p:${(v / max) * 100}%"></i></span><b>${nombre(v)}</b></div>`).join(''); };
  $('#vue').innerHTML = `<div class="titre"><h1 class="disp">Conversion</h1></div>
    <div class="bloc"><h2>Du premier message au client</h2><div style="display:grid;gap:10px">${etapes.map(([nom, v], i) => `<div class="palier"><span>${nom}</span><span class="barre"><i style="--p:${total ? (v / total) * 100 : 0}%"></i></span><b>${nombre(v)}</b>
      <span class="taux">${i && etapes[i - 1][1] ? `${nombre(Math.round((v / etapes[i - 1][1]) * 100))} %` : ''}</span></div>`).join('')}</div>
      <p class="muted">Un prospect classé sans suite garde les paliers qu'il a franchis. Le pourcentage compare chaque palier au précédent.</p></div>
    <div class="deux section">
      <div class="bloc"><h2>Où en sont les refontes</h2><div style="display:grid;gap:10px">${court(REFONTES.map(([k, nom]) => [nom, liste.filter((p) => p.refonte === k).length]))}</div></div>
      <div class="bloc"><h2>Tes 30 derniers jours</h2><div style="display:grid;gap:10px">${court([['E-mails', 'email'], ['Relances', 'relance'], ['Appels', 'appel'], ['Réponses reçues', 'reponse'], ['Rendez-vous', 'rdv'], ['Devis', 'devis']].map(([nom, t]) => [nom, recentes.filter((a) => a.type === t).length]))}</div></div>
      <div class="bloc"><h2>Montants, prix de départ TTC</h2><dl class="infos"><dt>Devis en attente</dt><dd><strong>${euros(somme('devis'))}</strong></dd><dt>Gagné</dt><dd><strong>${euros(somme('gagne'))}</strong></dd></dl><p class="muted">Calculé avec le prix inscrit sur chaque fiche. Corrige-le quand le devis est signé.</p></div>
    </div>`;
}

// ---------- Messages ----------
function vueMessages() {
  $('#vue').innerHTML = `<div class="titre"><div><h1 class="disp">Messages</h1><p>[Camping], [Ville] et [Accroche personnalisée] se remplissent tout seuls depuis chaque fiche.</p></div><button class="btn btn--sig" type="button" id="btnModele">+ Nouveau message</button></div>
    <div class="deux">${modeles.map((m) => `<form class="bloc modele" data-m="${m.id}"><div class="champ"><label for="mn-${m.id}">Nom</label><input id="mn-${m.id}" name="nom" required value="${esc(m.nom)}"></div>
      <div class="champ"><label for="mu-${m.id}">Quand l'utiliser</label><input id="mu-${m.id}" name="usage" value="${esc(m.usage)}"></div>
      <div class="champ"><label for="mo-${m.id}">Objet de l'e-mail</label><input id="mo-${m.id}" name="objet" value="${esc(m.objet)}"></div>
      <div class="champ"><label for="mt-${m.id}">Texte</label><textarea id="mt-${m.id}" name="texte">${esc(m.texte)}</textarea></div>
      <div class="actions"><button class="btn btn--encre btn--petit" type="submit">Enregistrer</button><button class="btn btn--petit" type="button" data-suppr>Supprimer</button></div></form>`).join('') || '<div class="vide"><p>Aucun message pour l\'instant. Crée ton premier e-mail type.</p></div>'}</div>`;
  $('#btnModele').onclick = essayer(async () => {
    const m = { nom: 'Nouveau message', usage: '', objet: '', texte: 'Bonjour,\n\n[Accroche personnalisée]\n\n' };
    const { id } = await api('modeles', { method: 'POST', body: m });
    modeles.push({ ...m, id }); vueMessages(); $(`#mn-${id}`).select();
  });
  for (const f of document.querySelectorAll('.modele')) {
    const m = modeles.find((x) => x.id === f.dataset.m);
    f.onsubmit = essayer(async (e) => {
      e.preventDefault();
      const c = Object.fromEntries(new FormData(f));
      await api(`modeles/${m.id}`, { method: 'PUT', body: c }); Object.assign(m, c); toast('Message enregistré');
    });
    $('[data-suppr]', f).onclick = essayer(async () => {
      if (!confirm(`Supprimer le message « ${m.nom} » ?`)) return;
      await api(`modeles/${m.id}`, { method: 'DELETE' }); modeles = modeles.filter((x) => x !== m); vueMessages();
    });
  }
}

// ---------- Fiche ----------
const fiche = $('#fiche'), boite = $('#boite');
let courant = null, brouillon = null;
for (const d of [fiche, boite]) d.addEventListener('mousedown', (e) => { if (e.target === d) d.requestClose ? d.requestClose() : d.close(); });
fiche.addEventListener('cancel', (e) => { if (e.target === fiche && !quitterNote()) e.preventDefault(); });
fiche.addEventListener('close', () => { courant = null; brouillon = null; if (!$('#vueApp').hidden) afficher(); });
const quitterNote = () => !brouillon?.texte?.trim() || confirm('Ta note n\'est pas enregistrée. Fermer quand même ?');

const dejaContacte = (p) => actionsDe(p.id).some((a) => ['email', 'relance', 'appel'].includes(a.type)) || p.etape !== 'a_contacter';
function ouvrirFiche(id, type) {
  courant = id; brouillon = null;
  if (type) { const p = trouver(id); choisirType(/appel|rappeler/i.test(p.prochaine_action) ? 'appel' : p.etape === 'rdv' ? 'note' : dejaContacte(p) ? 'relance' : 'email', false); }
  dessinerFiche();
  if (!fiche.open) fiche.showModal();
  fiche.scrollTop = 0;
}
function proposer() {
  const p = trouver(courant);
  Object.assign(brouillon, suite(p, actionsDe(p.id), brouillon));
}
function choisirType(type, dessiner = true) {
  brouillon = { type, resultat: '', jour: aujourdhui(), texte: brouillon?.texte || '' };
  proposer(); if (dessiner) dessinerNote();
}
async function enregistrerFiche(champs, message = 'Enregistré') {
  const { prospect } = await api(`prospects/${courant}`, { method: 'PUT', body: champs });
  prospects[prospects.findIndex((p) => p.id === courant)] = prospect;
  if (brouillon) proposer();
  dessinerFiche(); toast(message);
}
function dessinerFiche() {
  const p = trouver(courant), h = actionsDe(p.id), stop = p.etape === 'stop', haut = fiche.scrollTop;
  const e = envoiDe(p.id);
  const infos = [['Interlocuteur', p.contact], ['Téléphone', p.telephone], ['E-mail', p.email], ['Type', p.type], ['Étoiles', p.etoiles], ['Emplacements', p.emplacements], ['Google', p.note_google && `${nombre(p.note_google)} sur 5${p.avis_google ? `, ${nombre(p.avis_google)} avis}` : ''}`], ['Prix de départ', p.prix && `${euros(p.prix)} TTC${p.mensuel ? `, puis ${euros(p.mensuel)} TTC par mois` : ''}`]].filter(([, v]) => v);
  fiche.innerHTML = `<header class="fiche__tete"><h1 class="disp" id="fTitre">${esc(p.nom)}</h1><button class="fermer" type="button" data-a="fermer" aria-label="Fermer">✕</button>
      <p class="muted">${[esc(p.ville), p.departement && esc(p.departement), p.km !== null && `${nombre(p.km)} km`, `Priorité ${p.priorite}`].filter(Boolean).join(' · ')}</p></header>
    <div class="fiche__corps">
      <section>${stop ? '<p class="erreur">Cette personne a demandé à ne plus être contactée.</p>' : ''}
        <div class="actions">${p.telephone && !stop ? `<a class="btn btn--encre btn--petit" href="tel:${esc(p.telephone.replace(/[^\d+]/g, ''))}">Appeler</a>` : ''}${stop ? '' : '<button class="btn btn--encre btn--petit" type="button" data-a="ecrire">Préparer un message</button>'}
          ${p.site ? `<a class="btn btn--ghost btn--petit" href="${esc(p.site)}" target="_blank" rel="noopener noreferrer">Voir leur site</a>` : ''}</div>
        <div class="grille"><div class="champ"><label for="fEtape">Contact</label><select id="fEtape" data-champ="etape">${options(ETAPES, p.etape)}</select></div>
          <div class="champ"><label for="fRefonte">Refonte</label><select id="fRefonte" data-champ="refonte">${options(REFONTES, p.refonte)}</select></div>
          <div class="champ"><label for="fAction">Prochaine action</label><input id="fAction" data-champ="prochaine_action" maxlength="160" placeholder="Rappeler, envoyer le devis" value="${esc(p.prochaine_action)}"></div>
          <div class="champ"><label for="fDate">Date prévue</label><input id="fDate" type="date" data-champ="prochaine_date" value="${esc(p.prochaine_date)}"></div></div></section>
      <section class="noter" id="noter"></section>
      ${e ? `<section><h2>Premier message</h2><p>${puce(STATUTS, e.statut)}</p><div class="actions">${e.site ? externe(e.site, 'Voir le nouveau site', 'btn--encre') : ''}<button class="btn btn--ghost btn--petit" type="button" data-a="envoi">Mail et texte du formulaire</button></div></section>` : ''}
      ${p.constat || p.accroche || p.offre ? `<section><h2>Pour préparer l'échange</h2>${p.constat ? `<p>${esc(p.constat)}</p>` : ''}${p.accroche ? `<p><strong>Accroche.</strong> ${esc(p.accroche)}</p>` : ''}${p.offre ? `<p><strong>À proposer.</strong> ${esc(p.offre)}${p.offre_suite ? `, puis ${esc(p.offre_suite.charAt(0).toLowerCase() + p.offre_suite.slice(1))}` : ''}.</p>` : ''}</section>` : ''}
      <section><h2>Maquettes et documents</h2>${p.liens.map((l, i) => `<div class="lien-ligne"><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.nom)}</a><button class="discret" type="button" data-a="retirerLien" data-i="${i}" aria-label="Retirer ${esc(l.nom)}">Retirer</button></div>`).join('')}
        <form class="grille" id="formLien"><div class="champ"><label for="nlNom">Nom</label><input id="nlNom" name="nom" maxlength="80" placeholder="Maquette Figma"></div><div class="champ"><label for="nlUrl">Lien</label><input id="nlUrl" name="url" inputmode="url" required placeholder="https://"></div><button class="btn btn--ghost btn--petit" type="submit" style="justify-self:start">Ajouter le lien</button></form></section>
      <section><h2>Historique</h2>${h.length ? `<ul class="histo">${h.map((a) => `<li><time datetime="${a.jour}">${dateFr(a.jour)}</time><div><strong>${TYPES[a.type]}</strong>${a.resultat ? ` : ${esc(nomDe(RESULTATS[a.type] || [], a.resultat).toLowerCase())}` : ''}${a.texte ? `<p>${esc(a.texte)}</p>` : ''}</div><button class="discret" type="button" data-a="supprAction" data-id="${a.id}">Effacer</button></li>`).join('')}</ul>` : '<p class="muted">Aucun échange pour l\'instant.</p>'}</section>
      <section><h2>Informations</h2><dl class="infos">${infos.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>${p.notes ? `<p style="white-space:pre-line">${esc(p.notes)}</p>` : ''}
        <div class="actions"><button class="btn btn--ghost btn--petit" type="button" data-a="modifier">Modifier les informations</button><button class="btn btn--petit" type="button" data-a="supprimer">Supprimer la fiche</button></div></section>
    </div>`;
  dessinerNote(); fiche.scrollTop = haut;
  $('#formLien').onsubmit = essayer(async (e) => {
    e.preventDefault();
    const l = Object.fromEntries(new FormData(e.target)), avant = p.liens.length;
    await enregistrerFiche({ liens: [...p.liens, l] }, 'Lien ajouté');
    if (trouver(courant).liens.length === avant) toast('Ce lien n\'est pas une adresse web valide.');
  });
}
fiche.addEventListener('change', essayer(async (e) => {
  const c = e.target.dataset.champ;
  if (c) await enregistrerFiche(champsEtape(c, e.target.value));
}));
fiche.addEventListener('click', essayer(async (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const p = trouver(courant);
  const faire = {
    fermer: () => { if (quitterNote()) fiche.close(); },
    envoi: () => {
      if (!quitterNote()) return;
      depliees.clear(); depliees.add(p.id); fiche.close();
      if (vueActive() === 'envois') vueEnvois(); else location.hash = 'envois';
      // La page se dessine au changement d'adresse, juste après.
      setTimeout(() => $(`[data-envoi="${p.id}"]`)?.scrollIntoView({ block: 'start' }), 60);
    },
    ecrire: () => ouvrirMessage(p),
    modifier: () => ouvrirFormulaire(p),
    retirerLien: () => enregistrerFiche({ liens: p.liens.filter((_, i) => i !== Number(b.dataset.i)) }, 'Lien retiré'),
    supprAction: async () => {
      if (!confirm('Effacer cette ligne de l\'historique ? L\'étape du prospect ne change pas.')) return;
      await api(`actions/${b.dataset.id}`, { method: 'DELETE' }); actions = actions.filter((a) => a.id !== b.dataset.id); dessinerFiche();
    },
    supprimer: async () => {
      if (!confirm(`Supprimer définitivement ${p.nom} et son historique ?`)) return;
      await api(`prospects/${p.id}`, { method: 'DELETE' });
      envois = envois.filter((x) => x.prospect_id !== p.id); prospects = prospects.filter((x) => x !== p); actions = actions.filter((a) => a.prospect_id !== p.id); fiche.close();
    },
  };
  await faire[b.dataset.a]?.();
}));

/** « Que s'est-il passé ? » : un type, un résultat, et la suite déjà proposée. */
function dessinerNote() {
  const z = $('#noter'), p = trouver(courant), b = brouillon;
  const types = [dejaContacte(p) ? 'relance' : 'email', 'appel', 'reponse', 'rdv', 'devis', 'note'];
  z.innerHTML = `<h2>Que s'est-il passé ?</h2><div class="choix">${types.map((t) => `<button type="button" data-type="${t}" aria-pressed="${b?.type === t}">${TYPES[t]}</button>`).join('')}</div>
    ${b ? `<form class="formAction">${RESULTATS[b.type] ? `<div class="choix" role="group" aria-label="Résultat">${RESULTATS[b.type].map(([k, n]) => `<button type="button" data-res="${k}" aria-pressed="${b.resultat === k}">${n}</button>`).join('')}</div>` : ''}
      <div class="grille"><div class="champ"><label for="aJour">${b.type === 'rdv' ? 'Date du rendez-vous' : 'Date'}</label><input id="aJour" type="date" required value="${b.jour}"></div></div>
      <div class="champ"><label for="aTexte">Détails</label><textarea id="aTexte" rows="3" maxlength="4000" placeholder="Ce qui a été dit, ce qu'il attend">${esc(b.texte)}</textarea></div>
      ${b.type === 'note' ? '' : `<div class="apres"><strong>Et ensuite</strong><div class="grille"><div class="champ"><label for="aEtape">Contact</label><select id="aEtape">${options(ETAPES, b.etape)}</select></div>
        <div class="champ"><label for="aAction">Prochaine action</label><input id="aAction" maxlength="160" value="${esc(b.prochaine_action)}" placeholder="Rien de prévu"></div>
        <div class="champ"><label for="aDate">Date prévue</label><input id="aDate" type="date" value="${esc(b.prochaine_date)}"></div></div></div>`}
      <div class="actions"><button class="btn btn--sig" type="submit">Enregistrer</button><button class="btn" type="button" data-annuler>Annuler</button></div></form>` : ''}`;
  z.onclick = (e) => {
    const t = e.target.closest('[data-type]'), r = e.target.closest('[data-res]');
    if (t) { choisirType(t.dataset.type); $(`[data-type=${t.dataset.type}]`, z).focus(); }
    if (r) { b.resultat = b.resultat === r.dataset.res ? '' : r.dataset.res; proposer(); dessinerNote(); $(`[data-res=${r.dataset.res}]`, z).focus(); }
    if (e.target.closest('[data-annuler]')) { brouillon = null; dessinerNote(); }
  };
  if (!b) return;
  $('#aTexte').oninput = (e) => { b.texte = e.target.value; };
  $('#aJour').onchange = (e) => { if (e.target.value) { b.jour = e.target.value; proposer(); dessinerNote(); } };
  if (b.type !== 'note') {
    $('#aEtape').onchange = (e) => { b.etape = e.target.value; };
    $('#aAction').oninput = (e) => { b.prochaine_action = e.target.value; };
    $('#aDate').onchange = (e) => { b.prochaine_date = e.target.value; };
  }
  $('form', z).onsubmit = essayer(async (e) => {
    e.preventDefault();
    const bouton = $('[type=submit]', z); bouton.disabled = true;
    try {
      const r = await api(`prospects/${p.id}/actions`, { method: 'POST', body: b });
      prospects[prospects.findIndex((x) => x.id === p.id)] = r.prospect;
      actions.unshift(r.action); actions.sort((x, y) => y.jour.localeCompare(x.jour) || y.cree_le - x.cree_le);
      brouillon = null; dessinerFiche();
      toast(r.prospect.prochaine_date ? `Noté. ${r.prospect.prochaine_action || 'Prochaine action'} le ${dateFr(r.prospect.prochaine_date)}` : 'Noté');
    } finally { bouton.disabled = false; }
  });
}

// ---------- Fenêtres : message, prospect, import ----------
boite.addEventListener('click', (e) => { if (e.target.closest('[data-fermer]')) boite.close(); });
function ouvrirMessage(p) {
  if (!modeles.length) { toast('Crée d\'abord un message dans l\'onglet Messages.'); return; }
  const n = actionsDe(p.id).filter((a) => a.type === 'relance').length, public_ = /public/i.test(p.type);
  const cherche = (re) => modeles.find((m) => re.test(m.nom));
  const choisi = (dejaContacte(p) ? cherche(n ? /relance 2/i : /relance 1/i) : public_ ? cherche(/mairie/i) : p.priorite === 'A' ? cherche(/refaire/i) : cherche(/photo/i)) || modeles[0];
  boite.innerHTML = `<form><h1 class="disp" id="bTitre">Message pour ${esc(p.nom)}</h1><div class="champ"><label for="xModele">Modèle</label><select id="xModele">${options(modeles.map((m) => [m.id, m.nom]), choisi.id)}</select></div>
    ${p.email ? '' : '<p class="erreur">Pas d\'adresse e-mail sur cette fiche. Tu peux copier le texte, ou appeler.</p>'}
    <div class="champ"><label for="xObjet">Objet</label><input id="xObjet"></div><div class="champ"><label for="xTexte">Texte</label><textarea id="xTexte" rows="14"></textarea></div>
    <p class="muted">Rien ne part d'ici : le message s'ouvre dans ta messagerie et c'est toi qui l'envoies. Une fois parti, note-le pour programmer la relance.</p>
    <div class="actions">${p.email ? '<button class="btn btn--encre" type="submit">Ouvrir dans ma messagerie</button>' : ''}<button class="btn btn--ghost" type="button" id="xCopier">Copier</button><button class="btn btn--sig" type="button" id="xNoter">C'est envoyé</button><button class="btn" type="button" data-fermer>Fermer</button></div></form>`;
  const poser = () => { const m = modeles.find((x) => x.id === $('#xModele').value); $('#xObjet').value = remplir(m.objet, p); $('#xTexte').value = remplir(m.texte, p); };
  $('#xModele').onchange = poser; poser();
  $('form', boite).onsubmit = (e) => { e.preventDefault(); location.href = `mailto:${encodeURIComponent(p.email).replace('%40', '@')}?subject=${encodeURIComponent($('#xObjet').value)}&body=${encodeURIComponent($('#xTexte').value.replace(/\n/g, '\r\n'))}`; };
  $('#xCopier').onclick = essayer(async () => { await navigator.clipboard.writeText($('#xTexte').value); toast('Texte copié'); });
  $('#xNoter').onclick = () => {
    const objet = $('#xObjet').value.trim();
    boite.close(); brouillon = { texte: objet ? `Objet : ${objet}` : '' };
    choisirType(dejaContacte(p) ? 'relance' : 'email'); $('#noter').scrollIntoView({ block: 'center' });
  };
  boite.showModal();
}
const CHAMPS = [['nom', 'Nom', 'required'], ['ville', 'Ville'], ['contact', 'Interlocuteur'], ['telephone', 'Téléphone', 'type="tel"'], ['email', 'E-mail', 'type="email"'], ['site', 'Site', 'inputmode="url"'], ['departement', 'Département'], ['type', 'Type'],
  ['km', 'Distance en km', 'inputmode="decimal"'], ['prix', 'Prix de départ, € TTC', 'inputmode="decimal"'], ['mensuel', 'Mensuel, € TTC', 'inputmode="decimal"'], ['offre', 'À proposer']];
function ouvrirFormulaire(p) {
  const v = p || { secteur: secteur || prospects[0]?.secteur || 'Campings', priorite: 'B' };
  boite.innerHTML = `<form><h1 class="disp" id="bTitre">${p ? 'Modifier' : 'Nouveau prospect'}</h1><div class="grille">${CHAMPS.map(([k, n, plus = '']) => `<div class="champ"><label for="p-${k}">${n}</label><input id="p-${k}" name="${k}" ${plus} value="${esc(v[k])}"></div>`).join('')}
      <div class="champ"><label for="p-priorite">Priorité</label><select id="p-priorite" name="priorite">${options([['A', 'A, à contacter en premier'], ['B', 'B']], v.priorite)}</select></div>
      <div class="champ"><label for="p-secteur">Secteur</label><input id="p-secteur" name="secteur" required list="secteurs" value="${esc(v.secteur)}"><datalist id="secteurs">${[...new Set(prospects.map((x) => x.secteur))].map((s) => `<option value="${esc(s)}">`).join('')}</datalist></div></div>
    ${[['constat', 'Ce que tu as vu'], ['accroche', 'Accroche personnalisée'], ['notes', 'Notes']].map(([k, n]) => `<div class="champ"><label for="p-${k}">${n}</label><textarea id="p-${k}" name="${k}" rows="3">${esc(v[k])}</textarea></div>`).join('')}
    <p class="erreur" role="alert" hidden></p><div class="actions"><button class="btn btn--sig" type="submit">${p ? 'Enregistrer' : 'Ajouter'}</button><button class="btn" type="button" data-fermer>Annuler</button></div></form>`;
  $('form', boite).onsubmit = async (e) => {
    e.preventDefault();
    const c = Object.fromEntries(new FormData(e.target));
    try {
      if (p) { await enregistrerFiche(c); boite.close(); } else {
        const { prospect } = await api('prospects', { method: 'POST', body: c });
        prospects.push(prospect); boite.close(); afficher(); ouvrirFiche(prospect.id);
      }
    } catch (err) { const z = $('.erreur', boite); if (z) { z.textContent = err.message; z.hidden = false; } }
  };
  boite.showModal();
}
$('#btnAjouter').onclick = () => ouvrirFormulaire();
function ouvrirImport() {
  boite.innerHTML = `<form><h1 class="disp" id="bTitre">Importer une liste</h1><p>Choisis une sauvegarde de cet espace (.json) ou un tableau exporté en CSV avec au moins une colonne « Nom » ou « Camping ».</p>
    <div class="champ"><label for="iFichier">Fichier</label><input id="iFichier" type="file" accept=".json,.csv,text/csv,application/json" required></div>
    <div class="champ"><label for="iSecteur">Secteur, pour un CSV</label><input id="iSecteur" required value="${esc(secteur || prospects[0]?.secteur || 'Campings')}"></div>
    <p class="muted">Les prospects déjà présents ne sont jamais écrasés : seules leurs cases vides sont complétées.</p><p class="erreur" role="alert" hidden></p>
    <div class="actions"><button class="btn btn--sig" type="submit">Importer</button><button class="btn" type="button" data-fermer>Annuler</button></div></form>`;
  $('form', boite).onsubmit = async (e) => {
    e.preventDefault();
    try {
      const texte = await $('#iFichier').files[0].text();
      let contenu;
      if (/^\s*[[{]/.test(texte)) {
        try { contenu = JSON.parse(texte); } catch { throw new Error('Ce fichier JSON est abîmé.'); }
        if (Array.isArray(contenu)) contenu = { prospects: contenu };
      } else contenu = { prospects: depuisCsv(texte, $('#iSecteur').value.trim()) };
      if (!contenu.prospects?.length) throw new Error('Aucun prospect trouvé. Vérifie qu\'une colonne s\'appelle « Nom » ou « Camping ».');
      const r = await api('import', { method: 'POST', body: contenu });
      boite.close(); await charger();
      toast(`${pluriel(r.ajoutes, 'prospect')} ajouté${r.ajoutes > 1 ? 's' : ''}, ${nombre(r.completes)} complété${r.completes > 1 ? 's' : ''}${r.envois ? `, ${pluriel(r.envois, 'message')} à relire` : ''}`);
    } catch (err) { const z = $('.erreur', boite); z.textContent = err.message; z.hidden = false; }
  };
  boite.showModal();
}

const quand = (ms) => new Date(ms).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
async function ouvrirAuto(nouvelle = '') {
  const { cle, journal } = await api('cle');
  boite.innerHTML = `<form><h1 class="disp" id="bTitre">Mise à jour automatique</h1>
    <p>Avec cette clé, Claude ajoute ici les nouveaux prospects, les prix et les maquettes, sans fichier à importer. Il ne remplace jamais ce que tu as corrigé, ne touche ni à tes étapes de contact ni à tes relances, et ne peut rien supprimer.</p>
    ${nouvelle ? `<div class="champ"><label for="cCle">Ta clé, affichée une seule fois</label><input id="cCle" readonly value="${esc(nouvelle)}"></div><p class="muted">Colle-la dans les réglages du projet Claude, jamais dans une conversation.</p>`
    : `<p><strong>${cle ? `Clé active, créée le ${quand(cle.cree_le)}.` : 'Aucune clé active.'}</strong> ${cle ? (cle.vue_le ? `Utilisée pour la dernière fois le ${quand(cle.vue_le)}.` : 'Pas encore utilisée.') : ''}</p>`}
    <div class="actions">${nouvelle ? '<button class="btn btn--sig" type="button" id="cCopier">Copier la clé</button>' : `<button class="btn ${cle ? 'btn--ghost' : 'btn--sig'}" type="button" id="cCreer">${cle ? 'Remplacer la clé' : 'Créer la clé'}</button>${cle ? '<button class="btn btn--danger" type="button" id="cCouper">Désactiver</button>' : ''}`}<button class="btn" type="button" data-fermer>Fermer</button></div>
    ${journal.length ? `<h2>Dernières mises à jour</h2><ul class="histo">${journal.map((j) => `<li><time>${dateFr(jourParis(new Date(j.cree_le)))}</time><div>${esc(j.resume)}<span class="sous">${[j.ajoutes && pluriel(j.ajoutes, 'ajout'), j.modifies && `${pluriel(j.modifies, 'fiche')} à jour`].filter(Boolean).join(', ')}</span></div></li>`).join('')}</ul>` : ''}</form>`;
  $('form', boite).onsubmit = (e) => e.preventDefault();
  if (nouvelle) $('#cCopier').onclick = essayer(async () => { await navigator.clipboard.writeText(nouvelle); toast('Clé copiée'); });
  else {
    $('#cCreer').onclick = essayer(async () => {
      if (cle && !confirm('L\'ancienne clé cessera de marcher. Continuer ?')) return;
      await ouvrirAuto((await api('cle', { method: 'POST' })).cle);
    });
    if (cle) $('#cCouper').onclick = essayer(async () => { await api('cle', { method: 'DELETE' }); await ouvrirAuto(); });
  }
  if (!boite.open) boite.showModal();
}

// La page se rafraîchit seule, sauf pendant une saisie.
async function rafraichir() {
  const occupe = () => document.hidden || $('#vueApp').hidden || $('dialog[open]') || vueActive() === 'messages' || $('.envoi[open]') || document.activeElement?.matches('input, select, textarea') || $('.glisse');
  if (occupe()) return;
  const d = await api('donnees').catch(() => null);
  if (!d || occupe() || JSON.stringify(d) === JSON.stringify({ prospects, actions, modeles, envois })) return;
  ({ prospects, actions, modeles, envois } = d); afficher();
}
setInterval(rafraichir, 60000);
document.addEventListener('visibilitychange', rafraichir);

essayer(charger)();
