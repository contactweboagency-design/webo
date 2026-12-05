import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const journal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/journal' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    description: z.string(),
    date: z.coerce.date(),
    categorie: z.string(),
    offre: z.string().optional(),
    ancreOffre: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    lireAussi: z.array(z.string()).optional(),
  }),
});

export const collections = { journal };
