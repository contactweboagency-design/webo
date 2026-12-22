import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { imagesJournal } from './scripts/plugin-images-journal.mjs';

export default defineConfig({
  site: 'https://www.weboagency.fr',
  // URLs sans slash final, comme sur l'ancien site Webflow.
  trailingSlash: 'never',
  markdown: { processor: satteri({ mdastPlugins: [imagesJournal] }) },
  build: { format: 'file' },
  // Anciennes URLs Webflow : pages de redirection statiques (GitHub Pages ne gère pas les 301).
  // Les jokers (/work/*, /blog-categories/*) sont traités dans 404.astro.
  redirects: {
    '/work/creation-site-internet-camping-audinac-les-bains': '/projets/camping-audinac',
    '/work/creation-site-internet-camping-audinac-les-bains-0': '/projets/camping-audinac',
    '/work/creation-site-wordpress-aero-osteo': '/projets/aero-osteo',
    '/work/direction-artistique-evenementiel-strasbourg': '/labo/l-escale',
    '/work/trailer-odonata': '/projets/odonata',
    '/work/wheresmyhiphop': '/projets/wheres-my-hip-hop',
    '/realisations': '/projets',
    '/agence-de-communication-strasbourg-sites-web-seo-reseaux-sociaux': '/',
    '/work/site-web-camping-audinac-les-bains': '/projets/camping-audinac',
    '/work/camping-audinac-les-bains-webo-photo': '/projets/camping-audinac',
    '/tarifs': '/#offres',
    '/pricing-single': '/#offres',
    '/service': '/#offres',
    '/service/seo-referencement': '/services-audit-seo',
    '/service/reseaux-sociaux': '/agence-social-media-a-strasbourg',
    '/service/influencer-marketing': '/agence-social-media-a-strasbourg',
    '/service/prestation-drones': '/photo-video-drone',
    '/service/creation-de-contenu': '/photo-video-drone',
    '/blog/seo-sea-comprendre-les-differences-pour-mieux-referencer-votre-site': '/blog/difference-entre-seo-et-sea-tout-comprendre-pour-faire-le-bon-choix',
    '/blog/quel-contenu-fonctionne-le-mieux-sur-chaque-plateforme-guide-pratique-pour-maximiser-votre-engagement': '/blog/reseaux-sociaux-2026-quels-formats-privilegier-sur-chaque-plateforme',
    '/blog/les-meilleurs-outils-de-gestion-de-reseaux-sociaux-gagnez-du-temps-et-optimisez-votre-presence-en-ligne': '/blog/reseaux-sociaux-2026-quels-formats-privilegier-sur-chaque-plateforme',
    '/blog/lintelligence-artificielle-ia-definition-simple-et-applications-en-marketing': '/blog/chatgpt-et-la-recherche-comment-etre-visible',
    '/blog-categories/seo-sea': '/blog',
    '/blog-categories/reseaux-sociaux': '/blog',
    '/blog-categories/site-web': '/blog',
    '/blog-categories/outils-digitaux': '/blog',
    '/blog-categories/ia-intelligence-artificielle': '/blog',
  },
});
