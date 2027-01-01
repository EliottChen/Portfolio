// Sections of the home page, in display order.
// `id` is the value to write in a project's `section` field.
// `color` is the name of a --paper-... color of src/styles/settings.css.
// `width` is 'half' or 'full'. On mobile every section takes the full width.
export const sections = [
  { id: 'released', menu: 'Released Game', title: 'Released Games & Professional contributions', width: 'half', color: 'yellow' },
  { id: 'jams', menu: 'Game Jams', title: 'Game Jams', width: 'half', color: 'pink' },
  { id: 'personal', menu: 'PersonalProjects', title: 'Personal Projects', width: 'full', color: 'green' },
  { id: 'school', menu: 'School Projects', title: 'School Projects', width: 'full', color: 'blue' },
  // { id: 'test', menu: 'test', title: 'test', width: 'half', color: 'purple' },
] as const satisfies readonly {
  id: string;
  menu: string;
  title: string;
  width: 'half' | 'full';
  color: 'yellow' | 'pink' | 'blue' | 'green' | 'purple';
}[];

export const sectionIds = sections.map((section) => section.id);
