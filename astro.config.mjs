import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.weboagency.fr',
  // URLs sans slash final, comme sur l'ancien site Webflow.
  trailingSlash: 'never',
  build: { format: 'file' },
  // Anciennes URLs Webflow : pages de redirection statiques (GitHub Pages ne gère pas les 301).
  // Les jokers (/work/*, /blog-categories/*) sont traités dans 404.astro.
  redirects: {
    '/work/creation-site-internet-camping-audinac-les-bains': '/projets/camping-audinac',
    '/work/creation-site-wordpress-aero-osteo': '/projets/aero-osteo',
    '/work/direction-artistique-evenementiel-strasbourg': '/labo/l-escale',
    '/work/trailer-odonata': '/projets/odonata',
    '/work/wheresmyhiphop': '/projets/wheres-my-hip-hop',
    '/realisations': '/projets',
    '/agence-de-communication-strasbourg-sites-web-seo-reseaux-sociaux': '/',
  },
});
