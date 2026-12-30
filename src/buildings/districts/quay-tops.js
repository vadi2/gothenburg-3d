// What stands on roofs near the river, read off the city's aerial photo of 2025: the folded roofs of the two houses on Packhuskajen beside the museum ships, and the office by Kilsgatan with a planted roof over its yard. No looks: the walls stay as they are.
import { houseAt } from './settle.js';

/** A piece for ../roof-works.js from corners as they lie in the photo, x east and y north in metres. */
const piece = (skin, walls, ring, more) => ({ at: ring.map((v, i) => (i % 2 ? -v : v)), skin, walls, ...more });
/** A square one round x, y; its sides lie along the long side of the hall, or of the office. */
const square = (skin, walls, half, [ux, uy]) => ([x, y]) => piece(skin, walls, [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => [x + half * (a * ux - b * uy), y + half * (a * uy + b * ux)]));
/** A low house has its roof level with the top of its walls, and pieces begin 0.7 m under that (PARAPET). */
const LOW = 0.7;
const HALL = [0.525, 0.851], OFFICE = [0.828, 0.561];

// The hall's ridges, its slope along the quay, and the two ends of the valley. Its sheet stands 0.1 m out over the walls.
const FIRST = { rise: 2.6, ridge: 1 }, SECOND = { rise: 1.4, ridge: 1 };
const QUAY = [-426.34, 140.07, -387.83, 202.44, -383.55, 199.69, -418.25, 134.92], SOUTH = [-413.75, 132.2], NORTH = [-375.29, 194.45];
/** A roof light in the slope along the quay, `u` of its length from the south. */
function skylight(u) {
  const at = (a, v) => [0, 1].map((i) => (QUAY[i] * (1 - a) + QUAY[2 + i] * a) * (1 - v) + (QUAY[6 + i] * (1 - a) + QUAY[4 + i] * a) * v), d = 0.018, [low, high] = [0.6, 0.92];
  return piece('blueglass', LOW + FIRST.rise * low + 0.15, [...at(u - d, low), ...at(u + d, low), ...at(u + d, high), ...at(u - d, high)], { rise: FIRST.rise * (high - low), ridge: 1 });
}

/** Middle of the house, x east and z south, and its pieces. */
const HOUSES = [
  [-400.8, -167.3, [ // the long hall: a dark slope along the quay, a pale one down to a valley, a dark one up to a second ridge that runs out at both ends, a pale one down to the street
    piece('slate', LOW, QUAY, FIRST), piece('dull', LOW, [...SOUTH, ...NORTH, -383.55, 199.69, -418.25, 134.92], FIRST),
    piece('slate', LOW, [...SOUTH, ...NORTH, -382.5, 172, -400, 143], SECOND), piece('dull', LOW, [-396.02, 140.32, -379, 168.47, -382.5, 172, -400, 143], SECOND),
    piece('dull', LOW, [...SOUTH, -396.02, 140.32, -400, 143, -400, 143], SECOND), piece('dull', LOW, [-379, 168.47, ...NORTH, -382.5, 172, -382.5, 172], SECOND),
    ...[0.81, 0.685, 0.545, 0.41, 0.28, 0.15].map(skylight),
    square('blueglass', LOW + 1.4, 1.3, HALL)([-395.2, 157]), ...[[-398.8, 153], [-387, 173.4], [-402.8, 145.6], [-381.6, 180.4]].map(square('dark', LOW + 1.5, 0.4, HALL)),
  ]],
  [-364.1, -177.3, [ // the small house: white sheet with rust on both slopes
    ...[[-0.003, 0.4, 'link'], [0.4, 0.52, ['rust', 'link']], [0.52, 0.8, ['rust', 'rustPale']], [0.8, 0.88, ['rustPale', 'link']], [0.88, 1.003, 'link']].map(([a, b, skin]) => { // a to b parts of its length from the south; first the slope to the west
      const at = (t, x, y) => [x + 2.1 * t, y + 30.1 * t];
      return piece(skin, LOW, [...at(a, -370.4, 163), ...at(b, -370.4, 163), ...at(b, -359.9, 162.3), ...at(a, -359.9, 162.3)], { rise: 1.7 });
    }),
  ]],
  [319.7, -740.2, [ // the office: a white edge on the grey wing towards the yard
    piece('white', 0.15, [293.4, 746.3, 338.9, 777.2, 338.2, 778.2, 292.7, 747.3]),
  ]],
  [330.5, -740.4, [ // its yard: a bed end to end and roof lights in rows
    piece('moss', 0.15, [294.6, 745.8, 339.4, 776.3, 366.2, 737.2, 320.8, 705.2]),
    ...[[306.2, 744.3], [313.6, 744], [311.6, 747.8], [317.6, 752.4], [322.8, 755.7], [327.8, 759.2], [332.8, 762.6], [341, 765], [342.2, 762.5], [325.3, 741.5], [330, 744.7], [335, 748.2], [340.2, 751.6], [318.7, 737], [313.6, 733.3], [355, 744.3], [339.5, 731],
      [344.8, 734.4], [349.9, 738], [334.6, 727.4], [328.4, 723.2], [323.2, 719.3]].map(square('white', 0.7, 0.7, OFFICE)),
  ]],
];

export const LOOKS = {};

export function settle(buildings) {
  let n = 0;
  for (const b of buildings) {
    const place = houseAt(HOUSES, b.r[0]);
    if (place) { b.works = place[2]; b.rs = 'flat'; n++; }
  }
  return n;
}
