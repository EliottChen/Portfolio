// Sections of the home page, in display order.
// `id` is the value to write in a project's `section` field.
// The color of each section is set in src/styles/settings.css.
export const sections = [
  { id: 'released', menu: 'Released Game', title: 'Released Games' },
  { id: 'jams', menu: 'Game Jams', title: 'Game Jams' },
  { id: 'personal', menu: 'PersonalProjects', title: 'Personal Projects' },
  { id: 'school', menu: 'School Projects', title: 'School Projects' },
  { id: 'test', menu: 'test', title: 'test' },
] as const;

export const sectionIds = sections.map((section) => section.id);
