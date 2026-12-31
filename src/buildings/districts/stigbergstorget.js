// Bangatan's tall houses, the square Stigbergstorget and the school at Älvsborgsplan (T39).
// Sources: the city's two heritage reports for the tram tunnel (2025) with street and air photos, the plan for kvarteret Signalen (2018, photos
// pp. 1 to 16), the city museum's conservation programme for the school (area 24:A, photo from the pool), the air photo of 2025 for the roofs.
// Guesses: how many metres each coloured strip is wide, the stairs, which bays of Bangatan's long brown house are the dark ones.
// The old cinema and the two kiosks on the square are models: features/landmarks/kaparen.js.
import { CASEMENTS, LAMELLA } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const SOUTH = [0.47, -0.88], WEST = [-0.98, -0.2], YARD = [0.88, 0.47];
const WHITE = '#e4e1d7', RUST = '#7b5c52', SHEET = '#4a312c', FELT = '#5d6063';
// Strips the width of a window from the ground to the roof, in rust red, between white panels: [from, to] as parts of the wall.
const strips = (n, wide) => Array.from({ length: n }, (_, i) => [(i + 0.5) / n - wide / 2, (i + 0.5) / n + wide / 2]);

/** Bangatan's long brown house, brown brick and darker bays by turns; its roof is told in masthugget-roofs.js. */
export const BANGATAN_BROWN = { style: LAMELLA, plain: 1, walls: ['#76503f'], brick: 1, roof: 'flat', felt: FELT, cap: '#6b6e6e', foot: [3, '#8f897e'], streetFoot: 1, fields: { col: '#47403b', at: strips(6, 0.06) } };

/** Stigbergsliden's long house: balconies glazed in from one to the next, in green frames, under a white roof, on the wall of `l` metres. The city's survey has every stack; which floor is the lowest is a guess. */
const greenGlass = (to, l, from, at) => ({ kind: 'glassbays', to, min: l - 1, max: l + 1, at, w: 3.8, from, out: 1.1, frame: '#5f8c74', hues: ['#6f9a83'], ends: 1, lid: '#e2e3df' });

export const LOOKS = {
  // Kvarteret Vita Björn, about 1970: five slabs of nine floors end-on to Bangatan and a long one of five along Djurgårdsgatan,
  // white panels, on each roof one more floor set back in dark brown sheet.
  vitaBjorn: { style: LAMELLA, walls: [WHITE], hall: 9, roof: 'flat', felt: FELT, cap: '#dedcd4', fields: { col: RUST, at: strips(4, 0.07) }, set: [2.5, 2.3, SHEET], balcony: { cols: ['#d9d6cc'], to: SOUTH, min: 7, every: 2 } },
  vitaBjornLong: { style: LAMELLA, walls: [WHITE], hall: 5, roof: 'flat', felt: FELT, cap: '#dedcd4', set: [2.3, 2.2, SHEET], balcony: { cols: ['#d9d6cc'], to: YARD, min: 7, every: 3 } },
  vitaBjornPoint: { style: LAMELLA, walls: ['#e8e6de'], hall: 9, roof: 'flat', felt: FELT, cap: '#dedcd4', balcony: { cols: ['#d3d6d3'], min: 20, every: 2 } },
  // Kvarteret Signalen, 1966 to 1968: red-brown brick on the long sides, white panels with balconies towards the street, a top floor set back, shops below.
  signalen: { style: LAMELLA, walls: ['#775142'], brick: 1, hall: 6, roof: 'flat', felt: FELT, cap: '#c9cbc8', foot: [2.9, '#b9b2a4'], streetFoot: 1, clad: { col: '#e2e0d8', faces: [{ to: WEST }] }, set: [2.5, 2.4, '#775142'], balcony: { cols: ['#dcdad2'], to: WEST, min: 4, every: 2 } },
  // The square. North side, both of the 1940s: yellow brick with the cinema Fyren of 1943 in it (./stigbergstorget-art.js), and orange-brown brick down the slope.
  stigbergNorth: { style: LAMELLA, plain: 1, walls: ['#cba878'], brick: 1, hall: 6, tight: 1, seed: CASEMENTS, sober: 1, roof: 'gabled', art: [{ kind: 'fyren', to: [0.313, -0.95], min: 50 }] },
  // On the photo of 2025 (page 30) the second one has white casements, four rounded balconies one above the other beside its western corner, and red sheet with box dormers of three sizes
  // on the roof; where those stand is from the air photo. On the slope to the yard only the two widest are drawn, not the terraces between them. Its pitch is a guess, from how far the dormers reach in.
  stigbergsliden: {
    style: LAMELLA, plain: 1, walls: ['#ab8d70'], brick: 1, hall: 6, seed: 5, roof: 'hipped', pitch: 0.6, sheet: '#a5605a', lights: 0, // 5: a seed with white casements
    balcony: { cols: ['#a5a69e'], every: 1, from: 0, at: [0.87], min: 10, max: 16, to: [-0.95, 0.31], both: 1, round: 1 },
    boxes: [
      ...[[2, [0.216, 0.404]], [1, [0.505, 0.714]], [3, [0.626, 0.868]]].map(([wide, at]) => ({ at, wide, col: '#a5605a', sill: 0.7, to: [0.31, -0.95] })),
      { at: [0.48, 0.67], wide: 5, col: '#a5605a', lid: '#d3c6b2', sill: 0.7, to: [-0.31, 0.95] },
    ],
  },
  // East side, 1960s, and down the slope: pale grey-white tiles, stacks of green balconies with glass over their fronts (in life closed up to the next one).
  stigbergEastSide: { style: LAMELLA, walls: ['#d6d7d0'], hall: 6, foot: [3.2, '#a3a096'], streetFoot: 1, cap: '#9c5443', soffit: '#93473a', stack: 0, glazed: 1, balcony: { cols: ['#6f9a83'], every: 4, min: 9, max: 60 }, art: [greenGlass([-0.32, 0.947], 106.9, 1, [16.3, 34.8, 53.3, 72, 90.7]), greenGlass([0.32, -0.947], 101.1, 2, [6.5, 25.1, 43.6, 62.4, 81, 99.1])] },
  // Stigbergsliden below Sjömanshuset: yellow brick over a dark shop floor under orange tiles, with brown box dormers.
  slidenYellow: { style: LAMELLA, plain: 1, walls: ['#bf9a5c'], brick: 1, hall: 5, foot: [3.3, '#4b4037'], streetFoot: 1, roof: 'gabled', dormers: { col: '#5c4236', every: 7 } },
  // Across from it, beside the office house: brown-yellow brick, the roof since then in green copper, and a low house of shops between the two.
  slidenBrown: { style: LAMELLA, plain: 1, walls: ['#b1935c'], brick: 1, hall: 6, roof: 'flat', skirt: [1.8, 1.6, '#a6cbb6'], sheet: '#8fb3a0', stack: 0 },
  slidenLow: { style: LAMELLA, plain: 1, walls: ['#a98d5e'], brick: 1, hall: 1, roof: 'flat', felt: '#66686a', stack: 0 },
  // Kungsladugårdsskolan, R O Swensson 1930: yellow brick under slate, a low step with a roof of its own on the middle part.
  kungsladugardsskolan: { style: LAMELLA, plain: 1, walls: ['#c8b488'], brick: 1, hall: 4, roof: 'hipped', felt: '#6c7679', hood: [15.5, 4.6, 0.3, '#6c7679'], towers: [[-2721.1, -2468.5, 0.9, 'hood', 8.4, 9, '#86a596']], stack: 0 },
  kungsladugardsWing: { style: LAMELLA, plain: 1, walls: ['#c8b488'], brick: 1, hall: 4, roof: 'hipped', felt: '#6c7679', stack: 0 },
};

// Middle of each house on the map (x east, z south, metres) and its look. With a height where a floor is set back: that comes on top of the eaves, which are what was measured.
// The yellow block on the square's north side stands on a slope of 13 m: its measured height counts from the middle of that, the game's from 3 m lower.
const HOUSES = [
  [-1901.5, 1194.3, 'vitaBjorn', 263, 1], [-1892, 1242.5, 'vitaBjorn', 266, 1], [-1883.8, 1290.5, 'vitaBjorn', 278, 1], [-1874.2, 1337.8, 'vitaBjorn', 280, 1], [-1864.5, 1386.5, 'vitaBjorn', 280, 1],
  [-1944.3, 1286.8, 'vitaBjornLong', 167, 1], [-1944.3, 1226.4, 'vitaBjornPoint'],
  [-1821.3, 1302, 'signalen', 187, 1], [-1812.8, 1346.5, 'signalen', 183, 1], [-1795.3, 1385, 'signalen', 179, 1],
  [-2721.1, 2468.5, 'kungsladugardsskolan'], [-2675.2, 2454.4, 'kungsladugardsWing'], [-2729.7, 2516.4, 'kungsladugardsWing'],
  [-1965.9, 869.5, 'stigbergNorth', 195, 1], [-1874.2, 856.2, 'stigbergsliden'], [-1849.8, 921.8, 'stigbergEastSide'],
  [-1705, 899.8, 'slidenYellow'], [-1699, 851.6, 'slidenBrown'], [-1707.3, 863.6, 'slidenLow', 44, 1],
];

// The school's small hoods of green copper and its pale vents, in the middle of each house as in the list above; the air photo's lean of 3 m is taken off.
const hoods = (...at) => ({ kind: 'stack', w: 1.3, d: 1.3, up: 0.7, col: '#86a596', at });
const paleSlope = (col, ...at) => ({ kind: 'slope', col, at }); // pale sheet, where the rest is slate
const vents = (...at) => ({ kind: 'stack', w: 0.7, d: 0.7, up: 0.8, col: '#b9beba', at });
// The southern slope of Stigbergsliden's long house: `s` metres from its eastern end, `up` from the wall to the yard. Two rows of solar cells between pale hatches.
const onSlope = (s, up) => [-1794.9 - 0.9476 * s - 0.3195 * up, 885.2 + 0.3195 * s - 0.9476 * up].map((v) => Math.round(v * 10) / 10);
const sunCells = (up, d, ...runs) => runs.map(([from, to]) => ({ kind: 'solar', w: to - from, d, at: onSlope((from + to) / 2, up) }));
const hatches = (size, up, high, ...at) => ({ kind: 'stack', w: size, d: size, up: high, col: '#e4e4e0', at: at.flatMap((s) => onSlope(s, up)) });
const TOPS = [
  [-1849.8, 921.8, [
    ...sunCells(2.9, 2.8, [4.6, 11.6], [15.1, 29.3], [29.7, 43.4], [45.1, 63.9], [65.6, 78.7], [79.2, 90.8], [91.6, 99.5]),
    ...sunCells(5.7, 1.6, [6.7, 8.4], [10.3, 14.9], [17.7, 22.2], [25, 27.2], [29.3, 33.9], [48, 62.5], [66.9, 71.3], [73.9, 78.6], [85.9, 90], [95.3, 98.6]),
    hatches(1.8, 5.6, 0.7, 16.2, 23.5, 72.6, 79.9, 91.8), hatches(1.2, 5.8, 0.4, 9.3, 28.2, 46.9, 65.7, 84.7), hatches(0.8, 3.4, 0.7, 13.4, 44.3, 64.8),
  ]],
  [-2721.1, 2468.5, [paleSlope('#868a86', -2720.5, 2469.8), hoods(-2700.9, 2447.5, -2699.4, 2451.7, -2736.4, 2491.2), vents(-2706.5, 2458, -2728.3, 2480.2)]],
  [-2675.2, 2454.4, [paleSlope('#9ca098', -2690, 2450.5), hoods(-2701, 2441.2, -2687.1, 2449.8, -2676.2, 2452.9, -2666.5, 2455.6, -2655.3, 2459.2),
    vents(-2696.8, 2447.1, -2660.4, 2453.1, -2652.6, 2447.7, -2650.5, 2444.3, -2685.9, 2445, -2678, 2447, -2671.1, 2449.5)]],
  [-2729.7, 2516.4, [paleSlope('#868a86', -2738.5, 2508, -2718.8, 2539.5), hoods(-2742.7, 2492.7, -2730.8, 2505.2, -2725.6, 2515.2, -2720.7, 2525.1), vents(-2735.9, 2504.7, -2729.4, 2515.5, -2727.7, 2520.2, -2720.7, 2534)]],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'kungsladugardsskolan' || b.look === 'kungsladugardsWing' || b.look === 'stigbergEastSide') b.tops = houseAt(TOPS, b.r[0])?.[2];
  return found;
}
