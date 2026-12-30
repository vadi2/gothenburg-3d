// Thickets in the parks of the inner city (T46): shrubs whose crowns touch, under the trees that pipeline/small_parks.py has there. Outlines off the city's aerial photos of 2021 and 2025 (CC0),
// see docs/reference/parks-and-yards-from-above.md. Where the single shrubs stand and of which kind they are is invented.
import { pointInRing } from '../core/geo.js';
import { row } from './linnegatan-west-gardens.js';

// Outline, m from one shrub to the next, how wide and how high they are, and how many of a hundred are evergreen.
const THICKETS = [
  { ring: [[585.8, 119.3], [620.4, 95.8], [624.4, 98.8], [619.2, 127.6], [612.8, 131.3], [603.4, 132], [598.9, 134.2], [596, 134]], step: 2.7, wide: 3.7, h: 2.7, dark: 70 }, // in Trädgårdsföreningen, behind the greenhouse
  { ring: [[626.5, 96], [634, 99], [634, 137], [632, 170], [625, 184], [623.5, 166], [627, 150], [624, 128]], step: 4.6, wide: 3, h: 2.2, dark: 60 }, // and under the trees along its fence
  { ring: [[371.2, 510.5], [374.8, 505.8], [386, 517.4], [394.6, 525.6], [394, 530.4], [371.2, 547.6], [369.8, 536.4]], step: 3.1, wide: 3.3, h: 2.3, dark: 0 }, // between Avenyn, Parkgatan and Södra Vägen
  { ring: [[271, 1076], [287, 1075.5], [287, 1094], [272, 1094.5]], step: 4.4, wide: 3.4, h: 2.4, dark: 100 }, // Vasaparken, under the evergreens
  { ring: [[-272.5, -37], [-263, -36], [-260.5, -25], [-266, -18.5], [-271, -21]], step: 3.2, wide: 3.2, h: 2.2, dark: 30 }, // Kronhusparken, along the street in the west
  { ring: [[-1930, 974], [-1922, 974], [-1914, 1002], [-1919, 1005], [-1926, 990]], step: 4.2, wide: 2.8, h: 1.8, dark: 10 }, // the garden of Gathenhielmska huset, towards the street
];
const ALONE = [[-1950.2, 974.8, 3.2, 1.9], [-1942, 973.2, 3, 1.9], [-1935.2, 976.6, 4, 2.6]]; // before the front of that house: x, z, m across, m high
// By Avenyn: the clipped hedge between the benches that the city's survey lacks, and four beds of low shrubs towards the tram, from end to end. Their floor: yards/park-ground.js
const HEDGE = row([350.4, 549.3], [357, 560.1], { h: 1.1, wide: 1.3 });
export const AVENYN_BEDS = [[[339.2, 542.7], [341, 545.7]], [[342.5, 547.7], [344, 549.8]], [[347, 552.8], [349.8, 557.3]], [[351.8, 559.4], [354.3, 562.6]]], BED_WIDTH = 1.7;
const EVERGREEN = 0.6, LEAFY = [0.05, 0.2, 0.35, 0.5]; // `luck` picks the kind: BUSHES in features/yards.js
const OFF_PATH = 0.35; // m between a shrub's stems and the edge of a path

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Rows as features/yards.js takes them. */
export function thicketBushes(ctx) {
  const out = ALONE.map(([x, z, wide, h], i) => ({ x, z, rot: i, len: 0, wide, h, kind: 'bush', luck: EVERGREEN }));
  out.push(HEDGE, ...AVENYN_BEDS.map(([from, to], i) => row(from, to, { kind: 'shrubs', h: 0.45, wide: BED_WIDTH - 0.3, luck: 0.2 * i })));
  for (const { ring, step, wide, h, dark } of THICKETS) {
    const flat = ring.flat(), xs = ring.map(([x]) => x), zs = ring.map(([, z]) => z), x0 = Math.min(...xs), z0 = Math.min(...zs);
    for (let i = 0; x0 + i * step < Math.max(...xs); i++) for (let k = 0; z0 + k * step < Math.max(...zs); k++) {
      const at = (n) => hash(x0 + i, z0 + k, n), x = x0 + (i + 0.6 * at(1) + (k % 2) / 2) * step, z = z0 + (k + 0.6 * at(2)) * step, w = wide * (0.8 + 0.4 * at(3));
      if (!pointInRing(x, z, flat) || ctx.blockedAt(x, z)) continue;
      const road = ctx.nearestRoad(x, z, 8);
      if (road && road.dist < road.seg.width / 2 + w * 0.38 + OFF_PATH) continue;
      out.push({ x, z, rot: at(4) * Math.PI, len: 0, wide: w, h: h * (0.75 + 0.5 * at(5)), kind: 'bush', luck: at(6) * 100 < dark ? EVERGREEN : LEAFY[Math.floor(at(7) * LEAFY.length)] });
    }
  }
  return out;
}
