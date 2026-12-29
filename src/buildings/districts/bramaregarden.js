// Brämaregården: the blocks round Kvilletorget and down to Lundbyleden, Hallegatan on the slope and the HSB towers at Vågmästareplatsen.
// What each house is: Göteborgs stadsmuseum's conservation programme, part 1, pages 400 to 411, and part 3 "Moderna Göteborg", with its photos.
// Heights: eaves in the city's base map (docs/reference/open-geodata.md). Read off the
// aerial photo: fronts are cream to pale yellow. Which block has which of the pale colours is a guess. The blocks round Kvilletorget
// house by house: bramaregarden-blocks.js.
import { LAMELLA, LANDSHOVDING, MODERN, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { houseAt, settleHouses } from './settle.js';

const every = (first, step, n) => Array.from({ length: n }, (_, i) => first + i * step), FEW = [1.5, 3.7];
const RUN_ON = [8, 0.7, 4.4]; // the roof runs on over the next house and round the corner, as in bramaregarden-blocks.js

export const LOOKS = {
  // Closed blocks of the 1920s round a planted yard: a floor of stone, two of wood, a tiled roof with a ridge.
  lundbyCourt: { style: LANDSHOVDING, walls: ['#ddd0a8', '#d8cfb4', '#dcd8c8', '#d3bf8e', '#cdd0c0', '#e0d9c6'], roof: 'gabled', tiles: 1, pitch: 0.7 },
  // Houses that took the place of the old ones round the square in about 1980 and look a little like them.
  kvilleSquare: { style: LAMELLA, plain: 1, walls: ['#ddd7c6', '#d9ceb0'], foot: [3, '#c9c1ae'], roof: 'gabled', tiles: 1, pitch: 0.6 },
  kvilleSlab: { style: LANDSHOVDING, seed: 223, lights: 0, walls: ['#bccccb'], foot: [3.47, '#c1c4c9'], hall: 3, roof: 'gabled', tiles: 1, pitch: 0.5 }, // Jägaregatan 8 and 10: pale blue boards over grey render, on photos of 2005 and 2021
  kvilleLowHouse: { style: LAMELLA, plain: 1, tight: 1, walls: ['#cfc9bb'], roof: 'flat', fresh: 1 }, // the low house in the largest yard, being built in 2025
  // Six blocks of eleven floors, 1958: yellow-brown brick, a low hipped roof of dark sheet, balconies behind glass.
  hsbTower: { style: LAMELLA, hall: 11, walls: ['#988667'], brick: 1, roof: 'hipped', pitch: 0.3, sheet: ['#3f454b'], rail: '#8b978f', glazed: 1 },
  hsbCentre: { style: MODERN, walls: ['#8f9a93'], seed: 62, foot: [3.6, '#4c5250'], roof: 'hipped', pitch: 0.18 }, // 1958, stone pillars and glazed slabs; its roof is green
  hillVilla: { style: WOOD, walls: ['#ded9cb', '#d9cda8', '#cfd3cc'], foot: [2.6, '#8a7b6c'], roof: 'hipped' }, // two floors of wood on a high floor of stone or brick
  oldBaths: { style: LAMELLA, plain: 1, walls: ['#d8d1bf'], roof: 'hipped', pitch: 0.6, sheet: ['#7d453c'] }, // 1915, roughcast
  // Brämaregatan 1, 1898 and 1915: grey-blue level boards from 2010 over brick with shops, under a steep slate roof with dormers; to the yard ochre sheet. The fronts: bramaregarden-art.js.
  kvilleFlatiron: {
    style: LANDSHOVDING, hall: 3, seed: 240, walls: ['#7e8288'], foot: [3.3, '#c9b98c'], clad: { col: '#c2a064', faces: [{ to: [-0.1, 0.995] }, { to: [-0.52, -0.85] }] },
    skirt: [1.2, 2.1, '#6c7478', 1], tiles: 1, tiled: 1, felt: '#7d776a', soffit: '#8b9197', stack: 0, lights: 0,
    art: [
      { kind: 'kvilleFront', near: [-1016.7, 1302.1], at: [...FEW, 6.6, 8.6, 10.6, 12.6, 17.5, 19.6, 21.7, 23.8], pipes: [5.1, 25.6], dormers: [[2.6, 0.7, 0.08], [6.9], [11.2], [17.9], [22.1]],
        shops: [[1.6, 1.7], [3.9, 1.7], [6.3, 1, 1], [8.4, 1.5], [10.4, 1.5], [12.7, 1.5], [15.1, 1, 1], [17.6, 1.3], [19.7, 1.3], [21.8, 1.3], [24, 1.3]], sign: [0.4, 13.8] },
      { kind: 'kvilleBay', near: [-1016.7, 1302.1], from: 14, to: 16.3, out: 0.87 },
      { kind: 'kvilleFront', near: [-1029.9, 1312.9], at: [1.5, 3.7, 5.9], shops: [[1.6, 1.3], [3.8, 1.3], [6, 1.3]], dormers: [[1.4], [5.5]] },
      { kind: 'kvilleFront', near: [-1026.9, 1286.4], end: 1, at: [...FEW, ...every(6.5, 2.27, 12)], pipes: [5.1, 32.4], dormers: [[2.6, 0.7, 0.08], [8], [13.3], [17.4], [21.6], [26.3], [30.1]],
        shops: [[1.6, 1.7], [3.9, 1.7], [6.3, 1, 1], [8.8, 2.4], [12, 2.4], [14.4, 1, 1], [17, 2.4], [20.2, 2.4], [22.6, 1, 1], [25.2, 2], [28, 2], [30.6, 1.3]], sign: [0.4, 7.2] },
      { kind: 'kvilleFront', near: [-1008.9, 1289.4], at: [1.5, 6.95], doors: [3.45], shops: [[1.6, 1.8], [3.45, 1.1, 1], [5.2, 1.8], [7, 1.1, 1]], sign: [0.3, 8.1], awning: [0.3, 8.1], dormers: [[4.2, 1, -0.2]] },
      ...[1, 2].map((k) => ({ kind: 'balcony', near: [-1008.9, 1289.4], hex: '#84796a', w: 3.4, m: 3.9, y: k * 3.3 + 0.3 })),
      { kind: 'kvilleCap', near: [-1008.9, 1289.4], ring: [[-1015.4, 1285.8], [-1010.5, 1285.5], [-1007.2, 1293.3], [-1010.8, 1296.6]], rise: 3.7, front: 1.9, side: 1.3, ridge: 0.7 },
    ],
  },
  // Jägaregatan 14, 1912, on the corner of Myntgatan: painted sheet over a rendered floor, homes on all floors, red folded sheet on the roof, white windows of 2024. Number 16: yellow over a pale floor.
  jagareSheet: { style: LANDSHOVDING, hall: 3, seed: 240, walls: ['#ddd6c3'], foot: [3.3, '#c9c2b4'], sheet: '#8d4a43', joined: RUN_ON },
  jagareYellow: { style: LANDSHOVDING, hall: 3, seed: 240, walls: ['#dcc173'], foot: [3.1, '#dcd8cc'], tiles: 1, felt: '#c67a4e', joined: RUN_ON },
};

// The middle of the box round each house (metres east and south), its look, and its eaves in decimetres where they are not the map's.
const CORNERS = [
  [-1025.2, -1300.2, 'kvilleFlatiron', 101, 1], // Brämaregatan 1
  [-1328.6, -994.5, 'jagareSheet'], [-1347, -1002, 'jagareYellow'],
];
// What stands on their roofs, from the aerial photo of 2025.
const ROOFS = [
  [-1025.2, -1300.2, [{ kind: 'stack', at: [-1015, -1293.7, -1019, -1297.5, -1023.1, -1301.2, -1027.5, -1305.3], w: 1.3, d: 0.7, up: 0.9, col: '#4c5156', way: [0.68, 0.73] }]],
  [-1328.6, -994.5, [{ kind: 'pane', at: [-1336.6, -1005, -1330.9, -1004.7, -1327.6, -1004.4, -1323.3, -1004], w: 0.9, d: 1.2 }, { kind: 'pane', at: [-1320.6, -1000.9, -1320.7, -997.6], w: 0.9, d: 1.2 }]],
  [-1347, -1002, [{ kind: 'pane', at: [-1352.7, -1006.6, -1348.4, -1006.3, -1344.9, -1006, -1341, -1005.6], w: 0.8, d: 1.2 }, { kind: 'box', at: [-1353.4, -998.6, -1349.5, -998.4, -1345.3, -998, -1341.1, -997.7], w: 2, d: 2.2, col: '#d9d5cb' }]],
];

// A point inside each house (metres east and north), its look, its height in metres (2: measured at the eaves, also where the map has one).
const HOUSES = [
  [-1317, 1213, 'lundbyCourt', 11.0],
  [-1354, 1210, 'lundbyCourt', 9.3],
  [-1281, 934, 'kvilleSlab', 10.4, 2],
  [-1267, 905, 'kvilleSlab', 10.4, 2],
  [-1117, 1376, 'kvilleSquare', 12.3, 2], // Kvillegatan 20
  [-1078, 1321, 'kvilleSquare', 13.6, 2], // Brämaregatan 3
  [-1077, 1251, 'kvilleLowHouse'],
  [-1503, 1458, 'hsbTower', 32.1, 2], // Virvelvindsgatan 8
  [-1477, 1416, 'hsbTower', 32.8, 2], // Virvelvindsgatan 6
  [-1435, 1448, 'hsbTower', 33.1, 2], // Virvelvindsgatan 4
  [-1358, 1409, 'hsbTower', 30.6, 2], // Virvelvindsgatan 2
  [-1396, 1383, 'hsbTower', 29.5, 2], // Hallegatan 15
  [-1373, 1341, 'hsbTower', 29.7, 2], // Hallegatan 13
  [-1311, 1335, 'hsbCentre', 9.7], [-1312, 1379, 'hsbCentre', 9.6],
  [-1402, 1187, 'hillVilla', 7.3], // Hallegatan 6
  [-1413, 1157, 'hillVilla', 9.9], // Hallegatan 4
  [-1373, 1127, 'hillVilla', 8.2], // Hallegatan 2
  [-1435, 1342, 'hillVilla', 8.9], // Hallegatan 20
  [-1442, 1362, 'hillVilla', 7.5], // Hallegatan 22
  [-1474, 633, 'oldBaths', 10.8], // Herkulesgatan 56
];

export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES) + settleHouses(buildings, CORNERS, LOOKS);
  for (const b of buildings) if (CORNERS.some((c) => c[2] === b.look)) b.tops = houseAt(ROOFS, b.r[0])?.[2];
  return found;
}
