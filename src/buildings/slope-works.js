// What stands on a sloping roof or is cut into it, at places read off an aerial photo: `b.tops`, for a roof of any shape, because the slope
// is looked up in the triangles that were just drawn. One entry for a row of equal things:
// { kind, at: [x, z, x, z ...], w, d, col }: their middles in metres (x east, z south), width along the eaves, length up the slope.
//   'box'      dormer under sheet in the colour `col`: a front with windows towards the eaves, its roof runs back into the slope
//   'gable'    dormer under a pointed roof in the colour `col`, its ridge runs level back into the slope; the wall under the point in the colour `wall`, or white
//   'terrace'  cut into the roof: a floor, a glazed wall behind it; `over`: length of the dormer that begins at that wall, under sheet in the colour `col`; `cheek`: colour of its low sides and front, without `over` also round the glass, or white
//   'pane'     roof window, or in the colour `col` a sheet or gangway that lies on the roof
//   'slope'    sheet in the colour `col` over the whole slope, up to its hips and valleys; without `w` and `d`. `end`: [x, z, x, z], only the part to the left of this line, seen from above from its first point to its second
//   'solar'    field of solar panels, each about 1 by 1.7 m; `fit`: 1 lays each on the slope under itself and leaves out those that would reach over a hip, a ridge or an edge
//   'tiles'    the tiles have the colour `col` inside `at`, there the corners of one convex outline, which may reach past the roof; the colour is drawn as it is, so darker than on a sunlit photo. `sheet`: 1 for sheet or felt instead of tiles
//   'stack'    chimney of brick, or rendered in the colour `col`; `up`: metres above the roof, 1 without it; `round`: 1 for a round one, like the top of a stairwell
// `way`: [east, north], for any of them on a roof that is flat all over: which way is up
import { DORMER, DORMER_FRONT, F_BRICK, F_RAISED, PLAIN, ROOF_FLAT, ROOF_METAL, ROOF_TILE, SMOOTH } from './styles.js';

const GLASS = '#26323c', DECK = '#6d675f', RENDER = '#dcd8cf', BRICK = '#8d5a49', CELLS = '#27313d';
const [PANE_W, PANE_H] = DORMER;

const isDormer = (kind) => kind === 'box' || kind === 'gable';

/** Draws `tops` on the roof whose triangles begin at `from` in the buffer `t`; `col`: a colour to work with. */
export function slopeWorks(t, from, tops, col, seed) {
  for (const o of tops) if (o.kind === 'tiles') retile(t, from, o.at, col.set(o.col), o.sheet ? ROOF_METAL : ROOF_TILE);
  // All places are looked up on the whole roof, before the first terrace is cut out of it.
  const found = tops.filter((o) => o.kind !== 'tiles').flatMap((o) => o.at.flatMap((x, i) => i % 2 ? [] : { ...o, x, z: o.at[i + 1], s: slopeAt(t, from, x, o.at[i + 1], o.way) }));
  for (const o of found) if (!o.s) console.warn(`no roof under the ${o.kind} at ${o.x}, ${o.z}`);
  const works = found.filter((o) => o.s);
  for (const o of works) for (let k = 0; (o.kind === 'terrace' || isDormer(o.kind)) && k < 6; k++) { // past the eaves, or a terrace's floor would show under them: a little up the slope
    const [x, , z] = point(o.s, 0, -o.d / 2 - (o.kind === 'terrace' ? 0.8 : 0.15), 0);
    if (topAt(t, from, x, z)) break;
    const [nx, ny, nz] = point(o.s, 0, 0.2, 0);
    Object.assign(o.s, { x: nx, y: ny, z: nz });
  }
  for (const o of works) { // a dormer that reaches past a hip or the ridge goes down to the roof there
    if (isDormer(o.kind)) o.deep = gap(t, from, o.s, o.w, -o.d / 2, o.d / 2);
    else if (o.over) o.deep = gap(t, from, o.s, o.w, o.d / 2, o.d / 2 + o.over);
  }
  for (const { kind, s, w, d } of works) if (kind === 'terrace') cut(t, from, s, w, d);
  const until = t.ni;
  for (const { kind, s, w, d, col: paint, up, over, deep, wall, round, cheek, end, fit, way } of works) {
    if (kind === 'stack') stack(t, s, w, d, up ?? 1, col.set(paint ?? BRICK), !paint, seed, round);
    else if (kind === 'pane') { t.setColor(col.set(paint ?? GLASS)); t.setFac(ROOF_METAL, seed, 0, 0); lying(t, s, w, d, 0.07); }
    else if (kind === 'slope') { t.setColor(col.set(paint)); t.setFac(ROOF_METAL, seed, 0, 0); clad(t, from, until, s, 0.05, end); }
    else if (kind === 'solar') solar(t, s, w, d, col, seed, fit && ((x, z) => slopeAt(t, from, x, z, way, until)));
    else if (kind === 'terrace') terrace(t, s, w, d, over ?? 0, deep, col, paint, seed, cheek ?? RENDER);
    else if (kind === 'gable') gable(t, s, w, d, deep, col, paint, wall, seed);
    else {
      glazed(t, s, w, -d / 2, s.y - s.g * d / 2, rise(s, d), col.set(paint), seed);
      hood(t, s, w, -d / 2, d, rise(s, d), deep, seed);
    }
  }
}

/** The roof at x, z: its height there and `g`, metres it rises per metre, towards `up` on the map. `along` runs beside the eaves. */
function slopeAt(t, from, x, z, way, until) {
  const top = topAt(t, from, x, z, until);
  if (!top) return null;
  let { g, up } = tilt(t, top.i);
  if (g < 0.05) { g = 0; up = way ? [way[0], -way[1]] : tilt(t, nearestSlope(t, from, x, z) ?? top.i).up; } // on the flat top of a roof: square to the slope beside it
  return { x, z, y: top.y, g, up, along: [-up[1], up[0]] }; // along: to the right for who looks up the slope
}

/** The highest triangle at x, z, and its height there; `until`: only of those drawn before this one. */
function topAt(t, from, x, z, until = t.ni) {
  let best = null;
  for (let i = from; i < until; i += 3) {
    const y = heightIn(t, i, x, z);
    if (y !== null && !(best?.y > y)) best = { y, i };
  }
  return best;
}

/** Height of triangle `i` at x, z; null beside it, and for one that is upright or seen from below. */
function heightIn(t, i, x, z) {
  const p = t.pos, [a, b, c] = [t.idx[i] * 3, t.idx[i + 1] * 3, t.idx[i + 2] * 3];
  const ux = p[b] - p[a], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vz = p[c + 2] - p[a + 2], area = ux * vz - uz * vx;
  if (area > -1e-6) return null;
  const q = ((x - p[a]) * vz - (z - p[a + 2]) * vx) / area, r = (ux * (z - p[a + 2]) - uz * (x - p[a])) / area;
  return q < -1e-4 || r < -1e-4 || q + r > 1.0001 ? null : p[a + 1] + (p[b + 1] - p[a + 1]) * q + (p[c + 1] - p[a + 1]) * r;
}

/** How steep triangle `i` is, and which way is up. */
function tilt(t, i) {
  const p = t.pos, [a, b, c] = [t.idx[i] * 3, t.idx[i + 1] * 3, t.idx[i + 2] * 3];
  const [ux, uy, uz, vx, vy, vz] = [0, 1, 2].map((k) => p[b + k] - p[a + k]).concat([0, 1, 2].map((k) => p[c + k] - p[a + k])), area = ux * vz - uz * vx;
  const gx = (uy * vz - vy * uz) / area, gz = (ux * vy - vx * uy) / area, g = Math.hypot(gx, gz);
  return { g, up: g > 1e-6 ? [gx / g, gz / g] : [0, -1] };
}

function nearestSlope(t, from, x, z) {
  const p = t.pos;
  let best = null, least = Infinity;
  for (let i = from; i < t.ni; i += 3) for (let k = 0; k < 3; k++) {
    const a = t.idx[i + k] * 3, b = t.idx[i + (k + 1) % 3] * 3, dx = p[b] - p[a], dz = p[b + 2] - p[a + 2];
    const f = Math.max(0, Math.min(1, ((x - p[a]) * dx + (z - p[a + 2]) * dz) / (dx * dx + dz * dz || 1)));
    const far = Math.hypot(p[a] + dx * f - x, p[a + 2] + dz * f - z);
    if (far >= least) continue;
    const { g } = tilt(t, i);
    if (g > 0.05 && g < 3) { least = far; best = i; }
  }
  return best;
}

/** How far the roof lies below the slope of `s` at the four corners of what stands from `v0` to `v1` up it, `w` wide; null where it is the slope itself. */
function gap(t, from, s, w, v0, v1) {
  const deep = [[-w / 2, v0], [w / 2, v0], [w / 2, v1], [-w / 2, v1]].map(([u, v]) => {
    const [x, y, z] = point(s, u, v, 0), roof = topAt(t, from, x, z);
    return roof ? Math.max(0, y - roof.y) : 0;
  });
  return Math.max(...deep) < 0.05 ? null : deep.map((h) => h + 0.1);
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

/** The triangles from `from` to `until` that lie in the plane of the slope `s`, once more, `h` above it; with `end` only what is to the left of that line. */
function clad(t, from, until, s, h, end) {
  const l = Math.hypot(1, s.g);
  for (let i = from; i < until; i += 3) {
    let corners = [0, 1, 2].map((k) => {
      const a = t.idx[i + k] * 3, x = t.pos[a] - s.x, z = t.pos[a + 2] - s.z, u = x * s.along[0] + z * s.along[1], v = x * s.up[0] + z * s.up[1];
      return [u, v, h, t.pos[a + 1] - s.y - s.g * v]; // last: how far it is from the plane
    });
    const [[ua, va], [ub, vb], [uc, vc]] = corners;
    if ((ub - ua) * (vc - va) - (uc - ua) * (vb - va) < 1e-3 || corners.some((c) => Math.abs(c[3]) > 0.03)) continue; // upright, seen from below, or another slope
    if (end) corners = leftOf(corners, s, end);
    if (corners.length < 3) continue;
    face(t, s, corners, [0, 1 / l, -s.g / l], corners.map(([u, v]) => [u, v * l]));
  }
}

/** What is left of the convex face `corners`, [u, v, ...] on the slope `s`, to the left of the line from (ax, az) to (bx, bz). */
function leftOf(corners, s, [ax, az, bx, bz]) {
  const side = ([u, v]) => { const [x, , z] = point(s, u, v, 0); return (bz - az) * (x - ax) - (bx - ax) * (z - az); };
  return corners.flatMap((a, i) => {
    const b = corners[(i + 1) % corners.length], p = side(a), q = side(b), kept = p >= 0 ? [a] : [];
    return p * q < 0 ? [...kept, a.map((c, k) => c + (b[k] - c) * p / (p - q))] : kept;
  });
}

/** `roof`: the slope at x, z, for a field whose panels are laid one by one. */
function solar(t, s, w, d, col, seed, roof) {
  const l = Math.hypot(1, s.g), cols = Math.max(1, Math.round(w / 1.05)), rows = Math.max(1, Math.round(d * l / 1.75)), a = w / cols, b = d / rows, h = 0.12;
  t.setColor(col.set(CELLS)); t.setFac(ROOF_METAL, seed, 0, 0);
  for (let i = 0; i < cols; i++) for (let k = 0; k < rows; k++) { // with the roof showing between them
    const u0 = a * i - w / 2, u1 = u0 + a * 0.95, v0 = b * k - d / 2, v1 = v0 + b * 0.96;
    const UV = [[0.1, 0], [0.5, 0], [0.5, 1], [0.1, 1]];
    if (roof) {
      const p = (u1 - u0) / 2, q = (v1 - v0) / 2, [x, y, z] = point(s, u0 + p, v0 + q, 0), laid = { ...s, x, y, z }, corners = [[-p, -q], [p, -q], [p, q], [-p, q]];
      for (const own of [laid, roof(x, z)]) { // in the plane of the whole field, else on the slope under this one if it goes the same way
        const off = own && own.up[0] * s.up[0] + own.up[1] * s.up[1] > 0.99 ? corners.map(([u, v]) => { const [cx, cy, cz] = point(own, u, v, 0); return (roof(cx, cz)?.y ?? Infinity) - cy; }) : [Infinity];
        if (off.some((o) => Math.abs(o) > 0.35)) continue;
        const lift = h + Math.max(0, ...off), long = Math.hypot(1, own.g); // over a bend of the slope, not into it
        face(t, own, corners.map((c) => [...c, lift]), [0, 1 / long, -own.g / long], UV);
        break;
      }
    } else face(t, s, [[u0, v0, h], [u1, v0, h], [u1, v1, h], [u0, v1, h]], [0, 1 / l, -s.g / l], UV);
  }
}

/** Windows beside each other in a wall that looks down the slope, `v` up it, with sheet round them. */
function glazed(t, s, w, v, y0, high, wall, seed) {
  const many = Math.max(1, Math.round((w - 0.3) / 1.45)), wide = Math.min(PANE_W * 1.15, w / many), side = (w - wide * many) / 2, foot = y0 - s.y - s.g * v;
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

/** How high the front of a dormer is that runs `d` metres back into the slope. */
const rise = (s, d) => Math.min(1.75, s.g * d * 0.9);

/** Sides and roof of a dormer whose front, `high` above the slope, stands at `v` and which runs `d` back; in the colour that is set. `deep`: how far its walls go down below the slope at its corners. */
function hood(t, s, w, v, d, high, deep, seed) {
  const a = w / 2, b = v + d, lip = 0.15, back = s.g * d - high, long = Math.hypot(d, high), l = Math.hypot(d, back); // back: how far its roof still rises
  t.setFac(ROOF_METAL, seed, 0, 0);
  face(t, s, [[a, v, 0], [a, b, 0], [a, v, high]], [1, 0, 0], [[0, 0], [long, 0], [0, high]]);
  face(t, s, [[-a, b, 0], [-a, v, 0], [-a, v, high]], [-1, 0, 0], [[long, 0], [0, 0], [0, high]]);
  if (deep) skirt(t, s, w, v, d, deep);
  const edge = high + lip * (s.g - back / d) + 0.03;
  face(t, s, [[-a - lip, v - lip, edge], [a + lip, v - lip, edge], [a + lip, b, 0.03], [-a - lip, b, 0.03]], [0, d / l, -back / l],
    [[0, 0], [w + lip * 2, 0], [w + lip * 2, l], [0, l]]);
}

/** The walls of a dormer that go down below the slope, where the roof falls away under it. */
function skirt(t, s, w, v, d, deep) {
  const a = w / 2, b = v + d;
  [[-a, v], [a, v], [a, b], [-a, b]].forEach(([u0, v0], i, c) => {
    if (!i && v > 0) return; // over a terrace: its glass is there
    const k = (i + 1) % 4, [u1, v1] = c[k], L = i % 2 ? d : w;
    face(t, s, [[u0, v0, -deep[i]], [u1, v1, -deep[k]], [u1, v1, 0.03], [u0, v0, 0.03]], [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]][i], [[0, 0], [L, 0], [L, deep[k]], [0, deep[i]]]);
  });
}

/** A dormer `w` wide under a pointed roof whose ridge meets the slope `d` metres behind its front. */
function gable(t, s, w, d, deep, col, paint, wall = RENDER, seed) {
  const a = w / 2, v = -d / 2, lip = 0.18, top = s.g * d, pitch = Math.min(1, top * 0.5 / a), eave = top - pitch * a; // m above the foot of the front: ridge and eaves
  const h = (q, y) => y - s.g * (q - v), back = v + eave / s.g, l = Math.hypot(1, pitch), low = eave - pitch * lip, end = v + low / s.g, long = d + lip;
  glazed(t, s, w, v, s.y + s.g * v, eave, col.set(wall), seed);
  t.setFac(ROOF_METAL, seed, 0, 0); // the point above the windows, still in the colour of the wall
  face(t, s, [[-a, v, eave], [a, v, eave], [0, v, top]], [0, 0, -1], [[0, 0], [w, 0], [a, top - eave]]);
  t.setColor(col.set(paint));
  face(t, s, [[a, v, 0], [a, back, 0], [a, v, eave]], [1, 0, 0], [[0, 0], [back - v, 0], [0, eave]]);
  face(t, s, [[-a, back, 0], [-a, v, 0], [-a, v, eave]], [-1, 0, 0], [[back - v, 0], [0, 0], [0, eave]]);
  if (deep) skirt(t, s, w, v, d, deep);
  const run = [[0, 0], [end - v + lip, 0], [long, a * l], [0, a * l]], f = v - lip, up = 0.04;
  face(t, s, [[a + lip, f, h(f, low) + up], [a + lip, end, up], [0, -v, up], [0, f, h(f, top) + up]], [pitch / l, 1 / l, 0], run);
  face(t, s, [[-a - lip, end, up], [-a - lip, f, h(f, low) + up], [0, f, h(f, top) + up], [0, -v, up]], [-pitch / l, 1 / l, 0], [run[1], run[0], run[3], run[2]]);
}

function terrace(t, s, w, d, over, deep, col, paint, seed, cheek) {
  const a = w / 2, b = d / 2, sunk = 0.35, floor = s.y - s.g * b - sunk, high = s.g * d + sunk, h = (v) => floor - s.y - s.g * v; // from the roof down to its floor
  t.setColor(col.set(DECK)); t.setFac(ROOF_FLAT, seed, 0, 0);
  face(t, s, [[-a, -b, h(-b)], [a, -b, h(-b)], [a, b, h(b)], [-a, b, h(b)]], [0, 1, 0], [[0, 0], [w, 0], [w, d], [0, d]]);
  t.setColor(col.set(cheek)); t.setFac(SMOOTH, seed, 1, F_RAISED);
  face(t, s, [[-a, -b, h(-b)], [-a, b, h(b)], [-a, b, 0], [-a, -b, 0]], [1, 0, 0], [[0, 0], [d, 0], [d, high], [0, sunk]], d, high);
  face(t, s, [[a, b, h(b)], [a, -b, h(-b)], [a, -b, 0], [a, b, 0]], [-1, 0, 0], [[0, 0], [d, 0], [d, sunk], [0, high]], d, high);
  face(t, s, [[a, -b, h(-b)], [-a, -b, h(-b)], [-a, -b, 0], [a, -b, 0]], [0, 0, 1], [[0, 0], [w, 0], [w, sunk], [0, sunk]], w, sunk);
  const more = over ? Math.max(0.2, Math.min(rise(s, over), 2.3 - high)) : 0;
  if (over) { t.setColor(col.set(paint)); hood(t, s, w, b, over, more, deep, seed); }
  glazed(t, s, w, b, floor, high + more, col, seed);
}

function stack(t, s, w, d, up, col, brick, seed, round) {
  t.setColor(col); t.setFac(brick ? PLAIN : SMOOTH, seed, 1, (brick ? F_BRICK : 0) | F_RAISED);
  const a = w / 2, b = d / 2, low = -s.g * b - 0.2, H = up - low, top = (v) => up - s.g * v, foot = (v) => low - s.g * v;
  const c = round
    ? Array.from({ length: 16 }, (_, i) => [a * Math.cos(i * Math.PI / 8), b * Math.sin(i * Math.PI / 8)])
    : [[-a, -b], [a, -b], [a, b], [-a, b]];
  c.forEach(([u, v], i) => {
    const [u1, v1] = c[(i + 1) % c.length], L = Math.hypot(u1 - u, v1 - v);
    face(t, s, [[u, v, foot(v)], [u1, v1, foot(v1)], [u1, v1, top(v1)], [u, v, top(v)]], [(v1 - v) / L, 0, (u - u1) / L], [[0, 0], [L, 0], [L, H], [0, H]], L, H);
  });
  face(t, s, c.map(([u, v]) => [u, v, top(v)]), [0, 1, 0], c.map(([u, v]) => [u / w + 0.5, v / d + 0.5]), 1, 1);
}

/** Takes the rectangle w by d round the middle of `s` out of the roof's triangles. */
function cut(t, from, s, w, d) {
  const inside = (i, side) => { // metres that corner i lies within one of the four sides
    const x = t.pos[i * 3] - s.x, z = t.pos[i * 3 + 2] - s.z, u = x * s.along[0] + z * s.along[1], v = x * s.up[0] + z * s.up[1];
    return [w / 2 - u, w / 2 + u, d / 2 - v, d / 2 + v][side];
  };
  carve(t, from, 4, inside);
}

/** Gives the roof of the kind `kind` inside the convex outline `at` the colour `paint`. */
function retile(t, from, at, paint, kind) {
  const corners = at.length / 2, turn = Math.sign(at.reduce((sum, v, i) => sum + (i % 2 ? -v * at[(i + 1) % at.length] : v * at[(i + 3) % at.length]), 0));
  const inside = (i, side) => {
    const [ax, az, bx, bz] = [0, 1, 2, 3].map((k) => at[(side * 2 + k) % at.length]);
    return turn * ((bx - ax) * (t.pos[i * 3 + 2] - az) - (bz - az) * (t.pos[i * 3] - ax));
  };
  t.setColor(paint);
  carve(t, from, corners, inside, (i) => (t.fac[i] & 255) === kind, (left) => {
    const own = left.map((i) => { const m = between(t, i, i, 0); t.col[m] = t.c; return m; });
    for (let k = 2; k < own.length; k++) t.tri(own[0], own[k - 1], own[k]);
  });
}

/** Cuts an area with `sides` sides out of the roof's triangles: each one that it touches is replaced by what is left of it, and `take` gets the corners of the piece inside. `inside(i, side)`: is corner i within that side, then above 0. */
function carve(t, from, sides, inside, wanted = () => true, take = () => {}) {
  const until = t.ni;
  for (let i = from; i < until; i += 3) {
    if (!wanted(t.idx[i])) continue;
    let left = [t.idx[i], t.idx[i + 1], t.idx[i + 2]];
    const pieces = [];
    for (let side = 0; side < sides && left.length > 2; side++) {
      const parts = split(t, left, (k) => inside(k, side));
      if (parts.out.length > 2) pieces.push(parts.out);
      left = parts.in;
    }
    if (left.length < 3) continue; // it does not reach into the area
    t.idx[i + 1] = t.idx[i + 2] = t.idx[i]; // nothing to see any more
    for (const p of pieces) for (let k = 2; k < p.length; k++) t.tri(p[0], p[k - 1], p[k]);
    take(left);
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
