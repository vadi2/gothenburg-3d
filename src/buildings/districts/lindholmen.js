// Lindholmshamnen, the homes of 2018 to 2024 round a dock, and the shipyard's workshops and offices next to them, house by house.
// Colours and heights from docs/reference/lindholmshamnen.md and gotaverken-halls.md; the campus and
// the glass houses on the pier from air photos in the city's reports of 2023 and 2025, used as reference only. Skatberget is in skatberget.js. The yard behind the cranes is in src/landmarks/gotaverken.js.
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
  // Chalmers' campus: red-brown brick with bands of windows, flat dark roofs, sheds of brick from the yard's time between them.
  campusRed: { style: MODERN, walls: ['#7d4a3b'], brick: 1, seed: 62, roof: 'flat', cap: '#55595b', deck: ['#4b4f53'] },
  campusBanded: { style: LAMELLA, plain: 1, walls: ['#84503f'], brick: 1, roof: 'flat', cap: '#55595b', deck: ['#4b4f53'], bands: { col: '#a98a78', from: 0.12, to: 0.2 } },
  santos: { style: INDUSTRY, hall: 2, walls: ['#6b4538'], brick: 1, roof: 'flat', cap: '#4b4e50', deck: ['#4a4d50'] }, // 1946
  yardBlock: { style: LAMELLA, plain: 1, walls: ['#6f4a3d'], brick: 1, roof: 'flat', cap: '#6a6d6e', deck: ['#5b5f61'] },
  engineHall: { style: INDUSTRY, hall: 2, walls: ['#5f4038'], brick: 1, roof: 'flat', cap: '#44484c', deck: ['#45494d'] },
  paleShed: { style: LAMELLA, plain: 1, walls: ['#a9a49b'], roof: 'flat', cap: '#83898c' },
  greySchool: { style: MODERN, walls: ['#47464a'], seed: 80, roof: 'flat', cap: '#3b3d41', deck: ['#3e4145'] },
  brownSchool: { style: LAMELLA, plain: 1, walls: ['#7a5748'], brick: 1, roof: 'flat', cap: '#4f5356', deck: ['#4a4d50'] },
  studentSheet: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#66737d'], roof: 'gabled', pitch: 0.25, sheet: '#4a5563' },
  parkDeck: { style: INDUSTRY, hall: 3, walls: ['#d3d4d0'], roof: 'flat', cap: '#d8d9d5', deck: ['#a7a7a2'] },
  pointBrick: { style: LAMELLA, walls: ['#5b4037'], brick: 1, roof: 'flat', cap: '#45474a', rail: '#8d989c', glazed: 1 },
  paleSlab: { style: LAMELLA, fresh: 1, walls: ['#d3cfc6'], roof: 'flat', cap: '#55595c', deck: ['#4d5154'] },
  // The pier: glass on the side of the dock, white bands elsewhere.
  navet: { style: MODERN, walls: ['#4b6f80'], seed: 220, foot: [7.5, '#3a4247'], roof: 'flat', cap: '#3c464c', deck: ['#43484c'] },
  dockGlass: { style: MODERN, walls: ['#5d7f7a'], seed: 220, roof: 'flat', cap: '#dfe1e0', deck: ['#76684f'], planted: 1 },
  whiteDark: { style: MODERN, walls: ['#d5d8d8'], seed: 45, roof: 'flat', cap: '#6b6f71', deck: ['#575b5d'] },
  ericsson: { style: MODERN, walls: ['#dcdedd'], seed: 62, roof: 'flat', cap: '#e4e6e6', deck: ['#dfe1e2'] },
  blackPlanted: { style: MODERN, walls: ['#26282a'], seed: 62, roof: 'flat', cap: '#2b2c2e', deck: ['#6f6748'], planted: 1 },
  brownWhite: { style: MODERN, walls: ['#6d574c'], brick: 1, seed: 45, roof: 'flat', cap: '#d5d8d8', deck: ['#d9dbdc'] },
  yardWhite: { style: LAMELLA, plain: 1, tight: 1, walls: ['#d3d2ca'], roof: 'flat', cap: '#8b8e8e', deck: ['#55595c'] },
  longHall: { style: INDUSTRY, hall: 1, walls: ['#7d5546'], brick: 1, roof: 'gabled', pitch: 0.25, sheet: '#4c4f52' },
  closedBrick: { style: LAMELLA, walls: ['#5a4038'], brick: 1, blind: 1, gable: '#5a4038', roof: 'flat', cap: '#8a8c8c' },
  redSheet: { style: INDUSTRY, hall: 1, walls: ['#6f2f33'], roof: 'skillion', sheet: '#4b4a4d' },
  // Gothia, a hostel of 1920; Tornen, two towers of seven floors with glass between, 1989; Citadellet, a store of 1960 rebuilt in 1987: five floors
  // of plaster, two in dark sheet and glass. After the photos in the city's report on Götaverken's houses.
  hostel: { style: STONE, seed: 60, walls: ['#c08a4a'], roof: 'hipped', pitch: 0.55, sheet: '#4a484a' },
  hostelStair: { style: LAMELLA, plain: 1, tight: 1, walls: ['#c08a4a'], roof: 'flat', cap: '#4a484a', deck: ['#4a484a'] },
  apricot: { style: LAMELLA, plain: 1, walls: ['#e4b086'], foot: [1.2, '#8d8a84'], roof: 'hipped', pitch: 0.2, sheet: '#626668' },
  glassHall: { style: MODERN, walls: ['#c9cbc5'], seed: 255, roof: 'flat', cap: '#d3d3cc', deck: ['#a9b4ba'] },
  citadel: { style: LAMELLA, plain: 1, walls: ['#ded0a0'], foot: [3.4, '#b9b3a6'], roof: 'flat', cap: '#6a4a45', deck: ['#8ea896'], set: [5.6, 1.6, '#5d4643'] },
  // M2, 1958: red-brown brick, very low roofs, the nave higher than the halls on either side. Its red window frames and gutters are not drawn.
  engineWorks: { style: MODERN, walls: ['#8a5a4b'], brick: 1, seed: 140, roof: 'gabled', pitch: 0.1, sheet: '#7f898d' },
  // Uni3 by the river. Hotel The Pier is black glass, wine-red sheet towards Planetgatan; the tower beside it has a grid the colour of brass.
  pierHotel: { style: MODERN, walls: ['#33161c'], seed: 255, roof: 'flat', cap: '#6b2430', deck: ['#5b5f62'], set: [3.5, 2.5, '#6b2430'], gable: '#6b2430', ends: 0.72, strip: { from: 0.12, to: 0.88, col: '#5a1f2a', seed: 140 } },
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
  [-1306, 291, 'yardBrick'], [-1313, 89, 'yardBrick'], [-1350, 83, 'yardBrick'], [-1247, 42, 'yardBrick'], [-1240, 300, 'yardBrick', 7],
  [-1569, 319, 'dockSheet'], [-1600, 345, 'dockGrey'], [-1649, 316, 'dockSheet'], [-1204, 309, 'yardBrick', 13],
  // Chalmers' campus and what is left of the yard round it
  [-1781, -54, 'campusRed'], [-1792, -77, 'campusRed'], [-1803, -101, 'campusRed'], [-1757, -124, 'campusRed'], [-1681, -102, 'campusRed'],
  [-1816, -36, 'campusBanded'], [-1838, -83, 'campusBanded'],
  [-1862, -169, 'santos'], [-1798, -206, 'yardBlock'], [-1784, -213, 'yardBlock'], [-1813, -199, 'yardBlock'], [-1821, -268, 'yardBlock'],
  [-1754, -240, 'engineHall'], [-1831, -289, 'paleShed'], [-1900, -264, 'greySchool'],
  [-1779, -320, 'brownSchool'], [-1803, -364, 'brownSchool', 15.8, 1], [-1875, -313, 'yardBlock'], [-1860, -327, 'yardBlock'],
  [-1718, -194, 'studentSheet'], [-1738, -184, 'studentSheet'], [-1764, -172, 'studentSheet'], [-1784, -162, 'studentSheet'],
  [-1863, -15, 'parkDeck'], [-1803, 84, 'pointBrick'], [-1833, 84, 'pointBrick'], [-1840, 121, 'paleSlab'],
  // The pier, and Theres Svenssons gata and Bror Nilssons gata east of the dock
  [-1587, -21, 'navet'], [-1533, -89, 'dockGlass'], [-1584, -116, 'whiteDark'], [-1511, -211, 'ericsson'],
  [-1358, -58, 'blackPlanted'], [-1331, -121, 'brownWhite'], [-1255, -50, 'yardWhite'], [-1280, -9, 'yardWhite'],
  [-1293, -53, 'yardBrick'], [-1205, -32, 'longHall'],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
