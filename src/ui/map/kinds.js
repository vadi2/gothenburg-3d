// What the map draws, bottom to top. Polygons first, then lines.
export const KINDS = ['green', 'plaza', 'water', 'building', 'stream', 'path', 'cycleway', 'road', 'main', 'rail'];
export const FIRST_LINE = KINDS.indexOf('stream');
/** Ground colour under everything else, by theme. */
export const LAND = { day: '#e9e3d6', night: '#25313d' };
