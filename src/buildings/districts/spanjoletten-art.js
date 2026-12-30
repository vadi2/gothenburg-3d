// The fronts of Spanjoletten, window by window from the architects' drawings, drawn with the pens of wall-art.js: docs/reference/fixfabriken.md. All in metres: along a wall from its left end as
// one sees it, and up from the floor that all nine parts share. The brick patterns are triangles, diamonds and small crosses in pale brick.
import { HOME, DOOR_SHIFT, F_RAISED, MODERN } from '../styles.js';
import { hash01 } from '../../core/geo.js';

const PALE = '#cdbfa8', FRAME = '#b3a27a', DARK = '#3d322c', GOLD = '#a99b7c', WOOD = '#8a6238', SHEET = '#6b5a50', FLOOR = 2.9;
const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT), STEP = 0.24; // between two bars of a railing

/** Brick down to the ground, over the stone that every other house stands on. */
export const footOf = ({ brick, flat }, hex, L, foot) => { if (foot < 0.5) { brick(hex); flat(0, L, foot, 0.52, 0.012); } };

/** What a front is made of. `win`: [first storey, last storey, width, ...places], `french`: the same for doors down to the floor, `rails`: [first storey, last storey, from, to, depth]. */
export const SPANJOLETTEN = {
  /**
   * `lift`: height of the floor of the storey 0, `win` and `french` see above, `framed`: pale brick round them, `frame`: of the windows, `rail`: colour of the balconies, `rails` see above.
   * `pattern`: 'triangles', 'diamonds' or 'crosses', from the height `from`; `gable`: [rise, where the ridge is], how far the wall goes up over the eaves.
   * `eights`: [width, height, middle, ...heights of the middle], windows with eight sides. `tall`: [from, to, ...places], shop windows 1.6 m wide with a door. `doors`: [middle, width, floor], `awning`: 1 for one under a scalloped edge.
   * `dormer`: [from, to, height, slope of the roof], the wall goes up before the roof there. `more`: a second set of windows with a `lift` of its own.
   */
  spanjFront(pens, spec, { L, eaves, ground, foot }) {
    const { t, at, paint, brick, flat, quad, box } = pens, { gable, dormer, brick: hex, frame = FRAME, rail = GOLD } = spec;
    const top = (u) => eaves + (gable ? gable[0] * Math.max(0, 1 - Math.abs(u - gable[1]) / (u < gable[1] ? gable[1] : L - gable[1])) : 0);
    footOf(pens, hex, L, foot);
    const holes = []; // no pattern there: [from, to, bottom, top]
    const low = (u) => ground(Math.min(1, Math.max(0, u / L)));

    if (dormer) {
      const [a, b, h, slope] = dormer, y = eaves + h, back = -h / slope;
      brick(hex); flat(a, b, eaves - 0.3, y, 0.03);
      for (const [u, s] of [[a, -1], [b, 1]]) { t.setNormal(pens.ux * s, 0, -pens.uy * s); const p = [[eaves - 0.1, 0.03], [y, 0.03], [y, back], [eaves - 0.1, 0]]; for (const [h1, o] of s > 0 ? p.reverse() : p) at(u, h1, o, o + 9, h1, L, eaves); t.quad(); }
      paint(SHEET); box(a - 0.1, b + 0.1, y, y + 0.14, 0.12, back - 0.2);
    }

    const window = (u, y, w, h, pale, dark) => {
      if (low(u + w / 2) > y + 0.3 || y + h > top(u) + (dormer && u >= dormer[0] ? dormer[2] : 0)) return;
      holes.push([u - 0.25, u + w + 0.25, y - 0.15, y + h + 0.4]);
      if (pale) { paint(PALE); flat(u - 0.2, u + w + 0.2, y + h, y + h + 0.32, 0.035); for (const a of [u - 0.17, u + w]) for (let k = 0.05; k < h; k += 0.3) flat(a, a + 0.17, y + k, y + k + 0.15, 0.03); }
      paint(dark ? DARK : frame); flat(u, u + w, y - 0.04, y + h, 0.04);
      const n = w > 1.8 ? 3 : 1, own = Math.floor(hash01(u * 7.3 + y * 3.1 + L) * 254);
      t.setFac(MODERN, own, 2, LAMPLIT); t.setNormal(pens.nx, 0, -pens.ny);
      const g = 0.09; at(u + g, y + g, 0.05, 0.1, h, 2.7, 2 * h); at(u + w - g, y + g, 0.05, 1.3, h, 2.7, 2 * h); at(u + w - g, y + h - g, 0.05, 1.3, 2 * h, 2.7, 2 * h); at(u + g, y + h - g, 0.05, 0.1, 2 * h, 2.7, 2 * h); t.quad();
      if (n > 1) { paint(dark ? DARK : frame); for (let i = 1; i < n; i++) flat(u + (w * i) / n - 0.05, u + (w * i) / n + 0.05, y, y + h, 0.06); }
    };
    const rows = ({ lift = -0.3, win = [], french = [], rails = [], framed, dark }) => {
      for (const [k0, k1, w, ...us] of win) for (let k = k0; k <= k1; k++) for (const u of us) window(u, lift + k * FLOOR + 0.8, w, 1.5, framed, dark);
      for (const [k0, k1, w, ...us] of french) for (let k = k0; k <= k1; k++) for (const u of us) window(u, lift + k * FLOOR + 0.05, w, 2.25, framed, dark);
      for (const [k0, k1, a, b, deep] of rails) for (let k = k0; k <= k1; k++) {
        const y = lift + k * FLOOR;
        if (low((a + b) / 2) > y - 1.5) continue;
        paint(rail); box(a, b, y - 0.32, y, deep); box(a, b, y + 1.08, y + 1.12, deep, deep - 0.05);
        const bars = Math.round((b - a) / STEP), across = Math.round(deep / STEP);
        for (let i = 0; i <= bars; i++) { const u = a + ((b - a - 0.04) * i) / bars; flat(u, u + 0.04, y, y + 1.08, deep - 0.01); }
        for (const [u, s] of [[a, -1], [b, 1]]) {
          t.setNormal(pens.ux * s, 0, -pens.uy * s);
          for (let i = 0; i < across; i++) { const o = (deep * i) / across, p = [[y, o], [y, o + 0.04], [y + 1.08, o + 0.04], [y + 1.08, o]]; for (const [h, e] of s < 0 ? p : p.reverse()) at(u, h, e); t.quad(); }
          const p = [[y + 1.08, 0], [y + 1.08, deep], [y + 1.12, deep], [y + 1.12, 0]]; for (const [h, e] of s < 0 ? p : p.reverse()) at(u, h, e); t.quad();
        }
      }
    };
    rows(spec); for (const one of spec.more ?? []) rows(one);

    for (const [w, h, m, ...ys] of spec.eights ?? []) for (const y of ys) {
      holes.push([m - w / 2 - 0.2, m + w / 2 + 0.2, y - h / 2 - 0.2, y + h / 2 + 0.2]);
      const ring = (g, out) => { const a = w / 2 - g, b = h / 2 - g, c = Math.min(a, b) * 0.58; quad([[m - a, y - b + c], [m - a + c, y - b], [m + a - c, y - b], [m + a, y - b + c]], out); flat(m - a, m + a, y - b + c, y + b - c, out); quad([[m - a, y + b - c], [m + a, y + b - c], [m + a - c, y + b], [m - a + c, y + b]], out); };
      paint(FRAME); ring(0, 0.04); paint('#4b565c'); ring(0.12, 0.05);
    }
    for (const [y0, y1, ...us] of spec.tall ?? []) for (const u of us) {
      const from = Math.max(y0, low(u / 1 + 0.8));
      holes.push([u - 0.2, u + 1.8, y0, y1 + 0.3]);
      paint(PALE); flat(u - 0.2, u + 1.8, y1, y1 + 0.32, 0.035); paint(FRAME); flat(u, u + 1.6, from, y1, 0.04);
      pens.pane(u + 0.08, u + 1.52, from + 2.4, y1 - 0.08, 0.05); paint(WOOD); flat(u + 0.04, u + 1.56, from, from + 2.3, 0.05); pens.pane(u + 0.14, u + 0.92, from + 0.2, from + 2.18, 0.06); pens.pane(u + 1.02, u + 1.46, from + 0.9, from + 2.18, 0.06);
    }
    for (const [m, w, awning, hex2 = WOOD] of spec.doors ?? []) {
      const y = low(m), a = m - w / 2, b = m + w / 2;
      holes.push([a - 0.2, b + 0.2, y, y + 2.8]);
      paint(FRAME); flat(a - 0.08, b + 0.08, y, y + 2.4, 0.035); paint(hex2); flat(a, b, y, y + 2.3, 0.045); pens.pane(a + 0.16, b - 0.16, y + 0.25, y + 2.15, 0.055);
      if (awning) { paint('#c9bb93'); box(a - 0.15, b + 0.15, y + 2.55, y + 2.95, 0.7); }
    }

    if (!spec.pattern) return;
    paint(PALE);
    const [du, dy, w, h] = { triangles: [1, 0.72, 0.5, 0.24], diamonds: [1.5, 0.74, 0.46, 0.4], crosses: [0.95, 0.5, 0.34, 0.24] }[spec.pattern];
    const end = eaves + (gable?.[0] ?? 0) - 0.4, n = Math.floor((L - w) / du), edge = (L - n * du) / 2;
    for (let j = 0, y = spec.from ?? Math.max(0.3, foot + 0.6); y < end; j++, y += dy) {
      for (let i = 0; i <= n; i++) {
        const u = edge + i * du + (j % 2 ? du / 2 : 0), a = u - w / 2, b = u + w / 2;
        if (b > L - 0.1 || a < 0.1 || y + h + 0.3 > Math.min(top(a), top(b)) || y < low(u) + 0.1 || holes.some((o) => b > o[0] && a < o[1] && y + h > o[2] && y < o[3])) continue;
        if (spec.pattern === 'triangles') { const down = j % 2, c = w * 0.18; quad(down ? [[u - c, y], [u + c, y], [b, y + h], [a, y + h]] : [[a, y], [b, y], [u + c, y + h], [u - c, y + h]], 0.025); }
        else if (spec.pattern === 'diamonds') quad([[u, y], [b, y + h / 2], [u, y + h], [a, y + h / 2]], 0.025);
        else { flat(a, b, y + h / 3, y + (h * 2) / 3, 0.025); flat(a + w / 4, b - w / 4, y, y + h, 0.03); }
      }
    }
  },

  /** The terraces of the row, `unit` metres each from `start` on: piers of brick that go back to the wall of the top storey, dark slats between them. */
  spanjTerraces({ paint, brick, box }, { unit, start, brick: hex, deep }, { L, eaves }) {
    for (let u = start; u < L; u += unit) { const a = Math.max(0, u), b = Math.min(L, u + 1.6); if (b - a > 0.2) { brick(hex); box(a, b, eaves - 0.2, eaves + 1.85, 0.03, -deep); paint(SHEET); box(a - 0.05, b + 0.05, eaves + 1.85, eaves + 1.95, 0.08, -deep); } }
    paint(DARK); for (const o of [-0.4, -1, -1.6, -2.2]) box(0, L, eaves + 1.45, eaves + 1.6, o, o - 0.08);
  },

  /** The front of the old office towards the restaurant's terrace: three windows, three with eight sides under them, four pairs of tall shutters of grey sheet. */
  spanjOffice(pens, { side, brick }, { L, eaves, ground, foot }) {
    const { paint, flat, pane, box } = pens;
    footOf(pens, brick, L, foot);
    const light = (u, w, y0, y1) => { paint('#ded9cb'); flat(u, u + w, y0, y1, 0.04); pane(u + 0.08, u + w - 0.08, y0 + 0.08, y1 - 0.08, 0.05); paint('#ded9cb'); flat(u + w / 2 - 0.03, u + w / 2 + 0.03, y0, y1, 0.06); };
    paint('#5d4d40'); box(-0.1, L + 0.1, eaves - 0.12, eaves + 0.1, 0.25);
    if (side) { // the long north-western front
      const step = 2.18, first = 1.1;
      for (let i = 0; i < 15; i++) if (first + i * step + 1.2 < L) light(first + i * step, 1.2, 4.4, 5.95);
      for (let i = 4; i < 15; i++) if (first + i * step + 1.2 < L && ground((first + i * step) / L) < 0) light(first + i * step, 1.2, 0.35, 2.4);
      const m = 8.2, y = ground(m / L); paint('#5d4d40'); flat(m - 1.1, m + 1.1, y, 2.45, 0.05); paint(WOOD); flat(m - 0.85, m + 0.85, y, 2.2, 0.06); pane(m - 0.6, m + 0.6, 1.3, 2.1, 0.07);
      return;
    }
    for (const u of [2.4, 5.4, 8.4, 11.4]) light(u + 0.6, 1.2, 4.4, 5.95);
    for (const u of [1.2, 4.3, 7.4, 10.5]) { const y = ground((u + 1.2) / L); paint('#8b8f8c'); flat(u, u + 2.5, y, 0.45, 0.06); paint('#6f7371'); for (let k = 1; k < 10; k++) flat(u + k * 0.25 - 0.02, u + k * 0.25 + 0.02, y, 0.45, 0.07); }
  },
};
