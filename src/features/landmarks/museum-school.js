// Hvitfeldtska gymnasiet on its hill. (Röhsska museet, once in here too: rohsska.js.)
// Outlines come from the map data. Heights, storeys, window rows, roof shapes, portals and colours are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step'), metal = (hex) => paint(hex, 'copper');
const SCHOOL = brick('#8d6757'), SCHOOL_DARK = brick('#6d4f45'), SAND = stone('#bcb09a'), SCHOOL_TILE = paint('#7a4537', 'tile'), VERDIGRIS = metal('#83b0a0');
const OAK = paint('#46301f', 'wood'), OAK_BAR = paint('#654630', 'wood'), IRON = paint('#24272a', 0), LAMP = paint('#d2bb88', 'paneLit');

export default [
  { name: 'Hvitfeldtska gymnasiet', at: [449, 1246], origin: [449, 1251], heading: 25, door: [0, 2.5], build: school },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
const lantern = (p, x, y, z, nz = 1) => { p.limb([x, y + 0.42, z], [x, y + 0.42, z + 0.5 * nz], 0.03, 0.03, IRON, 5); p.box(0.26, 0.44, 0.26, LAMP, x, y + 0.1, z + 0.5 * nz); p.box(0.36, 0.08, 0.36, IRON, x, y + 0.36, z + 0.5 * nz); };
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

