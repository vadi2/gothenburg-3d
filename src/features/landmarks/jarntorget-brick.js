// The brick house on the south side of Järntorget, between Linnégatan and Landsvägsgatan: a front with a bend in the middle under a round bay with an onion, square turrets on both corners.
// Read off two photographs on Commons (docs/reference/jarntorget-brick.md): the order of windows, stripes, panels, balconies, gables, shops and doors. The heights are measured in the one from the air, with the camera
// worked out from the corners of the two pavilions, and agree with the base map: slate up to 25.9 m over the sea, so the walls end about 3 m below that (and the edge to the yard, 19.8 m over the square, read there by T23). The city's aerial photo gives the number of gables on each
// side, the slate strip and the roof windows. Guesses: the side to Landsvägsgatan (its number of gables is known), the west front beyond its first windows, the yard but its three round stairs, and how the shops are divided.
import { paint } from '../../core/landmark-kit.js';
import { around, awning, onto } from './corner-turrets.js';
import { edges } from './facade.js';
import { front } from './haga-corners.js';
import { counter, gateway } from './haga-dragonen.js';
import { shop } from './haga-linne.js';
import { back, door, inner } from './linne-east.js';
import { ledge, plate, rail } from './linne-row.js';
import { corbels } from './masonry.js';
import { at } from './school-jarntorget.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), wood = (h) => paint(h, 'wood'), flat = (h) => paint(h, 0);
const WALL = brick('#b98a75'), LOW = brick('#8c5f52'), GREY = plaster('#a9a8a2'), PANEL = plaster('#8f908c'), INK = flat('#4d4745'), SASH = flat('#5b2c2b'), FOOT = paint('#8c867e', 'step'), OAK = wood('#74452c');
const SLATE = flat('#6d767b'), SEAM = flat('#838c90'), LEAD = sheet('#7f888d'), ONION = sheet('#68747e'), RED = sheet('#a8675b'), CAP = plaster('#c9c9c4'), YARD = plaster('#cdb98c'), YARDSASH = flat('#5b4a3c'), CHIM = brick('#a5675a'), PIPE = flat('#8a8f92');

const O = [-828.5, 852.2], from = (ring) => ring.map(([x, z]) => [x - O[0], z - O[1]]);
const RING = from([[-854.7, 874.3], [-842.7, 878.2], [-839.7, 868.7], [-829.8, 866.8], [-819, 869.4], [-820.3, 875.5], [-808.7, 874.2], [-805, 858.3], O, [-849.4, 856.7]]);
const E = edges(RING), [SOUTHWEST, Y1, Y2, Y3, Y4, SOUTHEAST, EAST, NE, NW, WEST] = E, STREET = [EAST, NE, NW, WEST], PARTY = [0, 5];
// The two corners are cut off, and the turrets stand before the cuts. OPEN: the part of each front between the cuts.
const CUT = 1.7, LOWRING = [...RING.slice(0, 7), at(EAST, EAST.len - CUT), at(NE, CUT), RING[8], at(NW, NW.len - CUT), at(WEST, CUT)], LOWEDGE = edges(LOWRING), [EASTCUT, WESTCUT] = [LOWEDGE[7], LOWEDGE[10]];
const OPEN = new Map([[EAST, [0, EAST.len - CUT]], [NE, [CUT, NE.len]], [NW, [0, NW.len - CUT]], [WEST, [CUT, WEST.len]]]);
const SHOPS = 3.6, SILL = [4.95, 8.9, 12.85, 16.8], H = 2.2, EAVE = 20.15, BACK = 19.8, TOP = 23.4, RIDGE = 25.6, HANG = 8.2; // m over the square; HANG = where turrets and bay begin
// Middles of the windows along each front, counted along its wall, whose outside is on the right of the way from its first corner to its second.
const row = (e, first, step, n) => Array.from({ length: n }, (_, i) => first + step * i).map((t) => (e === EAST || e === NE ? e.len - t : t));
const COLS = new Map([[EAST, row(EAST, 4.4, 2.4, 5)], [NE, row(NE, 3.7, 2.65, 7)], [NW, row(NW, 4.4, 2.53, 6)], [WEST, row(WEST, 4.4, 2.5, 6)]]);
const MIDDLE = { x: 0.05, z: 1.5, n: [0.02, -1] }, R = 2.45; // the round bay
const turret = (x, z, n) => ({ x: x - O[0], z: z - O[1], n });
const TURRETS = [turret(-848.15, 857.65, [-0.625, -0.781]), turret(-806.8, 859.25, [0.876, -0.483])], SIDE = 1.6;
const STAIRS = from([[-820, 873.3], [-835.2, 867.6], [-841.6, 872.8]]);

const [ne, nw, west] = [NE, NW, WEST].map((e) => COLS.get(e)), BEND = NE.len - 1.3, GATE = NE.len - 9.39, WESTGATE = 10.35; // the shop window beside the bend, and the map's paths into the yard; a third one goes through the cut under the eastern turret
export default [
  { name: 'Järntorget 6', at: [-830, 865], origin: O, heading: 0, door: [0, -2.4], build,
    shops: [counter(NE, [ne[0], BEND], ne[1], 3.1, EAVE), counter(NW, [nw[1], nw[2]], nw[0], 3.1, EAVE, true), counter(WEST, [west[5]], west[4], 3.1, EAVE)] },
];

const o = { frame: SASH, bar: SASH, bars: [1, 1], fw: 0.06, out: 0.015, depth: 0.2, lit: 0.42 };

/** One window with its keystone, sill and the pale stones beside its arch. */
function window(F, t, y, w = 1.08, h = H) {
  F.window(t, y, w, h, { ...o, arch: 0.18 }); F.block(t, 0.24, y + h + 0.02, y + h + 0.36, 0.08, INK); F.block(t, w + 0.3, y - 0.16, y, 0.1, GREY); F.block(t, w + 0.16, y - 0.34, y - 0.16, 0.05, INK);
  for (const s of [-1, 1]) F.block(t + s * (w / 2 + 0.25), 0.34, y + h - 0.42, y + h - 0.24, 0.02, GREY);
}
/** The two dotted lines between the floors, pale over dark. */
const lines = (F, t0, t1) => { for (const y of SILL.slice(0, 3)) for (const v of [y + 2.72, y + 3.28]) { F.lines([v], 0.1, GREY, t0, t1); F.lines([v - 0.06], 0.06, INK, t0, t1); } };
/** Brick gable over a window: two small arched windows, a round one over them, pale stones on its slopes. */
function gable(f, e, t) {
  const [x, z] = at(e, t), P = onto(x, z, e.n), N = [e.n[0], 0, e.n[1]], y = EAVE, w = 1, a = y + 1.55, b = y + 3.05, D = 0.05, side = (s, up = 0) => [e.n[1] * s, up, -e.n[0] * s];
  f.quad(WALL, P(-w, y, D), P(w, y, D), P(w, a, D), P(-w, a, D), N); f.tri(WALL, P(-w, a, D), P(w, a, D), P(0, b, D), N);
  for (const s of [-1, 1]) {
    f.quad(WALL, P(s * w, y, D), P(s * w, a, D), P(s * w, a, -1.2), P(s * w, y, -1.2), side(s));
    f.quad(LEAD, P(s * (w + 0.14), a - 0.14, D + 0.1), P(0, b + 0.1, D + 0.1), P(0, b + 0.1, -1.6), P(s * (w + 0.14), a - 0.14, -1.2), side(s, 0.6));
    f.quad(CAP, P(s * (w + 0.14), a - 0.14, D + 0.1), P(0, b + 0.1, D + 0.1), P(0, b - 0.2, D + 0.1), P(s * (w - 0.08), a - 0.24, D + 0.1), N);
    f.window(...((q) => [q[0], q[2]])(P(s * 0.36, 0, D)), ...e.n, y + 0.4, 0.42, 1, { ...o, arch: true, bars: [0, 1], depth: 0.08 });
    f.block(...((q) => [q[0], q[2]])(P(s * 0.84, 0, D)), ...e.n, 0.3, y + 0.95, y + 1.1, 0.02, GREY);
  }
  plate(f, P, N, 0, y + 2.02, 0.32, 0.32, D + 0.03, GREY); plate(f, P, N, 0, y + 2.02, 0.21, 0.21, D + 0.05, INK);
}
/** Slate laid in diamonds: thin pale lines both ways over the steep strip from a wall's eaves up to TOP. */
function diamonds(f, low, high, n, t0, t1) {
  const L = Math.hypot(high[1][0] - low[0][0], high[1][1] - low[0][1]), dir = [(low[1][0] - low[0][0]), (low[1][1] - low[0][1])], len = Math.hypot(...dir), u = [dir[0] / len, dir[1] / len], rise = TOP - EAVE, step = 0.85;
  const inward = Math.abs((high[0][0] - low[0][0]) * n[0] + (high[0][1] - low[0][1]) * n[1]), P = (t, v) => [low[0][0] + u[0] * t + n[0] * (0.03 - inward * v), EAVE + rise * v, low[0][1] + u[1] * t + n[1] * (0.03 - inward * v)];
  const lean = 1.7, w = 0.045; if (!(L > 0)) return;
  for (let t = t0; t + lean < t1; t += step) for (const [a, b] of [[t, t + lean], [t + lean, t]]) f.quad(SEAM, P(a - w, 0), P(a + w, 0), P(b + w, 1), P(b - w, 1), [n[0], 0.5, n[1]]);
}

function roof(p, f) {
  const V = ([x, z], y) => [x, y, z], each = (street, yard) => inner(E, E.map((e, i) => (PARTY.includes(i) ? 0 : STREET.includes(e) ? street : yard[i])));
  const inside = [0, 5.4, 6.9, 6.9, 4.9], share = (TOP - BACK) / (RIDGE - BACK), lip = each(-0.3, [0, -0.35, -0.35, -0.35, -0.35]), mid = each(1.4, inside.map((d) => d * share)), top = each(6.4, inside);
  const low = RING.map((_, i) => (i >= 1 && i <= 5 ? BACK : EAVE)); // the corners of the yard are lower than those of the streets
  E.forEach((e, i) => {
    const j = (i + 1) % E.length, gone = PARTY.includes(i), n = [e.n[0], gone ? 0 : 0.7, e.n[1]], hex = gone ? YARD : RED, [t0, t1] = OPEN.get(e) ?? [0, e.len], out = ([x, z]) => [x + e.n[0] * 0.3, z + e.n[1] * 0.3];
    f.quad(gone ? YARD : STREET.includes(e) ? SLATE : RED, V(t0 ? out(at(e, t0)) : lip[i], low[i]), V(t1 < e.len ? out(at(e, t1)) : lip[j], low[j]), V(mid[j], TOP), V(mid[i], TOP), n); f.quad(hex, V(mid[i], TOP), V(mid[j], TOP), V(top[j], RIDGE), V(top[i], RIDGE), n);
    if (STREET.includes(e)) diamonds(f, [lip[i], lip[j]], [mid[i], mid[j]], e.n, 1.4, e.len - 1);
  });
  p.prism(top, RIDGE - 0.05, RIDGE, RED, RED);
  // Roof windows in the red sheet, two and three over the square.
  for (const [e, t] of [[NW, 9], [NW, 16], [NE, 5], [NE, 12], [NE, 18.5]]) {
    const [x, z] = at(e, t), P = onto(x, z, e.n), s = (RIDGE - TOP) / 5, N = [e.n[0] * s, 1, e.n[1] * s], q = (hex, w, d0, d1, up) => f.quad(hex, P(-w, TOP + (d0 - 1.4) * s + up, -d0), P(w, TOP + (d0 - 1.4) * s + up, -d0), P(w, TOP + (d1 - 1.4) * s + up, -d1), P(-w, TOP + (d1 - 1.4) * s + up, -d1), N);
    q(LEAD, 0.55, 2.4, 3.9, 0.06); q(INK, 0.42, 2.55, 3.75, 0.08);
  }
  for (const [x, z, w = 1.2, y = TOP] of [[-842, 862.5], [-834.5, 860], [-819, 861], [-811.5, 864.5], [-812, 871], [-847.5, 868], [-838, 865, 1.2, BACK + 2]]) f.chimney(x - O[0], z - O[1], y, RIDGE + 1.1, w, 0.7, CHIM);
}

/** Square turret on a corner: striped brick from the second floor up, two cornices, arched windows between them, and a sheet dome with a small gable on each side. */
function square(p, f, c) {
  const A = around(p, c, 4), r = SIDE * Math.SQRT2, ring = A.ring(r), y1 = EAVE + 3.3;
  A.stack([[0.7, HANG - 1.1], [r + 0.12, HANG - 0.1], [r + 0.12, HANG + 0.12]], GREY); f.walls(ring, HANG, y1, WALL);
  for (const [a, b, d, hex] of [[SILL[1] + 3, SILL[1] + 3.2, 0.14, GREY], [SILL[2] + 3, SILL[2] + 3.2, 0.14, GREY], [EAVE - 0.1, EAVE + 0.12, 0.3, GREY], [EAVE + 0.12, EAVE + 0.4, 0.42, LEAD], [y1 - 0.25, y1 - 0.08, 0.2, GREY], [y1 - 0.08, y1 + 0.12, 0.36, LEAD]]) f.band(ring, a, b, d, hex);
  A.faces(r, -0.2, (e, q) => {
    const F = front(f, e), m = e.len / 2, near = (v) => v[0] * c.n[0] + v[1] * c.n[1], beside = near(e.a) > near(e.b) ? 0.62 : e.len - 0.62; // the wall hides the rear half of a side
    for (const k of [1, 2, 3]) if (q > 0.9) window(F, m, SILL[k], 1.1, H - 0.1); else F.window(beside, SILL[k], 0.5, H - 0.1, { ...o, arch: true, bars: [0, 1] });
    F.window(m, EAVE + 0.75, 0.85, 1.75, { ...o, arch: true });
    for (let y = HANG + 0.4; y < y1 - 0.5; y += 0.62) if (Math.abs(y - EAVE) > 0.6) F.lines([y], 0.2, GREY); corbels(f, e, EAVE - 0.1, WALL, { pitch: 0.4, w: 0.18, h: 0.3, d: 0.22 });
  });
  const dome = [[r + 0.3, 0.12], [r - 0.1, 0.45], [r + 0.08, 0.95], [r + 0.02, 1.4], [r - 0.45, 2.1], [r - 1.15, 2.75], [0.55, 3.2], [0.25, 3.6], [0.16, 3.9]]; A.stack(dome.map(([q, h]) => [q, y1 + h]), ONION);
  A.faces(r, -0.2, (e) => f.dormer(...at(e, e.len / 2), ...e.n, y1 + 0.75, 0.5, 0.6, 0.9, ONION, ONION, { rise: 0.4, trim: 0.1, frame: ONION, bar: INK, bars: [0, 0], depth: 0.05 }));
  p.lathe([[0.5, 0], [0.16, 0.12], [0.1, 0.45], [0.26, 0.6], [0.3, 0.78], [0.2, 0.98], [0.04, 1.08], [0.02, 2.5]], 10, ONION, c.x, y1 + 3.75, c.z);
}
/** The round bay at the bend, on a striped column, with a large onion. */
function round(p, f) {
  const A = around(p, MIDDLE, 20), ring = A.ring(R), y1 = EAVE + 3.2, foot = around(p, { ...MIDDLE, z: MIDDLE.z - 1.85 }, 10);
  A.stack([[0.9, HANG - 0.95], [1.9, HANG - 0.6], [R + 0.15, HANG - 0.25], [R + 0.15, HANG]], GREY); f.walls(ring, HANG, y1, WALL); foot.stack([[0.05, SHOPS - 0.5], [0.42, SHOPS + 0.05], [0.42, SHOPS + 0.2]], GREY); f.walls(foot.ring(0.36), SHOPS + 0.2, HANG - 0.6, WALL); for (let y = SHOPS + 0.5; y < HANG - 0.9; y += 0.55) f.band(foot.ring(0.36), y, y + 0.18, 0.02, GREY); f.band(foot.ring(0.36), SHOPS + 0.2, SHOPS + 0.45, 0.14, GREY); f.band(foot.ring(0.36), HANG - 1.1, HANG - 0.85, 0.14, GREY);
  for (const [a, b, d, hex] of [[SILL[1] + 2.85, SILL[1] + 3.05, 0.18, GREY], [SILL[1] + 3.45, SILL[1] + 3.6, 0.12, GREY], [SILL[2] + 2.85, SILL[2] + 3.05, 0.18, GREY], [SILL[2] + 3.45, SILL[2] + 3.6, 0.12, GREY], [EAVE - 0.1, EAVE + 0.12, 0.26, GREY], [EAVE + 0.12, EAVE + 0.45, 0.4, LEAD], [y1 - 0.3, y1 - 0.1, 0.18, WALL], [y1 - 0.1, y1 + 0.1, 0.32, LEAD]]) f.band(ring, a, b, d, hex);
  const LOOKS = [-0.72, 0, 0.72]; // its windows, by their angle
  for (const a of LOOKS) {
    const n = [MIDDLE.n[0] * Math.cos(a) - MIDDLE.n[1] * Math.sin(a), MIDDLE.n[0] * Math.sin(a) + MIDDLE.n[1] * Math.cos(a)], put = (y, w, h, more) => f.window(MIDDLE.x + n[0] * R, MIDDLE.z + n[1] * R, ...n, y, w, h, { ...o, fw: 0.08, proud: 0.02, ...more });
    for (const k of [1, 2, 3]) put(SILL[k], a ? 0.8 : 1.2, H + 0.1); put(EAVE + 0.75, a ? 0.8 : 1.1, 1.8, { arch: true });
  }
  A.faces(R, -0.1, (e, q) => {
    const a = Math.acos(Math.min(1, q)); corbels(f, e, EAVE - 0.1, WALL, { pitch: 0.4, w: 0.18, h: 0.3, d: 0.2 });
    if (LOOKS.every((v) => Math.abs(Math.abs(v) - a) > 0.13)) front(f, e).lines([1, 2, 3].flatMap((k) => [0.1, 0.65, 1.2, 1.75, 2.25].map((v) => SILL[k] + v)), 0.2, GREY);
  });
  p.lathe([[R + 0.3, 0.1], [2.1, 0.35], [1.85, 0.6], [2.1, 1.05], [2.28, 1.7], [2.2, 2.35], [1.85, 3.05], [1.3, 3.7], [0.75, 4.2], [0.42, 4.6], [0.3, 4.95], [0.55, 5.1], [0.55, 5.2], [0.2, 5.4], [0.32, 5.65], [0.2, 5.9], [0.05, 6], [0.03, 8.6]], 20, ONION, MIDDLE.x, y1, MIDDLE.z);
}

function build(p, f, drop) {
  const V = ([x, z], y) => [x, y, z];
  LOWEDGE.forEach((e, i) => { const n = [e.n[0], 0, e.n[1]], q = (hex, a, b, c = b) => f.quad(hex, V(e.a, a), V(e.b, a), V(e.b, c), V(e.a, b), n); if (i < 6) return q(YARD, -drop, i ? BACK : EAVE, i === 5 ? EAVE : BACK); q(FOOT, -drop, 0.45); q(LOW, 0.45, SHOPS); q(WALL, SHOPS, EAVE); });
  roof(p, f); round(p, f); for (const c of TURRETS) square(p, f, c);
  for (const e of LOWEDGE.slice(6)) { ledge(f, e, SHOPS - 0.05, SHOPS + 0.2, 0.32, GREY); ledge(f, e, SHOPS + 0.2, SHOPS + 0.28, 0.4, LEAD); }
  for (const e of [6, 8, 9, 11].map((i) => LOWEDGE[i])) { corbels(f, e, EAVE - 0.3, WALL, { pitch: 0.55, w: 0.24, h: 0.32, d: 0.2 }); ledge(f, e, EAVE - 0.3, EAVE - 0.12, 0.26, WALL); ledge(f, e, EAVE - 0.12, EAVE + 0.06, 0.42, LEAD); }

  const glass = { ...o, fw: 0.12, frame: LOW, bar: INK, depth: 0.25 }, fronts = new Map();
  for (const e of STREET) {
    const F = front(f, e), cols = COLS.get(e), order = [...cols].sort((a, b) => a - b), pitch = order[1] - order[0]; fronts.set(e, F);
    for (const t of cols) SILL.forEach((y) => window(F, t, y));
    // Between the windows: a pale and a dark dash on three floors, a grey panel on the fourth.
    for (let i = 0; i <= order.length; i++) {
      const t = i ? order[i - 1] + pitch / 2 : order[0] - pitch / 2; if (t < 0.5 || t > e.len - 0.5) continue; for (const y of SILL.slice(0, 3)) { F.block(t, 0.55, y + H - 0.42, y + H - 0.24, 0.02, GREY); F.block(t, 0.8, y + 0.42, y + 0.53, 0.02, INK); }
      F.keep(t - 0.42, t + 0.42, SILL[3], SILL[3] + 2.3); F.block(t, 0.72, SILL[3] + 0.05, SILL[3] + 2.2, 0.06, PANEL); F.block(t, 0.42, SILL[3] + 0.3, SILL[3] + 1.95, 0.1, GREY);
    }
    const span = OPEN.get(e); F.lines([0.1, 0.6, 1.1, 1.6, 2.1].map((v) => SILL[3] + v), 0.18, GREY, ...span); lines(F, ...span); F.lines([EAVE - 0.95], 0.12, INK, ...span);
    for (const i of e === NW ? [1, 4] : [1, 3, 5].filter((i) => i < cols.length)) gable(f, e, cols[i]);
  }
  const [E0, F, G, W] = STREET.map((e) => fronts.get(e));
  // The windows beside the column at the bend, on the first floor and in the shops.
  for (const [Q, t] of [[F, BEND], [G, 1.3]]) { window(Q, t, SILL[0]); shop(p, Q, t, 1.7, 3.1, glass); }
  for (const y of SILL.slice(0, 3)) { rail(f, NE, ne[3], y - 0.12, 1.5, 0.95); rail(f, NW, (nw[2] + nw[3]) / 2, y - 0.12, 2.75, 0.95); rail(f, WEST, west[1], y - 0.12, 1.3, 0.9); }
  // Street level, from the photo on the square: a door under the single balcony, another between the gateway and a shop window, a wide entrance west of the bend.
  const wide = { ...glass, bars: [1, 0] };
  gateway(F, GATE); for (const i of [0, 4, 5, 6]) shop(p, F, ne[i], 1.9, 3.1, wide); for (const i of [1, 3]) door(p, F, ne[i], 1.35, 3.1, { ...o, frame: LOW });
  for (const i of [1, 2, 3, 4, 5]) shop(p, G, nw[i], 1.9, 3.1, wide); door(p, G, nw[0], 1.9, 3.1, { ...glass, glass: INK }); awning(f, at(NW, nw[0]), NW.n, 4.4, 2.95, 3.4, 0.9, flat('#7d2b2a'));
  gateway(W, WESTGATE); for (const i of [0, 1, 5]) shop(p, W, west[i], 1.9, 3.1, wide); door(p, W, west[4], 1.4, 3.1, { ...o, frame: LOW }); COLS.get(EAST).forEach((t, i) => (i === 2 ? door(p, E0, t, 1.4, 3.1, { ...o, frame: LOW }) : shop(p, E0, t, 1.7, 3.1, wide)));
  for (const e of [EASTCUT, WESTCUT]) { const Q = front(f, e); if (e === WESTCUT) door(p, Q, e.len / 2, 1.3, 3.1, { ...o, frame: LOW }); window(Q, e.len / 2, SILL[0], 1); Q.lines([0.15, 0.7, 1.25, 1.8, 2.35].map((v) => SILL[0] + v), 0.2, GREY); }
  for (const [Q, ts] of [[F, [2.5, NE.len - 2.6]], [G, [2.6, NW.len - 2.5]], [W, [2.5, WEST.len - 0.3]], [E0, [0.3, EAST.len - 2.5]]]) for (const t of ts) Q.drain(t, -drop, EAVE - 0.4, PIPE);

  back(f, [Y1, Y2, Y3, Y4], [0, 1, 2, 3], [1.4, ...SILL.slice(0, 3), SILL[3] - 0.2], { frame: YARD, bar: YARDSASH });
  for (const [x, z] of STAIRS) {
    const n = [0, 1], A = around(p, { x, z, n }, 12); f.walls(A.ring(2), -drop, BACK + 0.4, YARD); A.stack([[2.25, BACK + 0.3], [2.25, BACK + 0.5], [0.05, BACK + 1.9]], RED);
    A.faces(2, 0.8, (e) => SILL.forEach((y) => front(f, e).window(e.len / 2, y - 1.8, 0.65, 1.4, { frame: YARD, bar: YARDSASH, bars: [0, 1], fw: 0.05, out: 0.02, depth: 0 })));
  }
}
