// What the map draws, bottom to top. Polygons first, then lines.
export const KINDS = ['green', 'plaza', 'water', 'building', 'stream', 'path', 'cycleway', 'road', 'main', 'rail'];
export const FIRST_LINE = KINDS.indexOf('stream');
/** World metres the city data covers (data/meta.json extent_m, z = -north). */
export const EXTENT = { minx: -3973, maxx: 3759, minz: -2538, maxz: 4141 };

/** Ground colour under everything else, by theme. */
export const LAND = { day: '#e9e3d6', night: '#25313d' };
