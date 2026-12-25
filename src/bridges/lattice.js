// The foot and cycle bridge over Mölndalsån beside Örgrytevägen, near Liseberg: white steel, a girder of slanting bars on
// either side that is the railing as well, with thin uprights on its inner side. Read off a photo and the city's aerial photo.
import { lineOf } from './stone.js';

const PLACE = { x: 1528, z: 1070.5, r: 5 }; // m
const BAY = 2.4;                    // m along the bridge from one foot of the slanting bars to the next
const TOP = 1.22, LOW = -0.42;      // m above the deck: the middle of the broad rail on top, and of the beam below
const RAIL = [0.09, 0.065], SLANT = 0.05; // m: half the width and height of those two; half a slanting bar
const INSIDE = 0.2, BARS = [0.1, 1.02];   // m: how far in the uprights stand, and from where to where

/** Is this deck that bridge? The map gives it no name. */
export function isLattice(d) {
  if (d.land || d.s.c !== 'cycleway' || !d.wet) return false;
  const m = d.pts[d.pts.length >> 1];
  return Math.hypot(m.x - PLACE.x, m.z - PLACE.z) < PLACE.r;
}

/** Draws both girders along the edges of the deck, [{ d, side, pts: [{ x, y, z }] }], and its underside. */
export function drawLattice(sides, structure, bars) {
  if (sides.length !== 2) return;
  const lines = sides.map((e) => lineOf(e.pts)), n = Math.round(lines[0].length / BAY);
  const [p, q] = lines.map((l) => l.at(0.5)), across = Math.hypot(p.x - q.x, p.z - q.z);
  lines.forEach((line, k) => {
    const other = lines[1 - k];
    /** A point at a share u of the length, y above the deck and o in from its edge. */
    const at = (u, y, o = 0) => {
      const p = line.at(u), q = other.at(u), l = Math.hypot(q.x - p.x, q.z - p.z);
      return [p.x + (q.x - p.x) * o / l, p.y + y, p.z + (q.z - p.z) * o / l];
    };
    const plate = (soup, u, v, o, y0, y1, colour) => soup.quad(...at(u, y0, o), ...at(v, y0, o), ...at(v, y1, o), ...at(u, y1, o), colour);
    /** A flat bar along the bridge, wider than high. */
    const along = (u, v, y, w, h, o = 0) => {
      const c = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([a, b]) => [at(u, y + b, o + a), at(v, y + b, o + a)]);
      c.forEach(([p, q], i) => { const [r, s] = c[(i + 1) % 4]; structure.quad(...p, ...q, ...s, ...r, 'white'); });
    };
    for (let i = 0; i < n; i++) {
      const u = i / n, v = (i + 1) / n, m = (u + v) / 2;
      along(u, v, TOP, ...RAIL); along(u, v, LOW, ...RAIL);
      structure.beam(at(u, LOW), at(m, TOP), SLANT, SLANT, 'white'); structure.beam(at(m, TOP), at(v, LOW), SLANT, SLANT, 'white');
      plate(bars, u, v, INSIDE, ...BARS, 'white');
      for (const y of BARS) along(u, v, y, 0.02, 0.02, INSIDE);
      plate(structure, u, v, 0.1, LOW + 0.1, 0, 'white'); // the beam under the deck's edge
      if (!k) structure.quad(...at(u, LOW + 0.1), ...at(v, LOW + 0.1), ...at(v, LOW + 0.1, across), ...at(u, LOW + 0.1, across), 'girder');
    }
    for (const u of [0, 1]) structure.beam(at(u, LOW), at(u, TOP + RAIL[1]), 0.07, 0.07, 'white');
  });
}
