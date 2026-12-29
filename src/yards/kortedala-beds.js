// The raised beds in the street for walking at Kortedala torg, and the tubs round it (T68): walls of rough granite and what grows in them, after a photo; the tubs' places off the
// city's aerial photo of 2025 (CC0). far/kortedala-beds.js gives the boxes to far-yards.js, src/features/kortedala-beds.js the plants to yards.js. docs/reference/kortedala.md
import { HALVES } from './kortedala-torg.js';

const WALL = 0.58, SOIL = 0.5, TUB = 0.55, THICK = 0.3; // m above the paving, the walls measured against the bicycle that leans on one in the photo; with SOIL not above 0.5 only they stop a rider
const GRANITE = '#8f8c86', EARTH = '#4b4337';
/** x, z of the tubs. */
const TUBS = [[3878.3, -5019.7], [3877.5, -5016.6], [3877.1, -5013.7], [3896.9, -5010.6], [3895.2, -5009.6], [3896.9, -5008.4], [3871.1, -5001.6], [3870.2, -4999.3], [3873.8, -5001], [3875.5, -4999.5], [3873.6, -4998.2], [3874.6, -4996.1], [3903.2, -4988], [3901.4, -4983.8], [3900.7, -4974.6]];

const mix = ([x0, z0], [x1, z1], s = 0.5) => [x0 + (x1 - x0) * s, z0 + (z1 - z0) * s], away = ([x0, z0], [x1, z1]) => Math.hypot(x1 - x0, z1 - z0);
/** From one point to another: [x, z, length, turn in degrees]. */
const along = (a, b) => [...mix(a, b), away(a, b), (Math.atan2(a[1] - b[1], b[0] - a[0]) * 180) / Math.PI];

/** Boxes, as BLOCKS in far.js. */
export const BOXES = TUBS.map(([x, z], i) => [x, z, 1.05, 1.05, TUB, (i * 37) % 90, GRANITE]);
/** Rows of shrubs, as ctx.gardenHedges takes them, with `lift` m from the paving to the soil. */
export const PLANTS = TUBS.map(([x, z], i) => ({ x, z, rot: 0, len: 0.9, wide: 0.9, kind: 'shrubs', h: 0.5 + 0.3 * ((i * 0.618) % 1), luck: (i * 0.382) % 1, lift: TUB }));
for (const ring of HALVES) {
  const last = ring.length - 1, n = last >> 1, across = (i) => [ring[i], ring[last - i]];
  ring.forEach((p, i) => { const [x, z, long, turn] = along(p, ring[(i + 1) % ring.length]); BOXES.push([x, z, long + THICK / 2, THICK, WALL, turn, GRANITE]); });
  for (let i = 0; i < n; i++) { const [x, z, long, turn] = along(mix(...across(i)), mix(...across(i + 1))); BOXES.push([x, z, long + 0.02, Math.min(away(...across(i)), away(...across(i + 1))), SOIL, turn, EARTH]); }
  for (let i = 0; i + 3 <= n; i += 3) for (const s of [0.2, 0.5, 0.8]) {
    const a = mix(...across(i), s), b = mix(...across(i + 3), s), [x, z, len] = along(a, b), k = PLANTS.length;
    PLANTS.push({ x, z, rot: Math.atan2(b[0] - a[0], b[1] - a[1]), len, wide: 0.3 * Math.min(away(...across(i)), away(...across(i + 3))), kind: 'shrubs', h: 0.35 + 0.45 * ((k * 0.618) % 1), luck: (k * 0.382) % 1, lift: SOIL });
  }
}
