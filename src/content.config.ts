import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { topics } from './lib/site';

const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    kind: z.enum(['essay', 'note', 'research']),
    topic: z.enum(topics),
    externalUrl: z.string().url().optional(),
    // Only explicitly ranked pieces appear on the homepage.
    featuredOrder: z.number().int().positive().optional(),
  }),
});

export const collections = { writing };
