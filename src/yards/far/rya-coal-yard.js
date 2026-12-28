// The coal yard south of the sewage works of Rya, x -4602 to -4548, z 1212 to 1262 (T61): ground black with coal in a hollow of the rock, low walls between the bays. The conveyors over it are in src/features/rya-works.js.
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south; heights are guesses. Format as in ../far.js.
const COAL = '#2b2b2d', WALL = '#6d5b50';
export const COURTS = [[COAL, [[-4602, 1213], [-4590, 1212], [-4575, 1222], [-4552, 1225], [-4548, 1235], [-4551, 1250], [-4555, 1262], [-4602, 1261]]]];
export const HEAPS = [[-4594.5, 1252, 7, 6.5, 3.6, 0, '#1d1d1f'], [-4577, 1257, 11, 4.5, 1.8, 0, '#1b1b1d'], [-4560, 1255, 6, 5, 2.2, 20, '#1d1d1f']];
export const BLOCKS = [[-4573, 1223, 26, 0.5, 1.6, 0, WALL], [-4586.2, 1246, 22, 0.5, 2, 87, WALL], [-4568.4, 1246.5, 23, 0.5, 2, 87, WALL]];
export const GOODS = [['container', -4578, 1212, 88, '#c9674a', 4, 3.4]];
export const FELLED = [[-4600.5, 1232.5], [-4590.5, 1235.5], [-4587.5, 1234.5], [-4583.5, 1227.5], [-4573.5, 1239.5], [-4573.5, 1256.5]];
