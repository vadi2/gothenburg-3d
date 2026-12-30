// Masthuggskajen's new peninsula in December 2026: a building site. Written by the builders: the basements of the two offices by the canal
// were cast from 2022, work above ground is dated 2026, and they open in 2029; the two blocks to the west are not begun. How far the
// concrete has come, the cranes, the huts and what lies about are guesses: there is no free photograph of the site. No signs or names.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, rect } from './facade.js';
import { at } from './school-jarntorget.js';

const RAW = paint('#a9a69d', 'concrete'), FRESH = paint('#8e8c85', 'concrete'), GRAVEL = paint('#6f6b64', 'ochre'), TRACK = paint('#66625b', 'ochre'), WET = paint('#3c3f41', 0), STEEL = paint('#8f9598', 0), RUST = paint('#54392e', 0), DARK = paint('#242628', 0), YELLOW = paint('#d2a21f', 0), PLY = paint('#b08d5b', 'wood'), FORM = paint('#c08a2a', 0), NET = paint('#b5482c', 0), WHITE = paint('#d5d5d0', 0), LAMP = paint('#ff3a24', 'enamel');
const SITE = [[-16.5, -41.4], [44, -41.4], [44, 6], [1, 56.5], [-16.5, 47]], WEST = [[-18.5, 88], [-54, 130], [-90, 118], [-80, 62.5], [-13, 73.5]];
const thin = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = ((b[1] - a[1]) / l) * w, z = (-(b[0] - a[0]) / l) * w; return [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]]; };
/** The western fence leaves a gate of nine metres in its side towards the streets, so that one can ride in. */
const GATE = 4, gateway = (e) => [[e.a, at(e, e.len * 0.45)], [at(e, e.len * 0.45 + 9), e.b]];
const westFence = () => edges(WEST).flatMap((e, i) => (i === GATE ? gateway(e) : [[e.a, e.b]]));
const BOXES = [[-40, -8, 12.2, 2.45, '#35566e'], [-40, -4.6, 12.2, 2.45, '#7d3b30'], [-66, 30, 6.1, 2.45, '#5d6a4e'], [-66, 33.4, 6.1, 2.45, '#8b8d8c'], [-45, 108, 12.2, 2.45, '#8a5a2c'], [-62, 112, 12.2, 2.45, '#3d5f78']]; // containers: x, z, length, width, colour
const PILES = [[-52, 20, 11, 2.2], [-36, 30, 8, 3], [-60, 78, 12, 3], [-34, 92, 9, 2.4]]; // steel and boards on the ground
const DIGGER = [-52, 4];

export default [{
  name: 'Masthuggskajen, building site', at: [-885, 499], also: [[-844, 470], [-876, 428]], gone: [[-934, 453], [-986, 499]], origin: [-880, 480], heading: -50.9, door: [60, 0], build: site,
  solids: [SITE, ...westFence().map(([a, b]) => thin(a, b, 0.2)), ...BOXES.map(([x, z, l, w]) => rect(x - l / 2, x + l / 2, z - w / 2, z + w / 2)), ...PILES.map(([x, z, l, w]) => rect(x - l / 2, x + l / 2, z - w / 2, z + w / 2)), rect(DIGGER[0] - 2, DIGGER[0] + 2, DIGGER[1] - 1.4, DIGGER[1] + 1.4)],
}];

/** Site fence: panels of wire on concrete feet, each at the height `ground` gives for its place. */
export function fence(p, f, a, b, ground = () => 0) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 3.5)), N = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], P = (t, d = 0) => [a[0] + ((b[0] - a[0]) * t) / l + N[0] * d, a[1] + ((b[1] - a[1]) * t) / l + N[1] * d];
  let g = 0;
  const wire = (t0, t1, h0, h1) => { const u = P(t0), v = P(t1), y0 = g + h0, y1 = g + h1; for (const s of [-1, 1]) f.quad(STEEL, [u[0], y0, u[1]], [v[0], y0, v[1]], [v[0], y1, v[1]], [u[0], y1, u[1]], [N[0] * s, 0, N[1] * s]); };
  for (let i = 0; i < n; i++) {
    const t = (i * l) / n, w = l / n, foot = P(t); g = ground(...P(t + w / 2)); p.box(0.6, 0.14, 0.26, RAW, foot[0], g + 0.07, foot[1]);
    const lean = P(t + 0.04), top = P(t + w - 0.06); for (const q of [lean, top]) p.limb([q[0], g + 0.1, q[1]], [q[0], g + 2, q[1]], 0.022, 0.022, STEEL, 4);
    for (const y of [0.22, 1.1, 1.98]) wire(t + 0.04, t + w - 0.06, y - 0.014, y + 0.014); for (let k = 1; k < 12; k++) wire(t + (k * w) / 12 - 0.006, t + (k * w) / 12 + 0.006, 0.22, 1.98);
  }
}

/** Tower crane: a lattice mast and a jib with its counterweight, trolley and hook. `turn` in degrees. */
export function crane(p, x, z, H, reach, turn, hex) {
  const a = (turn * Math.PI) / 180, U = [Math.cos(a), Math.sin(a)], bar = (u, v, r = 0.06) => p.limb(u, v, r, r, hex, 3), J = (d, y, s = 0) => [x + U[0] * d - U[1] * s, y, z + U[1] * d + U[0] * s], c = 0.85, C = [[-c, -c], [c, -c], [c, c], [-c, c]];
  p.box(5, 1, 5, RAW, x, 0.6, z);
  for (const [i, j] of C) bar([x + i, 1, z + j], [x + i, H, z + j], 0.1);
  const n = Math.round(H / 2.4); for (let k = 0; k < n; k++) { const y0 = 1 + (k * (H - 1)) / n, y1 = 1 + ((k + 1) * (H - 1)) / n; for (let i = 0; i < 4; i++) { const u = C[i], v = C[(i + 1) % 4], s = k % 2; bar([x + (s ? u : v)[0], y0, z + (s ? u : v)[1]], [x + (s ? v : u)[0], y1, z + (s ? v : u)[1]], 0.045); bar([x + u[0], y1, z + u[1]], [x + v[0], y1, z + v[1]], 0.045); } }
  p.cyl(1.3, 1.3, 1, 12, DARK, x, H + 0.4, z); const top = J(0, H + 8); for (const s of [-0.7, 0.7]) for (const d of [-0.7, 0.7]) bar(J(d, H + 0.9, s), top, 0.08);
  for (const [d0, d1] of [[0, reach], [-13, 0]]) {
    const m = Math.round((d1 - d0) / 1.9), w = (d1 - d0) / m; for (const s of [-0.65, 0.65]) bar(J(d0, H + 1.2, s), J(d1, H + 1.2, s), 0.08);
    if (d0 === 0) { bar(J(0, H + 2.5), J(d1, H + 2.5), 0.08); for (let i = 0; i < m; i++) for (const s of [-0.65, 0.65]) { bar(J(i * w, H + 1.2, s), J((i + 0.5) * w, H + 2.5), 0.035); bar(J((i + 0.5) * w, H + 2.5), J((i + 1) * w, H + 1.2, s), 0.035); } }
  }
  for (const d of [reach * 0.35, reach * 0.75, -11]) p.limb(top, J(d, d < 0 ? H + 1.3 : H + 2.5), 0.03, 0.03, DARK, 3);
  for (let i = 0; i < 3; i++) p.limb(J(-9.2 - i * 1.2, H - 0.1), J(-10.3 - i * 1.2, H - 0.1), 0.95, 0.95, RAW, 4);
  const cab = J(1.6, H + 0.1, 1.5); p.box(1.4, 1.9, 1.4, WHITE, ...cab); p.box(1.46, 0.9, 1.46, DARK, cab[0], cab[1] + 0.25, cab[2]);
  const t = reach * 0.55; p.limb(J(t - 0.7, H + 1), J(t + 0.7, H + 1), 0.25, 0.25, DARK, 4); for (const s of [-0.2, 0.2]) p.limb(J(t, H + 0.9, s), J(t, 24, s * 0.4), 0.02, 0.02, DARK, 3); p.limb(J(t, 24.1), J(t, 23), 0.25, 0.1, YELLOW, 6);
  p.box(0.35, 0.35, 0.35, LAMP, top[0], top[1] + 0.2, top[2]); const tip = J(reach, H + 1.5); p.box(0.3, 0.3, 0.3, LAMP, ...tip);
}

/** Iron bars that wait for the next pour. */
export const bars = (p, a, b, y, h, step = 0.55) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)); for (let i = 0; i <= n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[1] + ((b[1] - a[1]) * i) / n; p.limb([x, y, z], [x + (hash01(i * 3.7 + x) - 0.5) * 0.12, y + h * (0.85 + hash01(i + z) * 0.25), z], 0.022, 0.022, RUST, 3); } };
/** Guard rail with a net round the edge of a floor. */
export const guard = (p, f, ring, y) => { for (const e of edges(ring)) { for (let u = 0; u <= e.len; u += 2.4) { const [x, z] = at(e, u); p.limb([x, y, z], [x, y + 1.15, z], 0.03, 0.03, YELLOW, 4); } for (const h of [0.15, 0.6, 1.08]) for (const s of [-1, 1]) f.quad(h > 1 ? YELLOW : NET, [e.a[0], y + h - 0.05, e.a[1]], [e.b[0], y + h - 0.05, e.b[1]], [e.b[0], y + h + 0.05, e.b[1]], [e.a[0], y + h + 0.05, e.a[1]], [e.n[0] * s, 0, e.n[1] * s]); } };
/** Lift and stair core with the marks of its forms, and climbing forms round the part that is being cast. */
export function core(p, f, x0, x1, z0, z1, H, cast) {
  const ring = rect(x0, x1, z0, z1); f.walls(ring, 0, H, RAW); p.prism(ring, H - 0.02, H, FRESH, FRESH);
  for (const e of edges(ring)) { for (let y = 3; y < H; y += 3) f.block(...at(e, e.len / 2), ...e.n, e.len, y, y + 0.05, 0.015, FRESH); for (let u = 2.4; u < e.len; u += 2.4) f.block(...at(e, u), ...e.n, 0.04, 0, H, 0.012, FRESH); bars(p, e.a, e.b, H, 1.1); }
  for (const s of [1, -1]) f.block((x0 + x1) / 2, s > 0 ? z1 : z0, 0, s, 1.5, 0.4, 2.6, 0.03, DARK);
  if (!cast) return;
  const g = p.grow(ring, 0.25); f.walls(g, H - 3.4, H + 0.5, PLY); for (const e of edges(g)) { for (let u = 0.2; u < e.len; u += 1.2) f.block(...at(e, u), ...e.n, 0.14, H - 3.6, H + 0.6, 0.18, FORM); for (const y of [H - 2.8, H - 0.7]) f.block(...at(e, e.len / 2), ...e.n, e.len, y, y + 0.16, 0.28, FORM); f.block(...at(e, e.len / 2), ...e.n, e.len + 2.4, H - 3.75, H - 3.6, 1.25, PLY); }
  guard(p, f, p.grow(g, 1.2), H - 3.6);
}

/** A container along x: its middle, length, width, colour, and the height it stands at. */
export function container(p, f, x, z, l, w, hex, y = 0) {
  const c = paint(hex, 0), r = rect(x - l / 2, x + l / 2, z - w / 2, z + w / 2); f.walls(r, y + 0.1, y + 2.65, c); p.prism(r, y + 2.6, y + 2.66, c, c); for (const e of edges(r)) { for (let u = 0.2; u < e.len; u += 0.42) f.block(...at(e, u), ...e.n, 0.2, y + 0.3, y + 2.45, 0.035, c); for (const h of [0.1, 2.5]) f.block(...at(e, e.len / 2), ...e.n, e.len, y + h, y + h + 0.16, 0.05, c); } for (const q of [-0.5, 0.5]) p.limb([x + l / 2 + 0.07, y + 0.3, z + q], [x + l / 2 + 0.07, y + 2.5, z + q], 0.025, 0.025, STEEL, 4);
}

/** An excavator that stands with its arm along +x. */
export function digger(p, dx, dz, y = 0) {
  for (const s of [-1, 1]) { p.box(3.6, 0.7, 0.5, DARK, dx, y + 0.42, dz + s * 0.95); for (const u of [-1.8, 1.8]) p.limb([dx + u, y + 0.42, dz + s * 0.95 - 0.25], [dx + u, y + 0.42, dz + s * 0.95 + 0.25], 0.35, 0.35, DARK, 10); }
  p.box(3, 1.1, 2.2, YELLOW, dx - 0.3, y + 1.5, dz); p.box(1.4, 1.5, 0.95, DARK, dx + 0.6, y + 2.7, dz + 0.55); p.box(1.5, 0.1, 1.05, YELLOW, dx + 0.6, y + 3.5, dz + 0.55); p.limb([dx + 1, y + 1.7, dz - 0.4], [dx + 3.6, y + 4.4, dz - 0.4], 0.28, 0.22, YELLOW, 4); p.limb([dx + 3.6, y + 4.4, dz - 0.4], [dx + 5, y + 1.4, dz - 0.4], 0.2, 0.14, YELLOW, 4); p.limb([dx + 1.4, y + 1.5, dz - 0.4], [dx + 2.8, y + 3.4, dz - 0.4], 0.07, 0.07, STEEL, 6); p.box(0.9, 0.8, 1.1, DARK, dx + 4.7, y + 0.95, dz - 0.4);
}

function site(p, f) {
  // The canal house: basement deck, one floor cast and the next one half way, standing on its props.
  const deck = rect(-12.8, 41.7, -41.1, -26), first = rect(-12.8, 41.7, -41, -26.3), second = rect(-12.8, 14, -41, -26.3);
  p.prism(deck, -0.5, 0.45, RAW, FRESH); p.prism(first, 4.2, 4.5, RAW, FRESH); p.prism(second, 7.9, 8.2, PLY, FRESH);
  for (const [ring, y] of [[first, 4.5], [second, 8.2]]) { f.tri(RAW, [ring[0][0], y - 0.3, ring[0][1]], [ring[1][0], y - 0.3, ring[1][1]], [ring[2][0], y - 0.3, ring[2][1]], [0, -1, 0]); f.tri(RAW, [ring[0][0], y - 0.3, ring[0][1]], [ring[2][0], y - 0.3, ring[2][1]], [ring[3][0], y - 0.3, ring[3][1]], [0, -1, 0]); guard(p, f, ring, y); }
  for (let i = 0; i <= 7; i++) for (const z of [-40.5, -33.7, -27]) { const x = -12.1 + i * 7.57; p.box(0.45, 3.8, 0.45, RAW, x, 2.35, z); if (x < 14) p.box(0.45, 3.4, 0.45, RAW, x, 6.2, z); else { p.box(0.45, i < 6 ? 2.6 : 0.2, 0.45, i < 6 ? PLY : RAW, x, i < 6 ? 5.8 : 4.6, z); bars(p, [x - 0.15, z - 0.15], [x + 0.15, z + 0.15], i < 6 ? 7.1 : 4.6, 0.9, 0.2); } }
  for (let x = -11; x < 13; x += 1.5) for (let z = -40; z < -27; z += 2.1) p.limb([x, 4.5, z], [x, 7.9, z], 0.035, 0.035, NET, 4);
  core(p, f, -3, 4, -38, -30, 12.5, true); core(p, f, 27, 33, -38, -31, 8.4, false);

  // The tower: a thick slab, its core on the way up, the columns of the ground floor.
  const slab = [[41.4, 4], [0.5, 51.6], [-13, 44.4], [-12.8, -9.3], [41.8, -9.3]], inner = p.grow(slab, -1.2); p.prism(slab, -0.5, 0.5, RAW, FRESH); guard(p, f, slab, 0.5);
  core(p, f, -2, 13, 2, 17, 16.5, true);
  for (const e of edges(inner)) { const n = Math.round(e.len / 7); for (let i = 0; i < n; i++) { const [x, z] = at(e, (i * e.len) / n), up = hash01(x * 1.3 + z) < 0.6; if (up) p.cyl(0.45, 0.45, 4.5, 12, RAW, x, 2.7, z); bars(p, [x - 0.3, z], [x + 0.3, z], up ? 4.9 : 0.5, 1.3, 0.15); } }
  bars(p, [16, -4], [36, -4], 0.5, 1.2, 0.4); bars(p, [16, -3.6], [36, -3.6], 0.5, 1.2, 0.4);
  p.box(6, 0.5, 2.4, PLY, 22, 0.8, 5); p.box(6, 0.25, 0.9, RUST, 22, 0.65, 9); p.box(2.4, 0.9, 1.2, FORM, 28, 0.95, 1); p.box(5, 0.35, 2.4, PLY, 4, 0.7, 30); p.box(7, 0.3, 1.1, RUST, 3, 0.65, 35);
  crane(p, 20, -17.5, 47, 46, -112, YELLOW); crane(p, -8, 25, 58, 50, 38, paint('#b9bcbb', 0));

  // Offices of the site: cabins on two floors by the river, with a stair outside.
  const FRAME = paint('#4b5357', 0), yard = p.ground(-38, -34);
  for (let i = 0; i < 5; i++) for (const y of [yard + 0.2, yard + 3]) { const x0 = -46 + i * 3.2, r = rect(x0, x0 + 3.1, -43, -35), E = edges(r); f.walls(r, y, y + 2.7, WHITE); f.band(r, y, y + 0.16, 0.04, FRAME); f.band(r, y + 2.55, y + 2.72, 0.05, FRAME); p.prism(r, y + 2.7, y + 2.74, FRAME, STEEL);
    f.window(...at(E[0], 1.55), ...E[0].n, y + 0.95, 1.8, 1.15, { frame: FRAME, fw: 0.06, out: 0.03, bars: [1, 0], lit: 0.6 }); if ((i + (y > yard + 1)) % 2) f.window(...at(E[2], 1.55), ...E[2].n, y + 0.95, 1.4, 1.15, { frame: FRAME, fw: 0.06, out: 0.03, bars: [1, 0], lit: 0.6 }); else f.window(...at(E[2], 1.55), ...E[2].n, y + 0.12, 0.95, 2.1, { frame: FRAME, bar: FRAME, glass: FRAME, door: true, fw: 0.06, out: 0.03 }); }
  p.box(16, 0.08, 1.3, STEEL, -38, yard + 3, -34.3); for (let x = -46; x <= -30; x += 2.6) { p.limb([x, yard, -33.7], [x, yard + 4.1, -33.7], 0.035, 0.035, STEEL, 4); } for (const y of [yard + 3.55, yard + 4.1]) p.limb([-46, y, -33.7], [-30, y, -33.7], 0.03, 0.03, STEEL, 4); for (let i = 0; i < 14; i++) p.box(0.28, 0.05, 1.2, STEEL, -30 + i * 0.29, yard + 2.9 - i * 0.21, -34.3);

  // Bare ground where nothing is begun: gravel, stores, a digger.
  for (const ring of [[[-29.5, 47.3], [-34.7, 59.2], [-70.3, 53], [-75, 41.6], [-75, -15.6], [-57, -15.3], [-30, -10.8]], [[-20.5, 87.5], [-54.5, 127.5], [-88, 116], [-78.5, 64.8], [-16.5, 75]], [[-15, -24.5], [44, -24.5], [44, -10.5], [-15, -10.5]]]) p.prism(ring, -0.3, 0.035, GRAVEL, GRAVEL);
  const patch = (hex, ring, y) => { for (let i = 1; i + 1 < ring.length; i++) f.tri(hex, [ring[0][0], y, ring[0][1]], [ring[i][0], y, ring[i][1]], [ring[i + 1][0], y, ring[i + 1][1]], [0, 1, 0]); };
  // Wheel tracks: pairs of worn bends that thin out here and there.
  for (const [a, m, b] of [[[-30, 24], [-52, 16], [-71, -11]], [[-31, 25], [-60, 14], [-59, 50]], [[-47, 70], [-46, 92], [-79, 111]], [[-46, 71], [-51, 95], [-57, 122]]]) for (const s of [-1, 1]) {
    const P = (t) => { const x = (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * m[0] + t * t * b[0], z = (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * m[1] + t * t * b[1], u = (1 - t) * (m[0] - a[0]) + t * (b[0] - m[0]), v = (1 - t) * (m[1] - a[1]) + t * (b[1] - m[1]), l = Math.hypot(u, v); return [x + (v / l) * s, z - (u / l) * s]; };
    for (let k = 0; k < 16; k++) if (hash01(k * 5.1 + a[0] + b[1] + s) > 0.18) patch(TRACK, thin(P(k / 16), P((k + 1) / 16), 0.11 + hash01(k * 2.3 + m[0]) * 0.07), 0.05);
  }
  for (const [x, z, a, b] of [[-48, 17, 2.6, 1.1], [-63, 5, 1.7, 1], [-61, 38, 2.2, 1.4], [-50, 88, 2.4, 1], [-68, 105, 3, 1.3], [-24, 66, 1.6, 0.8]]) patch(WET, Array.from({ length: 14 }, (_, i) => { const q = (i * Math.PI) / 7, k = 0.75 + hash01(i * 3 + x) * 0.35; return [x + Math.cos(q) * a * k, z + Math.sin(q) * b * k]; }), 0.055); // puddles
  for (const box of BOXES) container(p, f, ...box);
  PILES.forEach(([x, z, l, w], i) => { for (let k = 0; k < 4; k++) for (let j = 0; j < 4 - (k >> 1); j++) { const zz = z - w / 2 + ((j + 0.5) * w) / 4 + (k >> 1) * 0.2; if (i % 2) p.box(l * (0.9 + hash01(i * 9 + k * 5 + j) * 0.1), 0.2, w / 4 - 0.08, PLY, x, 0.15 + k * 0.23, zz); else p.box(l * (0.9 + hash01(i * 9 + k * 5 + j) * 0.1), 0.16, w / 4 - 0.12, RUST, x + (hash01(k + j) - 0.5) * 0.4, 0.13 + k * 0.2, zz); } });
  digger(p, ...DIGGER);

  // Fences; painted concrete barriers along the street.
  SITE.forEach((a, i) => i && fence(p, f, a, SITE[(i + 1) % SITE.length])); // the canal side is the quay itself
  for (const [a, b] of westFence()) fence(p, f, a, b);
  const COLOURS = ['#75503f', '#8d7a4c', '#4f6567', '#918e85', '#58664e'].map((h) => paint(h, 0));
  const e = edges(SITE)[2]; for (let i = 0; i * 3.3 + 2 < e.len; i++) { const c = at(e, 2 + i * 3.3); f.block(...c, ...e.n, 3, 0, 0.3, 0.75, RAW); f.block(...c, ...e.n, 3, 0.3, 0.9, 0.45, COLOURS[i % 5]); }
}
