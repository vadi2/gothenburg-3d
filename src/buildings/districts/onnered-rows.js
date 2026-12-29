// Three estates of row houses whose fronts are known from photos: Björnekulla (1971-72, by Celander Forser Lindgren), Källängen (1959, by Koj Jonsson and Torild Ekberg) and Pärt Antons gata (1972-73, by Kvarnströms arkitektkontor).
// Materials, colours and what stands on the fronts: the pictures in the city museum's programme for modern Gothenburg, volume 3, part 6. Outlines and eaves: pipeline/onnered-north.json and pavelund-west.json. Which side the lanes, gardens and carports are on: the city's aerial photo of 2025.
// Which row of Björnekulla has which colour is known for four of them, the others take turns; which home of the other two has which panel is a guess. docs/reference/onnered.md
import { all, houseAt, settleHouses } from './settle.js';
import { INDUSTRY, LAMELLA, WOOD } from '../styles.js';

const WHITE = '#e9e7df', BLACK = '#2c2e30';
const E = [0.995, 0.1], W = [-0.995, -0.1]; // [east, north]

// Björnekulla: one storey of upright boards under a flat roof, a white line above the windows and a smooth board over it. The doors stand back in white boards.
const OCHRE = '#bd9a5e', PALE = '#dcdcd6', PEACH = '#d9a88c';
const joints = [{ board: WHITE, u: 0, w: 0.06, y: [-1, 2.85], off: 0.015 }, { board: WHITE, u: 8.54, w: 0.06, y: [-1, 2.85], off: 0.015 }];
const above = (wall) => [{ board: WHITE, u: 0, w: 8.6, y: [2.16, 2.4], raised: 1, smooth: 1, off: 0.01 }, { board: wall, u: 0, w: 8.6, y: [2.4, 2.8], raised: 1, smooth: 1 }];
const lane = (wall) => [{ board: WHITE, u: 0.5, w: 2.3, y: [-1, 2.16] }, { door: '#cfcfc6', u: 1.6, w: 0.95 }, { win: 1, u: 0.65, w: 0.6, y: [0.95, 2.05] }, { win: 1, u: 3.5, w: 1.1, y: [0.95, 2.05] }, { win: 2, u: 5.5, w: 2.2, y: [0.95, 2.05] }, ...above(wall), ...joints];
const garden = (wall) => [{ win: 3, u: 0.7, w: 3, y: [0.5, 2.05] }, { door: WHITE, u: 4, w: 0.9, glass: 1 }, { win: 2, u: 5.9, w: 1.7, y: [0.95, 2.05] }, ...above(wall), ...joints];
const bjornekulla = (wall, ...fronts) => ({
  style: WOOD, walls: [wall], blind: 'boards', gable: wall, stack: 0, noPlant: 1, roof: 'flat', felt: '#4f5963', cap: BLACK, rim: 0.06, board: 0.12, terrace: { unit: 8.6, white: WHITE, fronts },
});
const facing = (to, back) => (wall) => bjornekulla(wall, { to, parts: lane(wall) }, { to: back, parts: garden(wall) });
const laneEast = facing(E, W), laneWest = facing(W, E);

// Pärt Antons gata: two storeys of upright panels in a colour for each front of a home, under one slope that falls to the gardens. Balconies towards the carports.
const PANELS = ['#aebdc6', '#aebdc6', '#b6c1c6', '#5f7382', '#e2e2dc', '#d9b566'], SHEET = '#b3bfc6';
const panel = (top) => ({ board: PANELS, u: 0.05, w: 5.9, y: [-1, top] }); // up to the roof, which is 0.6 m higher over the carports
const antons = (ports) => ({
  style: INDUSTRY, walls: [SHEET], blind: 'sheet', gable: SHEET, stack: 0, roof: 'lean_to', pitch: 0.06, steep: 1, eaves: 0.25, soffit: BLACK, felt: '#59636b', falls: [-ports * 99999, 0],
  terrace: { unit: 6, white: WHITE, fronts: [
    { to: [ports, 0], parts: [
      panel(5.6), { door: WHITE, u: 0.6, w: 0.95 }, { win: 1, u: 1.95, w: 0.7, y: [1.1, 2.05] }, { win: 2, u: 3.4, w: 1.9, y: [0.95, 2.05] },
      { win: 1, u: 0.9, w: 0.85, y: [2.85, 4.75] }, { win: 1, u: 2.1, w: 0.8, y: [3.6, 4.75] }, { win: 2, u: 3.8, w: 1.5, y: [3.6, 4.75] }, { balcony: WHITE, u: 0.3, w: 2.9, y: 2.75, deep: 1.3 },
    ] },
    { to: [-ports, 0], parts: [panel(5), { win: 3, u: 0.6, w: 2.7, y: [0.5, 2.05] }, { door: WHITE, u: 3.6, w: 0.9, glass: 1 }, { win: 2, u: 0.9, w: 1.7, y: [3.55, 4.7] }, { win: 2, u: 3.6, w: 1.6, y: [3.55, 4.7] }] },
  ] },
});
// Behind their carports, under the same roof: a store with a door for every home. `to`: 1 with the doors to the east.
const storeOf = (to) => ({ style: WOOD, walls: [WHITE], blind: 'boards', gable: WHITE, stack: 0, noPlant: 1, roof: 'flat', cap: WHITE, rim: 0.03, board: 0.2, foot: [0.05, WHITE], terrace: { unit: 6, white: WHITE, fronts: [{ to: [to, 0], parts: [{ door: '#c9c8c0', u: 0.6, w: 0.9 }] }] } });

// Källängen: gables of brick, that shows between the homes too; between them boards upstairs and render downstairs. Red doors under a small roof, a white chimney for every home.
const BRICK = '#80483b', RED = '#a03a2c', CREAM = '#ddd3b8';
const boards = { board: CREAM, u: 0.13, w: 5.04, y: [2.55, 5], raised: 1 }, render = (...cols) => ({ board: cols, u: 0.13, w: 5.04, y: [-1, 2.55], smooth: 1 });
const entrance = [boards, render(CREAM, '#b9c6cc', WHITE), { door: RED, u: 0.55, w: 0.95 }, { canopy: WHITE, u: 0.3, w: 1.45, y: 2.3, deep: 0.9 }, { win: 1, u: 1.95, w: 0.6, y: [1.3, 2.05] }, { win: 2, u: 3, w: 1.8, y: [0.9, 2.05] }, { win: 2, u: 1.8, w: 1.7, y: [3.5, 4.6] }];
const lawn = [boards, render(CREAM), { win: 3, u: 0.5, w: 2.6, y: [0.6, 2.05] }, { door: WHITE, u: 3.5, w: 0.9, glass: 1 }, { win: 2, u: 0.6, w: 1.6, y: [3.5, 4.6] }, { win: 2, u: 3, w: 1.6, y: [3.5, 4.6] }];
const kallangen = (front) => {
  const back = front.map((v) => -v);
  return {
    style: LAMELLA, brick: 1, walls: [BRICK], blind: 1, gable: BRICK, roof: 'gabled', pitch: 0.12, pasted: 1, eaves: 0.35, felt: '#5a6064', stacks: { every: 5.3, to: back, size: [0.6, 0.35], high: 1, col: WHITE },
    terrace: { unit: 5.3, white: WHITE, alike: 1, fronts: [{ to: front, parts: entrance }, { to: back, parts: lawn }] },
  };
};

export const LOOKS = {
  bjornekullaOchreEast: laneEast(OCHRE), bjornekullaOchreWest: laneWest(OCHRE), bjornekullaPaleEast: laneEast(PALE), bjornekullaPaleWest: laneWest(PALE), bjornekullaPeachEast: laneEast(PEACH),
  bjornekullaCourt: bjornekulla(PALE, { to: E, parts: lane(PALE) }, { to: W, parts: lane(PALE) }), // on three sides of a yard, with lanes all round
  antonsEast: antons(1), antonsWest: antons(-1), antonsStoreEast: storeOf(1), antonsStoreWest: storeOf(-1),
  kallangenNorth: kallangen([-0.3, 0.95]), kallangenEast: kallangen([0.95, 0.3]),
};

const HOUSES = [ // x, z, look
  ...all('bjornekullaPaleEast', [[-5244.3, 5441.3], [-5203.6, 5445.6], [-5338.9, 5466.1], [-5443, 5557], [-5362, 5565], [-5322, 5569], [-5233, 5538], [-5152, 5546], [-5210, 5602], [-5401, 5630], [-5297, 5630], [-5439, 5706]]),
  ...all('bjornekullaOchreEast', [[-5420.2, 5457.6], [-5162.9, 5449.8], [-5403, 5561], [-5274, 5534], [-5193, 5542], [-5250, 5598], [-5442, 5626]]),
  ...all('bjornekullaPeachEast', [[-5298.4, 5470.4], [-5360, 5634], [-5399, 5710]]),
  ...all('bjornekullaOchreWest', [[-5226.2, 5443.1], [-5144.9, 5451.6], [-5320.9, 5467.9], [-5361.5, 5463.8], [-5425, 5558], [-5344, 5567], [-5215, 5540], [-5134, 5548], [-5383, 5632], [-5279, 5632]]),
  ...all('bjornekullaPaleWest', [[-5266.8, 5438.9], [-5185.4, 5447.4], [-5465.9, 5554.2], [-5385, 5563], [-5256, 5536], [-5174, 5544], [-5229, 5599.9], [-5424, 5628], [-5421, 5708]]),
  [-5390.9, 5460.7, 'bjornekullaCourt'],
  ...all('antonsEast', [[-5687.3, 4685.7], [-5610.6, 4687.5], [-5688.4, 4733.8], [-5611.6, 4735.4], [-5689.8, 4795.6], [-5613, 4797.4], [-5690.9, 4843.6], [-5614.1, 4848.4], [-5615.3, 4896.9]]),
  ...all('antonsWest', [[-5642.6, 4682.6], [-5643.8, 4734.8], [-5720.9, 4797.9], [-5645.1, 4796.6], [-5721.9, 4842.9], [-5646.3, 4847.6]]),
  ...all('antonsStoreEast', [[-5675.2, 4686.1], [-5598.6, 4687.8], [-5676.4, 4733.9], [-5599.6, 4735.8], [-5677.8, 4795.9], [-5601.0, 4797.7], [-5678.9, 4843.9], [-5602.2, 4848.7], [-5603.3, 4896.2]]),
  ...all('antonsStoreWest', [[-5654.6, 4682.9], [-5655.8, 4734.4], [-5733.1, 4797.7], [-5657.2, 4796.4], [-5734.0, 4842.6], [-5658.4, 4847.4]]),
  ...all('kallangenNorth', [[-6088.5, 5287.6], [-5975.8, 5218.1], [-6117.6, 5175.9], [-6083.9, 5139.7], [-6046.6, 5200.4], [-6012.1, 5156.7]]),
  ...all('kallangenEast', [[-6054.1, 5149.6], [-6089.6, 5196.5], [-6142.8, 5247.6], [-5973.3, 5168.8], [-6140.2, 5210.4], [-6071.1, 5242.6], [-6007.5, 5217.8]]),
];

const PORTS = [[-5671.1, 4686.1], [-5594.6, 4687.9], [-5672.4, 4734.1], [-5595.6, 4735.9], [-5673.8, 4796.1], [-5597.0, 4797.8], [-5674.9, 4844.0], [-5598.1, 4848.8], [-5599.2, 4896.6], [-5658.6, 4683.4], [-5659.8, 4734.3], [-5737.1, 4797.6], [-5661.2, 4796.3], [-5738.1, 4842.6], [-5662.4, 4847.3]]; // the roofs on posts before those stores

/** Sets their looks. Comes before pavelund-west.js and onnered.js, which have the houses round them. Returns how many houses it found. */
export function settle(buildings) {
  for (const b of buildings) if (b.c === 'carport' && houseAt(PORTS, b.r[0])) Object.assign(b, { edge: WHITE, ceiling: WHITE });
  return settleHouses(buildings, HOUSES, LOOKS);
}
