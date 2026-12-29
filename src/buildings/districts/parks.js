// Houses in parks, cemeteries and at Liseberg. The map gives most of them neither a class nor a height, and the guess for those is a town house
// of three or four floors. Real ones are lodges, chapels, kiosks and cottages of one floor or two; how high exactly is made up.
import { LAMELLA, MODERN, WOOD } from '../styles.js';
import { signedArea } from '../shapes.js';
import { settlePostwar } from '../postwar.js';
import { landIn } from './land.js';

export const LOOKS = {
  lodge: { style: WOOD, walls: ['#7d3b30', '#d9cfae', '#d8d6cd', '#6a4a38', '#b7a06a'], roof: 'gabled', h: [32, 12] },
  logHouse: { style: WOOD, walls: ['#4b3a2f'], roof: 'gabled' },
  pavilion: { style: MODERN, seed: 60, walls: ['#dfdeda'], roof: 'flat', cap: '#c9c8c3' },
  // Liseberg: white and dusty pink plaster; the roofs as in the aerial photo, green sheet where that is not known.
  fairground: { style: LAMELLA, plain: 1, walls: ['#e2dfd8', '#d3b8ae', '#e6e2d6', '#c7a89f', '#dcd3c0'], roof: 'hipped', sheet: ['#7f9a88', '#8ea896', '#6d8577'], asSeen: 1, cap: '#7f9a88', h: [40, 24] },
};

// Slottsskogen's houses with a photo, docs/reference/korsvagen-liseberg-orgryte.md: a point inside (metres east and north), look, height in metres.
const HOUSES = [
  [-1032, -2249, 'logHouse', 5.5], [-1021, -2228, 'logHouse', 5.5], // Gräfsnäsgården, two low floors
  [-1041, -2479, 'logHouse', 3.6],                                  // Hallandsstugan, one floor and an attic
  [-1182, -2661, 'pavilion', 6],                                    // the white restaurant of 1936 by the big pond
];

// Outlines from the map's own land use, corners within 22 m left out (metres east and north).
const inPark = landIn([
  [-947, -1848, -866, -1983, -895, -2293, -968, -2524, -1052, -2659, -1294, -2906, -1356, -2900, -1699, -3036, -1826, -3053, -1949, -2834, -1969, -2726, -2061, -2666, -2031, -2602, -2104, -2585, -2122, -2456, -2090, -2252, -2017, -2182, -2030, -2146, -1938, -2023, -1788, -2032, -1692, -1901, -1628, -1881, -1623, -1851, -1712, -1790, -1758, -1683, -1730, -1661, -1766, -1658, -1742, -1620, -1756, -1434, -1696, -1552, -1697, -1641, -1614, -1679, -1510, -1640, -1480, -1526, -1258, -1491, -1205, -1628, -1234, -1643, -1241, -1777, -1277, -1773, -1283, -1805, -1216, -1835, -1208, -1906, -1120, -1922, -1095, -1836],
  [-2635, -2577, -2673, -2711, -2649, -3066, -2601, -3190, -2620, -3319, -2819, -3519, -2886, -3477, -2918, -3379, -3044, -3364, -3139, -3275, -3262, -2980, -3208, -2934, -3350, -2820, -3366, -2719, -2699, -2566],
  [-2191, 1023, -2074, 1061, -1733, 1045, -1614, 966, -1512, 968, -1629, 1180, -1606, 1242, -1668, 1254, -1665, 1359, -1626, 1395, -1652, 1481, -1577, 1455, -1529, 1482, -1509, 1424, -1590, 1394, -1542, 1240, -1409, 1223, -1425, 1144, -1361, 1105, -1398, 786, -1441, 795, -1492, 747, -1547, 604, -1659, 586, -1853, 584, -1781, 582, -1626, 658, -1647, 694, -1798, 620, -1819, 665, -1770, 676, -1845, 749, -1879, 713, -1860, 612, -1884, 603, -1972, 703, -2271, 690, -2323, 778, -2305, 820, -2228, 826, -2206, 899, -2247, 954],
  [3099, 701, 2961, 535, 2762, 705, 2334, 796, 2317, 775, 2243, 944, 2393, 1053, 2746, 1089, 2946, 978],
  [-910, -2611, -676, -2689, -751, -2773, -699, -2886, -614, -2936, -652, -3148, -767, -3427, -828, -3336, -903, -3323, -885, -2978, -969, -2757, -1033, -2733],
  [-1835, 2492, -1885, 2317, -2063, 2324, -2482, 2399, -2709, 2538, -2709, 2560, -1806, 2560, -1806, 2538], // 22 m beyond the edge of the map, for the houses across it
  [268, -390, 375, -366, 376, -183, 491, -86, 464, 2, 632, -11, 644, -172, 594, -283, 548, -276, 489, -328, 503, -365, 382, -461, 311, -407, 235, -410],
  [-683, -1079, -564, -1232, -586, -1304, -632, -1296, -697, -1377, -765, -1336, -757, -1265, -793, -1282, -839, -1169, -781, -1141, -793, -1105, -747, -1063],
  [1273, 292, 1326, 382, 1450, 310, 1363, 112, 1331, 132, 1322, 83, 1169, 104],
  [2472, 109, 2493, 221, 2634, 363, 2721, 224, 2710, 147],
  [3748, -557, 3690, -484, 3695, -326, 3638, -317, 3630, -242, 3745, -217],
  [-2057, -1033, -1912, -997, -1902, -1049, -1946, -1058, -1930, -1126, -2023, -1179, -2085, -1071],
]);
const inFair = landIn([[1341, -1276, 1299, -1167, 1538, -1113, 1584, -1135, 1662, -1347, 1758, -1331, 1797, -1581, 1636, -1582, 1643, -1678, 1524, -1673, 1375, -1284]]);

/** Gives the guessed houses in parks their look and a height to go with it. Returns how many. */
export function settle(buildings, chance) {
  let found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) {
    if (!b.g || b.mh || b.look || (b.c && b.c !== 'retail' && b.c !== 'commercial')) continue;
    const [x, y] = b.r[0], area = Math.abs(signedArea(b.r[0])) / 100;
    if (area < 60) continue; // huts have a rule of their own
    const fair = inFair(x, y);
    if (!fair && !inPark(x, y)) continue;
    b.look = fair ? 'fairground' : 'lodge';
    const { h } = LOOKS[b.look];
    if (!b.e) b.h = Math.round((h[0] + h[1] * ((chance(b) * 91) % 1)) * (area < 150 ? 0.9 : area > 500 ? 1.25 : 1.1));
    found++;
  }
  return found;
}
