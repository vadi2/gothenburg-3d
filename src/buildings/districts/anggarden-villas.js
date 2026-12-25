// The villas round Änggården's rows: along the wood in the east, on the slope in the south. White walls; hipped tiles with dormers in red sheet by the wood, plain gables further west.
// Roofs and walls read house by house off the city's aerial photo of 2023, docs/reference/anggarden-villas.md.
import { WOOD } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

export const LOOKS = {
  angVillaWhite: { style: WOOD, walls: ['#e6e3da', '#dedcd4', '#e9e7e0'], pitch: 0.7, tin: '#a5604c', lights: 0 },
};
// solar cells over most of the slope to the garden, on the photo of 2025
LOOKS.angVillaCells = { ...LOOKS.angVillaWhite, cells: [{ at: [[-1187.3, 3265.3], [-1177.3, 3262.4], [-1178.4, 3259], [-1188.3, 3261.9]], rows: 3, cols: 9, fill: [0.96, 0.97] }] };

/** x, z of the middle of the house (m, east and south) and its roof in the words of gables.js; then, if they are not to be found by themselves, its doors (x, z, x, z). For the dormers by the wood: u looks west and d east, counted from the middle
 * northwards; l looks south, counted westwards. They end where the slope at the end of the roof begins, also where the red sheet in the photo runs a little further. */
const VILLAS = [
  // By the wood, two rows of 1920s villas
  [-951, 2985, 'Hip u@1.5:1.2'], [-952, 3017, 'Hip u@0.4:3.6 d@2.9:2.4 l@0.5:1.2'], [-953, 3041, 'Hip'], [-956, 3065, 'Hip'], [-959, 3088, 'Hip'], [-962, 3114, 'Hip u@2.6:3.6 d@3.2:2.4'], [-967, 3139, 'Hip'],
  [-920, 2999, 'UD@0.9:5.5', [-914.6, 3001.6, -925.6, 2998.7]], // doors to its yard, past the shed at its north-eastern corner, and to the garden
  [-921, 3030, 'Hip u@0.7:3.6 d@1.8:3.6'], [-924, 3056, 'Hip d@0:4.8 l@0.7:1.2'], [-927, 3080, 'Hip d@0.7:6.5 l@0.9:1.2'], [-929, 3104, 'Hip d@0.8:6.5 l@0.7:1.2'],
  // North of them, and one beside the rows
  [-953, 2925, 'u@-1:2.4'], [-970, 2906, 'u@1:4.8'], [-917, 2962, ''], [-1008, 3054, ''],
  // On the slope south of the rows
  [-1032, 3179, ''], [-1013, 3173, ''], [-1050, 3185, ''], [-1070, 3193, ''], [-1226, 3184, 'd@-1.3:3.6'], [-941, 3169, 'u@4.5:1.2 u@2.5:2.4 u@-0.3:2.4'],
  [-1132, 3258, 'u@0:4.8'], [-1160, 3256, ''], [-1183, 3260, ''], [-1226, 3274, 'u@2.6:1.2 u@0.3:1.2 u@-3.8:1.2'], [-1250, 3278, ''],
];
const HOUSES = VILLAS.map(([x, z]) => [x, z, x === -1183 ? 'angVillaCells' : 'angVillaWhite']);

/** Sets the looks and the roofs. Returns how many houses were found. */
export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (!LOOKS[b.look]) continue;
    const [, , roof, doors] = houseAt(VILLAS, b.r[0]);
    if (doors) b.doors = doors;
    b.rs = roof.startsWith('Hip') ? 'hipped' : 'gabled';
    if (roof) b.gables = roof;
    b.attic = 1;
  }
  return n;
}
