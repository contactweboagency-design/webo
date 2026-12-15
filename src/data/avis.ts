// Avis Google de la fiche « Webo ». Contenu modifiable dans src/content/reglages/avis.json.
import type { ImageMetadata } from 'astro';
import raw from '../content/reglages/avis.json';
import { fichier } from './contenu';

const data = fichier<typeof raw & { avis: { photo?: ImageMetadata }[] }>(raw);

export const AVIS_URL: string = data.lienGoogle;
export const note: { valeur: string; total: number } = data.note;
export const avis: { auteur: string; contexte: string; date: string; texte: string[]; projet?: string; photo?: ImageMetadata }[] = data.avis as never;
