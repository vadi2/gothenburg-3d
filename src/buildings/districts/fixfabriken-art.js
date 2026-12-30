// What the walls round Fixfabriken in Majorna carry, drawn with the pens of wall-art.js: docs/reference/fixfabriken.md.
import { hash01 } from '../../core/geo.js';
import { footOf } from './spanjoletten-art.js';

const STEEL = '#2f3133', GREY = '#8d9395', SHEET = '#8f959a';

export const FIXFABRIKEN = {
  /** Brick `hex` down to the ground. */
  brickFoot: (pens, { hex }, { L, foot }) => footOf(pens, hex, L, foot),

  /** A wide dormer of brick on the front, `wide` metres round the part `at` of its length and `h` high, with a loggia in it; its flat top runs back to a roof with this `slope`. */
  brickDormer({ t, ux, uy, at: point, paint, brick, flat, pane, box }, { hex, lid = SHEET, at = 0.5, wide = 5.6, h = 3.1, slope = 1 }, { L, eaves }) {
    const m = at * L, a = m - wide / 2, b = m + wide / 2, y = eaves + h, back = -h / slope;
    brick(hex); flat(a, b, eaves - 0.3, y, 0.03);
    for (const [u, s] of [[a, -1], [b, 1]]) {
      const side = [[eaves - 0.1, 0.03], [y, 0.03], [y, back], [eaves - 0.1, 0]];
      t.setNormal(ux * s, 0, -uy * s);
      for (const [v, o] of s > 0 ? side.reverse() : side) point(u, v, o, u - s * o, v, L, eaves); // the courses go on round the corner
      t.quad();
    }
    paint(lid); box(a - 0.1, b + 0.1, y, y + 0.14, 0.12, back - 0.2);
    const c = a + 0.8, d = b - 0.8, sill = eaves + 0.25;
    paint('#4a443f'); flat(c, d, sill, y - 0.45, 0.045); pane(c + 0.9, d - 0.3, sill, y - 0.75, 0.055);
    paint(GREY); box(c, d, sill + 1.05, sill + 1.1, 0.1, 0.05); box(c, d, sill - 0.08, sill, 0.1);
    for (let i = 0, n = Math.round((d - c) / 0.24); i <= n; i++) { const u = c + ((d - c - 0.04) * i) / n; flat(u, u + 0.04, sill, sill + 1.05, 0.09); }
  },

  /** Works windows of black steel with small panes: `rows`: [sill, top, panes one above the other] of each, one about every `every` metres and `w` wide, only from the part `from` of the wall on. */
  steelWindows({ paint, flat, pane }, { every, w, rows, across = 4, from = 0, frame = STEEL }, { L, eaves, ground }) {
    const u0 = from * L, n = Math.max(1, Math.floor((L - u0 - 0.4) / every)), step = (L - u0) / n;
    for (let i = 0; i < n; i++) {
      const a = u0 + (i + 0.5) * step - w / 2, b = a + w;
      for (const [y0, y1, high] of rows) {
        if (y1 > eaves - 0.2 || Math.max(ground(a / L), ground(b / L)) > y0 - 0.1) continue;
        paint(frame); flat(a, b, y0, y1, 0.035); pane(a + 0.07, b - 0.07, y0 + 0.07, y1 - 0.07, 0.045); paint(frame);
        for (let k = 1; k < across; k++) { const u = a + (w * k) / across; flat(u - 0.025, u + 0.025, y0, y1, 0.055); }
        for (let k = 1; k < high; k++) { const y = y0 + ((y1 - y0) * k) / high; flat(a, b, y - 0.025, y + 0.025, 0.055); }
      }
    }
  },

  /** The round chimney beside the wall, `at` [east, north] and `r` metres thick at half: orange-brown brick, below `dark` a wider lower half in dark brown with ten white rings, the last where it ends. */
  worksChimney({ t, paint, brick }, { at: [cx, cy], r, top, dark, hues: [low, high] }, { base, foot }) {
    const SIDES = 16, spot = (k) => [Math.cos((k * 2 * Math.PI) / SIDES), Math.sin((k * 2 * Math.PI) / SIDES)];
    const drum = (y0, y1, wide) => {
      for (let k = 0; k < SIDES; k++) {
        const [nx, ny] = spot(k + 0.5), a = spot(k), b = spot(k + 1), long = (2 * Math.PI * wide) / SIDES;
        t.setNormal(nx, 0, -ny);
        for (const [[x, y], u, h] of [[a, k, y0], [b, k + 1, y0], [b, k + 1, y1], [a, k, y1]]) t.vert(cx + x * wide, base + h, -(cy + y * wide), u * long, h, SIDES * long, top + 9);
        t.quad();
      }
    };
    const lid = (y, wide) => { t.setNormal(0, 1, 0); for (let k = 0; k < SIDES; k += 2) { for (const [x, v] of [[0, 0], spot(k), spot(k + 1), spot(k + 2)]) t.vert(cx + x * wide, base + y, -(cy + v * wide), 1, 1, 2, 9); t.quad(); } };
    brick(low); drum(foot - 2, dark, r + 0.1); brick(high); drum(dark, top, r); drum(top - 0.7, top, r + 0.12);
    paint('#8a7a6c'); lid(dark, r + 0.1); paint('#26221f'); lid(top, r + 0.12);
    paint('#d8d5cc'); for (let i = 0; i < 10; i++) drum(dark - 0.12 - i * 1.05, dark - i * 1.05, r + 0.13);
  },

  /** A painting that fills a gable from the height `from` up to a white border `brim` metres wide under a roof with that `slope`: a tangle of short crooked strokes in turquoise, white and grey-violet, a pattern of our own. */
  tangle({ paint, quad }, { brim, from, slope }, { L, eaves }) {
    const top = (u) => eaves + slope * Math.min(u, L - u) - brim * 1.3, a = brim, b = L - brim, W = 0.62;
    paint('#8f8fa8'); const steps = 12;
    for (let i = 0; i < steps; i++) { const u = a + ((b - a) * i) / steps, v = a + ((b - a) * (i + 1)) / steps; quad([[u, from], [v, from], [v, top(v)], [u, top(u)]], 0.03); }
    const INKS = ['#3f8f8c', '#5fb0a6', '#e6e6de', '#2f6f73', '#6fb9b4', '#a9a4bd'];
    INKS.forEach((ink, k) => {
      paint(ink);
      for (let j = 0, y = from + 0.1; y < eaves + 6; j++, y += W * 0.8) for (let i = 0; a + i * W < b; i++) {
        const luck = hash01(i * 12.7 + j * 31.3), u = a + (i + 0.5) * W, v = y + W / 2;
        if (Math.floor(luck * 7) !== k || v + W * 0.6 > Math.min(top(u - W * 0.6), top(u + W * 0.6)) || u - W * 0.6 < a || u + W * 0.6 > b) continue;
        const turn = Math.floor(luck * 97) % 4 * Math.PI / 4 + 0.3, cx = Math.cos(turn), cy = Math.sin(turn), long = W * 0.62, half = W * 0.17;
        quad([[-long, -half], [long, -half], [long, half], [-long, half]].map(([p, q]) => [u + p * cx - q * cy, v + p * cy + q * cx]), 0.036 + k * 0.001);
      }
    });
  },
};
