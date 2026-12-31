// What is fixed to the walls: balconies, doorsteps, canopies, and the stands of a stadium.
import { PLAIN, F_RAISED, SEATS, STEPS } from './styles.js';

export const LOWER_TIER = 8; // m, top of the lower stands at Ullevi

/** The long walls of a post-war block that get balconies, those that want sun. `backs`: another long side is left for the doors. */
export function balconySides(r) {
  const out = { sides: [], backs: false, doors: {}, mapped: {} }, n = r?.length ?? 0;
  const len = (i) => Math.hypot(r[(i + 2) % n] - r[i], r[(i + 3) % n] - r[i + 1]);
  let best = 0;
  for (let i = 0; i < n; i += 2) best = Math.max(best, len(i));
  if (best <= 14) return out;
  for (let i = 0; i < n; i += 2) {
    if (len(i) < best * 0.8) continue;
    if ((r[(i + 3) % n] - r[i + 1]) * 0.6 - (r[(i + 2) % n] - r[i]) * 0.8 > 0) out.backs = true; // faces north-east
    else out.sides.push(i);
  }
  return out;
}

/**
 * The same for a house whose look says where its balconies are. One option to a line, in alphabetical order:
 * `both`: with `to`, the entrances are on the same side.
 * `court`: only the walls that look in on the yard of a bent house.
 * `long`: only the long sides.
 * `max`: longest wall that has them.
 * `min`: shortest wall that has them.
 * `outer`: only the walls that look away from the middle, the opposite of `court`.
 * `to`: only walls that face this way, and the entrances are on the other side.
 */
export function lookSides(r, { min = 9, max = Infinity, long, court, outer, to, both }) {
  const out = { sides: [], backs: !!to && !both, doors: {}, mapped: {} }, n = r.length, xs = r.filter((_, i) => !(i % 2)), ys = r.filter((_, i) => i % 2);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const len = (i) => Math.hypot(r[(i + 2) % n] - r[i], r[(i + 3) % n] - r[i + 1]);
  let best = 0;
  for (let i = 0; i < n; i += 2) best = Math.max(best, len(i));
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n, nx = r[k + 1] - r[i + 1], ny = r[i] - r[k]; // outwards
    if (len(i) < (long ? best * 0.7 : min) || len(i) > max) continue;
    if (to && nx * to[0] + ny * to[1] < 0.7 * len(i)) continue;
    const inwards = nx * (cx - (r[i] + r[k]) / 2) + ny * (cy - (r[i + 1] + r[k + 1]) / 2);
    if ((court && inwards <= 0) || (outer && inwards >= 0)) continue;
    out.sides.push(i);
  }
  return out;
}

/** The bays with a stairwell of a slab that has one about `every` so many metres, each in the middle of its part of the house. */
export function wellBays(L, bays, every) {
  const n = Math.max(1, Math.round(L / every));
  return Array.from({ length: n }, (_, k) => Math.floor(((k + 0.5) * bays) / n));
}

/** The bays where a wall painted in stretches of about `every` metres begins a new colour. */
export function hueBays(L, bays, every) {
  const n = Math.max(1, Math.min(bays, Math.round(L / every)));
  return Array.from({ length: n }, (_, k) => Math.round((k * bays) / n));
}

/** The bays with balconies in the same slab: at both ends of each part, so in pairs along the front and single at the corners. */
export function pairBays(L, bays, every) {
  const n = Math.max(1, Math.round(L / every));
  return Array.from({ length: n }, (_, k) => [Math.round((k * bays) / n), Math.round(((k + 1) * bays) / n) - 1]).flat();
}

/** Stone landing in front of a raised door and two steps below it. All reach down into the ground, and where it is higher they are buried in it. */
export function stepModel(t) {
  // For the shader: metres along the step (the front and the tread are stretched with it) and across it, how far the point
  // lies from the front edge, and how far the inner corner does.
  let top, front, corner, tall;
  const quad = (nx, ny, nz, pts) => {
    t.setNormal(nx, ny, nz);
    for (const [x, y, z] of pts) { const off = ny ? front - z : top - y; t.vert(x, y, z, nx ? z : x, ny ? 0.05 + off * 0.8 : 0.02 + off, off, ny ? front - corner : tall); }
    t.quad();
  };
  for (const [i, [z0, z1, y]] of [[0, 0.7, 0], [0.7, 1.05, -0.18], [1.05, 1.38, -0.36]].entries()) {
    t.setFac(PLAIN, i, STEPS, F_RAISED);
    const low = -1.9;
    top = y; front = z1; corner = z0; tall = i < 2 ? 0.18 : 9;
    quad(0, 0, 1, [[-1, low, z1], [1, low, z1], [1, y, z1], [-1, y, z1]]);
    quad(-1, 0, 0, [[-1, low, z0], [-1, low, z1], [-1, y, z1], [-1, y, z0]]);
    quad(1, 0, 0, [[1, low, z1], [1, low, z0], [1, y, z0], [1, y, z1]]);
    quad(0, 1, 0, [[-1, y, z1], [1, y, z1], [1, y, z0], [-1, y, z0]]);
  }
}

/** Flat steel canopy over an office entrance. */
export function canopy(t) {
  const d = 1.4, h = 0.16;
  const quad = (nx, ny, nz, pts) => { t.setNormal(nx, ny, nz); for (const [x, y, z] of pts) t.vert(x, y, z, 0.1, 4, 0, 5); t.quad(); };
  quad(0, 0, 1, [[-1, 0, d], [1, 0, d], [1, h, d], [-1, h, d]]);
  quad(-1, 0, 0, [[-1, 0, 0], [-1, 0, d], [-1, h, d], [-1, h, 0]]);
  quad(1, 0, 0, [[1, 0, d], [1, 0, 0], [1, h, 0], [1, h, d]]);
  quad(0, -1, 0, [[-1, 0, 0], [1, 0, 0], [1, 0, d], [-1, 0, d]]);
  quad(0, 1, 0, [[-1, h, d], [1, h, d], [1, h, 0], [-1, h, 0]]);
}

/** The sheet front of a balcony, hung clear of the slab in balconySlab(), and its floor; from x = -1 to 1 along the wall and z = 0 to `d` out of it. */
export function balcony(t, d) {
  const y0 = 0.07, y1 = 0.93, W = 2.9, e = 0.015;
  const quad = (nx, ny, nz, L, pts) => {
    t.setNormal(nx, ny, nz);
    pts.forEach(([x, y, z], i) => t.vert(x, y, z, i === 1 || i === 2 ? L : 0, i < 2 ? 4 : 5.15, L, 9));
    t.quad();
  };
  const sheet = (nx, nz, L, a, b) => quad(nx, 0, nz, L, [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]]);
  sheet(0, 1, W, [-1, d], [1, d]);
  sheet(-1, 0, d, [-1, 0], [-1, d]);
  sheet(1, 0, d, [1, d], [1, 0]);
  // the inside
  sheet(0, -1, W, [1 - e, d - e], [e - 1, d - e]);
  sheet(1, 0, d, [e - 1, d - e], [e - 1, 0]);
  sheet(-1, 0, d, [1 - e, 0], [1 - e, d - e]);
  quad(0, -1, 0, W, [[-1, -0.01, 0], [1, -0.01, 0], [1, -0.01, d], [-1, -0.01, d]]);
  quad(0, 1, 0, W, [[-1, -0.01, d], [1, -0.01, d], [1, -0.01, 0], [-1, -0.01, 0]]);
}

/** Outline of a balcony with rounded corners, from the wall round to the wall again: [x, z, nx, nz], x from -1 to 1, inset by `e` metres. */
function bow(d, e = 0) {
  const X = 1.45, R = 0.62, r = R - e, line = [[-1 + e / X, 0, -1, 0]]; // m, half the usual width; of a corner
  for (const side of [-1, 1]) for (let i = 0; i <= 4; i++) {
    const a = ((side < 0 ? i : 4 - i) * Math.PI) / 8, nx = side * Math.cos(a), nz = Math.sin(a);
    line.push([side * (1 - R / X) + (nx * r) / X, d - R + nz * r, nx, nz]);
  }
  return [...line, [1 - e / X, 0, 1, 0]];
}

/** balcony() and what balconySlab() adds to it, with rounded corners as on houses of the 1930s. */
export function roundBalcony(t, d, concrete, steel) {
  const strip = (line, y0, y1, side = 1) => {
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = side > 0 ? [line[i], line[i + 1]] : [line[i + 1], line[i]];
      for (const [p, y] of [[a, y0], [b, y0], [b, y1], [a, y1]]) { t.setNormal(side * p[2], 0, side * p[3]); t.vert(p[0], y, p[1], 0.1, 4, 0, 5); }
      t.quad();
    }
  };
  const lid = (line, y, up) => {
    t.setNormal(0, up, 0);
    for (let i = 0; i < line.length / 2 - 1; i++) { // across from side to side
      const j = line.length - 1 - i, q = [line[i], line[i + 1], line[j - 1], line[j]];
      for (const p of up > 0 ? q : q.reverse()) t.vert(p[0], y, p[1], 0.1, 4, 0, 5);
      t.quad();
    }
  };
  const out = bow(d), inner = bow(d, 0.015);
  if (!concrete) { strip(out, 0.07, 0.93); strip(inner, 0.07, 0.93, -1); lid(out, -0.01, 1); lid(out, -0.01, -1); return; }
  t.setColor(concrete); const slab = bow(d, 0.03); strip(slab, -0.16, 0); lid(slab, -0.16, -1);
  t.setColor(steel); strip(out, 1.01, 1.05); strip(bow(d, 0.045), 1.01, 1.05, -1);
  for (const i of [1, 5, 6, 10]) { const [x, z, nx, nz] = inner[i], w = 0.015 / 1.45; t.setNormal(nx, 0, nz); for (const [s, y] of [[-w, -0.1], [w, -0.1], [w, 1.01], [-w, 1.01]]) t.vert(x + s * nz, y, z - s * 1.45 * nx, 0.1, 4, 0, 5); t.quad(); }
}

/** What holds that front, for balconies nearby: the edge and underside of a concrete slab, posts and a handrail. */
export function balconySlab(t, d, concrete, steel) {
  const X = 1.45; // m, half the usual width
  const box = (x0, x1, y0, y1, z0, z1, ends = true) => {
    const quad = (nx, ny, nz, pts) => { t.setNormal(nx, ny, nz); for (const [x, y, z] of pts) t.vert(x / X, y, z, 0.1, 4, 0, 5); t.quad(); };
    quad(0, 0, 1, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]);
    quad(-1, 0, 0, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]);
    quad(1, 0, 0, [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]);
    if (!ends) return;
    quad(0, -1, 0, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);
    quad(0, 1, 0, [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]);
  };
  t.setColor(concrete);
  box(-X, X, -0.16, 0, 0, d - 0.03);
  t.setColor(steel);
  box(-X, X, 1.01, 1.05, d - 0.045, d);
  for (const x of [-X, X - 0.045]) box(x, x + 0.045, 1.01, 1.05, 0, d - 0.045);
  for (const x of [-X + 0.01, -0.36 * X, 0.36 * X - 0.03, X - 0.04]) box(x, x + 0.03, -0.1, 1.01, d - 0.036, d - 0.006, false); // just inside the sheet
}

/** Iron balcony of about 1890: a thin slab on two slanting struts, thin bars between two rails. */
export function ironBalcony(t) {
  const D = 0.95, X = 1.08, top = 0.98, bar = 0.016; // m; x runs from -1 to 1 over 2 * X metres
  const quad = (nx, ny, nz, pts) => { t.setNormal(nx, ny, nz); for (const [x, y, z] of pts) t.vert(x / X, y, z, 0.1, 4, 0, 5); t.quad(); };
  const box = (x0, x1, y0, y1, z0, z1, flat = true) => {
    quad(0, 0, 1, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]); quad(0, 0, -1, [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]);
    quad(-1, 0, 0, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]); quad(1, 0, 0, [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]);
    if (!flat) return;
    quad(0, -1, 0, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]); quad(0, 1, 0, [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]);
  };
  box(-X, X, -0.1, 0, 0, D);
  for (const [y, h] of [[0.08, 0.025], [top, 0.04]]) {
    box(-X, X, y, y + h, D - 0.05, D - 0.01);
    for (const x of [-X + 0.01, X - 0.05]) box(x, x + 0.04, y, y + h, 0, D - 0.05);
  }
  for (let i = 0; i <= 16; i++) { const x = -X + 0.03 + (i / 16) * (2 * X - 0.06); box(x - bar / 2, x + bar / 2, 0, top, D - 0.03 - bar / 2, D - 0.03 + bar / 2, false); }
  for (let i = 0; i < 7; i++) for (const x of [-X + 0.03, X - 0.03]) { const z = 0.06 + i * 0.125; box(x - bar / 2, x + bar / 2, 0, top, z - bar / 2, z + bar / 2, false); }
  for (const x of [-X + 0.15, X - 0.15]) { // struts: from the wall up to the front edge
    const w = 0.03, a = [0, -0.75], b = [D * 0.8, -0.1], n = Math.hypot(0.65, 0.76);
    quad(0, -0.76 / n, 0.65 / n, [[x - w, a[1], a[0]], [x + w, a[1], a[0]], [x + w, b[1], b[0]], [x - w, b[1], b[0]]]);
    for (const s of [-1, 1]) {
      const p = [[x + s * w, a[1], a[0]], [x + s * w, b[1], b[0]], [x + s * w, b[1], b[0] - 0.08], [x + s * w, a[1] + 0.08, a[0]]];
      quad(s, 0, 0, s > 0 ? p.reverse() : p);
    }
  }
}

const RAIL = 0.05; // m, how wide its rail is

/** Balcony of the 2010s in two parts, in the same frame: the slab with a white strip and a steel rail, or (`panes`) the glass between them. */
export function glassBalcony(t, d, panes, white, steel) {
  /** Front and two sides from y0 to y1, `e` further in than the edge, seen from outside or (`inner`) from the balcony. */
  const around = (y0, y1, e = 0, inner = false) => {
    const x = 1 - e / 1.45, z = d - e, s = inner ? -1 : 1;
    for (const [n, a, b] of [[[0, 0, 1], [-x, z], [x, z]], [[-1, 0, 0], [-x, 0], [-x, z]], [[1, 0, 0], [x, z], [x, 0]]]) {
      const [p, q] = inner ? [b, a] : [a, b];
      t.setNormal(n[0] * s, 0, n[2] * s);
      for (const [c, y] of [[p, y0], [q, y0], [q, y1], [p, y1]]) t.vert(c[0], y, c[1], 0, 0, 1, 1);
      t.quad();
    }
  };
  const level = (y, up, x0 = -1, x1 = 1, z0 = 0, z1 = d) => {
    t.setNormal(0, up, 0);
    for (const [x, z] of up > 0 ? [[x0, z1], [x1, z1], [x1, z0], [x0, z0]] : [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) t.vert(x, y, z, 0, 0, 1, 1);
    t.quad();
  };
  t.setColor(white);
  if (panes) { around(0.3, 1.08, 0.03); return; }
  around(-0.2, 0.3); around(0, 0.3, 0, true); level(-0.2, -1); level(0, 1);
  t.setColor(steel);
  around(1.08, 1.13);
  const x = 1 - RAIL / 1.45, z = d - RAIL; // the top of the rail alone: from above one looks into the balcony
  level(1.13, 1, -1, 1, z); level(1.13, 1, -1, -x, 0, z); level(1.13, 1, x, 1, 0, z);
}

/**
 * Stadium stands seen from the pitch: a low front wall, raked seats from the roof's inner edge `r` up to `back`,
 * the wall behind them and the fascia of the roof above.
 */
export function stands(t, r, back, y0, yGround, y1, yRoof, wall, fascia, seat, seed) {
  const seats = wall.clone().set(seat);
  for (let i = 0, n = r.length; i < n; i += 2) {
    const k = (i + 2) % n, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy);
    if (L < 0.01) continue;
    const ox = back[i] - r[i], oy = back[i + 1] - r[i + 1], depth = Math.abs((ox * dy - oy * dx) / L), sl = Math.hypot(depth, y1 - y0);
    const upright = (ring, lo, hi) => {
      t.vert(ring[i], lo, -ring[i + 1], 0, 4, L, 5); t.vert(ring[k], lo, -ring[k + 1], L, 4, L, 5);
      t.vert(ring[k], hi, -ring[k + 1], L, 5, L, 5); t.vert(ring[i], hi, -ring[i + 1], 0, 5, L, 5);
      t.quad();
    };
    t.setFac(PLAIN, seed, 1, F_RAISED);
    t.setNormal(dy / L, 0, dx / L);
    t.setColor(wall); upright(r, yGround - 1, y0); upright(back, y1, yRoof);
    t.setColor(fascia); upright(r, yRoof - 1, yRoof);
    t.setColor(seats); t.setFac(SEATS, seed, 1, 0);
    t.setNormal((dy / L) * (y1 - y0) / sl, depth / sl, (dx / L) * (y1 - y0) / sl);
    const along = (x, y) => ((x - r[i]) * dx + (y - r[i + 1]) * dy) / L;
    t.vert(r[i], y0, -r[i + 1], 0, 0, 0, 0); t.vert(r[k], y0, -r[k + 1], L, 0, 0, 0);
    t.vert(back[k], y1, -back[k + 1], along(back[k], back[k + 1]), sl, 0, 0); t.vert(back[i], y1, -back[i + 1], along(back[i], back[i + 1]), sl, 0, 0);
    t.quad();
  }
}

/** A lower stand mapped as its own outline: raked from the pitch up to the stadium's inner edge `hole`. */
export function lowerStand(t, r, hole, yB, y0, y1, wall, seat, seed, tris) {
  const n = r.length, d = [], s = [];
  let far = 0, round = 0;
  for (let i = 0; i < hole.length; i += 2) round += Math.hypot(hole[(i + 2) % hole.length] - hole[i], hole[(i + 3) % hole.length] - hole[i + 1]);
  for (let v = 0; v < n; v += 2) {
    // Distance to the inner edge, and how far round it that is: the seat rows follow the curve.
    let best = Infinity, arc = 0, run = 0;
    for (let i = 0; i < hole.length; i += 2) {
      const ax = hole[i], ay = hole[i + 1], dx = hole[(i + 2) % hole.length] - ax, dy = hole[(i + 3) % hole.length] - ay, L = Math.hypot(dx, dy) || 1;
      const q = Math.min(1, Math.max(0, ((r[v] - ax) * dx + (r[v + 1] - ay) * dy) / (L * L)));
      const e = Math.hypot(ax + dx * q - r[v], ay + dy * q - r[v + 1]);
      if (e < best) { best = e; arc = run + q * L; }
      run += L;
    }
    if (v) arc -= Math.round((arc - s[0]) / round) * round;
    d.push(best); s.push(arc); far = Math.max(far, best);
  }
  const y = d.map((e) => y1 + (y0 - y1) * (e / far));
  t.setColor(wall); t.setFac(PLAIN, seed, 1, F_RAISED);
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy);
    if (L < 0.01) continue;
    t.setNormal(dy / L, 0, dx / L);
    t.vert(r[i], yB, -r[i + 1], 0, 4, L, 5); t.vert(r[k], yB, -r[k + 1], L, 4, L, 5);
    t.vert(r[k], y[k / 2], -r[k + 1], L, 5, L, 5); t.vert(r[i], y[i / 2], -r[i + 1], 0, 5, L, 5);
    t.quad();
  }
  t.setColor(wall.clone().set(seat)); t.setFac(SEATS, seed, 0, 0); t.setNormal(0, 1, 0);
  const start = t.nv;
  for (let v = 0; v < n; v += 2) t.vert(r[v], y[v / 2], -r[v + 1], s[v / 2], far - d[v / 2], 0, 0);
  t.faces(start, tris);
}

/** The stretch in another colour on a wall from which `dx`, `dy` leads along its `L` metres: the first of `list` whose `to` it faces. */
export function stretchOf(list, dx, dy, L) {
  const s = L > 12 && list.find((o) => dy * o.to[0] - dx * o.to[1] > 0.8 * L);
  return s ? { from: s.from, to: s.upto, col: s.col } : null;
}

/** Slices of a wall with a level band on every floor above the first, or with `ground` on every floor: [bottom, top, in the band], in metres above the ground floor; null is the foot or the eaves. */
export function floorBands({ from, to, ground }, eaves, floors) {
  const fh = eaves / floors, slices = [];
  let low = null;
  for (let f = ground ? 0 : 1; f < floors; f++) {
    slices.push([low, (f + from) * fh, false], [(f + from) * fh, (f + to) * fh, true]);
    low = (f + to) * fh;
  }
  return [...slices, [low, null, false]];
}

/** Uprights before a wall with balconies all along it, from one floor above the street up to the eaves: see `piers` in suburbs.js. `d.feet`: how far above `base` the first and the last begin. */
export function piers(t, d, { ax, ay, ux, uy, L, base, eaves, floors, seed, col, cap }) {
  const n = Math.max(1, Math.round(L / d.every)), w = 0.16, y1 = base + eaves, nx = uy, nz = ux;
  t.setColor(cap.set(d.col)); t.setFac(PLAIN, seed, 1, F_RAISED); t.setDepth(0);
  const at = (u, out, y) => t.vert(ax + ux * u + nx * out, y, -ay - uy * u + nz * out, out, y, 9, 99);
  let y0 = base + (eaves / floors) * (d.from ?? 0) - 0.15;
  const side = (a, b, vx, vz) => { t.setNormal(vx, 0, vz); at(...a, y0); at(...b, y0); at(...b, y1); at(...a, y1); t.quad(); };
  for (let i = 0; i <= n; i++) {
    const u = w + ((L - 2 * w) * i) / n, a = u - w, b = u + w, o = d.out;
    if (d.feet) y0 = base + d.feet[i && 1];
    side([a, o], [b, o], nx, nz); side([a, 0], [a, o], -ux, uy); side([b, o], [b, 0], ux, -uy);
  }
  t.setNormal(nx, 0, nz); t.setColor(col);
}
