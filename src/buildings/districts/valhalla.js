// The low houses round Valhalla's football ground: docs/reference/valhalla.md. Its stands are a model, src/features/landmarks/valhalla-ip.js.
import { LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';

export const LOOKS = {
  changingRooms: { style: LAMELLA, plain: 1, walls: ['#dcdbd4'], roof: 'flat', cap: '#2e3032', deck: ['#3a3c3e'], board: 0.5 },
  whiteBooth: { style: LAMELLA, plain: 1, walls: ['#d3d1c8', '#c5c6c0'], roof: 'flat', cap: '#4a4d4f', deck: ['#55585a'] },
  nursery: { style: LAMELLA, plain: 1, walls: ['#dfdcd2'], roof: 'gabled' },
};

// A point inside each house (metres east and north), its look, its height in metres where the map has none.
const HOUSES = [
  [1356, -559, 'changingRooms', 5],
  [1420, -569, 'whiteBooth', 4], [1433, -696, 'whiteBooth', 3.6], [1379, -704, 'whiteBooth', 3.6],
  [1345, -690, 'whiteBooth', 3.6], [1348, -703, 'whiteBooth', 3], [1333, -707, 'whiteBooth', 3],
  [1315, -736, 'nursery', 4.2],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
