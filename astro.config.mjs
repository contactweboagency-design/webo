import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.weboagency.fr',
  // URLs sans slash final, comme sur l'ancien site Webflow.
  trailingSlash: 'never',
  build: { format: 'file' },
});
