// Plugin Markdown (Sätteri) du Journal : les images insérées par Pages CMS
// (chemin « src/assets/… ») deviennent des chemins relatifs qu'Astro sait optimiser
// (formats modernes, tailles adaptées). Appliqué avant la collecte des images d'Astro.
export const imagesJournal = {
  name: 'images-journal',
  image(node, ctx) {
    const m = /^\/?src\/assets\/(.+)$/.exec(node.url ?? '');
    if (m) ctx.setProperty(node, 'url', `../../assets/${m[1]}`);
  },
};
