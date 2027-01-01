import { getCollection } from 'astro:content';
import { sectionIds } from './sections';

// Every project, in the order of the home page: by section, then by `order`.
// Projects with the same `order` are sorted by file name.
export async function getSortedProjects() {
  const projects = await getCollection('projects');
  return projects.sort(
    (a, b) =>
      sectionIds.indexOf(a.data.section) - sectionIds.indexOf(b.data.section) ||
      a.data.order - b.data.order ||
      a.id.localeCompare(b.id),
  );
}
