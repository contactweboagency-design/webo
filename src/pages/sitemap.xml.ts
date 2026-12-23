import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_URL } from '../data/site';
import { projets } from '../data/projets';
import { labo } from '../data/labo';
import { offres, secteurs } from '../data/offres';

export const GET: APIRoute = async () => {
  const articles = await getCollection('journal');
  const urls: { loc: string; lastmod?: string }[] = [
    { loc: '/' }, { loc: '/projets' }, { loc: '/labo' }, { loc: '/blog' }, { loc: '/a-propos' }, { loc: '/contact' }, { loc: '/audit-gratuit' }, { loc: '/mentions-legales' },
    ...offres.map((o) => ({ loc: `/${o.slug}` })),
    ...secteurs.map((o) => ({ loc: `/${o.slug}` })),
    ...projets.filter((p) => !p.sansPage).map((p) => ({ loc: `/projets/${p.slug}` })),
    ...labo.map((l) => ({ loc: `/labo/${l.slug}` })),
    ...articles.map((a) => ({ loc: `/blog/${a.id}`, lastmod: a.data.date.toISOString().slice(0, 10) })),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE_URL}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
