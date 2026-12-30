// Hotel Heden on Heden's eastern edge: wings of one floor in pink boards round green yards, each under a roof of its own, slate grey to the east and west, pale pink-brown between them, with round rooms and turrets
// under copper. Read off the city's air photo of about 2020 and the aerial photo of 2025: docs/reference/heden.md. The outlines are cut in pipeline/blocks/hotel_heden.py.
import { MODERN, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const PINK = '#e0b3ab', SLATE = '#6c757d', RED = '#8f7470', BROWN = '#7d7275', COPPER = '#a9d3bd', W = [-1, 0], E = [1, 0], N = [0, 1], S = [0, -1];
const wing = (sheet, pitch, more) => ({ style: WOOD, walls: [PINK], seed: 60, roof: 'gabled', sheet, pitch, hall: 1, steep: 1, dormers: 0, stack: 0, sober: 1, shut: 1, ...more });
const small = (to, from, upto, every) => ({ kind: 'strips', to, min: 12, hex: '#3d4349', back: 1, y: 0.7, h: 1.2, at: Array.from({ length: Math.floor((upto - from) / every) + 1 }, (_, i) => [from + i * every - 0.55, from + i * every + 0.55]) });
// Three pink gables side by side on both slopes of the long wing; `at`: the middle one, from the left end of the wall 44.1 m long.
const three = (to, at) => [-4.2, 0, 4.2].map((d) => ({ kind: 'raised', to, min: 40, part: [(at + d - 2.1) / 44.1, (at + d + 2.1) / 44.1], hex: PINK, trim: '#e9e5e0', frame: '#e9e5e0', sheet: RED, w: 4.1, up: 1.5, rise: 1.7, n: 2, deep: 4.6 }));
/** Wide pointed dormers on the long northern wing; `at`: their middles from the left end of the wall 54 m long. */
const pointed = (to, ...at) => at.map((m) => ({ kind: 'raised', to, min: 50, m, hex: PINK, trim: '#e9e5e0', frame: '#e9e5e0', sheet: RED, w: 4.8, up: 1.1, rise: 1.9, n: 2, deep: 4 }));
const round = (x, y, rise, glass) => ({ style: MODERN, walls: ['#d9dedb'], seed: 220, roof: 'flat', cap: COPPER, board: 0.3, hall: 1, shut: 1, noPlant: 1, art: [{ kind: 'tent', min: 2, hex: COPPER, at: [x, y], rise, glass }] });

export const LOOKS = {
  hedenEast: wing(SLATE, 0.7, { roof: 'hipped', art: [...three(W, 16.6), ...three(E, 27.5), small(W, 2.5, 6.5, 3.5), small(W, 26, 33, 3.5), small(E, 3, 19, 3.5)] }),
  hedenNorthEast: wing(SLATE, 0.7, { roof: 'hipped', art: [small(W, 14, 38.6, 3.5), small(E, 4, 46, 3.6)] }),
  hedenNorth: wing(RED, 0.6, { towers: [[830, -572.2, 2.3, 'tent', 0.1, -0.25, COPPER]], art: [...pointed(N, 15, 28.5, 42), { ...small(N, 8.4, 9, 9), hex: PINK, at: [[8, 9.6], [20.9, 22.5], [34.2, 35.8]] }, ...pointed(S, 17, 25.6, 34.4, 43)] }),
  hedenMiddle: wing(RED, 0.5, { roof: 'hipped' }),
  hedenWest: wing(SLATE, 0.42, { towers: [[826.6, -638.6, 2, 'tent', 0.1, -0.25, COPPER], [836.2, -618.4, 1.6, 'cone', 0.1, -0.25, PINK]] }),
  hedenSouthWest: wing(BROWN, 0.52),
  hedenSouth: wing(BROWN, 0.45),
  hedenHall: wing('#8f6d67', 0.42, { roof: 'hipped' }),
  hedenRound1: round(901.4, -619.9, 1.7),
  hedenRound2: round(901.4, -629.7, 1.7),
  hedenRound3: round(878.2, -644.4, 1.1, 0.9),
  hedenPorch: { style: MODERN, walls: ['#d9dedb'], seed: 220, sheet: '#c3d6cd', hall: 1, stack: 0, dormers: 0, shut: 1 },
  hedenEntrance: { style: MODERN, walls: ['#d9dedb'], seed: 220, roof: 'flat', cap: COPPER, board: 0.3, hall: 1, noPlant: 1 },
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [
  [889, -660, 'hedenEast', 4.3, 2], [886, -600, 'hedenNorthEast', 3.2, 2], [850, -580, 'hedenNorth', 3.8, 2], [850, -608, 'hedenMiddle', 3.4, 2], [828, -600, 'hedenWest', 3.7, 2], [850, -636, 'hedenSouthWest', 3.9, 2],
  [870, -658, 'hedenSouth', 2.9, 2], [854, -648, 'hedenSouth', 3.7, 2], [873, -628, 'hedenHall', 3.8, 2],
  [901, -620, 'hedenRound1', 3.6, 2], [901, -630, 'hedenRound2', 3.6, 2], [878, -645, 'hedenRound3', 3.8, 2], [897.5, -627, 'hedenEntrance', 3.1, 2], [901, -638, 'hedenPorch', 2.9, 2],
];

export function settle(buildings) { return settlePostwar(buildings, HOUSES); }
