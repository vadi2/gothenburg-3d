// Pieces of front for ./kapellplatsen.js, drawn with the pens of wall-art.js; metres along the wall, from its left end as seen from the street, and up from its foot.
import { VARNAMO } from './varnamo-art.js';

const STEPS = 7; // round half a column

export const KAPELL = {
  /** The `rows` of varnamo-art.js for walls of any length: a row without `at` has a window every `every` metres. */
  evenrows(pens, { every, rows, ...o }, w) {
    const n = Math.max(1, Math.round(w.L / every)), at = Array.from({ length: n }, (_, i) => ((i + 0.5) * w.L) / n);
    VARNAMO.rows(pens, { ...o, rows: rows.map((r) => ({ at, ...r })) }, w);
  },
  /** Half columns `r` thick from `from` to `top` metres up, `at`: their middles; a round slab on top of each. */
  halfcolumns({ paint, t, at: put, nx, ny }, { hex, at, r, from, top }) {
    const ux = -ny, uy = nx;
    const drum = (m, y0, y1, a, b) => {
      for (let i = 0; i < STEPS; i++) {
        const p = Math.PI * (1 - i / STEPS), q = Math.PI * (1 - (i + 1) / STEPS), c = Math.cos((p + q) / 2), s = Math.sin((p + q) / 2);
        t.setNormal(ux * c + nx * s, 0, -(uy * c + ny * s));
        put(m + Math.cos(p) * a, y0, Math.sin(p) * a); put(m + Math.cos(q) * a, y0, Math.sin(q) * a); put(m + Math.cos(q) * b, y1, Math.sin(q) * b); put(m + Math.cos(p) * b, y1, Math.sin(p) * b); t.quad();
      }
    };
    paint(hex);
    for (const m of at) { drum(m, from, from + 0.25, r * 1.15, r * 1.15); drum(m, from + 0.25, top - 0.55, r, r * 0.86); drum(m, top - 0.55, top - 0.3, r * 0.86, r * 1.5); drum(m, top - 0.3, top, r * 1.5, r * 1.5); }
  },
  /** An attic of sheet above the eaves over a part of the wall: `at`: [from, to], `h` high and `deep` metres back, with sunk panels in `dark`; `soffit`: the beam under it, [hex, height]. */
  sheetattic({ paint, box, flat, back }, { hex, dark, at: [a, b], h, deep, panels, soffit }, { eaves }) {
    paint(soffit[0]); box(a, b, eaves - soffit[1], eaves, 0.5);
    paint(hex); box(a - 0.2, b + 0.2, eaves, eaves + 0.3, 0.6); box(a, b, eaves + 0.3, eaves + h, 0.3, -deep); box(a - 0.15, b + 0.15, eaves + h, eaves + h + 0.12, 0.45, -deep);
    back([[b, eaves], [a, eaves], [a, eaves + h], [b, eaves + h]], -deep);
    paint(dark); const w = (b - a) / panels; for (let i = 0; i < panels; i++) flat(a + i * w + 0.2, a + (i + 1) * w - 0.2, eaves + 0.6, eaves + h - 0.25, 0.32);
  },
  /** A cut-off pyramid of slate on the eaves, `w` wide at the foot and `top` above, `rise` high, a dormer with a round top in front and an iron crest round the edge; `m`: its middle. */
  slatetower({ paint, pane, box, flat, t, at: put, nx, ny }, { hex, trim, iron, m, w, top, rise, side }, { eaves }) {
    const y = eaves, z = eaves + rise, a = m - w / 2, b = m + w / 2, i = (w - top) / 2, f = 0.15, g = f - w, ux = -ny, uy = nx, l = Math.hypot(rise, i), up = i / l, away = rise / l;
    const face = (e, n, p) => { t.setNormal(e * away, up, -n * away); for (const c of p) put(...c); t.quad(); };
    paint(hex);
    face(nx, ny, [[a, y, f], [b, y, f], [b - i, z, f - i], [a + i, z, f - i]]);
    face(-nx, -ny, [[b, y, g], [a, y, g], [a + i, z, g + i], [b - i, z, g + i]]);
    face(-ux, -uy, [[a, y, g], [a, y, f], [a + i, z, f - i], [a + i, z, g + i]]);
    face(ux, uy, [[b, y, f], [b, y, g], [b - i, z, g + i], [b - i, z, f - i]]);
    t.setNormal(0, 1, 0); put(a + i, z, f - i); put(b - i, z, f - i); put(b - i, z, g + i); put(a + i, z, g + i); t.quad();
    // The crest: posts and two rails, thin boxes on the edge of the top.
    const A = a + i, B = b - i, F = f - i, G = g + i, c = 0.03;
    paint(iron);
    for (const h of [0.12, 0.55]) { box(A, B, z + h, z + h + 0.05, F + c, F - c); box(A, B, z + h, z + h + 0.05, G + c, G - c); for (const u of [A, B]) box(u - c, u + c, z + h, z + h + 0.05, F, G); }
    for (let k = 0; k <= 6; k++) { const s = k / 6, tall = k % 6 ? 0.85 : 1.5; for (const o of [F, G]) box(A + (B - A) * s - c, A + (B - A) * s + c, z, z + tall, o + c, o - c); if (k % 6) for (const u of [A, B]) box(u - c, u + c, z, z + tall, F + (G - F) * s + c, F + (G - F) * s - c); }
    if (side) return;
    const d = 0.62, o = f + 0.05; // the dormer
    paint(trim); box(m - d, m + d, y + 0.25, y + 1.55, o, o - 1.2); for (let k = 0; k < 4; k++) { const r = d * Math.sqrt(1 - ((k + 0.5) / 4) ** 2); box(m - r, m + r, y + 1.55 + (k * d) / 4, y + 1.55 + ((k + 1) * d) / 4, o, o - 1.6); }
    pane(m - 0.4, m + 0.4, y + 0.42, y + 1.62, o + 0.015);
    paint(iron); flat(m - 0.02, m + 0.02, y + 0.42, y + 1.62, o + 0.03);
  },
};
