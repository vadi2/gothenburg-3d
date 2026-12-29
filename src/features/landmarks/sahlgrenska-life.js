// The site of Sahlgrenska Life's first house in December 2026, between Per Dubbsgatan and the central block. The old hospital's houses here
// are gone (the city's base map has none left), work began in April 2026 and the house is to open in 2033. So: a pit with the first
// floor being cast. How far it has come, the cranes and the rig are guesses, see docs/reference/sahlgrenska-life.md. No signs or names.
// Huts, containers and heaps round it come from the map's building sites (terrain-yards.js), which keep off these solids.
import { paint } from '../../core/landmark-kit.js';
import { bars, container, core, crane, digger, fence, guard } from './halvon.js';
import { edges, rect } from './facade.js';
import { at } from './school-jarntorget.js';

const RAW = paint('#a9a69d', 'concrete'), FRESH = paint('#8e8c85', 'concrete'), SOIL = paint('#75695a', 'ochre'), RUST = paint('#54392e', 0), SHEET = paint('#6b4a3a', 0), PLY = paint('#b08d5b', 'wood'), DARK = paint('#242628', 0), YELLOW = paint('#d2a21f', 0), GREY = paint('#b9bcbb', 0), WHITE = paint('#d5d5d0', 0), TEAL = paint('#2f7f86', 0);
// Its corners follow the hospital's old roads, and leave room for the hill in the west.
const PIT = [[-36, -6], [-27, -21], [37, -21], [43.6, -13.2], [50, -8.4], [50, 15], [-36, 15]], SLAB = [[-34, -4], [-24, -19], [6, -19], [6, 13], [-34, 13]], NEXT = rect(6.2, 26, -19, 13); // the finished part of the floor, the part that waits for its concrete
const DIG = [30.5, -7]; // the digger
const TOP = 0.45; // of the slab, over the ground
/** Along the pavement of Per Dubbsgatan, with gaps where the site's traffic comes in; it ends before the cycle path. */
const STREET = [[[69.5, -21.8], [55.9, -26.8]], [[43.1, -61.7], [40.3, -70.5], [27.2, -72.9]]].flatMap((line) => line.slice(1).map((b, i) => [line[i], b]));
/** On the open floor west of the pit: containers (middle, length, width, colour), two floors of cabins, and piles of pipes (middle, length, how many in a layer). */
const BOXES = [[10, -35.5, 12.2, 2.45, '#2f6ea3'], [10, -38.4, 12.2, 2.45, '#2f6ea3'], [23.5, -36, 6.1, 2.45, '#8b8d8c'], [-9, -36.5, 6.1, 2.45, '#7d3b30']];
const CABINS = rect(-3, 13, -56, -48), PIPES = [[22.6, -44.5, 9, 6], [22.6, -49, 9, 5]];
const around = (x, z, l, w) => rect(x - l / 2, x + l / 2, z - w / 2, z + w / 2);
const strip = ([a, b], w = 0.2) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = ((b[1] - a[1]) / l) * w, z = (-(b[0] - a[0]) / l) * w; return [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]]; };

export default [{
  name: 'Sahlgrenska Life, building site', at: [-463, 2693], gone: [[-478, 2718]], origin: [-478, 2690], heading: 54.8, door: [0, 0], open: true, build: site,
  solids: [PIT, CABINS, ...BOXES.map(([x, z, l, w]) => around(x, z, l, w)), ...PIPES.map(([x, z, l, n]) => around(x, z, l, n * 0.6)), ...STREET.map((s) => strip(s))],
}];

/** Steel sheet piles driven side by side: a folded wall that stands a little out of the ground. */
function sheetPiles(p, f, a, b, ground) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1], u[0]], STEP = 0.35, count = Math.round(l / STEP);
  const point = (i) => { const d = i % 4 < 2 ? 0.17 : -0.17, t = (i * l) / count; return [a[0] + u[0] * t + n[0] * d, a[1] + u[1] * t + n[1] * d]; };
  for (let i = 0; i < count; i++) {
    const v = point(i), w = point(i + 1), k = Math.hypot(w[0] - v[0], w[1] - v[1]), out = [(w[1] - v[1]) / k, -(w[0] - v[0]) / k], g = ground(...v), y0 = g - 0.4, y1 = Math.max(1.15, g + 1.1) + ((i >> 2) % 3) * 0.06;
    for (const s of [1, -1]) f.quad(SHEET, [v[0], y0, v[1]], [w[0], y0, w[1]], [w[0], y1, w[1]], [v[0], y1, v[1]], [out[0] * s, 0, out[1] * s]);
  }
}

/** Piling rig: tracks, house, and a mast with its hammer, a pile hanging ready in it. */
function rig(p, x, z, g) {
  for (const s of [-1, 1]) { p.box(5.2, 0.9, 0.75, DARK, x, g + 0.5, z + s * 1.6); for (const u of [-2.6, 2.6]) p.limb([x + u, g + 0.5, z + s * 1.6 - 0.37], [x + u, g + 0.5, z + s * 1.6 + 0.37], 0.45, 0.45, DARK, 10); }
  p.box(5.4, 1.9, 3, TEAL, x - 0.7, g + 2.2, z); p.box(1.5, 1.9, 1.1, DARK, x + 1.6, g + 2.6, z + 1.2); p.box(1.6, 0.1, 1.2, TEAL, x + 1.6, g + 3.6, z + 1.2);
  const m = x + 4.1; for (const s of [-0.35, 0.35]) for (const d of [-0.3, 0.3]) p.limb([m + d, g + 0.3, z + s], [m + d, g + 21, z + s], 0.07, 0.07, TEAL, 4);
  for (let i = 0; i < 17; i++) for (const s of [-0.35, 0.35]) p.limb([m + (i % 2 ? 0.3 : -0.3), g + 0.3 + i * 1.2, z + s], [m + (i % 2 ? -0.3 : 0.3), g + 1.5 + i * 1.2, z + s], 0.035, 0.035, TEAL, 3);
  p.limb([x + 0.6, g + 3, z], [m - 0.3, g + 12, z], 0.13, 0.13, GREY, 6); p.box(1.3, 0.35, 1, TEAL, m, g + 21.1, z);
  p.box(0.27, 12.5, 0.27, RAW, m + 0.65, g + 6.6, z); p.box(0.75, 3.4, 0.75, DARK, m + 0.65, g + 14.6, z);
}

/** Offices of the site: five cabins on each of two floors, with a stair outside. */
function cabins(p, f, y0) {
  const [[x0, z0], , [, z1]] = CABINS;
  for (let i = 0; i < 5; i++) for (const y of [y0 + 0.2, y0 + 3]) {
    const r = rect(x0 + i * 3.2, x0 + i * 3.2 + 3.1, z0, z1), E = edges(r), pane = { frame: DARK, fw: 0.06, out: 0.03, bars: [1, 0], lit: 0.6 };
    f.walls(r, y, y + 2.7, WHITE); for (const h of [0, 2.55]) f.band(r, y + h, y + h + 0.16, 0.05, DARK); p.prism(r, y + 2.7, y + 2.74, DARK, GREY);
    f.window(...at(E[0], 1.55), ...E[0].n, y + 0.95, 1.8, 1.15, pane);
    if ((i + (y > y0 + 1)) % 2) f.window(...at(E[2], 1.55), ...E[2].n, y + 0.95, 1.4, 1.15, pane); else f.window(...at(E[2], 1.55), ...E[2].n, y + 0.12, 0.95, 2.1, { frame: DARK, bar: DARK, glass: DARK, door: true, fw: 0.06, out: 0.03 });
  }
  const x1 = x0 + 15.9, mid = (x0 + x1) / 2; p.box(15.9, 0.08, 1.3, GREY, mid, y0 + 3, z1 + 0.7);
  for (let x = x0; x <= x1; x += 2.6) p.limb([x, y0 - 0.3, z1 + 1.3], [x, y0 + 4.1, z1 + 1.3], 0.035, 0.035, GREY, 4);
  for (const h of [3.55, 4.1]) p.limb([x0, y0 + h, z1 + 1.3], [x1, y0 + h, z1 + 1.3], 0.03, 0.03, GREY, 4);
  for (let i = 0; i < 14; i++) p.box(0.28, 0.05, 1.2, GREY, x1 + i * 0.29, y0 + 2.9 - i * 0.21, z1 + 0.7);
}

function site(p, f) {
  const ground = p.ground, low = (x, z) => ground(x, z) - 0.3;
  // bare() takes four corners, the pit has more. No column in the big core, on the hill or in the crane's foot.
  p.bare(...rect(-36, 50, -21, 15));
  // The floor: cast to the west, then forms and iron, then the heads of the piles.
  p.prism(SLAB, -1.2, TOP, RAW, FRESH); guard(p, f, SLAB, TOP);
  for (let x = -31; x < 5; x += 7.2) for (const z of [-16, -8.5, 3.5, 10]) { if ((x > -24 && x < -9 && z > -11 && z < 6) || 15 * x + 10 * z < -530 || (x < -26 && z > 5)) continue; const up = x < -17; if (up) p.box(0.5, 3.4, 0.5, RAW, x, TOP + 1.7, z); bars(p, [x - 0.18, z], [x + 0.18, z], TOP + (up ? 3.4 : 0), 1.1, 0.12); }
  core(p, f, -23, -12, -7, 2, 9.5, true); core(p, f, -2, 4, 4, 11, 5.6, false);
  p.prism(NEXT, -1.2, 0.12, PLY, SOIL); for (const z of [-19, 13]) p.box(19.8, 0.7, 0.08, PLY, 16.1, 0.3, z); p.box(0.08, 0.7, 32, PLY, 26, 0.3, -3);
  for (const y of [0.2, 0.42]) { for (let x = 6.6; x < 26; x += 0.6) p.limb([x, y, -18.8], [x, y, 12.8], 0.014, 0.014, RUST, 3); for (let z = -18.7; z < 13; z += 0.6) p.limb([6.4, y + 0.03, z], [25.8, y + 0.03, z], 0.014, 0.014, RUST, 3); }
  for (let x = 28.5; x < 49; x += 2.9) for (let z = -18.5; z < 14; z += 3.1) { if (Math.hypot(x - 39, z - 4) < 6.5 || Math.hypot(x - DIG[0], z - DIG[1]) < 4 || (x > 35 && z > 9) || x - z > 54) continue; const g = low(x, z), h = 0.7 + ((x * 7 + z * 3) % 1 + 1) % 1 * 0.9; p.box(0.27, h + 0.3, 0.27, RAW, x, g + (h + 0.3) / 2, z); }
  for (const [x, z, n] of [[43, 10.6, 6], [43, 12.9, 4]]) for (let i = 0; i < n; i++) p.box(12, 0.27, 0.27, RAW, x, ground(x, z) + 0.3 + (i >> 1) * 0.42, z + (i % 2) * 0.5); // piles that wait
  rig(p, 37, 4, ground(37, 4)); digger(p, ...DIG, ground(...DIG));

  // Steel round the pit towards the street and the east, a fence on the other sides.
  for (let i = 1; i < 5; i++) sheetPiles(p, f, PIT[i], PIT[i + 1], low);
  for (const [i, k] of [[5, 6], [6, 0], [0, 1]]) fence(p, f, PIT[i], PIT[k], ground);
  for (const [a, b] of STREET) fence(p, f, a, b, ground);
  for (const b of BOXES) container(p, f, ...b, ground(b[0], b[1]) - 0.05);
  container(p, f, 10, -35.5, 12.2, 2.45, '#3d5f78', ground(10, -35.5) + 2.6);
  cabins(p, f, ground(5, -52)); for (const [x, z, l, n] of PIPES) for (let k = 0; k < 3; k++) for (let j = 0; j < n - k; j++) { const y = ground(x, z) + 0.3 + k * 0.5, q = z + (j - (n - k - 1) / 2) * 0.58; p.limb([x - l / 2, y, q], [x + l / 2, y, q], 0.28, 0.28, RUST, 10); }
  crane(p, 9.5, -15.5, 52, 48, 160, YELLOW); crane(p, -30, 8.5, 41, 40, -35, GREY);
}
