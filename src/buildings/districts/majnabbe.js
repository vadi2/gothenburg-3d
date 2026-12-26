// The ferry terminal at Majnabbe, once a warehouse, a shed in Klippan and the long house that climbs the hill between Paradisgatan and Kompassgatan. docs/reference/majnabbe.md says what is measured and what assumed.
import { LAMELLA, MODERN } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const DARK = { style: MODERN, walls: ['#5a5b5c'], gable: '#5a5b5c', blind: 1, roof: 'flat', cap: '#5b5d5e', deck: ['#54575a'] };
const HILL = { style: LAMELLA, walls: ['#dcd9d0'], roof: 'gabled', felt: '#bd8f76', tiles: 1, dormers: 4 };
const WEST = [-0.92, -0.39], SOUTH = [0.23, -0.97];
const LOW = [1.1, 2.9, 1.7, 3.1, 3], SECOND = [5.9, 7.7, 1.8, 3.1, 4], TOP = [11, 13.2, 1.9, 3.1, 0]; // rows of windows, see majnabbe-art.js

export const LOOKS = {
  terminalBlock: { ...DARK,
    art: [{ kind: 'terminalPanels', rows: [LOW, SECOND, TOP], min: 2, skip: WEST }, { kind: 'terminalPanels', to: WEST, rows: [SECOND] }, { kind: 'terminalGlass', to: WEST, from: 10.6, upto: 14.2, wide: 1.9, high: 1.3, part: [0.1, 0.95] }, { kind: 'terminalTerrace', to: WEST, y: 9.9, low: 4.3 }],
    tower: { style: MODERN, ring: [-3148.4, -1342.9, -3143.7, -1360.2, -3130.2, -1357.3, -3135.2, -1338.7], h: 20.5, wall: '#5a5b5c', cap: '#5b5d5e', blind: 1, gable: '#5a5b5c' } },
  terminalWing: { ...DARK, art: [{ kind: 'terminalPanels', rows: [SECOND, TOP, [16.4, 18.4, 1.9, 3.1, 0]], min: 2 }] },
  terminalStairs: { ...DARK, art: [{ kind: 'terminalGlass', wide: 1.5, high: 0.8, min: 1, skip: SOUTH }, { kind: 'terminalGlass', to: SOUTH, wide: 1.5, high: 0.8, door: 2.2 }] },
  terminalHall: { ...DARK, art: [{ kind: 'terminalPanels', rows: [LOW], edge: 1, min: 2, skip: WEST }, { kind: 'terminalGlass', to: WEST, wide: 2, high: 1.1, min: 10 }] },
  terminalFoot: { ...DARK, noPlant: 1, art: [{ kind: 'terminalPanels', rows: [LOW], edge: 1, gate: [7, 3.2, 3.6], to: SOUTH }, { kind: 'terminalPanels', rows: [LOW], edge: 1, skip: SOUTH, min: 2 }] },
  terminalGates: { ...DARK, noPlant: 1, art: [{ kind: 'terminalPanels', rows: [[3.4, 5, 1.8, 3.1, 0]], min: 2 }] },
  rockShed: { style: LAMELLA, walls: ['#8f9490'], plain: 1, roof: 'flat', cap: '#7b8084', deck: ['#838b90'], noPlant: 1, rim: 0.1 },
  // plain: no balconies by lot; those towards the yard are read off the aerial photo
  paradisgatan: { ...HILL, balcony: { cols: ['#8b8f90'], to: [1, 0], every: 4 } }, kompassgatan: { ...HILL, balcony: { cols: ['#8b8f90'], to: [0.24, 0.97], every: 4 } }, sjomansgatan: { ...HILL, plain: 1 },
};

/** Middle of each part on the map (x east, z south, metres), its look, its floor and its eaves in metres over the game's sea, which are those over the real one less 2; its storeys. */
const HOUSES = [
  [-3129, 1350.5, 'terminalBlock', 0, 15.4], [-3122, 1327.8, 'terminalWing', 0, 20.5], [-3137, 1372.2, 'terminalStairs', 0, 15.6],
  [-3161.4, 1368.7, 'terminalHall', 0, 5], [-3108.5, 1364.3, 'terminalFoot', 0, 5], [-3141, 1331.5, 'terminalFoot', 0, 5], [-3097.6, 1316.8, 'terminalGates', 0, 6.3],
  [-3624.9, 1942.3, 'rockShed', 1, 4.8, 1], // a shed at the foot of the rock
  // Kompassgatan 5 and 7, Paradisgatan 20, 18, 16, 14 and 12 with Fjällgatan 26 and 28 and Sjömansgatan 1, Sjömansgatan 3
  [-1410.9, 1388.4, 'kompassgatan', 57.6, 68.6, 4], [-1436.2, 1394.3, 'kompassgatan', 57.6, 68.6, 4], [-1461.9, 1398.7, 'kompassgatan', 57.6, 68.6, 4], [-1466.6, 1372.2, 'paradisgatan', 52.2, 63.2, 4],
  [-1465.6, 1345, 'paradisgatan', 49.5, 60.5, 4], [-1464.5, 1317.8, 'paradisgatan', 46.8, 57.8, 4], [-1441.2, 1283.3, 'sjomansgatan', 44.1, 55.1, 4], [-1411.3, 1304.2, 'sjomansgatan', 46.7, 57.7, 4],
];

/** For tests/solar-panels.mjs: the houses whose floors are set here. */
export const FLOORS = HOUSES.map(([x, z, , floor]) => [x, z, floor]);

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES.map((h) => h.slice(0, 3)), LOOKS);
  for (const b of buildings) {
    const house = LOOKS[b.look] && houseAt(HOUSES, b.r[0]);
    if (!house) continue;
    b.floor = house[3]; b.exact = 1; b.h = b.e = Math.round((house[4] - house[3]) * 10); b.f = house[5] ?? b.f;
    if (b.look.startsWith('terminal')) b.doors = []; // drawn with the walls
  }
  return found;
}
