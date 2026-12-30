// Pustervik: the three blocks between the canal and Norra Allégatan, from Järntorgsgatan to Pusterviksplatsen.
// What is known and what is assumed about each house: docs/reference/pustervik.md.
import { LAMELLA, MODERN, STONE } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = '#8f4f45', COPPER = '#a9cbb8', FELT = '#8f877f', FLOOR = '#8d8a80', WHITE = '#dcdcd6', CONCRETE = '#8f877d';
/** Plaster houses of about 1860 and 1870, three floors over a high cellar. */
const plaster = (wall, more) => ({ style: STONE, walls: [wall], hall: 4, sheet: RED, ...more });

/** Offices of the years after the war: yellow brick, copper roofs. */
const office = { style: LAMELLA, plain: 1, walls: ['#a79d80'], brick: 1, foot: [3.2, '#9a948a'], roof: 'gabled', sheet: COPPER, pitch: 0.3, stack: 0 };

// The front on Pusterviksgatan begins here and runs east by ALONG; IN points into the block.
const NORTH = [-709.7, 701.3], ALONG = [0.9455, 0.3258], IN = [-0.3258, 0.9455];
const spot = (l, d) => NORTH.map((q, i) => q + ALONG[i] * l + IN[i] * d);
/** A bay with its middle `l` metres along that front: from the street 10 m back, where its roof has sunk into the slope. */
const VAULT = (l) => ({ at: [spot(l - 2.1, 0.5), spot(l - 2.1, 10), spot(l + 2.1, 10), spot(l + 2.1, 0.5)].flat(), skin: 'copperPale', walls: 2.3, rise: 2.1, arch: 'deepGlass' });

/** A low wing in the yard with a field of solar panels. */
const wing = (field) => ({ style: LAMELLA, plain: 1, walls: ['#b9b4a8'], hall: 2, roof: 'flat', felt: FELT, cap: '#c9ccc6', noPlant: 1, solar: { at: [field] } });

export const LOOKS = {
  // Block 1, Kapponieren.
  puPlaster: plaster('#e0dfda'),
  puBrown: plaster('#d6cfbf', { sheet: '#75574c' }),
  // Block 2, Regeringen: the cinema's corner of 1921, the glass front of 1963, the offices and the church of 1966.
  puCinema: { style: STONE, walls: ['#d2c8b2'], hall: 6, seed: 91, sheet: RED },
  puHall: { style: LAMELLA, plain: 1, walls: ['#cfc6b4'], hall: 2, roof: 'hipped', sheet: '#74463d' },
  puGlass: { style: MODERN, homes: 0, walls: ['#8a979b'], seed: 80, roof: 'flat', felt: '#5b5f63', cap: '#6f777b', set: [3.5, 4, '#8f979a'] },
  // The church shares its outline on Norra Allégatan with the offices beside it: its end stands over theirs as a block, with the glass on the corner.
  puOffice: { ...office, roof: 'hipped', eaves: 0, tower: [
    { ring: [-648.9, -773.3, -646.6, -771.9, -643.9, -760, -671, -753.9, -676.2, -753.1, -678.6, -768.8], h: 20.6, ground: 1, style: MODERN, seed: 140, wall: CONCRETE, cap: CONCRETE },
    { ring: [-646.3, -773.8, -645.6, -770.7, -648.8, -770.2, -649.5, -773.3], h: 20.1, ground: 1, style: MODERN, seed: 230, wall: '#4a5260', cap: '#4b443e' },
  ] },
  // Its front is four floors high; the fifth stands back behind a terrace, but for two bays under barrel roofs that run back into the roof (roof-works.js).
  puTerrace: { style: LAMELLA, plain: 1, walls: ['#a79d80'], brick: 1, hall: 4, foot: [3.2, '#9a948a'], roof: 'flat', felt: '#7d807b', cap: '#bfd3c8', board: 0.6, noPlant: 1, works: [VAULT(11.8), VAULT(34.6)] },
  puOfficeNorth: { ...office, hall: 5, overlook: 1, eaves: 0, steep: 1, span: 20 },
  puWest: wing([-704.6, 724, -709.4, 741.2, 5.4]),
  puEast: wing([-686, 730, -689.8, 744.2, 4.4]),
  puNeck: { style: LAMELLA, plain: 1, walls: ['#b9b4a8'], hall: 2, roof: 'gabled', sheet: COPPER, pitch: 0.35, eaves: 0, stack: 0 },
  puCross: { style: LAMELLA, plain: 1, walls: ['#b9b4a8'], hall: 2, roof: 'hipped', sheet: COPPER, pitch: 0.35, eaves: 0, stack: 0 },
  puYard: { style: LAMELLA, plain: 1, walls: ['#b9b4a8'], roof: 'flat', felt: '#7f8d8a', noPlant: 1, solar: { at: [[-661.3, 735.5, -664.6, 752, 6.8]] } },
  puChurch: { style: MODERN, homes: 0, walls: [CONCRETE], seed: 140, roof: 'gabled', sheet: COPPER, pitch: 0.3, stack: 0, dress: { panel: WHITE, sill: 0.8, awning: '#a9aaa8', min: 5 } },
  // Block 3, Röda Bryggan. Its houses on Järntorgsgatan and Brogatan 2 are models: landmarks/roda-bryggan.js.
  puBrick: { style: LAMELLA, plain: 1, walls: ['#a59b80'], brick: 1, hall: 3, foot: [1.6, '#8d857a'], roof: 'gabled', sheet: COPPER, skirt: [6.2, 2, FLOOR, 1], noPlant: 1, stack: 0 },
};

// Middle of each house on the map (x east, z south, metres), its look, and its height in decimetres where the map only guesses it.
const HOUSES = [
  [-607.5, 769.1, 'puPlaster'], [-616.1, 743.4, 'puBrown'], [-593, 752.1, 'puPlaster'],
  // Norra Allégatan and Järntorgsgatan 14, the low hall behind it, no. 10 (five floors to the street, eight in all).
  [-740.9, 742, 'puCinema', 215], [-732.7, 739.3, 'puHall', 110], [-731.9, 710.5, 'puGlass', 207],
  // The offices on both streets, the low houses in their yard, the church and the roof over its hall.
  [-685.2, 759.4, 'puOffice', 201], [-686.5, 711, 'puTerrace'], [-689, 718.9, 'puOfficeNorth'],
  [-707.9, 732, 'puWest'], [-695.1, 726.7, 'puNeck'], [-697.2, 736.6, 'puCross'], [-679.6, 736.4, 'puEast'],
  [-651.8, 738.8, 'puChurch', 137], [-662.4, 744.1, 'puYard', 95],
  [-690.5, 680.9, 'puBrick', 99],
];

// Read off the aerial photo of 2025: roof windows, solar panels, and the slope towards the canal, which is greyer than the others.
const TOPS = {
  puBrick: [
    { kind: 'slope', at: [-678.6, 668.6], col: '#8d9187' },
    { kind: 'slope', at: [-706.5, 679.5, -702.4, 671.6, -692, 667.5], col: FLOOR }, // towards the houses behind: no slope there, the terrace runs on to the wall
    { kind: 'pane', at: [-709.6, 688.9, -707.3, 689.3, -704.9, 690.1, -702.5, 690.9, -700.4, 691.4, -698.2, 692.6, -695.9, 693.2, -693.6, 693.6, -691.3, 694.9, -689.1, 695.2, -686.8, 696.4, -684.6, 697.1, -682.1, 698.0, -679.9, 698.6, -677.5, 699.4], w: 0.9, d: 1.1 },
    { kind: 'pane', at: [-684.3, 661.9, -683.2, 663.9, -681.8, 665.7, -680.7, 668.2, -679.5, 670.4, -678.2, 672.5, -677.0, 675.0, -675.6, 677.0, -674.4, 679.3, -673.4, 681.2, -672.0, 683.2], w: 0.9, d: 1.1 },
    { kind: 'pane', at: [-671.1, 688.9, -672.1, 692.4, -672.9, 694.6, -673.7, 697.0], w: 0.9, d: 1.1 },
    { kind: 'solar', at: [-696.4, 681.6], w: 2.5, d: 5, way: [0.35, 0.94] },
    { kind: 'solar', at: [-692.5, 680.4], w: 2.5, d: 9, way: [0.35, 0.94] },
    { kind: 'solar', at: [-689.6, 680.7], w: 2.5, d: 10.5, way: [0.35, 0.94] },
    { kind: 'solar', at: [-686.6, 682.5], w: 2.5, d: 8, way: [0.35, 0.94] },
    { kind: 'solar', at: [-683.6, 685.4], w: 2.5, d: 5, way: [0.35, 0.94] },
  ],
  puOffice: [{ kind: 'pane', at: [-725.7, 759.9, -724.4, 760.1, -723.3, 760.3, -722.0, 760.5, -720.8, 760.7, -719.5, 760.9, -718.1, 761.1, -716.8, 761.3, -715.4, 761.5, -714.3, 761.6, -713.1, 761.8, -711.8, 762.0, -710.4, 762.2, -709.2, 762.4, -707.9, 762.6, -706.6, 762.8, -705.4, 763.0, -702.9, 763.4, -701.6, 763.6, -700.4, 763.7, -699.1, 763.9, -697.8, 764.1, -695.1, 764.5, -693.9, 764.7, -692.6, 764.9, -691.3, 765.1, -690.1, 765.3], w: 0.7, d: 0.8 }, { kind: 'pane', at: [-708.5, 751], w: 7, d: 4, col: '#4b4f53' }],
  puOfficeNorth: [
    { kind: 'pane', at: [-694.2, 714.9, -692, 715.6, -689.7, 716.4, -687.2, 717.3], w: 2.1, d: 1.2 },
    { kind: 'pane', at: [-693, 722.7], w: 6.2, d: 3.4, col: '#84807f' }, // where the ventilation stands
  ],
};

/** Sets look and height of the houses above, and what is on their roofs. Returns how many were found. */
export const settle = (buildings) => {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (TOPS[b.look]) Object.assign(b, { tops: TOPS[b.look], panes: '' }); // no roof windows by lot
  return found;
};
