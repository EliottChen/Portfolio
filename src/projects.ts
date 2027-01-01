import { getCollection } from 'astro:content';
import { sectionIds } from './sections';

// Every project, in the order of the home page: by section, then by `order`.
// Projects with the same `order` are sorted by file name.
// Drafts are left out of the published site, and stay visible with "astro dev".
export async function getSortedProjects() {
  const projects = await getCollection(
    'projects',
    ({ data }) => import.meta.env.DEV || !data.draft,
  );
  return projects.sort(
    (a, b) =>
      sectionIds.indexOf(a.data.section) - sectionIds.indexOf(b.data.section) ||
      a.data.order - b.data.order ||
      a.id.localeCompare(b.id),
  );
}
