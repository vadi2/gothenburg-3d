// How wide every street is and where its lanes run. Everything that asks (surface, markings, kerbs, decks, cars, trees,
// the map, sounds) asks here, so that it all agrees. No three.js or ctx: the build and the workers use this too.

import { gardenPath, seminaryPath } from './garden.js';

/** Usual width per class, m. Highways and ramps have their own in the data (`w`, see pipeline/road_widths.py). */
export const ROAD_WIDTH = {
  motorway: 9, trunk: 8.5, primary: 11, secondary: 10, tertiary: 8, residential: 6.5,
  unclassified: 6, living_street: 5, service: 4, pedestrian: 5, footway: 2.4, path: 1.8,
  cycleway: 2.6, steps: 2, track: 3, bridleway: 2, unknown: 4,
};
/** Bridges known to be wider than their class, m (docs/reference/water-and-quays.md). */
const WIDE_BRIDGE = { 'Tyska Bron': 9 };
const HIGHWAY = new Set(['motorway', 'trunk']), MAIN = new Set(['primary', 'secondary', 'tertiary']);

/** Width in m of street s, a segment of the roads layer. */
export const roadWidth = (s) => ((s.br ? null : gardenPath(s) ?? seminaryPath(s)) ?? (s.w ? s.w / 10 : (s.br && WIDE_BRIDGE[s.n]) || (ROAD_WIDTH[s.c] ?? 4)));
/** Is there room to walk on this cycle path? See pipeline/cycle_paths.py: most of them are for both. */
export const alsoWalked = (s) => s.c === 'cycleway' && !!s.f;
/**
 * A cycle path that a white line divides: { walk, ride }, each as { off, w }: its middle, in metres to the right of the drawn line, and its width.
 * Null for those that everybody shares and those for bikes only. The city builds 2 m to walk on and at least 2.4 m to ride.
 */
export function dividedPath(s) {
  if (s.c !== 'cycleway' || !(s.f > 1)) return null;
  const w = roadWidth(s), walk = Math.min(2, w * 0.43), side = s.f === 2 ? -1 : 1;
  return { walk: { off: (side * (w - walk)) / 2, w: walk }, ride: { off: (-side * walk) / 2, w: w - walk } };
}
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
/** After the city's technical handbook: dashes of 1 m every 4 m between the two directions, and an unbroken line towards those who walk. */
function cycleLines(s) {
  const middle = { w: 0.1, dash: 1, gap: 3 }, parts = dividedPath(s);
  if (parts) return [{ ...middle, off: parts.ride.off }, { off: parts.walk.off - Math.sign(parts.walk.off) * parts.walk.w / 2, w: 0.1, dash: 4, gap: 0 }];
  return s.f || s.ow || roadWidth(s) < 2 ? [] : [{ ...middle, off: 0 }];
}
/** How many lanes a street has, of both directions together: as mapped (`ln`), else as many as fit. */
export function laneCount(s) {
  const w = roadWidth(s), most = Math.max(1, Math.floor(w / 2.7));
  return Math.min(most, s.ln ?? (s.ow && (w < 6 || !MAIN.has(s.c)) ? 1 : 2)); // a wide back street has parked cars, not two lanes
}
/** The dashes between the lanes of a main street: none where it has a single lane. */
function laneLines(s) {
  const w = roadWidth(s), lanes = laneCount(s);
  return Array.from({ length: lanes - 1 }, (_, i) => ({ ...DASH, off: ((i + 1) / lanes - 0.5) * w }));
}
/** Painted lines along a street: offset from the middle, width, dash and gap in metres. gap 0 is an unbroken edge line. */
export function linesOf(s) {
  const edges = (off, w) => [-off, off].map((o) => ({ off: o, w, dash: 4, gap: 0 }));
  if (s.c === 'cycleway') return cycleLines(s);
  if (isRamp(s)) return HIGHWAY.has(s.c) ? edges(roadWidth(s) / 2 - 0.6, EDGE[s.c]) : [];
  if (HIGHWAY.has(s.c)) {
    const { lanes, lane } = highwayLanes(s);
    return [...Array.from({ length: lanes - 1 }, (_, i) => ({ ...DASH, w: LANE, off: (i + 1 - lanes / 2) * lane })), ...edges((lanes * lane) / 2, EDGE[s.c])];
  }
  return MAIN.has(s.c) ? laneLines(s) : [];
}
