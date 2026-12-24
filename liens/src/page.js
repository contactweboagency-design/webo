// Contenu d'une page de liens : validation, choix des couleurs lisibles, rendu HTML.
// Fonctions pures, testées dans test/page.test.js.
import { ICONES, RESEAUX } from './icones.js';

export const POLICES = {
  impact: { nom: 'Impact', famille: "'Bricolage', 'Arial Narrow', sans-serif", graisse: 800, largeur: '75%', approche: '-0.02em', echelle: 1 },
  sobre: { nom: 'Sobre', famille: "'Instrument', system-ui, sans-serif", graisse: 600, largeur: '100%', approche: '-0.025em', echelle: 0.66 },
  classique: { nom: 'Classique', famille: "Georgia, 'Times New Roman', serif", graisse: 400, largeur: '100%', approche: '-0.02em', echelle: 0.7 },
};
export const FORMES = { pilule: ['Pilule', '999px'], doux: ['Arrondi', '18px'], carre: ['Carré', '0px'] };
export const ENTETES = { simple: 'Bannière et profil', photo: 'Grande photo plein écran' };
export const DISPOSITIONS = { boutons: 'Boutons', bandeaux: 'Bandeaux photo et liste, sans boutons' };
export const FORMATS = { bouton: 'Bouton', tuile: 'Tuile photo (deux par ligne)', puce: 'Petit bouton (plusieurs par ligne)' };
export const THEME_DEFAUT = { fond: '#F4EFE6', bouton: '#141210', accent: '#FF4B23', accent2: '#FFB03A', police: 'impact', forme: 'doux', entete: 'simple', disposition: 'boutons' };

const ENCRE = '#141210', BLANC = '#FFFFFF';

export const echapper = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const texte = (v, max) => String(v ?? '').trim().slice(0, max);
const couleur = (v, defaut) => (/^#[0-9a-f]{6}$/i.test(v || '') ? v.toUpperCase() : defaut);
const date = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : '');
const image = (v) => (/^\/(i|img)\/[a-z0-9/_-]+(\.[a-z]+)?$/i.test(v || '') ? v : '');
const parmi = (v, table, defaut) => (Object.hasOwn(table, v ?? '') ? v : defaut);

/** Adresse sûre (http, https, mailto, tel) ou chaîne vide. Complète « monsite.fr », les emails et les téléphones. */
export function adresse(v) {
  let s = texte(v, 1000);
  if (!s) return '';
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) {
    if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(s)) s = `mailto:${s}`;
    else if (/^\+?[\d\s().-]{8,}$/.test(s)) s = `tel:${s.replace(/[^\d+]/g, '')}`;
    else s = `https://${s}`;
  }
  try {
    const u = new URL(s);
    if (!['http:', 'https:', 'mailto:', 'tel:'].includes(u.protocol)) return '';
    if (u.protocol.startsWith('http') && !u.hostname.includes('.')) return '';
    return u.href;
  } catch { return ''; }
}

/** Remet n'importe quelle entrée au format attendu. Rien d'autre n'entre dans la base. */
export function normaliser(c = {}) {
  const t = c.theme || {};
  const vus = new Set();
  const liens = (Array.isArray(c.liens) ? c.liens : []).slice(0, 60).map((l, i) => {
    let id = /^[a-z0-9]{1,12}$/.test(l?.id || '') ? l.id : `l${i}`;
    while (vus.has(id)) id = `${id.slice(0, 8)}x${vus.size}`;
    vus.add(id);
    const commun = { id, titre: texte(l?.titre, 120), actif: l?.actif !== false };
    if (l?.type === 'titre') return { ...commun, type: 'titre' };
    return {
      ...commun, type: 'lien', sous: texte(l?.sous, 160), url: adresse(l?.url), image: image(l?.image),
      icone: parmi(l?.icone, ICONES, ''), une: !!l?.une, format: parmi(l?.format, FORMATS, 'bouton'), debut: date(l?.debut), fin: date(l?.fin),
    };
  });
  return {
    nom: texte(c.nom, 80), accroche: texte(c.accroche, 80), bio: texte(c.bio, 400), avatar: image(c.avatar), banniere: image(c.banniere),
    mention: c.mention !== false,
    theme: {
      fond: couleur(t.fond, THEME_DEFAUT.fond), bouton: couleur(t.bouton, THEME_DEFAUT.bouton),
      accent: couleur(t.accent, THEME_DEFAUT.accent), accent2: couleur(t.accent2, ''),
      police: parmi(t.police, POLICES, THEME_DEFAUT.police), forme: parmi(t.forme, FORMES, THEME_DEFAUT.forme),
      entete: parmi(t.entete, ENTETES, THEME_DEFAUT.entete),
      disposition: parmi(t.disposition, DISPOSITIONS, THEME_DEFAUT.disposition),
    },
    reseaux: (Array.isArray(c.reseaux) ? c.reseaux : []).slice(0, 12)
      .filter((r) => Object.hasOwn(RESEAUX, r?.type ?? '')).map((r) => ({ type: r.type, url: adresse(r.url) })),
    liens,
  };
}

// ---------- Contraste ----------
function luminance(hex) {
  const [r, v, b] = [1, 3, 5].map((i) => {
    const x = parseInt(hex.slice(i, i + 2), 16) / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}
export function contraste(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
/** Encre ou blanc : celle qui se lit le mieux sur toutes les couleurs données. */
export function lisible(...fonds) {
  const pire = (c) => Math.min(...fonds.map((f) => contraste(c, f)));
  return pire(ENCRE) >= pire(BLANC) ? ENCRE : BLANC;
}

/** Voile posé sur la grande photo : la couleur des boutons, assombrie jusqu'à porter du texte blanc. */
export function voile(hex) {
  let c = hex;
  while (contraste(BLANC, c) < 7) c = `#${[1, 3, 5].map((i) => Math.floor(parseInt(c.slice(i, i + 2), 16) * 0.9).toString(16).padStart(2, '0')).join('')}`;
  return c;
}

/** Date du jour à Paris, AAAA-MM-JJ. */
export const jourParis = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(d);

export const estVisible = (l, jour) => l.actif && !!l.titre
  && (l.type === 'titre' || (!!l.url && (!l.debut || l.debut <= jour) && (!l.fin || l.fin >= jour)));

/** Éléments à afficher ; un titre de section dont tous les liens sont masqués disparaît. */
export function visibles(liens, jour) {
  const v = liens.filter((l) => estVisible(l, jour));
  return v.filter((l, i) => l.type !== 'titre' || v[i + 1]?.type === 'lien');
}

const svg = (trace) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${trace}</svg>`;
const FLECHE = svg('<path d="M7 17 17 7M8 7h9v9"/>');
const cible = (url) => (url.startsWith('http') ? ' target="_blank" rel="noopener"' : '');

function rendreLien(l) {
  if (l.type === 'titre') return `<h2>${echapper(l.titre)}</h2>`;
  if (l.format === 'puce') return `<a class="puce" data-c="${l.id}" href="${echapper(l.url)}"${cible(l.url)}>${echapper(l.titre)}</a>`;
  if (l.format === 'tuile' && l.image) {
    return `<a class="tuile" data-c="${l.id}" href="${echapper(l.url)}"${cible(l.url)}><img src="${echapper(l.image)}" alt=""><span><strong>${echapper(l.titre)}</strong>${l.sous ? `<small>${echapper(l.sous)}</small>` : ''}</span></a>`;
  }
  const visuel = l.image ? `<img class="visuel" src="${echapper(l.image)}" alt="">`
    : l.icone ? `<span class="visuel">${svg(ICONES[l.icone][1])}</span>` : '';
  return `<a class="lien${l.une ? ' une' : ''}${visuel ? '' : ' nu'}" data-c="${l.id}" href="${echapper(l.url)}"${cible(l.url)}>${visuel}<span class="mots"><strong>${echapper(l.titre)}</strong>${l.sous ? `<small>${echapper(l.sous)}</small>` : ''}</span><span class="fleche">${FLECHE}</span></a>`;
}

/** Les petits boutons qui se suivent partagent une même ligne. */
const rendreListe = (liens) => liens.map((l, i) => {
  const puce = (x) => x?.format === 'puce';
  return `${puce(l) && !puce(liens[i - 1]) ? '<div class="puces">' : ''}${rendreLien(l)}${puce(l) && !puce(liens[i + 1]) ? '</div>' : ''}`;
}).join('\n');

/** Page HTML complète. `apercu` : sans mesure d'audience, pour l'admin. */
export function rendre(contenu, { url = '', site = '', jour = jourParis(), apercu = false } = {}) {
  const c = normaliser(contenu), t = c.theme, p = POLICES[t.police];
  const accents = t.accent2 ? [t.accent, t.accent2] : [t.accent];
  const style = {
    '--fond': t.fond, '--texte': lisible(t.fond), '--bouton': t.bouton, '--bouton-texte': lisible(t.bouton),
    '--accent': t.accent2 ? `linear-gradient(35deg, ${t.accent2} 0%, ${t.accent} 75%)` : t.accent,
    '--accent-plat': t.accent, '--accent-texte': lisible(...accents),
    '--voile': voile(t.disposition === 'bandeaux' ? t.fond : t.bouton),
    '--bord': contraste(t.fond, t.bouton) < 1.25 ? 'color-mix(in srgb, var(--texte) 22%, transparent)' : 'transparent',
    '--rayon': FORMES[t.forme][1], '--titre': p.famille, '--graisse': p.graisse, '--largeur': p.largeur,
    '--approche': p.approche, '--echelle': p.echelle,
  };
  const css = Object.entries(style).map(([k, v]) => `${k}:${v}`).join(';');
  const reseaux = c.reseaux.filter((r) => r.url);
  const og = c.banniere || c.avatar;
  const photo = t.entete === 'photo' && !!c.banniere;
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${echapper(c.nom)} : tous les liens</title>
<meta name="description" content="${echapper(c.bio)}">
<meta name="theme-color" content="${t.fond}">
${url ? `<link rel="canonical" href="${echapper(url)}"><meta property="og:url" content="${echapper(url)}">` : ''}
<meta property="og:type" content="website"><meta property="og:title" content="${echapper(c.nom)}"><meta property="og:description" content="${echapper(c.bio)}">
${og ? `<meta property="og:image" content="${echapper(site + og)}">` : ''}
<link rel="icon" href="${echapper(c.avatar || '/img/favicon.png')}">
<link rel="stylesheet" href="/page.css">
</head>
<body style="${echapper(css)}">
<main class="forme-${t.forme} ${t.disposition}">
<header class="${photo ? 'plein' : c.banniere ? 'avec-banniere' : ''}">
${c.banniere ? `<img class="banniere" src="${echapper(c.banniere)}" alt="">` : ''}
${c.avatar ? `<img class="avatar" src="${echapper(c.avatar)}" alt="">` : ''}
<h1>${echapper(c.nom)}</h1>
${c.accroche ? `<p class="accroche">${echapper(c.accroche)}</p>` : ''}
${c.bio ? `<p class="bio">${echapper(c.bio).replace(/\n/g, '<br>')}</p>` : ''}
${reseaux.length ? `<ul class="reseaux">${reseaux.map((r) => `<li><a data-c="r-${r.type}" href="${echapper(r.url)}"${cible(r.url)} aria-label="${RESEAUX[r.type][0]}">${svg(RESEAUX[r.type][1])}</a></li>`).join('')}</ul>` : ''}
</header>
<nav aria-label="Liens">
${rendreListe(visibles(c.liens, jour))}
</nav>
${c.mention ? '<footer><a href="https://www.weboagency.fr" target="_blank" rel="noopener" data-c="webo">Page créée par <span class="logo" role="img" aria-label="Webo"><i></i><b></b></span></a></footer>' : ''}
</main>
${apercu ? '' : '<script src="/page.js" defer></script>'}
</body>
</html>`;
}
