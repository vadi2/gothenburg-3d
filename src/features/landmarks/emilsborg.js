// Emilsborg, homes for students on Gibraltargatan: the houses with bent fronts (T53). Outlines, roofs and undersides: the city's survey. Colours, panels, windows and pillars: photos
// on the owner's pages. Solar cells and roofs: the city's aerial photo of 2025. Guesses: how far the closed ground floor of number 78 reaches, the fronts towards the woods,
// all of the brick house in the south but its outline, storeys and colour. See docs/reference/emilsborg.md. y = 0 is `sea` m above the sea.
import { paint } from '../../core/landmark-kit.js';
import { UNLIT } from './facade.js';
import { CONCRETE, DARK, FELT, VENT, at, balcony, cells, edges, flat, from, pane, part, strip } from '../../landmarks/emilsborg-parts.js';

const WHITE = paint('#dcdbd6', 'ochre'), PANEL = paint('#7d858a', 'enamel'), SLATS = paint('#575a5a', 'wood'), SHEET = paint('#98a5ac', 'enamel'), SMOKE = paint('#4c514f', 'enamel'), SOFFIT = paint('#8f7a62', 'wood');
const RED = paint('#864641', 'enamel'), IVORY = paint('#cfcec6', 'enamel'), BRICK = paint('#7c5e53', 'brick'), STEEL = '#8b9193';

// ---- Gibraltargatan 78: four white storeys on pillars and one set back

const STREET = [[1084.9, 2744.5], [1081.7, 2749.1], [1079.4, 2753.1], [1076.8, 2757.9], [1074.6, 2763.1], [1073, 2768.4], [1071.4, 2774.4], [1070.7, 2779.8], [1070.4, 2785.8], [1070.6, 2793.7], [1071.3, 2799.3], [1072.3, 2804.3],
  [1073.8, 2809.5], [1075.5, 2814.2], [1077.3, 2818.3], [1079, 2821.6], [1081.6, 2825.8], [1083.9, 2829.1], [1087, 2832.9]];
const GARDEN = [[1097.6, 2754.2], [1095, 2757.8], [1092.7, 2761.8], [1090.5, 2766.3], [1088.8, 2771.2], [1087.2, 2777.7], [1086.4, 2783.3], [1086.5, 2790.2], [1087.2, 2795.9], [1088.8, 2802.7], [1090.9, 2808.7], [1093.2, 2813.4],
  [1095.8, 2817.5], [1098.6, 2821.2], [1101.8, 2824.7]];
const MIDDLE = [1080, 2790], here = from(MIDDLE);
const BENT = [...here(STREET), ...here([[1093, 2827.4], [1095.9, 2830.5]]), ...here(GARDEN).reverse()];
const LOW = 8.4, TOP = 20.9, FLOOR = 2.85, SOFT = 7.6; // the white walls, a storey, the underside
const CLOSED = [...here([[1071.9, 2790.5], [1072.6, 2799], [1075, 2808.9], [1078.6, 2817.6], [1083, 2825], [1087.6, 2831.2], [1093, 2826.3], [1095.9, 2829.4], [1100.5, 2824.8], [1097.5, 2821.6], [1092.2, 2813.9], [1087.7, 2802.9], [1085.5, 2790.5]])];
const PILLARS = here([[1084.6, 2748.2], [1094.9, 2756.4], [1077.7, 2759.6], [1090.4, 2764], [1073.1, 2775.4], [1086.7, 2775.2], [1072.1, 2785], [1085.3, 2784]]), PIER = here([[1078.5, 2766], [1079.3, 2764], [1084.8, 2766.2], [1084, 2768.2]]);
const round = ([x, z], r = 0.5) => Array.from({ length: 8 }, (_, i) => [x + Math.cos((i * Math.PI) / 4) * r, z + Math.sin((i * Math.PI) / 4) * r]);

function house78(p, f, drop) {
  const foot = -drop - 6;
  f.walls(BENT, LOW, TOP, WHITE); p.prism(p.grow(BENT, -0.5), SOFT, LOW + 0.02, CONCRETE, WHITE); p.prism(BENT, LOW, LOW + 0.04, CONCRETE, WHITE);
  p.prism(p.grow(BENT, -0.02), TOP - 0.3, TOP - 0.25, WHITE, FELT);
  let k = 0;
  edges(BENT).forEach((e, i) => {
    const n = Math.max(1, Math.round(e.len / 2.35)), street = i < STREET.length - 1;
    if (i === STREET.length - 1 || i === STREET.length || e.len < 2) return; // the two short walls in the south
    for (let j = 0; j < n; j++, k++) {
      const t = (e.len * (j + 0.5)) / n, w = [1.6, 1.6, 0.85, 0.85, 1.6][k % 5];
      // Bays of open balconies over the entrance
      if (street && i === 9 && j === 1) { for (let s = 0; s < 4; s++) { f.window(...at(e, t), ...e.n, LOW + 0.45 + s * FLOOR, 2.2, 2.4, { frame: WHITE, fw: 0.05, out: 0.02, depth: 0.6, bars: [0, 0], glass: UNLIT }); balcony(p, f, e, t, LOW + 0.45 + s * FLOOR, 2.2, 0.12, CONCRETE, STEEL); } continue; }
      // Two storeys at a time stand in one upright field, grey panels below each window
      for (const s of [0, 2]) {
        const y = LOW + 0.4 + s * FLOOR; f.block(...at(e, t), ...e.n, w + 0.12, y, y + 0.72, 0.02, PANEL); f.block(...at(e, t), ...e.n, w + 0.12, y + 2.5, y + FLOOR + 0.72, 0.02, PANEL);
        for (const q of [0, 1]) pane(p, f, e, t, y + 0.8 + q * FLOOR, w, 1.65, { bars: [w > 1 ? 1 : 0, 0] });
      }
    }
  });
  // Balconies on the northern end
  const end = edges(BENT).at(-1);
  for (let s = 0; s < 4; s++) { const y = LOW + 0.45 + s * FLOOR; balcony(p, f, end, end.len * 0.42, y, 3.4, 1.5, CONCRETE, STEEL); }
  // The storey set back behind a terrace, under a roof that stands out
  const back = p.grow(BENT, -1.5), W = edges(back);
  f.walls(back, TOP - 0.3, 23.5, SLATS);
  W.forEach((e, i) => { if (e.len > 3) { const n = Math.round(e.len / 3); for (let j = 0; j < n; j++) pane(p, f, e, (e.len * (j + 0.5)) / n, TOP, i % 3 ? 1.7 : 1, 2, { bars: [1, 0] }); } });
  p.prism(p.grow(BENT, -0.8), 23.5, 23.75, DARK, SHEET);
  p.prism(here([[1075.2, 2791], [1083, 2791], [1083, 2793.6], [1075.2, 2793.6]]), 23.5, 25.6, SHEET, SHEET);
  for (const [x, z] of here([[1085.5, 2757], [1085, 2773.5], [1086, 2808.5], [1088.5, 2815]])) p.box(0.8, 0.9, 0.8, VENT, x, 24.1, z);
  // A rail along the edge of the terrace
  for (const e of edges(p.grow(BENT, -0.12))) { p.limb([e.a[0], TOP + 0.75, e.a[1]], [e.b[0], TOP + 0.75, e.b[1]], 0.03, 0.03, STEEL, 4); p.limb([e.a[0], TOP, e.a[1]], [e.a[0], TOP + 0.75, e.a[1]], 0.02, 0.02, STEEL, 4); }
  // Below: pillars, one broad pier, the glazed ground floor in the south
  for (const v of PILLARS) p.cyl(0.45, 0.45, SOFT - foot, 12, CONCRETE, v[0], (SOFT + foot) / 2, v[1]);
  p.prism(PIER, foot, SOFT, CONCRETE, CONCRETE);
  p.prism(p.grow(BENT, -1.2), SOFT - 0.05, SOFT, SOFFIT, SOFFIT);
  f.walls(CLOSED, foot, SOFT, SMOKE);
  edges(CLOSED).forEach((e, i) => {
    if (i > 4 && i !== 12) return; // glass towards the street and round the entrance
    const n = Math.max(1, Math.round(e.len / 2.4));
    for (let j = 0; j < n; j++) {
      const t = (e.len * (j + 0.5)) / n, low = Math.max(-0.4, p.ground(...at(e, t, 0.5))) + 0.15;
      if (SOFT - low > 2.6) f.window(...at(e, t), ...e.n, low + (j === 1 && i === 12 ? 0 : 0.35), 2, Math.min(3.4, SOFT - low - 0.8), { frame: DARK, fw: 0.06, out: 0.02, depth: 0.12, bars: [1, 1], lit: 0.7 });
    }
  });
}

// ---- Gibraltargatan 84 to 92: a red crescent, white lower storeys in stretches; every other section stands 1.3 m higher

const INNER = [
  [[1102, 2849.7], [1106.7, 2850.6], [1111.6, 2851.9], [1116, 2853.2], [1121.2, 2855.2], [1127.5, 2858.2]],
  [[1127.5, 2858.2], [1132.8, 2861], [1137.7, 2864.2], [1143.4, 2868.5], [1147, 2871.6], [1150.5, 2875.1]],
  [[1150.5, 2875.1], [1154.5, 2879.4], [1157.9, 2883.7], [1161.7, 2889], [1165.7, 2895.7]],
  [[1165.7, 2895.7], [1168.8, 2902.2], [1170.8, 2907.1], [1172.4, 2911.7], [1174.1, 2918.3], [1175.2, 2923.9]],
  [[1175.2, 2923.9], [1176, 2930.2], [1176.3, 2936.2], [1176.2, 2942.5], [1175.7, 2948.8]],
  [[1175.7, 2948.8], [1174.8, 2955.2], [1173.6, 2960.6], [1171.7, 2967.2], [1169.1, 2973.8]],
];
const OUTER = [
  [[1106.4, 2836.7], [1112.6, 2838.1], [1119.8, 2840.3], [1127.2, 2843.1], [1133.4, 2846]],
  [[1133.4, 2846], [1139, 2849], [1144.1, 2852.2], [1148.8, 2855.7], [1153.5, 2859.5], [1159.4, 2864.6]],
  [[1159.4, 2864.6], [1163.8, 2869.6], [1167.4, 2873.8], [1171.6, 2879.5], [1175.1, 2884.9], [1177.9, 2889.9]],
  [[1177.9, 2889.9], [1180.7, 2895.6], [1182.8, 2900.4], [1184.7, 2905.9], [1186.6, 2912.2], [1188.1, 2919.5]],
  [[1188.1, 2919.5], [1189.1, 2924.8], [1189.6, 2931.2], [1189.9, 2938.6], [1189.7, 2944.9], [1189.1, 2950.9]],
  [[1189.1, 2950.9], [1188.4, 2955.9], [1187, 2962.2], [1185.2, 2969.2], [1183.2, 2974.8], [1180.7, 2981.1]],
];
const ARC = [1146, 2910], bow = from(ARC), CELLS_AT = [[0.18, 0.42], [0.1, 0.42], [0.08, 0.38], [0.08, 0.4], [0.2, 0.4], [0.08, 0.42]];

function crescent(p, f, drop) {
  const foot = -drop - 1;
  INNER.forEach((line, k) => {
    const inner = bow(line), outer = bow(OUTER[k]), ring = [...outer, ...[...inner].reverse()], y = k % 2 ? 17.6 : 16.3, W = edges(ring);
    W.forEach((e, i) => {
      const long = i < outer.length - 1 || (i > outer.length - 1 && i < ring.length - 1), yard = i >= outer.length;
      if (!long) { strip(f, e, 0, e.len, foot, y, RED); return; }
      const n = Math.max(1, Math.round(e.len / 2.9)), bay = e.len / n;
      strip(f, e, 0, e.len, foot, 0.9, CONCRETE);
      for (let j = 0; j < n; j++) {
        const t = bay * j, g = k * 31 + i * 5 + j, white = [3, 3, 2, 3, 0, 3, 3, 2][g % 8] * FLOOR, narrow = g % 3 !== 1;
        strip(f, e, t, t + bay, 0.9 + white, y, RED); if (white) strip(f, e, t, t + bay, 0.9, 0.9 + white, IVORY);
        for (let s = yard ? 0 : -3; s < 5; s++) {
          const sill = 1.7 + s * FLOOR + (s === 4 && k % 2 ? 0.35 : 0), tall = s < 3 ? 1.75 : 1.5;
          pane(p, f, e, t + bay * (narrow ? 0.36 : 0.5), sill, 1.35, tall, { frame: VENT });
          if (narrow && yard && s >= 0) pane(p, f, e, t + bay * 0.82, sill, 0.45, tall, { frame: VENT });
        }
      }
    });
    flat(p, f, ring, y + 0.12);
    cells(f, inner, outer, ...CELLS_AT[k], y + 0.2);
    // The top of a stairwell on every joint towards the woods
    if (k) { const [a, b] = [outer[0], outer[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = (s, d) => [a[0] + u[0] * s - u[1] * d, a[1] + u[1] * s + u[0] * d]; p.prism([q(-2.4, 1), q(2.4, 1), q(2.4, 5), q(-2.4, 5)], 16, 18.8, DARK, FELT); }
  });
}

// ---- The brick house in the south

const NORTH = [[1066.8, 3031.3], [1072.5, 3030], [1077.2, 3028.7], [1082.2, 3026.9], [1087.2, 3024.9], [1092.3, 3022.3], [1098.4, 3018.9], [1102.4, 3016.1], [1107.7, 3012.1], [1111.6, 3008.6], [1115.2, 3005.1], [1118.9, 3001], [1123.4, 2995.1]];
const SOUTH = [[1135.2, 3004.1], [1130.1, 3010.8], [1124.6, 3016.9], [1117.4, 3023.5], [1111.9, 3027.7], [1106.4, 3031.5], [1100.5, 3034.9], [1091, 3039.4], [1082.5, 3042.5], [1075.6, 3044.6], [1069.2, 3045.9]];
const ORCHARD = [1100, 3022];

function brickBow(p, f, drop) {
  const ring = from(ORCHARD)([...NORTH, ...SOUTH]), foot = -drop - 1;
  f.walls(ring, foot, 12, BRICK);
  for (const e of edges(ring)) {
    const n = Math.max(1, Math.round(e.len / 2.7));
    for (let j = 0; j < n; j++) for (let s = -2; s < 4; s++) pane(p, f, e, (e.len * (j + 0.5)) / n, 1.3 + s * 2.75, 1.4, 1.4, { frame: '#d9d7d0', bars: [1, 0] });
  }
  flat(p, f, ring, 12.1, { edge: '#5d6463' });
  for (const [x, z] of from(ORCHARD)([[1086, 3034.5], [1117, 3015]])) p.box(3.6, 1.6, 4.4, paint('#a9c4b7', 'enamel'), x, 12.9, z);
  for (const [x, z] of from(ORCHARD)([[1075, 3038], [1098, 3030], [1108, 3023.5], [1126, 3007]])) p.box(0.9, 0.9, 0.9, VENT, x, 12.5, z);
}

export default [
  { name: 'Emilsborg, Gibraltargatan 78', at: [1080, 2790], origin: MIDDLE, heading: 0, sea: 50, open: true, unplanted: true, solids: [CLOSED, PIER, ...PILLARS.map((v) => round(v))], roofs: [{ ring: BENT, under: SOFT, top: 25.6 }], build: house78 },
  { name: 'Emilsborg, Gibraltargatan 84-92', at: [1140, 2858], origin: ARC, heading: 0, sea: 58.5, build: crescent },
  { name: 'Emilsborg, the brick house', at: [1100, 3026], origin: ORCHARD, heading: 0, sea: 63, build: brickBow },
];
