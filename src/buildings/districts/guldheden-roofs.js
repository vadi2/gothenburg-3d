// What stands on the tiles of the bent house by the roundabout at Doktor Allards gata and is cut into them, for `tops` in ../slope-works.js.
// Traced on the city's aerial photo of 2025 (CC0), metres east and south; how high things are is a guess.
// Moved 1.5 m west and 2 m south, by which the photo leans there against the outline of the map;
// the terraces and the dormers over the stairs were then set to that outline.
import { inside } from '../shapes.js';

const SHEET = '#66757f';

export const ROUNDABOUT = [
  // Over the stairs: five on the outside. Towards the yard one on each side of the three wings.
  { kind: 'box', at: [280.9, 3217.8, 262.7, 3230.7, 251.6, 3247.8, 249.9, 3272, 259.7, 3295.4], w: 5, d: 4.4, col: SHEET },
  { kind: 'box', at: [289, 3221.6, 282.5, 3225.1, 271.4, 3232.5, 265.4, 3237, 256.8, 3266.2, 260.5, 3273.3], w: 4.6, d: 3.6, col: SHEET },
  // Terraces at the ends of the wings, under white pergolas.
  { kind: 'terrace', at: [289.4, 3229.7, 274, 3241, 265.3, 3272, 269.2, 3301.6], w: 7, d: 3.4 },
  { kind: 'pane', at: [275.8, 3220.2, 267.5, 3225.5, 283.6, 3219, 258, 3233.7, 265.6, 3230.6, 251.7, 3241.5, 252.7, 3249.5, 256.8, 3248.4, 249.9, 3266.1, 254, 3278.6, 257.1, 3289.3, 265.5, 3292.7, 266.5, 3288.7, 255.2, 3271.2], w: 1.1, d: 1.2 },
  { kind: 'stack', at: [252.4, 3276.3], w: 0.9, d: 1.8 },
];

// The house round a yard at Doktor Saléns gata, on the same photo and that of 2019: red chimneys below the ridge on the outside.
export const SALEN_YARD = [
  { kind: 'stack', at: [118.3, 2317.7, 133, 2314.8, 139.8, 2315.8, 152, 2323.1, 155.2, 2328.2, 158.5, 2343.3, 158, 2350.3, 152.4, 2362.5], w: 1.2, d: 1.2, up: 1.5, col: '#a4564b' },
];

// Skylights in the flat roofs of the art school's studios, over the glass towards the wood.
export const STUDIOS = [
  { kind: 'pane', at: [158.8, 2397.3, 159.3, 2398.6, 159.8, 2399.8, 160.3, 2401.1, 160.8, 2402.3, 161.3, 2403.6, 161.8, 2404.8, 162.3, 2406.1, 164.9, 2409.3, 165.4, 2410.5, 165.9, 2411.7, 166.4, 2412.9, 166.9, 2414.1], w: 0.95, d: 1, way: [-0.93, -0.37] },
];

// The point houses, on the photos of 2019 to 2025: metres east and south from the middle of the house, the same on every house of a kind; how high things are is a guess by their shadows.
const RED = '#a9695d', ZINC = '#d6dadb', FAN = '#b4b9bb';
const POINT_HOUSES = {
  salen: [{ kind: 'stack', at: [1.8, -4], w: 1.5, d: 1.7, up: 1.7, col: RED }, { kind: 'pane', at: [3.4, -2.2], w: 0.6, d: 1.1 }],
  heyman: [{ kind: 'stack', at: [-3.5, -2.5, 4.8, 5.3], w: 1.3, d: 1.3, up: 1.4, col: ZINC }],
  // Two long parts from east to west, or from north to south.
  liborius: [{ kind: 'stack', at: [7.1, -0.8], w: 1.6, d: 1.6, up: 1.7, col: FAN, round: 1 }, { kind: 'stack', at: [3, -9.9, 7.2, -9.9, 2.9, 1.2, -6.3, 3.9], w: 1, d: 0.8, up: 0.6, col: FAN }],
  liboriusNorth: [{ kind: 'stack', at: [3.9, -7.8, -0.5, 3.8], w: 1.3, d: 1.4, up: 1.6, col: FAN }, { kind: 'stack', at: [3.4, 0.5], w: 0.7, d: 0.5, up: 0.4, col: FAN }],
};

/** `b.tops` of the point house `b`, or undefined for another house. */
export function pointHouseTops(b) {
  const x = b.r[0].filter((_, i) => i % 2 === 0), y = b.r[0].filter((_, i) => i % 2);
  const mid = (v) => (Math.min(...v) + Math.max(...v)) / 20, size = (v) => Math.max(...v) - Math.min(...v);
  const kind = b.look === 'liborius' && size(y) > size(x) ? 'liboriusNorth' : b.look === 'heymanGreen' ? 'heyman' : b.look;
  return POINT_HOUSES[kind]?.map((t) => ({ ...t, at: t.at.map((v, i) => (i % 2 ? v - mid(y) : v + mid(x))) }));
}

/** Those of `tops` that stand on one part of a house: `ring` as in the city's data, decimetres and y north. */
export function topsOn(tops, ring) {
  return tops.map((t) => ({ ...t, at: t.at.filter((_, i) => { const k = i - (i % 2); return inside(ring, t.at[k] * 10, -t.at[k + 1] * 10); }) })).filter((t) => t.at.length);
}
