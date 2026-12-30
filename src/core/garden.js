// Where Trädgårdsföreningen and Seminarieparken lie, for their paths, lamps and benches (docs/reference: tradgardsforeningen.md,
// playgrounds-and-small-places.md), and where else gravel is of the garden's stone. No three.js or ctx: workers use this too.

// Between the moat, Slussgatan and Nya Allén: x, z pairs in m.
const GARDEN = [364, 214, 376, 183, 391, 162, 416, 144, 443, 127, 474, 107, 491, 86, 495, 69, 474, 24, 464, -2, 603, 0, 618, 1, 632, 11, 641, 23, 644, 172, 640, 186, 625, 218, 594, 283, 558, 288, 548, 276, 512, 306, 512, 366, 440, 414, 372, 372, 380, 347, 372, 276];
const ROSES = [ // narrow paths: a web of them in the rose gardens, and those in and beside the playground and by the villa, cut through the lawn
  [545, 96, 549, 78, 583, 45, 608, 40, 620, 53, 614, 78, 572, 104, 556, 108], [573, 158, 584, 146, 612, 143, 626, 160, 622, 186, 594, 204, 575, 184],
  [584, 118, 620, 94, 626, 98, 620, 129, 604, 134, 595, 136], // the thicket behind the greenhouse
  [560, 104.6, 571, 100, 579, 112, 570, 121], // the small hedged garden before the greenhouse, and the way round it
  [436, 280, 479, 280, 479, 345, 436, 345],
  [521, 124, 541, 107, 545, 111, 525, 127], // the lane along the director's villa
];
const WIDE = 4, NARROW = 2, BETWEEN_BEDS = 1.5; // m; the last in the two rose gardens, the thicket and the hedged garden, off the photo of 2021. pipeline/garden_yard.py lays the beds beside these

const within = (r, x, z) => {
  let odd = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) odd = !odd;
  return odd;
};
export const inGarden = (x, z) => x > 364 && x < 644 && z > -2 && z < 414 && within(GARDEN, x, z);
// Where gravel yards are of the garden's pink-grey stone, besides the garden and the entrance park: from x to x, from z to z.
const PINK = [
  [685, 825, 650, 770], // the southern end of Heden, on the playground and in the preschool's yard
  [650, 790, 376, 506], // the northern field there
  [186, 258, 440, 562], // round Stora Teatern
  [333, 376, 1110, 1172], // before the tower of Vasakyrkan
  [-326, -270, 928, 1024], // Haga park, not the playground east of it
  [1037, 1103, -302, -236], // Odinsplatsen
  [-1914, -1744, 2822, 3054], [-1783, -1714, 2010, 2082], // in the west of Slottsskogen: the big gravel field, and the dog park
];
export const pinkGravel = (x, z) => inGarden(x, z) || atEntrance(x, z) || PINK.some(([west, east, north, south]) => x > west && x < east && z > north && z < south);

/** The entrance park of Slottsskogsvallen: its outline is that of its paths and gravel, see pipeline/small_parks.py. */
const atEntrance = (x, z) => x > -1692 && x < -1560 && z > 3044 && z < 3192;

const nearby = (x, y) => x > 3640 && x < 6440 && y < 20 && y > -4140; // dm, as in the data
/** Width in m of street s if it is a path in the garden, at least a third of it, else undefined. */
export function gardenPath({ c, p, br, s }) {
  const n = p.length;
  if (c === 'footway' && s !== 1 && !br && atEntrance(p[0] / 10, -p[1] / 10) && atEntrance(p[n - 2] / 10, -p[n - 1] / 10)) return WIDE;
  if ((c !== 'footway' && c !== 'path') || br || !(nearby(p[0], p[1]) || nearby(p[n - 2], p[n - 1]))) return undefined;
  let there = 0;
  for (let i = 0; i < n; i += 2) if (within(GARDEN, p[i] / 10, -p[i + 1] / 10)) there++;
  if (there < n / 6) return undefined;
  const m = 2 * (n >> 2), x = (p[m - 2] + p[m]) / 20, z = -(p[m - 1] + p[m + 1]) / 20; // the middle of its middle piece
  const i = ROSES.findIndex((r) => within(r, x, z));
  return i < 0 ? WIDE : i < 4 ? BETWEEN_BEDS : NARROW;
}

/** Seminarieparken, up to the foot of the seminary's hill. */
const SEMINARY = [-711, 1709, -673, 1716, -646, 1723, -645, 1731, -662, 1757, -676, 1784, -692, 1786, -712, 1798, -722, 1797, -756, 1776, -741, 1752];
export const inSeminaryPark = (x, z) => x > -756 && x < -645 && z > 1709 && z < 1798 && within(SEMINARY, x, z);
/** The flat granite along both sides of its paths, m. Path and stone together are as wide as the gaps between the mapped lawns. */
export const EDGING = 0.18;
const GRAVEL = 2.5;
/** Width in m of the gravel of street s if it is a path in Seminarieparken, half of it at least, and not mapped as asphalt or slabs, else undefined. */
export function seminaryPath({ c, p, br, s }) {
  if ((s && s !== 3) || c !== 'footway' || br || !(p[0] > -7560 && p[0] < -6450 && p[1] < -17090 && p[1] > -17980)) return undefined;
  let there = 0;
  for (let i = 0; i < p.length; i += 2) if (inSeminaryPark(p[i] / 10, -p[i + 1] / 10)) there++;
  return there >= p.length / 4 ? GRAVEL : undefined;
}

const WALKS = [[-14170, -25170, -13750, -24740], [-12620, -19970, -11970, -19140]]; // dm: round the ponies' ring, and Plikta
/** Is street s a walk of pale gravel at one of these places in Slottsskogen (yards/slottsskogen-ground.js), with sharp sides? By its points: the one past Plikta is pale as far as the park's entrance in the north. */
export const openWalk = ({ c, p, s }) => c === 'footway' && !s && WALKS.some(([w, so, e, n]) => p.filter((x, i) => i % 2 === 0 && x > w && x < e && p[i + 1] > so && p[i + 1] < n).length > p.length / 4);
