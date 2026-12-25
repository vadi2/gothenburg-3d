// Beyond the eastern edge of the map (pipeline/beyond_edge.py): Östra Torpa, the students' houses of Rosendal, small houses of the 1950s (T56).
// What was seen in a photo, read or guessed: docs/reference/kalltorp.md, "Farther east".
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import { inside, signedArea, toSegment } from '../shapes.js';
import { settleHouses } from './settle.js';

const YELLOWS = ['#d9942c', '#dfa03c', '#cf8a28', '#e3a94a'], GREY = '#646b70'; // enamelled panels, each a little different; galleries and balconies of planks
/** Flats in render or brick under tiles. */
const flats = (walls, more) => ({ style: LAMELLA, walls, roof: 'gabled', tiles: 1, ...more });
/** The long houses of Östra Torpa: red brick. `glass`: [east, north], the side with the balconies, two and two beside each other about every 11 m, one at each end, and glass over the topmost.
 * On the other slope small white dormers, about every 3.3 m. */
const torpaRow = (glass) => flats(['#8f4e3e', '#8a4a3a'], { brick: 1, pitch: 0.6, felt: '#bd6f4c', balcony: { cols: ['#dcd9d0'], pairs: 11, wide: 1, from: 1, min: 24, to: glass },
  boxes: [{ bay: 3.3, sill: 0.7, col: '#e8e7e2', to: glass.map((v) => -v) }, { bay: 11, ends: 1, wide: 6, sill: 0.1, col: '#e4e3de', lid: '#39434a', to: glass }] });
const box = (x, z, w, d, h) => ({ at: [x - w / 2, z - d / 2, x + w / 2, z - d / 2, x + w / 2, z + d / 2, x - w / 2, z + d / 2], skin: 'white', walls: h });
/** Rosendal, 1968 to 1970: yellow-orange panels under a flat roof with a white edge. `street`: the single pitch over the indoor street, on the narrow half of a double house. */
const student = (...street) => ({ style: LAMELLA, walls: [YELLOWS[0]], hues: { cols: YELLOWS, every: 3.4 }, roof: 'flat', felt: '#59616a', cap: '#d3d6d5', balcony: { cols: [GREY], every: 2, from: 1, min: 16 },
  works: street.length > 0 && [{ at: street, skin: 'slate', rise: 3.3, ridge: 1 }] });

// The orange air ducts along the roofs of the wide halves.
const PIPES = [[4224.6, -782, 4229.9, -754, 4230.9, -754.2, 4225.6, -782.2], [4231.4, -698, 4225, -731, 4224, -730.8, 4230.4, -697.8], [4251.8, -678, 4258.8, -640, 4259.8, -640.2, 4252.8, -678.2]];

export const LOOKS = {
  // Östra Torpa, 1958 to 1960, see torpaRow()
  rosTorpaW: torpaRow([-0.85, 0.5]), rosTorpaS: torpaRow([0.5, -0.85]), rosTorpaN: torpaRow([0, 1]),
  // The workshop west of them: a high part at the southern end, a hall with a lower strip along it, a white shed
  rosWorksHigh: { style: LAMELLA, walls: ['#a5695a'], brick: 1, roof: 'flat', felt: '#a87054', cap: '#d8ceb4', plain: 1, noPlant: 1, works: [box(4285.6, -1637.3, 2, 2, 1.6), box(4289.6, -1647.5, 2, 2, 1.6)] },
  rosWorksHall: { style: LAMELLA, walls: ['#a5695a'], brick: 1, roof: 'flat', felt: '#74695a', cap: '#d8ceb4', plain: 1, noPlant: 1 },
  rosWorksShed: { style: INDUSTRY, walls: ['#d5d6d2'], roof: 'flat', felt: '#e4e8e6', cap: '#e4e8e6', noPlant: 1 },
  rosStudent: student(), ...Object.fromEntries(PIPES.map((at, i) => [`rosPipes${i + 1}`, { ...student(), works: [{ at, skin: 'orange', walls: 1.1 }] }])),
  rosStreet1: student(4215.1, -793.7, 4224.5, -743.5, 4229.5, -744.5, 4220.1, -794.7), rosStreet2: student(4240.4, -691.8, 4232.1, -735.3, 4226.3, -734.2, 4234.6, -690.7),
  rosStreet3: student(4243.1, -682.5, 4252.3, -633.2, 4257.4, -634.2, 4248.2, -683.5), rosStreet4: student(4268.7, -581.1, 4260.7, -624.2, 4254.9, -623.2, 4262.9, -580.1),
  rosStreet5: student(4271.4, -572, 4280.6, -521.7, 4286.3, -522.7, 4277.1, -573), rosStreet6: student(4296.4, -470.5, 4288.2, -513.5, 4282.5, -512.4, 4290.7, -469.4),
  rosDark: { style: MODERN, walls: ['#8b8f90'], roof: 'flat', hall: 1 }, rosNursery: { style: LAMELLA, plain: 1, walls: ['#8f5a48'], brick: 1, roof: 'flat', cap: '#4d5458' },
  rosWestern: flats(['#c9ad74', '#c4a66b'], { brick: 1, balcony: { cols: ['#e2e1db'], every: 3, from: 1, min: 12, to: [0, -1] } }),
  rosRender: flats(['#e5dcc2', '#e3d8bd', '#e7e5dd', '#dccfae'], { balcony: { cols: ['#e2e1db'], every: 3, from: 1, min: 12, to: [0, -1] } }),
  // The slope west of the students: two houses unfinished in the photo of 2025, and an older bent one. The rest is in eastern-edge.js
  rosUnfinished: { style: LAMELLA, walls: ['#cdc5b6'], brick: 1, roof: 'flat', balcony: { cols: ['#c9cdcf'], every: 3, from: 1, min: 14 } },
  rosBend: { style: LAMELLA, walls: ['#e4d3a3'], roof: 'gabled', tiles: 1, wings: 1, pitch: 0.3, felt: '#454d55', balcony: { cols: ['#d8d6cd'], every: 3, from: 1, min: 14, to: [1, -1] } },
  rosTerrace: flats(['#e6e3da', '#e2d9c2'], { plain: 1 }),
  rosBoardsWhite: { style: WOOD, walls: ['#e9e7df', '#e4e2da'], roof: 'gabled' }, rosBoardsYellow: { style: WOOD, walls: ['#e3cf98', '#dcc58a'], roof: 'gabled' }, rosBoardsRed: { style: WOOD, walls: ['#8d4a3d', '#844437'], roof: 'gabled' },
  rosBoardsGrey: { style: WOOD, walls: ['#a9afad', '#8ea3b4'], roof: 'gabled' }, rosBoardsGreen: { style: WOOD, walls: ['#7b8a72', '#6d5646'], roof: 'gabled' },
  rosWhite: { style: LAMELLA, plain: 1, walls: ['#e9e7df', '#e4e2da', '#ecebe4', '#e0ddd2'], roof: 'gabled', eaves: 0.4 },
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  [4448, -1818, 'rosTorpaW'], [4410, -1748, 'rosTorpaW'], [4363, -1683, 'rosTorpaW'], [4337, -1612, 'rosTorpaW'], [4420, -1605, 'rosTorpaS'], [4462, -1582, 'rosTorpaS'], [4388, -1555, 'rosTorpaS'],
  [4469, -1750.6, 'rosTorpaW'], [4438.5, -1699.9, 'rosTorpaW'], [4401.2, -1653.6, 'rosTorpaW'], // one bent house, in three
  [4289.5, -1640.2, 'rosWorksHigh'], [4294.3, -1661.9, 'rosWorksHall'], [4286.2, -1665, 'rosWorksHall'], [4279.4, -1659.1, 'rosWorksShed'],
  [4524, -1850, 'rosTorpaN'], [4497, -1850, 'rosTorpaN'],
  // Västra Torpa runs on to here, 1946 to 1948: brick in the west, render in the east.
  [4146, -1904, 'rosWestern'], [4117, -1864, 'rosWestern'], [4112, -1828, 'rosWestern'], [4116, -1791, 'rosWestern'], [4134, -1761, 'rosWestern'], [4152, -1730, 'rosWestern'], [4178, -1703, 'rosWestern'], [4112, -1713, 'rosWestern'],
  [4083, -1696, 'rosWestern'], [4116, -1667, 'rosWestern'],
  [4388, -1890, 'rosRender'], [4434, -1880, 'rosRender'], [4373, -1859, 'rosRender'], [4356, -1828, 'rosRender'], [4408, -1826, 'rosRender'], [4338, -1796, 'rosRender'], [4378, -1778, 'rosRender'], [4310, -1763, 'rosRender'],
  [4339, -1733, 'rosRender'], [4269, -1730, 'rosRender'], [4272, -1697, 'rosRender'], [4217, -1678, 'rosRender'], [4254, -1628, 'rosRender'],
  // The students' houses, from the north: narrow and wide halves (pipeline/blocks/rosendal.py), and the single ones. Then the shops and the nursery beside them; the two halls are in eastern-edge.js.
  [4220, -769, 'rosStreet1'], [4250, -774, 'rosPipes1'], [4236, -714, 'rosStreet2'], [4213, -713, 'rosPipes2'], [4191, -702, 'rosStudent'], [4248, -658, 'rosStreet3'], [4277, -663, 'rosPipes3'],
  [4197, -642, 'rosStudent'], [4265, -603, 'rosStreet4'], [4235, -598, 'rosStudent'], [4228, -543, 'rosStudent'], [4276, -547, 'rosStreet5'], [4302, -552, 'rosStudent'],
  [4246, -489, 'rosStudent'], [4292, -492, 'rosStreet6'], [4272, -487, 'rosStudent'],
  [4203, -829, 'rosDark'], [4299, -782, 'rosNursery'],
  // Two that were not finished in the photo of 2025: their heights are a guess from the house opposite; the finished ones are in eastern-edge.js. The two rendered ones under tiles and the bent one are older.
  [4100, -1012, 'rosUnfinished', 140], [4081, -964, 'rosUnfinished', 140],
  [4142, -784, 'rosRender'], [4171, -754, 'rosRender'], [4183, -893, 'rosBend'],
  // Terraces at Sågmästaregatan, 1954.
  [4368, -642, 'rosTerrace'], [4393, -616, 'rosTerrace'], [4423, -599, 'rosTerrace'], [4453, -584, 'rosTerrace'],
];

const STRIP = [4060, 1910, 4640, 1910, 4640, -200, 4060, -200], SMALL = 260, HIGHEST = 95; // metres east and north; m2, dm
const BOARDS = [4340, 1000, 4640, 1000, 4640, 680, 4470, 660, 4340, 740]; // houses of wood by the city's own building office, 1952 to 1957
const COLOURS = ['rosBoardsWhite', 'rosBoardsYellow', 'rosBoardsRed', 'rosBoardsGrey', 'rosBoardsGreen'];
const HOMES = new Set(['residential', 'detached', 'house', 'semidetached_house', 'terrace', undefined, null]);

/** Whether a corner of one of two houses lies within 60 cm of a wall of the other, as in a row of homes. */
const touch = (a, b) => [[a.r[0], b.r[0]], [b.r[0], a.r[0]]].some(([r, wall]) => {
  for (let i = 0; i < r.length; i += 2) for (let k = 0, n = wall.length; k < n; k += 2) if (toSegment(r[i], r[i + 1], wall[k], wall[k + 1], wall[(k + 2) % n], wall[(k + 3) % n]) < 6) return true;
  return false;
});

/** The houses above, then boards or white walls for the small homes among them whose colour the map does not know: which has which is a guess. Returns how many were given a look. */
export function settle(buildings, chance) {
  const n = settleHouses(buildings, HOUSES, LOOKS), homes = [];
  for (const b of buildings) {
    const r = b.r[0], x = r[0] / 10, y = r[1] / 10;
    if (x < STRIP[0] || b.look || b.fc || b.mh || !HOMES.has(b.c) || b.h < 25 || b.h > HIGHEST || !inside(STRIP, x, y)) continue;
    const area = Math.abs(signedArea(r)) / 100;
    if (area >= 55 && area <= SMALL) homes.push(b);
  }
  // The homes of a row share a colour.
  for (const first of homes) {
    if (first.look) continue;
    const luck = (chance(first) * 389) % 1, boards = inside(BOARDS, first.r[0][0] / 10, first.r[0][1] / 10);
    first.look = boards ? COLOURS[Math.floor(luck * COLOURS.length)] : luck < 0.5 ? 'rosWhite' : 'rosBoardsWhite';
    const row = [first];
    for (const one of row) {
      for (const b of homes) if (!b.look && Math.abs(b.r[0][0] - one.r[0][0]) + Math.abs(b.r[0][1] - one.r[0][1]) < 800 && touch(one, b)) { b.look = first.look; row.push(b); }
    }
  }
  return n + homes.length;
}
