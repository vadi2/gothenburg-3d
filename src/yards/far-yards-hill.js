// What lies and stands between the nine blocks on the hill south of the winding houses (T70), for far-yards.js: play courts, a row of bays on the street, a car park, the cars on the parking deck, white walls and play things.
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south, formats as in far-yards-plan.js. How many bays had a car is counted; which ones, the heights and most sorts of play things are a guess.
// Asphalt and gravel: far-yards-flats-ground.js. The houses: src/buildings/districts/grimmered-hill.js.
const SAND = '#a98a66', GRIT = '#a08674', WHITE = '#e6e4de';

export const HILL_COURTS = [
  [SAND, [[-4254.6, 5821.5], [-4251.5, 5820], [-4248.6, 5821.5], [-4247.6, 5824.5], [-4249, 5827.6], [-4252, 5828.6], [-4254.8, 5827.4], [-4255.8, 5824.5]]],
  [GRIT, [[-4237.5, 5854.6], [-4232.1, 5854.1], [-4230.8, 5858.7], [-4228.7, 5866.6], [-4235.4, 5868.7], [-4237.5, 5860.7], [-4238.4, 5857.9]]],
  [GRIT, [[-4248.4, 5833.9], [-4245.7, 5832.9], [-4244.1, 5836.4], [-4247, 5837.7]]],
  [GRIT, [[-4170.7, 5783.4], [-4160.6, 5785.4], [-4160.6, 5789.6], [-4170, 5787.8]]],
  [SAND, [[-4063.5, 5981.5], [-4055, 5974.5], [-4048.8, 5982], [-4057.5, 5989.5]]],
  [SAND, [[-4020.5, 5993], [-4011, 5988.5], [-4004.5, 5994.5], [-4009, 6000], [-4019, 6000]]],
];

/** Along the street, and on the car park. */
export const HILL_ROWS = [
  [-4104.5, 5726.5, -4067.5, 5761.2, 20, 45, 15],
  [-4080, 5813.3, -4070.8, 5829.2, 7, 30, 35], [-4074.4, 5810.2, -4060.4, 5834.4, 11, 30, 45], [-4063.6, 5805.4, -4051, 5827.2, 10, 30, 65],
];

/** The deck by the northern ends of the houses: its house is in pipeline/grimmered-hill.json. */
export const HILL_DECKS = [{
  ring: [[-4146.5, 5748.8], [-4127, 5737.6], [-4146.5, 5703.5], [-4166, 5714.7]], high: 3.7, floor: 25.9,
  rows: [[-4162.2, 5715.6, -4149, 5738.4, 11, 30, 55], [-4157.6, 5713, -4144.4, 5735.8, 11, 30, 45], [-4146.9, 5709, -4132.6, 5733.8, 11, 30, 60]],
}];

/** A low wall from one end to the other, in pieces of about 3 m, so that it follows the slope. */
const wall = (x0, z0, x1, z1, wide, tall) => {
  const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 3), long = Math.hypot(x1 - x0, z1 - z0) / n, turn = (Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI;
  return Array.from({ length: n }, (_, i) => [x0 + ((i + 0.5) * (x1 - x0)) / n, z0 + ((i + 0.5) * (z1 - z0)) / n, long, wide, tall, turn, WHITE]);
};

export const HILL_BLOCKS = [
  ...wall(-4154.8, 5756.5, -4151, 5753.5, 0.35, 2.2), ...wall(-4015.1, 5979.9, -4003.3, 5972.6, 0.35, 2.6), // at the way in from the deck, and in the south-east
  ...wall(-4183.3, 5787.4, -4168.9, 5778.8, 0.3, 0.7), ...wall(-4260.9, 5837.2, -4242.4, 5826.1, 0.3, 0.7),
];

export const HILL_PLAY = [
  ['rocker', -4251.4, 5824.4, 0.4, 0.5, 2], ['swings', -4234.4, 5857, 0.3, 0.6, 0], ['swings', -4165.3, 5786.6, 1.5, 0.3, 2], ['swings', -4013.5, 5994.5, 0.5, 0.4, 1], ['tower', -4007.4, 5996, 0.5, 0.5, 2],
];
