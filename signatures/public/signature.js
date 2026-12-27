// Contenu d'une signature : validation et rendu en HTML de mail.
// Module partagé par le Worker et l'éditeur, testé dans test/signature.test.js.
//
// Règles du HTML de mail (Outlook classique affiche avec le moteur de Word) :
// tableaux, styles en ligne, dimensions en pixels sur chaque image, aucune image de fond,
// aucun arrondi en CSS. Les photos rondes, le logo et les icônes sont donc dessinés à l'avance en PNG ou JPEG.
import { RESEAUX } from './reseaux.js';

export const POLICES = {
  arial: ['Arial', 'Arial,Helvetica,sans-serif'],
  montserrat: ['Montserrat (sinon Arial)', 'Montserrat,Arial,sans-serif'],
  verdana: ['Verdana', 'Verdana,Geneva,sans-serif'],
  trebuchet: ['Trebuchet', "'Trebuchet MS',Arial,sans-serif"],
  georgia: ['Georgia', "Georgia,'Times New Roman',serif"],
};
export const FORMES = { rond: 'Ronde', carre: 'Carrée', arrondi: 'Coins arrondis', arche: 'Arche' };
export const ICONES = { marque: 'Couleurs des réseaux', accent: 'Ta couleur principale', trait: 'Sans pastille (peu visible en mode sombre)' };

// photo : taille et forme par défaut (fixe : la forme fait partie du modèle). logo : place maximale. icone : taille.
export const MODELES = {
  origine: { nom: 'Portrait et logo', note: 'Photo ronde, logo en médaillon', photo: { l: 160, h: 160, forme: 'rond', medaillon: true }, icone: 32 },
  affiche: { nom: 'Affiche', note: 'Grand bloc de couleur', photo: { l: 150, h: 172, forme: 'carre', fixe: true }, icone: 22 },
  panorama: { nom: 'Panorama', note: 'Grande photo en haut', photo: { l: 64, h: 64, forme: 'rond' }, logo: [112, 66], icone: 24, panorama: true },
  portrait: { nom: 'Portrait centré', note: 'Doux et symétrique', photo: { l: 112, h: 136, forme: 'arche' }, logo: [112, 60], icone: 24 },
  carte: { nom: 'Carte de visite', note: 'Logo d\'un côté, coordonnées de l\'autre', logo: [116, 90], icone: 22 },
  action: { nom: 'Gros bouton', note: 'Pour déclencher un rendez-vous', photo: { l: 76, h: 76, forme: 'rond' }, icone: 24 },
  logo: { nom: 'Logo et filet', note: 'Compact, sans photo', logo: [112, 84], icone: 22 },
  texte: { nom: 'Texte seul', note: 'Aucune image, pour les réponses', icone: 0 },
};
export const LARGEUR = 480;
export const BANNIERE = { l: LARGEUR, h: 110 };
export const PANORAMA = { l: LARGEUR, h: 150 };

const ENCRE = '#141210', BLANC = '#FFFFFF';

// ---------- Validation ----------
export const echapper = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const texte = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
/** Comme texte(), en gardant les retours à la ligne. */
const lignesDe = (v, max) => String(v ?? '').split('\n').map((l) => texte(l, max)).filter(Boolean).join('\n').slice(0, max);
const couleur = (v, defaut) => (/^#[0-9a-f]{6}$/i.test(v || '') ? v.toUpperCase() : defaut);
const image = (v) => (/^\/(i|img)\/[a-z0-9/_-]+\.(png|jpe?g)$/i.test(v || '') ? v : '');
const parmi = (v, table, defaut) => (Object.hasOwn(table, v ?? '') ? v : defaut);
const entre = (v, min, max, defaut) => (Number.isFinite(Number(v)) && v !== '' && v !== null ? Math.min(max, Math.max(min, Number(v))) : defaut);

/** Adresse web, email ou téléphone sûre, ou chaîne vide. « monsite.fr » devient « https://monsite.fr/ ». */
export function adresse(v) {
  let s = texte(v, 600);
  if (!s) return '';
  if (/^[^\s@/:]+@[^\s@/]+\.[^\s@/]+$/.test(s)) s = `mailto:${s}`;
  else if (/^\+?[\d\s().-]{8,}$/.test(s)) s = `tel:${s.replace(/[^\d+]/g, '')}`;
  else if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = `https://${s}`;
  try {
    const u = new URL(s);
    if (!['http:', 'https:', 'mailto:', 'tel:'].includes(u.protocol)) return '';
    if (u.protocol.startsWith('http') && !u.hostname.includes('.')) return '';
    return u.href;
  } catch { return ''; }
}
/** « 06 81 25 77 00 » devient « tel:+33681257700 », pour appeler aussi depuis l'étranger. */
export function lienTelephone(v) {
  const n = String(v ?? '').replace(/\(0\)/g, '').replace(/[^\d+]/g, '');
  return n ? `tel:${n.replace(/^0(?=[1-9]\d{8}$)/, '+33')}` : '';
}

const rendu = (r) => (r && image(r.url) ? { url: r.url, l: Math.round(entre(r.l, 1, 600, 1)), h: Math.round(entre(r.h, 1, 600, 1)) } : null);

/** Remet n'importe quelle entrée au format attendu. Rien d'autre n'entre dans la base. */
export function normaliser(c = {}) {
  const k = c.couleurs || {}, p = c.photo || {}, g = c.logo || {}, b = c.banniere || {}, n = c.panorama || {}, r = c.rendus || {};
  const cadrage = (o) => ({ src: image(o.src), zoom: entre(o.zoom, 1, 5, 1), x: entre(o.x, 0, 1, 0.5), y: entre(o.y, 0, 1, 0.5) });
  const reseaux = (Array.isArray(c.reseaux) ? c.reseaux : []).slice(0, 8)
    .filter((x) => Object.hasOwn(RESEAUX, x?.type ?? '')).map((x) => ({ type: x.type, url: adresse(x.url) }));
  return {
    titre: texte(c.titre, 80), cible: texte(c.cible, 60), modele: parmi(c.modele, MODELES, 'origine'),
    nom: texte(c.nom, 80), fonction: texte(c.fonction, 100), entreprise: texte(c.entreprise, 80),
    telephone: texte(c.telephone, 40), portable: texte(c.portable, 40), email: texte(c.email, 120), site: texte(c.site, 200), adresse: lignesDe(c.adresse, 160),
    slogan: texte(c.slogan, 120), mention: texte(c.mention, 400), fonctionGras: c.fonctionGras === true,
    police: parmi(c.police, POLICES, 'arial'), icones: parmi(c.icones, ICONES, 'marque'),
    couleurs: { accent: couleur(k.accent, '#FF4B23'), fond: couleur(k.fond, '#F4EFE6'), texte: couleur(k.texte, ENCRE) },
    photo: { ...cadrage(p), forme: parmi(p.forme, FORMES, ''), anneau: couleur(p.anneau, ''), medaillon: p.medaillon !== false },
    logo: { src: image(g.src), fond: couleur(g.fond, '') },
    panorama: cadrage(n),
    bouton: { texte: texte(c.bouton?.texte, 60), url: adresse(c.bouton?.url) },
    banniere: { ...cadrage(b), type: parmi(b.type, { aucune: 1, texte: 1, image: 1 }, 'aucune'), titre: texte(b.titre, 60), sous: texte(b.sous, 90), url: adresse(b.url), couleur: couleur(b.couleur, '#2B2BD9') },
    reseaux,
    rendus: {
      photo: rendu(r.photo), logo: rendu(r.logo), panorama: rendu(r.panorama), banniere: rendu(r.banniere),
      reseaux: Object.fromEntries(reseaux.map((x) => [x.type, rendu(r.reseaux?.[x.type])]).filter(([, v]) => v)),
    },
  };
}

// ---------- Couleurs lisibles ----------
const canaux = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function luminance(hex) {
  const [r, v, b] = canaux(hex).map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}
export function contraste(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
/** Noir ou blanc, le plus lisible sur ce fond. */
export const surFond = (fond) => (contraste(fond, ENCRE) >= contraste(fond, BLANC) ? ENCRE : BLANC);
const melange = (a, b, t) => { const y = canaux(b); return `#${canaux(a).map((x, i) => Math.round(x + (y[i] - x) * t).toString(16).padStart(2, '0')).join('').toUpperCase()}`; };

// ---------- Morceaux de HTML ----------
const table = (contenu, attrs = '', style = '') =>
  `<table cellpadding="0" cellspacing="0" border="0" role="presentation"${attrs && ` ${attrs}`} style="border-collapse:collapse;border:0;${style}">${contenu}</table>`;
const tr = (...cellules) => `<tr>${cellules.join('')}</tr>`;
const td = (contenu, style = '', attrs = '') => `<td${attrs && ` ${attrs}`} style="border:0;padding:0;${style}">${contenu}</td>`;
const lien = (url, contenu, couleurTexte, style = '') => (url
  ? `<a href="${echapper(url)}" target="_blank" style="color:${couleurTexte};text-decoration:none;${style}"><span style="color:${couleurTexte}">${contenu}</span></a>` : contenu);
const sansProtocole = (u) => u.replace(/^https?:\/\//i, '').replace(/\/$/, '');

/** Rend la signature. base : adresse du site placée devant les images. sombre : couleurs qu'une messagerie sombre donnerait. */
export function rendre(c, { base = '', sombre = false } = {}) {
  const m = MODELES[c.modele], r = c.rendus, { accent, fond } = c.couleurs;
  const encre = sombre ? '#ECE9E4' : c.couleurs.texte;
  const papier = sombre ? '#1F1F1F' : BLANC;
  const doux = melange(encre, papier, 0.32);
  const f = `font-family:${POLICES[c.police][1]};`;
  const t = (taille, interligne, coul = encre, plus = '') => `${f}font-size:${taille}px;line-height:${interligne}px;color:${coul};${plus}`;
  const s = (contenu, taille, coul, plus = '') => `<span style="font-size:${taille}px;color:${coul};${plus}">${contenu}</span>`;
  const e = echapper;

  const img = (i, alt, url, style = '') => {
    if (!i) return '';
    const balise = `<img src="${e(/^(blob|data):/.test(i.url) ? i.url : base + i.url)}" width="${i.l}" height="${i.h}" alt="${e(alt)}" border="0" style="display:block;border:0;width:${i.l}px;height:${i.h}px;${style}">`;
    return url ? `<a href="${e(url)}" target="_blank" style="text-decoration:none">${balise}</a>` : balise;
  };
  const site = adresse(c.site), siteTexte = e(sansProtocole(c.site));
  const photo = m.photo && r.photo ? img(r.photo, c.nom) : '';
  const logo = m.logo && r.logo ? img(r.logo, c.entreprise || 'Logo', site, t(16, 20, encre, 'font-weight:bold;')) : '';
  const numero = (n, coul) => n && lien(lienTelephone(n), e(n), coul, 'white-space:nowrap;');
  const tel = (coul) => numero(c.telephone, coul);
  const portable = (coul) => numero(c.portable, coul);
  /** Nomme les coordonnées seulement s'il faut distinguer deux numéros. */
  const nomme = (nom, valeur) => (valeur && c.telephone && c.portable ? `${nom} : ${valeur}` : valeur);
  const adressePostale = e(c.adresse).replace(/\n/g, '<br>');
  const mail = (coul) => c.email && lien(adresse(c.email), e(c.email), coul);
  const web = (coul, plus = '') => c.site && lien(site, siteTexte, coul, plus);
  const lignes = (...l) => l.filter(Boolean).join('<br>');
  const suite = (separateur, ...l) => l.filter(Boolean).join(separateur);
  const role = suite(', ', e(c.fonction), e(c.entreprise));

  const icones = (alignement = 'left', ecart = 8) => {
    const vus = c.reseaux.filter((x) => x.url && r.reseaux[x.type]);
    if (!m.icone || !vus.length) return '';
    return table(tr(...vus.map((x, i) => td(img(r.reseaux[x.type], RESEAUX[x.type][0], x.url), i ? `padding-left:${ecart}px;` : ''))), `align="${alignement}"`);
  };
  const bouton = (coul = accent, style = 'padding:10px 18px;', attrs = '') => (c.bouton.texte && c.bouton.url
    ? table(tr(td(lien(c.bouton.url, e(c.bouton.texte), surFond(coul), 'font-weight:bold;'), `background-color:${coul};${t(14, 18, surFond(coul))}${style}`, `bgcolor="${coul}" align="center"`)), attrs) : '');
  /** Empile des blocs avec un espace au-dessus de chacun. */
  const pile = (blocs, attrs = '') => blocs.filter(([b]) => b).map(([b, haut = 0, style = '']) => tr(td(b, `${haut ? `padding-top:${haut}px;` : ''}${style}`, attrs))).join('');
  const espace = (l) => td('', `width:${l}px;font-size:1px;line-height:1px;`, `width="${l}"`);

  const modeles = {
    origine() {
      const fonction = c.fonctionGras ? s(e(c.fonction), 14, encre, 'font-weight:bold;') : e(c.fonction);
      const contacts = lignes(nomme('Tél', tel(encre)), nomme('Portable', portable(encre)), nomme('Mail', mail(encre)), web(accentTexte(accent, papier), 'text-decoration:underline;'));
      const slogan = c.slogan && td(s(e(c.slogan), 15, accentTexte(accent, papier), 'font-weight:bold;'), `padding-top:10px;text-align:center;${t(15, 20, accentTexte(accent, papier))}`, `align="center" width="${m.photo.l}"`);
      const gauche = photo && slogan ? table(tr(td(photo)) + tr(slogan), `width="${m.photo.l}"`, `width:${m.photo.l}px;`) : photo;
      const haut = c.adresse || slogan ? 'top' : 'middle';
      return table(tr(
        gauche && td(gauche, `vertical-align:${haut};`, `valign="${haut}"`), gauche && espace(28),
        td(table(pile([
          [lignes(s(e(c.nom), 16, encre, 'font-weight:bold;'), fonction, e(c.entreprise)), 0, t(15, c.adresse ? 22 : 26)],
          [adressePostale, 12, t(15, 22)],
          [contacts, c.adresse ? 12 : 0, t(15, c.adresse ? 22 : 26)],
          [!photo && c.slogan && s(e(c.slogan), 15, accentTexte(accent, papier)), 12, t(15, 20)],
          [icones('left', 12), 14], [bouton(), 16],
        ])), `vertical-align:${haut};`, `valign="${haut}"`)));
    },

    affiche() {
      const sur = surFond(accent), surBas = surFond(fond);
      const contacts = [tel(surBas), portable(surBas), mail(surBas), web(surBas, 'font-weight:bold;')].filter(Boolean);
      const large = photo ? r.photo.l : 0;
      return table(
        tr(photo && td(photo, 'vertical-align:top;', `valign="top" width="${large}"`),
          td(lignes(s(e(c.nom), 30, sur, 'font-weight:bold;letter-spacing:-1px;line-height:32px;'), s(role, 14, sur, 'line-height:26px;')),
            `background-color:${accent};padding:20px 22px;vertical-align:bottom;${t(14, 22, sur)}`, `bgcolor="${accent}" valign="bottom" width="${LARGEUR - large}"`))
        + tr(td(table(tr(
          td(contacts.join('<span style="font-size:14px">&nbsp;&nbsp; </span>'), t(13, 20, surBas)),
          icones() && td(icones('right'), 'padding-left:12px;', 'align="right"')), 'width="100%"', 'width:100%;'),
        `background-color:${fond};padding:12px 22px;`, `bgcolor="${fond}"${photo ? ' colspan="2"' : ''}`))
        + (bouton() ? tr(td(bouton(surFond(accent) === BLANC ? accent : ENCRE), 'padding-top:12px;', photo ? 'colspan="2"' : '')) : ''),
      `width="${LARGEUR}"`, `width:${LARGEUR}px;`);
    },

    panorama() {
      const haut = r.panorama ? tr(td(img(r.panorama, c.entreprise || c.nom, site), '', 'colspan="2"')) : '';
      const identite = td(lignes(s(e(c.nom), 18, encre, 'font-weight:bold;'), s(role, 13, doux)), `vertical-align:middle;${t(14, 22)}`, 'valign="middle"');
      return table(haut + tr(
        td(table(tr(photo && td(photo, 'vertical-align:middle;', 'valign="middle"'), photo && espace(14), identite)), 'padding-top:14px;vertical-align:middle;', 'valign="middle"'),
        logo ? td(table(tr(td(logo)), 'align="right"'), 'padding:14px 0 0 14px;vertical-align:middle;', 'valign="middle" align="right"') : td(''))
        + tr(td(table(tr(
          td(suite('&nbsp;&nbsp; ', tel(encre), portable(encre), mail(encre), web(accentTexte(accent, papier), 'font-weight:bold;')), t(13, 20)),
          icones() && td(icones('right'), 'padding-left:12px;', 'align="right"')), 'width="100%"', 'width:100%;'),
        'padding-top:14px;', 'colspan="2"'))
        + (bouton() ? tr(td(bouton(), 'padding-top:14px;', 'colspan="2"')) : ''),
      `width="${LARGEUR}"`, `width:${LARGEUR}px;`);
    },

    portrait() {
      const centre = (b) => b && table(tr(td(b)), 'align="center"');
      const filet = table(tr(td('&nbsp;', `background-color:${accent};width:36px;height:3px;font-size:1px;line-height:3px;`, `bgcolor="${accent}" width="36" height="3"`)), 'align="center"');
      return table(pile([
        [centre(photo)],
        [lignes(s(e(c.nom), 24, encre), s(role, 14, doux, 'font-style:italic;')), 14, `text-align:center;${t(14, 26)}`],
        [c.slogan && s(e(c.slogan), 15, accentTexte(accent, papier)), 8, `text-align:center;${t(15, 21)}`],
        [filet, 12],
        [lignes(tel(encre), portable(encre), mail(encre), web(encre), adressePostale), 12, `text-align:center;${t(14, 22)}`],
        [icones('center', 10), 14], [bouton(accent, 'padding:10px 20px;', 'align="center"'), 16], [centre(logo), 16],
      ], 'align="center"'), 'width="300"', 'width:300px;');
    },

    carte() {
      const rang = (nom, valeur) => (valeur ? tr(td(nom, `padding-right:14px;${t(13, 22, doux)}`), td(valeur, t(13, 22))) : '');
      const bord = `1px solid ${melange(encre, papier, 0.8)}`;
      return table(tr(
        logo && td(table(tr(td(logo)), 'align="center"'), `background-color:${fond};width:164px;padding:20px 0;vertical-align:middle;`, `bgcolor="${fond}" width="164" align="center" valign="middle"`),
        td(table(pile([
          [lignes(s(e(c.nom), 19, encre, 'font-weight:bold;'), s(e(c.fonction), 13, doux)), 0, t(14, 23)],
          [table(rang('Tél.', tel(encre)) + rang('Portable', portable(encre)) + rang('Mail', mail(encre)) + rang('Web', web(accentTexte(accent, papier), 'font-weight:bold;')) + rang('Adresse', adressePostale)), 10],
          [icones(), 12], [bouton(), 14],
        ])), `border:${bord};${logo ? 'border-left:0;' : ''}padding:20px 22px;vertical-align:middle;`, 'valign="middle"')),
      `width="${LARGEUR}"`, `width:${LARGEUR}px;`);
    },

    action() {
      const flanc = photo ? tr(td(photo, 'vertical-align:middle;', `valign="middle" width="${r.photo.l}"`), espace(16),
        td(lignes(s(e(c.nom), 19, encre, 'font-weight:bold;'), s(role, 14, doux)), `vertical-align:middle;${t(14, 24)}`, 'valign="middle"'))
        : tr(td(lignes(s(e(c.nom), 19, encre, 'font-weight:bold;'), s(role, 14, doux)), t(14, 24)));
      const grand = c.bouton.texte && c.bouton.url
        ? table(tr(td(lien(c.bouton.url, e(c.bouton.texte), surFond(accent), 'font-weight:bold;font-size:18px;display:block;'),
          `background-color:${accent};padding:16px 20px;text-align:center;${t(18, 24, surFond(accent), 'font-weight:bold;')}`, `bgcolor="${accent}" align="center"`)), `width="${LARGEUR}"`, `width:${LARGEUR}px;`) : '';
      return table(pile([[table(flanc)], [grand, 16],
        [table(tr(td(suite('&nbsp;&nbsp; ', tel(encre), portable(encre), mail(encre), web(encre)), t(13, 20)), icones() && td(icones('right'), 'padding-left:12px;', 'align="right"')), `width="${LARGEUR}"`, `width:${LARGEUR}px;`), 14]]));
    },

    logo() {
      return table(tr(
        logo && td(logo, 'padding-right:20px;vertical-align:middle;', 'valign="middle"'),
        td('', `background-color:${accent};width:3px;font-size:1px;line-height:1px;`, `bgcolor="${accent}" width="3"`), espace(20),
        td(table(pile([
          [lignes(s(e(c.nom), 16, encre, 'font-weight:bold;'), s(e(c.fonction), 13, doux), suite('&nbsp;&nbsp; ', tel(encre), portable(encre), web(encre)), mail(encre), adressePostale), 0, t(13, 21)],
          [icones('left', 10), 8], [bouton(accent, 'padding:8px 14px;'), 12],
        ])), 'vertical-align:middle;', 'valign="middle"')));
    },

    texte() {
      return table(tr(td(lignes(
        `${s(e(c.nom), 15, encre, 'font-weight:bold;')}${role && s(`, ${role}`, 14, doux)}`,
        suite('&nbsp;&nbsp; ', tel(encre), portable(encre), mail(encre), web(accentTexte(accent, papier), 'font-weight:bold;')),
        c.bouton.texte && c.bouton.url && lien(c.bouton.url, e(c.bouton.texte), accentTexte(accent, papier), 'text-decoration:underline;')), t(14, 23))));
    },
  };

  const corps = modeles[c.modele]();
  const banniere = c.banniere.type !== 'aucune' && r.banniere ? img(r.banniere, c.banniere.titre || 'Bannière', c.banniere.url, t(16, 22, encre, 'font-weight:bold;')) : '';
  const slogan = c.slogan && !['origine', 'portrait'].includes(c.modele) && s(e(c.slogan), 14, accentTexte(accent, papier), 'font-weight:bold;');
  const mention = c.mention && s(e(c.mention), 11, doux);
  if (!banniere && !mention && !slogan) return corps;
  return table(pile([[corps], [slogan, 12, t(14, 20)], [banniere, 18], [mention, 14, `${t(11, 16, doux)}max-width:${LARGEUR}px;`]]));
}

/** Couleur principale si elle se lit sur le fond, sinon version plus foncée (ou plus claire). */
export function accentTexte(accent, papier) {
  const vers = luminance(papier) > 0.4 ? '#000000' : BLANC;
  let coul = accent;
  for (let i = 1; contraste(coul, papier) < 4.5 && i <= 20; i++) coul = melange(accent, vers, i / 20);
  return coul;
}

/** Version sans mise en forme, collée là où le HTML n'est pas accepté. */
export function enTexte(c) {
  return [c.nom, [c.fonction, c.entreprise].filter(Boolean).join(', '), c.telephone, c.portable, c.email, c.site, c.adresse, c.slogan,
    c.bouton.texte && c.bouton.url && `${c.bouton.texte} : ${c.bouton.url}`, c.mention].filter(Boolean).join('\n');
}
