// What stands on a sloping roof or is cut into it, at places read off an aerial photo: `b.tops`, for a roof of any shape, because the slope
// is looked up in the triangles that were just drawn. One entry for a row of equal things:
// { kind, at: [x, z, x, z ...], w, d, col }: their middles in metres (x east, z south), width along the eaves, length up the slope.
//   'box'      dormer under sheet in the colour `col`: a front with windows towards the eaves, its roof runs back into the slope
//   'terrace'  cut into the roof: a floor, a glazed wall behind it
//   'pane'     roof window
//   'stack'    chimney of brick, or in the colour `col`; `up`: metres above the roof, 1 without it
import { DORMER, DORMER_FRONT, F_BRICK, F_RAISED, PLAIN, ROOF_FLAT, ROOF_METAL } from './styles.js';

const GLASS = '#26323c', DECK = '#6d675f', RENDER = '#dcd8cf', BRICK = '#8d5a49';
const [PANE_W, PANE_H] = DORMER;

/** Draws `tops` on the roof whose triangles begin at `from` in the buffer `t`; `col`: a colour to work with. Returns how many found a slope under them. */
export function slopeWorks(t, from, tops, col, seed) {
  const until = t.ni;
  let n = 0;
  for (const { kind, at, w, d, col: paint, up } of tops) for (let i = 0; i < at.length; i += 2) {
    const s = slopeAt(t, from, until, at[i], at[i + 1]);
    if (!s) continue;
    n++;
    if (kind === 'stack') { stack(t, s, w, d, up ?? 1, col.set(paint ?? BRICK), !paint, seed); continue; }
    if (kind === 'pane') { t.setColor(col.set(GLASS)); t.setFac(ROOF_METAL, seed, 0, 0); lying(t, s, w, d, 0.07); continue; }
    if (kind === 'terrace') { cut(t, from, until, s, w, d); terrace(t, s, w, d, col, seed); continue; }
    box(t, s, w, d, col.set(paint), seed);
  }
  return n;
}

/** The roof at x, z: its height there and `g`, metres it rises per metre, towards `up` on the map. `along` runs beside the eaves. */
function slopeAt(t, from, until, x, z) {
  const p = t.pos;
  let best = null;
  for (let i = from; i < until; i += 3) {
    const [a, b, c] = [t.idx[i] * 3, t.idx[i + 1] * 3, t.idx[i + 2] * 3];
    const ux = p[b] - p[a], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vz = p[c + 2] - p[a + 2], area = ux * vz - uz * vx;
    if (area > -1e-6) continue; // upright, or seen from below
    const q = ((x - p[a]) * vz - (z - p[a + 2]) * vx) / area, r = (ux * (z - p[a + 2]) - uz * (x - p[a])) / area;
    if (q < -1e-4 || r < -1e-4 || q + r > 1.0001) continue;
    const uy = p[b + 1] - p[a + 1], vy = p[c + 1] - p[a + 1], y = p[a + 1] + uy * q + vy * r;
    if (best && best.y > y) continue;
    const gx = (uy * vz - vy * uz) / area, gz = (ux * vy - vx * uy) / area, g = Math.hypot(gx, gz);
    if (g > 0.05) best = { x, z, y, g, up: [gx / g, gz / g] };
  }
  if (best) best.along = [-best.up[1], best.up[0]]; // to the right for who looks up the slope
  return best;
}

/** The point `u` metres along the eaves and `v` up the slope from the middle of `s`, `h` above the roof there. */
const point = (s, u, v, h) => [s.x + s.along[0] * u + s.up[0] * v, s.y + s.g * v + h, s.z + s.along[1] * u + s.up[1] * v];

/** A face through corners [u, v, h] that run counter-clockwise for who looks at it, with texture coordinates `uv` in metres. */
function face(t, s, corners, [nu, ny, nv], uv, L = 0, H = 0) {
  t.setNormal(s.along[0] * nu + s.up[0] * nv, ny, s.along[1] * nu + s.up[1] * nv);
  corners.forEach(([u, v, h], i) => t.vert(...point(s, u, v, h), uv[i][0], uv[i][1], L, H));
  const i = t.nv - corners.length;
  for (let k = 2; k < corners.length; k++) t.tri(i, i + k - 1, i + k);
}

/** A sheet lying on the slope, `h` above it. */
function lying(t, s, w, d, h) {
  const l = Math.hypot(1, s.g), a = w / 2, b = d / 2;
  face(t, s, [[-a, -b, h], [a, -b, h], [a, b, h], [-a, b, h]], [0, 1 / l, -s.g / l], [[0, 0], [w, 0], [w, d], [0, d]]);
}

/** Windows beside each other in a wall that looks down the slope, `v` up it, with sheet round them. */
function glazed(t, s, w, v, y0, high, wall, seed) {
  const many = Math.max(1, Math.round((w - 0.3) / 1.45)), wide = Math.min(PANE_W * 1.15, w / many), side = (w - wide * many) / 2, foot = y0 - s.g * v;
  const strip = (a, b) => face(t, s, [[a, v, foot], [b, v, foot], [b, v, foot + high], [a, v, foot + high]], [0, 0, -1], [[0, 0], [b - a, 0], [b - a, high], [0, high]]);
  t.setColor(wall);
  t.setFac(ROOF_METAL, seed, 0, 0);
  if (side > 0.02) { strip(-w / 2, -w / 2 + side); strip(w / 2 - side, w / 2); }
  t.setFac(DORMER_FRONT, seed, 0, 0);
  const own = Math.abs(Math.round((s.x * 7 + s.z * 13) * 10)) % 97 + 1; // which window it is, for its curtains and lamps
  for (let q = 0; q < many; q++) {
    const a = -w / 2 + side + wide * q, b = a + wide;
    face(t, s, [[a, v, foot], [b, v, foot], [b, v, foot + high], [a, v, foot + high]], [0, 0, -1], [[0, 0], [PANE_W, 0], [PANE_W, PANE_H], [0, PANE_H]], 0, own + q);
  }
}

function box(t, s, w, d, col, seed) {
  const high = Math.min(1.75, s.g * d * 0.9), a = w / 2, b = d / 2, lip = 0.15, back = s.g * d - high; // how far its roof still rises
  glazed(t, s, w, -b, s.y - s.g * b, high, col, seed);
  t.setFac(ROOF_METAL, seed, 0, 0);
  const long = Math.hypot(d, high);
  face(t, s, [[a, -b, 0], [a, b, 0], [a, -b, high]], [1, 0, 0], [[0, 0], [long, 0], [0, high]]);
  face(t, s, [[-a, b, 0], [-a, -b, 0], [-a, -b, high]], [-1, 0, 0], [[long, 0], [0, 0], [0, high]]);
  const l = Math.hypot(d, back), over = lip * back / d;
  face(t, s, [[-a - lip, -b - lip, high + lip * s.g - over + 0.03], [a + lip, -b - lip, high + lip * s.g - over + 0.03], [a + lip, b, 0.03], [-a - lip, b, 0.03]], [0, d / l, -back / l],
    [[0, 0], [w + lip * 2, 0], [w + lip * 2, l], [0, l]]);
}

function terrace(t, s, w, d, col, seed) {
  const a = w / 2, b = d / 2, sunk = 0.35, floor = s.y - s.g * b - sunk, high = s.g * d + sunk, h = (v) => floor - s.y - s.g * v; // from the roof down to its floor
  t.setColor(col.set(DECK)); t.setFac(ROOF_FLAT, seed, 0, 0);
  face(t, s, [[-a, -b, h(-b)], [a, -b, h(-b)], [a, b, h(b)], [-a, b, h(b)]], [0, 1, 0], [[0, 0], [w, 0], [w, d], [0, d]]);
  t.setColor(col.set(RENDER)); t.setFac(PLAIN, seed, 1, F_RAISED);
  face(t, s, [[-a, -b, h(-b)], [-a, b, h(b)], [-a, b, 0], [-a, -b, 0]], [1, 0, 0], [[0, 0], [d, 0], [d, high], [0, sunk]], d, high);
  face(t, s, [[a, b, h(b)], [a, -b, h(-b)], [a, -b, 0], [a, b, 0]], [-1, 0, 0], [[0, 0], [d, 0], [d, sunk], [0, high]], d, high);
  face(t, s, [[a, -b, h(-b)], [-a, -b, h(-b)], [-a, -b, 0], [a, -b, 0]], [0, 0, 1], [[0, 0], [w, 0], [w, sunk], [0, sunk]], w, sunk);
  glazed(t, s, w, b, floor, high, col, seed);
}

function stack(t, s, w, d, up, col, brick, seed) {
  t.setColor(col); t.setFac(PLAIN, seed, 1, (brick ? F_BRICK : 0) | F_RAISED);
  const a = w / 2, b = d / 2, c = [[-a, -b], [a, -b], [a, b], [-a, b]], low = -s.g * b - 0.2, H = up - low, top = (v) => up - s.g * v, foot = (v) => low - s.g * v;
  c.forEach(([u, v], i) => {
    const [u1, v1] = c[(i + 1) % 4], L = i % 2 ? d : w;
    face(t, s, [[u, v, foot(v)], [u1, v1, foot(v1)], [u1, v1, top(v1)], [u, v, top(v)]], [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]][i], [[0, 0], [L, 0], [L, H], [0, H]], L, H);
  });
  face(t, s, c.map(([u, v]) => [u, v, top(v)]), [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], 1, 1);
}

/** Takes the rectangle w by d round the middle of `s` out of the roof's triangles: each one that it touches is replaced by what is left of it. */
function cut(t, from, until, s, w, d) {
  const inside = (i, side) => { // metres that corner i lies within each of the four sides
    const x = t.pos[i * 3] - s.x, z = t.pos[i * 3 + 2] - s.z, u = x * s.along[0] + z * s.along[1], v = x * s.up[0] + z * s.up[1];
    return [w / 2 - u, w / 2 + u, d / 2 - v, d / 2 + v][side];
  };
  for (let i = from; i < until; i += 3) {
    let left = [t.idx[i], t.idx[i + 1], t.idx[i + 2]];
    const pieces = [];
    for (let side = 0; side < 4 && left.length > 2; side++) {
      const parts = split(t, left, (k) => inside(k, side));
      if (parts.out.length > 2) pieces.push(parts.out);
      left = parts.in;
    }
    if (left.length < 3) continue; // it does not reach into the rectangle
    t.idx[i + 1] = t.idx[i + 2] = t.idx[i]; // nothing to see any more
    for (const p of pieces) for (let k = 2; k < p.length; k++) t.tri(p[0], p[k - 1], p[k]);
  }
}

/** Splits a convex face, a list of corners in the buffer, where `at` changes its sign; new corners get everything from the two beside them. */
function split(t, ring, at) {
  const parts = { in: [], out: [] };
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], p = at(a), q = at(b);
    if (p >= 0) parts.in.push(a);
    if (p <= 0) parts.out.push(a);
    if (p * q < 0) { const m = between(t, a, b, p / (p - q)); parts.in.push(m); parts.out.push(m); }
  });
  return parts;
}

function between(t, a, b, f) {
  if (t.nv === t.cap) t.grow();
  const m = t.nv++;
  for (const [k, size] of [['pos', 3], ['wall', 4]]) for (let q = 0; q < size; q++) {
    const u = t[k][a * size + q], v = t[k][b * size + q];
    t[k][m * size + q] = u + (v - u) * f;
  }
  for (const k of ['nrm', 'col', 'fac']) t[k][m] = t[k][a];
  return m;
}
