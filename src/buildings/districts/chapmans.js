// Chapmans torg in Majorna, 1961 to 1964 (Lund and Valentin), from the city museum's Moderna Göteborg (page 276, with a photo): two slabs and
// three point houses of eight floors, joined by low rows of shops, and a church of two floors on the square. Warm red brick, copper on the
// roofs with a green edge, white balconies in stacks. The outlines are cut in pipeline/split_blocks.py, along the roofs of the city's base map.
// Not known: how the balconies of the point houses look, and which walls of the church have windows.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const COPPER = ['#8fa99c', '#88a296'];
const WHITE = '#e6e6e1', all = { from: 0, upto: 1 };
const brick = { style: LAMELLA, walls: ['#8c685c'], brick: 1, roof: 'flat', cap: '#aec3bf', deck: COPPER };
/** `n` lift houses along the middle of a slab from [x, z] to [x, z], the slope of pale sheet on their south side left flat. `h`: metres up to their tops. */
const lifts = ([x0, z0], [x1, z1], n, h) => Array.from({ length: n }, (_, i) => {
  const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, s = ((i + 0.5) / n) * L, x = x0 + ux * s, z = z0 + uz * s;
  const at = (a, b) => [x + ux * a - uz * b, -(z + uz * a + ux * b)];
  return { ring: [...at(-3.9, -3.6), ...at(-3.9, 3.6), ...at(3.9, 3.6), ...at(3.9, -3.6)], h, wall: '#6b7478', gable: '#6b7478', blind: 1, noPlant: 1, cap: '#aec3bf', deck: '#8d9799' };
});

// The slabs at the square, from the photo: closed brick between two white strips of windows in every bay that stands out, two stacks of balconies in every one that stands
// back, over a floor of offices behind pale slabs and one of shops.
const LONG = [[0.74, -0.67], [-0.74, 0.67]], low = [{ ...all, bands: '#c4c0b5', only: [1], every: 2.8, gap: 0.25, frame: '#8a8c88' }, { ...all, ground: '#8f8b82' }];
const strip = (from, upto) => ({ from, upto, first: 2, bands: WHITE, every: 3, gap: 0.25, frame: WHITE });
/** Half a bay at the end of a slab, with its strip from `from` to `upto`. */
const end = (from, upto) => (near) => ({ near, min: 5, max: 9, parts: [{ ...all, bare: 1 }, strip(from, upto), ...low] });
const fronts = [
  ...LONG.flatMap((to) => [
    { to, min: 11, parts: [{ ...all, bare: 1 }, strip(0, 0.18), strip(0.82, 1), ...low] },
    { to, min: 9, max: 11, parts: [{ ...all, first: 2, bands: 1, every: 2.6, gap: 0.3, frame: WHITE }, { ...all, first: 2, boxes: WHITE, every: 5.2 }, ...low] },
  ]),
  // The strip is next to the balconies: first the right ends, seen from outside, then the left ones.
  ...[[-2803, -1544.4], [-2752.9, -1508], [-2851.4, -1592.4], [-2800.8, -1555.4]].map(end(0, 0.34)),
  ...[[-2761.8, -1499.8], [-2794.2, -1552.7], [-2809.6, -1547.1], [-2842.5, -1600.4]].map(end(0.66, 1)),
];
const slab = { ...brick, hall: 8, board: 0.8, plain: 1, noPlant: 1 };

export const LOOKS = {
  chapmanSlab: { ...slab, dress: { fronts }, tower: lifts([-2754, 1501], [-2802, 1555], 3, 25) },
  chapmanSlabWest: { ...slab, dress: { fronts }, tower: lifts([-2803, 1549], [-2849, 1599], 3, 26.2) },
  // Karl Johansgatan's south side: long white balconies by turns with brick, seen from the air.
  chapmanStreet: { ...slab, tower: lifts([-2723, 1368], [-2807.6, 1461], 7, 26.2), dress: { fronts: [
    { min: 20, every: 17.4, parts: [{ ...all, bands: 1, every: 2.9, gap: 0.35, frame: WHITE }] },
    { to: LONG[0], min: 20, every: 17.4, parts: [{ from: 0.2, upto: 0.8, gallery: WHITE, doors: 0 }] },
  ] } },
  chapmanPoint: { ...brick, hall: 8, board: 0.8, balcony: { cols: ['#e6e6e1'], min: 9, every: 4, from: 1 } },
  chapmanChurch: { ...brick, plain: 1, board: 0.6 },
  chapmanShops: { ...brick, plain: 1, hall: 1, board: 0.6 },
};

// Middle of each house on the map (x east, z south, metres). Their heights are measured.
const HOUSES = [
  [-2780, 1526, 'chapmanSlab'], [-2827, 1573, 'chapmanSlabWest'], [-2765.6, 1414.7, 'chapmanStreet'],
  [-2880, 1566, 'chapmanPoint'], [-2831, 1492, 'chapmanPoint'], [-2851, 1523, 'chapmanPoint'],
  [-2869, 1558, 'chapmanShops'], [-2838, 1514, 'chapmanShops'], [-2864, 1593, 'chapmanShops'],
  [-2822, 1542, 'chapmanChurch'],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'chapmanChurch') b.c = 'church'; // it was one outline with the flats: no shops in it
  return found;
}
