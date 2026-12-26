// Aides communes aux pages du Journal (liste, article, accueil).
import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { image } from './contenu';

export type Article = CollectionEntry<'journal'>;

/**
 * Articles parus, du plus récent au plus ancien. Un article daté dans le futur est programmé :
 * il reste invisible partout (pages, listes, sitemap) jusqu'à la publication du site à sa date,
 * relancée chaque matin par .github/workflows/pages.yml. `npm run dev` les montre tous ;
 * JOURNAL_DATE=2027-03-01 npm run build simule le site à une date donnée.
 */
export async function articlesParus(): Promise<Article[]> {
  const maintenant = process.env.JOURNAL_DATE ? Date.parse(process.env.JOURNAL_DATE) : Date.now();
  const tous = await getCollection('journal');
  return tous
    .filter((a) => import.meta.env.DEV || a.data.date.valueOf() <= maintenant)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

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
