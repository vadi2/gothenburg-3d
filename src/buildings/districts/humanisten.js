// Humanisten by Näckrosdammen but for its northern wing (features/landmarks/humanisten.js): the old brick house of 1984 with a dark new brick house of 2019 over and beside it. The outline is cut along the roofs of the
// city's base map (pipeline/cut_levels.json); what stands on the roofs is read off the city's aerial photo of 2025, the walls off a photo of their south-eastern end (docs/reference/humanisten.md). Guesses: every height
// on the roof, and that the other walls are like that end.
import { MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const DARK = '#5f443d', RED = '#865a4e', FRAME = '#33302f';
// On the roof: `u` metres to the south-east along the pond's side, `v` to the north-east along the park's, from the western corner.
const at = (u, v) => [1031.9 + u * 0.774 + v * 0.633, 1463 + u * 0.634 - v * 0.774];
const block = (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)].flat(); // its ridge runs to the south-east
const cells = (u0, u1, v0, v1) => ({ kind: 'solar', at: at((u0 + u1) / 2, (v0 + v1) / 2), w: v1 - v0, d: u1 - u0, way: [0.774, -0.634] });
// The north-eastern wing leans: `s` along its yards from the northern corner, `t` in from there.
const lean = (s, t) => [1084.2 + s * 0.622 - t * 0.783, 1398.9 + s * 0.783 + t * 0.622];
const across = (s0, s1, t0, t1) => [lean(s0, t1), lean(s0, t0), lean(s1, t0), lean(s1, t1)].flat();
const cells2 = (s0, s1, t0, t1) => ({ kind: 'solar', at: lean((s0 + s1) / 2, (t0 + t1) / 2), w: s1 - s0, d: t1 - t0, way: [0.783, 0.622] });

const LIGHTS = ['blueglass', 'pale'];
const works = [
  { at: block(12.3, 28.2, 9.5, 32.6), skin: LIGHTS, walls: 0.5, rise: 1.1, ridge: 0.45, rows: 6, fill: 0.92 }, // over the hall with the stairs
  { at: block(9.7, 44.6, 34.6, 42), skin: 'tarred', walls: 2.6 }, // plant
  { at: block(21.8, 24.6, 37, 39.6), skin: 'dull', walls: 3.7 }, { at: block(31.4, 34.2, 37, 39.4), skin: 'dull', walls: 3.6 },
  ...[[9.7, 19.4, 2], [23, 35, 3], [37.4, 46, 2]].map(([a, b, rows]) => ({ at: [at(a, 42.2), at(a, 46.4), at(b, 46.4), at(b, 42.2)].flat(), skin: LIGHTS, walls: 0.5, rise: 1.2, ridge: 0.45, rows, fill: 0.92 })),
  { at: across(11, 53.4, 15.8, 21.2), skin: LIGHTS, walls: 0.5, rise: 1.2, ridge: 0.45, rows: 9, fill: 0.86 },
  { at: across(2.6, 10.8, 2.3, 13.2), skin: 'tarred', walls: 2.2 },
];
const tops = [cells(5.2, 11.6, 4.5, 28.5), cells(12.2, 27.8, 2.4, 8.4), cells(29, 38.5, 2.4, 28.5),
  cells2(11.4, 28.4, 3.9, 10.2), cells2(30, 49, 7.6, 10), cells2(57.6, 80.2, 10.7, 17.6), cells2(55.8, 78.2, 18.6, 21.8)];

export const LOOKS = {
  // The new house: dark brick in many shades, tall narrow windows two and two; its lower floors at the south-eastern end are the old house's.
  humanistenNew: { style: MODERN, walls: [DARK], brick: 1, plain: 1, roof: 'flat', deck: ['#50595f'], cap: '#c9ccce', board: 0.12, stack: 0, noPlant: 1, seed: 91,
    art: [{ kind: 'evenBrick', wall: DARK, every: 3.4, frame: FRAME, leaves: 2, rows: [[3.6, 2.3, 1.7], [7.4, 2.3, 1.7], [11.2, 2.3, 1.7], [15, 2.3, 1.7], [18.8, 2.3, 1.7]], min: 3 }], works },
  // The old one: red brick, ribbons of windows under lintels of concrete, a roof of red-grey gravel.
  humanistenOld: { style: MODERN, walls: [RED], brick: 1, plain: 1, roof: 'flat', deck: ['#968b88'], cap: '#c3c4c2', board: 0.15, stack: 0, noPlant: 1, seed: 92,
    art: [{ kind: 'evenBrick', wall: RED, every: 5.4, frame: FRAME, leaves: 4, rows: [[3, 1.5, 4], [6.6, 1.5, 4], [10.2, 1.5, 4], [13.8, 1.5, 4]], head: '#b7b2a8', min: 4 }] },
};

/** [x east, y north, look, height in metres, 2 to use it even so]. The heights are from where the game starts these houses, some 4 m over the lowest ground, up to the base map's roofs: 46.6 and 38.8 m above the sea. */
const HOUSES = [[1060, -1460, 'humanistenNew', 17.9, 2], [1090, -1372, 'humanistenOld', 12, 2]];

export function settle(buildings) {
  const n = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (b.look === 'humanistenNew') b.tops = tops;
  return n;
}
