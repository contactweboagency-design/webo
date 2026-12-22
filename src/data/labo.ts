import type { ImageMetadata } from 'astro';
import { collection } from './contenu';

export interface Experience {
  slug: string;
  titre: string;
  type: string;
  cadre: string;
  annee: string;
  fond: string;
  texte: string;
  image: ImageMetadata;
  alt: string;
  /** Logo ou visuel large : ne pas recadrer. */
  contain?: boolean;
  description: string;
  /** Part de Luc dans un projet de groupe. */
  role?: string;
  recit: { titre: string; texte: string }[];
  galerie?: { src: ImageMetadata; alt: string }[];
  /** Identifiant YouTube d'une vidéo du projet. */
  youtube?: string;
  /** Identifiant d'une publication Instagram (vidéo) à intégrer. */
  instagram?: string;
}

export const labo = collection<Experience>(import.meta.glob('../content/labo/*.json', { eager: true }));
