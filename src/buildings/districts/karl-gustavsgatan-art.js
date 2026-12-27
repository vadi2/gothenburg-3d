// The brick houses round Karl Gustavsgatan, 1971 to 1974, wall by wall, drawn with the pens of wall-art.js: ribbons of white windows on the lowest floors under a ledge of concrete, and above it
// upright rows of white windows with white sheet between two of them, small single windows, oriels with glazed corners and balconies of brown pebble-dash with wooden slats.
import { MODERN, F_RAISED, DOOR_SHIFT, HOME } from '../styles.js';
import { hash01 } from '../../core/geo.js';

const WHITE = '#dfded8', SHEET = '#cfd0cc', LEDGE = '#a9a294', BAND = '#8b7f72', PEBBLE = '#75685f', OAK = '#7d5836', SLAT = '#40302a', VERDIGRIS = '#8fb8a5';
const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT), FH = 2.75; // m from floor to floor: seven floors to the street under eaves about 20 m up
const TWO = 'OB'; // these cells are two windows wide
const OUT = 0.95, SLAB = 0.28, CORNER = 1.2; // m: how far a balcony stands out, how thick its floor is, and how far it keeps from the end of the wall, where round an inner corner the next one stands

export const KARL_GUSTAV = {
  /**
   * One wall of windows in cells of equal width, a letter each: S one window, D two side by side, q a small square one, O an oriel, B a stack of balconies (`rail`: their colour), whose undersides are higher than `over` m above the foot of the house: a terrace.
   * `up`: so many floors stand above the ledge of concrete, or else all that begin more than 2.5 m above the ground.
   */
  kgfront(pens, { cells, up, brick: hex, rail = PEBBLE, over = -Infinity }, { ax, ay, L, foot, eaves, doors: own, mapped, ground, before, sunk }) {
    const { t, at, ux, uy, paint, brick, flat, box } = pens;
    const n = [...cells].reduce((s, c) => s + (TWO.includes(c) ? 2 : 1), 0), w = L / n, F = (i) => eaves - 0.3 - FH * (i + 1), low = (a, b, out = 0) => Math.max(...[a, (a + b) / 2, b].flatMap((u) => [ground(u / L), before(u / L, out)]));
    const lie = low(0, L), doors = [...own.map((s) => [s * L, Math.max(-sunk(s), ground(s))]), ...mapped.map((o) => [((o.s0 + o.s1) / 2) * L, o.rise])].map(([u, y]) => ({ u, y: y + 0.02, top: y + 2.47 })); // as high as their steps
    /** The top of the highest door between a and b. */
    const lintel = (a, b) => Math.max(-Infinity, ...doors.filter((o) => a < o.u + 1 && b > o.u - 1).map((o) => o.top));
    let k = up ?? 1; if (!up) while (k < 5 && F(k) - lie > 2.5) k++;
    const mine = (u, y) => Math.floor(hash01((ax + ux * u) * 1.7 + (ay + uy * u) * 3.1 + y * 7.9) * 254);
    /** Glass of a home, lit in the evening like the windows of the houses around. */
    const glass = (a, b, y0, y1, out) => {
      const H = y1 - y0, W = Math.max(1, Math.round((b - a) / 1.1)) * 1.35, l = Math.max(2.7, W);
      paint('#3a4144'); t.setFac(MODERN, mine(a, y0), 2, LAMPLIT); t.setNormal(uy, 0, ux);
      at(a, y0, out, 0, H, l, 2 * H); at(b, y0, out, W, H, l, 2 * H); at(b, y1, out, W, 2 * H, l, 2 * H); at(a, y1, out, 0, 2 * H, l, 2 * H); t.quad();
    };
    const win = (m, wide, y0, y1, out = 0.03) => { paint(WHITE); flat(m - wide / 2, m + wide / 2, y0, y1, out); glass(m - wide / 2 + 0.09, m + wide / 2 - 0.09, y0 + 0.09, y1 - 0.09, out + 0.012); };
    const pairs = (m, wide) => {
      for (let i = 0; i < k; i++) { const y = F(i); win(m, wide, y + 0.8, y + 2.35); if (i % 2 && i + 1 < k) { paint(SHEET); flat(m - wide / 2, m + wide / 2, y - 0.4, y + 0.8, 0.03); } }
    };
    brick(hex); flat(0, L, foot, eaves, 0.02);
    paint(BAND); for (let i = 0; i < k - 1; i += 2) flat(0, L, F(i) + 0.05, F(i) + 0.2, 0.025);
    const ledge = F(k - 1); paint(LEDGE); box(0, L, ledge - 0.3, ledge - 0.015, 0.14);

    // Where the cells stand, and the lowest floor of each stack of balconies: above the ground and any door.
    let c = 0;
    const row = [...cells].map((kind) => {
      const two = TWO.includes(kind), m = (c + (two ? 1 : 0.5)) * w; c += two ? 2 : 1;
      if (kind !== 'B') return { kind, m };
      const a = Math.max(CORNER, m - w * 0.8), b = Math.min(L - CORNER, m + w * 0.8), free = Math.max(foot, over, low(a, b, OUT) + 0.3, lintel(a, b) + 0.1);
      let last = 0; while (F(last) - SLAB > free) last++;
      return { kind, m, a, b, last };
    });

    // The ribbons: two panes and a smooth white panel in turn, where the ground leaves room for them, and never over a door.
    const p = Math.max(1, Math.round(L / 1.05)), pw = L / p;
    for (let i = k; F(i) + 2.3 > foot; i++) for (let j = 0; j < p; j++) {
      const a = j * pw, b = a + pw, y0 = F(i) + 0.85, y1 = F(i) + 2.2;
      if (a < 0.3 || b > L - 0.3 || y0 < low(a, b) + 0.15 || y0 < lintel(a, b) + 0.1 || row.some((o) => i < o.last && b > o.a - 0.02 && a < o.b + 0.02)) continue;
      paint(WHITE); flat(a, b, y0, y1, 0.03); if (j % 3 < 2) glass(a + 0.06, b - 0.06, y0 + 0.08, y1 - 0.08, 0.042);
    }
    for (const { u, y, top } of doors) { paint(LEDGE); flat(u - 0.85, u + 0.85, y - 0.6, top, 0.03); paint(OAK); flat(u - 0.65, u + 0.65, y, y + 2.25, 0.04); glass(u - 0.48, u + 0.1, y + 0.3, y + 2.1, 0.05); glass(u + 0.24, u + 0.52, y + 0.3, y + 2.1, 0.05); }

    for (const { kind, m, a, b, last } of row) {
      if (kind === 'S') pairs(m, 1.15);
      else if (kind === 'D') pairs(m, 2.25);
      else if (kind === 'q') { for (let i = 0; i < k; i++) win(m, 0.85, F(i) + 1.25, F(i) + 2.15); }
      else if (kind === 'O') {
        const a = m - w * 0.86, b = m + w * 0.86, DEEP = 1.05, free = Math.max(low(a, b, DEEP) + 2.2, lintel(a, b) + 0.05);
        let f = k; while (f > 1 && F(f - 1) - 0.3 < free) f--;
        const y0 = F(f - 1), y1 = eaves - 0.12;
        brick(hex); box(a, b, y0, y1, DEEP); paint(LEDGE); box(a - 0.03, b + 0.03, y0 - 0.3, y0, DEEP + 0.03); paint(VERDIGRIS); box(a - 0.15, b + 0.15, y1, eaves + 0.12, DEEP + 0.18);
        // White corners, glazed on both sides.
        paint(SHEET); for (const [u, v] of [[a, a + 0.95], [b - 0.95, b]]) flat(u, v, y0, y1, DEEP + 0.012);
        for (const [u, s] of [[a, -1], [b, 1]]) side(pens, u + s * 0.012, s, 0.08, DEEP + 0.012, y0, y1);
        for (let i = 0; i < f; i++) {
          const y = F(i); for (const v of [a + 0.475, b - 0.475]) win(v, 0.95, y + 0.75, y + 2.35, DEEP + 0.02); win(m, 0.85, y + 1.25, y + 2.15, DEEP + 0.012);
          for (const [u, s] of [[a, -1], [b, 1]]) { paint('#3a4144'); side(pens, u + s * 0.024, s, 0.2, DEEP - 0.08, y + 0.84, y + 2.26); }
        }
      } else {
        for (let i = last; i < k; i++) win(m, 2.25, F(i) + 0.8, F(i) + 2.35); // no balcony: over a door
        if (!last) continue;
        paint('#8d857b'); flat(a, b, F(last - 1), eaves - 0.1, 0.03);
        for (let i = 0; i < last; i++) {
          const y = F(i);
          paint(WHITE); flat(a + 0.55, a + 1.5, y, y + 2.25, 0.04); glass(a + 0.65, a + 1.4, y + 0.3, y + 2.15, 0.052); win(b - 1.35, 2, y + 0.85, y + 2.25, 0.04);
          paint(rail); box(a, b, y - SLAB, y, OUT); box(a, b, y, y + 0.92, OUT, OUT - 0.1); for (const u of [a, b - 0.1]) box(u, u + 0.1, y, y + 0.92, OUT - 0.1); t.setNormal(-uy, 0, -ux); for (const [u, v] of [[b, y], [a, y], [a, y + 0.92], [b, y + 0.92]]) at(u, v, OUT - 0.1); t.quad();
          paint(SLAT); for (const u of [a + 0.06, a + 0.24, a + 0.42, b - 0.12]) box(u, u + 0.06, y + 0.92, i ? y + FH - SLAB : eaves - 0.12, OUT - 0.05, OUT - 0.13);
        }
        paint(VERDIGRIS); box(a - 0.1, b + 0.1, eaves - 0.12, eaves + 0.1, OUT + 0.12);
      }
    }
  },
};

/** A flat piece on the end of an oriel at `u` along the wall, `s` the way it looks (1 on along the wall, -1 back), from `o0` to `o1` metres before it. */
function side({ t, at, ux, uy }, u, s, o0, o1, y0, y1) {
  t.setNormal(ux * s, 0, -uy * s);
  const q = [[o1, y0], [o0, y0], [o0, y1], [o1, y1]];
  for (const [o, y] of s > 0 ? q : q.reverse()) at(u, y, o); t.quad();
}
