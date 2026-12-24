// Stigberget between Bangatan, Masthuggskyrkan and Slottsskogen, from the city museum's conservation programme (Kulturhistoriskt värdefull
// bebyggelse i Göteborg, area 13): landshövdingehus of 1931 to 1937 on the slope south of Fjällgatan, the parish house, small wooden
// houses in Bangatan. The programme gives storeys, materials and roofs; most colours are a choice within what it says and its photos show.
// Left as they were: the former pumping station at Vattugatan (which of the small houses it is could not be told), the houses round
// Bangatan 10 and 16, which are one outline on the map, and the blocks at Fjällgatan the programme does not describe.
import { LAMELLA, LANDSHOVDING, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const PLASTER = [3.6, '#cfc8b8'];
export const LOOKS = {
  // Bäckegatan, 1932: smooth plaster below, two floors of painted boards above. The ground floor is boards here too, in the colour of plaster:
  // the walls cannot draw a plastered floor under a wooden one yet.
  backegatan: { style: WOOD, walls: ['#e4dfd0', '#e2d6b4', '#d9d8cf'], foot: PLASTER, roof: 'gabled', tiles: 1 },
  // The rest of the slope, clad in smooth slabs since.
  stigbergSlabs: { style: LAMELLA, plain: 1, walls: ['#ddd9cd', '#d8cfb8', '#cfd0c9'], foot: PLASTER, roof: 'gabled', tiles: 1 },
  storebackegatan: { style: LANDSHOVDING, walls: ['#d6d0c0'], roof: 'gabled', sheet: '#5b5a58' }, // 1881 and 1904, under sheet
  parishHouse: { style: WOOD, walls: ['#46352b'], roof: 'hipped', tiles: 1 }, // 1914: dark brown boards under a steep tiled roof
  fjallskolan: { style: LAMELLA, plain: 1, walls: ['#80493b'], brick: 1, hall: 3, roof: 'flat', cap: '#6d6a66' }, // 1888: three floors, low roof of sheet
  bangatanWood: { style: WOOD, walls: ['#d5cdb9', '#a9a08c'], roof: 'gabled' },
  bangatan20: { style: WOOD, walls: ['#5d3b30'], roof: 'gabled' }, // dark with white frames
};

const FLOORS = { 1: 41, 2: 72, 3: 103 }; // dm, as the map has it where somebody has counted them
const RED_TILES = ['#bd8a74', '#b07f6c', '#a87767', '#b8917f'];
// Middle of each house on the map (x east, z south, metres), its look, its floors.
const HOUSES = [
  ...[[-1600, 1404], [-1616, 1459], [-1609, 1510], [-1595, 1456], [-1588, 1507], [-1547, 1451]].map((p) => [...p, 'backegatan', 3]),
  ...[[-1717, 1432], [-1711, 1490], [-1686, 1483], [-1654, 1493], [-1684, 1538], [-1655, 1561], [-1686, 1601], [-1657, 1620], [-1600, 1591]].map((p) => [...p, 'stigbergSlabs', 3]),
  [-1521, 1471, 'stigbergSlabs', 3], [-1523, 1568, 'stigbergSlabs', 3], // Bethel
  [-1716, 1214, 'storebackegatan', 3],
  [-1706, 1264, 'parishHouse', 2],
  [-1639, 1377, 'fjallskolan'],
  [-1870, 1091, 'bangatanWood', 2],  // Bangatan 12
  [-1867, 1109, 'bangatanWood', 1],  // Bangatan 14
  [-1856, 1168, 'bangatan20', 2],
];

export function settle(buildings, chance) {
  const found = settleHouses(buildings, HOUSES.map(([x, z, look, floors]) => [x, z, look, floors && FLOORS[floors], 1]), LOOKS);
  for (const b of buildings) if (LOOKS[b.look]?.tiles) b.rc = RED_TILES[Math.floor(((chance(b) * 577) % 1) * RED_TILES.length)];
  return found;
}
