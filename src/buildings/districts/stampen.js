// Stampen between Svingeln and Gullbergsån: Lilla Bält, a ring of brick houses of 1910 to 1929 round one yard, the offices of Stora Bält, the old
// secondary school, and the brick homes on Norra Ågatan. Sources: docs/reference/stampen.md.
import { LAMELLA, LANDSHOVDING, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = '#a5524a', ORANGE = '#c26a42', DARK = '#4d4644', BROWN = '#75645f';
// Plain brick with upright windows and no hoods over them, as on the neighbour of Ranängsgatan 8.
const old = (wall, sheet, more) => ({ style: LANDSHOVDING, walls: [wall], brick: 1, foot: [0.9, '#9b958a'], hall: 5, sheet, ...more });
// `sober` spreads the floors over three metres more than the wall has, so `hall` is one more than the floors you see.
const office = (more) => ({ style: LAMELLA, plain: 1, walls: ['#6c4a40'], brick: 1, foot: [3, '#8d8f8f'], roof: 'hipped', sheet: BROWN, sober: 1, ...more });
// Red brick under a glazed floor that stands in from the edge, with balconies behind glass.
const homes = (hall, more) => ({ style: LAMELLA, fresh: 1, walls: ['#9f6a50'], brick: 1, hall, roof: 'flat', cap: '#cdb9a2', set: [2.7, 1.8, '#73868f'], glazed: 1, ...more });

/** A round stair tower of glass from the street to above the roof, x east and z south of its middle, in metres. */
const stair = (x, z) => ({ ring: Array.from({ length: 8 }, (_, i) => (i + 0.5) * Math.PI / 4).flatMap((a) => [x + 2.4 * Math.cos(a), -z + 2.4 * Math.sin(a)]),
  h: 22.8, ground: 1, style: MODERN, seed: 255, wall: '#6d8799', cap: '#98a3a6' });

export const LOOKS = {
  lbRed: old('#8a5144', RED), lbRedDark: old('#7f4a40', RED), lbDark: old('#85503f', DARK), lbOrange: old('#8d5545', ORANGE), lbBrown: old('#7f4a40', '#a87a64'),
  lbStudents: { style: LAMELLA, plain: 1, walls: ['#865a49'], brick: 1, hall: 6, sheet: ORANGE, solar: { to: [-0.5, -0.86] } }, // 1986
  stOffice: { style: LAMELLA, plain: 1, walls: ['#7d5446'], brick: 1, hall: 7, roof: 'hipped', sheet: '#6f7c7e', sober: 1 },
  stOfficeLow: office({ hall: 4 }), stOfficeCanopy: office({ hall: 4, soffit: '#e4e4e0', art: [{ kind: 'ledge', hex: '#e4e4e0', y: 5.8 }] }),
  stHall: { style: LAMELLA, blind: 1, plain: 1, walls: ['#d9dad8'], roof: 'flat', deck: ['#e3e4e2'], cap: '#e3e4e2', noPlant: 1 },
  ostraReal: old('#8f5546', '#8fa8b2', { foot: [1.6, '#a59f94'], hall: 4 }),
  agatanLong: homes(7, { foot: [3, '#8f9496'], balcony: { cols: ['#8d999e'], every: 3, min: 9, to: [-0.5, -0.86] },
    tower: [[1382.5, -447.6], [1399.9, -437.4], [1417.2, -427.3], [1434.3, -417.2], [1451.5, -407.2], [1469.1, -396.9]].map((p) => stair(...p)) }),
  agatanPoint: homes(6, { balcony: { cols: ['#8d999e'], every: 2, min: 9 } }),
};

// The middle of the box round each house, metres east and south, and its look.
const HOUSES = [
  [1448.7, -595.4, 'lbRed'], [1466.5, -576.5, 'lbRedDark'], [1490.4, -563.8, 'lbStudents'], [1514, -549.4, 'lbRed'], [1537, -540.1, 'lbOrange'], [1552.6, -560.4, 'lbBrown'],
  [1560.6, -582.3, 'lbRed'], [1544.3, -600.8, 'lbOrange'], [1464.1, -620.9, 'lbDark'], [1486.9, -612.3, 'lbDark'], [1496.3, -604.3, 'lbBrown'], [1505.4, -602.6, 'lbDark'],
  [1517.4, -601.8, 'lbOrange'],
  [1427, -541, 'stOffice'], [1456, -545, 'stOfficeLow'], [1438, -513, 'stOfficeLow'], [1490, -504, 'stOfficeCanopy'], [1483, -508, 'stHall'],
  [1415, -470, 'ostraReal'], [1420, -412, 'agatanLong'], [1390, -392, 'agatanPoint'], [1363, -409, 'agatanPoint'], [1417, -377, 'agatanPoint'], [1443, -361, 'agatanPoint'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
