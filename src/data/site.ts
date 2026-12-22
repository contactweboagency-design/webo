// Réglages généraux. Contenu modifiable dans src/content/reglages/site.json.
import data from '../content/reglages/site.json';

/** Lien de réservation Google Agenda (plus affiché sur le site depuis le 16 déc. 2026). */
export const BOOKING_URL: string = data.reservation;
/** Bouton principal du site : le formulaire de la page Contact. */
export const CONTACT_URL = '/contact#formulaire';
export const CTA_LABEL = 'Parlons projet';
export const TELEPHONE: { affiche: string; lien: string } = data.telephone;
export const EMAIL: string = data.email;
/** Fiche d'établissement Google (Google Business Profile). */
export const FICHE_GOOGLE: string = (data as { ficheGoogle?: string }).ficheGoogle ?? '';
/** Codes de vérification Google Search Console et Meta (balises meta), vides si vérifié par DNS. */
export const VERIFICATION: { google?: string; meta?: string } = (data as { verification?: { google?: string; meta?: string } }).verification ?? {};

/** Identifiant Google Analytics 4 (G-XXXXXXX). Vide : ni Analytics ni bandeau cookies. */
export const GA4: string = ((data as { analytics?: { ga4?: string } }).analytics?.ga4 ?? '').trim();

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
