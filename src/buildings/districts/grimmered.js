// Grimmered: villas of the 1920s to the 2020s, white and cream under orange tiles, a school of 1924 and a few rows.
// The colour of each wall that shows was read by eye off the city's aerial photos of 2017 to 2025, which show the houses at a slant;
// the rest is a guess (docs/reference/grimmered.md).
import { Grid } from '../../core/spatial.js';
import { inside } from '../shapes.js';
import { DISTRICTS } from '../../ui/map/districts.js';
import { ROOFS } from './grimmered-roofs.js';
import { EDGE } from './grimmered-edge.js';
import { WEST } from './grimmered-west.js';
import { SOUTH, SOUTH_PANELS } from './grimmered-south.js';
import { ESTATES, ESTATE_PANELS } from './grimmered-estates.js';
import { NORTH_WEST, NORTH_WEST_PANELS } from './grimmered-north-west.js';
import { VILLAS, VILLA_PANELS } from './grimmered-villas.js';
import { BLACK_ROWS, BLACK_ROW_PANELS } from './grimmered-black-rows.js';
import { CORNER, CORNER_PANELS } from './grimmered-corner.js';
import { PAIRS, REDRAWN, REDRAWN_PANELS } from './grimmered-redrawn.js';
import { LOOKS as TERRACE_LOOKS, NAMED as TERRACES } from './grimmered-terraces.js';
import { LOOKS as BRICK_LOOKS, NAMED as BRICK_ROWS, look as brickRow } from './grimmered-brick-rows.js';
import { PANELS } from './grimmered-panels.js';
import { WESTERN_WALLS } from './western-walls.js';
import { CLOSED } from './rows.js';
import { houseAt, settleHouses } from './settle.js';
import { LAMELLA, STONE, WOOD, PLAIN } from '../styles.js';

const row = (wall, boxes, more) => ({ style: LAMELLA, walls: [wall], plain: 1, roof: 'gabled', pitch: 0.75, boxes: { every: 9, sill: 0.7, ...boxes }, ...more });

// A row under black felt, a home every 6.6 m, wide dormers on both sides, its ridge about 7.5 m up by its shadow; `door`: the way its doors look, [east, north]. The white ends are seen; what the long sides have is a guess.
const blackRow = (door) => ({ style: LAMELLA, walls: ['#e6e4dc'], plain: 1, blind: 1, gable: '#e6e4dc', roof: 'gabled', pitch: 0.75, steep: 1, highest: 5, felt: '#33373a', pasted: 1, tin: '#454c50', stack: 0, lights: 0, terrace: { unit: 6.6, white: '#e6e5df', fronts: [
  { to: door, parts: [{ door: '#5f4238', u: 0.6, w: 0.95 }, { win: 1, u: 2.1, w: 0.7, y: [1.1, 2] }, { win: 2, u: 3.7, w: 2, y: [0.9, 2] }] },
  { to: door.map((c) => -c), parts: [{ door: '#e6e5df', glass: 1, u: 0.6, w: 0.95 }, { win: 3, u: 2.1, w: 3.2, y: [0.6, 2] }] },
] } });

const plantRoom = (ring) => ({ ring, h: 10.8, wall: '#6f777c', cap: '#6a7176', style: CLOSED });

export const LOOKS = {
  ...TERRACE_LOOKS, ...BRICK_LOOKS,
  // Dalaskolan: limewashed brick under slate, 1924; its annexe of 1930; the red-roofed hall between them and the one under stonecrop.
  dalaSchool: { style: STONE, walls: ['#e6d9b0'], foot: [1.4, '#9b978d'], sheet: '#5d666c', roof: 'gambrel' },
  dalaAnnexe: { style: STONE, walls: ['#e9e5d8'], foot: [0.9, '#9b978d'], sheet: '#666d72', roof: 'gabled', pitch: 0.75, dormers: 1 },
  dalaHall: { style: LAMELLA, walls: ['#e4e2da'], plain: 1, sheet: '#9a5f5b', roof: 'gabled', pitch: 0.3 },
  dalaGym: { style: LAMELLA, walls: ['#ddd9cd'], plain: 1, roof: 'gabled', pitch: 0.16, planted: 1, deck: ['#6c683f'], cap: '#8a4b3d', stack: 0, lights: 0 },
  dalaGymSide: { style: LAMELLA, walls: ['#ddd9cd'], plain: 1, roof: 'flat', planted: 1, deck: ['#6c683f'], cap: '#8a4b3d' },
  // Workshops between the villas and the motorway: low roofs of sheet. Their walls are a guess.
  worksGrey: { style: LAMELLA, walls: ['#cfc9bb'], plain: 1, sheet: '#66696a', roof: 'gabled', pitch: 0.22, stack: 0, lights: 0 },
  worksPurple: { style: LAMELLA, walls: ['#b9b2a6'], plain: 1, sheet: '#6e6461', roof: 'gabled', pitch: 0.22, stack: 0, lights: 0 },
  worksBrown: { style: LAMELLA, walls: ['#cfc9bb'], plain: 1, sheet: '#765b51', roof: 'gabled', pitch: 0.3, stack: 0, lights: 0 },
  // Four dormers of sheet on each slope.
  grimmeredRowGreen: row('#e6e2d6', { col: '#bccdbd' }),
  grimmeredRowRed: row('#e6e2d6', { col: '#ad5140' }),
  grimmeredBrickRow: brickRow([-3497.4, 3651.4], [-3500.9, 3700.4], [0.085, 0.223, 0.368, 0.507, 0.643, 0.786, 0.926], undefined, { solar: { parts: [[1, 0, 0.31, 0.43, 0.06, 0.78]] } }),
  // Homes in a T round small gardens under low ridges of grey sheet. Their walls are hardly seen from above: a guess.
  grimmeredAtrium: { style: LAMELLA, walls: ['#a8735d'], brick: 1, plain: 1, roof: 'gabled', wings: 1, pitch: 0.14, sheet: '#667078', stack: 0, lights: 0 },
  blackRowEast: blackRow([1, -0.04]), blackRowWest: blackRow([-1, 0.04]),
  // The low stores by the fourth row of brick, their doors away from it. Planks: a guess.
  grimmeredStore: { style: PLAIN, plain: 1, walls: ['#7d6a58'], roof: 'flat', gates: [1, 0] },
  // Preschools of one floor. The walls are a guess.
  grimmeredPreschool: { style: WOOD, walls: ['#8f4a3b', '#c7a560'], roof: 'gabled', pitch: 0.4 },
  grimmeredPreschoolNew: { style: WOOD, walls: ['#8b7a66'], brick: 1, sheet: '#4e5357', roof: 'gabled', wings: 1, pitch: 0.3, tiles: 1 },
  // Villas of brick.
  grimmeredTanBrick: { style: LAMELLA, walls: ['#a98866', '#b3946f'], brick: 1, plain: 1, roof: 'gabled' },
  grimmeredRedBrick: { style: LAMELLA, walls: ['#935443', '#a0604c'], brick: 1, plain: 1, roof: 'gabled' },
  // Round a paved court: flats of three floors with three plant rooms on the roof, and a hall with panels on its south side.
  edgeCourt: { style: LAMELLA, walls: ['#e3e2dc'], plain: 1, hall: 3, roof: 'flat', deck: ['#6a7176'], cap: '#7b8388', board: 0.35, noPlant: 1, tower: [
    plantRoom([-4020.3, -4141.5, -4013.2, -4142.8, -4012.1, -4136.9, -4019.2, -4135.6]),
    plantRoom([-4023.9, -4155.1, -4016.3, -4156.6, -4015.1, -4150.3, -4022.7, -4148.8]),
    plantRoom([-3985.9, -4147.1, -3979.0, -4148.4, -3977.9, -4143.1, -3984.8, -4141.8]),
  ] },
  edgeHall: { style: LAMELLA, walls: ['#dcdcd6'], plain: 1, hall: 2, sheet: '#737a7e', roof: 'gabled', pitch: 0.15, stack: 0, lights: 0, solar: { to: [0, -1] } },
  // A shop of one floor under a low roof of felt. Its walls are a guess, and its height is judged by its shadow: the city's survey gives 2.1 m.
  edgeShop: { style: LAMELLA, walls: ['#ded9cc'], plain: 1, hall: 1, roof: 'gabled', pitch: 0.15, stack: 0, lights: 0, sheet: '#6d7376', shop: { to: [[0, -1]], h: 2.4, canopy: '#d9d5c9', portal: null } },
  // On the western edge: its south slope covered in solar panels; and a small house under a barrel of red sheet with a yellow end.
  grimmeredSolar: { style: LAMELLA, walls: ['#e6e4dc'], plain: 1, roof: 'gabled', pitch: 0.5, ridge: [0.92, -0.39], felt: '#4f5355', solar: { to: [-0.39, -0.92] } },
  // The villa with a green curved roof between two flat wings.
  grimmeredGreen: { style: LAMELLA, walls: ['#e3cf8f'], plain: 1, roof: 'round', pitch: 0.45, ridge: [0.05, 1], sheet: '#52604f' },
  grimmeredBarrel: { style: LAMELLA, walls: ['#e3cf8f'], plain: 1, roof: 'round', pitch: 0.45, ridge: [0.1, 1], sheet: '#7f4f47' },
};

const NAMED = [
  [-3987.8, 3453.3, 'grimmeredSolar'], [-3984.8, 3203.8, 'grimmeredBarrel'],
  [-3797, 3318, 'grimmeredGreen'], [-3893, 3167, 'dalaSchool'], [-3886, 3242, 'dalaAnnexe'], [-3886, 3212, 'dalaHall'], [-3851, 3265, 'dalaGym'], [-3864, 3259, 'dalaGymSide'],
  [-4066, 3203, 'worksGrey'], [-4052, 3189, 'worksGrey'], [-4098, 3240, 'worksPurple'], [-4016, 3159, 'worksBrown'],
  [-3398, 3185, 'grimmeredRowGreen'], [-3388, 3206, 'grimmeredRowGreen'],
  [-3378, 3228, 'grimmeredRowRed'], [-3391, 3250, 'grimmeredRowRed'], [-3369, 3262, 'grimmeredRowRed'],
  [-3492, 3676, 'grimmeredBrickRow'],
  ...BRICK_ROWS, ...TERRACES,
  [-4001, 4149, 'edgeCourt'], [-3996, 4170, 'edgeHall'], [-4159, 4151, 'edgeShop', 32, 1],
  ...[[-3844, 3843], [-3845, 3857], [-3846, 3872], [-3810, 3845], [-3811, 3860], [-3812, 3875], [-3776, 3848], [-3777.1, 3864], [-3778, 3878]].map(([x, z]) => [x, z, 'grimmeredAtrium']),
  ...[[-3482, 3659], [-3483, 3665], [-3483, 3672], [-3484, 3676], [-3484, 3679], [-3484, 3686], [-3485, 3693], [-3485, 3700]].map(([x, z]) => [x, z, 'grimmeredStore']),
  [-3413, 3396, 'grimmeredPreschool'], [-3380, 3402, 'grimmeredPreschool'], [-3400, 3378, 'grimmeredPreschool'],
  [-3571, 3854, 'grimmeredPreschool'], [-3600, 3824, 'grimmeredPreschool'], [-3575, 3813, 'grimmeredPreschool'],
  [-3640, 3798, 'grimmeredPreschool'], [-3659, 3814, 'grimmeredPreschool'], [-3635, 3814, 'grimmeredPreschool'], [-3588, 3769, 'grimmeredPreschoolNew'],
];

export const WHITE = ['#eae7de', '#e6e4dc', '#ebe6d8', '#e3e2dd'];
// extrude.js mutes them, and turns a yellow greener than these into cream.
export const PAINT = {
  cream: ['#e6d9b8', '#e3d4b4'], yellow: ['#dfc182', '#e3c98f'], apricot: ['#d9a98a'], red: ['#8c4236', '#944a3c'], brown: ['#6f5442'], grey: ['#a9afb0', '#9ca3a5'],
  blue: ['#8fa3b5'], green: ['#4f6350'],
};
const OWN_LOOK = { tanBrick: 'grimmeredTanBrick', redBrick: 'grimmeredRedBrick', rowEast: 'blackRowEast', rowWest: 'blackRowWest' };

// Middle of each house that was not seen to be white, x east and z south in metres. `unseen`: the photos do not show its walls.
const HOUSES = {
// table>
  cream: [
    -3965, 3479, -3954, 3158, -3948, 3108, -3937, 3518, -3936, 3493, -3906, 3562, -3881, 3072, -3880, 3285, -3867, 3650, -3854, 3474, -3850, 3095, -3848, 3222, -3847, 3717, -3843, 3187,
    -3840, 3292, -3826, 3111, -3799, 3454, -3793, 3137, -3784, 3442, -3760, 3674, -3756, 3519, -3748, 3328, -3720, 3297, -3707, 3871, -3702, 3292, -3678, 3899, -3670, 3948, -3666, 3210,
    -3663, 3615, -3653, 3525, -3609, 3376, -3608, 3453, -3603, 3534, -3590, 3365, -3587, 3128, -3570, 3625, -3568, 3650, -3547, 3066, -3543, 3311, -3540, 3621, -3512, 3103, -3496, 3155,
    -3492, 3539, -3465, 3119, -3446, 3187, -3435, 3253, -3412, 3438, -3291, 3320, -3288, 3352, -3209, 3388,
  ],
  yellow: [
    -3967, 3201, -3925, 3222, -3918, 4129, -3891, 3523, -3875, 3096, -3861, 3570, -3834, 3572, -3814, 3543, -3746, 3595, -3738, 3497, -3724, 3589, -3697, 4085, -3655, 3668,
    -3649, 4003, -3597, 3176, -3593, 3650, -3584, 3707, -3582, 3339, -3546, 3582, -3538, 3692, -3533, 3329, -3502, 3235, -3345, 3407, -3273, 3297, -3263, 3453,
  ],
  tanBrick: [
    -3849, 3688, -3826, 3506, -3788, 3981, -3741, 3096, -3724, 3271, -3721, 3095, -3601, 3326, -3472, 3297, -3434, 3275, -3422, 3149, -3240, 3365,
  ],
  apricot: [
    -3929, 3336, -3742, 3394, -3597, 4134, -3571, 3365, -3559, 3257, -3344, 3352, -3317, 3401,
  ],
  red: [
    -3871, 3690, -3864, 3896, -3844, 3310, -3844, 3328, -3816, 3723, -3808, 3667, -3777, 3910, -3737, 3705, -3737, 3717, -3736, 3729, -3736, 3741, -3735, 3753, -3734, 3765, -3734, 3777,
    -3733, 3789, -3733, 3801, -3732, 3813, -3731, 3825, -3731, 3837, -3706, 3450, -3564, 4041, -3562, 4020, -3554, 3285, -3550, 3949, -3536, 3980, -3481, 3231, -3476, 3972, -3424, 3187,
    -3205, 3369,
  ],
  redBrick: [
    -3958, 3794, -3848, 3803, -3825, 3804, -3819, 3780, -3800, 3806, -3785, 3745, -3775, 3788, -3772, 3810, -3766, 3649, -3568, 3241, -3524, 3402, -3282, 3236,
  ],
  brown: [
    -3893, 3456,
  ],
  grey: [
    -3766, 3397, -3682, 3121, -3642, 3138, -3569, 3979, -3564, 3999, -3555, 3299, -3532, 3178, -3516, 3974, -3500, 3171, -3497, 3974, -3312, 3236,
  ],
  unseen: [
    -3966, 3524, -3966, 3558, -3965, 3605, -3965, 3821, -3960, 3287, -3949, 3650, -3940, 3627, -3938, 4130, -3928, 4097, -3896, 3372, -3894, 3542, -3894, 3868, -3887, 4138, -3873, 3669,
    -3865, 3525, -3824, 3954, -3820, 3349, -3819, 3379, -3817, 3620, -3817, 3928, -3801, 3692, -3791, 3952, -3788, 3548, -3764, 3546, -3762, 3933, -3750, 3451, -3744, 3621, -3743, 3270,
    -3738, 3547, -3737, 4131, -3735, 3212, -3725, 3931, -3725, 3988, -3722, 3391, -3722, 3421, -3717, 3646, -3711, 3963, -3708, 3895, -3706, 3602, -3704, 3483, -3704, 3559, -3703, 3917,
    -3700, 3583, -3700, 3941, -3696, 3175, -3693, 3608, -3681, 3316, -3681, 3875, -3679, 3082, -3672, 3923, -3670, 3586, -3665, 3056, -3665, 3631, -3657, 4053, -3656, 3880, -3644, 4094,
    -3632, 4033, -3628, 3312, -3625, 3885, -3623, 3153, -3622, 3918, -3611, 3294, -3607, 3082, -3605, 3568, -3597, 3919, -3590, 3990, -3582, 3436, -3564, 3598, -3563, 3916, -3542, 3926,
    -3540, 3557, -3537, 3376, -3532, 3157, -3525, 3347, -3524, 3660, -3523, 3939, -3520, 3574, -3513, 3712, -3513, 3305, -3513, 4060, -3512, 3480, -3506, 3195, -3505, 3211, -3501, 3937,
    -3497, 3578, -3483, 3930, -3481, 3279, -3476, 3560, -3394, 3459, -3347, 3441, -3342, 3257, -3286, 3411, -3257, 3242,
  ],
  // <table
};

// Wings that have an outline of their own (pipeline/blocks/grimmered.py, grimmered_pairs.py), and the house whose walls they have: x, z of the middle of both.
const WINGS = [[-3869, 3608, -3880, 3608], [-3957, 3295, -3960, 3287], [-3960, 3302, -3960, 3287], [-4274, 3036, -4270, 3033], ...PAIRS];

export const shapeOf = (roof) => { if (roof === 'flat') return 'flat'; return roof.startsWith('W Hip') ? 'hipped' : 'gabled'; };
export const readAt = (at, x, z) => { for (const dx of [0, -1, 1]) for (const dz of [0, -1, 1]) { const k = at.get(`${Math.round(x) + dx},${Math.round(z) + dz}`); if (k) return k; } };

const RING = DISTRICTS.find(([name]) => name === 'Grimmered')[1];
const beyond = (x, z) => x < -3560 && z > 3029 && (x < -3971 || z > 4140) || x < -4176 && z > 2840; // the villas that pipeline/beyond_edge.py brings in: those that are not in grimmered-edge.js or grimmered-west.js get wings by the outline
const HOMES = new Set(['detached', 'house', 'semidetached_house', 'terrace', 'bungalow', 'apartments', 'residential', 'office', 'school', undefined, null]);
const GARAGES = new Set(['garage', 'garages', 'carport']);
const ROOM = 2.5; // metres free in front of a door, where a wall of the house has them
const ROOMY = /^grimmered(Home|Atrium|BrickRow)/; // looks whose doors want it too
const NEAR = 25; // metres from a garage to the house whose colour it has

/** Sets the looks and the colours of the walls. Heights stay as the map has them. Returns how many houses it found. */
export function settle(buildings, chance) {
  let found = settleHouses(buildings, NAMED, LOOKS);
  const colours = new Map([...Object.entries(HOUSES), ...Object.entries(WESTERN_WALLS)].flatMap(([k, at]) => at.flatMap((x, i) => (i % 2 ? [] : [[`${x},${at[i + 1]}`, k]]))));
  const roofs = new Map(ROOFS.map(([x, z, text]) => [`${x},${z}`, text]));
  const edge = new Map([...EDGE, ...WEST, ...SOUTH, ...ESTATES, ...NORTH_WEST, ...VILLAS, ...BLACK_ROWS, ...CORNER, ...REDRAWN].map(([x, z, roof, wall = 'unseen']) => [`${x},${z}`, { roof, wall }]));
  const panels = new Map([...PANELS, ...SOUTH_PANELS, ...ESTATE_PANELS, ...NORTH_WEST_PANELS, ...VILLA_PANELS, ...BLACK_ROW_PANELS, ...CORNER_PANELS, ...REDRAWN_PANELS].map(([x, z, fields]) => [`${x},${z}`, fields]));
  const homes = new Grid(NEAR), garages = [];
  for (const b of buildings) {
    if (ROOMY.test(b.look) && b.r[0][1] < -36500) b.room = ROOM;
    if (b.look === 'grimmeredStore') b.hut = 1; // an outbuilding, though its height is not guessed by chance
    const r = b.r[0];
    if (b.mh || b.look || !inside(RING, r[0] / 10, -r[1] / 10) && !beyond(r[0] / 10, -r[1] / 10)) continue;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); }
    const x = (x0 + x1) / 20, z = -(y0 + y1) / 20;
    if (GARAGES.has(b.c)) { garages.push({ b, x, z }); continue; }
    if (!HOMES.has(b.c) || (x1 - x0) * (y1 - y0) < 5500) continue; // sheds and cabins keep the colours of sheds
    const seen = readAt(edge, x, z);
    if (seen) b.rs = shapeOf(seen.roof); // the photo goes before what a program made of the roof
    b.gables = seen?.roof ?? readAt(roofs, x, z) ?? (beyond(x, z) && r.length > 8 && b.ro === 'pitched' ? 'W' : undefined);
    b.attic = 1;
    if (z > 3650 || beyond(x, z) && x < -4000) b.room = ROOM;
    b.solar = readAt(panels, x, z);
    let k = seen?.wall ?? readAt(colours, x, z) ?? (beyond(x, z) ? 'unseen' : 'white');
    const j = chance(b);
    if (k === 'unseen' && b.words !== undefined) k = j < 0.82 ? 'white' : j < 0.93 ? 'cream' : j < 0.95 ? 'yellow' : j < 0.98 ? 'red' : 'grey'; // farther west, by the walls in western-walls.js
    if (k === 'unseen') k = j < 0.72 ? 'white' : j < 0.83 ? 'cream' : j < 0.88 ? 'yellow' : j < 0.94 ? 'red' : 'grey'; // about as many of each as among the others; no brick, and grey for the rarer ones
    if (OWN_LOOK[k]) { b.look = OWN_LOOK[k]; if (b.ro === 'flat' && !seen) b.rs = 'flat'; } // read off the photo, goes before the look's gables
    const paint = OWN_LOOK[k] ? LOOKS[b.look].walls : PAINT[k] ?? WHITE, wall = paint[Math.floor(((j * 977) % 1) * paint.length)];
    if (!b.look) b.fc = wall;
    homes.insert({ x, z, wall }, x - NEAR, z - NEAR, x + NEAR, z + NEAR);
    found++;
  }
  for (const [x, z, ...house] of WINGS) {
    const [wing, main] = [[x, z], house].map(([px, pz]) => buildings.find((b) => houseAt([[px, pz]], b.r[0])));
    if (wing && main) wing.fc = main.fc;
  }
  for (const { b, x, z } of garages) {
    let best = NEAR, wall = WHITE[0];
    for (const h of homes.at(x, z)) { const d = Math.hypot(h.x - x, h.z - z); if (d < best) { best = d; wall = h.wall; } }
    b.fc = wall;
  }
  return found;
}
