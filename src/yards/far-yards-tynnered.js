// What lies and stands between the houses of northern Tynnered (T70), for far-yards.js: play courts, pitches, bays with cars, also on the two parking decks, a pergola and play things.
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south, formats as in far-yards-plan.js. How many bays had a car is counted; which ones, heights and most sorts of play things are a guess.
// The asphalt: far-yards-tynnered-ground.js. The pitches: far/tynnered-pitches.js. The houses: src/buildings/districts/tynnered.js.

const SAND = '#b99a6c', GRIT = '#a08674', SLAB = '#b3aa9a', RUBBER = '#5f8068', RIM = '#a9776f', WOOD = '#8b7a64';
/** An oval: its middle and half its width and length. */
const oval = (x, z, a, b) => Array.from({ length: 24 }, (_, i) => [x + a * Math.cos(i * Math.PI / 12), z + b * Math.sin(i * Math.PI / 12)].map((v) => Math.round(v * 10) / 10));

export const TYNNERED_COURTS = [
  // Smyckegården: the slabs of its yard round an oval of sand, and of the one between the two eastern houses
  [SLAB, [[-4426.7, 6273.3], [-4416.7, 6260], [-4406.7, 6251.7], [-4396.7, 6255], [-4393.3, 6261.7], [-4383.3, 6265], [-4400, 6283.3], [-4402.5, 6286.7], [-4420, 6276.7]], oval(-4408, 6268, 3.5, 7)],
  [SAND, oval(-4408, 6268, 3.5, 7)],
  [SLAB, [[-4391, 6222], [-4383, 6219], [-4377, 6231], [-4362, 6224], [-4359, 6229], [-4381, 6243], [-4386, 6236]]],
  // The play ground in the park and the courts beside it
  [RIM, oval(-4030, 6116, 12.3, 16.5), oval(-4030, 6116, 10.6, 14.8)],
  [RUBBER, oval(-4030, 6116, 10.6, 14.8)],
  [GRIT, [[-4016, 6124], [-4000, 6120], [-3998.5, 6130], [-4013, 6133]]],
  [SAND, [[-4099, 6043], [-4093, 6043], [-4094, 6055], [-4099, 6055]]],
  // The yards of Briljantgatan
  [SAND, [[-4401, 6403], [-4393, 6402], [-4392, 6411], [-4400, 6412]]],
  [SAND, [[-4464, 6351], [-4460, 6350], [-4457, 6354], [-4462, 6356]]],
  [SAND, [[-4460, 6322], [-4450, 6320], [-4447, 6328], [-4458, 6330]]],
  // Grevegårdsvägen, the park east of it and the preschool
  [SAND, [[-4337, 6557], [-4328, 6557], [-4327, 6565], [-4335, 6567]]],
  [SAND, [[-4314, 6647], [-4302, 6647], [-4302, 6656], [-4313, 6657]]],
  [SAND, [[-4275, 6526], [-4265.2, 6523.8], [-4263.4, 6529.8], [-4272, 6532], [-4274.6, 6529.6]]],
  [SAND, [[-4271.4, 6537.4], [-4261, 6531.4], [-4257.8, 6543.6], [-4267.6, 6547.4]]],
  [SAND, [[-4452, 6663], [-4433, 6655], [-4427, 6677], [-4445, 6672]]],
  // Turkosgatan (its other places to play and sit: far/tynnered-courtyards.js; the seats at the end of this sand: far/tynnered-open-yards.js)
  [SAND, [[-4184.8, 6590], [-4178.7, 6586.3], [-4171.3, 6582.7], [-4166.7, 6580.2], [-4163, 6580.5], [-4156, 6582.3], [-4155, 6585], [-4160, 6588.7], [-4165.7, 6592.3], [-4171.7, 6593], [-4173.7, 6595.7], [-4178.7, 6599], [-4182, 6597.2]]],
];

export const TYNNERED_ROWS = [
  // Smyckegården
  [-4407.5, 6237, -4395.5, 6251.3, 7, 38, 60], [-4402.2, 6225, -4397.2, 6232.2, 4, 36, 50], [-4392.5, 6238.5, -4387.9, 6244.7, 4, 36, 50], [-4370.6, 6269.4, -4360.6, 6263.7, 5, 120, 80], [-4361.9, 6278.8, -4355.4, 6274.8, 4, 120, 0],
  // By the yellow slabs, and Smycketorget
  [-4216.5, 6090.5, -4204.5, 6112, 10, 29, 40], [-4201.7, 6092.5, -4190, 6113.5, 10, 29, 25], [-4197.3, 6090, -4185.5, 6111, 10, 29, 30],
  [-4157.8, 6266.7, -4146.2, 6287.9, 10, 29, 40], [-4153.4, 6264.3, -4141.8, 6285.5, 10, 29, 40], [-4142.2, 6257.9, -4129.5, 6281, 10, 29, 45], [-4137.8, 6255.5, -4125, 6278.5, 10, 29, 45],
  // Juvelgatan
  [-4296.5, 6403, -4289, 6417, 6, 28, 70], [-4268, 6385, -4263, 6394.5, 4, 28, 10], [-4242.3, 6370.2, -4237, 6380, 5, 28, 60], [-4216, 6354, -4208, 6367, 6, 28, 30],
  // Briljantgatan
  [-4478, 6438, -4452, 6470, 16, 39, 15], [-4469, 6431, -4445, 6463, 16, 37, 55], [-4463, 6430, -4441, 6461, 15, 35, 35],
  // Petrol station and preschool
  [-4467, 6582.5, -4454, 6581, 5, 90, 90], [-4497, 6638, -4488, 6645.5, 5, 50, 80], [-4446, 6634, -4433, 6631, 6, 77, 40],
  // Grevegårdsvägen
  [-4366.6, 6654.6, -4360, 6672.5, 8, 20, 90], [-4356, 6681, -4350, 6698, 8, 20, 90], [-4340.5, 6722, -4336.5, 6733, 5, 20, 50],
  [-4342, 6616, -4290, 6599, 20, 108, 20], [-4333, 6623, -4283, 6607, 19, 108, 15], [-4314, 6706, -4262, 6689.5, 20, 108, 30], [-4304, 6710.5, -4258, 6696, 17, 108, 20],
  // Turkosgatan, below the decks
  [-4074.5, 6419.4, -4022.4, 6391.3, 21, 118, 10], [-4246, 6514.4, -4192, 6485, 22, 118, 8],
];

/** The two decks: their houses are in public/data/far-houses.json. */
export const TYNNERED_DECKS = [
  { ring: [[-4098.4, 6389.8], [-4082, 6420.2], [-4021, 6387.2], [-4037.5, 6356.8]], high: 3.4,
    rows: [[-4073, 6379.6, -4037, 6360.6, 16, 118, 12], [-4085, 6397.5, -4035, 6370.5, 22, 118, 30], [-4082.6, 6402, -4032.6, 6375, 22, 118, 30], [-4080, 6415, -4025, 6385, 24, 119, 35]] },
  { ring: [[-4206.3, 6450.5], [-4267, 6483.4], [-4250.6, 6513.6], [-4190, 6480.6]], high: 5.3,
    rows: [[-4260, 6483.2, -4207, 6454.5, 24, 118, 25], [-4257, 6494, -4204, 6465.5, 24, 118, 45], [-4254.6, 6498.5, -4201.6, 6470, 24, 118, 40], [-4248, 6508.6, -4195, 6479.8, 24, 118, 35]] },
];

/** The pergola across the open side of a yard in Briljantgatan: seven pairs of posts, a beam over either row and laths across. */
const [px, pz] = [-4385, 6402], LONG = 25, WIDE = 2.4, lean = 0.61, ALONG = [Math.sin(lean), Math.cos(lean)], TURN = 90 + (lean * 180) / Math.PI;
const at = (u, v) => [px + ALONG[0] * u + ALONG[1] * v, pz + ALONG[1] * u - ALONG[0] * v];
export const TYNNERED_BLOCKS = [-WIDE / 2, WIDE / 2].flatMap((v) => [
  ...Array.from({ length: 7 }, (_, i) => [...at(((i - 3) * LONG) / 6.2, v), 0.12, 0.12, 2.3, TURN, WOOD]),
  [...at(0, v), LONG, 0.12, 0.12, TURN, WOOD, 2.3],
]).concat([[-4088.9, 6388.1, 18.6, 6, 4.6, 28, '#454b4f']], // the stairs of the eastern deck, on it
  Array.from({ length: 24 }, (_, i) => [...at(((i - 11.5) * LONG) / 24, 0), 0.07, WIDE + 0.6, 0.12, TURN, WOOD, 2.42]));

export const TYNNERED_PLAY = [
  ['tower', -4030, 6109, 0.4, 0.4, 1], ['swings', -4029, 6122, 1.2, 0.6, 2], ['rocker', -4034, 6115, 0.2, 0.5, 0], ['tower', -4408, 6268, 0.6, 0.5, 2],
  ['swings', -4397, 6407, 0.9, 0.5, 1], ['tower', -4332, 6561.5, 0.4, 0.5, 0], ['tower', -4308, 6651.5, 0.5, 0.5, 2], ['swings', -4264, 6539, 0.2, 0.5, 1],
  ['tower', -4439, 6667, 0.8, 0.5, 2], ['swings', -4173.4, 6588, 0.1, 0.5, 2],
];
