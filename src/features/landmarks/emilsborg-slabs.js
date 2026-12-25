// Emilsborg, homes for students on Gibraltargatan: the brick slabs of 1963 and the dark house of about 2022 that joins two of them over the road (T53). Outlines, roofs and the height over the road:
// the city's survey. Fronts, spiral stairs and pillars: photos on the owner's pages. Guesses: the fronts of number 96 but for its grey northern end, the eastern fronts, which stairs stand in the south,
// where the pillars stand, the room at the southern end.
// See docs/reference/emilsborg.md.
import { paint } from '../../core/landmark-kit.js';
import { rect } from './facade.js';
import { DARK, at, edges, flat, from, pane, spiral, strip } from '../../landmarks/emilsborg-parts.js';

const BRICK = paint('#8a6352', 'brick'), SAND = paint('#c6b196', 'enamel'), SHEET = paint('#a3aaae', 'enamel'), STONE = paint('#6e6a66', 'granite'), METAL = paint('#46443f', 'enamel'), PALE = paint('#cdbb9f', 'enamel'), STEEL = paint('#b9bcbc', 'enamel');
const GREY = paint('#98948d', 'brick'), MINT = paint('#a9c4b7', 'enamel'), DOOR = paint('#3d3f40', 'wood');
const ORIGIN = [1077, 2898], here = from(ORIGIN), FLOOR = 2.95;

const HOUSE_82B = here([[1071.5, 2844.1], [1075.2, 2843.6], [1074.7, 2840.1], [1084.1, 2838.8], [1089.8, 2882.6], [1086.6, 2883.1], [1087.1, 2887.2], [1077.4, 2888.5]]);
const HOUSE_94 = here([[1065.1, 2914.1], [1068.9, 2913.5], [1068.4, 2909.9], [1077.5, 2908.7], [1083.4, 2952.4], [1080.2, 2952.8], [1080.7, 2957], [1070.8, 2958.3]]);
const BRIDGE = here([[1068.7, 2889.3], [1084.7, 2887.5], [1087.3, 2907.5], [1071.3, 2909.5]]);
const ROOM = here([[1072, 2904.2], [1086.2, 2902.4], [1086.8, 2907.5], [1072.6, 2909.3]]), POSTS = here([[1070.2, 2891.2], [1071.5, 2901.6], [1084.2, 2889.4], [1085.4, 2899.4]]);
const UNDER = 10.7, ROOF = 29; // of the house over the road

/** A long front: piers of brick between strips with the windows, under a storey of grey sheet with bands of windows. `y1`: where the brick ends. */
function front(p, f, e, y0, y1, top, wall) {
  const n = Math.round((e.len - 1.6) / 2.3), bay = (e.len - 1.6) / n, floors = Math.round(y1 / FLOOR);
  strip(f, e, 0, 0.8, y0, y1, wall); strip(f, e, e.len - 0.8, e.len, y0, y1, wall);
  const inside = { ...e, a: at(e, 0, -0.08), b: at(e, e.len, -0.08) }; // the plane of the windows
  for (let i = 0; i < n; i++) {
    const t = 0.8 + bay * i, w = i % 2 ? 0.55 : 1.25, side = (bay - w) / 2;
    strip(f, e, t, t + side, y0, y1, wall); strip(f, e, t + bay - side, t + bay, y0, y1, wall); strip(f, e, t + side, t + bay - side, y0, y1, SAND, -0.08);
    for (const [u, s] of [[t + side, 1], [t + bay - side, -1]]) { const a = at(e, u), b = at(e, u, -0.08), d = [(e.b[0] - e.a[0]) / e.len * s, 0, (e.b[1] - e.a[1]) / e.len * s]; f.quad(wall, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], d); }
    for (let s = 0; s < floors; s++) pane(p, f, inside, t + bay / 2, 0.75 + (s * y1) / floors, w - 0.1, 2, { depth: 0.08 });
  }
  if (top <= y1) return;
  strip(f, e, 0, e.len, y1, top, SHEET);
  const m = Math.round(e.len / 6.5);
  for (let i = 0; i < m; i++) pane(p, f, e, (e.len * (i + 0.5)) / m, y1 + 0.75, 3.9, 1.45, { bars: [3, 0] });
}

/** A slab whose walls `long` are its fronts; the others are bare brick. `stairs`: places of spiral stairs in its notched corners. */
function slab(p, f, ring, long, y1, top, wall, foot, stairs) {
  edges(ring).forEach((e, i) => { if (long.includes(i)) front(p, f, e, foot, y1, top, wall); else strip(f, e, 0, e.len, foot, top, wall); });
  flat(p, f, ring, top + 0.1, { edge: '#6f756f' });
  for (const s of stairs) spiral(p, s, Math.max(-1, p.ground(...s)), y1, STEEL);
}

/** Rooms for machines along the middle of a roof, `spots`: [x, z], each `l` long along the slab. */
const rooms = (p, spots, l, y) => { for (const [x, z] of spots) p.box(4.6, 2.2, l, MINT, x, y + 1, z); };

function pair(p, f, drop) {
  const foot = -drop - 1;
  slab(p, f, HOUSE_82B, [3, 7], 24, 27.2, BRICK, foot, here([[1073.3, 2841.9], [1088.4, 2884.9]]));
  slab(p, f, HOUSE_94, [3, 7], 24.3, 27.5, BRICK, foot, here([[1066.8, 2912], [1082.1, 2954.6]]));
  rooms(p, here([[1083.5, 2866.5]]), 8, 27.2); rooms(p, here([[1076.5, 2936]]), 10, 27.5);
}

/** The house over the road, open below but for its pillars and the room with the door. */
function emilsbro(p, f, drop) {
  const foot = -drop - 1;
  f.walls(BRIDGE, UNDER + 1.2, ROOF, STONE); f.walls(BRIDGE, UNDER, UNDER + 1.2, METAL);
  p.prism(p.grow(BRIDGE, -0.05), UNDER, UNDER + 0.05, PALE, PALE);
  const W = edges(BRIDGE);
  for (const i of [1, 3]) for (let s = 0; s < 6; s++) for (let j = 0; j < 8; j++) pane(p, f, W[i], (W[i].len * (j + 0.5)) / 8, UNDER + 1.9 + s * 2.78, 0.95, 1.55);
  for (const [i, ts] of [[0, [2, 4.6, 7]], [2, [W[2].len - 1.6, W[2].len - 4]]]) for (let s = 0; s < 6; s++) for (const t of ts) pane(p, f, W[i], t, UNDER + 1.9 + s * 2.78, 0.6, 1.55);
  flat(p, f, BRIDGE, ROOF + 0.1, { edge: METAL });
  p.prism(ROOM, foot, UNDER + 0.02, PALE, PALE);
  const [passage, , , street] = edges(ROOM);
  for (const y of [3.6, 6.8]) for (const t of [2.5, 6, 9.5]) f.window(...at(passage, t), ...passage.n, y, 1.9, 2.2, { frame: DARK, fw: 0.06, out: 0.02, bars: [1, 0], depth: 0.1, lit: 0.9 });
  const low = p.ground(...at(street, 2.6, 0.6)) + 0.1;
  f.window(...at(street, 2.6), ...street.n, low, 1.7, 2.3, { glass: DOOR, door: true, panes: true, frame: DARK, fw: 0.08, bars: [1, 1] });
  for (const [x, z] of POSTS) p.cyl(0.42, 0.42, UNDER - foot, 12, STEEL, x, (UNDER + foot) / 2, z);
}

const SOUTH = [1051, 2995], HOUSE_96 = from(SOUTH)([[1043.5, 2971.8], [1054.5, 2970.3], [1060.6, 3017.5], [1050.9, 3018.7], [1050.4, 3015.1], [1045.9, 3015.7], [1040.7, 2975.9], [1044, 2975.5]]);

function house96(p, f, drop) {
  const foot = -drop - 1;
  slab(p, f, HOUSE_96, [1, 5], 22.7, 22.7, GREY, foot, []);
  const end = edges(HOUSE_96)[0];
  for (let s = 0; s < 8; s++) pane(p, f, end, end.len / 2, 0.75 + (s * 22.7) / 8, 1.3, 1.9);
  rooms(p, from(SOUTH)([[1049.5, 2992], [1052.3, 3012.5]]), 9, 22.7);
}

const post = ([x, z]) => rect(x - 0.45, x + 0.45, z - 0.45, z + 0.45);
export default [
  { name: 'Emilsborg, Gibraltargatan 82 and 94', at: [1079, 2866], also: [[1073, 2935]], origin: ORIGIN, heading: 0, sea: 59, build: pair },
  { name: 'Emilsbro, Gibraltargatan 82 A', at: [1072, 2898], origin: ORIGIN, heading: 0, sea: 59, open: true, unplanted: true, solids: [ROOM, ...POSTS.map(post)], roofs: [{ ring: BRIDGE, under: UNDER, top: ROOF }], build: emilsbro },
  { name: 'Emilsborg, Gibraltargatan 96', at: [1051, 2995], origin: SOUTH, heading: 0, sea: 65, build: house96 },
];
