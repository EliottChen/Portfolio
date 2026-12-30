// Sections of the home page, in display order.
// `id` is the value to write in a project's `section` field.
// The color of each section is set in src/styles/settings.css.
export const sections = [
  { id: 'projects', menu: 'Projects', title: 'Pick a Project' },
  { id: 'jams', menu: 'Game Jams', title: 'Game Jams' },
  { id: 'prototypes', menu: 'Prototypes', title: 'Prototypes' },
  { id: 'spare', menu: 'TODO', title: 'TODO: Spare' },
] as const;

export const sectionIds = sections.map((section) => section.id);
