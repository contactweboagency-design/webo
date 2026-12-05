// Aides communes aux pages du Journal (liste, article, accueil).
import type { CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { image } from './contenu';

export type Article = CollectionEntry<'journal'>;

export const dateLongue = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
export const dateCourte = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

/** Image de couverture (champ `image` du Journal dans Pages CMS), ou rien. */
export function couverture(a: Article): ImageMetadata | undefined {
  return a.data.image ? image(a.data.image) : undefined;
}

/** Temps de lecture en minutes (≈ 200 mots/min). */
export function tempsLecture(a: Article): number {
  const mots = (a.body ?? '').replace(/[#*_`>\[\]()!-]/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(mots / 200));
}

/** Couleurs de la pastille de catégorie : fond, texte (texte sur orange toujours en encre). */
export function couleurCategorie(cat: string): { fond: string; texte: string } {
  if (cat === 'Réseaux sociaux') return { fond: 'var(--bleu)', texte: 'var(--papier)' };
  if (cat === 'IA') return { fond: 'var(--eclat)', texte: 'var(--encre)' };
  if (cat === 'SEO') return { fond: 'var(--vert)', texte: 'var(--encre)' };
  return { fond: 'var(--papier-2)', texte: 'var(--encre)' };
}
