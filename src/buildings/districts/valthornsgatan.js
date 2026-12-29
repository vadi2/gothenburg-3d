// Valthornsgatan, Frölunda kulturhus and the north of Mandolingatan, x -3525 to -3000, z 5595 to 6015 (T57): the five slabs of twelve floors, the culture house of 1976 (John Snis), two nursery schools, and what Poseidon built from
// 2019 on (Liljewall): two blocks of brick that step up from four floors to eight, the wedge of ten by the tram, the slate tower. Outlines and heights: the city's survey (pipeline/far/valthornsgatan.json); the slate tower, younger than it, was traced off the aerial
// photo of 2025. Brick, slate and balconies of the new houses: pictures by architect and builder; the murals of 2017 on the gables are only their ground colour; which brick is where, and the other walls, are partly a guess; the culture house: a photo, see frolunda-art.js. docs/reference/frolunda.md
import { MODERN, WOOD } from '../styles.js';
import { all, FELT, flat, floors, markStores, nameLooks, settleHouses, store } from './settle.js';

const SEDUM = '#6b6340', WHITE = '#e4e3dd', CONCRETE = '#a9a28f', SCREEN = '#b5b1a5';
const box = (x, z, w, d) => [x - w / 2, -(z + d / 2), x + w / 2, -(z + d / 2), x + w / 2, -(z - d / 2), x - w / 2, -(z - d / 2)];
/** Twelve floors, 70 m long from north to south: glazed balconies in stacks up both sides, three huts on the roof, and a painted gable in the north. */
const slab = ([x, z], paint) => {
  const stack = (to, side, ...along) => ({ to: [to, 0], at: along.map((d) => [x + side, -(z + d)]), w: 8.7, deep: 2.5, rail: WHITE, field: '#cfd2cf', screen: SCREEN, top: '#c9cbc8' });
  return [x, z, flat(CONCRETE, '#66757d', { cap: '#8d8f88', balcony: { cols: [WHITE], from: 99, to: [-1, 0] },
    dress: { stacks: [stack(-1, -6.6, -17.6, 4.9, 27.4), stack(1, 6.6, -32.1, -9.3, 12.9), { to: [0, 1], w: 0, panels: [{ from: 0, upto: 1, col: paint }, { from: 0.72, upto: 0.9, col: paint, win: 1.3 }] }, { to: [0, -1], u: 0.7, w: 5.5, deep: 2, rail: WHITE, field: '#cfd2cf', screen: SCREEN }] },
    tower: [-24, 0, 22].map((d) => ({ ring: box(x, z + d, 7.5, 7.5), h: 38.4, wall: '#8f938f', gable: '#8f938f', blind: 1, noPlant: 1, deck: '#66757d', cap: '#7b8488' })) })];
};
/** Homes of the 2020s in brick under sedum, with balconies of grey metal on the sides `to`. */
const brick = (wall, to, more) => flat(wall, SEDUM, { brick: 1, fresh: 1, cap: '#a5a8a6', balcony: { cols: ['#a3a7a6'], every: 3, from: 1, to, both: 1, min: 9 }, ...more });
const CREAM = '#c9bda2', BROWN = '#7a5c50', DEEP = '#57474a', PLUM = '#8a5348', SOUTH_WEST = [-0.8, -0.6], ENDS = [-0.7, -0.72];
const wedge = (wall, felt) => flat(wall, felt, { fresh: 1, brick: wall === WHITE ? 0 : 1, balcony: { cols: ['#c5c8c6'], every: 2, from: 1, to: [-0.55, 0.83], both: 1, min: 6 } });
const culture = (felt, more) => flat('#a8a59b', felt, { style: MODERN, cap: '#8e3a30', board: 0.7, ...more });
const HARD = '#5d4840'; // the culture house's dark brick
const hall = (felt, more) => culture(felt, { walls: [HARD], brick: 1, art: [{ kind: 'culturebrick', brick: HARD, min: 0.9 }], ...more });
/** The library has glass to the stairs, the lawns and the woods, brick to the halls in the north and round its corners. */
const LIBRARY = [
  { kind: 'cultureglass', near: [-3357.5, -5971.2], canopy: 1, open: [37.3, 41.4] }, { kind: 'cultureglass', near: [-3346.9, -5951], canopy: 1, open: [0, 11.8], door: 9.8 },
  { kind: 'cultureglass', min: 12, to: [-1, 0] }, { kind: 'cultureglass', min: 25, to: [0, -1] }, { kind: 'cultureglass', min: 12, max: 30, to: [1, 0] },
  { kind: 'culturebrick', brick: HARD, min: 0.9, max: 11.9 }, { kind: 'culturebrick', brick: HARD, min: 12, to: [0, 1] },
];

const { LOOKS, named } = nameLooks('valthorn', [
  ...floors(12, [slab([-3079.05, 5639.35], '#9b8f7c'), slab([-3122.95, 5707.95], '#9c5a4c'), slab([-3166.85, 5776.5], '#a59a86'), slab([-3210.7, 5845.1], '#6d7fa3'), slab([-3254.7, 5913.65], '#8d8c78')]),
  ...floors(1, all(flat(CONCRETE, '#71808a'), [[-3101.1, 5672.35], [-3144.85, 5741], [-3188.85, 5808.45], [-3232.75, 5878.15]])), ...all(flat('#c2c0b6', '#dfe1da', { shut: 1 }), [[-3091.15, 5693.35], [-3182.65, 5831.35]]), [-3102.05, 5714.15, flat('#b9b3a4')],
  // The slate tower with its ridge from west to east, and the two huts before it
  ...floors(10, [[-3039.2, 5605.2, flat('#5b6066', undefined, { fresh: 1, roof: 'gabled', pitch: 0.42, sheet: '#6a7075', solar: { to: [0, -1] }, balcony: { cols: ['#a9adac'], every: 2, from: 1, to: [0, -1], min: 12 } })]]), ...all(store('#565b60', SEDUM), [[-3045.5, 5623], [-3034.3, 5632]]),
  // The two blocks: low and cream in the south-west, dark where they are highest
  ...floors(5, [[-3067.5, 5733.6, brick(CREAM, SOUTH_WEST)]]), ...floors(4, [[-3034.6, 5711.3, brick('#7f5a4c', SOUTH_WEST)]]), ...floors(6, [[-3061.75, 5771.15, brick('#5f4f4a', SOUTH_WEST, { felt: '#989890' })]]), ...floors(8, [[-3031.4, 5746.95, brick('#8b6556', [0.83, -0.55])]]),
  ...floors(4, [[-3142.15, 5852.05, brick(CREAM, SOUTH_WEST)]]), ...floors(6, [[-3102.65, 5813.65, brick(BROWN, SOUTH_WEST)]]), ...floors(7, [[-3102.5, 5854.7, brick(DEEP, [0.77, -0.63])]]), ...floors(6, [[-3123.7, 5879.15, brick(PLUM, [-0.77, 0.63])]]),
  // Homes round a yard by the tram, and the wedge
  ...floors(6, [[-3165.1, 5892.7, flat('#cfccc2', '#a9adaa', { fresh: 1 })], [-3177.5, 5938.05, brick(BROWN, ENDS)]]), ...floors(3, [[-3187.4, 5912.45, brick(CREAM, [-0.83, 0.55])]]), ...floors(7, [[-3166.4, 5926.5, brick(BROWN, ENDS)]]), ...floors(8, [[-3155.25, 5915, brick(DEEP, ENDS, { balcony: { cols: ['#a3a7a6'], every: 1, from: 1, to: ENDS, both: 1, min: 9 } })]]),
  ...floors(1, all(flat('#8d8f8c', SEDUM), [[-3175, 5895.65], [-3158.7, 5905.4]])),
  ...floors(10, [[-3222.75, 5966.9, wedge(WHITE, '#708088')]]), ...floors(9, [[-3214.15, 5959.85, wedge('#d3c9b4', SEDUM)]]), ...floors(7, [[-3207.75, 5955.95, wedge('#d3c9b4', SEDUM)]]), ...floors(5, [[-3199.9, 5951.15, wedge('#d3c9b4', SEDUM)]]), ...floors(3, [[-3204.05, 5960.5, flat('#c9c5ba', '#c8c0b8')]]),
  // The culture house: sports hall and baths in the north, the library in the south; red sheet along every eave
  ...floors(2, [[-3391.75, 5783.4, hall('#6b7880', { solar: { at: [[-3446, 5786, -3410, 5786, 7], [-3446, 5797.5, -3410, 5797.5, 10], [-3405, 5798.5, -3345, 5798.5, 6], [-3388, 5786, -3342, 5786, 6]] } })], [-3368.95, 5835.35, hall('#687880')], [-3370, 5872.7, hall('#687880')],
    [-3373.5, 5937.3, culture('#7b7555', { art: LIBRARY, solar: { at: [[-3409.5, 5950, -3409.5, 5974, 5.5], [-3397.5, 5951, -3397.5, 5974, 9]] }, tower: [{ ring: [-3391, -5904, -3371.5, -5904.8, -3370, -5945, -3389.5, -5944.2], h: 10, wall: '#8e9490', gable: '#8e9490', blind: 1, noPlant: 1, deck: SEDUM, cap: '#8e3a30' }] })]]),
  ...floors(1, [...all(culture(FELT), [[-3438.85, 5754.45], [-3395.85, 5756.05], [-3356.4, 5757.6], [-3343.05, 5867.35], [-3345.65, 5894.95], [-3338.25, 5913.75], [-3397.85, 5992.15]]),
    // Nursery schools: blue boards of 1969 (Sture Johansson) under a white roof, and the bent one with solar cells
    [-3498.05, 5872.45, flat('#5f7f9c', '#dfe3e2', { style: WOOD, sober: 2 })], [-3467.15, 5938.95, flat('#a5654a', '#66757d', { fresh: 1, solar: { at: [[-3463, 5912, -3477, 5926, 7], [-3476.5, 5934, -3466.5, 5968, 7.5]] } })]]),
  ...floors(2, [[-3301.15, 5995.75, flat('#d9d4c6', '#6b7a84', { fresh: 1 })]]),
  [-3279.85, 5860.55, { style: WOOD, walls: ['#e2ded2'], stack: 1, roof: 'gabled', wings: 1, pitch: 0.7, tiles: 1, felt: '#a8644a' }],
  ...floors(1, all(flat('#9d6a4e', FELT, { shut: 1 }), [[-3251.8, 5690.95], [-3207.95, 5700.65], [-3230.8, 5844.25], [-3274.85, 5919.5]])),
  ...all(store('#8a7a68'), [[-3264.35, 5693.75], [-3101.85, 5786.7], [-3082.65, 5798.35], [-3207.25, 5941.1], [-3184.75, 5948.9], [-3456.5, 5955.15], [-3437.5, 5930.25], [-3429.1, 5930], [-3006.35, 5908.65], [-3004.25, 5900.55], [-3418.75, 5957.25]]), ...all(store('#8a7a68', '#b9c5c5'), [[-3480.65, 5884.45], [-3325.25, 5930.55]]),
]);
export { LOOKS };

/** Looks for the houses round Valthornsgatan. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  markStores(buildings, LOOKS);
  return found;
}
