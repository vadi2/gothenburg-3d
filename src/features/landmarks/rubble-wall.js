// Walls of rubble with wide pale joints for the two old forts, Skansen Kronan and Skansen Lejonet, and the arched embrasures in them.
// Every stone is a flat face of its own, a little tilted: the wall is cut into cells round scattered points, and each cell is
// shrunk by the width of a joint. Behind them stands the mortar.

/** Numbers between 0 and 1, the same ones every time. */
export const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Convex polygon [[u, y], …] cut by the line through (mu, my) with unit normal (nu, ny): what lies behind it stays. */
function cut(poly, mu, my, nu, ny) {
  const out = [];
  for (let i = 0, n = poly.length; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n], da = (a[0] - mu) * nu + (a[1] - my) * ny, db = (b[0] - mu) * nu + (b[1] - my) * ny;
    if (da <= 0) out.push(a);
    if (da * db < 0) { const k = da / (da - db); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
  }
  return out;
}

/** One flat side of a tower round 0,0: `P(u, y, d)` is the point u metres along, y up, d out of a wall that leans in by `lean` per metre; `face(u)` is the way it looks there. */
export function side(a, b, lean = 0) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), tu = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [tu[1], -tu[0]];
  if (n[0] * (a[0] + b[0]) + n[1] * (a[1] + b[1]) < 0) { n[0] *= -1; n[1] *= -1; }
  const P = (u, y, d = 0) => { const s = 1 - lean * y; return [(a[0] + tu[0] * u) * s + n[0] * d, y, (a[1] + tu[1] * u) * s + n[1] * d]; };
  const dir = [n[0], 0, n[1]];
  return { a, b, len, tu, n, dir, face: () => dir, P };
}

/** The same for a round wall, all of it in one: u runs from `from` (radians, east to south) once round. */
export function round(r, from) {
  const turn = (u) => from + u / r;
  return { len: 2 * Math.PI * r, closed: true, face: (u) => [Math.cos(turn(u)), 0, Math.sin(turn(u))], P: (u, y, d = 0) => [Math.cos(turn(u)) * (r + d), y, Math.sin(turn(u)) * (r + d)] };
}

/** Outline of an opening from foot to foot, grown by `g` round the arch only: the ring of flat stones there is laid by hand. */
function outline(o, g, step) {
  const spring = o.y + o.h - o.half, r = o.half + g, out = [];
  const line = (u0, y0, u1, y1) => { const k = Math.max(1, Math.round(Math.hypot(u1 - u0, y1 - y0) / step)); for (let i = 0; i < k; i++) out.push([u0 + ((u1 - u0) * (i + 0.5)) / k, y0 + ((y1 - y0) * (i + 0.5)) / k, Math.sign(y1 - y0) || 0, Math.sign(u0 - u1) || 0]); };
  line(o.u - o.half, o.y, o.u - o.half, spring); line(o.u + o.half, o.y, o.u + o.half, spring);
  const k = Math.round((Math.PI * r) / step);
  for (let i = 0; i < k; i++) { const v = (Math.PI * (i + 0.5)) / k; out.push([o.u + Math.cos(v) * r, spring + Math.sin(v) * r, Math.cos(v), Math.sin(v), true]); }
  if (o.y > 1) line(o.u - o.half, o.y, o.u + o.half, o.y);
  return out.map(([u, y, nu, ny, arch]) => (arch ? [u, y, nu, ny] : Math.abs(y - o.y) < 1e-6 ? [u, y, 0, -1] : [u, y, Math.sign(u - o.u), 0]));
}
const inside = (o, u, y, g) => { const spring = o.y + o.h - o.half; return y > spring ? Math.hypot(u - o.u, y - spring) < o.half + g : Math.abs(u - o.u) < o.half && y > (o.y > 1 ? o.y : -9); };

/** The stones of one side, laid round its openings; none below `foot(u)`. */
export function stones(f, s, holes, foot, rand, { hexes, eaves, from = -8, size = 1, joint: [thin, more] = [0.014, 0.024], past: [first, last] = [0.04, 0.04] }) {
  const FLAT = 1.45, CELL = 0.62, sites = [], grid = new Map(), key = (i, j) => i * 1000 + j;
  const put = (u, y, solid) => { const q = [u, y, solid], k = key(Math.floor(u / CELL) + 50, Math.floor(y / CELL) + 50); sites.push(q); (grid.get(k) ?? grid.set(k, []).get(k)).push(q); };
  // Pairs of points either side of an opening's edge make the cells end exactly there.
  for (const o of holes) for (const [u, y, nu, ny] of outline(o, o.ring, 0.42)) { const k = 0.16 + 0.05 * rand(); put(u + nu * k, y + ny * k, true); put(u - nu * k, y - ny * k, false); }
  const fixed = sites.slice();
  for (let y = from, row = 0; y < eaves; row++) { // rows of points, well shaken; large stones low down, flat small ones towards the top
    const k = 1.12 - 0.34 * Math.min(1, Math.max(0, y / eaves)), w = 0.6 * k * size, h = 0.41 * k * size;
    for (let u = (row % 2) * w * 0.5 - 0.1; u < s.len + (s.closed ? -0.3 : 0.2); u += w * (0.45 + 1.15 * rand())) {
      const x = u + (rand() - 0.5) * w * 0.5, v = y + (rand() - 0.5) * h * 1.3;
      if (v < foot(x) - 0.5 || holes.some((o) => inside(o, x, v, o.ring + 0.05)) || fixed.some((q) => (q[0] - x) ** 2 + ((q[1] - v) * FLAT) ** 2 < 0.09)) continue;
      put(x, v, true);
      if (rand() < 0.22) put(x + w * (0.42 + 0.1 * rand()), v + h * (rand() - 0.5) * 0.9, true); // a chip wedged in between
    }
    y += h;
  }
  if (s.closed) for (const q of sites.slice()) if (q[0] < 2 || q[0] > s.len - 2) put(q[0] + (q[0] < 2 ? s.len : -s.len), q[1], false); // where the wall meets itself each end sees the other's stones
  const F = FLAT * FLAT, lo = s.closed ? -9 : 0, hi = s.closed ? s.len + 9 : s.len;
  for (const [u, y, solid] of sites) {
    if (!solid || y < foot(u) - 0.35) continue;
    let poly = [[Math.max(lo, u - 1), y - 0.8], [Math.min(hi, u + 1), y - 0.8], [Math.min(hi, u + 1), Math.min(eaves, y + 0.8)], [Math.max(lo, u - 1), Math.min(eaves, y + 0.8)]];
    const near = [], I = Math.floor(u / CELL) + 50, J = Math.floor(y / CELL) + 50, joint = thin + more * rand();
    for (let i = I - 2; i <= I + 2; i++) for (let j = J - 2; j <= J + 2; j++) for (const q of grid.get(key(i, j)) ?? []) { const du = q[0] - u, dy = q[1] - y, d = du * du + dy * dy * F; if (d > 0 && d < 2) near.push([d, du, dy]); }
    near.sort((p, q) => p[0] - q[0]);
    for (const [d, du, dy] of near) {
      if (d > 0.5) { // too far off to touch what is left?
        let reach = 0;
        for (const c of poly) reach = Math.max(reach, (c[0] - u) ** 2 + (c[1] - y) ** 2 * F);
        if (d > 4 * reach) break;
      }
      const l = Math.hypot(du, dy * F), nu = du / l, ny = (dy * F) / l;
      poly = cut(poly, u + du / 2 - nu * joint, y + dy / 2 - ny * joint, nu, ny);
      if (poly.length < 3) break;
    }
    if (poly.length < 3) continue;
    // Knock the corners off, so that no stone is a neat polygon.
    const m = poly.length, big = poly.flatMap((c, i) => { const p = poly[(i + m - 1) % m], q = poly[(i + 1) % m], j = 0.04 + 0.17 * rand(), k = 0.04 + 0.17 * rand(); return c[0] === lo || c[0] === hi ? [c] : [[c[0] + (p[0] - c[0]) * j, c[1] + (p[1] - c[1]) * j], [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]]; });
    const tilt = [(rand() - 0.5) * 0.22, (rand() - 0.5) * 0.3], out = 0.075 + 0.04 * rand(), hex = hexes[Math.floor(rand() ** 1.15 * hexes.length)];
    // At a corner of the building the stones of both sides reach `past` it until they touch.
    const pts = big.map(([a, b]) => (a < lo + 0.01 ? s.P(-first, b, 0.1) : a > hi - 0.01 ? s.P(s.len + last, b, 0.1) : s.P(a, b, out + Math.max(-0.05, Math.min(0.06, (a - u) * tilt[0] + (b - y) * tilt[1])))));
    // Rough-hewn: the face rises to a blunt point somewhere off its middle.
    const dir = s.face(u), c = big.reduce((q, v) => [q[0] + v[0] / big.length, q[1] + v[1] / big.length], [0, 0]), j = 0.35 * rand(), v = big[Math.floor(rand() * big.length)];
    const high = s.P(c[0] + (v[0] - c[0]) * j, c[1] + (v[1] - c[1]) * j, out + 0.02 + 0.045 * rand());
    for (let i = 0; i < pts.length; i++) f.tri(hex, high, pts[i], pts[(i + 1) % pts.length], dir);
  }
}

/** The mortar behind the stones from y0 to y1, with the openings left out. */
export function mortar(f, s, holes, y0, y1, hex) {
  const cuts = [0, s.len], N = 10;
  if (s.closed) for (let i = 1; i < 48; i++) cuts.push((s.len * i) / 48);
  for (const o of holes) for (let i = 0; i <= N; i++) cuts.push(o.u + Math.cos((Math.PI * i) / N) * o.half);
  cuts.sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) {
    const [u0, u1] = [cuts[i - 1], cuts[i]];
    if (u1 - u0 < 1e-4) continue;
    const mid = (u0 + u1) / 2, top = (o, u) => o.y + o.h - o.half + Math.sqrt(Math.max(0, o.half ** 2 - (u - o.u) ** 2));
    let low = [y0, y0];
    for (const o of holes.filter((v) => Math.abs(mid - v.u) < v.half).sort((a, b) => a.y - b.y)) {
      const foot = o.y > 1 ? o.y : y0;
      if (foot > low[0]) f.quad(hex, s.P(u0, low[0]), s.P(u1, low[1]), s.P(u1, foot), s.P(u0, foot), s.face(mid));
      low = [top(o, u0), top(o, u1)];
    }
    f.quad(hex, s.P(u0, low[0]), s.P(u1, low[1]), s.P(u1, y1), s.P(u0, y1), s.face(mid));
  }
}

/** Thin flat stones on edge round an arch, long and short. */
export function arch(f, s, o, rand, hexes) {
  const spring = o.y + o.h - o.half, n = Math.round((Math.PI * (o.half + 0.2)) / 0.155), lo = 0.05, end = Math.PI - 0.05;
  for (let i = 0; i < n; i++) {
    const a = lo + ((end - lo) * i) / n, b = lo + ((end - lo) * (i + 0.72)) / n, r0 = o.half + 0.01, r1 = o.half + o.ring * (0.72 + 0.26 * rand()), d = 0.09 + 0.04 * rand();
    const Q = (v, r) => s.P(o.u + Math.cos(v) * r, spring + Math.sin(v) * r, d);
    f.quad(hexes[Math.floor(rand() * hexes.length)], Q(a, r0), Q(b, r0), Q(b, r1), Q(a, r1), s.face(o.u));
  }
}

/** A splayed embrasure `deep` into the wall, lined with `rows` of rubble; its back, `splay` as wide as its front, has the colour `back`.
 * Returns Q(u, y, d): the point u beside its middle, at height y, d in front of its back. */
export function embrasure(f, s, o, rand, { mortar: hex, lining, sill, back: end, deep = 1.45, splay = 0.62, rows = 4 }) {
  const dir = s.face(o.u), spring = o.y + o.h - o.half, N = 12;
  const path = [[-o.half, o.y], [-o.half, (o.y + spring) / 2]];
  for (let i = 0; i <= N; i++) { const v = Math.PI * (1 - i / N); path.push([Math.cos(v) * o.half, spring + Math.sin(v) * o.half]); }
  path.push([o.half, (o.y + spring) / 2], [o.half, o.y]);
  const at = ([u, y], k, lift = 0) => { const w = 1 - (1 - splay) * k, h = 1 - (1 - splay) * 0.75 * k; return s.P(o.u + u * w * (1 - lift), o.y + (y - o.y) * h * (1 - lift * 0.6), 0.06 - (0.06 + deep) * k); };
  const middle = [0, o.y + o.h * 0.45], toward = (a, b) => { const c = at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 0.5), m = at(middle, 0.5); return m.map((v, i) => v - c[i]); };
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], way = toward(a, b);
    f.quad(hex, at(a, 0), at(b, 0), at(b, 1), at(a, 1), way);
    for (let k = 0; k < rows; k++) for (const [e, g] of [[0.05, 0.46], [0.54, 0.95]]) { // stones of the lining, two to a stretch
      const mix = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], z0 = (k + (k ? 0.02 : 0.04) + 0.36 * rand()) / rows, z1 = Math.min(0.98, (k + 0.75 + 0.5 * rand()) / rows), stone = lining[Math.floor(rand() * lining.length)];
      f.fine.quad(stone, at(mix(e), z0, 0.02), at(mix(g), z0, 0.02), at(mix(g), z1, 0.02), at(mix(e), z1, 0.02), way);
    }
  }
  f.quad(sill, at(path[0], 0), at(path.at(-1), 0), at(path.at(-1), 1), at(path[0], 1), [0, 1, 0]);
  const back = path.map((v) => at(v, 0.99)), heart = at(middle, 0.99);
  for (let i = 0; i < back.length; i++) f.tri(end, heart, back.at(i - 1), back[i], dir);
  return (u, y, d) => s.P(o.u + u, y, d - deep);
}

/** A small barred window at the back of an embrasure whose foot is at `y`, `high` times as high as wide ones are; Q from embrasure(). */
export function barred(f, Q, y, dir, { dark, pane, bars, high = 1 }) {
  const field = (g, hex, u, v0, w, h0, d, v = v0 * high, h = h0 * high) => g.quad(hex, Q(u - w, y + v - h, d), Q(u + w, y + v - h, d), Q(u + w, y + v + h, d), Q(u - w, y + v + h, d), dir);
  field(f, dark, 0, 0.61, 0.5, 0.59, 0.03); field(f, pane, 0, 0.61, 0.42, 0.51, 0.05);
  for (const u of [-0.21, 0, 0.21]) field(f.fine, bars, u, 0.61, 0.018, 0.51, 0.08);
  for (const v of [0.4, 0.8]) field(f.fine, bars, 0, v, 0.42, 0.018, 0.08);
}
