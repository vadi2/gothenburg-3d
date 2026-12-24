// Lindholmshamnen, the homes of 2018 to 2024 round a dock, and the shipyard's workshops and offices next to them, house by house.
// Colours and heights from docs/reference/lindholmshamnen.md and gotaverken-halls.md. The yard behind the cranes is in src/landmarks/gotaverken.js.
import { INDUSTRY, LAMELLA, MODERN, STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const home = (walls, more) => ({ style: LAMELLA, fresh: 1, walls, roof: 'flat', cap: walls[0], ...more });
/** Wall and roof in the same metal, turning at a sharp edge. */
const metal = (col, more) => home([col], { roof: 'gabled', sheet: col, ...more });

// The great hall M1: metres from its north-west corner, along the north front and along the west front.
const m1 = (u, v) => [-1351.1 + 0.865 * u + 0.507 * v, 199.9 + 0.502 * u - 0.862 * v];
const part = (u0, u1, v0, v1) => [...m1(u0, v0), ...m1(u0, v1), ...m1(u1, v1), ...m1(u1, v0)];
const M1 = { ground: 1, brick: 1, wall: '#76503f', cap: '#4b4543' };

export const LOOKS = {
  dockWhite: home(['#dcdddf']),
  dockSand: home(['#d3c9b8']),
  dockGrey: home(['#c3c5c6']),
  dockRed: home(['#9b6455'], { brick: 1, felt: '#8a5c4b' }),
  dockSheet: home(['#5b6064']),
  dockGreen: metal('#8ba070', { plain: 1, tower: { ring: [-1402.3, 205.8, -1409.9, 224.1, -1420.5, 214.3, -1418, 206.8, -1414.6, 199.1], h: 28, ground: 1, wall: '#a9adae', cap: '#a9adae' } }),
  dockLow: metal('#7f9680', { plain: 1 }),
  dockOrange: metal('#d9704a', { plain: 1 }),
  dockTower: metal('#93a687'),
  hotelGlass: { style: MODERN, walls: ['#a9b1b8'], seed: 60, roof: 'flat', cap: '#aab0b4' },
  whiteBands: { style: MODERN, walls: ['#dadddd'], seed: 45, roof: 'flat', cap: '#d8dada' },
  yardBrick: { style: MODERN, walls: ['#6d443a', '#7a4d40'], brick: 1, seed: 140, roof: 'flat', cap: '#55595b' },
  m1: { style: INDUSTRY, hall: 2, walls: ['#7a5347'], brick: 1, roof: 'flat', cap: '#4b4543', tower: [
    { ...M1, ring: part(-0.1, 124.1, -0.1, 9.5), h: 24, style: MODERN, seed: 140 },
    { ...M1, ring: part(-0.8, 12, 9.4, 21.5), h: 28.5, style: MODERN, seed: 130 },
    { ...M1, ring: part(112, 124.8, 9.4, 21.5), h: 28.5, style: MODERN, seed: 130 },
  ] },
  closedBrick: { style: LAMELLA, walls: ['#5a4038'], brick: 1, blind: 1, gable: '#5a4038', roof: 'flat', cap: '#8a8c8c' },
  redSheet: { style: INDUSTRY, hall: 1, walls: ['#6f2f33'], roof: 'skillion', sheet: '#4b4a4d' },
  // Gothia, a hostel of 1920; Tornen, two towers of seven floors with glass between, 1989; Citadellet, a store of 1960 rebuilt in 1987: five floors
  // of plaster, two in dark sheet and glass. After the photos in the city's report on Götaverken's houses.
  hostel: { style: STONE, seed: 60, walls: ['#c08a4a'], roof: 'hipped', pitch: 0.55, sheet: '#4a484a' },
  hostelStair: { style: LAMELLA, plain: 1, tight: 1, walls: ['#c08a4a'], roof: 'flat', cap: '#4a484a', deck: ['#4a484a'] },
  apricot: { style: LAMELLA, plain: 1, walls: ['#dda05c'], foot: [1.2, '#8d8a84'], roof: 'hipped', pitch: 0.2, sheet: '#626668' },
  glassHall: { style: MODERN, walls: ['#c9cbc5'], seed: 255, roof: 'flat', cap: '#d3d3cc', deck: ['#a9b4ba'] },
  citadel: { style: LAMELLA, plain: 1, walls: ['#ded0a0'], foot: [3.4, '#b9b3a6'], roof: 'flat', cap: '#6a4a45', deck: ['#8ea896'], set: [5.6, 1.6, '#5d4643'] },
  // M2, 1958: red-brown brick, red window frames and gutters, very low roofs, the nave higher than the halls on either side.
  engineWorks: { style: MODERN, walls: ['#8a5a4b'], brick: 1, seed: 140, roof: 'gabled', pitch: 0.1, sheet: '#7f898d', cap: '#8a3d35' },
  // Uni3 by the river. Hotel The Pier is black glass, wine-red sheet towards Planetgatan; the tower beside it has a grid the colour of brass.
  pierHotel: { style: MODERN, walls: ['#33161c'], seed: 255, roof: 'flat', cap: '#6b2430', deck: ['#5b5f62'], set: [3.5, 2.5, '#6b2430'], gable: '#6b2430', ends: 0.74, strip: { from: 0.12, to: 0.88, col: '#5a1f2a', seed: 140 } },
  brassTower: { style: MODERN, walls: ['#978663'], seed: 140, roof: 'flat', cap: '#978663', deck: ['#6a6d6c'], set: [4, 4, '#6f5d40'] },
  tealPiers: { style: MODERN, walls: ['#cfcdc4'], seed: 130, roof: 'flat', cap: '#d6d4cc', deck: ['#b9ab93'] },
  blueGlass: { style: MODERN, walls: ['#2f5277'], seed: 255, roof: 'flat', cap: '#454b52', deck: ['#5a6066'] },
  blackGlass: { style: MODERN, walls: ['#1f2224'], seed: 255, roof: 'flat', cap: '#2b2e31', deck: ['#4e5459'] },
};

// A point inside each house (metres east and north), its look, its height in metres.
const HOUSES = [
  [-1515, 110, 'dockWhite'], [-1485, 122, 'dockSand'],
  [-1535, 158, 'dockWhite'], [-1507, 186, 'dockGrey'], [-1546, 211, 'dockGrey'],
  [-1494, 157, 'dockLow'],
  [-1458, 125, 'dockRed'], [-1465, 153, 'dockRed'], [-1441, 168, 'dockRed'], [-1459, 181, 'dockRed'], [-1486, 196, 'dockRed'],
  [-1464, 221, 'dockRed'], [-1478, 254, 'dockSheet'], [-1497, 265, 'dockSheet'], [-1515, 225, 'dockSheet'], [-1514, 243, 'dockSheet'],
  [-1408, 202, 'dockGreen'], [-1398, 228, 'dockOrange'], [-1377, 245, 'dockTower'],
  [-1542, 81, 'hotelGlass'], [-1417, 68, 'whiteBands'], [-1390, 7, 'whiteBands'],
  // Götaverken
  [-1278, 201, 'm1', 14.5],
  [-1210, 162, 'closedBrick', 11],
  [-1283, 274, 'redSheet', 10],
  [-1270, 361, 'hostel'], [-1243, 376, 'hostel'], [-1281, 336, 'hostel'], [-1264, 358, 'hostelStair'], [-1335, 422, 'citadel', 21.4, 1],
  [-1312, 372, 'apricot'], [-1283, 403, 'apricot'], [-1300, 390, 'glassHall'],
  [-1409, 340, 'engineWorks'], [-1372, 305, 'engineWorks'], [-1390, 322, 'engineWorks', 19, 1], // the nave's height is read off a photo
  // Uni3: read off a photo from Citadellet's roof
  [-1087, 378, 'pierHotel', 34.4, 1], [-1142, 348, 'brassTower', 48, 1], [-1217, 408, 'tealPiers'], [-1160, 417, 'blackGlass'], [-1244, 482, 'blueGlass'],
  // Not in the notes: brick like their neighbours, or as the map has them (a)
  [-1306, 291, 'yardBrick'], [-1313, 89, 'yardBrick'], [-1350, 83, 'yardBrick'], [-1247, 42, 'yardBrick', 13], [-1279, -8, 'yardBrick', 13], [-1240, 300, 'yardBrick', 7],
  [-1569, 319, 'dockSheet'], [-1600, 345, 'dockGrey'], [-1649, 316, 'dockSheet'], [-1204, 309, 'yardBrick', 13],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
