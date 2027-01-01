// @ts-check
import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';
import { projectMedia, splitBlocks } from './src/markdown/plugins.mjs';

// GitHub Pages serves the site at https://eliottchen.github.io/Portfolio/
// With a custom domain, set base to '/'
const base = '/Portfolio';

// https://astro.build/config
export default defineConfig({
  site: 'https://eliottchen.github.io',
  base,
  markdown: {
    // Light code blocks, to match the paper look
    shikiConfig: { theme: 'github-light' },
    // Sätteri is Astro's default markdown engine. It is only listed here to add
    // the ":::split" syntax and our plugins. Restart with "astro dev --force"
    // after editing a plugin, otherwise Astro reuses the pages it has cached.
    processor: satteri({
      features: { directive: { container: true, leaf: false, text: false } },
      // Order matters: splitBlocks looks for the polaroids made by projectMedia
      mdastPlugins: [projectMedia(base), splitBlocks],
    }),
  },
});
