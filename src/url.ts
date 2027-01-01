// The site is served from a subfolder (see `base` in astro.config.mjs).
// Adds that folder in front of an address of the site: "/projects/x/" -> "/Portfolio/projects/x/"
export const withBase = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path;
