// Three places round Fässbergs by (T63): the timber yard on Jolengatan, x 0 to 50, z 6610 to 6672, the car park in the wood west of Eklanda, x 65 to 105, z 5740 to 5780, and a cairn on a hill, x 395 to 450, z 5745 to 5805.
// Traced on the aerial photo of 2021 that the City of Gothenburg gives away (CC0), metres, x east and z south, to about half a metre; all heights are guesses.
const TURN = -16, FILM = '#dcdcd3', PLANKS = '#c0ab86'; // degrees: the rows of the timber yard; packs in white film, and bare ones

export const TIMBER = [
  [27.2, 6619.5, 14, 3.2, 2.8, TURN], [42.4, 6623.2, 8, 2.6, 2.8, TURN], [45.6, 6646, 14, 2.2, 2.8, -82], [24.8, 6649.8, 14, 1.8, 2.2, TURN], [20.8, 6656.6, 8, 2.4, 1.8, TURN], [38.6, 6664.6, 8, 3.4, 1.8, TURN],
  [2.4, 6660, 24, 1.8, 1.5, 74],
];
/** A row of packs, about 4.5 m long each, with a gap between them; some have film of another make. */
const packs = (x, z, long, wide, tall, colour) => {
  const n = Math.round(long / 4.5), a = (TURN * Math.PI) / 180;
  return Array.from({ length: n }, (_, i) => { const u = ((i + 0.5) / n - 0.5) * long; return [x + u * Math.cos(a), z - u * Math.sin(a), long / n - 0.25, wide, tall - 0.3 * ((i * 2 + n) % 3), TURN, colour === FILM && i % 3 === 1 ? '#bcc3bd' : colour]; });
};
export const BLOCKS = [
  ...packs(32, 6632.8, 17, 3.2, 1.8, FILM), ...packs(33.5, 6641.8, 18, 3.2, 2, FILM), ...packs(31.6, 6653.6, 20, 1.8, 2.2, FILM), ...packs(30.6, 6659.6, 9, 2.4, 1.6, PLANKS), ...packs(25, 6666.8, 17, 2.8, 1.8, FILM),
  ...packs(3.4, 6625.4, 7, 3, 1.6, '#a98f72'), ...packs(5.4, 6632.6, 9, 1.6, 1.4, PLANKS),
  // trailers for hire: closed ones in white, and open ones
  ...[[9.8, 6672.9], [11.9, 6673.5], [17.3, 6675, 1], [19.3, 6675.4], [21.9, 6675.8, 1], [26.5, 6677.7], [28.8, 6678.3, 1], [33.8, 6679.2]].flatMap(([x, z, closed]) => [
    [x, z, 2.2, 1, 0.55, TURN + 90, '#3c3f41'], closed ? [x, z, 3, 1.5, 1.6, TURN + 90, '#dddfda', 0.45] : [x, z, 3, 1.5, 0.45, TURN + 90, '#8d9290', 0.45], [x - 0.6, z + 2.1, 1.3, 0.12, 0.1, TURN + 90, '#3c3f41', 0.4],
  ]),
];

const CAR_PARK = [[80.3, 5746.3], [92.9, 5740.7], [99.2, 5743.5], [104.2, 5749.1], [101.3, 5756.1], [102.1, 5770.2], [94.3, 5773], [85.9, 5767.3], [71.9, 5763.1], [69.8, 5758.9]];
const ROCK = [ // bare, round the cairn: flat, so that it follows the hill
  [[393.6, 5767.3], [398.6, 5768.2], [402.3, 5776.4], [401.4, 5783.6], [407.3, 5790.9], [409, 5803.6], [400, 5802.7], [397.7, 5794.5], [400, 5787.3], [396.4, 5779]],
  [[406.8, 5752.7], [408.6, 5753.6], [411.4, 5764.5], [409.5, 5771.8], [407.3, 5770], [407.7, 5761.8]],
  [[416.4, 5780.5], [420.9, 5779.1], [430, 5774.5], [434.5, 5773.6], [433.6, 5776.4], [426.4, 5780.9], [417.3, 5783.6], [415, 5790], [413.8, 5789]],
  [[443.6, 5765.5], [448.2, 5765.5], [448.2, 5772.7], [440.9, 5771.8], [438.2, 5768.2]], [[432.7, 5748.6], [438.2, 5745.5], [439.5, 5748.2], [433.6, 5750]],
];
/** The same outline with an edge as broken as that of rock. */
const broken = (ring) => ring.flatMap(([x, z], i) => {
  const [x1, z1] = ring[(i + 1) % ring.length], n = Math.ceil(Math.hypot(x1 - x, z1 - z) / 0.9);
  return Array.from({ length: n }, (_, k) => { const px = x + ((x1 - x) * k) / n, pz = z + ((z1 - z) * k) / n; return [px + 0.4 * Math.sin(px * 7.3 + pz * 11.9), pz + 0.4 * Math.sin(px * 13.1 - pz * 5.7)]; });
});
export const COURTS = [['#7f7a70', CAR_PARK], ...ROCK.map((ring) => ['#77756e', broken(ring)])], PATHLESS = [CAR_PARK];
/** One car each: where it stands, and a point ahead of it. */
export const KERBS = [[82.8, 5751.6], [85.7, 5749.2], [88.2, 5747.7], [90, 5745.8], [92.8, 5745.2], [95.5, 5744.1], [78.2, 5758.2], [75.8, 5762.4]].map(([x, z]) => [x, z, x + 1.2, z + 1.7, 1, 100]);

// The cairn on the hill in the wood, about 14 m across, of loose stones.
const GREYS = ['#6f6e6a', '#7f7e79', '#5c5b58', '#8b8a84', '#4e4d4a'], HIGH = 1.5;
const CAIRN = [[421, 5762, 6.8, 6.6, 0.7, 0, GREYS], [421, 5762, 7.1, 6.9, HIGH + 0.4, 0, GREYS, -0.4]]; // a low one within that stops a bike, and what fills it, with a foot that reaches down to where the hill falls away
const LOOSE = Array.from({ length: 300 }, (_, i) => { // the stones on it, evenly spread, as the seeds of a sunflower, a little higher in the south-east, down the hill
  const out = Math.sqrt((i + 0.5) / 300), angle = i * 2.4, luck = (i * 0.37) % 1;
  return [421 + 7.3 * out * Math.cos(angle), 5762 + 7.1 * out * Math.sin(angle), 0.4 + 0.35 * luck, 0.32 + 0.22 * ((i * 0.61) % 1), 0.3 + 0.15 * ((i * 0.23) % 1), i * 50, [GREYS[i % 5]], HIGH * (1 - out * out) + 0.12 + 0.35 * out * Math.max(0, Math.cos(angle - Math.PI / 4))];
});
export const HEAPS = [...CAIRN, ...LOOSE];
