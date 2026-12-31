// The sheet fronts of Dragspelsgatan's towers and the brick ones of Pianogatan's long house, "Käppen", for the `art` of a look (wall-art.js). What the windows and balconies look like: two photos in the city museum's book Moderna Göteborg, volume 3,
// part 5, p. 79. Where the balconies hang, and which walls have none: the city's aerial photos of 2017 to 2025, where the walls lean into the picture. Guesses: the windows on the garden side of "Käppen". docs/reference/jarnbrott.md
import { INDUSTRY, MODERN, F_RAISED, DOOR_SHIFT, HOME } from '../styles.js';
import { lowDoorTop } from './ground-doors.js';
import { hash01 } from '../../core/geo.js';

const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT);
const STOREY = 2.75, PARAPET = 0.45; // m, of the towers: about a floor, and the sheet over the uppermost one
/** On a tower's long walls, metres from the tip in the south to the middle of each window and each stack of balconies; on the one in the north, from its left-hand end. */
const FLANK = [3.95, 6.45, 9.2, 11.72, 15.68, 17.7, 19.42, 23.38, 25.2], DECKS = [1.95, 13.7, 21.4], NORTH = [1.2, 3.3, 4.5, 7.8, 8.8, 10.9];
const UNDER = 0.2; // m: so far below the eaves the sheet ends where the roof slopes down to the wall, or it would come up through it; the wall behind has its colour
const BEND = 0.155; // half the angle between the two walls of the tip, which together are one bow
/** One stairwell of "Käppen", two flats on each floor: metres from its left-hand end to the middle of its window doors, small windows and large ones. */
const UNIT = 14.1, TALL = [1.4, 12.5], SMALL = [3.2, 10.6], LARGE = [5.5, 8.4];

/** A pen for the window of a home, with a lamp of its own, in a frame of this colour. */
export const windows = ({ t, at, nx, ny, paint, flat }, { ax, ay, ux, uy, cap }, frame) => (a, b, y0, y1, out = 0.03, edge = 0.07) => {
  const H = y1 - y0, W = Math.max(1, Math.round((b - a) / 0.8)) * 1.35, l = Math.max(2.7, W), o = out + 0.01;
  paint(frame); flat(a, b, y0, y1, out);
  t.setColor(cap.set('#3a4144')); t.setFac(MODERN, luck(ax + ux * a, ay + uy * a, y0), 2, LAMPLIT); t.setNormal(nx, 0, -ny);
  at(a + edge, y0 + edge, o, 0, H, l, 2 * H); at(b - edge, y0 + edge, o, W, H, l, 2 * H); at(b - edge, y1 - edge, o, W, 2 * H, l, 2 * H); at(a + edge, y1 - edge, o, 0, 2 * H, l, 2 * H); t.quad();
};
const luck = (x, y, h) => Math.floor(hash01(x * 1.7 + y * 3.1 + h * 2.9) * 254);

/** How high the floors of a tower lie, from the top of its foot to the eaves. */
const storeys = (eaves, foot) => { const high = eaves - PARAPET - foot, n = Math.round(high / STOREY); return Array.from({ length: n }, (_, k) => foot + (k * high) / n); };
/** The floor of a balcony from `a` to `b`, in the shade of its front. */
const level = ({ t, at }, a, b, y, deep) => { t.setNormal(0, 1, 0); at(a, y, deep); at(b, y, deep); at(b, y, 0.04); at(a, y, 0.04); t.quad(); };
const corrugated = (t, { cap, seed, floors }, hex) => { t.setColor(cap.set(hex)); t.setFac(INDUSTRY | (15 << 4), seed, floors, F_RAISED); };

/** Three balconies on every floor of a long wall: a door and a window in the shade, before them a closed front in `rail`. */
function decks(pen, { L, ground }, window, rows, place, rail) {
  const { paint, flat, box } = pen;
  for (const y of rows) for (const u of DECKS) {
    const m = place(u), a = m - 1.2, b = m + 1.2;
    if (y - ground(m / L) < 2) continue; // uphill
    paint('#54585a'); flat(a, b, y, y + 2.45, 0.03);
    window(a + 0.15, a + 1, y + 0.1, y + 2.15, 0.04); window(a + 1.1, b - 0.15, y + 0.9, y + 2.15, 0.04);
    paint(rail); box(a, b, y - 0.14, y + 0.95, 1.05);
    paint('#6d7070'); level(pen, a, b, y + 0.96, 0.98);
  }
}

/** Half of the bow in the south, bent out before its flat wall: on every floor glass from end to end. */
function bow({ t, at, ux, uy, nx, ny, paint }, w, { hex, from, rows, joint }) {
  const { L, eaves, cap, ax, ay } = w, N = Math.max(1, Math.round(L / 1.3)), OUT = (L / 2) * Math.tan(BEND / 2);
  const band = (y0, y1, out, how) => {
    for (let i = 0; i < N; i++) {
      const gap = how === 'glass' ? 0.05 / L : 0, p = i / N + gap, q = (i + 1) / N - gap, H = y1 - y0;
      const spot = (s, y, v) => {
        const a = (2 * s - 1) * BEND, c = Math.cos(a), d = Math.sin(a), u = s * L, o = out + OUT * 4 * s * (1 - s);
        t.setNormal(nx * c + ux * d, 0, -(ny * c + uy * d));
        if (how === 'glass') at(u, y, o, (s === p ? i : i + 1) * 1.35, H * (1 + v), Math.max(2.7, N * 1.35), 2 * H); else if (how) at(u, y, o, u, y, L, eaves + 9); else at(u, y, o);
      };
      spot(p, y0, 0); spot(q, y0, 0); spot(q, y1, 1); spot(p, y1, 1); t.quad();
    }
  };
  corrugated(t, w, hex); band(from, eaves - UNDER, 0.02, 'sheet');
  for (const y of rows) {
    paint(joint); band(y - 0.02, y + 0.02, 0.025);
    paint('#d9dcda'); band(y + 0.85, y + 2.2, 0.03);
    t.setColor(cap.set('#3a4144')); t.setFac(MODERN, luck(ax, ay, y), 2, LAMPLIT); band(y + 0.92, y + 2.13, 0.04, 'glass');
  }
}

export const DRAGSPEL = {
  /**
   * A wall of a tower, from `from` metres up, in corrugated sheet of `hex` with a thin joint at every floor. `side`: 'long' has level rows of windows and three stacks of balconies behind fronts in `rail`, 'north' narrow windows, 'tip' is half of the bow
   * in the south; without it the wall is blind. `rise`: how far the sheet goes on above the eaves, in metres at the left, in the middle and at the right.
   */
  towerSheet(pen, { hex, rail, from, side, rise }, w) {
    const { t, at, nx, ny, uy, paint, flat } = pen, { L, eaves } = w, top = side === 'long' ? eaves - UNDER : eaves, rows = storeys(eaves, from), joint = '#5b5e5e';
    if (side === 'tip') { bow(pen, w, { hex, from, rows, joint }); return; }
    const window = windows(pen, w, '#d9dcda'), quad = (p) => { for (const [u, y] of p) at(u, y, 0.02, u, y, L, eaves + 9); t.quad(); };
    corrugated(t, w, hex); t.setNormal(nx, 0, -ny);
    quad([[0, from], [L, from], [L, top], [0, top]]);
    if (rise) for (const k of [0, 1]) quad([[(k * L) / 2, eaves], [((k + 1) * L) / 2, eaves], [((k + 1) * L) / 2, eaves + rise[k + 1]], [(k * L) / 2, eaves + rise[k]]]);
    paint(joint); for (const y of rows) flat(0, L, y - 0.02, y + 0.02, 0.025);
    if (side === 'north') for (const y of rows) for (const u of NORTH) window(u - 0.4, u + 0.4, y + 1, y + 2.05, 0.03, 0.05);
    if (side !== 'long') return;
    const place = uy > 0 ? (u) => u : (u) => L - u; // the tip is at the left-hand end of the wall in the south-east, at the right-hand one of that in the west
    for (const y of rows) for (const u of FLANK) window(place(u) - 0.75, place(u) + 0.75, y + 0.9, y + 2.15);
    decks(pen, w, window, rows, place, rail);
  },

  /**
   * A wall of "Käppen" in brick of `hex`, one stairwell after another: window doors behind low railings in `rail`, large and small windows, a dark downpipe between two stairwells, unless a door is there. With `garden` pairs of balconies instead, with fronts in this colour.
   * The bays with an entrance stay as they are on the ground floor.
   */
  caneBrick(pen, { hex, rail, garden }, w) {
    const { paint, brick, flat, box } = pen, { L, eaves, floors, bays, doors, lowDoors, ground } = w, fh = eaves / floors, half = L / bays / 2, FOOT = 0.42, window = windows(pen, w, '#e3e3dd');
    const holes = doors.map((s) => [Math.max(0, s * L - half), Math.min(L, s * L + half)]).sort((p, q) => p[0] - q[0]);
    brick(hex); flat(0, L, fh - 0.2, eaves, 0.02);
    let from = 0; for (const [a, b] of [...holes, [L, L]]) { if (a > from) flat(from, a, FOOT, fh - 0.2, 0.02); from = b; }
    const n = Math.max(1, Math.round(L / UNIT)), step = L / n, k = step / UNIT;
    const low = lowDoors.map((s) => [s * L - 0.95, s * L + 0.95, lowDoorTop(Math.max(...[-0.8, 0, 0.8].map((d) => ground(s + d / L))) + 0.1, fh - 0.2)]); // the doors down at the ground, with their frames
    /** Is the wall there above the ground, and no entrance? */
    const free = (a, b, y) => y > Math.max(ground(a / L), ground(b / L)) + 0.05 && (y > fh || !holes.some(([p, q]) => b > p && a < q)) && !low.some(([p, q, head]) => b > p && a < q && y < head);
    const put = (m, wide, y0, y1) => { const a = m - wide / 2, b = m + wide / 2; if (!free(a, b, y0)) return false; window(a, b, y0, y1); return true; };
    for (let i = 0; i < n; i++) {
      const at = (u) => i * step + u * k;
      for (let f = 0; f < floors; f++) {
        const y = f * fh;
        for (const u of garden ? [1.6, 12.5] : LARGE) put(at(u), 1.3, y + 0.85, y + 2.2);
        if (!garden) {
          for (const u of SMALL) put(at(u), 0.75, y + 1.4, y + 2.2);
          for (const u of TALL) {
            const m = at(u); if (!put(m, 1.3, y + 0.08, y + 2.2)) continue;
            paint(rail); for (const h of [0.12, 0.88]) box(m - 0.68, m + 0.68, y + h, y + h + 0.05, 0.12, 0.08);
            for (let b = 0; b < 8; b++) flat(m - 0.66 + b * 0.18, m - 0.6 + b * 0.18, y + 0.12, y + 0.9, 0.1);
          }
        } else for (const [s, m] of [[-1, at(UNIT / 2) - 1.62], [1, at(UNIT / 2) + 1.62]]) {
          const a = m - 1.5, b = m + 1.5, up = y - 0.14;
          const deck = f && y - 1.5 > Math.max(ground(a / L), ground(b / L)) && !low.some(([p, q, head]) => b > p && a < q && head > up), door = f ? deck : ground(m / L) > -0.25; // no way out into the air
          put(m - s * 0.85, 0.85, y + (door ? 0.1 : 0.85), y + 2.2); put(m + s * 0.5, 1.5, y + 0.85, y + 2.2);
          if (!deck) continue;
          paint(garden); box(a, b, up, y + 0.95, 1.3); paint('#8d8b86'); level(pen, a, b, y + 0.96, 1.22);
        }
      }
      if (i && ![...doors, ...lowDoors].some((s) => Math.abs(s * L - i * step) < 1.1)) { paint('#3f4140'); box(i * step - 0.05, i * step + 0.05, FOOT, eaves, 0.12, 0.02); }
    }
  },
};
