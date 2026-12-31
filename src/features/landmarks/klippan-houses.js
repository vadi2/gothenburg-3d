// The low houses beside Sankta Birgittas kapell in Klippan: a white boarded house under a hipped tile roof with copper hips, a pale grey
// boarded house with a brick one built on to its south end, and the red cottage with its long shed. Outlines from the map; fronts, roofs,
// chimneys and colours read off two aerial photos from the east (looked at only), the colour of the tiles off the city's
// aerial photo of 2025, heights scaled from the widths of the outlines.
// Guesses: every side that looks west or south, the small shed in the yard. Local frames: x along the ridge, y = 0 at the ground in `door`, for the white house half way up the slope it stands in.
import { paint } from '../../core/landmark-kit.js';
import { edges, rect, threshold } from './facade.js';
import { steppedBase } from './masonry.js';

const WHITE = paint('#d5d6d3', 'wood'), WTRIM = paint('#dededb', 0), GREY = paint('#8b9399', 'wood'), GBAT = paint('#929a9f', 0), RED = paint('#6f342c', 'wood'), RBAT = paint('#74382f', 0);
const TILE = paint('#9c6a52', 'tile'), DUSK = paint('#8c5a45', 'tile'), HIP = paint('#86ab98', 'copper'), BRICK = paint('#82594b', 'brick'), HEAD = paint('#9a7461', 'brick'), OCHRE = paint('#a48d6c', 'brick'), STACK = paint('#7d463b', 'brick');
const FOOT = paint('#85827b', 'rubble'), STONE = paint('#a19c91', 'step'), SASH = paint('#4b3530', 0), DARK = paint('#33302e', 0), TARRED = paint('#3e3733', 'wood'), OAK = paint('#4f3a30', 'wood'), GUTTER = paint('#3b3d3e', 0);

export const on = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];
/** Upright boards: a thin strip over the joints, left out at the holes [middle, half width]. */
export function strips(f, e, y0, y1, holes, hex, pitch = 0.42) {
  const n = Math.round(e.len / pitch), top = typeof y1 === 'function' ? y1 : () => y1;
  for (let i = 1; i < n; i++) { const t = (i * e.len) / n; if (!holes.some(([c, h]) => Math.abs(t - c) < h)) f.block(...on(e, t), ...e.n, 0.06, y0, top(t), 0.03, hex); }
}
/** Saddle roof along x with boards under eaves and verges, a ridge roll and a gutter in the colour `gutter`; the gable walls are `wall`, the pipes the caller's. `front` = the tiles of the slope towards +z, if others. */
export function saddle(p, f, x0, x1, z0, z1, eave, top, tile, trim, wall, { over = 0.4, verge = 0.35, front = tile, gutter = GUTTER } = {}) {
  const m = (z0 + z1) / 2, h = (z1 - z0) / 2, k = (top - eave) / h, low = eave - k * over, a = x0 - verge, b = x1 + verge;
  for (const s of [-1, 1]) {
    const z = m + s * (h + over), n = [0, 1, s * k];
    f.quad(s > 0 ? front : tile, [a, low + 0.16, z], [b, low + 0.16, z], [b, top + 0.16, m], [a, top + 0.16, m], n); f.quad(trim, [a, low, z], [b, low, z], [b, top, m], [a, top, m], n.map((v) => -v));
    f.quad(trim, [a, low - 0.02, z], [b, low - 0.02, z], [b, low + 0.15, z], [a, low + 0.15, z], [0, 0, s]); p.limb([a, low + 0.06, z + s * 0.08], [b, low + 0.06, z + s * 0.08], 0.07, 0.07, gutter, 6);
    for (const [x, d] of [[a, -1], [b, 1]]) { f.quad(trim, [x, low - 0.1, z], [x, low + 0.2, z], [x, top + 0.2, m], [x, top - 0.12, m], [d, 0, 0]); f.quad(trim, [x - d * 0.05, low - 0.1, z], [x - d * 0.05, low + 0.2, z], [x - d * 0.05, top + 0.2, m], [x - d * 0.05, top - 0.12, m], [-d, 0, 0]); }
  }
  for (const [x, d] of [[x0, -1], [x1, 1]]) if (wall) f.tri(wall, [x, eave, z0], [x, eave, z1], [x, top, m], [d, 0, 0]);
  p.limb([a, top + 0.17, m], [b, top + 0.17, m], 0.11, 0.11, tile, 6);
}
const stack = (p, x, z, y0, y1, w, d, hex) => { p.box(w, y1 - y0, d, hex, x, (y0 + y1) / 2, z); p.box(w + 0.16, 0.12, d + 0.16, hex, x, y1 - 0.28, z); p.box(w + 0.1, 0.1, d + 0.1, GUTTER, x, y1 + 0.05, z); };

function white(p, f, drop) {
  const X = 15.5, Z = 6.12, BASE = 0.75, MID = 4.25, EAVE = 7.6, TOP = 11.6, house = rect(-X, X, -Z, Z), walls = edges(house), [north, east, south, west] = walls;
  f.band(house, -drop, BASE, 0.08, STONE); f.walls(house, BASE, EAVE, WHITE); f.band(house, MID, MID + 0.22, 0.1, WTRIM); f.band(house, EAVE - 0.35, EAVE - 0.05, 0.12, WTRIM);
  const o = { frame: WTRIM, bar: SASH, fw: 0.13, out: 0.06, bars: [1, 2], depth: 0.14, sill: 0.1, lit: 0.45 };
  for (const e of [north, south]) {
    const xs = [-13.4, -10.9, -8.4, -5, -2.6, 0, 2.6, 5, 8.4, 10.9, 13.4], ts = xs.map((x) => x + X), dir = e === north;
    ts.forEach((t, i) => { f.window(...on(e, t), ...e.n, 5.05, 1.02, 1.95, o); if (i !== 5) f.window(...on(e, t), ...e.n, 1.5, 1.02, 1.95, o); });
    const [x, z] = on(e, X), sill = Math.max(BASE, threshold(p, x, z, ...e.n, 1.25)); f.window(x, z, ...e.n, sill, 1.25, BASE + 2.75 - sill, { frame: WTRIM, fw: 0.2, out: 0.12, glass: OAK, bars: [1, 1], panes: true, hood: 0.35, depth: 0.2 }); p.steps(x, z + e.n[1] * 0.08, 0, e.n[1], 2.2, BASE, 0.6);
    for (const t of dir ? [0.25, X + 4, 2 * X - 0.25] : [0.25, 2 * X - 0.25]) f.drain(e, t, -drop, EAVE - 0.05, { out: 0.14, hex: GUTTER });
  }
  for (const e of [east, west]) for (const [t, blind] of [[1.75, 1], [4.6, 0], [7.65, 0], [10.5, 1]]) {
    if (!blind) { f.window(...on(e, t), ...e.n, 5.05, 1.1, 1.95, o); continue; }
    const c = on(e, t); f.block(...c, ...e.n, 1.2, 4.95, 7.1, 0.035, WTRIM); f.block(...c, ...e.n, 1.02, 5.05, 7, 0.05, WHITE); // a blind window: only its frame
  }
  f.hip(-X, X, -Z, Z, EAVE, TOP, TILE, { over: 0.5, end: 5.6 });
  const R = X - 5.6, lift = 0.07; for (const s of [-1, 1]) { for (const q of [-1, 1]) p.limb([s * (X + 0.5), EAVE + lift, q * (Z + 0.5)], [s * R, TOP + lift, 0], 0.13, 0.13, HIP, 5); p.limb([-X - 0.5, EAVE - 0.03, s * (Z + 0.56)], [X + 0.5, EAVE - 0.03, s * (Z + 0.56)], 0.08, 0.08, GUTTER, 6); }
  p.limb([-R, TOP + lift, 0], [R, TOP + lift, 0], 0.15, 0.15, HIP, 5);
  for (const [x, z, w, y] of [[8.2, 0.4, 1.5, 13], [3.1, 0.2, 0.9, 12.9], [-5.6, 0.2, 0.9, 12.9], [7.6, -2.5, 0.75, 12]]) stack(p, x, z, 9, y, w, 0.75, OCHRE);
}

function garden(p, f, drop, ground) {
  // The boarded house: x to the north, z to the garden in the east.
  const X = 9.7, Z = 5.08, BASE = 0.95, EAVE = 6.95, TOP = 10.3, house = rect(-X, X, -Z, Z), [west, north, east] = edges(house);
  steppedBase(p, f, [west, north, east], drop, FOOT, { out: 0.06, above: 0.35, step: 0.3, least: BASE }); f.walls(house, -drop, EAVE, GREY); f.band(house, BASE, BASE + 0.24, 0.1, WTRIM);
  for (const e of [west, north, east]) for (const t of [0.09, e.len - 0.09]) f.block(...on(e, t), ...e.n, 0.18, BASE, EAVE - 0.1, 0.06, WTRIM);
  const o = { frame: WTRIM, bar: SASH, fw: 0.14, out: 0.07, bars: [1, 2], depth: 0.1, lit: 0.5 }, cols = [-8.1, -6.4, -3.8, 1.7, 4.9, 6.9], DOOR = -1.2;
  for (const e of [west, east]) {
    const T = (x) => (e === west ? x + X : X - x), holes = cols.map((x) => [T(x), 0.64]), garden = e === east;
    for (const x of cols) { f.window(...on(e, T(x)), ...e.n, 4.75, 1.02, 1.5, o); if (!garden || x !== -3.8) f.window(...on(e, T(x)), ...e.n, 1.85, 1.02, 1.5, o); }
    if (garden) { for (const y of [BASE, 4.1]) f.window(...on(e, T(DOOR)), ...e.n, y, 0.95, 2.2, { frame: WTRIM, fw: 0.14, out: 0.07, glass: OAK, bars: [1, 1], panes: true, depth: 0.1 }); f.window(...on(e, T(-3.8)), ...e.n, 2.7, 1.1, 0.65, { ...o, bars: [1, 0] }); }
    else f.window(...on(e, T(DOOR)), ...e.n, 4.75, 1.02, 1.5, o);
    holes.push([T(DOOR), 0.66]); strips(f, e, BASE + 0.24, EAVE - 0.15, holes, GBAT);
    for (const x of [0.2, 9.4]) f.drain(e, T(x), -drop, EAVE - 0.2, { out: 0.1, hex: WTRIM });
  }
  const gab = (t) => EAVE + ((TOP - EAVE) * (1 - Math.abs(t / north.len - 0.5) * 2)) - 0.12, G = (z) => (north.a[1] < 0 ? z + Z : Z - z);
  for (const y of [1.85, 4.75]) f.window(...on(north, G(1.7)), ...north.n, y, 1.02, 1.5, o); for (const z of [-0.75, 0.85]) f.window(...on(north, G(z)), ...north.n, 7.35, 0.85, 1.35, o);
  strips(f, north, BASE + 0.24, gab, [[G(1.7), 0.64], [G(0.05), 1.45]], GBAT);
  saddle(p, f, -X, X, -Z, Z, EAVE, TOP, DUSK, WTRIM, GREY, { gutter: WTRIM }); stack(p, -3.9, -0.1, 9.4, 12, 1.7, 0.95, STACK); stack(p, 3.4, -0.1, 9.4, 12, 1.7, 0.95, STACK);
  // Balcony over the garden door, on two posts, with a stair beside it.
  const bx = [-4.5, -0.4], bz = Z + 1.75, by = 4.05; p.block(bx[0], bx[1], by - 0.2, by, Z, bz, WTRIM); for (const x of bx) { const g = ground(x, bz); p.box(0.18, by - g + 0.2, 0.18, WTRIM, x + (x < -2 ? 0.1 : -0.1), (by + g - 0.2) / 2, bz - 0.1); }
  const rail = (a, b) => { const n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.2), at = (k, v) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + v, a[2] + (b[2] - a[2]) * k]; for (const v of [0.12, 0.95]) p.limb(at(0, v), at(1, v), 0.045, 0.045, TARRED, 4); for (let i = 0; i <= n; i++) p.limb(at(i / n, 0), at(i / n, i % n ? 0.95 : 1.05), i % n ? 0.03 : 0.06, i % n ? 0.03 : 0.06, TARRED, 4); };
  rail([bx[0] + 0.1, by, Z], [bx[0] + 0.1, by, bz - 0.1]); rail([bx[0] + 0.1, by, bz - 0.1], [bx[1] - 0.1, by, bz - 0.1]); rail([bx[1] - 0.1, by, bz - 0.1], [bx[1] - 0.1, by, Z]);
  p.block(-1.9, -0.5, BASE - 0.16, BASE, Z, Z + 1.3, TARRED); const g = ground(-3.6, Z + 0.7), n = Math.max(3, Math.round((BASE - g) / 0.18)); // down along the wall
  for (let i = 1; i < n; i++) p.box(0.3, 0.05, 1.15, TARRED, -1.75 - i * 0.29, BASE - (i * (BASE - g)) / n, Z + 0.7);
  for (const z of [Z + 0.12, Z + 1.28]) { p.limb([-1.9, BASE - 0.1, z], [-1.9 - n * 0.29, g, z], 0.07, 0.07, TARRED, 4); rail([-1.9, BASE, z], [-1.9 - (n - 1) * 0.29, g + 0.15, z]); } rail([-1.9, BASE, Z + 1.28], [-0.5, BASE, Z + 1.28]); rail([-0.5, BASE, Z + 1.28], [-0.5, BASE, Z]);

  // The brick house on its south end.
  const bx0 = -30, bx1 = -9.75, z0 = -8, z1 = 1.5, m = (z0 + z1) / 2, H = 8, R = 11.7, B = rect(bx0, bx1, z0, z1), [bw, bn, be, bs] = edges(B), up = ground(-20, z1) + 0.5;
  steppedBase(p, f, [bw, be, bs], drop, FOOT, { out: 0.08, above: 0.4, step: 0.3, least: 0.8 }); f.walls(B, -drop, H, BRICK); f.band(rect(bx0, bx1, z0, z1), 4.55 + up / 2, 4.75 + up / 2, 0.06, HEAD);
  const q = { frame: HEAD, bar: SASH, fw: 0.16, out: 0.03, bars: [1, 2], depth: 0.16, arch: 0.2, sill: 0.1, lit: 0.5 }, bays = 7, L = be.len;
  for (const e of [be, bw]) {
    for (let i = 0; i < bays; i++) {
      const t = (L * (i + 0.5)) / bays, c = on(e, t), door = i === 1 || i === 5; f.window(...c, ...e.n, 5 + up / 2, 1.05, 1.65, q);
      if (door) { const y = Math.max(0.55, ground(...on(e, t, 1.6)) + 0.55); f.window(...c, ...e.n, y, 1.15, 2.5, { frame: HEAD, fw: 0.16, out: 0.03, glass: OAK, arch: 0.25, bars: [1, 1], panes: true, depth: 0.2 }); p.steps(c[0], c[1] + e.n[1] * 0.06, 0, e.n[1], 1.7, y, 0.7); }
      else f.window(...c, ...e.n, 2 + up / 2, 1.05, 1.7, q);
    }
    for (let i = 0; i < 46; i++) f.block(...on(e, (L * (i + 0.5)) / 46), ...e.n, 0.2, H - 0.62, H - 0.36, 0.1, BRICK); f.block(...on(e, L / 2), ...e.n, L, H - 0.36, H - 0.05, 0.14, BRICK); // a frieze of brick teeth
    for (const t of [0.4, L - 0.4]) f.drain(e, t, -drop, H - 0.2, { out: 0.2, hex: GUTTER });
  }
  for (const e of [bs]) for (const z of [2.8, 6.7]) { f.window(...on(e, z), ...e.n, 5 + up / 2, 1.05, 1.65, q); f.window(...on(e, z), ...e.n, 2 + up / 2, 1.05, 1.7, q); } f.window(...on(bs, bs.len / 2), ...bs.n, 8.7, 0.9, 1.35, q);
  saddle(p, f, bx0, bx1, z0, z1, H, R, TILE, STACK, BRICK, { verge: 0.12 });
  for (const [x, w] of [[-14, 1.9], [-24, 1.9], [-19, 0.7], [-28, 0.7]]) stack(p, x, m + (w < 1 ? 1.4 : 0), 10, w < 1 ? 12.1 : 13.3, w, w < 1 ? 0.6 : 0.95, STACK);
}

function cottage(p, f, drop, ground) {
  const X = 6.8, Z = 3.98, EAVE = 3.95, TOP = 7.3, BASE = 0.45, r = rect(-X, X, -Z, Z), walls = edges(r), [west, north, east, south] = walls;
  steppedBase(p, f, walls, drop, FOOT, { out: 0.05, above: 0.2, step: 0.2, least: BASE }); f.walls(r, -drop, EAVE, RED);
  const o = { frame: WTRIM, bar: WTRIM, fw: 0.13, out: 0.06, bars: [1, 2], depth: 0.1, lit: 0.55 };
  for (const e of walls) for (const t of [0.09, e.len - 0.09]) f.block(...on(e, t), ...e.n, 0.18, BASE, EAVE - 0.1, 0.06, WTRIM);
  for (const e of [east, west]) {
    const T = (x) => (e === west ? x + X : X - x), xs = [-5, -1.7, 1.7, 5], door = e === east ? 1.7 : -1.7, holes = xs.map((x) => [T(x), 0.62]);
    for (const x of xs) if (x !== door) f.window(...on(e, T(x)), ...e.n, 1.35, 0.95, 1.4, o);
    const c = on(e, T(door)); f.window(...c, ...e.n, BASE, 0.95, 2.1, { frame: WTRIM, fw: 0.13, out: 0.06, glass: OAK, bars: [0, 1], depth: 0.1 }); p.steps(c[0], c[1] + e.n[1] * 0.06, 0, e.n[1], 1.4, BASE, 0.5);
    strips(f, e, BASE, EAVE - 0.1, holes, RBAT, 0.36);
  }
  for (const e of [north, south]) {
    const c = e.len / 2, top = (t) => EAVE + (TOP - EAVE) * (1 - Math.abs(t / e.len - 0.5) * 2) - 0.1; f.window(...on(e, c), ...e.n, 1.35, 0.95, 1.4, o); f.window(...on(e, c), ...e.n, 4.6, 0.85, 1.2, o);
    f.block(...on(e, c), ...e.n, e.len - 0.3, EAVE - 0.2, EAVE - 0.05, 0.05, RBAT); strips(f, e, BASE, top, [[c, 0.62]], RBAT, 0.36);
  }
  saddle(p, f, -X, X, -Z, Z, EAVE, TOP, DUSK, WTRIM, RED, { gutter: WTRIM }); stack(p, 1.2, 0.3, 6.4, 8.3, 0.75, 0.6, OCHRE); stack(p, -4.2, 0.2, 6.4, 8.3, 0.75, 0.6, OCHRE);
  // The long shed towards the white house, and a small one behind it.
  for (const [a, b, c, d, eave, top] of [[7.95, 22.6, -0.85, 3.35, 2.75, 3.75], [8.6, 15.9, -5.5, -2.45, 2.3, 3.1]]) {
    const s = rect(a, b, c, d), g = Math.min(...s.map((v) => ground(...v))), long = b - a > 9; f.walls(s, g - 0.5, eave, RED); saddle(p, f, a, b, c, d, eave, top, DUSK, RBAT, RED, { over: 0.25, verge: 0.15 });
    for (const e of edges(s)) strips(f, e, g - 0.3, eave - 0.1, [], RBAT, 0.36);
    const [, , front] = edges(s); // doors on black hinges, and in the small one a row of panes under the eaves
    for (const t of long ? [3.2, 11.4] : [1.4]) f.window(...on(front, t, 0.035), ...front.n, ground(...on(front, t, 0.5)), 1, 1.95, { frame: RBAT, fw: 0.1, out: 0.05, glass: DARK, door: false, bars: [0, 0], depth: 0 });
    if (!long) for (let i = 0; i < 4; i++) f.window(...on(front, 3.1 + i * 1.05, 0.035), ...front.n, 1.55, 0.85, 0.5, { frame: WTRIM, bar: WTRIM, fw: 0.07, out: 0.04, bars: [2, 0], depth: 0, lit: 0.3 });
    else for (const x of [10, 20.4]) stack(p, x, (c + d) / 2 - 0.4, 3.2, 4.7, 0.65, 0.65, STACK);
  }
}

export default [
  { name: 'Klippan, white boarded house', at: [-3389, 1760], origin: [-3389, 1760.1], heading: -6.64, door: [0, -1.5], build: white },
  { name: 'Klippan, garden house', at: [-3350.6, 1771.4], origin: [-3350.6, 1771.4], heading: 82.9, door: [-1.2, 6], solids: [rect(-4.6, -0.3, 5, 6.9)], build: garden },
  { name: 'Klippan, red cottage', at: [-3374.1, 1790], origin: [-3374.1, 1790], heading: 82.9, door: [1.7, 5], also: [[-3370.95, 1775], [-3376.45, 1777.3]], build: cottage },
];
