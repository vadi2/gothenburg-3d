// Eklandagatan and the slope east of Övre Johanneberg, 1934 to 1960. Materials and floors after the city museum's book on the modern city
// and photos of the street; see docs/reference/eklandagatan.md, also for what is a guess.
import { LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = '#cd8672'; // tiles as an air photo shows them: the map's colours are darkened in the game

export const LOOKS = {
  // Nos. 23 to 25, 1934: pale render over a grey floor of shops, black balconies.
  eklaPlaster: { style: LAMELLA, walls: ['#d6d6c3'], roof: 'flat', cap: '#45403d', board: 0.3, foot: [3.7, '#8b8e8c'], balcony: { cols: ['#303234'], every: 3, min: 9 } },
  // No. 29, 1935: red brick, the windows close together in long bands.
  eklaBands: { style: LAMELLA, walls: ['#7c4c3e'], brick: 1, roof: 'hipped', tight: 1, balcony: { cols: ['#c9c2b4'], every: 4, min: 9 } },
  // Nos. 33 to 35, 1934: red brick over a white ground floor.
  eklaBrick: { style: LAMELLA, walls: ['#754a3e'], brick: 1, roof: 'hipped', foot: [3.5, '#d9d8d3'], balcony: { cols: ['#5c4a42'], every: 4, min: 9 } },
  // No. 45: white, with dark window frames.
  eklaWhite: { style: LAMELLA, walls: ['#dfded8'], roof: 'hipped', balcony: { cols: ['#39413c'], every: 3, min: 9 } },
  // The two blocks round large courtyards, 1934 to 1946: six floors of red brick under red tiles, balconies out over the street.
  eklaBlock: { style: LAMELLA, felt: RED, walls: ['#85523f', '#7d4d3e'], brick: 1, roof: 'gabled', tiles: 1, balcony: { cols: ['#857d70'], every: 4, min: 9 } },
  // Nos. 52 to 72, 1938 to 1939: slabs of pale render under red tiles.
  eklaSlab: { style: LAMELLA, felt: RED, walls: ['#cdb79c'], roof: 'gabled', balcony: { cols: ['#d8cebd'], every: 3, min: 9 } },
  eklaSlabPale: { style: LAMELLA, felt: RED, walls: ['#ded3bd'], roof: 'gabled', balcony: { cols: ['#ddd6c8'], every: 3, min: 9 } },
  // The student homes Volrat Tham, 1960: black enamelled sheet between white windows, end walls of pale concrete, roofs of green copper and one of grey sheet.
  volratSlab: { style: LAMELLA, walls: ['#303437'], tight: 1, plain: 1, roof: 'gabled', pitch: 0.12, sheet: '#7fa396', trim: 1, gable: '#b8b2a7' },
  volratSlabGrey: { style: LAMELLA, walls: ['#303437'], tight: 1, plain: 1, roof: 'gabled', pitch: 0.12, sheet: '#8f919a', trim: 1, gable: '#b8b2a7' },
  // The tower, a hotel now: white rows of windows between dark brown bands.
  volratTower: { style: LAMELLA, walls: ['#dcdcd5'], tight: 1, plain: 1, roof: 'flat', cap: '#4f463f', board: 0.9, bands: { col: '#4f463f', from: 0, to: 0.36 } },
  // Olof Rudbecksgatan, 1942 to 1944: pale render under saddle roofs.
  rudbeck: { style: LAMELLA, felt: RED, walls: ['#d9d0b8'], roof: 'gabled', balcony: { cols: ['#d8d1be'], every: 3, min: 9 } },
  // Homes for pensioners, 1949, and the pumping station of 1923: yellow brick under hipped tiles.
  brodhen: { style: LAMELLA, felt: '#93807a', walls: ['#ab9a76'], brick: 1, roof: 'hipped', plain: 1 },
  pumpStation: { style: LAMELLA, felt: RED, walls: ['#ad9668'], brick: 1, roof: 'hipped', pitch: 0.7, hall: 1, plain: 1 },
  // Johannebergsskolan, 1950.
  johaSchool: { style: LAMELLA, felt: RED, walls: ['#b59a6d'], brick: 1, roof: 'gabled', plain: 1 },
  // Student homes in a ring round the water tower: brown-red brick under dark grey sheet.
  towerRing: { style: LAMELLA, walls: ['#623f35'], brick: 1, roof: 'gabled', sheet: '#5b6264', plain: 1 },
};

// Middle of each house on the map (x east, z south, metres), its look, and its height in decimetres where the map only guesses it.
const HOUSES = [
  // Eklandagatan 23 to 45, west side.
  [1183, 1622, 'eklaPlaster'], [1204, 1684, 'eklaBands'], [1223, 1746, 'eklaBrick'], [1254, 1872, 'eklaWhite'],
  // Eklandagatan 40 to 50 and Kristinehöjdsgatan: two whole blocks.
  [1318, 1830, 'eklaBlock'], [1399, 1813, 'eklaBlock'],
  // Eklandagatan 52 to 72.
  [1314, 1923, 'eklaSlab'], [1304, 1956, 'eklaSlabPale'], [1293, 1990, 'eklaSlab'], [1282, 2023, 'eklaSlabPale'], [1271, 2056, 'eklaSlab'], [1238, 2092, 'eklaSlabPale'], [1220, 2148, 'eklaSlab'], [1199, 2215, 'eklaSlabPale'],
  // Volrat Thamsgatan.
  [1165, 1720, 'volratSlab'], [1172, 1739, 'volratSlab'], [1180, 1758, 'volratSlab'], [1191, 1807, 'volratSlab'], [1201, 1826, 'volratSlab'], [1203, 1849, 'volratSlabGrey'], [1209, 1870, 'volratSlab'], [1206, 1892, 'volratSlab'], [1236, 1965, 'volratTower'],
  // Olof Rudbecksgatan.
  [1086, 1685, 'rudbeck'], [1106, 1720, 'rudbeck'], [1122, 1747, 'rudbeck'], [1145, 1820, 'rudbeck'],
  // Brodhéns minne, the pump station, the school, the student house round the water tower.
  [873, 1645, 'brodhen'], [900, 1686, 'brodhen'], [1153, 1684, 'pumpStation'], [1045, 1812, 'johaSchool'], [1012, 1830, 'johaSchool'], [998, 1842, 'johaSchool'], [1013, 1870, 'johaSchool'], [1083, 1865, 'johaSchool'], [1081, 1825, 'johaSchool'], [1018, 1753, 'towerRing'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
