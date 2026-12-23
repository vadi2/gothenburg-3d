// Röhsska museet on Vasagatan, Hvitfeldtska gymnasiet on its hill, and Gathenhielmska huset by Stigbergstorget.
// Outlines come from the map data. Heights, storeys, window rows, roof shapes, portals and colours are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step'), metal = (hex) => paint(hex, 'copper');
const HAND = brick('#836154'), HAND_LIGHT = brick('#8f6d5e'), HAND_DARK = brick('#62483f'), PALE = stone('#b3aa9a'), PAN = paint('#86503f', 'tile'), LION = paint('#c9c3b4', 0), PUTTY = paint('#d8cfbc', 0);
const SCHOOL = brick('#8d6757'), SCHOOL_DARK = brick('#6d4f45'), SAND = stone('#bcb09a'), SCHOOL_TILE = paint('#7a4537', 'tile'), VERDIGRIS = metal('#83b0a0');
const TIMBER = paint('#cdc4ad', 0), JOINT = paint('#a79e88', 0), CARVED = paint('#e6dfcd', 0), MANSARD = paint('#8c5443', 'tile'), GREEN_DOOR = paint('#3b4a3e', 'wood'), GREEN_BAR = paint('#516354', 'wood');
const OAK = paint('#46301f', 'wood'), OAK_BAR = paint('#654630', 'wood'), IRON = paint('#24272a', 0), LAMP = paint('#d2bb88', 'paneLit');

const LIONS = [-4.3, 4.3];
export default [
  { name: 'Röhsska museet', at: [395, 811], origin: [391, 805], heading: -142.2, door: [0.8, 3], solids: LIONS.map((x) => rect(x + 0.8 - 0.55, x + 0.8 + 0.55, 1.2, 2.9)), build: designMuseum },
  { name: 'Hvitfeldtska gymnasiet', at: [449, 1246], origin: [449, 1251], heading: 25, door: [0, 2.5], build: school },
  { name: 'Gathenhielmska huset', at: [-1944.5, 960.6], origin: [-1944.5, 960.6], heading: -163.2, door: [0, 8.5], build: captainsHouse },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
const lantern = (p, x, y, z, nz = 1) => { p.limb([x, y + 0.42, z], [x, y + 0.42, z + 0.5 * nz], 0.03, 0.03, IRON, 5); p.box(0.26, 0.44, 0.26, LAMP, x, y + 0.1, z + 0.5 * nz); p.box(0.36, 0.08, 0.36, IRON, x, y + 0.36, z + 0.5 * nz); };
/** Corbel table: small bricks on end under the eaves. */
const corbels = (f, e, y, hex, step = 0.62) => { const n = Math.round(e.len / step); for (let i = 0; i < n; i++) f.block(...at(e, ((i + 0.5) * e.len) / n), ...e.n, 0.26, y, y + 0.42, 0.17, hex); };

/** A seated stone lion on a plinth, looking along +z. */
function lion(p, f, x, z, y, s) {
  const L = (a, b) => [x + a[0] * s, y + a[1], z + a[2]].concat(b ?? []);
  p.box(0.95, 0.9 + 1.2, 1.5, C.granite, x, y + 0.9 - 1.05, z); p.box(1.08, 0.12, 1.62, PALE, x, y + 0.96, z);
  const Y = 1.02, q = (a, b, r0, r1) => p.limb(L([a[0], a[1] + Y, a[2]]), L([b[0], b[1] + Y, b[2]]), r0, r1, LION, 9);
  q([0, 0.3, -0.42], [0, 0.95, 0.12], 0.34, 0.27); // back
  for (const k of [-1, 1]) { q([k * 0.17, 0.85, 0.18], [k * 0.19, 0.04, 0.42], 0.12, 0.09); q([k * 0.19, 0.06, 0.38], [k * 0.19, 0.06, 0.6], 0.1, 0.09); q([k * 0.26, 0.24, -0.42], [k * 0.28, 0.09, 0.12], 0.23, 0.1); }
  p.ball(0.36, LION, ...L([0, Y + 1.12, 0.12])); p.ball(0.25, LION, ...L([0.03, Y + 1.2, 0.36])); q([0.03, 1.2, 0.44], [0.03, 1.18, 0.68], 0.17, 0.15); q([0.03, 1.02, 0.44], [0.03, 0.99, 0.63], 0.13, 0.1); // mane, head, upper and lower jaw
  p.box(0.2, 0.06, 0.2, IRON, ...L([0.03, Y + 1.07, 0.56])); p.ball(0.06, LION, ...L([0.03, Y + 1.31, 0.68])); for (const k of [-1, 1]) { p.ball(0.075, LION, ...L([0.03 + k * 0.13, Y + 1.38, 0.5])); p.ball(0.03, IRON, ...L([0.03 + k * 0.13, Y + 1.36, 0.57])); }
  for (let i = 0; i < 11; i++) { const a = -0.75 + (i / 10) * 4.64; p.ball(0.12, LION, ...L([0.02 + Math.cos(a) * 0.35, Y + 1.14 + Math.sin(a) * 0.35, 0.27])); if (i % 2) p.ball(0.13, LION, ...L([Math.cos(a) * 0.36, Y + 1.08 + Math.sin(a) * 0.34, 0.02])); } // curls
  p.ball(0.11, LION, ...L([0, Y + 0.72, 0.42])); // bell on the chest
  for (const k of [-1, 1]) p.ball(0.07, LION, ...L([k * 0.3, Y + 1.42, 0.36]));
  q([0, 0.12, -0.66], [0.1, 0.75, -0.72], 0.06, 0.1);
}

/** Röhsska museet, 1916: a long wall of dark handmade brick under a steep tiled roof, with a stone portal between two lions. */
function designMuseum(p, f, drop) {
  const ring = [[27.85, 0.8], [27.9, -15.7], [19.8, -15.7], [19.7, -17.6], [4, -17.6], [4, -23.8], [-5.7, -23.8], [-5.7, -17.8], [-18.1, -17.8], [-18, -28.7], [-10.75, -28.7], [-10.7, -37.5], [-26.35, -37.5], [-26.3, 0.8]];
  const EAVE = 12.6, all = edges(ring), east = all[0], front = all[13], west = all[12], Z = 0.8, M = 0.8;
  const w = { frame: PUTTY, fw: 0.1, out: 0.04, lit: 0.45 };
  f.band(ring, -drop, 1.3, 0.14, C.granite); f.walls(ring, 1.3, EAVE, HAND); f.band(ring, 5.55, 5.8, 0.09, HAND_DARK); f.band(ring, EAVE - 0.4, EAVE, 0.3, HAND_DARK);
  // Roofs: along the street, over the wing on the side street, and over the bay in the yard.
  f.hip(-26.3, 27.85, -17.6, 0.8, EAVE, 21.4, PAN, { over: 0.55, end: 0, wall: HAND }); f.hip(-26.35, -10.7, -37.5, -8, EAVE, 19.6, PAN, { over: 0.5, end: 0, wall: HAND }); f.hip(-5.7, 4, -23.8, -10, EAVE, 16.8, PAN, { over: 0.4, end: 0, wall: HAND });
  // Parapets on the gables, stepped at the shoulders, and a skylight along the ridge for the top gallery.
  for (const [x, n] of [[27.85, 1], [-26.3, -1]]) {
    const y = (z) => EAVE + (1 - Math.abs(z + 8.4) / 9.2) * 8.8;
    for (const s of [-1, 1]) { const a = -8.4 + s * 9.75, P = (z, h, d) => [x + n * d, h, z]; f.quad(HAND_DARK, P(a, EAVE - 0.1, 0.12), P(-8.4, 21.7, 0.12), P(-8.4, 22.3, 0.12), P(a, EAVE + 0.5, 0.12), [n, 0, 0]); f.quad(PALE, P(a, EAVE + 0.5, 0.62), P(-8.4, 22.3, 0.62), P(-8.4, 22.3, -0.25), P(a, EAVE + 0.5, -0.25), [0, 1, 0]); f.quad(HAND_DARK, P(a, EAVE - 0.1, -0.25), P(-8.4, 21.7, -0.25), P(-8.4, 22.3, -0.25), P(a, EAVE + 0.5, -0.25), [-n, 0, 0]); f.quad(HAND_DARK, P(a, EAVE - 0.1, 0.12), P(-8.4, 21.7, 0.12), P(-8.4, 21.7, 0.62), P(a, EAVE - 0.1, 0.62), [0, -1, 0]); f.quad(PALE, P(a, EAVE - 0.1, 0.62), P(-8.4, 21.7, 0.62), P(-8.4, 22.3, 0.62), P(a, EAVE + 0.5, 0.62), [n, 0, 0]); }
    for (const [z, h, H] of [[-11.4, 13.9, 1.6], [-5.4, 13.9, 1.6], [-8.4, 13.9, 1.9], [-8.4, 17.4, 1.5]]) if (y(z) > h + H) f.window(x, z, n, 0, h, 0.95, H, { ...w, arch: true, bars: [1, 2] });
  }
  for (const s of [-1, 1]) f.quad(paint('#51626a', 'pane'), [-16, 20.05, -8.4 + s * 1.75], [18, 20.05, -8.4 + s * 1.75], [18, 21.5, -8.4 + s * 0.2], [-16, 21.5, -8.4 + s * 0.2], [0, 1, s]);
  for (let x = -16; x <= 18; x += 2) for (const s of [-1, 1]) f.quad(VERDIGRIS, [x - 0.05, 20.1, -8.4 + s * 1.78], [x + 0.05, 20.1, -8.4 + s * 1.78], [x + 0.05, 21.56, -8.4 + s * 0.2], [x - 0.05, 21.56, -8.4 + s * 0.2], [0, 1, s]);
  // Street front: thirteen bays, small windows below and tall arched ones in shallow niches above.
  const mid = 6, bay = (e, n, i, m) => m + ((e.len - 2 * m) * (i + 0.5)) / n;
  for (const [e, n] of [[front, 13], [west, 9], [east, 4]]) {
    if (e !== east) f.row(e, n, -1.5, 1.1, 1.1, { ...w, fw: 0.16, bars: [1, 1], margin: 0.9, proud: 0.14, lit: 0.2, skip: (i) => e === front && i > 3 }); // cellar windows at the low end of the street
    f.row(e, n, 2.6, 1.35, 1.8, { ...w, bars: [2, 3], margin: 0.9, sill: 0.12, skip: (i) => e === front && i === mid });
    f.row(e, n, 6.9, 1.45, 3.7, { ...w, arch: true, bars: [2, 5], margin: 0.9, sill: 0.12 }); corbels(f, e, EAVE - 0.82, HAND_DARK);
    const step = (e.len - 1.8) / n;
    for (let i = 0; i <= n; i++) f.block(...at(e, 0.9 + step * i), ...e.n, i === 0 || i === n ? 1.4 : 0.95, 5.8, EAVE - 0.82, 0.2, HAND_LIGHT); // piers between the niches
    for (let i = 1; i < n; i++) { const [x, z] = at(e, 0.9 + step * i); f.block(x, z, ...e.n, 0.07, 4.35, 5.25, 0.05, IRON); } // wall anchors
    f.drain(e, 0.25, -drop, EAVE - 0.4, { out: 0.16 }); f.drain(e, e.len - 0.25, -drop, EAVE - 0.4, { out: 0.16 });
  }
  for (const i of [2, 4, 5, 6, 8, 10]) if (all[i].len > 5) for (const [y, h] of [[2.2, 1.8], [7.2, 2.6]]) f.row(all[i], Math.max(1, Math.round(all[i].len / 4)), y, 1.2, h, { ...w, bars: [1, 3], lit: 0.25 });
  // Portal: a deep round arch in cut stone, a carved field above it, lanterns, and the lions.
  f.block(M, Z, 0, 1, 4.1, -drop, 5.5, 0.32, PALE); f.block(M, Z, 0, 1, 4.6, 5.5, 5.82, 0.55, PALE); f.block(M, Z, 0, 1, 2.6, 5.82, 7.0, 0.3, PALE); f.block(M, Z, 0, 1, 2.9, 7.0, 7.2, 0.42, PALE);
  for (const s of [-1, 0, 1]) p.disc(0.34, HAND_DARK, M + s * 0.8, 6.42, Z, 0, 1, 0.32); for (const s of [-1, 0, 1]) p.disc(0.2, PALE, M + s * 0.8, 6.42, Z, 0, 1, 0.36);
  f.window(M, Z + 0.32, 0, 1, 0.45, 2.1, 3.9, { arch: true, glass: OAK, frame: C.granite, fw: 0.42, out: 0.12, bars: [1, 1], bar: OAK_BAR, depth: 0.4 });
  p.steps(M, Z + 0.4, 0, 1, 4.1, 0.45, 1.1); for (const s of [-1, 1]) lantern(p, M + s * 2.6, 3.3, Z + 0.1);
  for (const [i, x] of LIONS.entries()) lion(p, f, M + x, 2.05, 0, i ? 1 : -1);
  for (const [x, z] of [[-20, -12], [10, -13], [-15, -30]]) f.chimney(x, z, 14, z < -20 ? 21.4 : 22.6, 1.9, 1.1, HAND_DARK);
}

/** Hvitfeldtska gymnasiet, about 1919: a brick school as large as a castle, wings with gables round a yard on the hill. */
function school(p, f, drop) {
  const ring = [[-41, -30.1], [-30, -30.1], [-30, -12.2], [-10.4, -12.2], [-10.4, -37.5], [11.1, -37.5], [11.1, -12.2], [30.4, -12.2], [30.4, -21.8], [40.7, -21.8], [40.7, 18.3], [30.4, 18.3], [30.4, -0.1], [-29.6, -0.1], [-29.6, 53.7], [-45.5, 53.7], [-45.5, 4.6], [-41, 4.6]];
  const EAVE = 16, R = 23.2, all = edges(ring), w = { frame: SAND, fw: 0.15, bars: [2, 2], bar: C.trim, lit: 0.4 };
  f.band(ring, -drop, 1.1, 0.18, C.granite); f.walls(ring, 1.1, EAVE, SCHOOL); f.band(ring, 4.55, 4.85, 0.14, SAND); f.band(ring, 12.35, 12.55, 0.08, SCHOOL_DARK); f.band(ring, EAVE - 0.45, EAVE, 0.42, SAND);
  const roof = (r, y, end) => f.hip(...r, EAVE, y, SCHOOL_TILE, { over: 0.55, end, wall: SCHOOL });
  roof([-41, 40.7, -12.2, -0.1], R, 6); roof([-10.4, 11.1, -37.5, -6.15], R, 0); roof([-41, -29.6, -30.1, 9], R - 0.3, 0); roof([-45.5, -29.6, 4.6, 53.7], R + 0.6, 0); roof([30.4, 40.7, -21.8, 18.3], R - 0.5, 0);
  all.forEach((e, i) => {
    if (e.len < 5) return;
    const n = Math.max(1, Math.round((e.len - 1.2) / 3.9)), m = 0.8, yard = i === 12, skip = yard ? (k) => Math.abs(k - (n - 1) / 2) < 1.2 : undefined;
    f.row(e, n, 1.75, 1.75, 2.1, { ...w, bars: [2, 1], margin: m, skip }); f.row(e, n, 5.5, 1.85, 2.7, { ...w, margin: m, skip, sill: 0.16 }); f.row(e, n, 9.2, 1.85, 2.5, { ...w, margin: m, skip, sill: 0.16 }); f.row(e, n, 13, 1.6, 1.9, { ...w, margin: m, skip, bars: [2, 1] });
    if (i < 8 && drop > 2.6) f.row(e, n, -1.9, 1.3, 1.5, { ...w, fw: 0.2, bars: [1, 1], margin: m, proud: 0.18, lit: 0.25 }); // the ground falls away to the north: a basement shows
    const step = (e.len - 2 * m) / n; // flat brick piers through the upper storeys
    for (let k = 0; k <= n; k++) if (!skip || !(skip(k) && skip(k - 1))) f.block(...at(e, Math.min(e.len - 0.5, Math.max(0.5, m + step * k))), ...e.n, 0.8, 4.85, EAVE - 0.45, 0.16, SCHOOL);
    if (e.len > 14) f.drains(e, 1.3, -drop, EAVE - 0.45, { out: 0.18 });
  });
  // Gables: a tall arched window, two small ones, and a stone cap.
  for (const [x, z, nz, y] of [[0.35, -37.5, -1, R], [-37.55, 53.7, 1, R + 0.6], [35.55, 18.3, 1, R - 0.5], [35.55, -21.8, -1, R - 0.5], [-35.5, -30.1, -1, R - 0.3]]) {
    const big = x < 1 && x > -38 && x !== -35.5; f.window(x, z, 0, nz, EAVE + 0.9, 1.3, 2.9, { ...w, arch: true, bars: [1, 2] });
    if (big) for (const s of [-1, 1]) f.window(x + s * 2.7, z, 0, nz, EAVE + 0.9, 0.95, 1.6, { ...w, arch: true, bars: [1, 1] });
    p.box(0.7, 0.9, 0.7, SAND, x, y + 0.45, z + nz * 0.2); p.ball(0.34, SAND, x, y + 1.15, z + nz * 0.2);
  }
  // The main door in the yard: a gabled front in stone and brick, three storeys of tall windows, and a clock.
  { const Z = 0.75, H = 6.2, F = rect(0.4 - H, 0.4 + H, -3, Z), e = edges(F)[2], TOP = 17.6, X = 0.4;
    f.band(F, -drop, 1.1, 0.18, C.granite); f.walls(F, 1.1, TOP, SCHOOL); f.band(F, 4.95, 5.25, 0.16, SAND); f.band(F, TOP - 0.4, TOP, 0.35, SAND);
    f.pediment(X, Z, 0, 1, H * 2, TOP, 5, 9, SCHOOL, SAND, SCHOOL_TILE, 0.45); f.clock(X, Z, 0, 1, TOP + 1.8, 0.95);
    f.row(e, 3, 6, 2, 6.6, { ...w, arch: true, bars: [2, 6], margin: 0.9, lit: 0.8 }); f.row(e, 3, 13.7, 1.6, 2, { ...w, bars: [2, 1], margin: 0.9 });
    for (const t of [0.5, 4.35, e.len - 4.35, e.len - 0.5]) f.pilaster(e, t, 5.25, TOP - 0.4, 0.75, 0.22, SAND);
    for (const s of [-1, 1]) f.window(X + s * 4.2, Z, 0, 1, 1.9, 1.2, 2, { ...w, bars: [1, 1] });
    f.block(X, Z, 0, 1, 4.6, -drop, 4.7, 0.3, SAND); f.block(X, Z, 0, 1, 5.2, 4.7, 5, 0.75, SAND);
    f.window(X, Z + 0.3, 0, 1, 0.75, 2.5, 3.5, { arch: true, glass: OAK, frame: C.granite, fw: 0.36, out: 0.12, bars: [1, 1], bar: OAK_BAR, depth: 0.35 }); p.steps(X, Z + 0.4, 0, 1, 5, 0.75, 1.6);
    for (const s of [-1, 1]) lantern(p, X + s * 1.95, 2.9, Z + 0.3); }
  // A copper lantern on the ridge.
  { const X = 0.4, z = -6.15, oct = (r) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2; return [X + Math.cos(a) * r, z + Math.sin(a) * r]; });
    p.box(3.6, 3, 3.6, VERDIGRIS, X, R + 0.4, z); f.band(rect(X - 1.8, X + 1.8, z - 1.8, z + 1.8), R + 1.7, R + 1.95, 0.25, VERDIGRIS);
    const O = oct(1.35); for (const e of edges(O)) f.window((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, ...e.n, R + 2.3, 0.6, 1.8, { frame: VERDIGRIS, fw: 0.16, bars: [0, 2], arch: true, lit: 1, sill: 0, depth: 0.05 });
    f.walls(O, R + 1.9, R + 4.7, VERDIGRIS); f.band(O, R + 4.6, R + 4.85, 0.25, VERDIGRIS);
    p.lathe([[1.6, 0], [1.45, 0.5], [0.95, 1.1], [0.42, 1.6], [0.3, 2.2], [0.12, 3], [0.05, 4.4]].map(([r, y]) => [r, y]), 12, VERDIGRIS, X, R + 4.85, z); p.ball(0.2, C.gold, X, R + 9.1, z); }
  for (const [x, z] of [[-20, -8.5], [20, -8.5], [-37.5, 20], [-37.5, 40]]) f.chimney(x, z, 18, 25.6, 2, 1.1, SCHOOL_DARK);
}

/** Gathenhielmska huset, 1740s: a timber house dressed up as a stone one, with painted joints, pilasters and a high broken roof. */
function captainsHouse(p, f, drop) {
  const A = 11.4, B = 6.05, R = rect(-A, A, -B, B), EAVE = 8, BASE = 0.85, [back, right, front, left] = edges(R);
  const w = { frame: CARVED, fw: 0.17, bars: [1, 3], bar: CARVED, sill: 0.14, lit: 0.45 };
  f.band(R, -drop, BASE, 0.12, C.granite); f.walls(R, BASE, EAVE, TIMBER); f.band(R, 4.3, 4.52, 0.1, CARVED); f.band(R, EAVE - 0.75, EAVE - 0.62, 0.08, CARVED); f.band(R, EAVE - 0.32, EAVE, 0.45, CARVED);
  // Boards cut to look like blocks of stone: level joints all round, upright ones in the piers between the windows.
  const rows = []; for (let y = BASE + 0.42; y < EAVE - 0.8; y += 0.46) if (Math.abs(y - 4.4) > 0.2) rows.push(y);
  for (const y of rows) f.walls(p.grow(R, 0.012), y - 0.016, y + 0.016, JOINT);
  for (const [e, n] of [[front, 9], [back, 9], [right, 4], [left, 4]]) {
    const m = 0.9, step = (e.len - 2 * m) / n, mid = e === front || e === back ? 4 : -1;
    f.row(e, n, 1.55, 1.15, 2.05, { ...w, margin: m, skip: (i) => i === mid }); f.row(e, n, 5, 1.15, 2, { ...w, margin: m });
    for (let k = 0; k <= n; k++) for (const [j, y] of rows.entries()) { const t = Math.min(e.len - 0.75, Math.max(0.75, m + step * k)) + (j % 2 ? 0.17 : -0.17); const [x, z] = at(e, t), dx = e.n[1] * 0.014, dz = -e.n[0] * 0.014, X = x + e.n[0] * 0.012, Z = z + e.n[1] * 0.012; f.quad(JOINT, [X - dx, y, Z - dz], [X + dx, y, Z + dz], [X + dx, y + 0.44, Z + dz], [X - dx, y + 0.44, Z - dz], [e.n[0], 0, e.n[1]]); }
    for (const t of [0.33, e.len - 0.33]) f.pilaster(e, t, BASE, EAVE - 0.75, 0.55, 0.12, CARVED);
    if (mid === 4) for (const t of [m + step * 4, m + step * 5]) f.pilaster(e, t, BASE, EAVE - 0.75, 0.45, 0.12, CARVED);
    for (let i = 0, k = Math.round(e.len / 0.5); i < k; i++) f.block(...at(e, ((i + 0.5) * e.len) / k), ...e.n, 0.18, EAVE - 0.52, EAVE - 0.32, 0.26, CARVED); // dentils
    if (e.len > 14) f.drains(e, 0.75, -drop, EAVE - 0.3, { out: 0.14 });
  }
  // The broken roof: a steep lower part and a flatter hip on top.
  const g = p.grow(R, 0.55), t = p.grow(R, -1.9);
  g.forEach((a, i) => { const j = (i + 1) % 4, n = edges(R)[i].n; f.quad(MANSARD, [a[0], EAVE, a[1]], [g[j][0], EAVE, g[j][1]], [t[j][0], 11.2, t[j][1]], [t[i][0], 11.2, t[i][1]], [n[0], 0.6, n[1]]); });
  f.band(t, 11.1, 11.25, 0.18, CARVED); f.hip(-A + 1.9, A - 1.9, -B + 1.9, B - 1.9, 11.25, 13.7, MANSARD, { over: 0.25, end: 3.6 });
  for (const [z, nz] of [[B - 0.35, 1], [-B + 0.35, -1]]) for (const x of nz > 0 ? [-6.4, 6.4] : [-6.4, 0, 6.4]) f.dormer(x, z, 0, nz, 8.75, 1.35, 1.55, 1.7, CARVED, MANSARD, { frame: CARVED, rise: 0.5, bars: [1, 2], lit: 0.4 });
  for (const x of [-5.6, 5.6]) f.chimney(x, 0, 12, 15.6, 1.5, 0.9, TIMBER);
  // Portal with a curved top, a shield held by scrolls, and a stair from both sides.
  f.window(0, B, 0, 1, BASE, 1.35, 2.75, { glass: GREEN_DOOR, frame: CARVED, fw: 0.26, out: 0.2, bars: [1, 1], bar: GREEN_BAR, arch: 0.3 });
  f.block(0, B, 0, 1, 2.5, 3.98, 4.2, 0.5, CARVED); for (const s of [-1, 1]) { f.block(s * 1.05, B, 0, 1, 0.24, 3.45, 3.98, 0.4, CARVED); p.limb([s * 1.1, 4.25, B + 0.28], [s * 0.42, 4.7, B + 0.24], 0.1, 0.14, CARVED, 7); p.ball(0.15, CARVED, s * 1.08, 4.32, B + 0.3); }
  p.disc(0.36, CARVED, 0, 4.62, B, 0, 1, 0.24); p.disc(0.27, paint('#58707d', 0), 0, 4.62, B, 0, 1, 0.27); p.ball(0.12, C.gold, 0, 5.02, B + 0.24);
  p.terrace(0, B + 0.12, 0, 1, 1.4, 1.5, BASE, [-1, 1]);
  f.window(0, -B, 0, -1, BASE, 1.2, 2.4, { glass: GREEN_DOOR, frame: CARVED, fw: 0.2, bars: [1, 1], bar: GREEN_BAR }); p.steps(0, -B - 0.12, 0, -1, 1.8, BASE, 0.9);
}
