// Where Trädgårdsföreningen lies, for its paths and lamps (docs/reference/tradgardsforeningen.md). No three.js or ctx: workers use this too.

// Between the moat, Slussgatan and Nya Allén: x, z pairs in m.
const GARDEN = [364, 214, 376, 183, 391, 162, 416, 144, 443, 127, 474, 107, 491, 86, 495, 69, 474, 24, 464, -2, 603, 0, 618, 1, 632, 11, 641, 23, 644, 172, 640, 186, 625, 218, 594, 283, 558, 288, 548, 276, 512, 306, 512, 366, 440, 414, 372, 372, 380, 347, 372, 276];
const ROSES = [ // the rose gardens: a web of narrow paths
  [545, 96, 549, 78, 583, 45, 608, 40, 620, 53, 614, 78, 572, 104, 556, 108], [573, 158, 584, 146, 612, 143, 626, 160, 622, 186, 594, 204, 575, 184],
];
const WIDE = 4, NARROW = 2; // m

const within = (r, x, z) => {
  let odd = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) odd = !odd;
  return odd;
};
export const inGarden = (x, z) => x > 364 && x < 644 && z > -2 && z < 414 && within(GARDEN, x, z);

const nearby = (x, y) => x > 3640 && x < 6440 && y < 20 && y > -4140; // dm, as in the data
/** Width in m of street s if it is a path in the garden, at least a third of it, else undefined. */
export function gardenPath({ c, p, br }) {
  const n = p.length;
  if ((c !== 'footway' && c !== 'path') || br || !(nearby(p[0], p[1]) || nearby(p[n - 2], p[n - 1]))) return undefined;
  let there = 0;
  for (let i = 0; i < n; i += 2) if (within(GARDEN, p[i] / 10, -p[i + 1] / 10)) there++;
  if (there < n / 6) return undefined;
  const m = 2 * (n >> 2), x = (p[m - 2] + p[m]) / 20, z = -(p[m - 1] + p[m + 1]) / 20; // the middle of its middle piece
  return ROSES.some((r) => within(r, x, z)) ? NARROW : WIDE;
}
