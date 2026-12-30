// Pieces of front for Bifrost in Mölndal, drawn with the pens of wall-art.js after the photos of its inventory (docs/reference/bifrost.md).
import { hash01 } from '../../core/geo.js';

export const BIFROST = {
  /** A row of garages of the 1960s: roller doors between posts, a few beside each other in one of `cols`, then a few in the next, under a dark board along the roof. `top`: metres up to where they end, on a house with floors above them. */
  rowgates({ ux, uy, paint, flat, box }, { cols, post, board, every = 2.8, h = 2.05, top }, { ax, ay, L, eaves: roof, ground }) {
    const n = Math.max(1, Math.round(L / every)), bw = L / n, eaves = top ?? roof;
    let k = 0;
    paint(post); flat(0, L, Math.min(ground(0), ground(1)) - 0.3, eaves, 0.02);
    for (let i = 0; i < n; i++) {
      const a = i * bw, y = ground((a + bw / 2) / L) - 0.05;
      if (i && hash01(Math.round(ax + ux * a) * 7 + Math.round(ay + uy * a) * 13) < 0.4) k = (k + 1) % cols.length;
      paint(cols[k]); flat(a + 0.16, a + bw - 0.16, y, y + h, 0.03);
      paint('#4d4a46'); for (const s of [0.25, 0.5, 0.75]) flat(a + 0.16, a + bw - 0.16, y + h * s, y + h * s + 0.015, 0.035);
      paint(post); flat(a - (i ? 0.16 : 0), a + 0.16, y, eaves, 0.05);
    }
    paint(post); flat(L - 0.16, L, ground(1) - 0.05, eaves, 0.05);
    if (board) { paint(board); box(0, L, h + 0.05, eaves + 0.05, 0.12); }
  },
};
