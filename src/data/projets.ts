import type { ImageMetadata } from 'astro';
import { collection, fichier } from './contenu';
import reglages from '../content/reglages/site.json';

export type Categorie = 'web' | 'photo-video' | 'reseaux' | 'seo';
export const categories: Record<Categorie, string> = {
  web: 'Site web',
  seo: 'SEO',
  reseaux: 'Réseaux et mailing',
  'photo-video': 'Photo, vidéo, drone',
};

export interface Visuel { src: ImageMetadata; alt: string; pos?: string; entier?: boolean }

export interface Projet {
  slug: string;
  numero: string;
  titre: string;
  /** Sujet du projet en quelques mots (requête visée), affiché en petit dans le H1. */
  titreCle?: string;
  client: string;
  presta: string;
  categories: Categorie[];
  lieu: string;
  annee: string;
  teinte: string;
  image?: ImageMetadata;
  alt?: string;
  /** Cache la couverture sur la page du projet (la carte garde sa vignette). */
  masquerCouverture?: boolean;
  lien?: string;
  lienLabel?: string;
  youtube?: string;
  /** Capture de la page d'accueil du site livré. */
  site?: { src: ImageMetadata; alt: string; url: string };
  /** Mockup HD (ordinateur + téléphone) du site en ligne. */
  mockup?: { land: ImageMetadata; port: ImageMetadata; alt: string };
  statut?: string;
  /** Épinglé en tête de la page Projets, avant le tri par date. */
  enTete?: boolean;
  /** Pas encore d'étude de cas publiée : la carte ne mène nulle part. */
  sansPage?: boolean;
  seoTitle?: string;
  description: string;
  chiffre?: { valeur: string; label: string };
  contexte?: string[];
  prestations?: string[];
  objectifs?: string[];
  approche?: string[];
  galerie?: Visuel[];
  /** Galerie en mosaïque (colonnes), pour des photos de formats variés. */
  galerieMosaique?: boolean;
  /** Publications Instagram liées au projet. */
  posts?: { label: string; url: string }[];
  /** Réels Instagram intégrés en haut de la page (identifiant du post). */
  reels?: { label: string; id: string; integrable?: false; poster?: ImageMetadata; /** Texte affiché à côté quand il n'y a qu'une vidéo. */ texte?: string }[];
  /** Résultats chiffrés, avec leur source. */
  resultats?: { titre: string; intro: string; chiffres: { valeur: string; label: string }[]; source: string };
  /** Contenus créés pour Instagram : réels intégrés et visuels (posts, stories). */
  instagram?: { compte: string; reels: { label: string; id: string }[]; visuels: Visuel[] };
  /** Comparateur avant / après du site. */
  avantApres?: { avant: Visuel; apres: Visuel; labelApres?: string; legende?: string; titre?: string; texte?: string };
  /** Titre et texte affichés à côté de la vidéo YouTube quand elle n'est pas en haut de page. */
  video?: { titre?: string; texte?: string };
  /** Écrans d'app, affichés en rangées de téléphones. */
  ecrans?: { titre: string; texte?: string; images: Visuel[] }[];
}

/** Années citées dans « annee » (ex. « 2024 → 2026 » donne [2024, 2026]). */
const annees = (p: Projet) => (p.annee.match(/\d{4}/g) ?? []).map(Number);
const fin = (p: Projet) => Math.max(0, ...annees(p));
const debut = (p: Projet) => Math.min(9999, ...annees(p));

/**
 * Les projets épinglés (« enTete ») d'abord, puis l'ordre chronologique :
 * le plus récent d'abord (année de fin, puis année de début).
 * À année égale, le champ « ordre » départage. Le numéro affiché suit cet ordre.
 */
export const projets = collection<Projet>(import.meta.glob('../content/projets/*.json', { eager: true }))
  .map((p, i) => ({ p, i }))
  .sort((a, b) => Number(Boolean(b.p.enTete)) - Number(Boolean(a.p.enTete)) || fin(b.p) - fin(a.p) || debut(b.p) - debut(a.p) || a.i - b.i)
  .map(({ p }, i) => ({ ...p, numero: String(i + 1).padStart(2, '0') }));

export const projetsALaUne = fichier<{ projetsALaUne: string[] }>(reglages).projetsALaUne
  .map((s) => projets.find((p) => p.slug === s))
  .filter((p): p is Projet => Boolean(p));
