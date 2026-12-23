// Trädgårdsföreningen, north of the Palm House: the director's villa of 1847 and the glasshouse of 1907.
// Plans follow the map outlines. Window counts, porches, roofs and colours are read off photos in the county's care plan for
// the park (2006). Heights are estimated from those photos; the villa's north side and the east wing of the glasshouse are guesses.
import { C, paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, rect } from './facade.js';

const BOARDS = paint('#c8944d', 'wood'), BATTEN = paint('#c69552', 0), CREAM = paint('#e9e1c8', 0), ROOF = paint('#b4583d', 'tile'), CHIMNEY = paint('#d8c48f', 'ochre');
const SASH = paint('#5c2a22', 0), PANEL = paint('#6a332a', 0), LEAD = paint('#777d7e', 'copper');
const LEAF = ['#456331', '#587a3e', '#38562c'].map((h) => paint(h, 0)), BARK = paint('#5b4a39', 0);
const IRON = paint('#eceee9', 0), BASE = paint('#c9c5ba', 'step'), GLASS = paint('#8fa29b', 'pane'), GLASS_LIT = paint('#8da099', 'paneLit'), PLANTS = paint('#5a7355', 'pane'), PLANTS_LIT = paint('#587153', 'paneLit');
// Panes painted white against the sun: no two weathered alike.
const SHADE = ['#d3d9d4', '#cad1cc', '#dbe0db', '#c0c9c3'].map((h) => paint(h, 0)), RIB = paint('#a9b2ad', 0);

export default [
  { name: 'Trädgårdsföreningen, director\'s villa', at: [528.5, 111.4], origin: [528.5, 111.4], heading: 35.9, door: [0, 5.6], fine: true,
    solids: [rect(6.4, 8.9, -3.5, 3.5), rect(-8.9, -6.4, -3.5, 3.5)], build: villa },
  { name: 'Trädgårdsföreningen, glasshouse', at: [567.5, 127.4], origin: [567.5, 127.4], heading: 35.9, door: [-7.2, 2.2], fine: true,
    solids: [rect(-8.7, -6.8, 1, 3.4)], build: glasshouse },
];

/** The point `t` metres along a wall and `d` in front of it. */
const on = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];

function villa(p, f, drop) {
  const X = 6.45, Z = 5.35, EAVE = 7.1, STRING = 3.75, RIDGE = 9.75, house = rect(-X, X, -Z, Z), [north, east, south, west] = edges(house);
  f.band(house, -drop, 0.5, 0.1, C.granite); f.walls(house, 0.5, EAVE, BOARDS);
  f.band(house, 0.5, 0.72, 0.09, CREAM); f.band(house, STRING, STRING + 0.24, 0.13, CREAM); f.band(house, STRING + 0.24, STRING + 0.32, 0.2, CREAM); f.band(house, EAVE - 0.42, EAVE - 0.02, 0.07, CREAM);
  for (const e of edges(house)) for (const t of [0.17, e.len - 0.17]) f.block(...on(e, t), ...e.n, 0.34, 0.72, EAVE - 0.4, 0.06, CREAM);
  // Upright boards with a batten over every joint, left out where a window stands.
  const battens = (e, y0, y1, holes) => {
    const n = Math.round(e.len / 0.3);
    for (let i = 2; i < n - 1; i++) { const t = (i * e.len) / n; if (!holes.some(([c, h]) => Math.abs(t - c) < h)) f.block(...on(e, t), ...e.n, 0.055, y0, y1, 0.03, BATTEN); }
  };
  const tall = { frame: CREAM, fw: 0.17, out: 0.1, bars: [1, 2], bar: SASH, hood: 0.2, lit: 0.55, depth: 0.12 };
  const upper = (e, ts, w = 1.12) => ts.forEach((t) => { f.window(...on(e, t), ...e.n, 4.72, w, 1.72, tall); f.block(...on(e, t), ...e.n, w + 0.3, 4.12, 4.52, 0.05, PANEL); });
  for (const e of [south, north]) {
    const ts = [0.125, 0.375, 0.625, 0.875].map((k) => k * e.len), holes = ts.map((t) => [t, 0.76]);
    upper(e, ts);
    ts.forEach((t, i) => { if (e === south || i !== 1) f.window(...on(e, t), ...e.n, 1.12, 1.12, 2.1, tall); });
    if (e === north) { const [x, z] = on(e, ts[1]); f.window(x, z, 0, -1, 0.55, 1.25, 2.6, { ...tall, glass: paint('#54301f', 'wood'), bars: [1, 1], panes: true }); p.steps(x, z - 0.1, 0, -1, 2, 0.55, 0.8); }
    battens(e, 0.72, STRING, holes); battens(e, STRING + 0.32, EAVE - 0.42, holes);
  }
  for (const [e, s] of [[east, 1], [west, -1]]) {
    const ts = [0.2, 0.5, 0.8].map((k) => k * e.len);
    upper(e, ts); battens(e, STRING + 0.32, EAVE - 0.42, ts.map((t) => [t, 0.76]));
    for (const t of [1.0, e.len - 1.0]) f.window(...on(e, t), ...e.n, 1.12, 0.8, 2.1, { ...tall, bars: [0, 2] });
    // Pediment: a cornice across the foot of the gable, a round light in the middle.
    f.band(rect(s * X - 0.01, s * X + 0.01, -Z, Z), EAVE - 0.02, EAVE + 0.16, 0.2, CREAM);
    f.tri(BOARDS, [s * X, EAVE, -Z], [s * X, EAVE, Z], [s * X, RIDGE, 0], [s, 0, 0]);
    const disc = (r, d, hex) => { for (let i = 0; i < 16; i++) { const q = (k) => [s * (X + d), 8.25 + Math.sin((k * Math.PI) / 8) * r, Math.cos((k * Math.PI) / 8) * r]; f.tri(hex, [s * (X + d), 8.25, 0], q(i), q(i + 1), [s, 0, 0]); } };
    disc(0.52, 0.05, CREAM); disc(0.37, 0.07, SASH); disc(0.3, 0.08, GLASS);
    porch(p, f, drop, s);
  }
  // Red tiles, low pitch, wide eaves: boarded underneath, white boards along eaves and gables.
  const over = 0.75, gx = X + 0.6, k = (RIDGE - EAVE) / Z, low = EAVE - k * over;
  for (const s of [-1, 1]) {
    const z = s * (Z + over), Q = (x, y, w) => [x, y, w];
    f.quad(ROOF, Q(-gx, low + 0.16, z), Q(gx, low + 0.16, z), Q(gx, RIDGE + 0.16, 0), Q(-gx, RIDGE + 0.16, 0), [0, 1, s * k]);
    f.quad(CREAM, Q(-gx, low, z), Q(gx, low, z), Q(gx, RIDGE, 0), Q(-gx, RIDGE, 0), [0, -1, -s * k]);
    f.quad(CREAM, Q(-gx, low - 0.02, z), Q(gx, low - 0.02, z), Q(gx, low + 0.15, z), Q(-gx, low + 0.15, z), [0, 0, s]);
    for (const e of [-1, 1]) for (const d of [0, 0.05]) f.quad(CREAM, Q(e * (gx + 0.05 - d), low - 0.08, z), Q(e * (gx + 0.05 - d), low + 0.2, z), Q(e * (gx + 0.05 - d), RIDGE + 0.2, 0), Q(e * (gx + 0.05 - d), RIDGE - 0.08, 0), [d ? -e : e, 0, 0]);
    p.limb([-gx, low + 0.08, z + s * 0.08], [gx, low + 0.08, z + s * 0.08], 0.075, 0.075, LEAD, 6); // gutter
    for (const e of [-1, 1]) f.drain(s > 0 ? south : north, e > 0 ? 0.45 : north.len - 0.45, -drop, low + 0.1, { out: 0.2, hex: CREAM });
  }
  p.limb([-gx, RIDGE + 0.17, 0], [gx, RIDGE + 0.17, 0], 0.11, 0.11, ROOF, 6);
  for (const x of [-2.5, 2.6]) { p.box(1.02, 1.9, 0.82, CHIMNEY, x, RIDGE + 0.45, 0); p.box(1.2, 0.14, 1, CHIMNEY, x, RIDGE + 1.28, 0); p.box(1.1, 0.16, 0.9, LEAD, x, RIDGE + 1.46, 0); }
  // Pear trees trained flat on the south wall, between the windows.
  [0.02, 0.25, 0.5, 0.75, 0.98].forEach((q, i) => espalier(p, f, -X + 0.35 + q * (2 * X - 0.7), Z, i % 4 ? 6.1 - (i % 3) * 0.5 : 4.2, i));
}

/** Glazed porch on pairs of columns, a flat roof with a balustrade: a balcony for the first floor. `s` = which gable. */
function porch(p, f, drop, s) {
  const x0 = s * 6.45, x1 = s * 8.7, Z = 3.3, r = rect(Math.min(x0, x1), Math.max(x0, x1), -Z, Z), sides = edges(r), outer = sides[s > 0 ? 1 : 3];
  f.band(r, -drop, 0.42, 0.1, C.granite); f.walls(r, 0.42, 1.12, BOARDS); f.walls(r, 1.12, 3.05, CREAM); f.walls(r, 3.05, 3.55, CREAM);
  f.band(r, 0.42, 0.55, 0.05, CREAM); f.band(r, 1.04, 1.16, 0.07, CREAM); f.band(r, 3.02, 3.12, 0.1, CREAM); f.band(r, 3.42, 3.6, 0.26, CREAM);
  f.quad(LEAD, [x0, 3.6, -Z], [x1, 3.6, -Z], [x1, 3.6, Z], [x0, 3.6, Z], [0, 1, 0]);
  const light = { frame: SASH, fw: 0.07, out: 0.04, bars: [2, 2], bar: SASH, lit: 0.9, depth: 0.1, thick: 0.025 };
  f.row(outer, 3, 1.2, 1.42, 1.72, { ...light, margin: 0.2, skip: (i) => i === 1 });
  f.window(...on(outer, outer.len / 2), ...outer.n, 0.45, 1.3, 2.45, { ...light, glass: paint('#5a2c22', 'wood'), bars: [1, 1], panes: true, fw: 0.1 });
  p.steps(...on(outer, outer.len / 2, 0.1), ...outer.n, 1.9, 0.45, 0.5);
  for (const i of [0, 2]) f.window(...on(sides[i], s > 0 === (i === 2) ? 1.12 : 1.13), ...sides[i].n, 1.2, 1.4, 1.72, light);
  // Column pairs at the corners and beside the door.
  const column = (x, z) => { p.cyl(0.085, 0.1, 1.86, 10, CREAM, x, 2.09, z); p.box(0.25, 0.1, 0.25, CREAM, x, 1.2, z); p.box(0.25, 0.09, 0.25, CREAM, x, 2.98, z); };
  for (const z of [-Z + 0.12, -Z + 0.42, -1.22, -0.94, 0.94, 1.22, Z - 0.42, Z - 0.12]) column(x1 + s * 0.02, z);
  for (const z of [-Z, Z]) for (const d of [0.35, 1.98]) column(x1 - s * d, z + Math.sign(z) * 0.02);
  const c = (x, z) => [s * x, z], posts = [c(6.6, -Z + 0.05), c(8.65, -Z + 0.05), c(8.65, -1.1), c(8.65, 1.1), c(8.65, Z - 0.05), c(6.6, Z - 0.05)];
  for (let i = 0; i < 5; i++) f.balustrade(posts[i], posts[i + 1], 3.6, CREAM, 0.85, 0.2);
  for (const [x, z] of posts) { p.box(0.22, 1, 0.22, CREAM, x, 4.1, z); p.box(0.3, 0.07, 0.3, CREAM, x, 4.62, z); }
}

/** A tree trained flat against a wall that looks towards +z. */
function espalier(p, f, x, z, top, seed) {
  const rnd = (i) => hash01(seed * 613 + i * 7.31);
  p.limb([x, -0.1, z + 0.16], [x + 0.05, top - 0.5, z + 0.12], 0.06, 0.025, BARK, 5);
  for (let y = 1; y < top - 0.4; y += 0.7) for (const s of [-1, 1]) p.limb([x, y, z + 0.13], [x + s * 0.55, y + 0.25, z + 0.13], 0.025, 0.012, BARK, 4);
  const n = Math.round((top - 0.6) * 150);
  for (let i = 0; i < n; i++) {
    const y = 0.55 + (top - 0.55) * rnd(i), half = 0.62 * Math.min(1, (top - y) * 1.6 + 0.25) * (0.8 + 0.2 * Math.sin(y * 4 + seed)), u = (rnd(i + 5e3) * 2 - 1) * half;
    const d = 0.12 + 0.26 * rnd(i + 9e3) * (1 - (u / 0.75) ** 2), a = rnd(i + 2e3) * 6.28, r = 0.06 + 0.05 * rnd(i + 3e3), tip = (rnd(i + 4e3) - 0.35) * 0.16;
    const cx = x + u, cz = z + d, P = (q, l, o) => [cx + Math.cos(a + q) * l, y + Math.sin(a + q) * l, cz + o];
    f.quad(LEAF[Math.floor(rnd(i + 7e3) * 3)], P(0, r, tip), P(1.57, r * 0.6, 0), P(3.14, r, -tip * 0.6), P(4.71, r * 0.6, 0.03), [0, 0.3, 1]);
  }
}

/** A glazed plane between an eaves line a-b and an upper line d-c, with white bars: `n` upright, `rows` across. */
function panes(f, hex, rib, a, b, c, d, n, rows, dir, w = 0.05) {
  const l = Math.hypot(...dir), o = dir.map((v) => (v / l) * 0.035), mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  if (typeof hex === 'string') f.quad(hex, a, b, c, d, dir);
  else for (let i = 0; i < n; i++) for (let k = 0, k1; k < rows; k = k1) { // runs of one to three panes in the same white
    k1 = Math.min(rows, k + 1 + Math.floor(hash01(i * 5.3 + k * 17.9 + a[0] * 3 + a[2]) * 3));
    const at = (u, v) => mix(mix(a, b, u / n), mix(d, c, u / n), v / rows);
    f.quad(hex[Math.floor(hash01(i * 12.7 + k * 3.1 + a[2] * 7 + a[0]) ** 1.5 * hex.length)], at(i, k), at(i + 1, k), at(i + 1, k1), at(i, k1), dir);
  }
  const bar = (p, q, r) => { // strip from p to q lying in the plane
    const u = q.map((v, i) => v - p[i]), m = Math.hypot(...u) || 1, s = [u[1] * dir[2] - u[2] * dir[1], u[2] * dir[0] - u[0] * dir[2], u[0] * dir[1] - u[1] * dir[0]].map((v) => (v / m / l) * r), P = (k, e) => k.map((v, i) => v + o[i] + s[i] * e);
    f.quad(rib, P(p, -1), P(p, 1), P(q, 1), P(q, -1), dir);
  };
  for (let i = 0; i <= n; i++) bar(mix(a, b, i / n), mix(d, c, i / n), i % 4 ? w / 2 : w);
  for (let i = 0; i <= rows; i++) bar(mix(a, d, i / rows), mix(b, c, i / rows), i === 0 || i === rows ? w : w / 3);
}

function glasshouse(p, f, drop) {
  const STEP = 0.62;
  const walls = (r, y, eave, skip = -1) => { // low stone foot, upright panes, plants behind the lower ones
    f.band(r, -drop, y, 0.07, BASE);
    edges(r).forEach((e, i) => {
      if (i === skip) return;
      const [a, b] = [e.a, e.b], n = Math.max(2, Math.round(e.len / STEP)), N = [e.n[0], 0, e.n[1]], m = y + (eave - y) * 0.42, P = (q, h) => [q[0], h, q[1]];
      panes(f, (i + r.length) % 2 ? PLANTS_LIT : PLANTS, IRON, P(a, y), P(b, y), P(b, m), P(a, m), n, 1, N); panes(f, (i + r.length) % 2 ? GLASS_LIT : GLASS, IRON, P(a, m), P(b, m), P(b, eave), P(a, eave), n, 1, N);
      for (let k = 0; k <= n; k += 4) f.block(...on(e, (k * e.len) / n), ...e.n, 0.11, y, eave, 0.08, IRON);
      f.block(...on(e, e.len), ...e.n, 0.11, y, eave, 0.08, IRON);
    });
    f.band(r, eave - 0.1, eave + 0.08, 0.12, IRON);
  };
  const wing = (x0, x1, z0, z1, along, eave, ridge, free) => { // a long house with shaded panes on a saddle roof
    walls(rect(x0, x1, z0, z1), 0.85, eave, { '-z': 2, '+z': 0, '+x': 3 }[free]);
    const X = along === 'x', [u0, u1, v0, v1] = X ? [x0, x1, z0, z1] : [z0, z1, x0, x1], m = (v0 + v1) / 2, P = (u, y, v) => (X ? [u, y, v] : [v, y, u]), n = Math.round((u1 - u0) / STEP), h = (v1 - v0) / 2;
    for (const s of [-1, 1]) { const v = m + s * (h + 0.18), y = eave - (0.18 * (ridge - eave)) / h + 0.08; panes(f, SHADE, RIB, P(u0, y, v), P(u1, y, v), P(u1, ridge, m), P(u0, ridge, m), n, 4, P(0, h, s * (ridge - eave)).map((q, i) => (i === 1 ? h : q))); }
    const g = free[0] === '-' ? u0 : u1, o = free[0] === '-' ? -1 : 1, k = 8;
    f.tri(GLASS, P(g, eave, v0), P(g, eave, v1), P(g, ridge, m), P(o, 0, 0));
    for (let i = 1; i < k; i++) { const v = v0 + ((v1 - v0) * i) / k, top = eave + (ridge - eave) * (1 - Math.abs(v - m) / h); f.block(...(X ? [g, v, o, 0] : [v, g, 0, o]), i === k / 2 ? 0.1 : 0.05, eave, top, 0.04, IRON); }
    for (const s of [-1, 1]) p.limb(P(g + o * 0.03, eave, m + s * (h + 0.15)), P(g + o * 0.03, ridge + 0.02, m), 0.06, 0.06, IRON, 5);
    p.limb(P(u0, ridge + 0.03, m), P(u1, ridge + 0.03, m), 0.09, 0.09, IRON, 5);
    p.limb(P(g, ridge, m), P(g, ridge + 0.75, m), 0.05, 0.015, IRON, 5);
    // Ventilation lights along the ridge, a few standing open.
    for (let i = 1; i < n - 3; i += 5) { const a = u0 + (i * (u1 - u0)) / n, b = a + 1.7, up = hash01(i * 3.7 + x0) < 0.4 ? 0.32 : 0.05, t = 0.2, y = ridge - (ridge - eave) * t; f.quad(SHADE[i % 3], P(a, y + up, m + h * t), P(b, y + up, m + h * t), P(b, ridge + 0.05, m + 0.05), P(a, ridge + 0.05, m + 0.05), [0, 1, 0]); f.quad(RIB, P(a, y + up - 0.04, m + h * t), P(b, y + up - 0.04, m + h * t), P(b, y + up + 0.02, m + h * t), P(a, y + up + 0.02, m + h * t), P(0, 0, 1)); }
  };
  wing(-5.6, 2.95, -20.5, -3.2, 'z', 2.2, 4.3, '-z'); wing(-5.9, 2.4, 7.5, 24.7, 'z', 2.2, 4.3, '+z'); wing(3.4, 15.45, -2.75, 7.95, 'x', 2.2, 4.6, '+x');
  // The square house: a steep hipped roof up to a lantern with its own small roof and a spike.
  const mid = rect(-6.8, 3.4, -3.3, 7.6), cx = -1.7, cz = 2.15, EAVE = 4.3, TOP = 6.9, L = rect(cx - 1.9, cx + 1.9, cz - 1.9, cz + 1.9);
  walls(mid, 0.75, EAVE);
  const hipped = (r, top, y0, y1, n, rows, out) => { const lip = p.grow(r, out); edges(lip).forEach(({ a, b, n: q }, i) => { const c = top[(i + 1) % 4], d = top[i], run = Math.abs((d[0] - a[0]) * q[0] + (d[1] - a[1]) * q[1]); panes(f, SHADE, RIB, [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], n, rows, [q[0] * (y1 - y0), run, q[1] * (y1 - y0)]); p.limb([a[0], y0 + 0.03, a[1]], [d[0], y1 + 0.03, d[1]], 0.07, 0.06, IRON, 5); }); };
  hipped(mid, L, EAVE + 0.04, TOP, 16, 5, 0.3);
  f.band(L, TOP - 0.1, TOP + 0.15, 0.1, IRON);
  for (const e of edges(L)) { const P = (q, h) => [q[0], h, q[1]]; panes(f, GLASS, IRON, P(e.a, TOP + 0.1), P(e.b, TOP + 0.1), P(e.b, 8), P(e.a, 8), 8, 2, [e.n[0], 0, e.n[1]]); }
  f.band(L, 7.95, 8.1, 0.22, IRON);
  hipped(L, rect(cx - 0.12, cx + 0.12, cz - 0.12, cz + 0.12), 8.08, 9.3, 6, 2, 0.3);
  p.limb([cx, 9.2, cz], [cx, 11, cz], 0.07, 0.015, IRON, 6); p.ball(0.15, IRON, cx, 9.5, cz); p.ball(0.08, IRON, cx, 10.2, cz);
  // Entrance: a small gabled glass porch towards the villa's lawn.
  const x0 = -8.6, z0 = 1.05, z1 = 3.35, m = (z0 + z1) / 2, box = rect(x0, -6.8, z0, z1), side = edges(box);
  f.band(box, -drop, 0.12, 0.05, BASE);
  for (const i of [0, 2]) { const e = side[i], P = (q, h) => [q[0], h, q[1]]; f.block(...on(e, e.len / 2), ...e.n, e.len, 0, 0.6, 0.03, IRON); panes(f, GLASS, IRON, P(e.a, 0.6), P(e.b, 0.6), P(e.b, 2.45), P(e.a, 2.45), 3, 3, [e.n[0], 0, e.n[1]]); }
  f.quad(GLASS_LIT, [x0, 0.1, z0], [x0, 0.1, z1], [x0, 2.45, z1], [x0, 2.45, z0], [-1, 0, 0]); f.tri(GLASS_LIT, [x0, 2.45, z0], [x0, 2.45, z1], [x0, 3.3, m], [-1, 0, 0]);
  f.window(x0, m, -1, 0, 0.12, 1.5, 2.15, { frame: IRON, fw: 0.1, out: 0.06, glass: IRON, door: true, panes: true, bars: [1, 1], bar: IRON });
  for (const z of [z0, z1]) { p.box(0.12, 2.5, 0.12, IRON, x0, 1.25, z); const s = z > m ? 1 : -1; panes(f, SHADE, RIB, [x0 - 0.15, 2.38, z + s * 0.12], [-6.8, 2.38, z + s * 0.12], [-6.8, 3.35, m], [x0 - 0.15, 3.35, m], 3, 2, [0, 1.15, s * 0.9]); p.limb([x0 - 0.1, 2.4, z + s * 0.1], [x0 - 0.1, 3.37, m], 0.05, 0.05, IRON, 5); }
  p.box(0.12, 0.12, z1 - z0, IRON, x0, 2.45, m); for (const z of [-0.35, 0, 0.35]) p.box(0.04, 0.7 - Math.abs(z), 0.04, IRON, x0 - 0.02, 2.8 - Math.abs(z) / 2, m + z);
  p.limb([x0 - 0.1, 3.35, m], [x0 - 0.1, 3.95, m], 0.045, 0.015, IRON, 5);
}
