// How wide every street is and where its lanes run. Everything that asks (surface, markings, kerbs, decks, cars, trees,
// the map, sounds) asks here, so that it all agrees. No three.js or ctx: the build and the workers use this too.

import { gardenPath, seminaryPath } from './garden.js';
import { labyrinthPath } from './labyrinth.js';

/** Usual width per class, m. Highways and ramps have their own in the data (`w`, see pipeline/road_widths.py). */
export const ROAD_WIDTH = {
  motorway: 9, trunk: 8.5, primary: 11, secondary: 10, tertiary: 8, residential: 6.5,
  unclassified: 6, living_street: 5, service: 4, pedestrian: 5, footway: 2.4, path: 1.8,
  cycleway: 2.6, steps: 2, track: 3, bridleway: 2, unknown: 4,
};
/** Bridges known to be wider than their class, m (docs/reference/water-and-quays.md). */
const WIDE_BRIDGE = { 'Tyska Bron': 9 };
const HIGHWAY = new Set(['motorway', 'trunk']);

/** Width in m of street s, a segment of the roads layer. */
export const roadWidth = (s) => (s.w ? s.w / 10 : (s.br ? WIDE_BRIDGE[s.n] : gardenPath(s) ?? seminaryPath(s) ?? labyrinthPath(s)) ?? ROAD_WIDTH[s.c] ?? 4);
export const isRamp = (s) => s.sc === 'link';
/** A carriageway of a motorway or trunk road, all of it in one direction. */
export const isHighway = (s) => HIGHWAY.has(s.c) && !isRamp(s);

/** Lanes of a highway carriageway: how many, and how wide each is. The rest is asphalt outside the edge lines. */
export function highwayLanes(s) {
  const w = roadWidth(s), lanes = w >= 11.5 ? 3 : 2;
  return { lanes, lane: Math.min(3.5, (w - 1) / lanes) };
}

const DASH = { off: 0, w: 0.12, dash: 3, gap: 9 };
// Trafikverket 2012:179, tables 7.2-1 and 7.2-2: how wide the lines of a highway are. A ramp has the edge lines of its highway.
const EDGE = { motorway: 0.3, trunk: 0.2 }, LANE = 0.15;
export const MERGE_LINE = 0.3; // m wide, the dashes between a highway and a lane that joins or leaves it
/** Painted lines along a street: offset from the middle, width, dash and gap in metres. gap 0 is an unbroken edge line. */
export function linesOf(s) {
  const edges = (off, w) => [-off, off].map((o) => ({ off: o, w, dash: 4, gap: 0 }));
  if (s.c === 'cycleway') return [{ off: 0, w: 0.1, dash: 1, gap: 2 }];
  if (isRamp(s)) return HIGHWAY.has(s.c) ? edges(roadWidth(s) / 2 - 0.6, EDGE[s.c]) : [];
  if (HIGHWAY.has(s.c)) {
    const { lanes, lane } = highwayLanes(s);
    return [...Array.from({ length: lanes - 1 }, (_, i) => ({ ...DASH, w: LANE, off: (i + 1 - lanes / 2) * lane })), ...edges((lanes * lane) / 2, EDGE[s.c])];
  }
  return s.c === 'primary' || s.c === 'secondary' || s.c === 'tertiary' ? [DASH] : [];
}
