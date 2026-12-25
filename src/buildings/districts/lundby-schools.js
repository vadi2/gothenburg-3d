// Schools, nurseries, a clinic, a home for old people and a few low working houses in Lundby, Rambergsstaden and Bjurslätt that had the look of blocks of flats.
// Plans, heights at the eaves: the city's base map. Roofs, and the walls that show beside them: the aerial photos of 2021 and 2025.
// Seen there: every roof; pale plaster on Bjurslättsskolan and on the white nursery. No photo of the other walls was found: they are plain on purpose.
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const GREY = ['#858b8f'], PLAIN_ROOF = { hearth: 0, stack: 0, lights: 0 };

export const LOOKS = {
  // Bjurslättsskolan, 1949: the long houses of pale plaster under orange tiles; its yellow brick main house is in fyrklover.js.
  bjurslattRow: { style: LAMELLA, hall: 2, plain: 1, walls: ['#e0d6bb'], roof: 'gabled', pitch: 0.45, felt: '#c9764f', ...PLAIN_ROOF },
  bjurslattHip: { style: LAMELLA, hall: 2, plain: 1, walls: ['#e0d6bb'], roof: 'hipped', pitch: 0.45, felt: '#c9764f', ...PLAIN_ROOF },
  // The clinic at Virvelvindsgatan: since 2021 with new orange sheet and solar cells on its hipped roof.
  virvelClinic: { style: LAMELLA, hall: 2, plain: 1, walls: ['#d9d2c0'], roof: 'hipped', tiles: 1, pitch: 0.32, sheet: ['#c8642e'], ...PLAIN_ROOF, cells: [
    { at: [[-1581.1, -1460.5], [-1567.2, -1460.2], [-1567.2, -1467.7], [-1581.1, -1467.7]], rows: 9, cols: 1, fill: [0.72, 1] },
    { at: [[-1592.5, -1461.2], [-1582.1, -1461.0], [-1582.1, -1464.2], [-1592.5, -1464.5]], rows: 4, cols: 1, fill: [0.72, 1] },
  ] },
  // Sockenvägen: wings with low ridges of grey sheet, on the home full of solar cells since 2021.
  sockenHome: { style: LAMELLA, hall: 2, plain: 1, walls: ['#ddd0b4'], roof: 'gabled', wings: 1, pitch: 0.26, sheet: GREY, ...PLAIN_ROOF, cells: [
    { at: [[-2218.0, -1930.0], [-2218.6, -1916.5], [-2211.9, -1916.4], [-2211.3, -1930.0]], rows: 7, cols: 2, fill: [0.94, 0.97] },
    { at: [[-2204.5, -1910.7], [-2203.1, -1929.5], [-2210.0, -1930.0], [-2211.0, -1911.3]], rows: 7, cols: 2, fill: [0.94, 0.97] },
    { at: [[-2189.0, -1927.9], [-2190.0, -1909.4], [-2183.4, -1909.3], [-2182.3, -1927.8]], rows: 7, cols: 2, fill: [0.94, 0.97] },
    { at: [[-2175.4, -1908.4], [-2174.4, -1926.9], [-2181.1, -1927.4], [-2182.2, -1909.1]], rows: 7, cols: 2, fill: [0.94, 0.97] },
    { at: [[-2239.2, -1898.0], [-2227.0, -1897.1], [-2224.6, -1903.9], [-2238.8, -1904.9]], rows: 7, cols: 2, fill: [0.94, 0.97] },
    { at: [[-2175.7, -1893.2], [-2157.6, -1892.2], [-2157.2, -1899.1], [-2177.7, -1900.6]], rows: 7, cols: 2, fill: [0.94, 0.97] },
  ] },
  sockenNursery: { style: LAMELLA, hall: 1, plain: 1, walls: ['#cfc8b6'], roof: 'gabled', wings: 1, pitch: 0.24, sheet: GREY, ...PLAIN_ROOF },
  // White, two floors, under nearly flat grey sheet.
  whiteNursery: { style: MODERN, hall: 2, walls: ['#e6e5df'], seed: 60, roof: 'flat', cap: '#d9dad7', board: 0.25, deck: ['#7f888c'], noPlant: 1 },
  // Fjärdingsgatan: moss on the northern half of the roof; the panels on the southern half are drawn as such.
  mossNursery: { style: MODERN, hall: 2, walls: ['#c9ccc8'], seed: 60, roof: 'flat', cap: '#7f9298', board: 0.25, deck: ['#6d5f45'], noPlant: 1, solar: { at: [[-1419.2, -1777.7, -1383, -1776.8, 6, 0.15], [-1381.5, -1778, -1367, -1778.2, 4.6, 0.15]] } },
  // The older half of Lundbyskolan, and the nursery behind it: grey sheet laid nearly flat. Red brick like the piers of the new half is a guess.
  lundbyOld: { style: MODERN, hall: 2, walls: ['#83503f'], brick: 1, seed: 60, roof: 'flat', cap: '#4a5056', board: 0.3, deck: ['#6d767c'], noPlant: 1 },
  // Rambergsvägen: one floor round a corner under grey sheet, solar cells on both slopes of the northern wing.
  rambergNursery: { style: LAMELLA, hall: 1, plain: 1, walls: ['#cfcbc0'], roof: 'gabled', wings: 1, pitch: 0.24, sheet: ['#737c83'], ...PLAIN_ROOF, cells: [
    { at: [[-1633.1, -1085.4], [-1621.3, -1050.4], [-1617.9, -1051.6], [-1629.7, -1086.5]], rows: 3, cols: 24, fill: [0.96, 0.96] },
    { at: [[-1618.2, -1088.4], [-1611.4, -1068.4], [-1616.2, -1066.8], [-1623, -1086.8]], rows: 4, cols: 13, fill: [0.96, 0.96] },
  ] },
  // Below the slabs west of Ramberget: a square house under black felt with a white edge.
  slabNursery: { style: LAMELLA, hall: 1, plain: 1, walls: ['#c4beb0'], stack: 0, roof: 'flat', cap: '#dfe0dc', board: 0.3, deck: ['#3f4648'], noPlant: 1 },
  // Lantmannagatan, about 2020: two floors under pale grey sheet, three fields of panels on its western half.
  lantmannaNursery: { style: LAMELLA, hall: 2, plain: 1, walls: ['#c9cbc6'], fresh: 1, roof: 'flat', cap: '#8d989f', board: 0.25, deck: ['#7f8a92'], noPlant: 1, solar: { at: [[-2413.7, -1244.6, -2411.9, -1238, 6.6, 0.15], [-2411.6, -1237, -2409.4, -1228.8, 6.6, 0.15], [-2409.1, -1227.8, -2407.6, -1222, 6.6, 0.15]] } },
  // By the fire station on Herkulesgatan: a hall of pale green sheet, and the long open shed by the road.
  mintHall: { style: INDUSTRY, walls: ['#a9bfa6'], roof: 'gabled', pitch: 0.2, sheet: ['#a3bb9d'], ...PLAIN_ROOF },
  roadShed: { style: MODERN, walls: ['#8b9091'], blind: 1, roof: 'flat', cap: '#4b5357', board: 0.2, deck: ['#596166'], noPlant: 1 },
  // Between Lundbybadet and the stadium: one floor under a low ridge of grey sheet.
  bathShed: { style: LAMELLA, hall: 1, plain: 1, walls: ['#bdbcb6'], roof: 'gabled', pitch: 0.14, sheet: ['#8f979f'], ...PLAIN_ROOF },
  // The long house on Herkulesgatan by Backaplan: two floors under a low ridge of grey felt.
  herkulesRow: { style: LAMELLA, hall: 2, plain: 1, walls: ['#bdb7aa'], roof: 'gabled', pitch: 0.12, sheet: ['#7f878d'], ...PLAIN_ROOF },
  // Shops and a dentist at Wieselgrensplatsen: one floor under black felt.
  wieselgrenShops: { style: MODERN, hall: 1, walls: ['#b9b3a6'], seed: 210, roof: 'flat', cap: '#3f4346', board: 0.5, deck: ['#55585a'] },
};

// A point inside each house (metres east and north) and its look.
const HOUSES = [
  [-1789, 1838, 'bjurslattRow'], [-1823, 1839, 'bjurslattRow'], [-1743, 1833, 'bjurslattHip'],
  [-1590, 1469, 'virvelClinic'],
  [-2198, 1908, 'sockenHome'], [-2245, 1873, 'sockenNursery'],
  [-1857, 1857, 'whiteNursery'], [-1395, 1782, 'mossNursery'],
  [-2372, 1508, 'lundbyOld'], [-2401, 1498, 'lundbyOld'], [-2324, 1568, 'lundbyOld'],
  [-1968, 1592, 'wieselgrenShops'],
  [-1626, 1068, 'rambergNursery'], [-1914, 1238, 'slabNursery'], [-2406, 1235, 'lantmannaNursery'],
  [-2396, 561, 'mintHall'], [-2448, 489, 'roadShed'], [-2226, 1314, 'bathShed'], [-913, 1394, 'herkulesRow'],
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
