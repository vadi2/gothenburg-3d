// What lies in the water along Eriksberg's quays and is not on the map: two long pontoons at the ships' jetties, the breakwater of four floating pieces before Sannegårdshamnen,
// and the timber terraces with stone steps in the head of the basin by the great crane. Outlines are read off the city's aerial photo of 2025 (CC0).
// Guesses: how high all of it is, and how many steps there are. Drawn with the sculptor of landmarks-river.js, y up from the water. No three.js or ctx here.
import { DROP } from '../core/low-water.js';
import { gangway } from './ship-parts.js';

const SLABS = '#a39d93', PALE = '#b4b6ac', SIDE = '#6f6c66', TIMBER = '#a98d6c', WORN = '#84694c', STONE = '#8b8b84', RISER = '#6e6f69';
const FLOAT = 0.55; // m, a floating deck over the water
/** Corners as [east, north], from x, z, x, z … */
const at = (...p) => Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i], -p[2 * i + 1]]);
/** Anticlockwise, as prism wants it. */
const turned = (r) => (r.reduce((a, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return a + x * v - u * y; }, 0) < 0 ? [...r].reverse() : r);
const slab = (s, ring, top, side, floor) => s.prism(turned(ring), -0.6, top, side, floor);

/** The breakwater's two edges, from west to east. */
const NORTH = at(-2464.7, 285.1, -2446.9, 291.6, -2428, 293.9, -2409.5, 290.2, -2391.9, 281.8), SOUTH = at(-2466.3, 288.9, -2447.4, 295.6, -2427.8, 298, -2408.7, 294.1, -2390, 285.6);
export const BREAKWATER = { name: 'Breakwater before Sannegårdshamnen', e: -2470, n: -286, afloat: true, build(s) {
  const gap = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (let i = 0; i < 4; i++) slab(s, [gap(NORTH[i], NORTH[i + 1], 0.012), gap(NORTH[i], NORTH[i + 1], 0.988), gap(SOUTH[i], SOUTH[i + 1], 0.988), gap(SOUTH[i], SOUTH[i + 1], 0.012)], FLOAT, SIDE, SLABS);
  return [];
} };

/** Beside the western jetty, and before the quay between the jetties. */
export const PONTOONS = { name: 'Pontoons at Eriksberg', e: -2935, n: -690, afloat: true, build(s) {
  slab(s, at(-2950.1, 674.9, -2947.2, 673.8, -2928.7, 720.3, -2931.7, 721.6), FLOAT, SIDE, PALE);
  slab(s, at(-2937, 649.5, -2936.2, 651.3, -2890.6, 630.9, -2891.5, 628.8), FLOAT, SIDE, PALE);
  gangway(s, [-2943.5, -651.8, DROP + 0.1], [-2936, -650.2 + 1.2, FLOAT + 0.05], 0.6);
  return [];
} };

/** The terrace on top is a pier to ride on (bridges/eriksberg-deck.js); here is what goes down from it to the water. */
export const BASIN_STEPS = { name: 'Steps in the basin by the great crane', e: -3456, n: -778, afloat: true, build(s) {
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  /** Steps between two edges [x0, z0, x1, z1], the highest at `a`. */
  const steps = (a, b, n, from, to, side, floor) => {
    for (let i = 0; i < n; i++) { const p = mix(a, b, i / n), q = mix(a, b, (i + 1) / n); slab(s, at(p[0], p[1], p[2], p[3], q[2], q[3], q[0], q[1]), from + ((to - from) * i) / (n - 1), side, floor(i)); }
  };
  steps([-3472.3, 793, -3440.2, 790], [-3472.8, 807.8, -3444.1, 805.4], 4, DROP - 0.2, 0.3, WORN, (i) => (i < 2 ? TIMBER : WORN));
  steps([-3471.6, 784.2, -3485.3, 811.2], [-3472.5, 808, -3479.5, 822.7], 6, DROP - 0.1, 0.25, RISER, () => STONE);
  steps([-3440, 797.4, -3418.6, 803], [-3444.1, 805.4, -3418.6, 812.4], 4, DROP - 0.1, 0.25, RISER, () => STONE);
  return [];
} };
