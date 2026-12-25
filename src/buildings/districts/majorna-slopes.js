// Eight blocks in Majorna, on Gråberget, Stigberget and in Olivedal that the map drew as one house each, though they step down steep streets: from the
// top to the bottom of Såggatan the eaves of one block fall by almost 8 m. Cut at the seams of the roofs on the city's aerial photo of 2025, which also
// shows what each roof is made of; heights from the city's base map. The walls are as they were for the whole block, from the programmes named in
// karl-johanstorget.js, hangmattan.js, graberget.js, olivedal.js and stigberget.js; those on Slottsskogsgatan
// and of the younger houses in Skogen are a guess. Not known: the colour of each house, and which of the houses round the yard at
// Repslagaregatan are of 1881, with a low roof, and which of 1904, with a broken one, a corner tower and a gable: neither is drawn.
import { LAMELLA, LANDSHOVDING, STONE, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const JOINED = [8, 0.62, 4.4], RED = '#9c5f56';
const JORDKLOTET = { style: LANDSHOVDING, walls: ['#d6d5cc'], seed: 100, joined: [8, 0.7, 4.4] };
const ESKULAPIUS = { style: LANDSHOVDING, walls: ['#ddd0b4'], seed: 205, dormers: 1, sheet: RED, cap: RED, joined: [8, 0.7, 4.4] };
const SMUGGLAREN = { style: STONE, walls: ['#bba983', '#b4a07a', '#c0b08c'], brick: 1, seed: 91, roof: 'gabled', joined: JOINED };
const KABELGATAN = { style: LAMELLA, walls: ['#b08d55'], brick: 1, rail: '#8f8a82', roof: 'gabled', joined: JOINED, dress: { fronts: [{ to: [0.93, 0.37], parts: [{ from: 0, upto: 1, bands: 1, every: 4.6, gap: 0.8, frame: '#3f3029', line: '#c9b98f' }] }] } };
const HANGMATTAN = { style: LAMELLA, walls: ['#e2cf9f'], tiles: 1, roof: 'gabled', joined: JOINED, balcony: { cols: ['#e6dfcc'], court: 1, every: 2, from: 1 } };
export const LOOKS = {
  // Kolumbus, between Kaptensgatan and Kommendörsgatan, 1897 to 1900. In its wings two rows of houses stand back to back, half as deep.
  kolumbus: { style: LANDSHOVDING, walls: ['#e0d6bf', '#dac591', '#d6d5cc', '#cdb99c'], roof: 'gabled', sheet: '#96584f', joined: [8, 0.62, 3] },
  // Both sides of Såggatan, see karl-johanstorget.js; the houses at the north corners have a bay with a rounded roof. The west side of Jordklotet: tiles to the street, sheet to the yard.
  jordklotet: { ...JORDKLOTET, dormers: 1, sheet: RED, cap: RED },
  jordklotetCorner: { ...JORDKLOTET, dormers: 1, sheet: RED, cap: RED, towers: [[-2465.6, -1287.5, 2.5, 'dome', 0.4]] },
  jordklotetTile: { ...JORDKLOTET, tiles: 1, felt: '#947868', sheetBy: { col: '#96605a', at: [[-2507, 1317], [-2500, 1356], [-2490, 1372], [-2485, 1337]] } },
  eskulapius: ESKULAPIUS,
  eskulapiusCorner: { ...ESKULAPIUS, towers: [[-2447.2, -1284, 2.1, 'swept', 0.4]] },
  hangmattanStep: HANGMATTAN,
  // Smugglaren, 1902 to 1910; its west side is younger, under dark sheet, with a low part in front.
  smugglarenRed: { ...SMUGGLAREN, sheet: '#8a4f47' },
  smugglarenGreen: { ...SMUGGLAREN, sheet: '#a3c0b0' },
  smugglarenOrange: { ...SMUGGLAREN, sheet: '#97523f' },
  smugglarenBrown: { ...SMUGGLAREN, sheet: '#86625a' },
  smugglarenWest: { style: LAMELLA, plain: 1, walls: ['#bba983'], brick: 1, roof: 'gabled', sheet: '#666d70' },
  smugglarenLow: { style: LAMELLA, plain: 1, walls: ['#bba983'], brick: 1, roof: 'flat', cap: '#d9dad6' },
  // Kabelgatan: three houses of 1950 in pale boards under orange tiles between four of brick with bands of dark windows under grey sheet.
  kabelgatanTile: { style: WOOD, seed: 6, walls: ['#a69c8e'], roof: 'gabled', tiles: 1, joined: JOINED },
  kabelgatanSheet: { ...KABELGATAN, sheet: '#5d656c' },
  kabelgatanNorth: { ...KABELGATAN, sheet: '#6b736d' },
  // The corner of Slottsskogsgatan, on both streets.
  slottsskogRow: { style: LANDSHOVDING, walls: ['#e4d8b8', '#e0d6bf'], tiles: 1, roof: 'gabled', joined: JOINED },
  // Skogen, on Stigberget: 1881 and 1904; plaster of 1942 at the north-west; and along the south side flats of the 1980s.
  skogen: { style: LANDSHOVDING, walls: ['#d6d0c0'], sheet: RED, joined: JOINED },
  skogen1942: { style: LAMELLA, plain: 1, walls: ['#d8d0bc'], tiles: 1, joined: JOINED },
  skogen1980: { style: LAMELLA, walls: ['#dedad0'], tiles: 1, roof: 'gabled', joined: JOINED },
};

// Middle of each house on the map (x east, z south, metres).
const HOUSES = {
  kolumbus: [[-2143, 1282.8], [-2153.7, 1266.6], [-2143.7, 1260.2], [-2161.2, 1233.2], [-2169.4, 1219.2], [-2177, 1204.6], [-2185.1, 1190.8], [-2178.2, 1167.8], [-2186, 1158], [-2158.5, 1175.6],
    [-2150.8, 1190.4], [-2142.8, 1204.4], [-2135.2, 1218.6], [-2127, 1232.8], [-2110.9, 1242.6], [-2102, 1259.4], [-2119.8, 1262.2]],
  jordklotet: [[-2458, 1370.6], [-2478.2, 1376], [-2463.6, 1310.1], [-2457.9, 1331.5], [-2462, 1339.9], [-2453.4, 1348], [-2447, 1375.4]],
  jordklotetCorner: [[-2474.8, 1308.6]],
  jordklotetTile: [[-2497.7, 1387], [-2501.7, 1370.7], [-2510.8, 1360.4], [-2504, 1346.2], [-2517, 1339.6], [-2521, 1324.4], [-2512.4, 1309.8]],
  eskulapius: [[-2390.2, 1363.6], [-2403.1, 1351.8], [-2426.1, 1346], [-2420.6, 1326], [-2434.8, 1313], [-2437.1, 1300.6], [-2392, 1355.7], [-2365.2, 1343], [-2369.6, 1333]],
  eskulapiusCorner: [[-2421, 1286.6]],
  hangmattanStep: [[-2173.8, 1292.2], [-2181, 1277.2], [-2187.8, 1265], [-2194.9, 1252.4], [-2211.2, 1223.4], [-2230, 1192.9], [-2251.4, 1205.8], [-2273.2, 1226], [-2272, 1248], [-2267.6, 1263.8], [-2255.4, 1299.4]],
  smugglarenRed: [[-1003.6, 1575.2], [-1001.4, 1560.6], [-1009.6, 1546.6], [-1004.5, 1535.8], [-1039.8, 1523.8], [-988.3, 1525.3], [-986.4, 1547.4]],
  smugglarenGreen: [[-1023.2, 1536.4], [-1021.8, 1512.4]],
  smugglarenOrange: [[-1008.3, 1513.1]],
  smugglarenBrown: [[-1041.7, 1600.2], [-1004.8, 1598.5], [-1030.9, 1571.9]],
  smugglarenWest: [[-1078.9, 1556.8]],
  smugglarenLow: [[-1076.7, 1607.8]],
  kabelgatanTile: [[-2594.2, 1725.7], [-2602.4, 1706.7], [-2609, 1690.6]],
  kabelgatanSheet: [[-2587.4, 1747.6], [-2578.8, 1767.7], [-2569.8, 1789.5]],
  kabelgatanNorth: [[-2617.6, 1671.9]],
  slottsskogRow: [[-2324.5, 2216.6], [-2313.9, 2195.2], [-2308.9, 2174.4], [-2303.7, 2153.2], [-2348.8, 2223.6], [-2369.9, 2223.8], [-2391.2, 2224]],
  skogen: [[-1703, 1208], [-1703.4, 1218.8]],
  skogen1942: [[-1728, 1189.4]],
  skogen1980: [[-1696.4, 1238.2], [-1716, 1237.4], [-1737.6, 1230.2]],
};

export const settle = (buildings) => settleHouses(buildings, Object.entries(HOUSES).flatMap(([look, list]) => list.map((p) => [...p, look])), LOOKS);
