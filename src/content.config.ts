import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { sectionIds } from './sections';

// One markdown file in src/content/projects = one polaroid on the home page.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      section: z.enum(sectionIds),
      // Position inside the section, lowest first
      order: z.number().default(100),
      // Still image, path relative to the markdown file
      poster: image().optional(),
      // Short muted mp4 loop stored in public/, e.g. /videos/my-game.mp4
      video: z.string().optional(),

      // Project page only. Every field is optional: empty ones are not displayed.
      // YouTube video id (the part after "v="), shown instead of the mp4
      youtube: z
        .string()
        .regex(/^[\w-]{11}$/, 'Use the 11-character video id, not the full URL')
        .optional(),
      role: z.string().optional(),
      engine: z.string().optional(),
      duration: z.string().optional(),
      team: z.string().optional(),
      links: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
    }),
});

export const collections = { projects };
