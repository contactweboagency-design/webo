// Réglages généraux. Contenu modifiable dans src/content/reglages/site.json.
import data from '../content/reglages/site.json';

export const BOOKING_URL: string = data.reservation;
export const TELEPHONE: { affiche: string; lien: string } = data.telephone;
export const EMAIL: string = data.email;

export const SITE_URL = 'https://www.weboagency.fr';

export const RESEAUX: { nom: string; url: string }[] = data.reseaux;

export const NAV = [
  { label: 'Projets', href: '/projets' },
  { label: 'Offres', href: '/#offres' },
  { label: 'Labo', href: '/labo' },
  { label: 'Journal', href: '/blog' },
  { label: 'À propos', href: '/a-propos' },
  { label: 'Contact', href: '/contact' },
];

export const services: { titre: string; texte: string; href: string }[] = data.services;
