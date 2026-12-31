// Is a place among the post-war blocks of the suburbs? Their lamps, bins and benches are not those of the old town.
import { Grid } from '../core/spatial.js';
import { classify, TECHNICAL } from '../buildings/classify.js';
import { LAMELLA, MODERN, PLAIN } from '../buildings/styles.js';
import { orient, signedArea } from '../buildings/shapes.js';

export const OTHERS = [[-500, 1400, 1000, 2700], [-4000, 2700, -1200, 4200]]; // Chalmers and Guldheden, Högsbo: their own rules for plots and yards, but not for villas in garden-paving.json's districts (place.js). [x0, z0, x1, z1]
const NO_ESTATE = [[-3530, 1870, -3320, 2045], [-3695, 1998, -3645, 2056], [3690, 300, 3760, 460]]; // Klippan's flats of the 1990s and 2000s and its manor house, the flats on its street, and the camping ground in Kärralund, drawn in the same style. As OTHERS
const TOWN = 1500;   // m from Gustaf Adolfs torg: closer in, the old town's things stand everywhere
const REACH = 45;    // m from a house to what belongs to it
const HOMES = new Set([undefined, null, 'apartments', 'residential', 'dormitory']);

/** Generator: pauses often. Returns (x, z) => true where the nearest house is a post-war block of flats. */
export function* estates(ctx) {
  const corners = new Grid(REACH);
  let n = 0;
  for (const b of ctx.buildings?.data ?? []) {
    if (!(++n % 400)) yield;
    if (b.open || b.mh || Math.hypot(b.r[0][0], b.r[0][1]) < (TOWN - REACH) * 10) continue;
    const rings = b.r.map((r, i) => orient(r, i === 0)), area = rings.reduce((a, r) => a + signedArea(r), 0);
    const style = classify(b, b.h / 10, area, Math.hypot(rings[0][0], rings[0][1]));
    if (style === PLAIN || TECHNICAL.has(b.c)) continue; // a garage, a shed or a workshop says nothing about its street
    const flats = HOMES.has(b.c) && (style === LAMELLA || style === MODERN) && !NO_ESTATE.some(([x0, z0, x1, z1]) => b.r[0][0] > x0 * 10 && b.r[0][0] < x1 * 10 && -b.r[0][1] > z0 * 10 && -b.r[0][1] < z1 * 10), r = rings[0];
    for (let i = 0, k = r.length - 2; i < r.length; k = i, i += 2) { // the walls, a point every 15 m at most
      const dx = r[i] - r[k], dy = r[i + 1] - r[k + 1], parts = Math.ceil(Math.hypot(dx, dy) / 15);
      for (let p = 0; p < parts; p++) {
        const x = r[k] + (dx * p) / parts, z = -r[k + 1] - (dy * p) / parts;
        corners.insert({ x, z, flats }, x, z, x, z);
      }
    }
  }
  return (x, z) => {
    if (Math.hypot(x, z) < TOWN) return false;
    let best = null, dist = REACH;
    for (const c of corners.near(x, z, REACH)) { const d = Math.hypot(c.x - x, c.z - z); if (d < dist) { dist = d; best = c; } }
    return !!best?.flats;
  };
}
