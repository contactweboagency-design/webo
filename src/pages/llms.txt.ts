// llms.txt : résumé du site pour les moteurs de réponse (ChatGPT, Perplexity, Gemini…).
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_URL, TELEPHONE, EMAIL, BOOKING_URL } from '../data/site';
import { offres, secteurs } from '../data/offres';
import { projets } from '../data/projets';

export const GET: APIRoute = async () => {
  const articles = (await getCollection('journal')).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  const body = `# Webo, par Luc Allain

> Freelance en communication digitale basé à Strasbourg (Bas-Rhin, Grand Est), qui travaille partout en France. Création de sites internet, référencement SEO et Google Maps, gestion des réseaux sociaux et emailing, photo, vidéo et drone, création d'applications mobiles. Pour les TPE et indépendants, les campings et le tourisme, la santé et le bien-être. Tarifs affichés HT.

Contact : ${TELEPHONE.affiche} · ${EMAIL} · prise de rendez-vous : ${BOOKING_URL}

## Offres
${offres.map((o) => `- [${o.nomCourt}](${SITE_URL}/${o.slug}) : ${o.description}`).join('\n')}

## Par métier
${secteurs.map((o) => `- [${o.nomCourt}](${SITE_URL}/${o.slug}) : ${o.description}`).join('\n')}

## Projets clients
${projets.filter((p) => !p.sansPage).map((p) => `- [${p.titre}](${SITE_URL}/projets/${p.slug})${p.description ? ` : ${p.description}` : ''}`).join('\n')}

## Journal
${articles.map((a) => `- [${a.data.title}](${SITE_URL}/blog/${a.id}) : ${a.data.description}`).join('\n')}

## Pages utiles
- [À propos de Luc Allain](${SITE_URL}/a-propos)
- [Contact](${SITE_URL}/contact)
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
