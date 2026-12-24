// Majorna round Karl Johanstorget and Såggatan, thirty-odd blocks of landshövdingehus, from the city museum's conservation programme
// (Kulturhistoriskt värdefull bebyggelse i Göteborg, area 20-23:C), whose map shows which blocks belong to it. South of Amiralitetsgatan they
// are of 1910 to 1940, round large yards, under tiles; between there and Oscarsleden stand the older ones of 1880 to 1910, under sheet.
// The programme gives storeys, materials and roofs, not the colour of each house: the colours are spread by chance over those in
// docs/reference/walls-and-windows.md. Left as they were: kvarteret Kärret and the houses at Hansgatan, partly rebuilt after 1970.
import { LAMELLA, LANDSHOVDING, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const WALLS = ['#e4d8b8', '#dac591', '#d6d5cc', '#c8ccbe', '#e0d6bf', '#cdb99c', '#e9e6de', '#8e9393', '#8c5a50', '#7a8468'];
export const LOOKS = {
  majornaTile: { style: LANDSHOVDING, walls: WALLS, roof: 'gabled', tiles: 1 },
  // Dicksonska stiftelsen's younger house in Vagnborgen, 1931: the boards go all the way down over the ground floor.
  vagnborgen: { style: WOOD, walls: ['#dfd3bf'], roof: 'hipped', tiles: 1 },
  // Kaptensgatan, 1897 to 1900.
  majornaSheet: { style: LANDSHOVDING, walls: ['#e0d6bf', '#dac591', '#d6d5cc', '#cdb99c'], roof: 'gabled', sheet: ['#7e4c42', '#85544a'] },
  // Both sides of Såggatan, 1900 to 1924: broken roofs of red sheet with a row of dormers, and at the north corners a bay with a rounded roof and a spire
  // (Eskulapius) and a broad one under a lantern (Jordklotet, drawn round as well). Ground floors in Jordklotet mostly of brick, in Eskulapius of all kinds.
  eskulapius: { style: LANDSHOVDING, walls: ['#ddd0b4'], seed: 205, dormers: 1, sheet: '#9c5f56', cap: '#9c5f56', towers: [[-2447.2, -1284, 2.1, 'swept', 0.4]] },
  jordklotet: { style: LANDSHOVDING, walls: ['#d6d5cc'], seed: 100, dormers: 1, sheet: '#9c5f56', cap: '#9c5f56', towers: [[-2465.6, -1287.5, 2.5, 'dome', 0.4]] },
  // The steam bakery in the corner of Eskulapius, stone houses of 1909 to 1936: pale sheet and white walls to the yard on the aerial photo, the street side a guess.
  bakery: { style: LAMELLA, walls: ['#dedace'], roof: 'gabled', sheet: '#9aa6a5', cap: '#b4bdbb', balcony: { cols: ['#e4e4de'], court: 1, every: 3, min: 12 } },
};

const THREE_FLOORS = 103; // dm, as the map has it where somebody has counted the floors
const RED_TILES = ['#bd8a74', '#b07f6c', '#a87767', '#b8917f']; // as on a sunlit photo: the roofs are drawn darker
// Middle of each block on the map (x east, z south, metres).
const TILE = [
  [-2575, 1470], [-2521, 1459], [-2424, 1527], [-2537, 1542], [-2501, 1531], [-2513, 1575], [-2463, 1568], [-2470, 1523], [-2402, 1588], [-2434, 1596], [-2326, 1589], [-2314, 1478],
  [-2182, 1578], [-2201, 1472], [-2237, 1684], [-2201, 1762], [-2137, 1722], [-2113, 1780], [-2068, 1849], [-2174, 1858], [-2252, 1794], [-2169, 1889], [-2160, 1664], [-2249, 1870],
  [-2218, 1915], [-2232, 1988], [-2245, 2061], [-2255, 2135], [-2260, 2206], [-2172, 2199], [-2097, 1317], [-2030, 1405], [-1980, 1356], [-1948, 1403], [-2018, 1288],
  [-2433, 1440], // Vagnborgen's older house, 1916, along the square
];
const SHEET = [[-2153, 1214]]; // Kolumbus

export function settle(buildings, chance) {
  const all = (list, look) => list.map(([x, z]) => [x, z, look, THREE_FLOORS, 1]);
  const found = settleHouses(buildings, [...all(TILE, 'majornaTile'), ...all([[-2468, 1449]], 'vagnborgen'), ...all(SHEET, 'majornaSheet'), ...all([[-2486, 1340]], 'jordklotet'), ...all([[-2401.5, 1327]], 'eskulapius'), [-2386.5, 1299.5, 'bakery']], LOOKS);
  for (const b of buildings) if (b.look === 'majornaTile' || b.look === 'vagnborgen') b.rc = RED_TILES[Math.floor(((chance(b) * 577) % 1) * RED_TILES.length)];
  return found;
}
