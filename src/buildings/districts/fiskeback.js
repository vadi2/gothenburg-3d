// What is no villa in Fiskebäck, x -6592 to -6000, z 5168 to 6750 (T69): the harbour's offices, shops and boat halls, a preschool and the garages of the rows. The rows get their looks in onnered.js, the villas their walls in grimmered.js and their roofs in western-villas.js.
// Outlines and eaves are the city's survey, roofs are read off its aerial photo of 2025. That the offices by the harbour are dark red boards with windows in the roof is seen on photos in the city's plan for that block; other walls are a guess: docs/reference/fiskeback.md.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { all, housesAt, nameLooks, settleHouses } from './settle.js';

const RED = '#6e3a30', DARK = '#454d55', WHITE = '#dfe2df', TILES = '#b9744f';

const hall = (wall, sheet, pitch, more) => ({ style: INDUSTRY, walls: [wall], roof: 'gabled', pitch, sheet, noPlant: 1, lights: 0, ...more });
const garages = (felt) => ({ style: INDUSTRY, walls: ['#d2c7ae'], roof: 'flat', felt, cap: '#8f9296', noPlant: 1 });
const boards = (more) => ({ style: LAMELLA, walls: [RED], plain: 1, stack: 0, ...more });

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('fiskeback', [
  // The block that the city wants to build anew: shops in a low hall, offices under a steep roof beside it.
  [-6516.25, 6584.6, boards({ roof: 'flat', felt: '#4f5a63', cap: '#4a4643', noPlant: 1 })],
  [-6505.3, 6608.3, boards({ roof: 'gabled', pitch: 0.95, steep: 1, sheet: '#c3c6c0' })],
  [-6574.05, 6554.05, boards({ roof: 'hipped', pitch: 0.2, span: 21, tiles: 1, felt: TILES, noPlant: 1 })],
  [-6588.65, 6515.65, { style: LAMELLA, walls: ['#8b9196'], plain: 1, roof: 'flat', felt: '#66727a', cap: '#c9ccca', stack: 0 }],
  ...all(hall(WHITE, '#bfc9ca', 0.1), [[-6424.45, 6679.45], [-6408.3, 6707.65]]),
  [-6468.35, 6730.95, hall(RED, DARK, 0.25)], [-6466, 6684.95, hall(WHITE, DARK, 0.3)],
  ...all(hall(RED, DARK, 0.3), [[-6537.05, 6601.65], [-6575.35, 6616.8], [-6458.7, 6749.05], [-6446.4, 6721.05], [-6427.1, 6741.6], [-6423, 6732.45], [-6413.25, 6746.75], [-6409.55, 6738], [-6389.55, 6746.15], [-6110.15, 6431.45]]),
  ...all(hall(RED, '#8e9294', 0.25), [[-6453.65, 6740.45], [-6450, 6729.55], [-6299.4, 6329]]),
  [-6208.75, 6139.85, { style: LAMELLA, walls: ['#c9b48a'], plain: 1, roof: 'gabled', pitch: 0.25, felt: '#5d6468', stack: 0 }],
  // A house round a court with a glass roof, solar panels on three sides of it.
  [-6183.9, 5189.8, { style: LAMELLA, walls: ['#dfe2df'], plain: 1, stack: 0, roof: 'flat', felt: '#8b969d', cap: '#d3d6d3', noPlant: 1, solar: { at: [[-6194.1, 5181.4, -6190.2, 5192.4, 2], [-6187.3, 5195.4, -6181, 5193.3, 2.6], [-6179.3, 5196, -6177.3, 5203.6, 2], [-6176, 5192.9, -6173.1, 5202, 2.1]] }, works: [{ at: [-6190, 5184, -6184.6, 5183.4, -6184, 5187.5, -6188.9, 5189], skin: 'deepGlass', walls: 0.35 }] }],
  ...all(garages('#b87f76'), [[-6022.5, 6364.25], [-6018.9, 6397.8], [-6052.7, 6525.4], [-6027.6, 6544.7], [-6016.15, 6532.3]]),
  ...all(garages('#a4a8a4'), [[-6039.65, 5242.95], [-6151.45, 5280.2]]),
]);
export { LOOKS };

/** Points along the ridge of the offices, `off` metres from it towards south-east. */
const besides = (...offs) => offs.flatMap((off) => [-6505.4 + 0.72 * off, 6608.2 + 0.69 * off]);
const PANELS = '#8f5f49';
const TOPS = [
  // Two rows of windows, one over the other, on both slopes.
  [-6505.3, 6608.3, [{ kind: 'box', col: '#b4b7b1', w: 33, d: 2.6, at: besides(-6.4, 6.4) }, { kind: 'box', col: '#b4b7b1', w: 30, d: 2, at: besides(-2.9, 2.9) }]],
  [-6574.05, 6554.05, [
    { kind: 'solar', w: 14, d: 8, at: [-6553.5, 6545, -6574, 6568] },
    { kind: 'pane', col: PANELS, w: 24, d: 2.4, at: [-6580.5, 6542.5] },
  ]],
];

/** Sets their looks, and what stands on the roofs. Comes before western-villas.js, which has the villas. Returns how many houses it found. */
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    if (!b.look?.startsWith('fiskeback')) continue;
    if (b.words && b.words !== 'flat' && LOOKS[b.look].roof === 'gabled') b.gables = b.words;
    b.tops = TOPS.find(([x, z]) => housesAt(buildings, x, z).includes(b))?.[2];
    if (LOOKS[b.look].steep) b.attic = 1; // windows up in the gables
  }
  return found;
}
