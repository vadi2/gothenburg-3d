// The ends of Banérsgatan 6, drawn with the pens of wall-art.js: docs/reference/banersgatan-kilsgatan.md.

const RIB = 0.3, FOOT = '#6d4038', FRAME = '#654037';

export const BANERS = {
  /** A whole blind end in upright ribs of sheet, up to the ridge of a roof that rises `pitch` a metre, on a painted foot, with the outline of a panel on it. */
  sheetGable({ paint, flat, quad, box }, { hex, pitch }, { L, eaves, foot }) {
    const top = (u) => eaves - 0.02 + Math.min(u, L - u) * pitch, n = 2 * Math.round(L / RIB / 2), w = L / n; // even: one rib ends under the ridge
    paint(FOOT); box(0, L, foot, 0.5, 0.05);
    paint(hex); for (let i = 0; i < n; i++) { const a = i * w, b = a + w; quad([[a, 0.5], [b, 0.5], [b, top(b)], [a, top(a)]], 0.03); }
    paint(FRAME); for (let i = 0; i < n; i++) flat(i * w, i * w + 0.07, 0.5, Math.min(top(i * w), top(i * w + 0.07)), 0.036);
    const [a, b, y0, y1] = [L * 0.3, L * 0.7, 1.4, eaves - 0.6];
    for (const [u0, u1, v0, v1] of [[a, b, y0, y0 + 0.1], [a, b, y1 - 0.1, y1], [a, a + 0.1, y0, y1], [b - 0.1, b, y0, y1]]) box(u0, u1, v0, v1, 0.09);
  },
};
