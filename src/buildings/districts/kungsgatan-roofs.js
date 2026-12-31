// Roofs of the two blocks along Kungsgatan between the cathedral and Östra Hamngatan, which the map drew as one flat lid each: glass over yards, solar panels, terraces, slopes to the streets; and of the black slate block at Vallgatan.
// Read off the city's aerial photo of 2025; how high each level stands over the eaves is a guess from the shadows. The walls stay as they are. docs/reference/centre-from-above.md
import { frame, within } from './inner-roofs.js';
import { houseAt } from './settle.js';

const UP = { ridge: 1 }, DOWN = { ridge: 0 }, MOSS = 'innerGreen', MINT = 'copperPale', PINK = 'pinkSheet', RED = 'innerRed';
const hole = (f, [u0, u1], [v0, v1]) => f.quad(u0, v0, u1, v0, u1, v1, u0, v1);
const roof = (works, rc, ...open) => ({ works, rc, rs: 'flat', tops: [], open });
/** A pyramid of glass on a low kerb. */
const pyramid = (f, walls, u, v, rise) => f.along('glass', walls, u, v, { rise, hip: 0.5 });
/** The same small piece at several places. */
const each = (us, f) => us.map(f);

// By the cathedral, moss green. `u` along Kungsgatan from the west, `v` north from it; the west wall stands at u -2.9.
const dom = frame(-17.4, 300.8, 49.7, -14);
const DOM = [
  dom.across(MOSS, 0, [-2.9, 5.1], [3, 27.8], { rise: 3, ...UP }), dom.across('innerSage', 0, [-2.9, 7.2], [27.8, 44], { rise: 3.2, ...UP }), dom.along(MOSS, 2.8, [-2.9, 28.4], [39.4, 48.4]), dom.along(MOSS, 0, [-2.9, 28.4], [48.4, 51.2], { rise: 2.8, ...DOWN }),
  ...each([4.6, 9.4, 15.6, 19, 25.4], (v) => dom.along(MOSS, 1, [-2, 1.6], [v - 0.7, v + 0.7], { rise: 1.2 })), ...each([29.6, 32.4, 35.2, 38.8, 42.4], (v) => dom.along('innerSage', 1, [-2, 1.4], [v - 0.6, v + 0.6], { rise: 1.1 })),
  ...each([[-1, 2.6], [4.4, 9.4], [11, 14.6], [16.4, 18.4]], (u) => dom.along(MOSS, 2.3, u, [48.6, 50.7])),
  // the first glass roof, and north of it one of solar cells beside pale sheet
  dom.across('glass', 3, [5.2, 12], [9, 22.8], { rise: 1.2 }), dom.along('blueglass', 2.6, [7, 20], [35.4, 39.2], { rise: 0.8, ...DOWN }), dom.along('cream', 2.6, [7.2, 19.4], [31, 35.4]), dom.along('link', 2, [7.4, 17.4], [26.7, 31], { rise: 0.5 }),
  // a crowd of machines in the middle
  dom.along(MOSS, 1.8, [12.4, 22.4], [8, 26.6]), ...each([[15, 24.5], [19, 21.6], [16.5, 18], [19.6, 13.6]], ([u, v]) => dom.along('dull', 3.1, [u - 1.2, u + 1.2], [v - 1, v + 1])), ...each([[22.6, 25], [46, 17], [26.2, 30.4]], ([u, v]) => dom.along('light', 3.2, [u - 0.9, u + 0.9], [v - 1.3, v + 1.3])),
  dom.along(MOSS, 2.2, [22.4, 51.5], [3.6, 27.3]), dom.along('glass', 2.9, [23, 44.5], [12.4, 20], { rise: 0.9 }), dom.along(MOSS, 1.4, [13, 22.4], [0.3, 8]),
  dom.along('panel', 2.45, [23.4, 50.4], [4.4, 9.2], { rows: 2, fill: 0.96 }), dom.along('panel', 2.45, [40.6, 45.4], [22.6, 27.2]), dom.along('panel', 2.45, [47.4, 50.4], [22.6, 27.2]), dom.along('panel', 2.45, [29.4, 37.5], [25.9, 27.2]), dom.along('panel', 1.65, [13.6, 15.8], [1.4, 6.9]),
  // terraces to Kungsgatan, the western one planted with three small trees
  dom.along('stone', 0.05, [22.4, 51.5], [0.1, 3.6]), dom.along('floor', 0.05, [0.2, 13], [0.1, 6.4]), ...each([[2, 2.9], [5.8, 2.6], [9.8, 2.7]], ([u, v]) => dom.along('hedge', 0.6, [u - 0.6, u + 0.6], [v - 0.6, v + 0.6], { rise: 1.6, hip: 0.5 })),
];

// East of it, green copper: a house round a shaft with a terrace on the street, and one with two pyramids of glass.
const grn = frame(48.1, 282.4, 41.9, -11.7);
const SHAFT = [
  grn.along('timber', 0.05, [0.2, 20.3], [0.2, 7]), grn.along(MINT, 2.4, [0, 20.5], [7, 13.2]), grn.along(MINT, 2.4, [0, 6.7], [13.2, 27.4]), grn.along(MINT, 2.4, [12.8, 20.5], [13.2, 27.8]), grn.along(MINT, 2.4, [-4.8, 6.7], [27.4, 39.4]),
  ...each([[2.4, 31], [16.6, 21.4]], ([u, v]) => grn.along('light', 3.4, [u - 0.8, u + 0.8], [v - 1, v + 1])),
];
const PYRAMIDS = [
  grn.along('link', 0, [20.5, 43.4], [0, 7.4], { rise: 2.4, ...UP }), grn.along(MINT, 2.4, [20.5, 43.4], [7.4, 28.2]), pyramid(grn, 2.7, [26.5, 38], [11, 23.4], 2.8),
  grn.along(MINT, 2.4, [12.8, 35.7], [28.2, 48.8]), grn.along(MINT, 0, [12.8, 35.7], [48.8, 51.2], { rise: 2.4, ...DOWN }), ...each([14.6, 17, 19.4, 21.8, 24.2, 26.6, 29, 31.4, 33.8], (u) => grn.along(MINT, 1.9, [u - 0.55, u + 0.55], [49, 50.8])), pyramid(grn, 2.7, [17.7, 28.7], [33.6, 43.4], 2.8),
  ...each([[31, 31.6, 1.4], [34, 30.6, 0.9], [23.6, 26, 1.2], [23, 19.6, 0.8]], ([u, v, r]) => grn.along('dull', 3.6, [u - r, u + r], [v - r, v + r])),
];
// The corner of Kyrkogatan, whose steep slopes are a skirt in vallgraven.js: a yard, machines beside it. On the old cinema a long low roof of glass.
const CORNER = each([[38, 41, 1.3], [41.6, 38.6, 1.1], [38.6, 36, 1.5], [42.6, 34.6, 1]], ([u, v, r]) => grn.along('dull', 4.2, [u - r, u + r], [v - r, v + r])).concat(grn.along('stone', 4, [47, 56], [34.6, 37.4]));
const CINEMA = [grn.along('blueglass', 0.7, [45.3, 57.8], [29.6, 32.2], { rise: 0.6, ...DOWN }), grn.along('zinc', 0.7, [44.8, 55], [26, 29.6])];

// South of Kungsgatan, `v` north from Vallgatan: pale green in steps, dark grey houses beside it, their terraces.
const pal = frame(20.4, 353.6, 52.4, -15.4);
const PALE = [
  pal.along('link', 0, [0, 54.6], [0, 5], { rise: 2, ...UP }), pal.along('link', 2, [15.8, 54.6], [5, 13.9]), ...each([3.4, 6.5, 9.7, 12.7], (u) => pal.along('link', 0.6, [u - 0.55, u + 0.55], [1.2, 3.6], { rise: 0.6, ridge: 0 })),
  pal.along('link', 1.1, [16, 54.5], [13.9, 24.9]), pal.along(MINT, 0.5, [16, 36.3], [24.9, 31.3]), pal.along('panel', 0.8, [16.2, 35.4], [25.4, 30.3], { rise: 0.7, ridge: 1, rows: 2, fill: 0.94 }), pal.along('link', 1.4, [14.8, 36.3], [31.3, 36.2]), pal.along('link', 2.2, [14.8, 36.3], [36.2, 46]),
  pal.along(MINT, 0, [2.8, 46.7], [46, 49.5], { rise: 2.2, ...DOWN }),
  pal.along('steel', 2.6, [36.3, 45.4], [29.8, 46]), pal.along('drab', 1.2, [36.3, 45.4], [25, 29.8]), pal.along('steel', 2.4, [2.8, 9.8], [40.2, 46]), pal.along('zinc', 2.1, [11, 14.6], [39.3, 46]), pal.along('steel', 1.8, [2.8, 14.8], [25.2, 33.8]),
  pal.along('steel', 2.8, [0.1, 9.7], [8.6, 25.2]), pal.along('steel', 2.2, [9.7, 15.8], [13, 23.2]), pal.along('drab', 1.6, [9.7, 15.8], [7.4, 12.8]), ...each([[4.4, 37.6], [7.6, 35.6], [11.5, 32.4]], ([u, v]) => pal.along('light', 3, [u - 0.9, u + 0.9], [v - 1, v + 1])),
];

// Red sheet from Vallgatan to Kungsgatan: a house round a small yard with three round-topped dormers, a terrace behind glass at the corner, long slopes to Kungsgatan.
const red = frame(72.8, 338.2, 31.8, -9.7), SKY = 0.45;
const YARD = [
  red.along(PINK, 0, [0, 22.2], [0, 6.6], { rise: 2.8, ...UP }), ...each([2.6, 9.6, 16.5], (u) => red.across(PINK, 1, [u - 0.85, u + 0.85], [0.9, 5], { rise: 0.8, arch: 'deepGlass' })),
  red.across('cream', 0, [0, 5.3], [6.6, 24.9], { rise: 2.8, ...UP }), red.across('cream', 0, [15.1, 22.2], [6.6, 24.9], { rise: 2.8, ...DOWN }), red.along('brown', 2.6, [5.3, 15.1], [6.6, 12.4]), red.along('drab', 1.4, [5.3, 15.1], [20.6, 24.9]),
];
const GLAZED = [
  red.along(PINK, 0, [22.1, 33.3], [0, 7.9], { rise: 2.8, ...UP }), red.across(RED, 0.4, [24.6, 29.6], [0.5, 7], { rise: 2.2 }), red.along('blueglass', 2.5, [22.4, 31.5], [7.9, 11.6], { rise: 0.4, ...DOWN }), red.along('drab', 1.8, [22.3, 33.3], [11.6, 23.3]),
];
const LONG = [
  red.along(RED, 0, [2.9, 22.5], [38.5, 49.4], { rise: 3.6, ...DOWN }), red.along(PINK, 2.4, [2.9, 22.4], [28.7, 38.5], { rise: 1.2, ...UP }), red.along('link', 1.6, [6.9, 22.3], [24.9, 28.7]),
  ...each([3.9, 6.6, 9.3, 12, 14.6, 17.2, 19.8], (u) => red.along('deepGlass', 0.72, [u - SKY, u + SKY], [47.2, 48.2])), red.along('deepGlass', 3.5, [16.8, 22.4], [36, 40], { rise: 0.4 }),
];
const LONGER = [
  red.along(RED, 0, [22.6, 46.8], [39.2, 49], { rise: 3.4, ...DOWN }), red.along(PINK, 2.4, [22.5, 29], [28.7, 39.2], { rise: 1, ...UP }), red.along('drab', 1.6, [24, 33.4], [23.6, 28.6]),
];
const HIPPED = [red.along(RED, 0, [-7.4, 2.8], [45, 49.5], { rise: 2.6, ...DOWN }), red.along(PINK, 2.6, [-7.4, 2.7], [33, 45]), red.along(RED, 1.2, [-7.5, 6.8], [25, 33]), ...each([42.6, 39.4], (v) => red.along('light', 4, [-3.2, -1.8], [v - 1, v + 1]))];

// The black slate block at Vallgatan and Västra Hamngatan, `u` along Vallgatan from the corner: a long roof with round-topped dormers, a steep corner house round a small square yard, wings round
// the long yard; pale green sheet and a pyramid of glass north of them.
const slt = frame(-240.9, 431, 44.6, -12.7), INK = 'quaySheet';
const SLATE = [
  slt.along(INK, 0, [16, 64.7], [0, 9], { rise: 3.6, ridge: 0.62 }), slt.across(INK, 0, [16.5, 27.2], [0, 6], { rise: 3.4 }), ...each([29.2, 33.4, 37.5, 41.7, 45.9, 50.1, 54.4], (u) => slt.across(INK, 0.9, [u - 0.75, u + 0.75], [0.7, 4], { rise: 0.75, arch: 'soot' })),
  slt.along(INK, 0, [-2.5, 16], [0, 4], { rise: 3, ...UP }), slt.across(INK, 0, [-2.6, 1.6], [4, 15], { rise: 3, ...UP }), slt.along(INK, 3, [1.6, 8.6], [4, 15]), slt.along(INK, 3, [8.6, 16], [4, 6.5]), slt.along(INK, 3, [8.6, 16], [12.2, 15]),
  slt.across(INK, 0, [15.5, 22.7], [6, 22.8], { rise: 3.8, ridge: 0.35 }), slt.along(INK, 0, [22.7, 43.2], [15.7, 21.4], { rise: 2.8, ...UP }),
  slt.along(MINT, 1.5, [-2.6, 15.5], [15, 29]), slt.along(MINT, 1.5, [15.5, 32], [22.8, 29.6]), pyramid(slt, 2.9, [15.4, 21.9], [24, 32.6], 1.9),
];
const SLATE_EAST = [
  slt.along(INK, 0, [44.4, 58], [12.4, 21.2], { rise: 2.4 }), slt.across(INK, 0, [58, 64.7], [12.3, 21.2], { rise: 3 }), slt.along('link', 0.8, [44.4, 64.6], [21.2, 28.4]), slt.along('link', 0.8, [54.2, 64.6], [28.4, 31.8]), slt.along(PINK, 0.5, [34.6, 39], [22.4, 30.6]),
];
const SLOPE = [slt.across('glass', 0.8, [29.3, 33.8], [31.2, 38.3], { rise: 1.2, ...DOWN })];

/** [x east, z south of the middle of the box round the house, what is set]; `open`: a yard that goes down through the house. */
const ROOFS = [
  [-0.55, 272.3, roof(DOM, '#7d8b7d')], [50.35, 262.5, roof(SHAFT, '#a9c5b3')], [68.3, 250.2, roof(PYRAMIDS, '#a9c5b3')],
  [88.1, 229.8, { works: CORNER, open: [hole(grn, [46.6, 51.8], [39.6, 46])] }], [95.75, 240.9, { works: CINEMA }],
  [40.9, 323.25, roof(PALE, '#c6e0d3')], [79.85, 323.1, roof(YARD, '#b3827b', hole(red, [5.4, 15], [12.5, 20.5]))], [95.9, 319, roof(GLAZED, '#bc877f')],
  [-215.45, 411.5, roof(SLATE, '#4b5359', hole(slt, [8.7, 15.4], [6.6, 12.1]))], [-199.7, 394.6, roof(SLATE_EAST, '#4b5359')], [-237.2, 387.3, { works: SLOPE }],
  [74, 298.45, roof(LONG, '#bc877f')], [93.1, 293.35, roof(LONGER, '#bc877f')], [61.65, 303.2, roof(HIPPED, '#bc877f')],
];

export const LOOKS = {};

/** Returns how many houses were found. */
export function settle(buildings) {
  let n = 0;
  for (const b of buildings) {
    const place = houseAt(ROOFS, b.r[0]);
    if (!place) continue;
    const { open = [], works, ...set } = place[2];
    Object.assign(b, set, { works: within(works, b.r[0]) });
    if (b.r.length === 1) for (const ring of open) b.r.push(ring.map((n, i) => Math.round(i % 2 ? -n * 10 : n * 10)));
    n++;
  }
  return n;
}
