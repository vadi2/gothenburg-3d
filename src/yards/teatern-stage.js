// West of Stora Teatern, where an open-air stage stood until about 2024: its floor of boards and the curved benches round it. Off the city's aerial photos of 2021 and 2025 (CC0), to about half a metre;
// what the benches look like from the side is a guess (docs/reference/moat-boat-and-the-book.md). x east and z south in metres. features/teatern-stage.js builds them.
import { OVER_PATH } from './over-path.js';

export const FLOOR = [[204, 496], [211, 491], [215.3, 500.5], [208.3, 505.5]];
/** For BESIDE in features/pitches.js: the ground under the boards, which bikes and people stand on; the boards lie just on top. */
export const STAGE_GROUND = [['gravel', FLOOR, null, OVER_PATH]];
/** Each bench as the line along its middle. */
export const CURVED_BENCHES = [
  [[208.8, 487.8], [210.6, 486.9], [212.4, 486.3], [214.2, 486.1], [216, 486.2]],
  [[201.2, 499.4], [201.7, 497.8], [202.5, 496.2], [203.4, 494.9]],
  [[198.3, 508], [199.3, 506.2], [200.1, 504.3], [200.7, 502.6]],
  [[195.8, 512.6], [196.2, 510.9], [196.8, 509.3]],
];

const BOARD = 0.24, PIECE = 0.6, ABOVE = OVER_PATH / 10 + 0.06; // m; the last: clear of the gravel, which keeps to the ground within 3 cm
/** The boards in short pieces that follow the ground, as the gravel under them does: { p, q, top: height at p and at q, roll: slope across it, wide, row }. */
export function stageBoards(heightAt) {
  const [a, b, c, d] = FLOOR, between = ([px, pz], [qx, qz], t) => [px + (qx - px) * t, pz + (qz - pz) * t];
  const along = Math.hypot(d[0] - a[0], d[1] - a[1]), rows = Math.round(along / BOARD), wide = along / rows, out = [];
  for (let row = 0; row < rows; row++) {
    const from = between(a, d, (row + 0.5) / rows), to = between(b, c, (row + 0.5) / rows), n = Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / PIECE);
    for (let i = 0; i < n; i++) {
      const p = between(from, to, i / n), q = between(from, to, (i + 1) / n), len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const side = [(q[1] - p[1]) / len * wide / 2, (p[0] - q[0]) / len * wide / 2], mid = between(p, q, 0.5); // half a board to its left
      const roll = Math.atan2(heightAt(mid[0] + side[0], mid[1] + side[1]) - heightAt(mid[0] - side[0], mid[1] - side[1]), wide);
      out.push({ p, q, top: [heightAt(...p) + ABOVE, heightAt(...q) + ABOVE], roll, wide: wide - 0.012, row });
    }
  }
  return out;
}
