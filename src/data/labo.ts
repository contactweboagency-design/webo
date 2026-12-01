import type { ImageMetadata } from 'astro';
import dehorsLogo from '../assets/labo/dehors-logo.png';
import dehorsCover from '../assets/labo/dehors-cover.jpg';
import dehorsOnboarding from '../assets/labo/dehors-onboarding.png';
import dehorsPasseport from '../assets/labo/dehors-passeport.png';
import dehorsSwipe from '../assets/labo/dehors-swipe.png';
import dehorsPost from '../assets/labo/dehors-post.png';
import escaleSite from '../assets/labo/escale-site.jpg';
import volte from '../assets/labo/volte.jpg';
import volteCover from '../assets/labo/volte-cover.jpg';
import munster from '../assets/labo/munster.jpg';
import airfrance from '../assets/labo/airfrance-ysl.jpg';
import confo from '../assets/labo/confo.jpg';
import worldparc from '../assets/labo/worldparc.jpg';
import corseMer from '../assets/labo/labo-corse-mer.jpg';
import corseMontagne from '../assets/labo/labo-corse-montagne.jpg';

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
  recit: { titre: string; texte: string }[];
  galerie?: { src: ImageMetadata; alt: string }[];
  /** Identifiant YouTube d'une vidéo du projet. */
  youtube?: string;
}

export const labo: Experience[] = [
  {
    slug: 'dehors',
    titre: 'DEHORS',
    type: 'App mobile, charte, réseaux',
    cadre: 'Challenge ISCOM, 5e année',
    annee: '2026',
    fond: '#6499EF',
    texte: 'var(--encre)',
    image: dehorsCover,
    alt: "Trois écrans de l'app DEHORS (onboarding, sortie du soir, passeport) sur fond bleu, avec le logo",
    description: "DEHORS, concept d'app qui donne envie de sortir : charte graphique, logo, écrans d'app et campagne Instagram pour un jeu concours.",
    recit: [
      { titre: 'Le brief', texte: "Challenge de 5e année à l'ISCOM : imaginer une marque qui pousse les gens à sortir de chez eux et à découvrir ce qui se passe près d'eux." },
      { titre: 'La recherche', texte: "Un ton direct et joueur, un rouge franc, une typo condensée qui crie un peu. Le logo a été décliné en quatre variantes avant de garder le marcheur." },
      { titre: "L'app", texte: "Sept écrans : onboarding, swipe des sorties, passeport à tamponner, notifications push et Live Activity. Le passeport transforme chaque sortie en petite victoire." },
      { titre: 'Les réseaux', texte: 'Posts et stories Instagram pour lancer un jeu concours : « Gagne ta place derrière la porte ».' },
    ],
    galerie: [
      { src: dehorsLogo, alt: 'Logo DEHORS en lettres rouges, avec un personnage qui marche' },
      { src: dehorsOnboarding, alt: "Écran d'onboarding de l'app DEHORS : choix d'un avatar et des centres d'intérêt" },
      { src: dehorsSwipe, alt: "Écran de swipe d'une sortie : courses de Noël" },
      { src: dehorsPasseport, alt: 'Écran du passeport DEHORS avec les sorties tamponnées' },
      { src: dehorsPost, alt: 'Post Instagram du jeu concours, une porte orange sur fond bleu' },
    ],
  },
  {
    slug: 'l-escale',
    titre: "L'Escale",
    type: 'Événement, charte, site',
    cadre: 'Workshop ISCOM Strasbourg',
    annee: '2026',
    fond: 'var(--vert)',
    texte: 'var(--encre)',
    image: escaleSite,
    alt: "Page d'accueil du site de L'Escale : « Cet été, Strasbourg devient l'Europe », avec la mascotte en cœur rose",
    description:
      "L'Escale, concept d'événement estival pour Strasbourg imaginé pendant le workshop ISCOM 2026 : direction artistique, mascotte, charte, Europasseport et site.",
    recit: [
      { titre: 'Le brief', texte: "Strasbourg brille l'hiver avec son marché de Noël. Et l'été ? Le workshop ISCOM 2026 demandait un événement aussi fédérateur pour la belle saison." },
      { titre: "L'idée", texte: "Six semaines, six quartiers, six pays européens. La Petite France, la Krutenau, l'Orangerie… chaque quartier devient une escale, et chaque visiteur reçoit un Europasseport à tamponner." },
      { titre: 'La mascotte', texte: "Mister Strasbourg, déclinée par pays, pensée pour une campagne de teasing sans texte : des stickers partout en ville avant l'annonce." },
      { titre: 'Le système', texte: 'Charte, passeport, affichage, réseaux, goodies, totems en bois local et traces de pas au sol : chaque point de contact fait partie du même univers.' },
    ],
  },
  {
    slug: 'volte',
    titre: 'Volte',
    type: 'App, design system',
    cadre: 'Projet personnel',
    annee: '',
    fond: '#0E0D0C',
    texte: 'var(--papier)',
    image: volteCover,
    alt: "Trois écrans de l'app Volte (carte, accueil, messages) sur fond noir et lueur orange",
    galerie: [{ src: volte, alt: "Planche complète des écrans de l'app Volte" }],
    description: "Volte, concept d'app autour de la voiture : moodboard, arborescence, logo, design system et maquette.",
    recit: [
      { titre: 'Le process', texte: 'Moodboard, arborescence, logo, design system, puis maquette complète. Un exercice pour poser une méthode de bout en bout.' },
      { titre: 'Le parti pris', texte: "Une interface sombre, des accents orange, des cartes lisibles d'un coup d'œil sur la route." },
    ],
  },
  {
    slug: 'vallee-de-munster',
    titre: 'Vallée de Munster',
    type: 'Charte, contenus',
    cadre: 'Projet école',
    annee: '',
    fond: 'var(--encre)',
    texte: 'var(--papier)',
    image: munster,
    alt: 'Visuel MunsterCard sur fond vert, avec une vache en filigrane',
    description: 'Vallée de Munster : moodboard, charte graphique, contenus et diaporama pour une carte touristique, la MunsterCard.',
    recit: [
      { titre: 'Le brief', texte: 'Donner envie de découvrir la vallée de Munster avec une carte touristique, la MunsterCard.' },
      { titre: 'Le résultat', texte: 'Un vert profond, des courbes qui rappellent les sentiers, un ton chaleureux. Charte, contenus et diaporama de présentation.' },
    ],
  },
  {
    slug: 'air-france-ysl',
    titre: 'Air France × YSL',
    type: 'Moodboard, logo, affiches, site, pub vidéo',
    cadre: 'Projet ISCOM',
    annee: '',
    fond: 'var(--bleu)',
    texte: 'var(--papier)',
    image: airfrance,
    youtube: '5djcrfLKfKc',
    alt: "Page d'accueil du site Air France × Yves Saint Laurent, une malle de voyage en clair-obscur",
    description: "Air France × Yves Saint Laurent, collaboration imaginée à l'ISCOM : moodboard, logo, affiches, site de l'exposition et pub vidéo.",
    recit: [
      { titre: 'Le brief', texte: "Imaginer une collaboration entre deux icônes françaises autour d'une exposition : l'élégance française prend son envol." },
      { titre: 'Le résultat', texte: 'Moodboard, logo commun, affiches et page d’accueil du site, dans un clair-obscur feutré.' },
    ],
  },
  {
    slug: 'confo',
    titre: 'Confo',
    type: 'Maquette de site',
    cadre: 'Projet personnel',
    annee: '',
    fond: 'var(--papier-2)',
    texte: 'var(--encre)',
    image: confo,
    alt: "Page d'accueil du site Confo : « Vivre mieux, chez soi », un salon en bois clair",
    description: 'Confo, maquette de site e-commerce de mobilier : « Vivre mieux, chez soi ».',
    recit: [{ titre: 'Le parti pris', texte: 'Des photos d’intérieur qui respirent, une typo fine, beaucoup de blanc : une boutique qui vend une ambiance avant un produit.' }],
  },
  {
    slug: 'worldparc',
    titre: 'Worldparc',
    type: 'Template de blog',
    cadre: 'Projet personnel',
    annee: '',
    fond: 'var(--vert)',
    texte: 'var(--encre)',
    image: worldparc,
    alt: 'Vignette violette du template de blog Worldparc, avec des aperçus de pages',
    description: 'Worldparc, template de blog sur les parcs du monde : wireframes, maquette et vignette.',
    recit: [{ titre: 'Le process', texte: 'Wireframes, maquette puis vignette de présentation pour un template de blog voyage.' }],
  },
  {
    slug: 'corse-vue-du-ciel',
    titre: 'Corse, vue du ciel',
    type: 'Photo et drone',
    cadre: 'Perso',
    annee: '',
    fond: 'var(--papier-2)',
    texte: 'var(--encre)',
    image: corseMontagne,
    alt: 'Montagnes corses vues du ciel, un sentier qui serpente dans le maquis',
    description: 'Photos et prises de vue drone en Corse : la mer, le maquis et la montagne.',
    recit: [{ titre: 'Pourquoi', texte: "Quand je ne shoote pas pour un client, je shoote pour moi. C'est là que je teste des lumières et des cadrages que je réutilise ensuite." }],
    galerie: [{ src: corseMer, alt: 'Scooter vert d’eau garé face à la mer, sur la côte corse' }],
  },
];
