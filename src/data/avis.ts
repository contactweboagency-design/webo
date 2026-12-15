// Avis Google de la fiche « Webo ». Contenu modifiable dans src/content/reglages/avis.json.
import data from '../content/reglages/avis.json';

export const AVIS_URL: string = data.lienGoogle;
export const note: { valeur: string; total: number } = data.note;
export const avis: { auteur: string; contexte: string; date: string; texte: string[]; projet?: string }[] = data.avis;
