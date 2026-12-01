import audinac from '../assets/projets/audinac-terrasse.jpg';
import cpts from '../assets/projets/cpts-interview.jpg';
import rotary from '../assets/projets/rotary-groupe.jpg';
import type { ImageMetadata } from 'astro';

export interface Projet {
  numero: string;
  titre: string;
  presta: string;
  lieu: string;
  annee: string;
  image?: ImageMetadata;
  alt?: string;
  teinte: string;
  lien?: string;
}

export const projetsALaUne: Projet[] = [
  {
    numero: '01',
    titre: "Camping Parc d'Audinac les Bains",
    presta: 'Toute la com : site, photo, vidéo, drone, réseaux, mailing',
    lieu: 'Ariège',
    annee: '2025',
    image: audinac,
    alt: 'Vacanciers à table sous la terrasse couverte du camping, en plein été',
    teinte: '#E6F5C2',
    lien: 'https://camping-audinaclesbains.com',
  },
  {
    numero: '02',
    titre: "Les Chemins de l'Équilibre",
    presta: 'Site, photo',
    lieu: 'Strasbourg',
    annee: '2026',
    teinte: '#FFD9C2',
    lien: 'https://les-chemins-de-lequilibre.fr',
  },
  {
    numero: '03',
    titre: 'CPTS Erstein',
    presta: 'Vidéo interview',
    lieu: 'Erstein',
    annee: '2026',
    image: cpts,
    alt: "Professionnelle de santé interviewée face caméra dans un bureau lumineux",
    teinte: '#D9DBFA',
    lien: 'https://youtu.be/ipY0CKBeO8M',
  },
  {
    numero: '04',
    titre: 'Rotary Club Strasbourg Kléber',
    presta: 'Communication, photo, vidéo',
    lieu: 'Strasbourg',
    annee: '2026',
    image: rotary,
    alt: 'Photo de groupe des membres du Rotary devant un hôtel particulier pour les 40 ans du club',
    teinte: '#EFE3CF',
  },
];
