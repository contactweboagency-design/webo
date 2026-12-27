// Dessine les images d'une signature dans le navigateur : photo recadrée, médaillon, logo, icônes, bannière.
// Les messageries ne savent ni arrondir ni superposer des images, donc tout est prêt avant l'envoi.
import { MODELES, LARGEUR, BANNIERE, PANORAMA, surFond } from './signature.js';
import { RESEAUX } from './reseaux.js';

const DENSITE = 2; // Deux pixels par point : net sur téléphone et écran Retina, sans alourdir les mails.

// ---------- Outils ----------
const images = new Map();
/** Charge une image une seule fois. */
export function charger(src) {
  if (!images.has(src)) {
    images.set(src, new Promise((ok, ko) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => { images.delete(src); ko(new Error('Une image ne peut pas être lue. Essaie en JPEG ou en PNG.')); };
      i.src = src;
    }));
  }
  return images.get(src);
}
function toile(l, h, densite = DENSITE) {
  const c = document.createElement('canvas');
  c.width = Math.round(l * densite); c.height = Math.round(h * densite);
  const x = c.getContext('2d');
  x.scale(densite, densite); x.imageSmoothingQuality = 'high';
  return [c, x];
}
const exporter = (c, mime) => new Promise((ok, ko) => c.toBlob((b) => (b ? ok(b) : ko(new Error('Image trop grande pour ce navigateur.'))), mime, 0.86));

/** Dessine l'image pour couvrir le cadre, selon le zoom et le point choisi (x et y de 0 à 1). */
export function couvrir(x, img, l, h, { zoom, x: px, y: py }) {
  const e = Math.max(l / img.naturalWidth, h / img.naturalHeight) * zoom;
  const w = img.naturalWidth * e, v = img.naturalHeight * e;
  x.drawImage(img, (l - w) * px, (h - v) * py, w, v);
}
export function tracer(x, forme, l, h, marge = 0) {
  const a = marge, w = l - 2 * marge, v = h - 2 * marge;
  x.beginPath();
  if (forme === 'rond') x.ellipse(l / 2, h / 2, w / 2, v / 2, 0, 0, Math.PI * 2);
  else if (forme === 'arche') x.roundRect(a, a, w, v, [w / 2, w / 2, 0, 0]);
  else x.roundRect(a, a, w, v, forme === 'arrondi' ? Math.min(l, h) * 0.14 : 0);
}

// Rogne les bords transparents ou unis d'un logo, pour que sa taille affichée soit la vraie.
const rognes = new Map();
async function rogner(src) {
  if (rognes.has(src)) return rognes.get(src);
  const img = await charger(src);
  const e = Math.min(1, 800 / Math.max(img.naturalWidth, img.naturalHeight));
  const [c, x] = toile(img.naturalWidth * e, img.naturalHeight * e, 1);
  x.drawImage(img, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height).data;
  let g = c.width, h = c.height, dr = -1, b = -1;
  // Fond uni : même couleur opaque dans les quatre coins.
  const pixel = (i) => [0, 1, 2, 3].map((k) => d[i * 4 + k]), ecartAu = (a, i) => Math.abs(a[0] - d[i * 4]) + Math.abs(a[1] - d[i * 4 + 1]) + Math.abs(a[2] - d[i * 4 + 2]);
  const coins = [0, c.width - 1, c.width * (c.height - 1), c.width * c.height - 1], bord = pixel(0);
  const uni = coins.every((i) => d[i * 4 + 3] > 250 && ecartAu(bord, i) < 24);
  for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) {
    const n = j * c.width + i;
    if (d[n * 4 + 3] > 12 && !(uni && ecartAu(bord, n) < 40)) { g = Math.min(g, i); dr = Math.max(dr, i); h = Math.min(h, j); b = Math.max(b, j); }
  }
  const r = dr < 0 ? { c, x: 0, y: 0, l: c.width, h: c.height } : { c, x: g, y: h, l: dr - g + 1, h: b - h + 1 };
  rognes.set(src, r);
  return r;
}

// ---------- Images de la signature ----------
async function photo(c, m) {
  const { l, h, forme: defaut, fixe, medaillon } = m.photo;
  const forme = fixe ? defaut : c.photo.forme || defaut;
  const img = await charger(c.photo.src);
  const [cv, x] = toile(l, h);
  const anneau = !fixe && c.photo.anneau;
  x.save(); tracer(x, forme, l, h, anneau ? 1 : 0); x.clip(); couvrir(x, img, l, h, c.photo); x.restore();
  if (anneau) { x.lineWidth = 3; x.strokeStyle = anneau; tracer(x, forme, l, h, 1.5); x.stroke(); }
  if (medaillon && c.photo.medaillon && c.logo.src) {
    const d = l * 0.32, cx = l - d / 2 - 1, cy = h - d / 2 - 1;
    x.beginPath(); x.arc(cx, cy, d / 2 - 1, 0, Math.PI * 2);
    x.fillStyle = c.logo.fond || '#FFFFFF'; x.fill();
    x.lineWidth = 2; x.strokeStyle = c.photo.anneau || c.couleurs.accent; x.stroke();
    const g = await rogner(c.logo.src), e = d * 0.8 / Math.hypot(g.l, g.h);
    x.drawImage(g.c, g.x, g.y, g.l, g.h, cx - g.l * e / 2, cy - g.h * e / 2, g.l * e, g.h * e);
  }
  return { blob: await exporter(cv, forme === 'carre' && !(medaillon && c.photo.medaillon && c.logo.src) ? 'image/jpeg' : 'image/png'), l, h };
}

async function logo(c, m) {
  const [ml, mh] = m.logo, g = await rogner(c.logo.src), bord = c.logo.fond ? 9 : 0;
  const e = Math.min((ml - 2 * bord) / g.l, (mh - 2 * bord) / g.h);
  const l = Math.round(g.l * e + 2 * bord), h = Math.round(g.h * e + 2 * bord);
  const [cv, x] = toile(l, h);
  if (bord) { x.fillStyle = c.logo.fond; x.beginPath(); x.roundRect(0, 0, l, h, 6); x.fill(); }
  x.drawImage(g.c, g.x, g.y, g.l, g.h, bord, bord, l - 2 * bord, h - 2 * bord);
  return { blob: await exporter(cv, 'image/png'), l, h };
}

async function cadre(src, cadrage, { l, h }) {
  const img = await charger(src);
  const [cv, x] = toile(l, h);
  x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, l, h);
  couvrir(x, img, l, h, cadrage);
  return { blob: await exporter(cv, 'image/jpeg'), l, h };
}

async function banniereTexte(b) {
  const { l, h } = BANNIERE, [cv, x] = toile(l, h);
  await Promise.all([document.fonts.load('800 condensed 40px Bricolage'), document.fonts.load('600 16px Instrument')]);
  const encre = surFond(b.couleur);
  x.fillStyle = b.couleur; x.fillRect(0, 0, l, h);
  x.fillStyle = encre; x.textBaseline = 'alphabetic';
  // Safari ignore fontStretch : le titre y est plus large, donc un peu plus petit.
  const serrer = (v) => { if ('fontStretch' in x) x.fontStretch = v; };
  let taille = 58;
  do { x.font = `800 ${taille}px Bricolage, sans-serif`; serrer('condensed'); } while (x.measureText(b.titre).width > l - 48 && --taille > 18);
  const total = taille * 0.74 + (b.sous ? 30 : 0), haut = (h - total) / 2;
  x.fillText(b.titre, 24, haut + taille * 0.74);
  serrer('normal');
  if (b.sous) { x.font = '600 16px Instrument, sans-serif'; x.fillText(b.sous, 24, haut + taille * 0.74 + 28, l - 48); }
  return { blob: await exporter(cv, 'image/png'), l, h };
}

async function icone(type, style, accent, texte, t) {
  const [, trace, coul] = RESEAUX[type];
  const [cv, x] = toile(t, t, 3);
  const chemin = new Path2D(trace);
  let glyphe = texte, part = 0.86;
  if (style !== 'trait') {
    part = 0.52;
    if (style === 'accent' || coul.length === 1) { x.fillStyle = style === 'accent' ? accent : coul[0]; glyphe = style === 'accent' ? surFond(accent) : type === 'snapchat' ? '#000000' : '#FFFFFF'; }
    else { const g = x.createLinearGradient(0, t, t, 0); coul.forEach((k, i) => g.addColorStop(i / (coul.length - 1), k)); x.fillStyle = g; glyphe = '#FFFFFF'; }
    x.beginPath(); x.arc(t / 2, t / 2, t / 2, 0, Math.PI * 2); x.fill();
  }
  const e = (t * part) / 24;
  x.translate(t / 2 - 12 * e, t / 2 - 12 * e); x.scale(e, e); x.fillStyle = glyphe; x.fill(chemin);
  return { blob: await exporter(cv, 'image/png'), l: t, h: t };
}

// ---------- Tout dessiner, sans refaire ce qui n'a pas changé ----------
const deja = new Map();
function unefois(cle, faire) {
  const k = JSON.stringify(cle);
  if (!deja.has(k)) {
    if (deja.size > 300) for (const [vieux, p] of [...deja].slice(0, 100)) { deja.delete(vieux); p.then((r) => URL.revokeObjectURL(r.url), () => {}); }
    const p = faire().then((r) => ({ ...r, url: URL.createObjectURL(r.blob) }));
    p.catch(() => deja.delete(k));
    deja.set(k, p);
  }
  return deja.get(k);
}

/** Rendus locaux ({url: blob:…, blob, l, h}) de toutes les images dont le modèle a besoin. */
export async function composer(c) {
  const m = MODELES[c.modele], b = c.banniere;
  const surAffiche = c.modele === 'affiche' ? surFond(c.couleurs.fond) : c.couleurs.texte;
  const taches = {
    photo: m.photo && c.photo.src ? unefois(['photo', c.modele, c.photo, m.photo.medaillon && [c.logo, c.couleurs.accent]], () => photo(c, m)) : null,
    logo: m.logo && c.logo.src ? unefois(['logo', m.logo, c.logo], () => logo(c, m)) : null,
    panorama: m.panorama && c.panorama.src ? unefois(['cadre', PANORAMA, c.panorama], () => cadre(c.panorama.src, c.panorama, PANORAMA)) : null,
    banniere: b.type === 'image' && b.src ? unefois(['cadre', BANNIERE, b.src, b.zoom, b.x, b.y], () => cadre(b.src, b, BANNIERE))
      : b.type === 'texte' && b.titre ? unefois(['texte', b.titre, b.sous, b.couleur], () => banniereTexte(b)) : null,
  };
  const reseaux = m.icone ? c.reseaux.filter((r) => r.url) : [];
  const [photoR, logoR, panoramaR, banniereR, ...icones] = await Promise.all([
    taches.photo, taches.logo, taches.panorama, taches.banniere,
    ...reseaux.map((r) => unefois(['icone', r.type, c.icones, c.couleurs.accent, surAffiche, m.icone], () => icone(r.type, c.icones, c.couleurs.accent, surAffiche, m.icone))),
  ]);
  return { photo: photoR, logo: logoR, panorama: panoramaR, banniere: banniereR, reseaux: Object.fromEntries(reseaux.map((r, i) => [r.type, icones[i]])) };
}

/** Réduit une image choisie par l'utilisateur (SVG compris) : PNG si elle est transparente et légère, sinon JPEG. */
export async function reduire(fichier, max = 1400) {
  const url = URL.createObjectURL(fichier);
  try {
    const img = await charger(url);
    const nl = img.naturalWidth || 800, nh = img.naturalHeight || 800;
    const e = fichier.type === 'image/svg+xml' ? max / 2 / Math.max(nl, nh) : Math.min(1, max / Math.max(nl, nh));
    const peindre = (k, fond) => {
      const [c, x] = toile(nl * k, nh * k, 1);
      if (fond) { x.fillStyle = fond; x.fillRect(0, 0, c.width, c.height); }
      x.drawImage(img, 0, 0, c.width, c.height);
      return [c, x];
    };
    if (fichier.type !== 'image/jpeg') {
      for (const k of [e, e / 2]) {
        const [c, x] = peindre(k), d = x.getImageData(0, 0, c.width, c.height).data;
        let transparente = false;
        for (let i = 3; i < d.length && !transparente; i += 4) transparente = d[i] < 250;
        if (!transparente) break;
        const b = await exporter(c, 'image/png');
        if (b.size < 950000) return b;
      }
    }
    const b = await exporter(peindre(e, '#FFFFFF')[0], 'image/jpeg');
    return b.size < 950000 ? b : exporter(peindre(e / 2, '#FFFFFF')[0], 'image/jpeg');
  } finally { URL.revokeObjectURL(url); images.delete(url); }
}
