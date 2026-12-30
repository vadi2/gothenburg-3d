// Södra Hamngatan from Fredsgatan to Stora Nygatan. First Kvarteret Johanna, between Södra Hamngatan, Östra Larmgatan, Drottninggatan and Fredsgatan: one corner house of 1887, one of the early 1800s, and round
// them the block that was rebuilt behind its brick fronts from 2021 on. Outlines and heights: pipeline/blocks/johanna.py. Fronts: the owner's pictures
// of the project, the drawings and photos in the zoning plan of 2019, the aerial photo of 2025, and since December 2026 the architect's photos of the finished houses on Södra Hamngatan, Fredsgatan
// and at the green corner (looked at only; docs/reference/kvarteret-johanna.md). Heights and widths of windows are measured off the straight photo. Still after the plan: Östra Larmgatan and the houses east of no. 55.
// Then its neighbours to the east, read off photos in the city's survey of the old town's heritage and the aerial photo.
import { MODERN, STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';

/** Metres along Drottninggatan and up towards Södra Hamngatan, from the corner of Fredsgatan, to east and north. */
const at = (u, v) => [208 + u * 0.9611 - v * 0.2761, -113.1 + u * 0.2761 + v * 0.9611];
const N = [-0.28, 0.96], E = [0.96, 0.28], S = [0.28, -0.96], W = [-0.96, -0.28], SE = [0.88, -0.48];

const WHITE = '#d9dad8', ORANGE = '#a98a69', YELLOW = '#b89f75', BROWN = '#907461', GREEN = '#1c3537', SMOKE = '#3c464a', PALE = '#c3c6c4', COPPER = '#6b4238', PATINA = '#6f7b6d', SHEET = '#8f999f', ROOF = '#8d8680';
const block = (more) => ({ style: MODERN, walls: ['#4a4643'], seed: 220, roof: 'flat', cap: '#c9cac6', board: 0.4, deck: [ROOF], noPlant: 1, ...more });
/** One of the floors that stand back from the front, its corners as for at(); `h`: height of its roof, and of the one it stands on if that is another such floor. */
const floor = ([h, from], wall, brick, ...ring) => ({ ring: ring.flatMap((p) => at(...p)), h, from, wall, brick, cap: '#d5d6d2' });
const grid = (to, wall, more) => ({ kind: 'grid', to, wall, brick: 1, every: 2.7, w: 1.9, h: 2.2, frame: '#7d7a72', bars: 2, ...more });
const rails = (hex, ...ways) => ways.map((to) => ({ kind: 'rail', to, hex, min: 1.5 }));
/** Stretches of one front one after the other: [length in metres, art without `to`]. */
const along = (to, ...parts) => { const all = parts.reduce((n, [m]) => n + m, 0); let u = 0; return parts.map(([m, art]) => ({ ...art, to, part: [u / all, (u += m) / all] })); };
const MARBLE = { kind: 'grid', marble: 1, wall: '#a8938f', every: 3.1, w: 1.35, h: 1.75, frame: '#5f4f4a', bars: 2, only: [1, 5] }, GLASS = { ...MARBLE, wall: '#50585a', sheet: 1, every: 1.9, w: 1.6, h: 2.1, frame: '#3e4546' };
const SW = [-0.56, -0.83];
/** `ways`: [front, its parts of marble, `hip` of the copper slope there, `ends` of the arcade]. */
const hotel = (floors, eaves, rise, ways, ring, more) => block({ ...more, shut: 1, walls: ['#8d7772'], hall: floors, cap: '#86a596', board: 0.5, tower: { ring: ring.flat(), h: eaves + rise, wall: '#8f979a', cap: '#86a596', deck: '#7f909f', noPlant: 1 }, art: ways.flatMap(([to, n, hip, ends]) => [
  ...along(to, ...Array.from({ length: 2 * n - 1 }, (_, i) => [i % 2 ? 4 : 13, { ...(i % 2 ? GLASS : MARBLE), only: [1, floors], min: 3 }])),
  { kind: 'arcade', to, wall: '#a8938f', dark: '#877370', frame: '#3b3a38', every: 6.4, ends, min: 3 }, { kind: 'slope', to, hex: '#86a596', run: 5.5, rise, hip, min: 3 }]) });
const back = { style: MODERN, walls: ['#b9b6ad'], seed: 220, roof: 'flat', cap: '#c9cac6', deck: [ROOF], shut: 1 };

/** The middle of four corners, the parts `u` and `v` left out at its ends and its sides. */
const within = ([ax, az, bx, bz, cx, cz, dx, dz], u, v) => [[u, v], [1 - u, v], [1 - u, 1 - v], [u, 1 - v]].flatMap(([s, t]) => [(ax * (1 - s) + bx * s) * (1 - t) + (dx * (1 - s) + cx * s) * t, (az * (1 - s) + bz * s) * (1 - t) + (dz * (1 - s) + cz * s) * t]);

// Södra Hamngatan 53, 51 and 49 share one wall, `LONG` metres from east to west: where the houses meet as parts of it, and their windows as [first, distance, number, width].
const LONG = 40.35, HOUSE_53 = 13.8 / LONG, HOUSE_51 = 25.7 / LONG, WIDE = [1.26, 2.335, 5, 1.86], SLIM = [1.29, 1.163, 10, 0.74], FIVE = [1.62, 2.345, 5, 1.86], ROWS = [[4.88, 6.77], [8.8, 10.7], [11.7, 13.6], [14.67, 16.56], [18.2, 19.9]];
const on = (part, ...art) => art.map((a) => ({ to: N, part, ...a }));

export const LOOKS = {
  joCore: back,
  // Yellow brick with dressings of plaster, a foot of stone, dormers in the roof of sheet.
  jo1887: { style: STONE, walls: ['#b08c66'], brick: 1, seed: 110, sheet: '#5f6464', skirt: [2, 3.6, '#6d7070'], dormers: 1, foot: [4.2, '#b7ab98'] },
  // White stone, two floors of pillars and glass at the bottom.
  joPlotWhite: block({ shut: 1, walls: [WHITE], hall: 8, cap: WHITE, art: [{ kind: 'grid', wall: WHITE, brick: 0, every: 2.4, w: 1.75, h: 2.9, frame: '#8f8c84', bars: 2, only: [2, 8] }, { kind: 'portal', to: N, wall: WHITE, frame: '#5b5348', n: 5, field: COPPER }] }),
  // Three houses of brick in a row under one steep roof, narrow windows at the top of the first.
  joHamngatan: block({ shut: 1, walls: ['#a4876a'], brick: 1, hall: 6, art: [
    // No. 53: red-orange in two tones, wine-red frames, ten narrow windows a row in the two upper rows, tiles under the first two, an entrance under a canopy on figures, one shop window.
    ...on([0, HOUSE_53], { kind: 'measured', wall: ['#a1735c', 14.2, '#c4a184'], frame: '#6b2a36', rows: [{ y: [4.88, 6.83], x: WIDE, tiles: [0.95, 2, 2, '#5a1f29'] }, { y: [8.8, 10.7], x: WIDE, tiles: [0.95, 2, 2, '#5a1f29'] }, { y: [11.7, 13.6], x: WIDE }, { y: [14.7, 16.6], x: SLIM, bars: 1 }, { y: [18.1, 20], x: SLIM, bars: 1 }], pipes: [HOUSE_53 * LONG - 0.1] },
      { kind: 'panes', hex: '#3a2a28', list: [[7.3, 12.1, 2.35]] }, { kind: 'canopy', hex: PATINA, a: 0.1, b: 6.55, y: 2.65, door: [1.4, 5.2] }),
    // No. 51: yellow, its top row standing out on stone heads.
    ...on([HOUSE_53, HOUSE_51], { kind: 'measured', wall: ['#b5a683'], frame: '#6d675a', rows: ROWS.map((y) => ({ y, x: [1.23, 2.335, 4, 1.86] })), pipes: [(HOUSE_51 - HOUSE_53) * LONG - 0.1] },
      { kind: 'heads', wall: '#b5a683', y: 17.4, list: [0.85, 3.43, 5.77, 8.1, 10.5] }, { kind: 'panes', hex: '#4a4640', list: [[1.2, 3, 3.1, 1], [4, 6.8, 2.8], [7.6, 10.8, 2.8]] }),
    // No. 49: brown-orange, a glazed bay in green copper over a broad canopy.
    ...on([HOUSE_51, 1], { kind: 'measured', wall: ['#98775a'], frame: '#5f5a50', rows: ROWS.map((y) => ({ y, x: [1.6, 2.4, 5, 1.86] })) },
      { kind: 'panes', hex: '#4a4640', list: [[0.9, 3.2, 2.8], [11.4, 13.8, 2.8]] }, { kind: 'canopy', hex: PATINA, a: 3.7, b: 10.9, y: 2.75, door: [5, 9.6] }, { kind: 'oriel', hex: PATINA, roof: PATINA, at: 7.3, w: 5.6, y: 4.1, h: 2.9 }),
    { kind: 'slope', to: N, hex: '#6f7980', back: 1.2, run: 5.5, rise: 8.2, rows: 2, every: 6.7, w: 4.9 }, ...rails('#3b3f40', N)] }),
  // No. 55: pale grey mottled brick over five round arches, a row of twelve enamel tiles under the roof.
  joStoneWhite: block({ shut: 1, walls: ['#bfc0bb'], brick: 1, hall: 7, cap: '#a9adac', art: [
    { kind: 'measured', to: N, wall: ['#bfc0bb'], frame: '#43322c', rows: [[9, 10.93], [11.9, 13.86], [14.9, 16.9], [18.4, 20.3], [21.9, 23.8]].map((y, i) => ({ y, x: FIVE, sill: i > 2 && 0.5 })) },
    { kind: 'roundarches', to: N, wall: '#a9aba6', stone: '#dadcd8', copper: '#80493a', wood: '#6b452e', x: FIVE, spring: 5.95, y: [3.14, 4.67] },
    { kind: 'shopless', to: N }, { kind: 'tiles', to: N, y: 24.95, w: 0.95, n: 12 }, { kind: 'tiles', to: W, y: 24.95, w: 0.95, n: 3 }, { kind: 'tiles', to: E, y: 24.95, w: 0.95, n: 2 }] }),
  joCorner: block({ walls: [ORANGE], brick: 1, hall: 6, tower: [
    floor([26.6], ORANGE, 1, [102.3, 51], [102.3, 53.5], [104.6, 53.5], [104.6, 55.6], [90.45, 55.5], [90.45, 51]),
    floor([30.2, 26.6], '#aab4b6', 0, [102.3, 51], [102.3, 53.2], [90.45, 53.2], [90.45, 51])],
  art: [grid(N, ORANGE, { every: 2.75, w: 2.05 }), grid(E, ORANGE, { every: 2.2, w: 1.2 }), ...rails('#3b3f40', N, E), { kind: 'oriel', to: N, hex: '#6b2f28', roof: '#5f7f74', at: 5.5, w: 5.5, y: 7.9, h: 3 }] }),
  joCornerLow: block({ walls: [YELLOW], brick: 1, hall: 5, tower: [
    floor([23], YELLOW, 1, [102.35, 40.35], [106.7, 40.35], [106.7, 53.4], [102.35, 53.4]), floor([26.6, 23], YELLOW, 1, [102.35, 40.35], [104.4, 40.35], [104.4, 53.4], [102.35, 53.4])],
  art: [grid(E, YELLOW, { every: 2.6 }), grid(N, YELLOW, { every: 2, w: 0.9, bars: 0, min: 1.5 }), ...rails('#3b3f40', E, N), { kind: 'hood', to: N, hex: '#3f6b54', at: 1, w: 1.8, min: 1.5, y: 2.7, r: 1.4 }] }),
  joLarmgatan: block({ walls: ['#99775c'], brick: 1, hall: 5, art: [grid(E, '#99775c', { part: [0, 0.5], every: 2.5 }), grid(E, '#a68b6b', { part: [0.5, 1], every: 2.5, w: 1.6 }), { kind: 'slope', to: E, hex: SHEET, back: 0.4, run: 6.5, rise: 10.8, rows: 3, every: 8, w: 6 }] }),
  // Glazed brick, nearly black blue-green; the first floor and the shop floor smooth and dark grey, enamel tiles under the windows there.
  joGreen: block({ walls: [GREEN], brick: 1, hall: 5, cap: '#8b9293', tower: [
    { ...floor([22], GREEN, 1, [90.75, 2.3], [103, 2.3], [106.7, 6], [106.7, 16], [90.75, 16]), cap: '#8b9293' }, { ...floor([25.6, 22], GREEN, 1, [90.75, 4.6], [102, 4.6], [104.4, 7], [104.4, 16], [90.75, 16]), cap: '#8b9293' }],
  art: [...[[S, [0.75, 2.45, 5, 1.95]], [E, [0.8, 2.5, 4, 1.9]], [SE, [0.95, 2.8, 2, 2.1]]].map(([to, x]) => ({ kind: 'measured', to, from: 3.5, smooth: 7.45, smoothHex: SMOKE, wall: [GREEN], frame: PALE, rows: [[4.95, 7], [8.3, 10.5], [11.8, 14], [15.2, 17.4]].map((y, i) => ({ y, x, bars: i ? 1 : 2, tiles: i ? null : [0.95, 9, 2] })) })), ...rails('#7d8687', S, E, SE)] }),
  // Three houses of brick with low walls, a high roof of sheet with windows let in.
  joDrottninggatan: block({ walls: ['#9c7a5c'], brick: 1, hall: 4, art: [
    grid(S, '#8b5f4d', { part: [0, 0.31], frame: '#6b2a36', every: 2.4, w: 1.6, h: 1.9 }), grid(S, '#b0a488', { part: [0.31, 0.77], every: 2.5, w: 1.7, h: 1.9 }), grid(S, '#846352', { part: [0.77, 1], every: 2.5, w: 1.7, h: 1.9 }),
    { kind: 'joEaves', to: S, hex: '#4b4a4b', out: 0.95 }, { kind: 'slope', to: S, hex: SHEET, back: 0.1, run: 6.1, rise: 10.8, rows: 3, every: 5.4, w: 3.7 }] }),
  // The hotel: slabs of pale red marble over an arcade, upright strips of glass, copper on the slope of the roof, behind it grey sheet round two yards under glass; lower towards Drottninggatan.
  joHotel: hotel(5, 15.9, 2.8, [[N, 6, [0, 5.3], [0, 0.5]], [W, 2, [5.3, 0], [0.5, 0]]], [[322.6, -61.5], [405, -37.7], [395.6, -4.9], [313.3, -29.8]], { works: [
    ...[[358, 27, 393, 17, 399, 38, 364, 48], [319.5, 39, 347, 31, 352.6, 51.4, 326.2, 58.5]].flatMap((at) => [{ at, skin: 'deepGlass', walls: 3.7, rise: 1.8, hip: 0.3 }, { at: within(at, 0.13, 0.2), skin: 'zinc', walls: 5.6 }])] }),
  joHotelSouth: hotel(4, 13.1, 5.6, [[S, 6, [3.1, 0], [0.23, 0]], [W, 1, [0, 2.7], [0, 0.18]], [SW, 1, [1.4, 2], [0.18, 0.23]]], [[326.3, -73.7], [409, -51], [405, -37.7], [322.6, -61.5]]),
  // The yellow house at the moat stands on a foot in wine red.
  joYellow: { style: STONE, walls: ['#cdb388'], seed: 85, dormers: 0, hall: 3, sheet: '#3f474f', foot: [1.1, '#6b3432'], art: [{ kind: 'balcony', to: N, hex: '#33302e', k: 1, w: 3.4 }, { kind: 'turrets', to: E, hex: '#d5cdbd', sheet: '#3f474f', at: [-0.35, -5.05], w: 0.7, top: 15.6 }] },
  // The house of about 1803, warm grey plaster down to the pavement.
  joOld: { style: STONE, walls: ['#b3aa96'], seed: 85, dormers: 0, sheet: '#4d5254', skirt: [2.4, 1.6, '#4d5254'], foot: [3.9, '#9a917f'] },
  // Yellow brick, arches over two floors edged in nearly black brick, copper fields in them.
  joArches: block({ shut: 1, walls: ['#c4b698'], brick: 1, hall: 5, tower: [
    floor([22], '#bcae92', 1, [2.3, 2.3], [20.95, 2.3], [20.95, 6.2], [27.65, 6.2], [27.65, 22], [2.3, 22]), floor([25.6, 22], '#bcae92', 1, [4.6, 4.6], [20.95, 4.6], [20.95, 6.2], [27.65, 6.2], [27.65, 22], [4.6, 22])],
  art: [...[S, W].flatMap((to) => [{ kind: 'grid', to, wall: '#c4b698', brick: 1, every: 2.6, w: 1.75, h: 2.45, frame: '#5a4438', bars: 2, only: [2, 5] }, { kind: 'arches', to, wall: '#c4b698', dark: '#454d53', frame: '#53403a', steel: '#2c2e30', every: 5.2 }]), ...rails('#2c2e30', S, W)] }),
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [
  [...at(10, 10), 'joArches', 18.3, 2], [...at(30, 3), 'joOld', 12.6, 2], [...at(60, 11), 'joCore', 25.6, 2], [...at(60, 3), 'joDrottninggatan', 14.8, 2],
  [...at(6, 35), 'jo1887', 16.8, 2], [...at(25, 30), 'joCore', 21.8, 2], [...at(30, 50), 'joPlotWhite', 30.3, 2],
  [...at(98, 8), 'joGreen', 18.3, 2], [...at(83, 54), 'joStoneWhite', 26.2, 2], [...at(97, 55), 'joCorner', 23, 2], [...at(106, 47), 'joCornerLow', 19.4, 2], [...at(106, 28), 'joLarmgatan', 19.4, 2],
  [340, -30, 'joHotel', 15.9, 2], [350, -65, 'joHotelSouth', 13.1, 2], [410, 3, 'joYellow', 13, 2],
  [...at(65, 30), 'joCore', 30.3, 2], [...at(55, 54), 'joHamngatan', 22.1, 2],
];

export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (LOOKS[b.look]?.deck) b.rc = undefined; // the map's green is one average of the old roofs
  return found;
}
