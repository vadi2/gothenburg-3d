// Pieces of front for kvarteret Värnamo, drawn with the pens of wall-art.js. Measures are metres from the start of the wall (its left end, seen from the street) and up from the
// ground, as read off drawings of the fronts.
import { MODERN } from '../styles.js';

const N = 8; // steps in an arch

const AROUND = 0.26; // m kept free of windows round an opening

export const VARNAMO = {
  /** A wall from `foot` metres up, plastered in `wall`, with `rows` of windows: { y middle, w, h, at: [middles], bars, frame, trim: [colour, width], head: 1 for a cornice, or the middle of the one window that has a small gable on it too, tips: 1 for such a gable on every one, sill, arch: 1 for a half-round top above `h` }.
   * `ledges`: [height, thick, out, colour]; `top`: where the wall ends if not at the eaves, `brick`: laid in brick; `down`: 1 on a row of doors that go on down to the pavement; `gap`: [from, to, up to] left open for a door. A passage through the house is left open by itself (not with `part`). */
  rows({ t, at: put, nx, ny, paint, brick, plaster, flat, pane, box, quad }, { wall, foot = 0, top: up, brick: laid, frame, rows, ledges = [], gap }, { L, eaves, cap, base, gates, foot: ground }) {
    const top = up ?? eaves, open = [...(gates ?? []).map(([s0, s1, , y]) => [s0 * L, s1 * L, y - base]), ...(gap ? [gap] : [])].filter((o) => o[2] > foot).sort((a, b) => a[0] - b[0]);
    /** What is left of the wall between the openings that reach over `y`. */
    const pieces = (y) => { const out = []; let u = 0; for (const [a, b, h] of open) if (h > y) { if (a > u) out.push([u, a]); u = Math.max(u, b); } if (u < L) out.push([u, L]); return out; };
    (laid ? brick : plaster)(wall);
    const steps = [...new Set([foot, ...open.map((o) => Math.min(top, o[2])), top])].sort((a, b) => a - b);
    for (let i = 1; i < steps.length; i++) for (const [a, b] of pieces(steps[i - 1])) flat(a, b, steps[i - 1], steps[i], 0.02);
    // Half a disc on top of a window; `glass` shows the same room as the panes do.
    const half = (m, y, r, out, glass) => {
      if (glass) { t.setColor(cap.set('#3a4144')); t.setFac(MODERN, 200, 1, 0); }
      const P = (i) => [m + Math.cos((i / N) * Math.PI) * r, y + Math.sin((i / N) * Math.PI) * r]; t.setNormal(nx, 0, -ny);
      for (let i = 0; i < N / 2; i++) { for (const [u, v] of [P(N - i), P(i), P(i + 1), P(N - i - 1)]) glass ? put(u, v, out, 1.5 + (u - m), 1.5 + (v - y), 3, 3) : put(u, v, out); t.quad(); }
    };
    for (const r of rows) for (const m of r.at) {
      if (open.some((o) => m + r.w / 2 > o[0] - AROUND && m - r.w / 2 < o[1] + AROUND && r.y - r.h / 2 < o[2] + AROUND)) continue;
      const a = m - r.w / 2, b = m + r.w / 2, y0 = r.y - r.h / 2, y1 = r.y + r.h / 2, f = 0.09, col = r.frame ?? frame;
      if (r.trim) { const [hex, w] = r.trim; paint(hex); flat(a - w, b + w, y0 - w, y1 + (r.arch ? 0 : w), 0.04); if (r.arch) half(m, y1, r.w / 2 + w, 0.04); }
      paint(col); flat(a - 0.02, b + 0.02, y0 - 0.02, y1 + 0.02, 0.06); if (r.arch) half(m, y1, r.w / 2, 0.06); pane(a + f, b - f, y0 + f, y1 - f, 0.075); if (r.arch) half(m, y1 + 0.03, r.w / 2 - f, 0.075, 1);
      paint(col); if (r.down) flat(a - 0.02, b + 0.02, ground, y0, 0.06); for (let q = 1; q < (r.bars ?? 2); q++) { const u = a + (r.w * q) / (r.bars ?? 2); flat(u - 0.035, u + 0.035, y0, y1, 0.09); }
      for (let q = 1; q < (r.cross ?? 2); q++) { const y = y0 + r.h * (r.cross ? q / r.cross : 0.64); flat(a, b, y - 0.03, y + 0.03, 0.095); }
      if (r.sill) { paint(r.sill); box(a - 0.15, b + 0.15, y0 - 0.16, y0 - 0.04, 0.16); }
      if (r.head) {
        const c = r.trim?.[0] ?? wall, top = y1 + 0.3; paint(c); box(a - 0.22, b + 0.22, top, top + 0.15, 0.28);
        if (r.tips || r.head === m) quad([[a - 0.2, top + 0.15], [b + 0.2, top + 0.15], [m + 0.02, top + 0.6], [m - 0.02, top + 0.6]], 0.2);
      }
    }
    for (const [y, h, out, hex] of ledges) { paint(hex ?? wall); const cut = [y, ...open.map((o) => o[2]).filter((v) => v > y && v < y + h).sort((a, b) => a - b), y + h]; for (let i = 1; i < cut.length; i++) for (const [a, b] of pieces(cut[i - 1])) box(a, b, cut[i - 1], cut[i], out); }
  },
  /** The ground floor closed with `wall` up to `top` metres but for its shop windows, `at`: [from, to, 1 for a door]; the glass and what stands behind it are the house's own, or plain panes with `glass`, for a house without windows down to the pavement. `frame`: of the windows, from 0.45 to
   * `head` metres; `stone`: colour of the foot; `grooves`: level joints in this colour; `band`: [from, to, colour] over the windows; `piers`: { at, w, hex } in stone; `marble`: band and piers of it, and the wall too with 2. */
  shops({ paint, plaster, marble, flat, box, pane }, { wall, top, at, glass, frame, head = 3, stone = '#77777a', grooves, band, piers, awning, marble: slabs = 0 }, { L, foot }) {
    const lay = (a, b, y0, y1) => { if (b - a > 0.02) { (slabs > 1 ? marble : plaster)(wall); flat(a, b, y0, y1, 0.05); if (grooves) { paint(grooves); for (let y = 0.9; y < y1; y += 0.62) if (y > y0) flat(a, b, y, y + 0.035, 0.055); } if (y0 < 0.5) { paint(stone); flat(a, b, foot, 0.45, 0.07); } } };
    let u = 0;
    for (const [a, b, door] of at) {
      lay(u, a, foot, head); u = b;
      if (!door) { paint(stone); flat(a, b, foot, 0.45, 0.07); }
      if (glass) pane(a, b, door ? foot : 0.45, head, 0.065);
      paint(frame); const y0 = door ? 0 : 0.45, n = Math.max(1, Math.round((b - a) / 1.9)); for (const y of [y0, head - 0.12]) flat(a, b, y, y + 0.12, 0.09);
      for (let i = 0; i <= n; i++) { const x = Math.min(b - 0.1, a + ((b - a) * i) / n); flat(x, x + 0.1, y0, head, 0.09); }
      if (awning) { paint(awning); box(a - 0.1, b + 0.1, head - 0.28, head, 0.5, 0.05); }
    }
    lay(u, L, foot, head); lay(0, L, head, top);
    const dress = slabs ? marble : paint;
    if (band) { dress(band[2]); box(0, L, band[0], band[1], 0.12); }
    if (piers) { dress(piers.hex); for (const m of piers.at) box(Math.max(0, m - piers.w / 2), Math.min(L, m + piers.w / 2), foot, band[0], 0.12); }
  },
  /** A wide smooth box of sheet under the eaves, on past the end of the wall at an outer corner: `ends`, [at the start, at the end]. */
  cornice({ paint, box }, { hex, h, out, ends = [0, 0] }, { L, eaves }) { paint(hex); box(-out * ends[0], L + out * ends[1], eaves - h, eaves + 0.06, out); },
  /** Fluted pilasters over two floors, each with a scrolled top and an urn, between them shallow arches; under the top windows hang garlands. */
  pilasters({ paint, flat, box, quad }, { hex, at, top, arch, hang }, { foot, L }) {
    const W = 0.36, arc = (m, r, y, i) => [m - Math.cos((i / N) * Math.PI) * r, y + Math.sin((i / N) * Math.PI) * r * 0.42];
    for (const u of at) {
      const m = Math.min(L - W, Math.max(W, u));
      paint(hex); box(m - W, m + W, foot, top - 0.45, 0.2); box(m - W - 0.06, m + W + 0.06, foot, 0.75, 0.26); box(m - W - 0.16, m + W + 0.16, top - 0.45, top - 0.12, 0.3); box(m - W - 0.08, m + W + 0.08, top - 0.12, top, 0.34);
      box(m - 0.2, m + 0.2, top, top + 0.4, 0.3); box(m - 0.3, m + 0.3, top + 0.4, top + 1.05, 0.34); box(m - 0.24, m + 0.24, top + 1.05, top + 1.2, 0.3); box(m - 0.08, m + 0.08, top + 1.2, top + 1.5, 0.22);
      paint('#737d88'); for (const d of [-0.2, 0, 0.2]) flat(m + d - 0.025, m + d + 0.025, 0.8, top - 0.5, 0.205);
    }
    paint(arch.hex); for (const m of arch.at) for (let i = 0; i < N; i++) { const p = arc(m, arch.r, arch.y, i), q = arc(m, arch.r, arch.y, i + 1), s = arc(m, arch.r + 0.09, arch.y, i), v = arc(m, arch.r + 0.09, arch.y, i + 1); quad([s, v, q, p], 0.05); }
    paint(hex); for (const m of hang.at) { quad([[m - 0.75, hang.y], [m, hang.y - 0.3], [m, hang.y - 0.12], [m - 0.7, hang.y + 0.12]], 0.09); quad([[m, hang.y - 0.3], [m + 0.75, hang.y], [m + 0.7, hang.y + 0.12], [m, hang.y - 0.12]], 0.09); for (const s of [-0.75, 0.68]) flat(m + s, m + s + 0.07, hang.y - 0.4, hang.y + 0.12, 0.09); }
  },
  /** Half-round windows of radius `r` over the shops, their stones and a carved leaf between them, on heads of stone. */
  lunettes({ paint, pane, quad, box, flat }, { hex, at, r, y }, { foot }) {
    const P = (m, q, i) => [m + Math.cos((i / N) * Math.PI) * q, y + Math.sin((i / N) * Math.PI) * q];
    for (const m of at) {
      paint(hex); for (let i = 0; i < N; i++) quad([P(m, r, i), P(m, r + 0.14, i), P(m, r + 0.14, i + 1), P(m, r, i + 1)], 0.07);
      paint('#5b433a'); for (let i = 0; i < N; i++) quad([[m, y], P(m, r, i), P(m, r, i + 1), [m, y + 0.01]], 0.055);
      pane(m - r * 0.66, m + r * 0.66, y + 0.1, y + r * 0.7, 0.065);
      paint(hex); quad([[m - 0.16, y + r - 0.05], [m + 0.16, y + r - 0.05], [m + 0.3, y + r + 0.6], [m - 0.3, y + r + 0.6]], 0.2);
    }
    const step = at[1] - at[0];
    for (const m of [at[0] - step / 2, ...at.map((v) => v + step / 2)]) { paint(hex); box(m - 0.42, m + 0.42, foot, y - 0.35, 0.14); box(m - 0.75, m + 0.75, y - 0.35, y - 0.05, 0.28); flat(m - 0.22, m + 0.22, y + 0.55, y + 1.25, 0.08); }
  },
  /** A bay for the stairs that goes on above the eaves, with a high door in stone and one tall window under a small gable. */
  stairBay({ paint, pane, box, quad, flat }, { hex, stone, frame, sheet, at: m, w, top }, { foot, eaves }) {
    paint(hex); box(m - w / 2, m + w / 2, 4.6, top, 0.3, -2.6);
    paint(stone); box(m - w / 2, m + w / 2, foot, 4.6, 0.3); paint(frame); flat(m - 0.75, m + 0.75, foot, 3, 0.32); pane(m - 0.6, m + 0.6, 0.2, 2.85, 0.33);
    paint(stone); box(m - 1.1, m + 1.1, 3.1, 3.4, 0.5); quad([[m - 1, 3.4], [m + 1, 3.4], [m + 0.1, 4.3], [m - 0.1, 4.3]], 0.42);
    paint(frame); flat(m - 0.62, m + 0.62, 7.3, 10, 0.32); pane(m - 0.52, m + 0.52, 7.4, 9.9, 0.335); paint(frame); flat(m - 0.03, m + 0.03, 7.4, 9.9, 0.35);
    paint(stone); quad([[m - 0.9, 10.15], [m + 0.9, 10.15], [m + 0.05, 11.1], [m - 0.05, 11.1]], 0.36);
    paint(sheet); box(m - w / 2 - 0.15, m + w / 2 + 0.15, top, top + 0.2, 0.45, -2.6); box(m - w / 2 + 0.3, m + w / 2 - 0.3, top + 0.2, top + 0.75, 0.2, -2.6);
    paint(hex); box(m - w / 2 - 0.05, m + w / 2 + 0.05, eaves - 0.15, eaves + 0.05, 0.4);
  },
  /** A balcony of dark steel at one end of the wall, out past the corner: `at` 0 for the start, 1 for the end; `long` along the wall. */
  perch({ paint, box }, { hex, at, long, y }, { L }) {
    const a = at ? L - long : -0.9, b = at ? L + 0.9 : long;
    paint(hex); box(a, b, y - 0.22, y, 0.9); box(a, b, y + 0.98, y + 1.05, 0.9, 0.84);
    for (let i = 0, k = Math.round((b - a) / 0.5); i <= k; i++) { const u = a + ((b - a - 0.04) * i) / k; box(u, u + 0.04, y, y + 0.98, 0.89, 0.85); }
  },
};
