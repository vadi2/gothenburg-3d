// The school of business at Vasagatan: the house of 2026 at the corner of Haga Kyrkogata (Johannes Norlander), with the way down to the station,
// and the tower of 1952 beside it (Carl Nyrén), pale marble with panels of green glass under the windows. Rows, columns and heights are read off
// the architect's two pictures of them, measured against the passers-by; sources and guesses are in docs/reference/handelshogskolan.md.
// Its own frame: x east, z south, less the origin of each part.
import { paint } from '../../core/landmark-kit.js';
import { edges } from './facade.js';
import { FELT, flatRoof, onWall, rod } from './on-wall.js';

const flat = (hex) => paint(hex, 0), DOWN = [0, -1, 0];
const CONCRETE = flat('#a6a8a8'), JOINT = flat('#878988'), BRONZE = flat('#6b5238'), COPING = flat('#b1b3b2');
const MARBLE = flat('#d3cfc9'), SLABS = flat('#bfbbb5'), GREEN = flat('#4f8570'), ORANGE = flat('#a5623f'), WHITE = flat('#dfe1df'), DARK = flat('#3c4042');

const from = (o) => (x, z) => [x - o[0], z - o[1]];
/** The point `t` metres from a towards b. */
const along = (a, b, t) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l]; };

const NEW = [-283.5, 1075.5], BASE = 14, DECK = 12.95, TOP = 33.6, BACK = 5, WIDE = 25.2; // top of the three lower floors, the terrace on them, the roof; how far the upper floors stand back from Vasagatan
const LOW_ROWS = [[0.05, 2.8], [4.8, 7.4], [9.4, 12]], HIGH_ROWS = [0, 1, 2, 3, 4].map((k) => [13.8 + 4 * k, 16.1 + 4 * k]);

/** How deep a house's walls go: under the lowest ground along them, not only at its corners. */
const footOf = (ring, ground) => Math.min(...edges(ring).flatMap(({ a, b, len }) => Array.from({ length: Math.ceil(len) + 1 }, (_, i) => ground(...along(a, b, Math.min(i, len)))))) - 0.6;

function newHouse(p, f, drop, ground) {
  const q = from(NEW), NW = q(-283.5, 1075.5), NE = q(-245.7, 1077.5), SE = q(-249.8, 1123.8), SW = q(-287.6, 1121.8), low = footOf([NW, NE, SE, SW], ground);
  /** A window, or a row of doors. The street climbs along the house: the lowest windows start above it, and where less than half a metre is left there is none. */
  const pane = (w, doors = []) => (t0, t1, y0, y1, c, r) => {
    const street = y1 < 3, door = street && doors.includes(c);
    const sill = street ? Math.max(y0, ...[t0, (t0 + t1) / 2, t1].map((t) => { const [x, , z] = w.P(t, 0, 0.3); return ground(x, z) + (door ? 0.02 : 0.25); })) : y0, blank = sill > y1 - 0.5;
    w.quad(CONCRETE, t0, t1, y0, blank ? y1 : sill);
    if (!blank) w.pane(t0, t1, sill, y1, { depth: 0.42, n: door ? 4 : 1, rails: door ? [2.2] : [], frame: BRONZE, reveal: CONCRETE, shop: street, blinds: 0.06, lit: 0.3 });
  };
  /** Concrete slabs with their joints, and holes for the windows. */
  const slabs = (w, y0, y1, cols, rows, hole = pane(w)) => {
    w.grid(CONCRETE, y0, y1, cols, rows, hole);
    for (const [a, b] of rows) for (const y of [a, b]) for (let i = 0; i <= cols.length; i++) w.quad(JOINT, i ? cols[i - 1][1] : 0, cols[i]?.[0] ?? w.len, y - 0.015, y + 0.015, 0.004);
    // Upright joints: between two rows of windows, over the middle of each
    for (let r = 0; r <= rows.length; r++) for (const [a, b] of cols) w.quad(JOINT, (a + b) / 2 - 0.012, (a + b) / 2 + 0.012, r ? rows[r - 1][1] : Math.max(0, y0), rows[r]?.[0] ?? y1, 0.004);
  };
  const [north, east, south, west] = edges([NW, NE, SE, SW]).map((e, i) => onWall(f, e, 0, 300 + i));
  const L = north.len, bays = [[29.7, 35.7], [20.5, 26.4], [11.4, 17.3], [2.3, 8.1]].map(([a, b]) => [L - b, L - a]); // from the west; the picture is measured from the east corner
  slabs(north, low, BASE, bays, LOW_ROWS, pane(north, [0, 3]));
  north.box(CONCRETE, 0.5, bays[1][1] + 0.3, 3, 3.85, 0, 1.6); north.ledge(DARK, 0.6, bays[1][1] + 0.2, 2.99, 0.1, 1.5, DOWN);
  // Along Haga Kyrkogata and to the south the upper floors stand on the wall below; one bay less where they are set back.
  const S = 7.6, side = (n, len) => Array.from({ length: n }, (_, i) => [len - 0.7 - S * (n - i) + 1.3, len - 0.7 - S * (n - i) + 6.3]);
  slabs(east, low, BASE, side(6, east.len), LOW_ROWS);
  slabs(south, low, BASE, south.cols(4, 5), LOW_ROWS);
  slabs(west, low, BASE, west.cols(6, 5).slice(0, 2), LOW_ROWS); // the low wing and the marble tower stand against the rest
  const tNE = along(NE, SE, BACK), tSW = along(SE, SW, WIDE), tNW = [tSW[0] + tNE[0] - SE[0], tSW[1] + tNE[1] - SE[1]], upper = [tNW, tNE, SE, tSW];
  edges(upper).forEach((e, i) => {
    const w = onWall(f, e, 0, 310 + i), flush = i === 1 || i === 2, cols = i % 2 ? (i === 1 ? side(5, e.len) : w.cols(5, 5)) : w.cols(3, 5.2);
    slabs(w, flush ? BASE : DECK, TOP, cols, HIGH_ROWS);
  });
  const fans = p.grow(upper, -7); // the room for them
  flatRoof(p, f, upper, TOP, { up: 0.6, coping: COPING, inside: CONCRETE, busy: 0.6, taken: fans.flat() });
  flatRoof(p, f, [NW, NE, SE, SW], BASE, { up: BASE - DECK, coping: COPING, inside: CONCRETE, busy: 0 });
  p.prism(fans, TOP - 0.6, TOP + 1.9, COPING, FELT);
  // The rail round the terrace: a bar with half circles hanging from it
  const rail = (w, t0, t1) => {
    const n = Math.round((t1 - t0) / 1.45), s = (t1 - t0) / n, H = BASE + 1.05, r = s / 2, at = (t, y) => w.P(t, y, -0.06), F = f.fine ?? f;
    rod(F, at(t0, H), at(t1, H), 0.025, BRONZE);
    for (let i = 0; i < n; i++) {
      const m = t0 + s * (i + 0.5), P = [at(m - r, H), at(m - r, BASE + 0.62), at(m - r * 0.71, BASE + 0.2), at(m, BASE + 0.02), at(m + r * 0.71, BASE + 0.2), at(m + r, BASE + 0.62), at(m + r, H)];
      for (let k = 0; k < 6; k++) rod(F, P[k], P[k + 1], 0.018, BRONZE);
    }
  };
  rail(north, 0.2, L - 0.2); rail(east, 0.2, BACK);
}

const OLD = [-310, 1086.8], HIGH = 28.4;

function marbleTower(p, f, drop) {
  const q = from(OLD), ring = [q(-310, 1086.8), q(-284.7, 1088.4), q(-285.7, 1100.1), q(-310.7, 1098.5)], low = -drop, UP8 = 3.4;
  const rows = Array.from({ length: 8 }, (_, k) => [1 + UP8 * k, 3.55 + UP8 * k]); // the panel and the window over it
  edges(ring).forEach((e, i) => {
    const w = onWall(f, e, 0, 330 + i), end = i % 2 === 1;
    const cols = end ? [[e.len * 0.34 - 0.65, e.len * 0.34 + 0.65]] : w.cols(13, 1.3, 0.7, e.len - 0.7);
    const over = i === 2 ? rows.slice(3) : rows; // the lower wing stands against the south wall
    w.grid(MARBLE, low, HIGH, cols, over, (t0, t1, y0, y1, c, r) => {
      if (i === 0 && !r && c === 1) { w.quad(MARBLE, t0, t1, y0, y1); return; } // the way in, below
      w.box(ORANGE, t0, t1, y0, y1, -0.1, -0.02, false);
      w.quad(end ? WHITE : GREEN, t0 + 0.05, t1 - 0.05, y0 + 0.05, y0 + 0.72, 0);
      w.pane(t0 + 0.05, t1 - 0.05, y0 + 0.77, y1 - 0.05, { depth: 0.01, frame: WHITE, rails: [y0 + 1.45], blinds: 0.35 });
    });
    for (let k = 1; k < 8; k++) if (over.length === 8 || k > 3) w.quad(SLABS, 0, e.len, UP8 * k + 0.55, UP8 * k + 0.57, 0.004);
    w.box(DARK, 0, e.len, HIGH, HIGH + 0.18, -0.3, 0.12);
  });
  const door = onWall(f, edges(ring)[0], 0, 340), t = 0.7 + ((25.55 - 1.4) / 13) * 1.5;
  door.quad(ORANGE, t - 0.85, t + 0.85, low, 2.6, 0.02); door.pane(t - 0.75, t + 0.75, 0.05, 2.5, { depth: -0.03, n: 2, frame: ORANGE, shop: true });
  flatRoof(p, f, ring, HIGH, { up: 0.3, coping: DARK, busy: 0.5 });
  { const room = [q(-309, 1093), q(-299.5, 1093.6), q(-299.7, 1097.6), q(-309.2, 1097)]; p.prism(room, HIGH - 0.4, HIGH + 2.6, DARK, FELT); }
}

export default [
  { name: 'School of business, the new house', at: [-265, 1100], origin: NEW, heading: 0, door: [4, 0], gates: false, fine: true, build: newHouse },
  { name: 'School of business, the marble tower', at: [-298, 1093], origin: OLD, heading: 0, door: [3, 0], gates: false, fine: true, build: marbleTower },
];
