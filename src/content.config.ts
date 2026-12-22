import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { topics } from './lib/site';

const edition = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  date: z.coerce.date(),
  kind: z.enum(['essay', 'note', 'research']),
  topic: z.enum(topics).default('AI & Healthcare'),
  version: z.number().int().positive().default(1),
  updated: z.coerce.date().optional(),
  change: z.string().trim().min(1).optional(),
  draft: z.boolean().default(false),
  question: z.string().optional(),
  next: z.string().optional(),
});

const writing = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/writing' }),
  schema: edition.extend({
    topic: z.enum(topics),
    externalUrl: z.string().url().optional(),
    featuredOrder: z.number().int().positive().optional(),
  }),
});

// Keep earlier Markdown intact, including the note that predates topic tags.
const versions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/versions' }),
  schema: edition,
});

export const collections = { writing, versions };
