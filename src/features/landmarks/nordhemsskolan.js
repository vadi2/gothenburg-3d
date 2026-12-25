// Nordhemsskolan, 1914-17: two long brick houses under steep tiled roofs, a lower one across the north end and an open arcade between them.
// Plans follow the map; roofs, dormers and chimneys the city's aerial photo of 2025. Both south gables, the arcade, the towers in the yard and the rows of windows towards the south
// are read off photographs (the school seen from the south in 1916, the yard, both gables after their repair in 2014); heights are scaled in them.
// Guesses: the fronts to the streets in the west, north and east (same windows, as many floors as the slope leaves room for), the north gables, the doors, the ceiling of the arcade.
import { paint } from '../../core/landmark-kit.js';
import { bow, crown } from './barken-west.js';
import { wall } from './facade.js';
import { front } from './haga-corners.js';
import { edge, off } from './linne-row.js';
import { onto } from './corner-turrets.js';
import { at } from './school-jarntorget.js';

const WALL = paint('#b27f6c', 'brick'), RIM = paint('#98695b', 'brick'), TILE = paint('#c06d49', 'tile'), ROCK = paint('#7c756b', 'rubble'), SILL = paint('#8f8982', 'step'), PLASTER = paint('#cfc5b0', 'ochre');
const GREEN = paint('#565c4c', 0), PLUM = paint('#4b3438', 'copper'), RED = paint('#a24f43', 'copper'), OAK = paint('#5b4433', 'wood');
const O = [-1004, 1422];

/** House on four corners: s runs along it from north to south (or west to east), t across it, both in metres. */
function body(A, B, C, D) {
  const [a, b, c, d] = [A, B, C, D].map(([x, z]) => [x - O[0], z - O[1]]), mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const L = (len(a, b) + len(d, c)) / 2, W = (len(a, d) + len(b, c)) / 2;
  return { L, W, pt: (s, t) => mix(mix(a, b, s / L), mix(d, c, s / L), t / W) };
}
const WEST = body([-1018.6, 1391.3], [-1020.3, 1470.7], [-1040, 1470], [-1038.1, 1389.3]);
const EAST = body([-990.3, 1392.2], [-994.9, 1438.4], [-974.9, 1440.3], [-968.2, 1391.7]);
const NORTH = body([-1024.5, 1391], [-981, 1392.6], [-979.8, 1375.5], [-1024.1, 1372.8]);
const ARCADE = body([-1019.8, 1425.3], [-993.6, 1427.85], [-994.7, 1438.4], [-1019.7, 1436.1]);
const BAYS = 8, DEEP = 0.65;
const quad = (h, s0, s1, t0, t1) => [h.pt(s0, t0), h.pt(s1, t0), h.pt(s1, t1), h.pt(s0, t1)];
const piers = () => { const w = ARCADE.L / BAYS, out = []; for (let i = 0; i <= BAYS; i++) for (const t of [0, ARCADE.W - DEEP]) out.push(quad(ARCADE, Math.max(0, i * w - 0.45), Math.min(ARCADE.L, i * w + 0.45), t, t + DEEP)); return out; };
const [T1, T2, BACK] = [[9.8, 15.5], [26, 32.3], 5.4]; // the two towers in the yard of the east house; between them its wall stands back

export default [{
  name: 'Nordhemsskolan', at: [-1030, 1430], origin: O, heading: 0, door: [-1, 15], open: true, unplanted: true, build,
  solids: [quad(WEST, 0, WEST.L, 0, WEST.W), quad(NORTH, 0, NORTH.L, 0, NORTH.W), quad(EAST, 0, EAST.L, BACK, EAST.W), quad(EAST, 0, T1[1], 0, BACK), quad(EAST, T2[0], EAST.L, 0, BACK), ...piers()],
}];

function build(p, f, drop) {
  const V = ([x, z], y) => [x, y, z], o = { frame: GREEN, bar: GREEN, bars: [3, 3], thick: 0.016, fw: 0.07, out: 0.01, depth: 0.16, lit: 0.45 };
  /** Wall between two points of a house, left to right as seen from outside; `inside` = any point behind it. */
  const side = (a, b, inside) => { const e = edge(a, b); return (inside[0] - a[0]) * e.n[0] + (inside[1] - a[1]) * e.n[1] > 0 ? edge(b, a) : e; };
  /** Brick on a foot of blasted rock that follows the ground. */
  const rise = (e, top, foot = 0.5) => { const g = (x, z) => Math.min(foot, p.ground(x, z) + 1.3); wall(f, e, -drop, g, ROCK); wall(f, e, g, top, WALL); return front(f, e); };
  const pane = (F, t, y, w, h, arch = false, q = {}) => { F.window(t, y, w, h, { ...o, arch, ...q }); if (arch) bow(f, F.e, t, y + h - (arch === true ? w / 2 : arch), w / 2 + 0.08, (arch === true ? w / 2 : arch) + 0.08, 0.22, RIM, 0.012, 8); else F.block(t, w + 0.24, y + h + 0.07, y + h + 0.3, 0.012, RIM); };
  /** Rows of windows; a row starts where the ground is far enough below it. */
  const rows = (F, ts, ys, w, h) => { for (const y of ys) for (const t of ts) if (p.ground(...at(F.e, t)) < y - 0.5) pane(F, t, y, w, h); };
  const spread = (a, b, step) => { const n = Math.max(1, Math.round((b - a) / step)); return Array.from({ length: n }, (_, i) => a + ((i + 0.5) * (b - a)) / n); };

  /** Sunk panel that ends in two round arches, over a sill of stone. */
  const twin = (F, t, y0, y1, w, sill = true) => {
    const r = w / 4, ys = y1 - r, d = 0.09, blind = { glass: WALL, door: false, fw: 0, out: 0, bars: [0, 0], depth: d }, P = onto(...at(F.e, t), F.e.n), S = [F.e.n[1], -F.e.n[0]];
    F.window(t, y0, w, ys - 0.02 - y0, blind); const line = [[w / 2, y0]];
    for (const c of [r, -r]) { F.window(t + c, ys - 0.02, w / 2, r + 0.02, { ...blind, arch: true }); ringOf(f, F.e, t + c, ys, r, 0, 0.012, Math.sign(c)); for (let i = 0; i <= 6; i++) line.push([c + Math.cos((i * Math.PI) / 6) * r, ys + Math.sin((i * Math.PI) / 6) * r]); }
    line.push([-w / 2, y0]);
    for (let i = 0; i < line.length; i++) { const a = line[i], b = line[(i + 1) % line.length], u = b[1] - a[1], v = a[0] - b[0]; if (Math.hypot(u, v) > 1e-3) f.quad(WALL, P(...a, 0), P(...b, 0), P(...b, -d), P(...a, -d), [-S[0] * u, -v, -S[1] * u]); }
    if (sill) F.block(t, w + 0.3, y0 - 0.17, y0, 0.12, SILL);
  };
  /** Pointed top of a wall, with a border of bricks on edge under the tiles. */
  const gable = (e, y0, y1) => {
    const m = at(e, e.len / 2), N = [e.n[0], 0, e.n[1]], q = [e.n[0] * 0.03, e.n[1] * 0.03], up = (x, y) => [x[0] + q[0], y, x[1] + q[1]];
    f.tri(WALL, V(e.a, y0), V(e.b, y0), V(m, y1), N); for (const c of [e.a, e.b]) f.quad(RIM, up(c, y0), up(m, y1), up(m, y1 - 0.42), up(c, y0 - 0.42), N);
  };
  /** One slope of a roof, from t0 (the eaves, or higher up) to the ridge at t1; it hangs `lip` metres over the wall. */
  const slope = (h, s0, s1, t0, t1, y0, y1, lip = 0.45) => {
    const k = (y1 - y0) / Math.abs(t1 - t0), q = Math.sign(t0 - t1), te = t0 + q * lip, ye = y0 - lip * k, a = h.pt(s0, t0), b = h.pt(s0, t1), l = Math.hypot(a[0] - b[0], a[1] - b[1]), N = [((a[0] - b[0]) / l) * k, 1, ((a[1] - b[1]) / l) * k];
    f.quad(TILE, V(h.pt(s0, te), ye), V(h.pt(s1, te), ye), V(h.pt(s1, t1), y1), V(h.pt(s0, t1), y1), N);
    if (!lip) return;
    f.quad(OAK, V(h.pt(s0, te), ye - 0.03), V(h.pt(s1, te), ye - 0.03), V(h.pt(s1, t0), y0 - 0.03), V(h.pt(s0, t0), y0 - 0.03), N.map((v) => -v));
    const e = side(h.pt(s0, te), h.pt(s1, te), h.pt((s0 + s1) / 2, t1)); f.block(...at(e, e.len / 2), ...e.n, e.len, ye - 0.12, ye + 0.03, 0.13, PLUM); // gutter
  };
  const dormers = (e, ts, inset, y, w = 0.95, h = 1.05) => { for (const t of ts) { const q = w / 2 + 0.16; crown(f, e, t, [[q, y - 0.3], [q, y + h], [q * 0.72, y + h + 0.26], [0, y + h + 0.38]], -inset, inset + 1.7, PLUM, PLUM, TILE); f.window(...off(at(e, t), e.n, -inset), ...e.n, y + 0.05, w, h, { ...o, arch: 0.25, bars: [1, 1], out: 0.03, depth: 0.06 }); } };
  const stacks = (h, list, y0, y1, w = 1.3) => { for (const [s, l] of list) { p.prism(quad(h, s - l / 2, s + l / 2, h.W / 2 - w / 2, h.W / 2 + w / 2), y0, y1, PLUM, PLUM); p.prism(quad(h, s - l / 2 - 0.1, s + l / 2 + 0.1, h.W / 2 - w / 2 - 0.1, h.W / 2 + w / 2 + 0.1), y1, y1 + 0.12, PLUM, PLUM); } };
  /** Wing across a long house: its ridge runs into the main roof (eaves at y0, slope k). `t` = its front, `dir` = the way into the house. */
  const cross = (h, s, hw, t, dir, y0, k, eave, hip) => {
    const top = eave + hw * k, T = (y) => (y - y0) / k, wallT = dir > 0 ? 0 : h.W, X = (u) => wallT + dir * u, front0 = t, ridge0 = hip ? t + dir * hw : t, mid = h.pt(s, h.W / 2), lip = 0.35;
    const F = rise(side(h.pt(s - hw, front0), h.pt(s + hw, front0), mid), eave);
    if (!hip) gable(F.e, eave, top);
    for (const q of [-1, 1]) {
      const c = h.pt(s + q * hw, front0), e = side(c, h.pt(s + q * hw, X(T(eave))), h.pt(s, front0)); rise(e, eave);
      const N = [e.n[0] * k, 1, e.n[1] * k], a = h.pt(s + q * (hw + lip), front0 - (hip ? dir * lip : dir * 0.12)), b = h.pt(s + q * (hw + lip), X(T(eave - lip * k))), y = eave - lip * k, r0 = h.pt(s, hip ? ridge0 : ridge0 - dir * 0.12), r1 = h.pt(s, X(T(top)));
      f.quad(TILE, V(a, y), V(b, y), V(r1, top), V(r0, top), N); f.quad(OAK, V(a, y - 0.02), V(b, y - 0.02), V(r1, top - 0.02), V(r0, top - 0.02), N.map((v) => -v));
    }
    if (hip) { const y = eave - lip * k, [a, b] = [-1, 1].map((q) => h.pt(s + q * (hw + lip), front0 - dir * lip)), r = h.pt(s, ridge0), n = F.e.n; f.tri(TILE, V(a, y), V(b, y), V(r, top), [n[0] * k, 1, n[1] * k]); const g = side(a, b, mid); f.block(...at(g, g.len / 2), ...g.n, g.len, y - 0.12, y + 0.03, 0.12, PLUM); }
    return F;
  };

  // The west house: three floors over the yard, four towards the street, two storeys of roof.
  {
    const h = WEST, { L, W } = h, EAVE = 13.8, TOP = 24, k = (TOP - EAVE) / (W / 2), mid = h.pt(L / 2, W / 2), Y = [1.9, 5.9, 9.9], roof = (s0, s1, t0) => slope(h, s0, s1, t0, W / 2, EAVE + t0 * k, TOP, t0 ? 0.3 : 0.45);
    const A = [28.5, 5], B = [49.3, 4.6], IN = 3.3, cut = [A[0] + A[1], B[0] - B[1]];
    for (const [s0, s1] of [[0, A[0] - A[1]], [B[0] + B[1], L]]) {
      const F = rise(side(h.pt(s0, 0), h.pt(s1, 0), mid), EAVE), n = F.e.len / 9; // windows in threes, a rainwater pipe between them
      for (let i = 0; i < 9; i++) for (const y of Y) pane(F, (i + 0.5 + [0.12, 0, -0.12][i % 3]) * n, y, 1.55, 1.95);
      for (const i of [3, 6]) F.drain(i * n, -drop, EAVE - 0.4, PLUM, 0.06); for (const i of [1, 4, 7]) F.window((i + 0.5) * n, 0.62, 1, 0.55, { ...o, bars: [2, 0] });
      roof(s0 ? s0 : -0.1, s0 ? L + 0.1 : s1, 0); dormers(F.e, spread(1.4, F.e.len - 1.4, 3), 1.5, EAVE + 1.5 * k + 0.35); dormers(F.e, spread(1.4, F.e.len - 1.4, 3), 4.6, EAVE + 4.6 * k + 0.35);
    }
    for (const [s, hw] of [A, B]) {
      const F = cross(h, s, hw, -0.35, 1, EAVE, k, 17.3, true), m = F.e.len / 2; for (const y of Y) for (const t of [-2.6, 0, 2.6]) if (t || y > 2) pane(F, m + t, y, 1.3, 1.95);
      for (const t of [-2.8, -1.4, 0, 1.4, 2.8]) pane(F, m + t, 14.2, 0.8, 1.8, true); const y = p.ground(...at(F.e, m)) + 0.06; F.window(m, y, 1.7, 3.1, { ...o, glass: OAK, bar: OAK, arch: true, bars: [1, 1], door: true, panes: true }); bow(f, F.e, m, y + 2.25, 0.92, 0.92, 0.36, RIM, 0.04, 10);
    }
    { // behind the arcade the wall stands back over its roof
      const F = front(f, side(h.pt(cut[0], IN), h.pt(cut[1], IN), h.pt(cut[0], W))); wall(f, F.e, 3, EAVE + IN * k, WALL); for (const t of spread(0.4, F.e.len - 0.4, 3.2)) { pane(F, t, 9.9, 1.55, 1.95); pane(F, t, 14, 1.55, 1.95); }
      wall(f, side(h.pt(cut[0], 0), h.pt(cut[1], 0), mid), -drop, 3.5, WALL); roof(...cut, IN); roof(A[0] - A[1], cut[0], IN); roof(cut[1], B[0] + B[1], IN); dormers(F.e, spread(0, F.e.len, 3.4), 1.6, EAVE + (IN + 1.6) * k + 0.3, 0.7, 0.7);
    }
    const S = rise(side(h.pt(0, W), h.pt(L, W), mid), EAVE), over = [12.2, 65.3], ends = [-0.1, ...over.flatMap((c) => [c - 3.6, c + 3.6]), L + 0.1]; for (let i = 0; i < 5; i++) slope(h, ends[i], ends[i + 1], W, W / 2, EAVE, TOP, i % 2 ? 0 : 0.45); // no eaves in front of the two gables
    const free = (t) => over.every((c) => Math.abs(t - c) > 4.6); rows(S, spread(0.8, L - 0.8, 2.75).filter(free), [-2, ...Y], 1.55, 1.95); dormers(S.e, spread(18.5, 59, 6.6), 1.6, EAVE + 1.6 * k + 0.35);
    for (const s of over) { const F = cross(h, s, 3.6, W + 0.3, -1, EAVE, k, 17.6, false), m = F.e.len / 2; rows(F, [m - 1.9, m, m + 1.9], [-2, ...Y], 1.3, 1.95); pane(F, m, 14, 1.3, 1.95, true); for (const t of [-1.9, 1.9]) pane(F, m + t, 14, 1.3, 1.95, true); twin(F, m, 17.6, 20, 1.6); }
    // South gable: a wide arch at the bottom, windows in pairs above it, seven sunk panels that climb with the roof.
    const G = rise(side(h.pt(L, 0), h.pt(L, W), mid), EAVE), m = G.e.len / 2; gable(G.e, EAVE, TOP);
    pane(G, m, 1.1, 4.2, 3.5, 1.1, { bars: [9, 5] }); for (const u of [-1.05, 0, 1.05]) p.prism([[-0.06, -0.15], [0.06, -0.15], [0.06, 0.02], [-0.06, 0.02]].map(([c, d]) => off(at(G.e, m + u + c), G.e.n, d)), 1.1, 4.5 - Math.abs(u) * 0.12, GREEN, GREEN); for (const s of [-1, 1]) { pane(G, m + s * 6, 1.5, 1.7, 2.1); pane(G, m + s * 0.95, 6, 1.4, 2.7); pane(G, m + s * 0.9, 9.8, 1.3, 2.1, true); }
    for (let i = -3; i <= 3; i++) {
      const t = m + i * 2.1, b = Math.abs(i); twin(G, t, 13, 22.3 - b * 2.1 * k, 1.75); if (b < 2) G.window(t, 13.15, 1.15, 1.75, { ...o, arch: true, proud: -0.09, out: 0.03, depth: 0 });
      else ringOf(f, G.e, t, 14.3, 0.58, 0, -0.075);
      if (b < 3) G.window(t, 16, 0.95, 1.35, { ...o, arch: 0.2, bars: [3, 2], proud: -0.09, out: 0.03, depth: 0 });
    }
    const H = rise(side(h.pt(0, 0), h.pt(0, W), mid), EAVE); gable(H.e, EAVE, TOP); rows(H, [14.4, 17.4], [-2, ...Y], 1.55, 1.95); rows(H, [2.2, 5.2], [Y[2]], 1.55, 1.95); for (let i = -3; i <= 3; i++) twin(H, m + i * 2.1, 14.4 - 1.4 * (Math.abs(i) > 2), 22.3 - Math.abs(i) * 2.1 * k, 1.75);
    stacks(h, [[10.5, 3.4], [25.5, 3.4], [38, 2.6], [45, 2.6], [51, 3], [64.5, 3.4]], 22.5, 25.3);
  }

  // The east house: two floors over the yard, more down to Nordhemsgatan.
  {
    const h = EAST, { L, W } = h, EAVE = 9.3, TOP = 19.5, k = (TOP - EAVE) / (W / 2), mid = h.pt(L / 2, W / 2), Y = [2.2, 6.2], roof = (s0, s1, t0, lip) => slope(h, s0, s1, t0, W / 2, EAVE + t0 * k, TOP, lip);
    const N1 = rise(side(h.pt(0, 0), h.pt(T1[0], 0), mid), EAVE), S1 = rise(side(h.pt(T2[1], 0), h.pt(L, 0), mid), EAVE), R = rise(side(h.pt(T1[1], BACK), h.pt(T2[0], BACK), h.pt(20, W)), EAVE + BACK * k);
    rows(N1, spread(0.5, N1.e.len - 0.5, 3), Y, 1.75, 2);
    for (const t of spread(0.5, S1.e.len - 0.5, 3)) { const z = at(S1.e, t)[1]; if (z < 5) pane(S1, t, Y[0], 1.75, 2); if (z > 7.5 && z < 13) pane(S1, t, 7.4, 1.75, 1.4); else pane(S1, t, Y[1], 1.75, 2); } // the arcade stands before this wall, up to 7 m
    for (const t of spread(0.6, R.e.len - 0.6, 3)) for (const y of [2.2, 6.2, 10.6]) pane(R, t, y, 1.75, 2);
    roof(-0.1, T1[0], 0); roof(T2[1], L + 0.1, 0); roof(T1[1], T2[0], BACK, 0.3); roof(T1[0], T1[1], 3.5, 0); roof(T2[0], T2[1], 3.5, 0); dormers(S1.e, [4], 1, EAVE + 1.35, 1.4, 1.75); dormers(R.e, spread(0.5, R.e.len - 0.5, 3), 1.7, EAVE + (BACK + 1.7) * k + 0.25, 0.6, 0.6);
    // The towers: gables to the north and south, eaves to the yard, a slit of a window.
    for (const [s0, s1] of [T1, T2]) {
      const t0 = -0.2, t1 = 8, e0 = 13.6, top = 17.4, tm = (t0 + t1) / 2, c = h.pt((s0 + s1) / 2, tm), F = rise(side(h.pt(s0, t0), h.pt(s1, t0), c), e0), m = F.e.len / 2;
      pane(F, m, 9.6, 0.8, 2.5, true); for (const t of [-1.3, 1.3]) pane(F, m + t, 6.2, 1.2, 2); const y = p.ground(...at(F.e, m)) + 0.06; F.window(m, y, 1.6, 2.9, { ...o, glass: OAK, bar: OAK, arch: true, bars: [1, 1], door: true, panes: true }); bow(f, F.e, m, y + 2.1, 0.87, 0.87, 0.36, RIM, 0.04, 10);
      for (const s of [s0, s1]) { const G = rise(side(h.pt(s, t0), h.pt(s, t1), c), e0), y1 = (t) => top - 0.75 - Math.abs(t - tm) * 0.93, wide = (t) => (G.e.a[0] < G.e.b[0] ? t - t0 : t1 - t); gable(G.e, e0, top); for (const [t, b] of [[2.1, 12.4], [3.9, 14.2]]) twin(G, wide(t), b, y1(t) - 0.35, 1.5, false); }
      const q = (s, t, y) => V(h.pt(s, t), y), kt = (top - e0) / (tm - t0); // roof of its own
      for (const d of [-1, 1]) { const te = d < 0 ? t0 - 0.35 : t1 + 0.35, ye = e0 - 0.35 * kt, n = side(h.pt(s0, te), h.pt(s1, te), c).n; f.quad(TILE, q(s0 - 0.1, te, ye), q(s1 + 0.1, te, ye), q(s1 + 0.1, tm, top), q(s0 - 0.1, tm, top), [n[0], 1, n[1]]); f.quad(OAK, q(s0 - 0.1, te, ye - 0.02), q(s1 + 0.1, te, ye - 0.02), q(s1 + 0.1, tm, top - 0.02), q(s0 - 0.1, tm, top - 0.02), [-n[0], -1, -n[1]]); }
      const g = side(h.pt(s0, t0 - 0.35), h.pt(s1, t0 - 0.35), c); f.block(...at(g, g.len / 2), ...g.n, g.len, 13.15, 13.3, 0.12, PLUM); F.drain(F.e.len - 0.2, -drop, 13.2, PLUM, 0.06);
    }
    const S = rise(side(h.pt(0, W), h.pt(L, W), mid), EAVE); slope(h, -0.1, L + 0.1, W, W / 2, EAVE, TOP); rows(S, spread(0.8, S.e.len - 0.8, 3.2), [-5.8, -1.8, ...Y], 1.75, 2); dormers(S.e, spread(6, S.e.len - 6, 3.4), 2.1, EAVE + 2.1 * k + 0.3);
    // South gable: two tall pairs of windows, panels with windows in the middle five.
    const G = rise(side(h.pt(L, 0), h.pt(L, W), mid), EAVE), m = G.e.len / 2; gable(G.e, EAVE, TOP);
    for (const s of [-1, 1]) { pane(G, m + s * 0.95, 2, 1.3, 2.4); pane(G, m + s * 0.95, 5.1, 1.3, 2.4, true); } pane(G, m - 5.6, 1.4, 1.9, 1.4); for (const u of [0, Math.PI]) ringOf(f, G.e, m - 5.6, 5.9, 0.75, u);
    for (let i = -3; i <= 3; i++) { const t = m + i * 2.1, b = Math.abs(i); twin(G, t, 8.4, 17.9 - b * 2.1 * k, 1.75); if (b < 3) G.window(t, 9.6, 1.1, 2.15, { ...o, arch: true, proud: -0.09, out: 0.03, depth: 0 }); }
    const H = rise(side(h.pt(0, 0), h.pt(0, W), mid), EAVE); gable(H.e, EAVE, TOP); rows(H, [2.5, 5.6], [-5.8, -1.8, ...Y], 1.75, 2); for (let i = -3; i <= 3; i++) twin(H, m + i * 2.1, 10.4 - 1.6 * (Math.abs(i) > 2), 17.9 - Math.abs(i) * 2.1 * k, 1.75);
    stacks(h, [[7, 3], [17.5, 3.4], [28, 3.4], [37, 3]], 18, 20.8);
  }

  // The lower house across the north end, high above the street, with a square tower on its corner.
  {
    const h = NORTH, { L, W } = h, EAVE = 4.8, TOP = 10.2, mid = h.pt(L / 2, W / 2), F = rise(side(h.pt(0, 0), h.pt(L, 0), mid), EAVE); rows(F, spread(7, 33, 3.2), [1.5], 1.9, 2.2);
    const S = rise(side(h.pt(0, W), h.pt(L, W), mid), EAVE), G = rise(side(h.pt(L, 0), h.pt(L, W), mid), EAVE), Q = rise(side(h.pt(0, 0), h.pt(0, W), mid), EAVE); gable(G.e, EAVE, TOP); gable(Q.e, EAVE, TOP);
    slope(h, -0.1, L + 0.1, 0, W / 2, EAVE, TOP); slope(h, -0.1, 6, W, W / 2, EAVE, TOP, 0); slope(h, 6, L + 0.1, W, W / 2, EAVE, TOP);
    rows(S, spread(0.8, L - 7, 3.1), [-10.2, -6.3, -2.4, 1.5], 1.75, 2.1); for (const [e, ts] of [[G, [2.6, 5.7, 11, 14]], [Q, [11, 14]]]) rows(e, ts.filter((t) => t < e.e.len - 1.5), [-10.2, -6.3, -2.4, 1.5], 1.6, 2.1); for (const i of [-1, 0, 1]) twin(G, G.e.len / 2 + i * 2.1, 5, 9 - Math.abs(i) * 1.4, 1.7);
    // The tower's walls rise clear of the long roof behind them; windows only in the two that are free.
    const T = quad(h, -0.25, 6, W - 6, W + 0.25), c = h.pt(3, W - 3); T.forEach((a, i) => { const e = side(a, T[(i + 1) % 4], c); if (i < 2) return wall(f, e, -drop, 9, WALL); const b = rise(e, 9); rows(b, [1.7, 4.4], [-6.3, -2.4, 1.5], 1.4, 2.1); for (const t of [1.6, 3.1, 4.6]) pane(b, t, 6.6, 0.7, 1.4, true); });
    const lip = p.grow(T, 0.4); p.prism(lip, 8.95, 9.1, RED, RED); p.walls(lip, 9.1, 11.9, RED, p.grow(T, -3)); stacks(h, [[9, 1.4], [37, 1.4]], 9, 11.4, 1);
  }

  // The arcade: eight round arches on both sides under a low roof of its own.
  {
    const h = ARCADE, { L, W } = h, EAVE = 3.75, TOP = 7, w = L / BAYS, r = 1.16, SPRING = 1.75, K = 10;
    for (const [t, dir] of [[0, 1], [W, -1]]) {
      const outer = side(h.pt(0, t), h.pt(L, t), h.pt(L / 2, W / 2)), inside = side(h.pt(0, t + dir * DEEP), h.pt(L, t + dir * DEEP), h.pt(L / 2, t)), flip = (e, u) => (e === outer ? u : e.len - u), k = outer.len / L;
      for (const e of [outer, inside]) for (let i = 0; i < BAYS; i++) {
        const m = (i + 0.5) * w * k, P = (u, y) => V(at(e, (flip(e, m + u) / outer.len) * e.len), y), N = [e.n[0], 0, e.n[1]], hw = (w * k) / 2; // both faces have the same openings
        for (const s of [-1, 1]) { f.quad(WALL, P(s * r, -drop), P(s * hw, -drop), P(s * hw, SPRING), P(s * r, SPRING), N); f.quad(WALL, P(s * r, SPRING), P(s * hw, SPRING), P(s * hw, EAVE), P(s * r, EAVE), N); }
        for (let j = 0; j < K; j++) { const [a, b] = [j, j + 1].map((q) => [Math.cos((q * Math.PI) / K) * r, SPRING + Math.sin((q * Math.PI) / K) * r]); f.quad(WALL, P(...a), P(...b), P(b[0], EAVE), P(a[0], EAVE), N); }
        if (e === outer) bow(f, e, m, SPRING, r + 0.01, r + 0.01, 0.34, RIM, 0.015, 12);
      }
      for (let i = 0; i < BAYS; i++) { // the inside of each arch
        const m = (i + 0.5) * w * k, X = (u, y, e) => V(at(e, (flip(e, m + u) / outer.len) * e.len), y), S = [outer.n[1], -outer.n[0]];
        for (const s of [-1, 1]) f.quad(WALL, X(s * r, -drop, outer), X(s * r, SPRING, outer), X(s * r, SPRING, inside), X(s * r, -drop, inside), [-s * S[0], 0, -s * S[1]]);
        for (let j = 0; j < K; j++) { const [a, b] = [j, j + 1].map((q) => [Math.cos((q * Math.PI) / K) * r, SPRING + Math.sin((q * Math.PI) / K) * r]), c = (a[0] + b[0]) / 2; f.quad(RIM, X(...a, outer), X(...b, outer), X(...b, inside), X(...a, inside), [-S[0] * c, SPRING - (a[1] + b[1]) / 2, -S[1] * c]); }
      }
    }
    for (const q of piers()) { const c = [0, 1].map((i) => (q[0][i] + q[2][i]) / 2); p.prism(q.map(([x, z]) => [x + (x - c[0]) * 0.1, z + (z - c[1]) * 0.1]), -drop, 0.5, SILL, SILL); } // stone feet
    f.quad(PLASTER, ...quad(h, 0, L, DEEP, W - DEEP).map((v) => V(v, 3.5)), [0, -1, 0]); for (let i = 1; i < BAYS; i++) p.prism(quad(h, i * w - 0.14, i * w + 0.14, DEEP, W - DEEP), 3.3, 3.5, RIM, RIM);
    slope(h, -4.2, L + 0.1, 0, W / 2, EAVE, TOP, 0.4); slope(h, -4.2, L + 0.1, W, W / 2, EAVE, TOP, 0.4);
  }
}

/** Half a ring of bricks in the wall, `d` out of it; `turn` = 0 for the upper half, PI for the lower. `twin` = on which side of its twin it stands, 1 or -1: it stops halfway between them. */
function ringOf(f, e, t, y, r, turn, d = 0.012, twin = 0) {
  const P = onto(...at(e, t), e.n), N = [e.n[0], 0, e.n[1]], cut = (u) => (twin ? Math.max(u * twin, -r) * twin : u), q = (i, R) => [cut(Math.cos(turn + (i * Math.PI) / 9) * R), y + Math.sin(turn + (i * Math.PI) / 9) * R];
  for (let i = 0; i < 9; i++) f.quad(RIM, P(...q(i, r), d), P(...q(i + 1, r), d), P(...q(i + 1, r + 0.2), d), P(...q(i, r + 0.2), d), N);
}
