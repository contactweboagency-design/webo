import { collection } from './contenu';

export interface Offre {
  slug: string;
  pole: string;
  nomCourt: string;
  seoTitle: string;
  description: string;
  /** Mot-clé principal de la page, affiché en petit dans le H1, au-dessus du grand titre. */
  titreCle?: string;
  titre: string;
  chapo: string;
  pourQui: string;
  piliers: { titre: string; texte: string }[];
  etapes: string[];
  livrables: string[];
  projets: string[];
  faq: { q: string; r: string }[];
  fond: string;
  /** Visuel d'en-tête (composant ServiceVisuel) et son fond, choisi pour contraster avec `fond`. */
  visuel: { type: 'site' | 'seo' | 'reseaux' | 'emailing' | 'images' | 'app' | 'charte'; fond: string; image?: import('astro').ImageMetadata; alt?: string };
  /** Situations dans lesquelles le visiteur se reconnaît. */
  constats: string[];
  /** Résultats réels d'un client, avec leur source. */
  preuve?: { titre: string; texte: string; chiffres: { valeur: string; label: string }[]; source: string; lien: string };
  /** Extrait mot pour mot d'un avis Google (auteur = champ `auteur` de data/avis.ts). */
  avis?: { auteur: string; extrait: string };
  /** Forfait mensuel après la mise en ligne. */
  /** Défilé des logos des réseaux sous l'en-tête. */
  logos?: boolean;
  /** Défilé des outils, avant les formules. */
  outils?: boolean | 'seo';
  /** Engagements affichés en pastilles. */
  engagements?: { titre: string; texte: string }[];
  /** Défilé des sites réalisés sous l'en-tête (remplace la section Exemples). */
  sitesDefile?: boolean;
  /** Concepts du Labo à montrer en plus des exemples (slugs de data/labo.ts). */
  labo?: string[];
  /** Titre et texte de la section Labo. */
  laboTitre?: string;
  laboTexte?: string;
  /** Délai indicatif, affiché sous les étapes. */
  delai?: string;
  /** Blocs de texte (titre + texte mis en forme avec md, paragraphes séparés par une ligne vide), pour le SEO. */
  contenu?: { titre: string; texte: string }[];
  /** Pages métiers : encart affiché sur les études de cas listées dans `projets`, avec un lien vers la page. */
  encartProjet?: { titre: string; texte: string; lien?: string };
  /** Formules à prix de départ (HT). */
  formules?: { nom: string; prix: string; pour: string; inclus: string[]; reco?: boolean; periode?: string; fixe?: boolean }[];
  /** Prestations à l'unité et note sous les formules. */
  aLaCarte?: { titre: string; prix: string }[];
  formulesNote?: string;
  /** Lien affiché après la note des formules. */
  formulesLien?: { texte: string; href: string };
  forfait?: { titre: string; prix: string; periode: string; intro: string; inclus: string[]; horsForfait: string };
  tarifs?: {
    intro: string;
    grilles: { titre: string; sousTitre: string; lignes: { duree: string; detail?: string; prix: string; reco?: boolean }[]; inclus: string }[];
    montage?: { titre: string; prix: string }[];
    options: { titre: string; detail: string; prix: string }[];
    note: string;
  };
}

const normaliser = (o: Offre & { outils?: boolean | 'seo' | 'oui' | 'non' }) =>
  ({ ...o, outils: o.outils === 'oui' ? true : o.outils === 'seo' ? 'seo' : undefined }) as Offre;

export const offres = collection<Offre & { outils?: boolean | 'seo' | 'oui' | 'non' }>(import.meta.glob('../content/offres/*.json', { eager: true })).map(normaliser);

/** Pages métiers (site pour camping, pour thérapeute…) : même gabarit que les offres, hors du menu des offres. */
export const secteurs = collection<Offre & { outils?: boolean | 'seo' | 'oui' | 'non' }>(import.meta.glob('../content/secteurs/*.json', { eager: true })).map(normaliser);
