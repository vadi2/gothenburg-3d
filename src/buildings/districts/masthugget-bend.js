// The houses in the bend of Fjärde Långgatan (18 to 28), cut apart in pipeline/blocks/masthugget_bend.py, the furniture shop at Bangatan 19 and the garden between the towers of Bangatan 32 to 40.
// Colours and roofs off the city's aerial photo of 2025, which sees the fronts on the street at a slant: ochre, the easternmost beige. Heights from its survey.
// Not seen: the walls to the garden, the ground floors, where exactly the ridges lie, and what the shop's walls look like close up.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

const bend = (more) => ({ style: LAMELLA, plain: 1, walls: ['#cdb27c'], hall: 4, roof: 'gabled', eaves: 0.35, stack: 0, ...more });
/** The eaves to the garden are 5.7 m over those of the street: behind the ridge a short slope of red tiles, before it a long dark one down to the street. */
const slope = (street, col) => bend({ pitch: 0.8, steep: 1, tiles: 1, felt: '#c0705f', falls: [-1262, -1040], higher: 5.5, sheetBy: { col, at: [street] } });

const HALL = [[-1913.6, 1154.5], [-1924.3, 1134.1], [-1909.4, 1126.7], [-1899.6, 1145.5]]; // its corners: south, west, north, east
/** Each of the four vaults in five faces: a steep one on either side and two flat ones between them. */
const vaults = Array.from({ length: 4 }, (_, i) => {
  const at = (from, to) => {
    const P = (v, east) => { const [a, b] = east ? [HALL[3], HALL[2]] : HALL; return [a[0] + (b[0] - a[0]) * ((i + v) / 4), a[1] + (b[1] - a[1]) * ((i + v) / 4)]; };
    return [...P(from, 0), ...P(from, 1), ...P(to, 1), ...P(to, 0)];
  };
  return [{ at: at(0, 0.22), skin: 'white', rise: 0.8, ridge: 1 }, { at: at(0.22, 0.78), skin: 'white', walls: 0.8, rise: 0.4 }, { at: at(0.78, 1), skin: 'white', rise: 0.8, ridge: 0 }];
}).flat();
const shop = (more) => ({ style: LAMELLA, plain: 1, hall: 3, walls: ['#e0cfae'], roof: 'gabled', tiles: 1, felt: '#c98468', pitch: 0.36, eaves: 0.3, stack: 0, ...more });

export const LOOKS = {
  bendWest: bend({ walls: ['#c9cfbf'], roof: 'half_hipped', tiles: 1, felt: '#96634f', pitch: 0.75, sheetBy: { col: '#c3d2bd', at: [[-1340, 1060]] } }),
  bendRed: slope([-1285, 1048], '#8a868b'),
  bendBlack: slope([-1270, 1050], '#4d4a4b'),
  bendOrange: bend({ tiles: 1, felt: '#bb7a5e', pitch: 0.6 }),
  bendEast: bend({ walls: ['#d5c9ae'], roof: 'flat', cap: '#8d949c', deck: ['#9aa1ab'], noPlant: 1 }),
  tibergsWing: shop(), tibergsHall: shop({ hall: 2, roof: 'flat', cap: '#e2e3df', deck: ['#d9dad5'], noPlant: 1, works: vaults }), tibergsLink: shop({ hall: 1, roof: 'flat', cap: '#c9d2cb', deck: ['#b9c6be'], noPlant: 1 }),
  // A garden on the roof of the garage, one floor above the street: dark slabs, in the photo with tables and beds.
  towerGarden: { style: INDUSTRY, plain: 1, blind: 1, gable: '#a59c92', walls: ['#a59c92'], roof: 'flat', cap: '#8d8b86', deck: ['#5c5a57'], noPlant: 1, street: 1, paved: 1 },
};

const HOUSES = [
  [-1317.1, 1045.4, 'bendWest'], [-1303.6, 1065.4, 'bendRed'], [-1276.9, 1078.5, 'bendBlack'], [-1250.5, 1082.9, 'bendOrange'], [-1233.4, 1091.2, 'bendEast'],
  [-1897.8, 1150.5, 'tibergsWing'], [-1890.8, 1129.4, 'tibergsWing'], [-1903, 1128, 'tibergsLink'], [-1912, 1140.6, 'tibergsHall'],
  [-1810, 1333.8, 'towerGarden'],
];

/** The street doors: the map's addresses, moved to the wall. */
const DOORS = { bendEast: [-1241, 1075.5], bendOrange: [-1247, 1076], bendBlack: [-1263, 1074, -1284, 1068], bendRed: [-1297, 1059.4], bendWest: [-1310, 1043.4], tibergsWing: [-1885.2, 1131] };
/** Their dormers where the photo has them: x, z, one window each, colour. */
const DARK = '#4b4d50', RED = '#a8685e', PALE = '#dfe0da', DORMERS = {
  bendWest: [[-1319, 1047], [-1316.5, 1051.5]].map((at) => [...at, 1, '#b9c4b4']),
  bendRed: [[-1300.8, 1057.8], [-1295.2, 1064.6]].map((at) => [...at, 1, DARK]),
  bendBlack: [[-1287.9, 1069.4], [-1278.9, 1071.9], [-1275.8, 1072.8], [-1272.7, 1073.7], [-1262.7, 1076.5], [-1259.6, 1077.4]].map((at) => [...at, 1, DARK]),
  bendOrange: [[-1255.2, 1078, 1, RED], [-1247.1, 1078, 1, RED], [-1244.4, 1078, 1, RED], [-1253.7, 1087.6, 1, PALE], [-1246.8, 1087.6, 1, PALE]],
};

export function settle(buildings) {
  settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  for (const b of buildings) {
    if (DOORS[b.look]) b.doors = DOORS[b.look];
    if (DORMERS[b.look]) b.perched = DORMERS[b.look];
    if (LOOKS[b.look]?.higher) b.attic = 'row'; // the garden's wall is a storey higher: windows there too
  }
}
