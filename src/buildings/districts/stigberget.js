// Stigberget between Bangatan, Masthuggskyrkan and Slottsskogen, from the city museum's conservation programme (Kulturhistoriskt värdefull
// bebyggelse i Göteborg, area 13): landshövdingehus of 1931 to 1937 on the slope south of Fjällgatan, the parish house, small wooden
// houses in Bangatan. The programme gives storeys, materials and roofs; most colours are a choice within what it says and its photos show.
// Left as they were: the former pumping station at Vattugatan (which of the small houses it is could not be told), the houses round
// Bangatan 10 and 16, which are one outline on the map, and the blocks at Fjällgatan the programme does not describe.
import { LAMELLA, LANDSHOVDING, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const PLASTER = [3.6, '#cfc8b8'];
const SLABS = { style: LAMELLA, plain: 1, walls: ['#ddd9cd', '#d8cfb8', '#cfd0c9'], foot: PLASTER, roof: 'gabled', tiles: 1 };
const JOINED = [8, 0.62, 4.4];
export const LOOKS = {
  // Bäckegatan, 1932: smooth plaster below, two floors of painted boards above.
  backegatan: { style: LANDSHOVDING, walls: ['#e4dfd0', '#e2d6b4', '#d9d8cf'], seeds: [205, 213, 217, 236, 248], roof: 'gabled', tiles: 1 },
  // The rest of the slope, clad in smooth slabs since.
  stigbergSlabs: SLABS,
  stigbergWest: { ...SLABS, walls: ['#ddd9cd'], joined: JOINED },
  stigbergEast: { ...SLABS, walls: ['#d8cfb8'], joined: JOINED },
  // Vattugatan: not known whether these are boards or slabs. The roofs run on from house to house, but not round all the corners.
  vattugatan: { style: LANDSHOVDING, walls: ['#e4dfd0', '#e2d6b4', '#d9d8cf'], roof: 'gabled', tiles: 1, joined: JOINED },
  storebackegatan: { style: LANDSHOVDING, walls: ['#d6d0c0'], roof: 'gabled', sheet: '#5b5a58' }, // 1881 and 1904, under sheet
  parishHouse: { style: WOOD, walls: ['#46352b'], roof: 'hipped', tiles: 1 }, // 1914: dark brown boards under a steep tiled roof
  fjallskolan: { style: LAMELLA, plain: 1, walls: ['#80493b'], brick: 1, hall: 3, roof: 'flat', cap: '#6d6a66' }, // 1888: three floors, low roof of sheet
  bangatanWood: { style: WOOD, walls: ['#d5cdb9', '#a9a08c'], roof: 'gabled' },
  bangatan20: { style: WOOD, walls: ['#5d3b30'], roof: 'gabled' }, // dark with white frames
};

const FLOORS = { 1: 41, 2: 72, 3: 103 }; // dm, as the map has it where somebody has counted them
// Middle of each house on the map (x east, z south, metres), its look, its floors, the colour of its tiles where the photo doesn't show it.
const HOUSES = [
  ...[[-1600, 1404], [-1616, 1459], [-1609, 1510], [-1595, 1456], [-1588, 1507], [-1547, 1451]].map((p) => [...p, 'backegatan', 3]),
  ...[[-1717, 1432], [-1711, 1490], [-1686, 1483], [-1654, 1493], [-1684, 1538], [-1655, 1561], [-1686, 1601], [-1657, 1620]].map((p) => [...p, 'stigbergSlabs', 3]),
  [-1523, 1568, 'stigbergSlabs', 3], // Bethel
  // Blocks cut at the seams of the roofs on the aerial photo, with heights from the city's base map: Bockhornsgatan, Paradisgatan, Vattugatan.
  ...[[-1615.7, 1609.8], [-1580, 1617.7], [-1568.9, 1600], [-1569.3, 1590.6], [-1574.5, 1580.5], [-1590.4, 1566], [-1603, 1588], [-1627.8, 1577.2], [-1626, 1558.3]].map((p) => [...p, 'stigbergWest']),
  ...[[-1508, 1442.7], [-1525.3, 1459.7], [-1537.6, 1478.3], [-1538.7, 1496.8], [-1498.2, 1455.1], [-1499.1, 1479.1], [-1504.8, 1501.2]].map((p) => [...p, 'stigbergEast']),
  ...[[-1499, 1302.8], [-1491.6, 1321.8], [-1492.1, 1338.5], [-1496.2, 1357.8], [-1531.5, 1350.8], [-1532, 1332.6], [-1540.3, 1317.2], [-1542.8, 1304], [-1522.5, 1300.3]].map((p) => [...p, 'vattugatan']),
  [-1514.5, 1358.8, 'vattugatan', undefined, '#c89068'], // the photo shows solar panels: the tiles of the house next door
  [-1716, 1214, 'storebackegatan', 3],
  [-1706, 1264, 'parishHouse', 2],
  [-1639, 1377, 'fjallskolan'],
  [-1870, 1091, 'bangatanWood', 2],  // Bangatan 12
  [-1867, 1109, 'bangatanWood', 1],  // Bangatan 14
  [-1856, 1168, 'bangatan20', 2],
];

export function settle(buildings) {
  return settleHouses(buildings, HOUSES.map(([x, z, look, floors, tiles]) => [x, z, look, floors && FLOORS[floors], 1, tiles]), LOOKS);
}
