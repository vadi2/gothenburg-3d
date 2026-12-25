// Gamla Masthugget between Fjällgatan and Slottsskogen, from the city museum's conservation programme (Kulturhistoriskt värdefull bebyggelse i
// Göteborg, areas 14:B and 13): six blocks of landshövdingehus of 1905 to 1930 round Kompassgatan and Sjömansgatan, and Fjällgatan 3 to 9, begun
// in 1930 (Ingrid Wallberg and Alfred Roth). Cut into houses at the seams of the roofs on the city's aerial photo of 2025, which also shows what each
// roof is made of; heights from the city's base map. Not known: which house is which colour, so the colours are spread by chance over those in
// docs/reference/walls-and-windows.md; which of the oldest still have the decorated fronts that the programme mentions;
// and whether the houses with walls of more than 11 m, on the steep streets, show a cellar or a fourth floor there. They are drawn with four rows of windows.
import { LANDSHOVDING, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const TOWN = { style: LANDSHOVDING, walls: ['#e4d8b8', '#dac591', '#d6d5cc', '#c8ccbe', '#e0d6bf', '#cdb99c', '#e9e6de', '#8c5a50', '#7a8468'], roof: 'gabled', joined: [8, 0.62, 4.4] };
export const LOOKS = {
  kompassTile: { ...TOWN, tiles: 1 },
  kompassDark: { ...TOWN, sheet: '#565d62' },
  kompassRed: { ...TOWN, sheet: '#a8625a' },
  // The programme: smooth boards that come down over the ground floor; thicker walls and new windows since the 1980s. The photo shows balconies, not drawn.
  fjallgatan3: { style: WOOD, walls: ['#e2dfd3'], roof: 'gabled', tiles: 1, joined: TOWN.joined },
};

// Middle of each house on the map (x east, z south, metres), one line a block.
const TILE = [
  [-1464.5, 1430.2], [-1439.5, 1426.5], [-1429.5, 1448.5], [-1448.8, 1472.7], [-1448, 1498.2], [-1470.6, 1448.7],
  [-1339.7, 1382.5], [-1326.2, 1406.3], [-1323.5, 1424.2], [-1321, 1442], [-1318.3, 1459.7], [-1315.7, 1477.5], [-1348.9, 1408], [-1346.3, 1425.6], [-1343.6, 1443.5], [-1340.9, 1461.8], [-1338.2, 1480],
  [-1281.2, 1472.5], [-1295.2, 1455.6], [-1297.8, 1437.6], [-1300.5, 1419.6], [-1303.1, 1401.7], [-1302.5, 1384.2], [-1284.9, 1381.7], [-1280.4, 1398.6], [-1277.8, 1416.5], [-1275.1, 1434.7], [-1272.5, 1452.7],
  [-1380.5, 1487.4], [-1408.2, 1434.5], [-1402.8, 1415.2], [-1378.2, 1410.7], [-1369, 1430],
  [-1303.4, 1292], [-1292, 1318], [-1289.7, 1335.4], [-1298.6, 1354.8], [-1312.8, 1336.8], [-1315.2, 1321],
  [-1356.2, 1270.8], [-1384.3, 1284.8],
];
const DARK = [[-1402.7, 1471.4], [-1405.5, 1453], [-1366.4, 1448], [-1363.8, 1466], [-1365.4, 1253]];
const RED = [[-1390.5, 1264]];
const FJALLGATAN = [[-1345.5, 1173.7], [-1340.3, 1200.8], [-1372.9, 1210.1]];

export function settle(buildings) {
  const all = (list, look) => list.map(([x, z]) => [x, z, look]);
  return settleHouses(buildings, [...all(TILE, 'kompassTile'), ...all(DARK, 'kompassDark'), ...all(RED, 'kompassRed'), ...all(FJALLGATAN, 'fjallgatan3')], LOOKS);
}
