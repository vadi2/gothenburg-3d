// Roofs in the inner city that the map had wrong in kind or colour, read off the city's aerial photos of 2021 and 2025. No looks: the walls stay as they are.
// What was seen on each: docs/reference/roofs-inner-city.md. Metres, x east and z south.
import { inside as holds } from '../shapes.js';
import { houseAt } from './settle.js';

const LOW = 0.7; // pieces of ../roof-works.js begin that far under the top of the walls

/** A frame with its corner at x, z, `u` towards dx, dz and `v` to the left of that: outlines for ../roof-works.js, whose ridge runs along their first side. */
export function frame(x, z, dx, dz) {
  const l = Math.hypot(dx, dz), p = dx / l, q = dz / l, at = (u, v) => [x + u * p + v * q, z + u * q - v * p].map((n) => Math.round(n * 100) / 100);
  const quad = (...uv) => [0, 2, 4, 6].flatMap((i) => at(uv[i], uv[i + 1]));
  return {
    at, quad,
    along: (skin, walls, [u0, u1], [v0, v1], more) => ({ at: quad(u0, v0, u1, v0, u1, v1, u0, v1), skin, walls: LOW + walls, ...more }),
    across: (skin, walls, [u0, u1], [v0, v1], more) => ({ at: quad(u0, v0, u0, v1, u1, v1, u1, v0), skin, walls: LOW + walls, ...more }),
  };
}
const UP = { ridge: 1 }, DOWN = { ridge: 0 }; // one slope, rising or falling from the first side

// The university's house on Vasagatan: red sheet, a roof of its own over either end and the middle, and three roofs of glass.
const uni = frame(342.8, 789.7, 46.4, -36.1), RED = 'innerRed';
const UNI = [
  uni.along(RED, 0, [13, 46], [0, 20.9], { rise: 3.2 }),
  ...[[0, 14.5], [44.3, 58.8]].flatMap((u, i) => [uni.across(RED, 0, u, [0, 20.9], { rise: 4.4, hip: [0.34, 0.2] }), uni.across(RED, 0, i ? [52.2, 57.2] : [1.6, 6.6], [0.1, 7], { rise: 2.7 })]),
  uni.across(RED, 0, [21.4, 37.4], [0, 20.9], { rise: 4.4, hip: 0.3 }), uni.across('glass', 2.9, [26.9, 31.9], [2.8, 18.1], { rise: 1.8 }),
  ...[[16.6, 21.8], [37.2, 42.4]].map((u) => uni.along('glass', 2.7, u, [8, 12.9], { rise: 1.1 })),
  ...[[14.8, 5.4], [18.6, 5], [20.6, 4], [38.6, 4.8], [41.4, 5.6], [43.4, 7.4], [38.4, 15.8], [41, 16.4], [43.2, 14.6], [17.4, 16], [15.2, 13.8]].map(([u, v]) => uni.along(RED, 3.1, [u - 0.35, u + 0.35], [v - 0.35, v + 0.35])),
];

// The corner of Östra Hamngatan by Kungsportsplatsen: slopes of glass to the square and the street, a flat top with solar cells, a sunk glass roof and a terrace behind it.
const kpt = frame(104.6, 328.5, 27.7, -8.9), TOP = 3.1;
const KPT = [
  { at: kpt.quad(0, 0, 29.1, 0, 24.1, 5, 0, 5), skin: 'innerGlass', walls: LOW, rise: TOP, ...UP }, { at: kpt.quad(29.1, 0, 29.1, 21.4, 24.1, 21.4, 24.1, 5), skin: 'innerGlass', walls: LOW, rise: TOP, ...UP },
  kpt.along('stone', TOP, [0, 24.1], [5, 11]), kpt.along('stone', TOP, [19, 24.1], [11, 21.4]),
  kpt.along('timber', TOP - 0.9, [0.1, 19], [11, 21.3]), { at: kpt.quad(6.9, 11, 19, 11, 19, 15.6, 10.5, 16.2), skin: 'deepGlass', walls: LOW + TOP - 0.1, rise: 0.3, ridge: 0.6 },
  ...[[1.5, 9.6], [10.1, 17.6]].map((u) => kpt.along('panel', TOP + 0.18, u, [6.2, 10], { rows: 3, fill: 0.88 })), ...[[8.6, 13.7], [14.2, 19.6]].map((v) => kpt.across('panel', TOP + 0.18, [20, 23.4], v, { rows: 3, fill: 0.88 })),
];

// Vasagatan 38 or so, the western of two houses: pale green sheet on top, orange tiles to the street with four broad dormers.
const vas = frame(490.8, 679, 14.1, -10.8);
const VAS = [
  vas.along('redTile', 0, [0, 17.76], [0, 4.3], { rise: 2.9, ...UP }), vas.along('copperPale', 2.9, [0, 17.76], [4.3, 12.2], { rise: 0.5, ridge: 0.3 }), vas.along('zinc', 0, [0, 17.76], [12.2, 14.35], { rise: 2.9, ...DOWN }),
  ...[2.5, 6.7, 10.7, 14.9].flatMap((u) => [vas.along('copperPale', 2.5, [u - 1.35, u + 1.35], [0.75, 4.6], { rise: 0.4, ...UP }), vas.along('deepGlass', 2.25, [u - 1.05, u + 1.05], [0.68, 0.9])]),
];

// The corner of Östra Hamngatan and Kyrkogatan: red sheet along the streets only, behind it a flat roof with a shaft, a round stair top, ducts and a mauve field.
const blk = frame(142.2, 232.4, 33.7, -9.7), HIGH = 2.7; // v from the south, 30.3 deep
const BLK = [
  { at: blk.quad(0, 30.3, 0, 0, 5.6, 0, 5.6, 25.1), skin: RED, walls: LOW, rise: HIGH, ...UP }, { at: blk.quad(35, 30.3, 0, 30.3, 5.6, 25.1, 35, 25.1), skin: RED, walls: LOW, rise: HIGH, ...UP },
  blk.along('dark', HIGH, [5.6, 11.4], [3.6, 25.1]), blk.along('dark', HIGH, [11.4, 14.8], [17.2, 25.1]), blk.along('dark', HIGH, [11.4, 14.8], [3.6, 8.4]), blk.along('dark', HIGH, [14.8, 20.4], [3.6, 25.1]),
  blk.along('stone', HIGH - 0.6, [5.6, 26.6], [0.1, 3.6]), blk.along('mauve', HIGH, [20.4, 35], [4.9, 25.1], { rise: 1.1 }),
  ...[17.6, 18.8].map((u) => blk.along('link', HIGH + 0.9, [u - 0.4, u + 0.4], [4, 25])), blk.along('dull', HIGH + 1.3, [16.6, 20], [11.6, 13.4]), blk.along(RED, HIGH + 1.6, [31.6, 33.4], [6.4, 8.4]),
  // the stair top, eight-sided
  blk.along('dull', HIGH + 1.9, [9.7, 15.7], [21.6, 24]), { at: blk.quad(9.7, 24, 15.7, 24, 13.9, 25.8, 11.5, 25.8), skin: 'dull', walls: LOW + HIGH + 1.9 }, { at: blk.quad(9.7, 21.6, 15.7, 21.6, 13.9, 19.8, 11.5, 19.8), skin: 'dull', walls: LOW + HIGH + 1.9 },
];

// Kungsgatan next to it: pale sheet along the street, then open yards and a flat roof full of machines.
const kun = frame(164.2, 249.6, 24.9, -7.2);
const KUN = [
  kun.along('link', 0, [0, 25.9], [0, 5.6], { rise: 3, ...UP }), kun.along('zinc', 0, [0, 25.9], [5.6, 8.6], { rise: 3, ...DOWN }),
  ...[3.2, 5.6, 14.2, 15.2, 18.6, 19.6].map((u) => kun.along('panel', 1.6, [u - 0.35, u + 0.35], [2.3, 3.6], { rise: 0.7, ...UP })),
  ...[[1.8, 21, 1.6, 'steel'], [4.4, 20.6, 1.2, 'white'], [21.4, 11, 1.5, 'white'], [23.6, 12.6, 1.8, 'white'], [21.6, 14.4, 1.1, 'sheet'], [24, 16.4, 1.4, 'sheet'], [21.6, 18.4, 1.7, 'white'], [22.6, 21.6, 1, 'steel'], [23.8, 24.4, 1.5, 'white'], [12.8, 11, 0.9, 'sheet']]
    .map(([u, v, high, skin]) => kun.along(skin, high, [u - 0.9, u + 0.9], [v - 0.75, v + 0.75])),
];

// The corner of Engelbrektsgatan and Aschebergsgatan: a flat pale grey roof with machines, west of it mauve sheet and a strip of red.
const eng = frame(183.5, 1147, 30.1, -8.4); // v from the yard, 15.2 deep; the corner reaches 8 m further south
const ENG = [
  eng.along(RED, 0, [0, 5.5], [0, 15], { rise: 3, ridge: 0.66 }), eng.along('mauve', 0, [5.5, 16.5], [-0.3, 15], { rise: 3, ridge: 0.66 }),
  ...[[19, 11.6, 1.5, 'white'], [22, 12.4, 1.2, 'sheet'], [26, 11, 1.8, 'white'], [19.6, 7, 1.3, 'steel'], [24.6, 5.4, 1.6, 'white'], [28, 4, 1, 'sheet'], [21, 0.4, 1.4, 'white'], [26.4, -1.6, 1.2, 'sheet'], [22, -4.6, 1.6, 'steel']]
    .map(([u, v, high, skin]) => eng.along(skin, high, [u - 1.1, u + 1.1], [v - 0.8, v + 0.8])),
];

// The students' house, two outlines on the map: a high flat square across both, lower wings with little gables north of it, a lean-to of glass, and on the western outline a long roof of pale sheet.
const STUDENTS = [
  { at: [454.4, 1163.9, 466.2, 1178.4, 483.4, 1165.7, 470, 1150.2], skin: 'dark', walls: LOW + 5 }, // stands on this outline, the lower of the two, and rises 1.4 m over the western one
  { at: [444.9, 1148.8, 468.5, 1127.3, 470, 1150.5, 455, 1163.5], skin: 'zinc', walls: LOW, rise: 1.7, ridge: 0.3 }, { at: [468.5, 1127.3, 495.7, 1162.6, 483.2, 1166, 470, 1150.5], skin: 'zinc', walls: LOW, rise: 1.9, ridge: 0.36 },
  { at: [487.6, 1171.6, 470.8, 1184.6, 466.2, 1178.6, 483.4, 1165.9], skin: 'glass', walls: LOW, rise: 2.4, ...UP },
  ...[[471.8, 1131.6], [476.2, 1137.3], [480.6, 1143], [485, 1148.8], [489.4, 1154.5]].map(([x, z]) => ({ at: frame(x, z, -21.5, 16.5).quad(0, -1.3, 0, 1.3, 7, 1.3, 7, -1.3).flatMap((v, i, a) => a[(i + 2) % 8]), skin: 'dull', walls: LOW + 0.3, rise: 1.5, ridge: 0.5 })),
];
const STUDENTS_WEST = [{ at: [445.8, 1161.4, 461.6, 1182.2, 466, 1178.6, 450.2, 1157.8], skin: 'innerSage', walls: LOW + 1.7, rise: 0.9, ...UP }];

// The small house by Vasa Kyrkoplan: green sheet over two gabled wings that make a T.
const CHAPEL = [
  { at: [540.2, 1127.3, 549.3, 1120.4, 553.8, 1126.3, 544.5, 1133], skin: 'innerGreen', walls: LOW, rise: 3.3 }, { at: [550.1, 1123.4, 558.4, 1134.2, 551.2, 1140, 542.9, 1129.2], skin: 'innerGreen', walls: LOW, rise: 3.7 },
  { at: [547.7, 1126.2, 549, 1127.8, 547.9, 1128.7, 546.6, 1127.1], skin: 'stone', walls: LOW + 4.4 },
];

// The nursery school by Näckrosdammen: module buildings under dark felt, thin pale joints between the strips.
const strips = (rows, ...at) => ({ at, skin: 'gullSlate', walls: LOW + 0.06, rows, fill: 0.92 });
const NURSERY = [
  strips(9, 1010.7, 1300.8, 1013.9, 1308.5, 1038.5, 1298.3, 1035.3, 1290.5), strips(5, 1014.1, 1309, 1022.3, 1305.6, 1027.4, 1317.8, 1019.2, 1321.2),
  strips(9, 1019.4, 1321.6, 1023, 1320.1, 1032.6, 1342.9, 1029, 1344.3), strips(9, 1023.8, 1319.8, 1027.5, 1318.3, 1036.8, 1341.1, 1033.3, 1342.6),
  strips(2, 1032.6, 1320.9, 1035.8, 1328.9, 1041.3, 1326.6, 1038, 1318.7), strips(1, 1030.3, 1324.9, 1033.4, 1323.6, 1035.6, 1329, 1032.5, 1330.2),
];

const hole = (f, [u0, u1], [v0, v1]) => f.quad(u0, v0, u1, v0, u1, v1, u0, v1);
const flat = (works, rc, ...open) => ({ works, rc, rs: 'flat', open });
// Two sides of the corner of Götabergsgatan and Kristinelundsgatan, `v` from the street.
const gotaberg = frame(341.3, 905.3, 14.1, 18), corner = frame(376.1, 946, 21.9, -17.1);

// Stampgatan, rebuilt after 2021: box dormers with dark glass in two rows in the middle of the slope to the street, red gables beside them, red boxes towards the yard.
const stamp = frame(1132.9, -81, 38.2, -61), row = (v, ...us) => us.flatMap((u) => stamp.at(u, v));
const STAMP = [
  { kind: 'box', at: [...row(3.4, 25, 27.7, 30.4, 33.1, 35.8, 38.5, 41.2, 43.9), ...row(6.4, 25, 27.7, 30.4, 33.1, 35.8, 38.5, 41.2, 43.9)], w: 1.8, d: 2.2, col: '#444d53' },
  { kind: 'gable', at: row(3.4, 5, 13, 20, 49, 56, 63.5), w: 2.2, d: 2.6, col: '#8b473e', wall: '#8b473e' }, { kind: 'box', at: row(12.6, 5, 10, 16, 48, 52.5, 57, 61.5), w: 2.8, d: 3, col: '#8b473e' },
];

/** [x east, z south of the middle of the box round the house, what is set]; `open`: outlines of shafts and yards that go down through the house. */
const ROOFS = [
  [359.65, 763.4, flat(UNI, '#c26966')],
  [115.45, 314.15, flat(KPT, '#c9d0cf')],
  [493.5, 667.9, flat(VAS, '#b6cebd')],
  [154.25, 212.95, flat(BLK, '#66757a', hole(blk, [11.4, 14.8], [8.4, 17.2]))],
  [173.55, 232.85, flat(KUN, '#7b8381', hole(kun, [2, 11], [11, 16.4]), hole(kun, [13.6, 19.2], [14, 24.4]))],
  [197.25, 1137.35, flat(ENG, '#a0a5a3')],
  [454.5, 1169.3, flat(STUDENTS_WEST, '#7b8381')],
  [470.3, 1156.4, flat(STUDENTS, '#7b8381')],
  [549.3, 1130.2, flat(CHAPEL, '#88a48a')],
  [1026, 1317.4, flat(NURSERY, '#a3aeb2')],
  [1145.4, -116.05, { tops: STAMP }],
  [346.4, 887, { rc: '#bb7465', clay: [0.68, 0.8], tops: [], works: [gotaberg.along('link', 5, [-21, -1.2], [3.4, 9.2], { rise: 0.4 })] }], // a long box under pale sheet on red
  [360.55, 904.9, { tops: [{ kind: 'solar', at: gotaberg.at(14, 11.2), w: 9.6, d: 2.4 }, { kind: 'solar', at: [363.4, 893.4], w: 8, d: 1.7 }, { kind: 'pane', at: gotaberg.at(7.2, 11.2), w: 3, d: 2.4, col: '#cfcac0' }] }],
  [-399.7, 417.8, { rc: '#9c524c' }], // Kungsgatan, under solar cells
  // Vasaplatsen: red round the yard, green behind the gabled front
  [129.4, 903.85, { rc: '#c26460', tops: [{ kind: 'slope', at: [142, 899.6, 139, 902], col: '#8fae9c', end: [134.2, 894.4, 138.5, 908.8] }] }],
  [376.7, 929.5, { tops: [{ kind: 'tiles', col: '#6f5648', at: gotaberg.quad(22.9, 8.5, 45.5, 8.5, 45.5, 18.4, 22.9, 18.4) }, { kind: 'tiles', col: '#6f5648', at: corner.quad(6, 7.6, 27.8, 7.6, 27.8, 17, 6, 17) }] }],
];

export const LOOKS = {};

/** Corners on the outline `ring` of the house, or up to 0.8 m past it, a hand's breadth inside: else the sides of a piece lie in the same plane as the wall under them, and both flicker. */
export function within(works, ring) {
  const plan = ring.map((v) => v / 10), p = plan.map((v, i) => (i % 2 ? -v : v)), n = p.length, IN = 0.06, walls = [];
  let area = 0;
  for (let i = 0; i < n; i += 2) area += p[i] * p[(i + 3) % n] - p[(i + 2) % n] * p[i + 1];
  for (let i = 0; i < n; i += 2) {
    const dx = p[(i + 2) % n] - p[i], dz = p[(i + 3) % n] - p[i + 1], l = Math.hypot(dx, dz), ex = dx / l, ez = dz / l, s = Math.sign(area);
    walls.push({ l, nx: -ez * s, nz: ex * s, to: (x, z) => [(x - p[i]) * ex + (z - p[i + 1]) * ez, ((z - p[i + 1]) * ex - (x - p[i]) * ez) * s] }); // metres along it, metres inside
  }
  return works.map((o) => {
    const at = [...o.at];
    for (let k = 0; k < 16; k += 2) { // twice round, for corners where two walls meet
      const c = k % 8, on = walls.some((w) => { const [u, v] = w.to(at[c], at[c + 1]); return Math.abs(v) < 0.03 && u > -0.03 && u < w.l + 0.03; });
      const past = on || holds(plan, at[c], -at[c + 1]) ? 0.03 : 0.8; // past the end of a wall only what lies outside the house
      for (const w of walls) {
        const [u, v] = w.to(at[c], at[c + 1]);
        if (u < -past || u > w.l + past || v < -0.8 || v >= IN) continue;
        at[c] += w.nx * (IN - v); at[c + 1] += w.nz * (IN - v);
      }
    }
    return { ...o, at };
  });
}

/** Gives the houses of `list`, [x, z, what is set], their roofs. `open`: yards that go down through the house. Returns how many were found. */
export function settleRoofs(buildings, list) {
  const near = 150, xs = list.map((p) => p[0]), zs = list.map((p) => p[1]), [west, east, north, south] = [Math.min(...xs) - near, Math.max(...xs) + near, Math.min(...zs) - near, Math.max(...zs) + near];
  let n = 0;
  for (const b of buildings) {
    const r = b.r[0], x = r[0] / 10, z = -r[1] / 10;
    if (x < west || x > east || z < north || z > south) continue;
    const place = houseAt(list, r);
    if (!place) continue;
    const { open = [], ...set } = place[2];
    Object.assign(b, set, set.works && { works: within(set.works, r) });
    if (b.r.length === 1) for (const ring of open) b.r.push(ring.map((n, i) => Math.round(i % 2 ? -n * 10 : n * 10)));
    n++;
  }
  return n;
}

export const settle = (buildings) => settleRoofs(buildings, ROOFS);
