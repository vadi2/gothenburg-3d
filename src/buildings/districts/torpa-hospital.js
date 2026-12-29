// The old hospital for lung diseases of 1911 to 1913 in Torpa, by Ernst Torulf, and the office with the glass pyramid at Torpavallsgatan (T67), part by part:
// pipeline/blocks/torpa_hospital_office.py cuts them. What was measured, read off a photo or guessed: docs/reference/vastra-torpa.md.
import { LAMELLA, MODERN, STONE } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

/** The hospital: pale render under steep tiles. */
const ward = (more) => ({ style: STONE, seed: 40, walls: ['#e9e4d6'], roof: 'hipped', pitch: 0.85, tiles: 1, felt: '#d2824f', lights: 0.2, ...more });
const terrace = { style: STONE, walls: ['#e9e4d6'], roof: 'flat', felt: '#d5d3c6', cap: '#e6e3d8' };
const shed = { style: LAMELLA, plain: 1, walls: ['#e6e0cf'], roof: 'gabled', pitch: 0.3, sheet: '#c4745f', stack: 0, lights: 0 };
const SLATE_GREY = '#454c52', LINK_GREY = '#8fa5ac'; // of the office and of the link between its wings
/** The office: hipped roofs of dark grey sheet; the wide middle is flat inside its slopes, behind the glass. */
const office = (more) => ({ style: LAMELLA, fresh: 1, plain: 1, walls: ['#ddd6c2'], roof: 'hipped', pitch: 0.42, sheet: SLATE_GREY, eaves: 0.6, lights: 0, ...more });

/** Its villas in the park, tiled: `gables` as below. */
const villa = (gables, felt, more) => ward({ pitch: 0.7, felt, gables, ...more });
/** A glasshouse on a low sill: its corners, x and z in turn. */
const glasshouse = (at) => ({ style: LAMELLA, plain: 1, walls: ['#b9b6ab'], roof: 'flat', felt: '#8d7f74', noPlant: 1, stack: 0, works: [{ at, skin: 'glass', walls: 1.7, rise: 1, hip: 0 }] });

// Middle of each part (x east, z south, metres) and its look. `gables`: those across the roof, and small dormers, as gables.js reads them.
const HOUSES = [
  // The hospital from west to east: a head under a gabled roof, the long wing with its terrace, the tall head in the middle, a link, the wing across, low houses under red sheet.
  [3986.5, -695.6, ward({ roof: 'gabled', gables: 'D@0:12' })], [4011.2, -697, terrace], [4007.9, -704.9, ward({ roof: 'gabled', gables: 'U@-1:6 D@1:6 u@-8:1.3 u@6:1.3' })], [4032, -714, ward({ gables: 'Hip U@5:13 D@2:8 u@-4:1.3' })],
  [4048.1, -712.4, terrace], [4044.4, -721.2, ward({ roof: 'gabled', ridge: [0.92, 0.38] })], [4049.3, -729.5, ward({ pitch: 1, gables: 'Hip D@8:9 D@-9:8 u@-5:1.3 u@-1:1.3 u@3:1.3 u@7:1.3' })], [4066.2, -729.1, shed], [4061.2, -736, shed],
  // The villas round it, from north to south, and the glasshouses of the garden
  [3966.5, -773.4, villa('D@-3:6 U@3:7', '#cf8560', { roof: 'gabled' })], [4125.1, -740.6, villa('D@-1:5.5 u@-5:3.6 u@4.5:3.6', '#d2864f', { roof: 'gabled' })], [3962.7, -732.3, villa('Hip D@0:6 U@0:6', '#d2824f')], [4080.2, -706.4, villa('Hip', '#cf7f55')],
  [4092.4, -635.7, villa('W D@4:4.5', '#d0803f')], [4085.8, -583, villa('Hip U@-1:7 D@-7:3.5 D@7:3.5', '#dc8f55')], [3907.3, -582.2, villa('W', '#a98078', { pitch: 0.6 })],
  [4058.2, -543.6, glasshouse([4062.7, -544.2, 4055, -546.9, 4053.7, -543, 4061.4, -540.2]), 5], [4070.4, -534.8, glasshouse([4064.7, -535.5, 4073.8, -530.3, 4076, -534, 4066.9, -539.2]), 5],
  // The office: the pavilion at the street, the northern wing, the middle, two wings round a court with the head in the east, glass between them.
  [3972.1, -1919.2, office()], [4000.1, -1918, office()],
  [3981.4, -1903.2, office({ noPlant: 1, works: [{ at: [3982.5, -1907.5, 3992.7, -1911.5, 3996.8, -1901, 3986.5, -1897], skin: 'glass', walls: 3.6, rise: 3.6, hip: 0.5 }] })],
  [4007, -1887.4, office()], [4008.3, -1894.2, { style: MODERN, walls: [LINK_GREY], roof: 'flat', felt: LINK_GREY, noPlant: 1, works: [{ at: [4003, -1889, 4005, -1889.6, 4015.5, -1899.4, 4001.5, -1894.6], skin: 'glass', walls: 1, rise: 2.4, hip: 0.5 }] }],
];

export const { LOOKS, named } = nameLooks('torpaHospital', HOUSES);
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    if (!LOOKS[b.look]) continue;
    b.gables = LOOKS[b.look].gables;
    if (LOOKS[b.look].sheet === SLATE_GREY || LOOKS[b.look].felt === LINK_GREY) b.c = 'office'; // the map gives no kind, and the yard of a block of flats would come to it
  }
  return found;
}
