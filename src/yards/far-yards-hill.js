// What lies and stands between the nine blocks on the hill south of the winding houses (T70), for far-yards.js: play courts, a row of bays on the street, a car park, the cars on the parking deck, white walls and play things.
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south, formats as in far-yards-plan.js. How many bays had a car is counted; which ones, the heights and most sorts of play things are a guess.
// Asphalt and gravel: far-yards-flats-ground.js. The houses: src/buildings/districts/grimmered-hill.js.
const SAND = '#a98a66', GRIT = '#a08674', WHITE = '#e6e4de';

export const HILL_COURTS = [
  [SAND, [[-4254.6, 5821.5], [-4251.5, 5820], [-4248.6, 5821.5], [-4247.6, 5824.5], [-4249, 5827.6], [-4252, 5828.6], [-4254.8, 5827.4], [-4255.8, 5824.5]]],
  [GRIT, [[-4238.4, 5856.6], [-4232.4, 5854.2], [-4228.6, 5864.6], [-4235.2, 5868.4]]],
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

export const HILL_BLOCKS = [
  [-4153.7, 5755.6, 6.8, 0.35, 2.2, 37, WHITE], [-4009.6, 5976.5, 14.8, 0.35, 2.6, 32, WHITE], // at the way in from the deck, and in the south-east
  [-4176.1, 5783, 17.5, 0.3, 0.7, 29, WHITE], [-4252.5, 5832.1, 23.5, 0.3, 0.7, 31, WHITE],
];

export const HILL_PLAY = [
  ['rocker', -4251.4, 5824.4, 0.4, 0.5, 2], ['swings', -4013.5, 5994.5, 0.5, 0.4, 1], ['tower', -4007.4, 5996, 0.5, 0.5, 2],
];
