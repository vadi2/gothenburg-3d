// The old hospital for lung diseases of 1911 to 1913 in Torpa, by Ernst Torulf, and the office with the glass pyramid at Torpagatan (T67), part by part:
// pipeline/blocks/torpa_hospital_office.py cuts them. What was measured, read off a photo or guessed: docs/reference/vastra-torpa.md.
import { LAMELLA, MODERN, STONE } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const TILES = '#d2824f';
/** The hospital: pale render under steep tiles. */
const ward = (more) => ({ style: STONE, seed: 40, plain: 1, walls: ['#e9e4d6'], roof: 'hipped', pitch: 0.85, tiles: 1, felt: TILES, lights: 0.2, ...more });
const terrace = { style: STONE, plain: 1, walls: ['#e9e4d6'], roof: 'flat', felt: '#d5d3c6', cap: '#e6e3d8', noPlant: 1 };
const shed = { style: LAMELLA, plain: 1, walls: ['#e6e0cf'], roof: 'gabled', pitch: 0.3, sheet: '#c4745f', stack: 0, lights: 0 };
/** The office: hipped roofs of dark grey sheet run round all its corners. */
const office = (more) => ({ style: LAMELLA, fresh: 1, plain: 1, walls: ['#ddd6c2'], roof: 'hipped', pitch: 0.42, sheet: '#454c52', eaves: 0.6, lights: 0, ...more });

// Middle of each part (x east, z south, metres) and its look.
const HOUSES = [
  // The hospital from west to east: a head under a hipped roof, the long wing with its terrace, the tall head in the middle, a link, the wing across, low houses under red sheet.
  [3986.5, -695.6, ward()], [4011.2, -697, terrace], [4007.9, -704.9, ward({ roof: 'gabled', dormers: 3 })], [4032, -714, ward({ dormers: 2 })],
  [4048.1, -712.4, terrace], [4044.4, -721.2, ward({ roof: 'gabled', ridge: [0.92, 0.38] })], [4049.3, -729.5, ward({ pitch: 1, dormers: 3 })], [4066.2, -729.1, shed], [4061.2, -736, shed],
  // The office: the pavilion at the street, the wing in the east, the middle, two wings round a court, glass between them, the head in the south-east.
  [3972.1, -1919.2, office()], [4000.1, -1918, office()],
  [3981.4, -1903.2, office({ works: [{ at: [3982.5, -1907.5, 3992.7, -1911.5, 3996.8, -1901, 3986.5, -1897], skin: 'glass', walls: 4.4, rise: 2.6 }] })],
  [4003.3, -1881.7, office()], [4008.3, -1894.2, { style: MODERN, plain: 1, walls: ['#8fa5ac'], roof: 'flat', felt: '#8fa5ac' }], [4026.8, -1905.5, office()],
];

export const { LOOKS, named } = nameLooks('torpaHospital', HOUSES);
export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
