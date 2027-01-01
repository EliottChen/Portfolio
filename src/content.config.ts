import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { sectionIds } from './sections';

// Lets you write "year: 2026" without quotes, or leave a field empty
const textOrNumber = z.union([z.string(), z.number()]).nullish();

// One markdown file in src/content/projects = one polaroid on the home page.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      section: z.enum(sectionIds),
      // Position inside the section, lowest first
      order: z.number().default(100),
      // true = visible with "astro dev" only, left out of the published site
      draft: z.boolean().default(false),

      // Polaroid, on the home page and at the top of the project page
      // Still image, or first frame of coverVideo. Path relative to the markdown file
      cover: image().optional(),
      // Short muted mp4 loop stored in public/, e.g. /videos/my-game.mp4
      coverVideo: z.string().startsWith('/').optional(),
      coverCaption: z.string().optional(),

      // Card at the top of the project page. Empty fields are not displayed
      summary: z.string().optional(),
      genre: textOrNumber,
      year: textOrNumber,
      duration: textOrNumber,
      engine: textOrNumber,
      // Languages, software and plugins used besides the engine
      tools: textOrNumber,
      role: textOrNumber,
    }),
});

export const collections = { projects };
