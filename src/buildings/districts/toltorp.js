// The Mölndal side of Krokslätt: the school and the care home on Häradsgatan (the slabs there: hokegardsgatan.js), and the crossing at Toltorp with its slabs and row houses.
// Walls, balconies and cellar floors after street photos of 2023 to 2025, roofs after the city's aerial photos, heights after the shadows on them; see docs/reference/toltorp.md, also for what is a guess.
import { LAMELLA, WOOD } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const SOUTH = [-0.55, -0.83]; // the way the balconies face

const slab = (wall, more) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', ...more });
const cellar = (colour, high = 1.6) => [high, colour, 0, 1];
const balcony = (colour, every, to) => ({ cols: [colour], every, to });
const villa = (wall) => ({ style: WOOD, walls: [wall], roof: 'gabled' });

export const LOOKS = {
  // The care home of tiled wings behind the school: pale walls, seen from above only.
  toltorpCare: { style: LAMELLA, walls: ['#d9cdc0'], plain: 1, fresh: 1, roof: 'gabled', clay: [0.95, 1] },
  toltorpCareHall: { style: LAMELLA, walls: ['#d9cdc0'], plain: 1, fresh: 1, roof: 'hipped', clay: [0.95, 1] },
  toltorpSchool: { style: LAMELLA, walls: ['#8a4f3f'], brick: 1, plain: 1, fresh: 1 },
  toltorpSchoolHead: { style: LAMELLA, walls: ['#8a4f3f'], brick: 1, plain: 1, fresh: 1, towers: [[1650.3, -3334.8, 2.8, 'dome', 0.8]], cap: '#8fbfa9' },
  toltorpSchoolHouse: { style: LAMELLA, walls: ['#8a4f3f'], brick: 1, plain: 1, fresh: 1, roof: 'gabled' },
  // The crossing at Toltorp.
  toltorpHighYellow: slab('#bda16c', { felt: '#3e4043', brick: 1, pitch: 0.28, balcony: balcony('#d5d2c8', 3, SOUTH), foot: cellar('#b9b6ae') }),
  toltorpOchre: slab('#b9945a', { plain: 1, foot: cellar('#d4d2cb', 2.2) }),
  // Finished about 2020: grey brick, dark balconies, and the end at the crossing in upright brown boards (in the game both ends).
  toltorpNewBlock: { style: LAMELLA, walls: ['#7f7d79'], brick: 1, fresh: 1, roof: 'flat', felt: '#80654f', gable: '#6a5443', strip: { from: 0.15, to: 0.85, col: '#6a5443' }, cap: '#3a3b3c', balcony: { cols: ['#2c2d2f'], every: 2, from: 1, to: [-0.63, 0.77] } },
  toltorpNewTop: { style: LAMELLA, walls: ['#6a5443'], plain: 1, fresh: 1, roof: 'flat', felt: '#80654f', cap: '#3a3b3c' },
  toltorpRowHouses: slab('#cdb27a', { brick: 1, plain: 1 }),
  toltorpBlueVilla: villa('#7d8a9b'),
  toltorpWhiteVilla: villa('#e4e4e0'),
};

const HOUSES = [
  [1649, 3328, 'toltorpSchoolHead'], [1626, 3361, 'toltorpSchool'], [1675, 3343, 'toltorpSchool'], [1699, 3359, 'toltorpSchool'], [1606, 3400, 'toltorpSchool'], [1722, 3378, 'toltorpSchoolHouse'],
  [1768, 3405, 'toltorpCare'], [1763, 3437, 'toltorpCare'], [1782, 3455, 'toltorpCare', 0, 0, '#b48f78'], [1731, 3412, 'toltorpCareHall'], [1749, 3415, 'toltorpCare'],
  [765, 3724, 'toltorpHighYellow'], [706, 3789, 'toltorpHighYellow'], [667, 3825, 'toltorpOchre'], [709, 3859, 'toltorpOchre'],
  [747, 3842, 'toltorpNewBlock'], [751, 3836, 'toltorpNewTop'],
  [865, 3950, 'toltorpRowHouses'], [891, 3975, 'toltorpRowHouses'], [917, 3999, 'toltorpRowHouses'], [943, 4024, 'toltorpRowHouses'],
  [963, 3961, 'toltorpBlueVilla'], [944, 3945, 'toltorpWhiteVilla'],
];

/** The gabled bays of the care home, in the words of ../gables.js, off the aerial photos of 2017 and 2021. */
const BAYS = [
  [1768, 3405, 'Hip UD@-4:7/0.8 UD@10:7/0.8'], [1763, 3437, 'U@-5.5:7/0.6 U@8.2:6.6/0.6'], [1749, 3415, 'U@-3.6:5/0.6'],
  [1782, 3455, 'Hip U@-10:4.4 U@-2.8:4.4 U@4.2:4.6 U@11.5:4.2 D@-3.6:7.2/0.8 D@10.5:7/0.8'],
];

export const settle = (buildings) => {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'toltorpCare') b.gables = houseAt(BAYS, b.r[0])?.[2];
  return found;
};
