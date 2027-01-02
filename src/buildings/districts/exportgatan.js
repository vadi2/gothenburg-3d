// The works between the motorway and the river, x 1262 to 2000, z -4440 to -3530 (T74): Exportgatan, Importgatan and the streets between them.
// Outlines and eaves: pipeline/far/exportgatan-houses.json, by western_villas.py. Roofs are the colours of the city's aerial photo of 2025; the walls are a guess, as in backa-works.js. docs/reference/exportgatan.md.
import { INDUSTRY, MODERN, PLAIN } from '../styles.js';
import { brick, hall, office, ridged } from './backa-works.js';
import { boxMiddle, nameLooks, settleHouses } from './settle.js';

const AREAS = [[1262, -4440, 2000, -3530], [1440, -5152, 2000, -4440]]; // x0, z0, x1, z1, m; the second one: exportgatan-north.js
const WHITE = '#dfe0dc', PALE = '#c3c8c8', GREY = '#a4acb0', BLUE = '#8a969d', DARK = '#66727a', BRICK = '#8a5a48', SAND = '#c9bda3', CLOTH = '#e8ebe9', RED = '#a8473c';

/** Roof lights of one size round these middles, square to the streets here: `long` metres towards the east, `wide` towards the south. */
const lights = (long, wide, skin, places, more) => places.map(([x, z]) => ({ at: [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, k]) => [x + 0.494 * i * long - 0.079 * k * wide, z + 0.079 * i * long + 0.494 * k * wide]), skin, walls: 0.5, ...more }));
/** Middles of a row of `n`, from the first to the last. */
const row = (n, [x0, z0], [x1, z1]) => Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), z0 + ((z1 - z0) * i) / (n - 1)]);

/** Those that the photo shows to be something of their own; [x, z]: the middle of the house. For all others see hallOf(). */
const { LOOKS: OWN, named: HOUSES } = nameLooks('exportgatan', [
  // Offices: the great corner by the roundabout, the two long ones by the motorway and in the middle, those joined by glass walks, by the cement-coloured works
  office(1675, -4418, '#b9b2a4', '#6d6f73', 4, { noPlant: 1 }), office(1431, -4104, '#8d6a58', '#6c7a84', 3, { brick: 1 }), office(1807, -4203, '#8d6a58', '#5e6c75', 2, { brick: 1 }),
  office(1875, -4433, '#a59f94', '#7f8890', 2), office(1905, -4428, '#a59f94', '#7f8890', 2), office(1679, -3775, '#cfd6c6', '#c8d0c0', 2), office(1587, -3880, '#d9dad6', '#77808a', 2), office(1557, -3676, '#d9dad6', '#75808a', 1), office(1562, -3700, '#d9dad6', '#75808a', 2),
  office(1504, -4427, '#8f9599', '#7d8890', 1), office(1979, -3878, '#8d6a58', '#607078', 1, { brick: 1 }),
  // Under red sheet: two long sheds, the hall of the gas station for lorries, the front of a hall in the curve
  ridged(1615, -4428, RED, RED), hall(1602, -4400, RED, { noPlant: 1 }, '#b06a62'), ridged(1437, -4240, '#c8c4ba', RED, { pitch: 0.1 }), hall(1449, -3904, '#c8c4ba', { noPlant: 1 }, '#b56a55'),
  ridged(1519.3, -3297.3, PALE, '#8d9ca6', { pitch: 0.3, plain: 1 }), // south of the area: a long shed beside the street; backa-works.js only has houses of buildings.json
  // A low brick house with a wing, and one by the river under brown sheet
  brick(1931, -4362, '#7a5148'), hall(1984, -3825, BRICK, { brick: 1, noPlant: 1 }, '#8a6a5e'),
  // White cloth over a frame
  ridged(1464, -4341, CLOTH, CLOTH, { pitch: 0.2, eaves: 0.05 }), ridged(1735, -3926, CLOTH, CLOTH, { pitch: 0.28, eaves: 0.05 }),
  // Yellow walls on two halls in the north-east; white ones on the great one between them
  hall(1977, -4215, '#d8b84a', { noPlant: 1, works: [ // its eastern quarter is cream, with long roof lights
    { at: [2003.1, -4238, 2022, -4234.5, 2011.4, -4179.8, 1992.6, -4183.5], skin: 'cream', walls: 0.2 }, { at: [1941.4, -4249.6, 1964.9, -4245.5, 1954.1, -4191, 1932.2, -4203], skin: 'quaySheet', walls: 0.2 },
    ...lights(11, 1.5, 'glass', [[2008, -4236], [2008.5, -4229], [2007, -4220.5], [2006, -4212.5], [2004.5, -4204.5], [2003, -4196.5], [2001.5, -4188.5]])] }, '#3a4147'), hall(1902, -4149, '#dfe0dc', {}, '#657582'), hall(1821, -4158, '#d8b84a', {}, '#7b8482'),
  // Solar cells from end to end on two, a field of them on the third; a white edge round the fourth
  hall(1380, -3662, DARK, { noPlant: 1, solar: { at: [[1375.4, -3727, 1362.4, -3608, 13], [1393, -3725, 1382, -3606, 13]] } }, '#5a4c49'), hall(1487, -3848, GREY, { noPlant: 1, solar: { at: [[1478, -3859, 1509, -3851, 11], [1475, -3847, 1505, -3839, 11]] } }, '#4a565f'),
  // A dark roof with two rows of long skylights; its part in the east is pale, and drawn a little higher
  hall(1737.9, -4032.9, PALE, { noPlant: 1, works: [
    { at: [1765.7, -4055, 1782.4, -4052.4, 1775, -4005.8, 1758.3, -4008.4], skin: 'pale', walls: 0.9 },
    ...lights(4.7, 1.6, 'glass', [[1716, -4048.5], [1728, -4046.5], [1739.7, -4044.7], [1751.7, -4042.7], [1707.7, -4034.6], [1719.6, -4032.8], [1731.5, -4030.8], [1743.2, -4029]])] }, '#59646d'),
  // A dark roof with two double rows of small white lights
  hall(1733.3, -3798, PALE, { noPlant: 1, works: lights(2.2, 1.4, 'pale', [[1723.8, -3815], [1734.1, -3813.3], [1742.8, -3812], [1752.9, -3810.3], [1708.3, -3812], [1717.9, -3810.3], [1727.4, -3808.8], [1737, -3807.3], [1746.3, -3805.8], [1755.9, -3804.3], [1705.2, -3792.6], [1714.8, -3791.1], [1724.3, -3789.6], [1733.9, -3788], [1743.4, -3786.3], [1752.8, -3784.9], [1710.6, -3787.3], [1720, -3785.8], [1729.4, -3784.4], [1738.3, -3782.7], [1748.3, -3781.1]]) }, '#787a7b'),
  // Two halls wall to wall: white lights in a grid on the blue-grey roof, two rows of vents on the green-grey one
  hall(1591.5, -4038.3, GREY, { noPlant: 1, works: [...lights(4.7, 3.8, 'pale', [[1595.7, -4066.9], [1613.6, -4063.9], [1575.1, -4051.9], [1592.9, -4049], [1610.7, -4046], [1572.1, -4033.9], [1590, -4031.1], [1607.9, -4028.3], [1569.3, -4016], [1587.1, -4013.1], [1605, -4010.4], [1631.9, -4061.1], [1628.9, -4043.4], [1626, -4025.4], [1623.1, -4007.6]], { rows: 2, fill: 0.9 }), ...lights(1.8, 3.6, 'pale', [[1556, -4054.9], [1553.3, -4037.1], [1550.4, -4019.1], [1558.9, -4072.7], [1576.7, -4069.9], [1596.4, -4078.4], [1614.3, -4075.4], [1548.4, -4007.1], [1566.1, -4004.3], [1584, -4001.3], [1601.9, -3998.4]])] }, '#6d7686'),
  hall(1584, -3972, GREY, { noPlant: 1, works: lights(1.6, 1.6, 'light', [...row(14, [1564.6, -3987.1], [1606.4, -3980.4]), ...row(14, [1561.4, -3966.0], [1603.0, -3959.6])]) }, '#7d857f'),
  // White in the west, where its roof lights are, blue-grey in the east
  hall(1957.1, -3895.3, WHITE, { cap: WHITE, noPlant: 1, works: [{ at: [1967.6, -3919, 1988.6, -3915.7, 1986.3, -3901.6, 1965.3, -3905], skin: 'paleBlue', walls: 0.2 }, { at: [1965.3, -3905, 1986.3, -3901.6, 1980.7, -3866.1, 1960, -3869.3], skin: 'slate', walls: 0.2 }, ...lights(1.3, 2.2, 'zinc', [[1940.4, -3915.3], [1952.6, -3913.4], [1945.8, -3908.1], [1956.4, -3906.3], [1933.6, -3903.4], [1961, -3899], [1943.8, -3895.3], [1954.4, -3893.6], [1936.4, -3890], [1948.6, -3888.1]])] }),
  hall(1487, -3596, PALE, { solar: { at: [[1474, -3569, 1513, -3565, 28]] } }, '#8d9090'), hall(1386, -3818, '#d5d2c8', { cap: WHITE }, '#4c5156'),
  [1599, -3853, { style: PLAIN, plain: 1, walls: ['#7d9aa3'], roof: 'flat', noPlant: 1 }], // a round tower of 12 m at the corner of the office
]);

const WALLS = [PALE, GREY, BLUE, PALE, SAND, WHITE, DARK];
export const LOOKS = {
  ...OWN,
  ...Object.fromEntries(WALLS.map((wall, i) => [`exportgatanHall${i}`, { style: INDUSTRY, walls: [wall], brick: 0, roof: 'flat', hall: 1 }])),
  exportgatanWhite: { style: INDUSTRY, walls: [WHITE], brick: 0, roof: 'flat', hall: 1, cap: WHITE }, // white roofs stand on white walls: their upper edges show in the photo
  exportgatanShed: { style: PLAIN, plain: 1, walls: [BLUE, GREY, PALE], roof: 'flat', noPlant: 1 },
  exportgatanLodge: { style: MODERN, walls: [PALE], brick: 0, roof: 'flat', noPlant: 1 },
};

const light = (hex) => parseInt(hex.slice(1, 3), 16) + parseInt(hex.slice(3, 5), 16) + parseInt(hex.slice(5, 7), 16);

/** The look of a house that is not in HOUSES: a shed, a small one with windows, or a hall whose walls follow from its place. */
function hallOf(b, x, z) {
  if (b.c !== 'detached' && b.c !== 'retail') return 'exportgatanShed';
  if (b.k && light(b.k) > 600) return 'exportgatanWhite';
  const r = b.r[0];
  let area = 0;
  for (let i = 0; i < r.length; i += 2) { const k = (i + 2) % r.length; area += (r[i] * r[k + 1] - r[k] * r[i + 1]) / 200; }
  return Math.abs(area) < 200 ? 'exportgatanLodge' : `exportgatanHall${Math.abs(Math.round(x * 3 + z)) % WALLS.length}`;
}

export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (b.look || b.mh || b.words === undefined && b.c !== 'annexe' && b.c !== 'garage') continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (!AREAS.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1)) continue;
    b.look = hallOf(b, x, z);
    b.rs = 'flat';
    found++;
  }
  return found;
}
export { HOUSES };
