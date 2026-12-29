// The fronts by Frölunda torg and in Tynnered, for the `art` of a look (wall-art.js): Stjärnhusen's faces of concrete panels, the culture house's glass between pillars, the brick of Tynnereds kyrka and its bell tower, and
// the boards of Altfiolgatan's coloured homes. Read off the photos in the city museum's book Moderna Göteborg, volume 3 (looked at only): part 5, p. 53 (stars, culture house) and p. 79 (Altfiolgatan), part 6, p. 8 (church).
// Guesses: the walls these photos do not show, and the ground floor of the stars. docs/reference/frolunda.md
import { windows } from './dragspelsgatan-art.js';

const WHITE = '#e6e4dc', JOINT = '#6f6b66', RED = '#a3322a';

/** Every way in on a wall: its middle in metres and the height of its threshold. */
const waysIn = ({ L, doors, lowDoors, mapped, sunk, ground }) => [
  ...[...doors, ...lowDoors].map((s) => [s * L, Math.max(-sunk(s), ground(s))]),
  ...mapped.map((o) => [((o.s0 + o.s1) / 2) * L, o.rise]),
];
/** The doors themselves, for a wall that is covered from end to end: a leaf in `hex` in a frame, with a pane. */
function drawDoors({ paint, flat, pane }, ways, hex, frame, wide = 1.1) {
  for (const [m, y] of ways) {
    paint(frame); flat(m - wide / 2 - 0.09, m + wide / 2 + 0.09, y, y + 2.24, 0.05);
    paint(hex); flat(m - wide / 2, m + wide / 2, y + 0.03, y + 2.15, 0.06);
    pane(m - wide / 2 + 0.2, m + wide / 2 - 0.2, y + 0.9, y + 1.95, 0.07);
  }
}
/** Is the stretch from `a` to `b` at the height `y` clear of the ways in and above the ground? */
const clearOf = (ways, { L, ground }) => (a, b, y) => Math.max(ground(a / L), ground(b / L)) < y - 0.15 && !ways.some(([m, low]) => a < m + 0.85 && b > m - 0.85 && y < low + 2.35);

export const FROLUNDA = {
  /** One wall of a star. Two of them make a side, from tip to tip with a slight bend: on the left one two windows and a glazed loggia, on the right one a narrow window, two more, and a closed end with the downpipe.
   * On every floor a dark joint, and a brownish field under each window. */
  starface(pens, { wall, field, rail }, w) {
    const { paint, plaster, flat, box } = pens, { L, eaves, foot, floors, turns } = w, TOP = 0.95, k = L / 9;
    const high = (eaves - TOP) / floors, left = turns[0] && !turns[1], win = windows(pens, w, WHITE), dark = windows(pens, w, '#4b4a48'), ways = waysIn(w), clear = clearOf(ways, w);
    const PLAIN = left ? [1.75, 5] : [2.4, 5], W = 1.45;
    plaster(wall); flat(0, L, foot, eaves, 0.02);
    paint(JOINT); for (let f = 1; f <= floors; f++) flat(0, L, f * high - 0.03, f * high + 0.03, 0.03);
    plaster(field); for (const m of PLAIN) flat(m * k - 0.95, m * k + 0.95, eaves - TOP + 0.05, eaves - 0.12, 0.028);
    for (let f = 0; f < floors; f++) {
      const y = f * high, sill = y + 0.98, head = y + high - 0.55;
      for (const m of PLAIN) {
        const a = m * k - W / 2, b = a + W;
        if (!clear(a, b, sill)) continue;
        if (clear(a, b, y + 0.03)) { plaster(field); flat(a - 0.2, b + 0.2, y + 0.05, sill, 0.028); }
        win(a, b, sill, head, 0.035);
      }
      if (left) {
        const a = 6.55 * k, b = 8.75 * k;
        if (!clear(a, b, y + 0.5)) continue;
        dark(a, b, sill - 0.05, y + high - 0.35, 0.035); plaster(rail); box(a - 0.05, b + 0.05, y + 0.02, sill, 0.16);
      } else if (clear(0.25 * k, 0.85 * k, sill)) win(0.25 * k, 0.25 * k + 0.55, sill, head, 0.035);
    }
    if (turns[1]) { paint('#d9d9d4'); box(L - 0.28, L - 0.16, Math.max(foot, w.ground(1)), eaves, 0.14); }
    drawDoors(pens, ways, '#5c5f5e', '#3c3f40');
  },
  /** The library's glass: a smooth base of concrete, above it red frames between pillars, a dark strip of louvres and a fascia of concrete under the roof; with `canopy` a light roof on a red bar before it, and a railing on the edge of the base,
   * but not on the stretch `open` [from, to] in metres, where the stairs end; `door` is a way in from there, in metres. */
  cultureglass(pens, { canopy, wall = '#b4b0a5', every = 6.9, open, door }, w) {
    const { paint, plaster, flat, box } = pens, { L, eaves, foot, ground } = w, n = Math.max(1, Math.round(L / every)), step = L / n, glass = windows(pens, w, RED), ways = waysIn(w), clear = clearOf(ways, w);
    const HEAD = eaves - 2.35, SILL = HEAD - 2.75;
    plaster(wall); flat(0, L, foot, eaves, 0.02);
    paint('#3a3a39'); flat(0, L, HEAD + 0.05, HEAD + 0.6, 0.03);
    paint('#6b6a66'); for (let y = 0.12; y < 0.55; y += 0.14) flat(0, L, HEAD + 0.05 + y, HEAD + 0.09 + y, 0.035);
    for (let i = 0; i < n; i++) {
      const a = i * step + 0.3, b = (i + 1) * step - 0.3, parts = Math.max(1, Math.round((b - a) / 2.1)), wide = (b - a) / parts;
      for (let p = 0; p < parts; p++) {
        const u = a + p * wide, v = u + wide, low = Math.max(SILL, ground(u / L) + 0.12, ground(v / L) + 0.12);
        if (low < HEAD - 1.2 && clear(u, v, low)) { glass(u, v, low, HEAD - 0.75, 0.035); glass(u, v, HEAD - 0.75, HEAD, 0.035); }
      }
      if (SILL > ground((i + 0.5) / n) + 2.6) for (let p = 0; p < parts; p++) glass(a + p * wide + 0.3, a + (p + 1) * wide - 0.3, SILL - 1.6, SILL - 0.7, 0.035); // the floor below, where the slope leaves it a wall of its own
    }
    plaster('#c2beb2'); for (let i = 0; i <= n; i++) box(Math.min(L - 0.5, Math.max(0, i * step - 0.25)), Math.max(0.5, Math.min(L, i * step + 0.25)), foot, eaves - 0.02, 0.22);
    if (canopy) {
      paint('#c9cbc8'); box(0.3, L - 0.3, HEAD + 0.02, HEAD + 0.08, 1.7); paint(RED); box(0.3, L - 0.3, HEAD - 0.02, HEAD + 0.14, 1.8, 1.7);
      paint('#8b8f90'); const [from, to] = open ?? [L, L], railed = [[0, from], [to, L]].filter(([a, b]) => b - a > 0.5);
      for (const [a, b] of railed) for (const y of [0.55, 1.02]) box(a, b, SILL + y, SILL + y + 0.04, 0.42, 0.38);
      for (let u = 0.1; u < L; u += 1.6) if (SILL - ground(u / L) > 0.6 && railed.some(([a, b]) => u >= a && u <= b)) box(u, u + 0.04, SILL, SILL + 1.04, 0.42, 0.38);
      plaster(wall); if (SILL > ground(0.5)) box(0, L, foot, SILL, 0.46);
    }
    if (door) ways.push([door, SILL]);
    drawDoors(pens, ways, RED, RED, 1.8);
  },
  /** Dark brick, closed but for a row of windows high up in the bays `at` of `every` metres (all if none is named). */
  culturebrick(pens, { brick: hex, at, every = 7 }, w) {
    const { brick, flat } = pens, { L, eaves, foot } = w, n = Math.max(1, Math.round(L / every)), step = L / n, ways = waysIn(w), clear = clearOf(ways, w), glass = windows(pens, w, RED);
    brick(hex); flat(0, L, foot, eaves, 0.02);
    for (let i = 0; i < n; i++) if (!at || at.includes(i)) { const a = i * step + 1.1, b = (i + 1) * step - 1.1; if (b - a > 1 && clear(a, b, eaves - 2.1)) glass(a, b, eaves - 2.1, eaves - 0.9, 0.035); }
    drawDoors(pens, ways, RED, '#3c3a38', 1.6);
  },
  /** The parish rooms: brick with small upright windows, first one by itself, then three together under a dark lintel; at the ground low openings to the basement. */
  parish(pens, { brick: hex }, w) {
    const { paint, brick, flat, box } = pens, { L, eaves, foot, ground } = w, DARK = '#3a3431', glass = windows(pens, w, DARK), ways = waysIn(w), clear = clearOf(ways, w), W = 0.85, UNIT = 9.6;
    brick(hex); flat(0, L, foot, eaves, 0.02);
    const n = Math.floor((L - 1) / UNIT), at = n ? Array.from({ length: n }, (_, i) => { const m = (i + 0.5) * (L / n); return [m - 3.2, m - 0.9, m + 0.35, m + 1.6]; }).flat() : L > 3.6 ? [L / 2] : [];
    const head = eaves - 1.35;
    for (const m of at) if (clear(m - W / 2, m + W / 2, head - 1.5)) { paint(DARK); flat(m - W / 2 - 0.07, m + W / 2 + 0.07, head, head + 0.16, 0.05); glass(m - W / 2, m + W / 2, head - 1.5, head, 0.035); box(m - W / 2, m + W / 2, head - 1.56, head - 1.5, 0.08); }
    if (L > 9) for (let u = 2.4; u < L - 1.4; u += 4.7) { const y = Math.max(ground((u - 0.65) / L), ground((u + 0.65) / L)) + 0.08; if (y < head - 2.6 && clear(u - 0.65, u + 0.65, y + 0.2)) glass(u - 0.65, u + 0.65, y, y + 0.55, 0.035); }
    drawDoors(pens, ways, '#4a3a33', DARK, 1.2);
  },
  /** A gable of the bell tower: two narrow slits through its upper part. */
  belfry({ paint, brick, flat }, { brick: hex }, { L, eaves, foot }) {
    brick(hex); flat(0, L, foot, eaves, 0.02);
    paint('#171514'); for (const s of [0.3, 0.72]) flat(s * L - 0.09, s * L + 0.09, eaves - 5.2, eaves - 0.9, 0.03);
  },
  /** A side of the bell tower: between the ends of its gables a dark gap from the ground to the roof, with upright beams in it. */
  beams({ paint, brick, flat, box }, { brick: hex }, { L, eaves, foot }) {
    const END = 1.15;
    paint('#1d1f20'); flat(END, L - END, foot, eaves, 0.02);
    brick(hex); box(0, END, foot, eaves, 0.3); box(L - END, L, foot, eaves, 0.3);
    paint('#343a3c'); for (let u = END + 0.25; u < L - END - 0.1; u += 0.42) box(u, u + 0.16, foot, eaves - 0.05, 0.16);
  },
  /** A front of level boards in the colour of the home, on the upper floor one long band of windows; below two windows, or with `entry` (a part of the length) a door there if it has none yet, as beside the carports. */
  levelboards(pens, { wall, entry }, w) {
    const { paint, flat } = pens, { L, eaves, foot, floors } = w, cell = eaves / floors, glass = windows(pens, w, WHITE), ways = waysIn(w), BOARD = 0.17;
    if (entry && !ways.length) { const y = Math.max(0, w.ground(entry)); if (y + 2.3 < cell + 0.6) ways.push([entry * L, y]); }
    const clear = clearOf(ways, w);
    paint(wall); flat(0, L, foot, eaves, 0.02);
    paint('#3b3a38'); for (let y = Math.ceil(foot / BOARD) * BOARD; y < eaves - 0.35; y += BOARD) flat(0, L, y, y + 0.01, 0.024);
    const n = Math.max(2, Math.round((L - 0.8) / 1.35)), wide = (L - 0.8) / n;
    for (let i = 0; i < n; i++) glass(0.4 + i * wide, 0.4 + (i + 1) * wide, cell + 0.72, eaves - 0.55, 0.035);
    for (const m of entry ? [0.7 * L] : [0.24 * L, 0.7 * L]) if (clear(m - 0.75, m + 0.75, 0.8)) glass(m - 0.75, m + 0.75, 0.8, 2.05, 0.035);
    drawDoors(pens, ways, '#5a4334', WHITE, 0.95);
  },
};
