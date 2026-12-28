// Three places round Fässbergs by (T63): the timber yard on Jolengatan, x 0 to 50, z 6610 to 6672, the car park in the wood west of Eklanda, x 65 to 105, z 5740 to 5780, and a cairn on a hill, x 395 to 450, z 5745 to 5805.
// Traced on the aerial photo of 2021 that the City of Gothenburg gives away (CC0), metres, x east and z south, to about half a metre; all heights are guesses.
const TURN = -16, FILM = '#dcdcd3', PLANKS = '#c0ab86'; // degrees: the rows of the timber yard; packs in white film, and bare ones

export const TIMBER = [
  [27.2, 6619.5, 14, 3.2, 2.8, TURN], [42.4, 6623.2, 8, 2.6, 2.8, TURN], [45.6, 6646, 14, 2.2, 2.8, -82], [24.8, 6649.8, 14, 1.8, 2.2, TURN], [20.8, 6656.6, 8, 2.4, 1.8, TURN], [38.6, 6664.6, 8, 3.4, 1.8, TURN],
  [2.4, 6660, 24, 1.8, 1.5, 74],
];
export const BLOCKS = [
  [32, 6632.8, 17, 3.2, 1.8, TURN, FILM], [33.5, 6641.8, 18, 3.2, 2, TURN, FILM], [31.6, 6653.6, 20, 1.8, 2.2, TURN, FILM], [30.6, 6659.6, 9, 2.4, 1.6, TURN, PLANKS], [25, 6666.8, 17, 2.8, 1.8, TURN, FILM],
  [3.4, 6625.4, 7, 3, 1.6, TURN, '#a98f72'], [5.4, 6632.6, 9, 1.6, 1.4, TURN, PLANKS],
  ...[[11, 6672.6], [18.7, 6674.4], [27.8, 6677.4], [36.4, 6679.6]].map(([x, z]) => [x, z, 4, 1.9, 0.9, TURN, '#8d9290', 0.4]), // trailers for hire
];

const CAR_PARK = [[80.3, 5746.3], [92.9, 5740.7], [99.2, 5743.5], [104.2, 5749.1], [101.3, 5756.1], [102.1, 5770.2], [94.3, 5773], [85.9, 5767.3], [71.9, 5763.1], [69.8, 5758.9]];
export const GRAVEL = [[CAR_PARK]], PATHLESS = [CAR_PARK];
/** One car each: where it stands, and a point ahead of it. */
export const KERBS = [[82.8, 5751.6], [85.7, 5749.2], [88.2, 5747.7], [90, 5745.8], [92.8, 5745.2], [95.5, 5744.1], [78.2, 5758.2], [75.8, 5762.4], [85.2, 5776.5]].map(([x, z]) => [x, z, x + 1.2, z + 1.7, 1, 100]);

// The cairn on the hill in the wood, about 14 m across, and the bare rock round it.
const STONES_OF_CAIRN = ['#8b8880', '#9d9a92', '#77746d', '#a8a59c', '#69665f'], ROCK = ['#8a877f', '#918d84', '#7f7c75'];
const CAIRN = [421, 5762, 7.4, 7.2, 1.9, 0, STONES_OF_CAIRN];
const BARE = [[407, 5757, 7, 1.5, 100], [398, 5774, 9, 2.6, 75], [402, 5794, 7, 3.2, 100], [427, 5777, 7, 1.8, 30], [442, 5768, 4.4, 2.6, 20], [436, 5748, 2.8, 1.5, 30]]; // x, z, half length, half width, degrees
export const HEAPS = [CAIRN, ...BARE.map(([x, z, long, wide, turn]) => [x, z, long, wide, 0.3, turn, ROCK, 0])];
