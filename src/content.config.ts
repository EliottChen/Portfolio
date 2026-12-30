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
    }),
});

export const collections = { projects };
