// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  markdown: {
    // Light code blocks, to match the paper look
    shikiConfig: { theme: 'github-light' },
  },
});
