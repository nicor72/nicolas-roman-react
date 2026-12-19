import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Blog posts live in src/content/blog/ as Markdown. The file name is the URL:
// /blog/<file-name>/ for English posts and /es/blog/<file-name>/ for Spanish ones.
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    // 80 to 160 characters, like every other page description.
    description: z.string().min(80).max(160),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    lang: z.enum(['en', 'es']).default('en'),
    // Posts with the same key are translations of each other: /blog/<file>/ and /es/blog/<file>/.
    key: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
