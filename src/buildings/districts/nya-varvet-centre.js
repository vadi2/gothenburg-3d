// The new centre of Nya Varvet, planned as one in the early 1990s: five yellow blocks of flats round a garden, the school of 1993 by Abako Arkitekter and the shops, x -4640 to -4430 and z 2985 to 3115 (T70).
// Outlines and eaves are the city's survey, but for the middle of the school, which that has as 10.4 m and flat: its eaves at 9.2 m are a guess; ridges, chimneys, dormers and the glass on the roofs were read off its aerial photo of 2025. The school's boards, windows, mouldings and black middle: text and photos of the city museum's inventory of
// schools (2021), looked at only, which also says that the flats were to be yellow like barracks and the shops red like the navy's stores. How many windows there are, and where, is a guess but for the middle of the school. docs/reference/nya-varvet.md
import { houseAt, nameLooks, settleHouses } from './settle.js';
import { LAMELLA, WOOD } from '../styles.js';

const YELLOW = '#dcbd80', FALU = '#7d3b2b', BLACK = '#33393a', OCHRE = '#d9a24c', GREEN = '#2f7566', TIMBER = '#a8743c', STONE = '#a09c92', TILES = '#c07a56', GREY = '#a9afb1';
const NORTH = [0, 1], SOUTH = [0, -1];
const tiled = { roof: 'gabled', tiles: 1, felt: TILES, lights: 0, stack: 0 };

/** A house with its middle at (x, z) and its long side along [east, north]: `at(u, v)` is the point `u` metres along it and `v` to the left, `box` the four corners round such stretches. */
function plan(x, z, [e, n]) {
  const at = (u, v) => [+(x + u * e - v * n).toFixed(2), +(z - u * n - v * e).toFixed(2)];
  return { at, box: (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)].flat() };
}

// The four blocks of flats: north of the ridge runs a pale band, south of it a low strip of dark glass, four chimneys of sheet stand in the southern slope, and before the north side are balconies from one end to the other.
const flats = (x, z, way, half, stacks) => {
  const { at, box } = plan(x, z, way), rise = half * 0.6 + 0.7; // from where `works` stand up to the ridge
  return [x, z, { style: LAMELLA, walls: [YELLOW], plain: 1, ...tiled, pitch: 0.6, foot: [0.5, STONE],
    works: [{ at: box(-18.3, 18.3, -1, -0.1), skin: 'panel', walls: rise + 0.1 }, { at: box(-18.3, 18.3, -0.1, 0.45), skin: 'pale', walls: rise + 0.22 }],
    dress: { stacks: [{ to: NORTH, min: 20, u: 0.5, n: 11, w: 3.2, gap: 0.2, deep: 1.9, rail: '#e8e6df', field: YELLOW, screen: '#e8e6df' }] } },
  [{ kind: 'stack', col: GREY, w: 1.1, d: 1.3, up: 2, at: stacks.flatMap((u) => at(u, -1.3)) }]];
};
const wing = { style: LAMELLA, walls: [YELLOW], plain: 1, ...tiled, pitch: 0.6, foot: [0.5, STONE] };

// The school: two houses, each of two units of 23.3 m under one roof, and between them a black middle that stands higher.
const UNIT = 23.3, units = (at) => [0, UNIT].flatMap((from) => at.map((u) => +(from + u).toFixed(2)));
const UPPER = units([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => 2.25 + i * 2.35)), LOWER = units([2.5, 7.1, 11.7, 16.3, 20.8]);
const boards = { style: WOOD, walls: [FALU], blind: 'boards', gable: FALU, shut: 1, ...tiled, pitch: 0.28, eaves: 0.7, soffit: OCHRE };
/** Windows and doors on the boards, between a green moulding at the foot and a yellow one under the upper windows. */
const front = (to, { upper = [], lower = [], doors = [] }) => ({ kind: 'rows', to, min: 20, wall: FALU, foot: 0, top: 0.01, frame: '#d8b9a6', ledges: [[-1.5, 1.75, 0.05, STONE], [0.25, 0.16, 0.08, GREEN], [3.45, 0.14, 0.06, OCHRE]], rows: [
  { y: 4.55, w: 1.5, h: 1.45, at: upper, trim: [OCHRE, 0.22] }, { y: 1.75, w: 1.9, h: 1.8, bars: 4, at: lower, trim: [OCHRE, 0.25] },
  { y: 1.35, w: 1.9, h: 2.3, bars: 4, cross: 1, at: doors, frame: TIMBER, trim: [GREEN, 0.2] },
] });
const school = (x, z, way, doors, { grey, glass, vents }) => {
  const { box } = plan(x, z, way), local = ([px, pz]) => [(px - x) * way[0] - (pz - z) * way[1], -(px - x) * way[1] - (pz - z) * way[0]];
  return [x, z, { ...boards,
    art: [front(NORTH, { upper: UPPER, lower: LOWER }), front(SOUTH, { upper: UPPER, lower: LOWER.filter((u) => doors.every((d) => Math.abs(d - u) > 2.6)), doors }), front([-1, 0], { upper: [3, 20], lower: [4, 19], doors: [12] }), front([1, 0], { upper: [3, 20], lower: [4, 12, 19] })],
    works: glass.map((p) => { const [u, v] = local(p); return { at: box(u - 1.3, u + 1.3, v - 1.1, v + 1.1), skin: 'blueglass', walls: 3.95, rise: 0.8, hip: 0.5 }; }) },
  [{ kind: 'box', col: '#565e60', w: 2.4, d: 5.8, at: grey.flat() }, { kind: 'stack', col: '#6d7374', w: 1.9, d: 1, up: 1.5, at: vents.flat() }]];
};
const glazing = { bars: 8, cross: 2, trim: [OCHRE, 0.15] };
const middle = { style: LAMELLA, walls: [BLACK], blind: 1, gable: BLACK, shut: 1, roof: 'gabled', pitch: 0.42, sheet: '#5d6668', lights: 0, stack: 0, eaves: 0.35,
  art: [[NORTH, 2.27, 3.9], [SOUTH, 3.12, 4.8]].map(([to, u, w]) => ({ kind: 'rows', to, wall: BLACK, foot: 0, top: 0.01, frame: OCHRE, rows: [{ y: 1.4, w, h: 2.7, bars: 6, at: [u], frame: TIMBER }, { y: 4.4, w, h: 1.2, at: [u], ...glazing }, { y: 6.8, w: 1.4, h: 1.4, at: [u], trim: [OCHRE, 0.12] }] })) }; // [side, middle of that wall, how wide its glass is]

const shop = { style: WOOD, walls: [FALU], ...tiled }, wingOf = { style: WOOD, walls: [FALU], roof: 'flat', noPlant: 1, lights: 0 };

/** Middle of each, x east and z south in metres, its look, what stands on its roof (`b.tops`, see slope-works.js), and its height in decimetres where it is not the survey's. */
const HOUSES = [
  flats(-4519.65, 3008.9, [0.9704, 0.2413], 6, [-13.6, -5.1, 3.4, 11.6]), flats(-4472.85, 2997.1, [0.9704, 0.2413], 6, [-12.8, -4.3, 4.4, 11.9]),
  flats(-4509.3, 3057.6, [0.9979, 0.0651], 6.7, [-14, -5.5, 4.1, 13.2]), flats(-4460.42, 3053.1, [0.9882, 0.1534], 6, [-11.3, -3.9, 4.6, 12.5]),
  [-4552.8, 3039.3, wing, [{ kind: 'stack', col: '#5d6467', w: 1.2, d: 1.5, up: 1.8, at: [-4557.6, 3022.6, -4554.6, 3034, -4551.4, 3046, -4548.4, 3055.9] }]],
  [-4558.9, 3016.4, wing], [-4547.7, 3061.3, wing],
  school(-4506.3, 3099.7, [0.9992, 0.0406], [21.9, 44.4], {
    grey: [[-4523.2, 3098], [-4511.6, 3098], [-4501.8, 3097.6], [-4490.3, 3097], [-4523, 3108], [-4511.5, 3108], [-4501, 3107.8], [-4489.6, 3107.2]],
    glass: [[-4517, 3101.8], [-4494.5, 3101.2]], vents: [[-4512.5, 3102.4], [-4501.3, 3102]] }),
  school(-4454.7, 3095.3, [0.9881, 0.154], [2.9, 24.8], {
    grey: [[-4473.3, 3095], [-4461.3, 3093], [-4451.2, 3091.2], [-4439, 3089.2], [-4470.7, 3105], [-4459.3, 3103.4], [-4448.3, 3101.2], [-4436.6, 3099]],
    glass: [[-4465.9, 3097.8], [-4443.5, 3094]], vents: [[-4459.9, 3097.6], [-4449.5, 3096]] }),
  [-4480.1, 3098.5, middle, , 92],
  [-4598.2, 3039.4, { ...shop, pitch: 0.22 }, [{ kind: 'pane', w: 25, d: 1.3, at: [-4608, 3045.5] }]], [-4618.2, 3046.8, { ...shop, pitch: 0.22 }], [-4613.6, 3078.9, { ...shop, pitch: 0.3 }], [-4584.9, 3044.6, wingOf], [-4623.8, 3030.8, wingOf],
];
const { LOOKS, named } = nameLooks('nvCentre', HOUSES.map(([x, z, look, , h]) => [x, z, look, h, h && 1]));
export { LOOKS };

export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]) {
    b.tops = houseAt(HOUSES, b.r[0])[3];
    b.rs = LOOKS[b.look].roof; // the survey has the middle of the school as flat
  }
  return found;
}
