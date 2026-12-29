// Juvelgatan's four rows of seven homes (districts/tynnered.js), off the city's aerial photo of 2025: behind each home, on the west, a patio of pale slabs between the house and its shed, and between
// two patios, in line with the shed's north wall, a fence where the city's survey has one; its shadow on the photo is as long as the shed's, so it is as high. That it is of boards, its colour, and the posts of the three white roofs are a guess.
import { boards } from '../yard-things.js';

/** For each row: the ends of its western wall, north first (m); how far down it the first shed begins, and from one to the next; the homes with a fence on their north side, 7: south of the last;
 * those with a roof over the patio, and one with a garden in its place. Its strip is in OWN_FENCES of pipeline/plot_edges.py, so that no other fence stands here. */
const ROWS_OF_HOMES = [
  { from: [-4227.7, 6302.4], to: [-4204.9, 6340.7], first: -0.05, step: 6.32, fences: [0, 6], roofs: [4, 6] },
  { from: [-4255, 6318.2], to: [-4232.6, 6356.6], first: 0, step: 6.31, fences: [1, 6], roofs: [] },
  { from: [-4282, 6333.8], to: [-4260, 6372.4], first: 0.1, step: 6.31, fences: [1, 6], roofs: [0], garden: 6 },
  { from: [-4309.6, 6349.3], to: [-4287.4, 6387.9], first: 0.65, step: 6.26, fences: [1, 7], roofs: [] },
];
const SLABS = ['#aaa294', '#a29a8e', '#b0a998', '#a8998c'], BOARDS = '#d3cfc3', ROOF = '#e4e4df';
const DEEP = 5.8, BACK = 9.4, LANE = 11.3, TALL = 1.9; // m from the house to the shed, from the house to the back of the sheds and to the lane there, which begins at their walls, and the height of the fences

export const YARDS = [], PAVED = [], BLOCKS = [];
for (const [row, { from: [x, z], to, first, step, fences, roofs, garden }] of ROWS_OF_HOMES.entries()) {
  const long = Math.hypot(to[0] - x, to[1] - z), c = (to[0] - x) / long, s = (to[1] - z) / long, turn = (Math.atan2(-s, c) * 180) / Math.PI;
  /** Metres down the row from its northern end, and out from its wall to the west. */
  const at = (u, w) => [x + u * c - w * s, z + u * s + w * c], oblong = (u0, w0, u1, w1) => [at(u0, w0), at(u1, w0), at(u1, w1), at(u0, w1)];
  const start = (k) => first + k * step; // where home k begins
  for (let k = fences[0]; k <= fences[1]; k++) BLOCKS.push(...boards(BOARDS, TALL, 0.1, [at(start(k), 0), at(start(k), DEEP + 0.2)]));
  YARDS.push([oblong(first, BACK, start(7) - 0.3, LANE)]);
  for (let k = 0; k < 7; k++) {
    if (k === garden) continue;
    const u = start(k);
    PAVED.push([SLABS[(k * 3 + row) % SLABS.length], oblong(u + 0.05, 0, u + step - 0.05, DEEP)]);
    YARDS.push([oblong(u, 0, u + step, BACK)]); // the way in between two sheds; on under the patio, so that far-yards.js lays each as high as the next
    if (roofs.includes(k)) BLOCKS.push([...at(u + step / 2, 1.35), step - 0.7, 2.6, 0.08, turn, ROOF, 2.35], ...[0.5, step - 0.5].map((v) => [...at(u + v, 2.5), 0.09, 0.09, 2.36, turn, ROOF]));
  }
}
