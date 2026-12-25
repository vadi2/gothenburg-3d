// Pieces of front for kvarteret Opalen, drawn with the pens of wall-art.js: walls of window bands between brick, and the panelled front of the hotel.
const IRON = '#34383c';

export const OPALEN = {
  /** Floors of `fh` metres from the ground up to `top` or the eaves, in fields along the wall: `fields`: [from, to, 1 for balconies set into the wall]. Every floor has a band `sill` metres high in `panel`
   * (without one the brick of the house) and windows above it, a wide one beside a narrow one; from the height `from` up the bands are in `upper`. `fins`: middles of upright strips of brick; `door`: middle of the entrance,
   * under a white canopy; `awning`: colour of the blinds over every other floor. All of it ends `board` metres below the eaves, under the edge of the roof. */
  banded({ paint, flat, pane, box }, { fields, panel, sill = 1.15, fh, from = Infinity, upper, fins = [], fin = '#80574a', frame = '#c9c8c0', rail = '#b3aea2', door, awning, board = 0.52 }, { L, eaves, foot }) {
    const n = Math.round(eaves / fh), h = eaves / n;
    for (const [a, b, open] of fields) for (let k = 0; k < n; k++) {
      const y = k * h, y0 = y + sill, y1 = y + h - (k === n - 1 ? board : 0.12), col = y >= from ? upper : panel;
      if (!k) { paint('#4b4c4b'); flat(a, b, foot, y0, 0.03); }
      else if (col && !open) { paint(col); flat(a, b, y, y0, 0.04); }
      if (open && k) { // a dark room behind a parapet of concrete
        paint('#2e2c2a'); flat(a, b, y, y + h - 0.15, 0.03); pane(a + 0.25, a + (b - a) * 0.6, y + 0.1, y1 - 0.2, 0.045);
        paint(rail); box(a, b, y - 0.12, y + 0.92, 0.45); paint(IRON); box(a, b, y + 1.02, y + 1.07, 0.43, 0.38);
        continue;
      }
      paint(frame); flat(a, b, y0, y1, 0.05);
      const m = Math.max(1, Math.round((b - a) / 3.5)), w = (b - a) / m;
      for (let i = 0; i < m; i++) { const u = a + i * w, c = u + w * 0.7; pane(u + 0.06, c - 0.04, y0 + 0.06, y1 - 0.06, 0.065); pane(c + 0.04, u + w - 0.06, y0 + 0.06, y1 - 0.06, 0.065); }
      if (awning && k % 2) { paint(awning); box(a, b, y1 - 0.55, y1, 0.5); }
    }
    paint(fin); for (const m of fins) box(Math.max(0, m - 0.2), Math.min(L, m + 0.2), foot, eaves - board, 0.28);
    if (door) {
      paint('#d6d5d0'); flat(door - 1, door + 1, foot, 2.35, 0.08); for (const s of [-0.92, 0.04]) pane(door + s, door + s + 0.88, foot + 0.1, 2.25, 0.09);
      paint('#d6d5d0'); box(door - 1.7, door + 1.7, 2.5, 2.75, 1.6);
    }
  },
  /** The hotel: pale panels in a close grid with a small dark window in every fourth one, up to `split` metres; above that glass between pale bars, over a dark band. `closed`: no windows, grey, with one thin upright strip of glass at that part of its length. */
  panelled({ paint, flat, pane }, { hex, joint, split, floors, upper, closed, glass, grey }, { L, eaves, foot }) {
    if (closed) {
      paint(grey); flat(0, L, foot, eaves, 0.02);
      paint('#7d8184'); for (let u = 1.65; u < L - 0.5; u += 1.65) flat(u - 0.025, u + 0.025, foot, eaves, 0.03); for (let y = 2.8; y < eaves; y += 2.8) flat(0, L, y - 0.025, y + 0.025, 0.03);
      const m = L * closed; paint('#cfd2d2'); flat(m - 0.75, m + 0.75, 3, split + 1, 0.04); for (let y = 3.1; y + 1.3 < split + 1; y += 1.4) pane(m - 0.65, m + 0.65, y, y + 1.3, 0.055);
      return;
    }
    const n = Math.max(1, Math.round(L / 3.3)), w = L / n, low = 3.1, fh = (split - low) / floors, up = (eaves - split - 0.9) / upper;
    paint(hex); flat(0, L, foot, split, 0.02);
    paint(joint); for (let i = 1; i < 2 * n; i++) flat((i * w) / 2 - 0.03, (i * w) / 2 + 0.03, low, split, 0.03); for (let k = 0; k <= 2 * floors; k++) { const y = low + (k * fh) / 2; flat(0, L, y - 0.03, y + 0.03, 0.03); }
    for (let i = 0; i < n; i++) {
      pane(i * w + 0.2, (i + 1) * w - 0.2, 0.4, 2.8, 0.05);
      for (let k = 0; k < floors; k++) { const u = (i + 0.25) * w, y = low + k * fh + fh * 0.75; paint('#5a5d5f'); flat(u - 0.63, u + 0.63, y - 0.5, y + 0.5, 0.04); pane(u - 0.55, u + 0.55, y - 0.42, y + 0.42, 0.055); }
    }
    paint(glass); flat(0, L, split, eaves, 0.02);
    for (let k = 0; k < upper; k++) for (let i = 0; i < n; i++) { const y = split + 0.9 + k * up; pane(i * w, (i + 1) * w, y + 0.75, Math.min(y + up, eaves - 0.42), 0.03, '#5d7685'); }
    paint(hex); for (let i = 0; i <= 2 * n; i++) { const u = Math.min(L - 0.04, Math.max(0.04, (i * w) / 2)); flat(u - 0.04, u + 0.04, split + 0.9, eaves - 0.42, 0.05); }
    for (let k = 0; k < upper; k++) { const y = split + 0.9 + k * up; flat(0, L, y - 0.05, y + 0.05, 0.055); flat(0, L, y + 0.7, y + 0.76, 0.055); }
  },
};
