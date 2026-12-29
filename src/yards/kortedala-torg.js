// The paving of Kortedala torg (T68), for far-yards.js: two bands of reddish stone that wind round three beds in the street for walking and on into the square, rings, a small garden with a fountain.
// Traced off the city's aerial photo of 2025, to about half a metre; the height of the low walls is a guess. docs/reference/kortedala.md
const RED = '#7f5b50', EDGE = '#77767a', GREY = '#97918a', BED = '#5d6040';

/** Along `line`, `wide` metres across: an outline. */
export function band(line, wide) {
  const side = (s) => line.map(([x, z], i) => {
    const [x0, z0] = line[Math.max(0, i - 1)], [x1, z1] = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(x1 - x0, z1 - z0);
    return [x + ((z1 - z0) / l) * s, z - ((x1 - x0) / l) * s];
  });
  return [...side(wide / 2), ...side(-wide / 2).reverse()];
}
const disc = (x, z, r) => Array.from({ length: 24 }, (_, i) => [x + r * Math.sin((i * Math.PI) / 12), z + r * Math.cos((i * Math.PI) / 12)]);

/** The middle of the bed between the two rows of cars west of the shops. */
const HEDGE = [[3814, -4967], [3811.3, -4954], [3806.2, -4925.5]];

/** Four layers, each over the one before: [colour, outline]. */
export const PATTERN = [[
  [RED, [[3863.9, -5013.0], [3868.5, -5008.7], [3877.5, -5007.6], [3886.6, -5009.4], [3893.4, -5005.6], [3899.6, -5005.6], [3901.3, -5011.9], [3895.7, -5016.4], [3884.3, -5023.2], [3873.0, -5027.2], [3871.9, -5023.2], [3871.3, -5015.3], [3868.5, -5015.3]]],
  [RED, band([[3870.9, -4974.2], [3879.8, -4971.1], [3890.0, -4968.2], [3896.2, -4975.6], [3894.5, -4985.8], [3892.0, -4994.9], [3894.8, -5001.7], [3898.2, -5007.9]], 7)], [RED, band([[3856.6, -4907.0], [3854.3, -4899.7], [3851.7, -4889.5], [3848.6, -4881.5]], 4)],
  [RED, disc(3842.4, -4904.4, 8)], [RED, disc(3848.1, -4879.8, 8)],
], [
  [EDGE, disc(3877.5, -5015.5, 6.2)], [EDGE, disc(3896.8, -5009.4, 3.9)], [EDGE, disc(3867.6, -5022.1, 3.9)], [GREY, disc(3842.4, -4904.4, 4.8)], [EDGE, disc(3848.1, -4879.8, 5)],
  ['#7d7672', [[3870.2, -5005.0], [3889.5, -5001.2], [3883.5, -4977.1], [3864.2, -4980.3]]],
  ['#c4baa2', [[3920.6, -4993.5], [3913.8, -4994.0], [3907.6, -4986.9], [3904.2, -4979.0], [3902.7, -4972.0], [3906.4, -4971.1], [3908.7, -4977.9], [3912.7, -4985.2], [3918.3, -4990.9]]], ['#a2958a', [[3920.8, -4992.6], [3923.4, -4991.5], [3923.4, -4984.7], [3931.9, -4981.8], [3929.7, -4975.6], [3916.6, -4960.3], [3907.6, -4962.0], [3906.9, -4971.1], [3909.0, -4977.6], [3912.9, -4984.9], [3918.6, -4990.6]]],
], [
  [GREY, disc(3877.5, -5015.5, 5.6)], [GREY, disc(3896.8, -5009.4, 3.4)], [GREY, disc(3867.6, -5022.1, 3.4)], ['#b9b2a2', disc(3842.4, -4904.4, 3)],
], [ // what grows, without slabs
  [BED, band(HEDGE, 0.7)], // between the two rows of cars west of the shops
  ['#5c7a3e', [[3872.4, -4991.3], [3885.1, -4989.1], [3882.9, -4977.4], [3870.9, -4979.6]]],
]];
/** x, z, radius, height and what is in it, as BEDS in far-yards-plan.js: the fountain. */
export const BASIN = [3882.5, -4994.8, 3.1, 0.45, '#7b8f92'];
/** The low walls round the seats between the beds, as BLOCKS there. */
export const WALLS = [ // first the shelter for bicycles at the car park: a wall down the middle, and a roof to each side
  [3816.7, -4958.5, 12, 0.12, 2.2, 80, '#7d8587'], [3815.5, -4958.7, 12.4, 2.1, 0.08, 80, '#8b9699', 2.2], [3817.9, -4958.3, 12.4, 2.1, 0.08, 80, '#8b9699', 2.2],
];
for (const [i, [x1, z1]] of HEDGE.slice(1).entries()) { // its kerb, in short pieces that follow the ground
  const [x0, z0] = HEDGE[i], long = Math.hypot(x1 - x0, z1 - z0), n = Math.round(long / 1.5), turn = (Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI;
  for (let k = 0; k < n; k++) WALLS.push([x0 + ((x1 - x0) * (k + 0.5)) / n, z0 + ((z1 - z0) * (k + 0.5)) / n, long / n, 0.95, 0.12, turn, '#96938c']);
}

// Where the bands cross, from the square to the south; and how far along each bed its round seat lies.
const CROSSINGS = [[3870.9, -4974.2], [3866.3, -4951.3], [3861.5, -4929.5], [3856.6, -4907.0]], SEATS = [0.5, 0.5, 0.6];
/** The outlines of the raised halves of the beds: from the pointed end to the round seat along one side, and back along the other. */
export const HALVES = [];
const WIDE = 4.6, BAND = 3.8, PLANTED = 3, SEAT = 2.5, STEPS = 16; // m: half a dark lens, a red band, half a bed, the radius of a seat
for (const [k, seat] of SEATS.entries()) {
  const [[x0, z0], [x1, z1]] = [CROSSINGS[k], CROSSINGS[k + 1]], long = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / long, ez = (z1 - z0) / long;
  const at = (s, v) => [x0 + ex * s - ez * v, z0 + ez * s + ex * v], swell = (s) => Math.sin((Math.PI * s) / long);
  const edge = (from, to, v) => Array.from({ length: STEPS + 1 }, (_, i) => { const s = from + ((to - from) * i) / STEPS; return at(s, v(s)); });
  const lens = (from, to, half) => [...edge(from, to, (s) => half * swell(s)), ...edge(to, from, (s) => -half * swell(s)).slice(from ? 0 : 1, from ? undefined : -1)];
  for (const s of [1, -1]) PATTERN[0].push([RED, [...edge(0, long, (u) => s * WIDE * swell(u)), ...edge(long, 0, (u) => s * (WIDE * swell(u) + BAND * 0.85))]]);
  PATTERN[1].push([EDGE, lens(0, long, WIDE)]);
  const mid = seat * long, [x, z] = at(mid, 0);
  PATTERN[2].push([GREY, disc(x, z, SEAT - 0.1)]);
  const halves = [lens(3, mid - SEAT, PLANTED), lens(mid + SEAT, long - 3, PLANTED)];
  HALVES.push(...halves); PATTERN[3].push(...halves.map((ring) => [BED, ring]));
  for (const s of [0, Math.PI]) for (const turn of [-0.7, 0, 0.7]) {
    const a = Math.atan2(ex, ez) + s + turn, r = turn ? SEAT : SEAT - 0.33; // the middle one stands before the end wall of the bed
    WALLS.push([x + Math.sin(a) * r, z + Math.cos(a) * r, 1.8, 0.35, 0.42, (a * 180) / Math.PI, '#8b8780']);
  }
}
