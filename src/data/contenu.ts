// Lit les contenus éditables (src/content/**/*.json, modifiés via Pages CMS)
// et remplace les chemins d'images par les images optimisées d'Astro.
import type { ImageMetadata } from 'astro';

const images = import.meta.glob<{ default: ImageMetadata }>('/src/assets/**/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP,AVIF,GIF}', { eager: true });
const RE_IMAGE = /\.(jpe?g|png|webp|avif|gif)$/i;

export function image(chemin: string): ImageMetadata {
  const cle = '/' + chemin.replace(/^\/+/, '');
  const trouve = images[cle];
  if (!trouve) throw new Error(`Image introuvable : ${chemin} (elle doit être dans src/assets)`);
  return trouve.default;
}

const vide = (v: unknown) =>
  v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0) || (typeof v === 'object' && v !== null && !Array.isArray(v) && Object.keys(v).length === 0);

// Chemins d'images -> images Astro ; champs laissés vides dans l'éditeur -> supprimés.
function resoudre(v: unknown): unknown {
  if (typeof v === 'string') return v.replace(/^\/+/, '').startsWith('src/assets/') && RE_IMAGE.test(v) ? image(v) : v;
  if (Array.isArray(v)) return v.map(resoudre).filter((x) => !vide(x));
  if (v && typeof v === 'object') {
    const o = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resoudre(x)]).filter(([, x]) => !vide(x)));
    return Object.keys(o).length ? o : undefined;
  }
  return v;
}

/** Tous les fichiers JSON d'un dossier, triés par le champ `ordre`. */
export function collection<T>(fichiers: Record<string, unknown>): T[] {
  return Object.values(fichiers)
    .map((m) => resoudre((m as { default?: unknown }).default ?? m) as T & { ordre?: number })
    .sort((a, b) => (a.ordre ?? 999) - (b.ordre ?? 999));
}

export function fichier<T>(m: unknown): T {
  return resoudre(m) as T;
}

const echapper = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Texte saisi dans l'éditeur -> HTML.
 * **gras**, ==surligné==, [texte du lien](/adresse), retour à la ligne = saut de ligne.
 */
export function md(s?: string): string {
  if (!s) return '';
  return echapper(s.trim())
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/==(.+?)==/g, '<mark>$1</mark>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u.replace(/"/g, '&quot;')}">${t}</a>`)
    .replace(/\n/g, '<br>');
}

/** Découpe un texte en paragraphes (séparés par une ligne vide). */
export const paragraphes = (s?: string): string[] => (s ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
