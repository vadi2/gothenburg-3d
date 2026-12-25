// Villas of Änggården that stand by themselves west and south of the rows, whose roofs the map's outlines do not tell: gables across the ridge, small gables, dormers, one roof with a single slope.
// Read house by house off the city's aerial photos of 2021 and 2025, with its survey (Baskarta) over them. Walls: a guess, as in guldheden-singles.js. docs/reference/anggarden.md
import { WOOD } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const PALE = '#dedacd', YELLOW = '#d9c896', WHITE = '#e4e3de';
const villa = (wall, more) => ({ style: WOOD, roof: 'gabled', walls: [wall], ...more });
export const LOOKS = {
  awDark: villa(PALE, { felt: '#6b7073' }),
  // panels over the lower half of the slope to the south-east and the one to the south-west; a gap where two roof windows are
  awDarkSun: villa(PALE, { felt: '#6b7073', cells: [
    { at: [[-1398.9, 3497.4], [-1394.3, 3494.1], [-1395.9, 3491.8], [-1400.5, 3495.1]], rows: 2, cols: 5, fill: [0.96, 0.97] },
    { at: [[-1402.3, 3499.8], [-1400.6, 3498.6], [-1402.2, 3496.3], [-1403.9, 3497.5]], rows: 2, cols: 2, fill: [0.96, 0.97] },
    { at: [[-1408.2, 3491.7], [-1405.4, 3495.7], [-1403.4, 3494.3], [-1406.2, 3490.3]], rows: 2, cols: 4, fill: [0.96, 0.97] }] }),
  awDarkFour: villa(PALE, { felt: '#6b7073', cells: [{ at: [[-1576.7, 3579.9], [-1572.9, 3580.5], [-1572.6, 3578.5], [-1576.4, 3577.9]], rows: 1, cols: 4, fill: [1, 0.94] }] }), // on the gable towards the street
  awGrey: villa(WHITE, { felt: '#7d8183' }),
  awOrange: villa(PALE, { felt: '#c98f68' }),
  awBrick: villa(YELLOW, { felt: '#b57c69' }),
  awBrown: villa(YELLOW, { felt: '#94796c' }),
  awRed: villa(PALE, { sheet: '#8a4841' }),
  awSlope: villa(WHITE, { roof: 'lean_to', felt: '#b87b5c', pitch: 0.46, falls: [-1300, -3279] }), // the survey: 4.8 m lower in the west than in the east
  awHill: villa('#8c4a3e', { roof: 'lean_to', felt: '#80594b', pitch: 0.35, falls: [-1300, -3000] }), // the survey: 2.4 m lower in the north than in the south
};

/** x, z of the middle of the house (m, east and south), its look, its roof in the words of gables.js, and its height to the lower eaves where the survey has it (dm). */
const VILLAS = [
  // By the southern slope
  [-1401, 3493, 'awDarkSun', 'V L@0:6.5'], [-1429, 3489, 'awOrange', 'UD@-0.5:6'],
  // Along the main road, from north to south
  [-1565, 3533, 'awGrey', 'U@1:6.5'], [-1569, 3555, 'awDark', 'UD@1.5:6.5 d@-3.6:2.4'], [-1540, 3557, 'awBrick', 'U@0:8 d@0:3.6'], [-1572, 3580, 'awDarkFour', 'U@1.8:8.6 D@2.3:3 D@-1.1:3'],
  [-1531, 3580, 'awRed', 'V R@-2.2:3.5'], [-1577, 3606, 'awBrown', 'UD@0.8:6'], [-1544, 3617, 'awRed', 'V L@0:8'],
  [-1525, 3682, 'awOrange', 'U@0.8:5 D@3.7:4'], [-1569, 3676, 'awGrey', 'V R@2:6.5'],
  // Beside the Botanical Garden, and below the rows
  [-743, 3172, 'awOrange', 'W'], [-1203, 3279, 'awSlope', '', 46],
  // On the hill west of Lilla Änggården, cut from its low rooms in pipeline/blocks/anggarden.py
  [-1183, 3414, 'awHill', '', 36],
];

/** Sets the looks and the roofs. Returns how many houses were found. */
export function settle(buildings) {
  const n = settleHouses(buildings, VILLAS.map(([x, z, look, , h]) => [x, z, look, h]), LOOKS);
  for (const b of buildings) {
    const look = LOOKS[b.look];
    if (!look) continue;
    const [, , , roof, eaves] = houseAt(VILLAS, b.r[0]);
    b.rs = look.roof;
    if (eaves) b.e = eaves; // measured there, not a part of the roof above it
    if (roof) b.gables = roof;
    if (b.look === 'awHill') b.panes = ''; // no roof windows on the photo
    b.attic = roof ? 1 : 'row'; // under one slope: upstairs in the high part
  }
  return n;
}
