// The filling station by Fredåsgatan and Göteborgsvägen in Mölndal: a white roof over two islands of pumps and the tall board with the prices north of it.
// Places, the roof and the gutter along its middle off the city's aerial photo of 2021, the height of the roof from its survey, that of the board by its shadow beside that of the roof; pumps, posts and what the board looks like are guesses.
// There is no name and no brand. See docs/reference/molndal-gaps.md.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';
import { island, pump, sign } from './vanortsgatan-station.js';

const WHITE = paint('#dfe1df', 0), GUTTER = paint('#4b4d4c', 0), EDGE = paint('#8d9292', 0);

// m from the roof's south-western corner, x along it to the north, z to the east
const DECK = [0, 16.4, 0, 10.7], UNDER = 5.4, TOP = 6.2, MID = DECK[3] / 2;
const PUMPS = [[4.3, MID], [12.1, MID]], BOARD = [38.7, 13];

export default [
  { name: 'Filling station by Fredåsgatan', origin: [2535, 3954.5], heading: 100.8, fine: true, open: true, at: [2538.2, 3945.8], door: [8.2, MID], solids: [...PUMPS.map(island), rect(BOARD[0] - 0.3, BOARD[0] + 0.3, BOARD[1] - 1.3, BOARD[1] + 1.3)], build },
];

function build(p, f) {
  p.block(DECK[0], DECK[1], UNDER, TOP, DECK[2], DECK[3], WHITE);
  f.band(rect(...DECK), TOP - 0.22, TOP + 0.02, 0.03, EDGE);
  p.block(0.2, DECK[1] - 0.2, TOP, TOP + 0.05, MID - 0.12, MID + 0.12, GUTTER);
  for (const at of PUMPS) pump(p, f, at, UNDER);
  sign(p, f, BOARD, 10, 8.8, 2.2);
}
