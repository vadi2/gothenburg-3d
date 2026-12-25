// The old hospital for lung diseases of 1911 to 1913 in Torpa, by Ernst Torulf, and the office with the glass pyramid at Torpavallsgatan (T67), part by part:
// pipeline/blocks/torpa_hospital_office.py cuts them. What was measured, read off a photo or guessed: docs/reference/vastra-torpa.md.
import { LAMELLA, MODERN, STONE } from '../styles.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';

/** The hospital: pale render under steep tiles. */
const ward = (more) => ({ style: STONE, seed: 40, walls: ['#e9e4d6'], roof: 'hipped', pitch: 0.85, tiles: 1, felt: '#d2824f', lights: 0.2, ...more });
const terrace = { style: STONE, walls: ['#e9e4d6'], roof: 'flat', felt: '#d5d3c6', cap: '#e6e3d8' };
const shed = { style: LAMELLA, plain: 1, walls: ['#e6e0cf'], roof: 'gabled', pitch: 0.3, sheet: '#c4745f', stack: 0, lights: 0 };
/** The office: hipped roofs of dark grey sheet; the wide middle is flat inside its slopes, behind the glass. */
const office = (more) => ({ style: LAMELLA, fresh: 1, plain: 1, walls: ['#ddd6c2'], roof: 'hipped', pitch: 0.42, sheet: '#454c52', eaves: 0.6, lights: 0, ...more });

// Middle of each part (x east, z south, metres) and its look.
const HOUSES = [
  // The hospital from west to east: a head under a hipped roof, the long wing with its terrace, the tall head in the middle, a link, the wing across, low houses under red sheet.
  [3986.5, -695.6, ward({ roof: 'gabled' })], [4011.2, -697, terrace], [4007.9, -704.9, ward({ roof: 'gabled', dormers: 3 })], [4032, -714, ward({ dormers: 2 })],
  [4048.1, -712.4, terrace], [4044.4, -721.2, ward({ roof: 'gabled', ridge: [0.92, 0.38] })], [4049.3, -729.5, ward({ pitch: 1 })], [4066.2, -729.1, shed], [4061.2, -736, shed],
  // The office: the pavilion at the street, the northern wing, the middle, two wings round a court, glass between them, the head in the east.
  [3972.1, -1919.2, office()], [4000.1, -1918, office()],
  [3981.4, -1903.2, office({ noPlant: 1, works: [{ at: [3982.5, -1907.5, 3992.7, -1911.5, 3996.8, -1901, 3986.5, -1897], skin: 'glass', walls: 3.6, rise: 3.6, hip: 0.5 }] })],
  [4003.3, -1881.7, office()], [4008.3, -1894.2, { style: MODERN, walls: ['#8fa5ac'], roof: 'flat', felt: '#8fa5ac', noPlant: 1, works: [{ at: [4003, -1889, 4005, -1889.6, 4015.5, -1899.4, 4001.5, -1894.6], skin: 'glass', walls: 1, rise: 2.4, hip: 0.5 }] }], [4026.8, -1905.5, office()],
];

// The gables across the hospital's roofs, and rows of small dormers, as gables.js reads them.
const GABLES = [
  [3986.5, -695.6, 'D@0:12'], [4007.9, -704.9, 'U@-1:6 D@1:6 u@-8:1.3 u@6:1.3'], [4032, -714, 'Hip U@5:13 D@2:8 u@-4:1.3'], [4049.3, -729.5, 'Hip D@8:9 D@-9:8 u@-5:1.3 u@-1:1.3 u@3:1.3 u@7:1.3'],
];

export const { LOOKS, named } = nameLooks('torpaHospital', HOUSES);
export function settle(buildings) {
  for (const b of buildings) { const found = houseAt(GABLES, b.r[0]); if (found) b.gables = found[2]; }
  settleHouses(buildings, named, LOOKS);
}
