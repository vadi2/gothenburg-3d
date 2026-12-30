// How wide every street is and where its lanes run. Everything that asks (surface, markings, kerbs, decks, cars, trees,
// the map, sounds) asks here, so that it all agrees. No three.js or ctx: the build and the workers use this too.

import { gardenPath, seminaryPath } from './garden.js';
import { labyrinthPath } from './labyrinth.js';
import { passagePath } from '../landmarks/flood-wall.js';

/** Usual width per class, m. Most streets, highways and ramps have their own in the data (`w`, see pipeline/street_widths.py and road_widths.py). */
export const ROAD_WIDTH = {
  motorway: 9, trunk: 8.5, primary: 11, secondary: 10, tertiary: 8, residential: 6.5,
  unclassified: 6, living_street: 5, service: 4, pedestrian: 5, footway: 2.4, path: 1.8,
  cycleway: 2.6, steps: 2, track: 3, bridleway: 2, unknown: 4,
};
/** Bridges known to be wider than their class, m (docs/reference/water-and-quays.md). */
const WIDE_BRIDGE = { 'Tyska Bron': 9 };
/** Streets that street-details.js gives kerbs and pavements; a lay-by (pipeline/lay_bys.py) has those of the street it belongs to. */
export const KERBED = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'layby']);
/** Built like a trunk road, with edge lines, shoulders and a barrier in the middle, though the map calls it a main street (aerial photo of 2025). */
const LIKE_HIGHWAY = new Set(['Dag Hammarskjöldsleden']);
const HIGHWAY = new Set(['motorway', 'trunk']), MAIN = new Set(['primary', 'secondary', 'tertiary']);

/** Width in m of street s, a segment of the roads layer. */
export const roadWidth = (s) => ((s.br ? null : gardenPath(s) ?? seminaryPath(s) ?? labyrinthPath(s) ?? passagePath(s)) ?? (s.w ? s.w / 10 : (s.br && WIDE_BRIDGE[s.n]) || (ROAD_WIDTH[s.c] ?? 4)));
/** Is there room to walk on this cycle path? See pipeline/cycle_paths.py: most of them are for both. */
export const alsoWalked = (s) => s.c === 'cycleway' && !!s.f;
/**
 * A cycle path that a white line divides: { walk, ride }, each as { off, w }: its middle, in metres to the right of the drawn line, and its width.
 * Null for those that everybody shares and those for bikes only. The city builds 2 m to walk on and at least 2.4 m to ride; `wk`: where it measured another width to walk on (pipeline/ride_side.py).
 */
export function dividedPath(s) {
  if (s.c !== 'cycleway' || !(s.f > 1)) return null;
  const w = roadWidth(s), walk = s.wk ? s.wk / 10 : Math.min(2, w * 0.43), side = s.f === 2 ? -1 : 1;
  return { walk: { off: (side * (w - walk)) / 2, w: walk }, ride: { off: (-side * walk) / 2, w: w - walk } };
}
export const isRamp = (s) => s.sc === 'link';
const likeHighway = (s) => HIGHWAY.has(s.c) || (s.c === 'primary' && !!s.ow && LIKE_HIGHWAY.has(s.n));
/** A carriageway of a motorway or trunk road, or of a road built like one, all of it in one direction. */
export const isHighway = (s) => likeHighway(s) && !isRamp(s);

const INNER = 0.5; // m of asphalt outside the left edge line, where there is more to share
/** Lanes of a highway carriageway: how many, how wide each is, and how far their middle lies right of the drawn line. The rest is asphalt outside the edge lines: on the right a shoulder. A main street built like one has as many as are mapped: by the photo two with a wide shoulder where it is 11 m wide. */
export function highwayLanes(s) {
  const w = roadWidth(s), lanes = s.c === 'primary' ? laneCount(s) : w >= 11 ? 3 : 2, lane = Math.min(3.5, (w - 1) / lanes);
  return { lanes, lane, off: Math.min(0, INNER - (w - lanes * lane) / 2) };
}

const DIRTY = 1.2, BESIDE_LINE = 0.15; // m
/** Where nobody drives and grit gathers along the guard rails of a highway with these painted lines, `half` m from the drawn line to the asphalt's edge: [from, to] left and right, in metres to the right of that line. */
export function dirtyEdges(lines, half) {
  return lines.filter((l) => !l.gap).map(({ off, to = off }) => { // where the road tapers the edge line slides from off to `to`
    const side = Math.sign(off);
    return [side * Math.max(half - DIRTY, side * off + BESIDE_LINE, side * to + BESIDE_LINE), side * half];
  }).filter(([a, b]) => Math.abs(b) - Math.abs(a) > 0.1);
}

export const DASH = { off: 0, w: 0.12, dash: 3, gap: 9 };
// Trafikverket 2012:179, tables 7.2-1 and 7.2-2: how wide the lines of a highway are. A ramp has the edge lines of its highway.
const EDGE = { motorway: 0.3, trunk: 0.2, primary: 0.2 }, LANE = 0.15;
export const MERGE_LINE = 0.3; // m wide, the dashes between a highway and a lane that joins or leaves it
/** After the city's technical handbook: dashes of 1 m every 4 m between the two directions, and an unbroken line towards those who walk. */
function cycleLines(s) {
  const middle = { w: 0.1, dash: 1, gap: 3 }, parts = dividedPath(s);
  if (parts) return [...(s.ow ? [] : [{ ...middle, off: parts.ride.off }]), { off: parts.walk.off - Math.sign(parts.walk.off) * parts.walk.w / 2, w: 0.1, dash: 4, gap: 0 }];
  return s.f || s.ow || roadWidth(s) < 2 ? [] : [{ ...middle, off: 0 }];
}
/** How many lanes a street has, of both directions together: as mapped (`ln`), else two, or one in a one-way street that is narrow or no main street. Never more than fit. */
export function laneCount(s) {
  const w = roadWidth(s), most = Math.max(1, Math.floor(w / 2.7));
  return Math.min(most, s.ln ?? (s.ow && (w < 6 || !MAIN.has(s.c)) ? 1 : 2)); // a wide back street has parked cars, not two lanes
}
/** On a street for both directions: how far to the right of the middle everybody drives, m. In the outer lane if it has several, and hardly over a kerb nearby. */
export function driveAt(s) {
  const w = roadWidth(s), lanes = laneCount(s);
  return lanes > 2 ? (w - w / lanes) / 2 : Math.max(w / 4, s.w ? Math.min(1.4, w / 2 - 0.75) : 1.4);
}
/** Where wheels wear the asphalt of a street that is no highway: { at: the middle of every lane, m to the right of the drawn line, w: how wide a lane is }. */
export function wornLanes(s) {
  const w = roadWidth(s), lanes = laneCount(s), each = w / lanes;
  if (!s.ow && lanes < 3) return { at: [-driveAt(s), driveAt(s)], w: w / 2 };
  return { at: Array.from({ length: lanes }, (_, i) => (i + 0.5) * each - w / 2), w: each };
}
/** The dashes between the lanes of a street, which keep `beside` m from either edge: none where it has a single lane. */
function laneLines(s, beside = 0) {
  const w = roadWidth(s) - 2 * beside, lanes = laneCount(s);
  return Array.from({ length: lanes - 1 }, (_, i) => ({ ...DASH, off: ((i + 1) / lanes - 0.5) * w }));
}
/** Painted lines along a street: offset to the right of the drawn line, width, dash and gap, in metres. gap 0 is an unbroken edge line. */
export function linesOf(s) {
  const edges = (off, w, mid = 0) => [mid - off, mid + off].map((o) => ({ off: o, w, dash: 4, gap: 0 }));
  if (s.c === 'cycleway') return cycleLines(s);
  if (s.c === 'service') return s.no === 2 && !s.ow && s.w >= 55 ? [{ ...DASH, off: 0 }] : []; // a busway for both directions, see pipeline/busways.py
  if (isRamp(s) && likeHighway(s)) return [...laneLines(s, 0.6).map((l) => ({ ...l, w: LANE })), ...edges(roadWidth(s) / 2 - 0.6, EDGE[s.c])];
  if (isHighway(s)) {
    const { lanes, lane, off } = highwayLanes(s);
    return [...Array.from({ length: lanes - 1 }, (_, i) => ({ ...DASH, w: LANE, off: off + (i + 1 - lanes / 2) * lane })), ...edges((lanes * lane) / 2, EDGE[s.c], off)];
  }
  return MAIN.has(s.c) || (s.c === 'unclassified' && s.ow && s.ln > 1) ? laneLines(s) : [];
}

/** The sides of a street without a pavement, m metres along it: 1 left, 2 right, 3 both, 7 both and no kerb either. np: of roads.json, from pipeline/no_pavements.py. */
export function noPavement(np, m) {
  let sides = 0;
  for (let i = 0; np && i < np.length && np[i] <= m * 10; i += 2) sides = np[i + 1];
  return sides;
}
