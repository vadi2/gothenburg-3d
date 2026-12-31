// The western half of Länsmansgården, by the woods, its northern end and the hill behind it, beyond the old edge of the map: x -5000 to -4500, z -3200 to -2538, and x -5000 to -4000, z -3440 to -3200, and x -4500 to -4000, z -3750 to -3440.
// Outlines and heights come from pipeline/beyond_edge.py. Roofs, their colours, chimneys, balconies and walls in the sun are read off the city's aerial photos of 2019 to 2025 (CC0); walls that no photo shows
// have the colour of those that do. East of here: biskopsgarden.js. docs/reference/lansmansgarden-west.md.
import { INDUSTRY, LAMELLA, WOOD } from '../styles.js';
import { LONG_NORTH, LONG_SOUTH } from './lansmansgarden-roofs.js';
import { settleSteps, STEPS } from './lansmansgarden-steps.js';
import { LOOKS as DECKS } from './parking-west.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';

const EAST = [1, 0], WEST = [-1, 0], SOUTH = [0, -1], NORTH = [0, 1];
const YELLOW = ['#e3cf97', '#dfc98e'], BRICK = ['#a9705c'], CREAM = ['#e6d5a6', '#e0cd9b'], WHITE = ['#e4e2da', '#dedbd1'], PEACH = ['#dfb894'], ORANGE = ['#d6a077'];
const BROWN = '#7a746e', SLATE = '#575c62', GREY = '#707a7a', SAGE = '#7b8884', NIGHT = '#59636c', MOSS = '#6b5a3c';
const of = (look, places) => places.map(([x, z, ...rest]) => [x, z, look, ...rest]);

/** A long or bent house of three floors under a low hipped roof; a balcony for every home on the sides that face `to`, or on both. */
const long = (walls, felt, to, more) => ({ style: LAMELLA, walls, roof: 'hipped', tiles: 1, pitch: 0.3, felt, balcony: { cols: ['#e6e6e2'], every: 4, from: 1, min: 14, ...(to && { to }) }, ...more });
/** Those of yellow brick, and those of red-brown brick under green-grey sheet: there two chimneys side by side over every stair. */
const yellow = (felt, to) => long(YELLOW, felt, to, { brick: 1, stacks: { every: 12, rows: [1.6], to: to ?? EAST, from: 5, size: [0.7, 0.7], col: '#6d7472' } });
const sage = (to) => long(BRICK, SAGE, to, { brick: 1, pitch: 0.2, stacks: { every: 11, rows: [1.8, -0.9], to: to === SOUTH ? NORTH : EAST, from: 5, size: [0.9, 0.7], col: '#cfccba' } });
const slab = (walls) => ({ style: LAMELLA, walls, roof: 'gabled', sheet: '#5a6167', pitch: 0.2, solar: { to: WEST }, balcony: { cols: ['#e6e6e2'], every: 4, from: 1, min: 14 } }); // as its neighbours in biskopsgarden.js, but the ends orange or peach
const high = (walls, felt, more) => ({ style: LAMELLA, walls, roof: 'flat', felt, noPlant: 1, balcony: { cols: ['#e6e6e2'], every: 4, from: 1, min: 9 }, ...more });
const low = (walls, felt, more) => ({ style: LAMELLA, walls, roof: 'flat', felt, plain: 1, ...more });
const pitched = (walls, felt, more) => low(walls, felt, { roof: 'hipped', tiles: 1, pitch: 0.4, ...more });
/** One of the bent houses on the hill: its lift houses stand at `tops`. */
const edged = (cap, felt, tops) => high(PEACH, felt, { cap, board: 1.4, works: tops.map(([x, z]) => ({ at: [x - 2.6, z - 2.6, x + 2.6, z - 2.6, x + 2.6, z + 2.6, x - 2.6, z + 2.6].map((v) => Math.round(v * 10) / 10), skin: 'dark', walls: 2.4 })) });
/** The new quarter of white houses, about 2010: villas and rows of two floors, sheet with a white edge. */
const villa = (sheet) => ({ style: LAMELLA, walls: WHITE, roof: 'gabled', sheet, pitch: 0.25, fresh: 1, trim: 1, plain: 1, stack: 0 });
const SAND = villa('#928b86'), MINT = villa('#a0abab');
const shed = (felt) => ({ style: INDUSTRY, walls: ['#8b8f8f'], roof: 'flat', felt, noPlant: 1 });

export const { LOOKS, named: HOUSES } = nameLooks('lansman', [
  // Three floors of yellow brick round their yards, about 1955
  ...of(yellow(BROWN), [[-4585, -3122], [-4629, -2985], [-4623, -2885], [-4507, -3352], [-4519, -3086], [-4593, -3024]]),
  ...of(yellow(SLATE), [[-4598, -2926], [-4511, -2994]]),
  [-4623, -3081, yellow(GREY)],
  ...of(yellow(BROWN, SOUTH), [[-4608, -3152], [-4487, -3277], [-4474, -3229]]),
  [-4530, -3305, yellow(NIGHT, EAST)], [-4525, -3214, yellow(BROWN, WEST)],
  // Three floors of red-brown brick in the south
  ...of(sage(), [[-4657, -2807], [-4699, -2736], [-4646, -2734], [-4708, -2658], [-4659, -2657], [-4537, -2629], [-4580, -2593], [-4671, -2586]]),
  ...of(sage(SOUTH), [[-4570, -2782], [-4719, -2571]]),
  ...of(slab(PEACH), [[-4301, -3429], [-4379, -3225], [-4244, -3208], [-4368, -3456.5]]),
  ...of(slab(ORANGE), [[-4353, -3385], [-4374, -3309], [-4320, -3494]]),
  // The hill above the tram's last stop: three bent houses of six floors with a wide edge of coloured sheet and a row of lift houses; the red ones step down at their ends, under brown tiles
  [-4116, -3653.5, edged('#8fd0bf', '#4b5157', [[-4116.5, -3727], [-4114.5, -3698], [-4113, -3680], [-4113.5, -3662], [-4113.5, -3644], [-4115, -3626], [-4116.5, -3608], [-4117.5, -3597], [-4120, -3578]])],
  [-4114.2, -3492.2, edged('#b8505a', '#474c51', [[-4102.4, -3533.2], [-4107.3, -3517], [-4111, -3500.5], [-4115, -3484], [-4120, -3468.6], [-4124.5, -3454]])],
  [-4175.9, -3386.4, edged('#b8505a', '#474c51', [[-4165, -3407], [-4173, -3392], [-4179.6, -3376], [-4187, -3363]])],
  ...of(low(PEACH, '#a59a8c', { plain: 0, cap: '#7a574b', board: 0.4, noPlant: 1 }), STEPS), [-4092.5, -3564, pitched(PEACH, '#7a574b', { plain: 0 })],
  // Beside them a hall for cars under orange sheet, three rows of garages under brown tiles, and sheds
  [-4033.5, -3557.5, { style: INDUSTRY, walls: ['#cdb193'], roof: 'hipped', tiles: 1, pitch: 0.3, felt: '#c98569' }],
  ...of({ style: INDUSTRY, walls: ['#a88a76'], roof: 'gabled', tiles: 1, pitch: 0.4, felt: '#94685a' }, [[-4100.5, -3460], [-4089.5, -3454], [-4075.5, -3451]]),
  ...of(pitched(BRICK, '#a5705f', { roof: 'gabled' }), [[-4032.5, -3622.5], [-4087.5, -3676.5]]),
  ...of(shed('#4b5157'), [[-4159, -3466.5], [-4308.5, -3471]]),
  // Four of the narrow houses of Lilla Solstrålegatan; the others are in karrdalen.js, `karrdalEnd` is the next one
  ...of(low(['#e4e2da'], '#70767b', { style: WOOD, cap: '#c4c8c8', board: 0.25, rim: 0.12, stack: 0, noPlant: 1 }), [[-4001.5, -3735], [-4003.5, -3719], [-4002.5, -3702], [-4000, -3684]]),
  // Below it by the tram: two towers in steps, and the houses of 2021 along the road
  ...of(high(WHITE, '#59626a', { cap: '#cfd2d0' }), [[-4120, -3354], [-4106, -3308]]),
  [-4031, -3332, high(CREAM, '#535c64', { fresh: 1, works: LONG_NORTH })], [-4057, -3273, high(CREAM, '#535c64', { fresh: 1, works: LONG_SOUTH })], [-4034, -3249, high(CREAM, '#535c64', { fresh: 1 })],
  [-3998.6, -3395, high(CREAM, '#a9adad', { fresh: 1 })], ...of(high(CREAM, '#4a5358', { fresh: 1 }), [[-3999.4, -3405.7], [-4008, -3390.8]]), // a tower beside the main road, lower at two corners
  [-4039, -3212, high(WHITE, '#535c64', { fresh: 1 })],
  // The white quarter: brown-grey sheet in the north, pale green-grey in the south
  ...of(SAND, [[-4722, -3162], [-4717, -3149], [-4743, -3130], [-4718, -3128], [-4750, -3117], [-4760, -3110], [-4730, -3101], [-4770, -3100], [-4677, -3097], [-4746, -3091], [-4778, -3089], [-4677, -3084], [-4754, -3081],
    [-4784, -3076], [-4703, -3076], [-4678, -3070], [-4763, -3065], [-4788, -3064], [-4733, -3059], [-4679, -3056], [-4790, -3050], [-4679, -3042]]),
  ...of(MINT, [[-4791, -3032], [-4763, -3031], [-4732, -3030], [-4761, -3019], [-4791, -3018], [-4733, -3008], [-4762, -3004], [-4791, -3004], [-4795, -2991], [-4765, -2991], [-4769, -2978], [-4799, -2977], [-4739, -2965],
    [-4711, -2964], [-4772, -2963], [-4799, -2962], [-4713, -2951], [-4764, -2950], [-4796, -2947], [-4686, -2946], [-4741, -2941], [-4716, -2938], [-4788, -2933]]),
  // Schools and nurseries. The round school has sedum on its roof, and so has the one in the shape of a cross, with a white lantern over its middle
  [-4294, -3300, low(['#a88a6a'], MOSS, { fresh: 1 })],
  [-4542, -2874, low(WHITE, MOSS, { cap: '#dfe1dd', works: [{ at: [-4546.8, -2885, -4536.1, -2883.9, -4539.1, -2854.1, -4549.8, -2855], skin: 'pale', walls: 2 }] })],
  [-4647, -3199, pitched(CREAM, '#87827f')],
  [-4723, -2863, pitched(CREAM, '#8f6a5c')],
  [-4581, -2674, pitched(['#8a5a48'], '#c27a5c', { roof: 'gabled' })],
  // Sheds and wash-houses under red tiles between the slabs
  ...of(pitched(BRICK, '#8a5a4a', { brick: 1 }), [[-4632, -2777], [-4685, -2624], [-4565, -2564]]),
  [-4600, -2808, low(BRICK, MOSS)], [-4562, -2577, low(BRICK, MOSS)], [-4269, -3369, low(BRICK, MOSS)],
  // The sports ground at the edge of the woods
  [-4822, -2896, low(WHITE, '#83715f')],
  ...of(low(WHITE, '#c3c9c6'), [[-4834, -2750], [-4847, -2768], [-4811, -2777], [-4906, -2977]]),
  [-4896, -2925, low(WHITE, '#b9bcba')], [-4884, -2908, low(WHITE, '#4c5757')],
  ...of(shed('#5f6a72'), [[-4675, -3090], [-4709, -3048], [-4706, -3034], [-4678, -3036], [-4676, -3078], [-4676, -3063], [-4677, -3049], [-4727, -3078], [-4704, -2838], [-4594, -3252], [-4526, -2710]]),
  // Parking decks: open sides, asphalt on top
  ...of(DECKS.parkSmall, [[-4686, -3143], [-4699, -2994], [-4418, -3340], [-4545, -2807]]),
]);

/** Height of the ground floor in the game, m: two on the rock above the road, found by pipeline/house_floors.py (its area hisingen-west). */
export const FLOORS = [[-4057, -3273, 49.3], [-4039, -3212, 55.4]];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  settleSteps(buildings);
  for (const b of buildings) {
    const look = LOOKS[b.look];
    if (!look) continue;
    const floor = houseAt(FLOORS, b.r[0]);
    if (floor) b.floor = floor[2];
    b.rs = look.roof; // read off the photo; the map has flat roofs on hipped houses
    if (look.deck) b.rc = undefined; // as in parking-west.js
  }
  return found;
}
