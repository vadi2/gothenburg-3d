// The open tourer of 1927, the first car built at Lundby: narrow bonnet, separate wings, running boards, wooden spokes and
// a folded hood. Nothing on it is shaped like a later car, so it has its own builder; the geometry is the same kind as in body.js.
// Every surface runs front to rear in i and up, then inwards, in j: that turns its outside outwards.
import { Mesher, PART as P } from '../../traffic/models.js';
import { COLOR as C } from './body.js';

const BLUE = [0xffffff, P.PAINTED], BLACK = [0x0d0f12, P.GLOSSY], WOOD = [0xa8743a, P.FIXED], OAK = 0xb8864a, HIDE = [0x3b1d16, P.CABIN], HOOD = [0x1c1817, P.FIXED];
const TYRE = [0x17171a, P.WHEEL], CORE = [0x33383a, P.FIXED];
const lerp = (a, b, t) => a + (b - a) * t;
const along = (list, z) => { // a smooth step between the [z, value] pairs, from front to rear
  if (z >= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) if (z >= list[i][0]) { const t = (list[i - 1][0] - z) / (list[i - 1][0] - list[i][0]); return lerp(list[i - 1][1], list[i][1], t * t * (3 - 2 * t)); }
  return list.at(-1)[1];
};
const FRONT = 1.45, REAR = -1.4, R = 0.38, TRACK = 0.65, BELT = 1.16, SILL = 0.5;
// The bonnet and scuttle: half the width, height of the shoulder, height in the middle.
const HALF = [[1.44, 0.285], [0.72, 0.4], [0.4, 0.655]], SHOULDER = [[1.44, 1.0], [0.72, 1.0], [0.4, BELT]], CROWN = [[1.44, 1.155], [0.72, 1.185], [0.4, 1.235]];

/** Half the edge of the open body from above, from the scuttle round the rear corner to the middle of the back: [x, z]. */
function edge(n) {
  const pts = [], k = Math.max(2, n >> 2);
  for (let i = 0; i <= n - k; i++) { const z = lerp(0.4, -1.62, i / (n - k)); pts.push([along([[0.4, 0.655], [-0.5, 0.7], [-1.62, 0.69]], z), z]); }
  for (let i = 1; i <= k; i++) { const a = (i / k) * Math.PI / 2; pts.push([0.69 - 0.28 * (1 - Math.cos(a)), -1.62 - 0.28 * Math.sin(a)]); }
  return [...pts, [0, -1.92]];
}

/** A wooden wheel: tyre, steel rim, twelve spokes, hub cap. */
function spoked(m, s, z, detail, steered) {
  const part = steered ? P.STEERED_WHEEL : P.WHEEL, n = [7, 10, 32][detail], rim = R * 0.72, outer = TRACK + 0.06, as = ([hex]) => [hex, part];
  m.centre = [s * TRACK, R, z];
  const turn = (profile, look, c = n) => m.grid(c, profile.length - 1, (i, j) => {
    const k = (i / c) * 2 * Math.PI * -s, [q, x] = profile[j];
    return [s * (outer - x), R + Math.sin(k) * q, z + Math.cos(k) * q];
  }, look);
  if (detail === 2) turn([[rim, 0.12], [R * 0.95, 0.125], [R, 0.1], [R, 0.025], [R * 0.95, 0], [R * 0.82, 0], [rim * 1.03, 0.02]], as(TYRE));
  else turn(detail ? [[rim, 0.01], [rim, 0.11], [R, 0.1], [R, 0.01], [rim, 0.01]] : [[0.001, 0.1], [R, 0.1], [R, 0.01], [rim, 0.01]], as(TYRE));
  if (detail) { // the gaps between the spokes are open
    if (detail === 2) turn([[rim * 1.03, 0.02], [rim * 0.95, 0.03], [rim * 0.95, 0.1]], as(BLACK));
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * 2 * Math.PI, at = (q) => [s * (outer - 0.06), R + Math.sin(a) * q, z + Math.cos(a) * q];
      if (detail === 2) m.bar(at(0.05), at(rim), 0.017, [OAK, part], 7);
      else m.grid(1, 1, (i, j) => { const q = j ? rim : 0.05, e = (i ? 1 : -1) * s * 0.02, [x, y, w] = at(q); return [x, y + Math.cos(a) * e, w - Math.sin(a) * e]; }, [OAK, part]);
    }
    turn(detail === 2 ? [[0.085, 0.1], [0.085, 0.035], [0.05, 0.02]] : [[0.085, 0.035], [0.05, 0.02]], as(BLACK), detail === 2 ? 20 : 6);
    turn(detail === 2 ? [[0.05, 0.02], [0.045, -0.02], [0.03, -0.035], [0.001, -0.037]] : [[0.05, 0.02], [0.001, -0.037]], as(C.CHROME), detail === 2 ? 16 : 6);
    if (detail === 2) turn([[0.2, 0.125], [0.19, 0.105], [0.001, 0.1]], as(BLACK));
  } else turn([[rim, 0.01], [0.09, 0.03], [0.001, 0.02]], (i, j) => [j ? BLACK[0] : OAK, part]);
  m.centre = [0, 0, 0];
}

export function* buildTourer(THREE, spec, detail) {
  const m = new Mesher(), near = detail === 2, both = { mirror: true }, pick = (...a) => a[detail];

  // ---------- bonnet and scuttle, one curve from the radiator to the windscreen
  const nb = pick(3, 6, 22), round = pick(2, 3, 9);
  const bonnet = (z, j, out = 0) => {
    const a = along(HALF, z) + out, b = along(SHOULDER, z), c = along(CROWN, z) + out;
    if (j === 0) return [a - 0.02, SILL, z];
    const t = ((j - 1) / round) * Math.PI / 2;
    return [a * Math.cos(t) ** 0.75, b + (c - b) * Math.sin(t), z];
  };
  m.grid(nb, round + 1, (i, j) => bonnet(lerp(1.44, 0.4, i / nb), j), BLUE, { mirror: true, seam: true });
  if (near) {
    const ny = 7, line = (z, w) => m.grid(1, ny, (i, j) => { const p = bonnet(z - i * w, 1, 0.002); return [p[0] - 0.02 * (1 - j / ny), lerp(SILL, p[1], j / ny), p[2]]; }, C.GAP, both);
    line(0.725, 0.006);
    for (let k = 0; k < 11; k++) m.grid(1, 1, (i, j) => { const z = 1.3 - k * 0.043 - i * 0.017, y = 0.68 + j * 0.24; return [along(HALF, z) + 0.004 - 0.02 * (1 - (y - SILL) / 0.5), y, z]; }, C.GAP, both);
    m.grid(20, 2, (i, j) => { const z = lerp(1.44, 0.72, i / 20), x = [0.008, 0.005, 0][j]; return [x, along(CROWN, z) + 0.004 + j * 0.001, z]; }, C.CHROME, both);
    m.grid(1, 8, (i, j) => bonnet(0.725 - i * 0.006, j + 1, 0.002), C.GAP, both);
  }

  // ---------- radiator: a bright shell round a dark core
  const shell = []; // half its outline, up and over
  for (let k = 0; k <= pick(2, 3, 8); k++) { const a = (k / pick(2, 3, 8)) * Math.PI / 2, c = 0.045; shell.push([0.3 - c + c * Math.cos(a), 1.135 - c + c * Math.sin(a)]); }
  shell.unshift([0.3, SILL]); shell.push([0.12, 1.152], [0, 1.168]);
  const inner = ([x, y]) => [Math.max(0, x - 0.04), y > SILL ? y - 0.055 : y];
  m.grid(shell.length - 1, 3, (i, j) => { const [x, y] = j < 2 ? shell[i] : inner(shell[i]); return [x, y, [1.42, 1.535, 1.545, 1.515][j]]; }, C.CHROME, both);
  m.grid(shell.length - 1, 1, (i, j) => { const [x, y] = inner(shell[i]); return [j ? 0 : x, y, 1.516]; }, CORE, both); // from the edge to the middle
  if (near) for (let k = -12; k <= 12; k++) m.grid(1, 1, (i, j) => [k * 0.021 + i * 0.006, j ? 1.082 : SILL, 1.519], [0x5b6163, P.GLOSSY]);
  if (detail) { m.blob(0, 1.2, 1.48, 0.035, 0.03, 0.035, C.CHROME, near ? 12 : 6); m.box(0, SILL + 0.01, 1.52, 0.6, 0.05, 0.05, C.CHROME); }
  yield;

  // ---------- the open body: outside, rolled edge, inside, floor
  const e = edge(pick(5, 9, 30)), ne = e.length - 1, wall = near ? [[0.05, SILL], [0.025, 0.6], [0.006, 0.78], [0, 0.95], [0, BELT - 0.03]] : [[0.05, SILL], [0, 0.85], [0, BELT - 0.03]];
  const inset = ([x, z], d) => { const back = Math.max(0, (-1.62 - z) / 0.3); return [x === 0 ? 0 : Math.max(0, x - d * (1 - back * 0.4)), z + d * back]; };
  const row = (list) => (i, j) => { const [x, z] = inset(e[i], list[j][0]); return [x, list[j][1], z]; };
  m.grid(ne, wall.length - 1, row(wall), BLUE, { mirror: true, seam: true });
  const lip = near ? [[0, BELT - 0.03], [-0.012, BELT - 0.015], [-0.008, BELT + 0.005], [0.02, BELT + 0.014], [0.045, BELT], [0.05, BELT - 0.03]] : [[0, BELT - 0.03], [0.01, BELT + 0.01], [0.05, BELT - 0.03]];
  m.grid(ne, lip.length - 1, row(lip), near ? (i, j) => (j === 0 ? C.CHROME : HIDE) : HIDE, { mirror: true, seam: true });
  m.grid(ne, 1, row([[0.05, BELT - 0.03], [0.07, 0.6]]), HIDE, both);
  m.grid(1, 1, (i, j) => [j ? 0 : 0.64, 0.6, i ? -1.86 : 0.4], C.DASH, both);
  if (near) {
    const at = (z) => { let i = 1; while (e[i][1] > z) i++; return lerp(e[i][0], e[i - 1][0], (z - e[i][1]) / (e[i - 1][1] - e[i][1])); };
    const mark = (z0, z1, y0, y1) => m.grid(1, 4, (i, j) => { const z = i ? z1 : z0, y = lerp(y0, y1, j / 4), k = wall.findIndex((w) => w[1] >= y), [a, b] = [wall[Math.max(0, k - 1)], wall[Math.max(k, 1)]]; return [at(z) - lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])) + 0.003, y, z]; }, C.GAP, both);
    for (const [f, r] of [[0.28, -0.3], [-0.56, -1.12]]) { // doors, hinged at the rear edge
      mark(f, f - 0.006, 0.6, 1.12); mark(r, r - 0.006, 0.6, 1.12); mark(f, r, 0.6, 0.606);
      for (const y of [0.72, 1.0]) for (const s of [1, -1]) m.bar([s * (at(r) + 0.006), y - 0.03, r], [s * (at(r) + 0.006), y + 0.03, r], 0.009, BLACK, 6);
      for (const s of [1, -1]) m.bar([s * (at(f) + 0.02), 1.04, f - 0.03], [s * (at(f) + 0.02), 1.04, f - 0.12], 0.009, C.CHROME, 6);
    }
  }
  yield;

  // ---------- seats with pleats, board, steering wheel
  const pleat = near ? 60 : 1;
  for (const [z, half] of [[-0.52, 0.6], [-1.62, 0.57]]) {
    const cushion = [[0.52, 0.6], [0.54, 0.8], [0.5, 0.845], [0.25, 0.85], [0.02, 0.82]], back = [[0.06, 0.8], [0, 1.0], [-0.04, 1.17], [-0.08, 1.215], [-0.13, 1.21], [-0.15, 1.15], [-0.13, 0.62]];
    for (const shape of detail ? [cushion, back] : [back]) m.grid(pleat, shape.length - 1, (i, j) => {
      const x = lerp(-half, half, i / pleat), dent = near ? 0.012 * Math.abs(Math.sin((i / 4) * Math.PI)) : 0;
      return [x, shape[j][1] + dent * 0.5, z + shape[j][0] + dent];
    }, HIDE);
    if (detail) for (const s of [1, -1]) m.grid(1, 1, (i, j) => [s * half, j ? 1.18 : 0.62, z + ((i ? 1 : 0) === (s > 0 ? 1 : 0) ? -0.13 : 0)], HIDE);
  }
  if (detail) {
    m.box(0, 1.08, 0.36, 1.2, 0.2, 0.03, [0x3a2114, P.CABIN]);
    const c = [0.32, 1.17, 0.1], tilt = 0.75, ring = 0.205, n = near ? 24 : 8, k = near ? 6 : 3;
    m.grid(n, k, (i, j) => { const a = (i / n) * 2 * Math.PI, b = (j / k) * 2 * Math.PI, q = ring + 0.014 * Math.cos(b), y = Math.sin(a) * q; return [c[0] + Math.cos(a) * q, c[1] + y * Math.cos(tilt) + 0.014 * Math.sin(b) * Math.sin(tilt), c[2] + y * Math.sin(tilt) - 0.014 * Math.sin(b) * Math.cos(tilt)]; }, [0x1a1210, P.CABIN]);
    if (near) {
      for (let q = 0; q < 4; q++) { const a = Math.PI / 4 + q * Math.PI / 2; m.bar(c, [c[0] + Math.cos(a) * ring, c[1] + Math.sin(a) * ring * Math.cos(tilt), c[2] + Math.sin(a) * ring * Math.sin(tilt)], 0.008, C.DASH, 5); }
      m.bar(c, [0.32, 0.9, 0.38], 0.016, C.DASH, 6);
      for (const x of [-0.2, 0, 0.14]) m.blob(x, 1.09, 0.342, 0.045, 0.045, 0.008, C.CHROME, 12);
    }
  }

  // ---------- windscreen: an upright frame in two halves
  const thick = near ? 0.012 : 0.016, sides = pick(3, 3, 7), up = (y) => [0.63, y, 0.43 - (y - 1.1) * 0.12];
  for (const s of [1, -1]) m.bar([s * 0.665, 0.72, 0.44], [s * 0.63, spec.H, up(spec.H)[2]], thick, C.CHROME, sides);
  for (const y of near ? [1.2, 1.47, spec.H - 0.012] : [spec.H - 0.016]) { const [x, , z] = up(y); m.bar([x, y, z], [-x, y, z], thick * 0.85, C.CHROME, sides); }
  if (near) { m.bar([0.4, spec.H - 0.03, 0.37], [0.4, spec.H - 0.03, 0.4], 0.02, BLACK, 8); m.bar([0.4, spec.H - 0.03, 0.4], [0.33, 1.5, 0.41], 0.004, BLACK, 4); }

  // ---------- the hood, folded behind the rear seat, with its wooden bows
  const nh = pick(4, 6, 18);
  m.grid(nh, near ? 8 : 4, (i, j) => { // a roll of cloth from side to side round the back
    const a = lerp(-1, 1, i / nh) * 1.35, b = (j / (near ? 8 : 4)) * 2 * Math.PI, out = 0.12 * Math.cos(b) + (near ? 0.012 * Math.sin(3 * b + 2 * a) : 0);
    return [Math.sign(a) * -Math.min(1, Math.abs(Math.sin(a)) * 1.05) * (0.7 + out * 0.6), 1.265 + 0.085 * Math.sin(b), -1.66 - (0.34 + out) * Math.max(0, Math.cos(a))];
  }, HOOD);
  if (detail) for (let k = 0; k < (near ? 3 : 1); k++) for (const s of [1, -1]) {
    const y = 1.2 + k * 0.065, p = [s * 0.735, 1.17 + k * 0.012, -1.2 - k * 0.1], q = [s * (0.77 - k * 0.012), y + 0.08, -1.85 - k * 0.03], c = [s * 0.62, y + 0.09, -2.1 - k * 0.02];
    m.bar(p, q, 0.015, WOOD, sides); m.bar(q, c, 0.015, WOOD, sides); if (s > 0) m.bar(c, [-c[0], c[1], c[2]], 0.015, WOOD, sides);
  }
  yield;

  // ---------- wings, running boards, chassis
  const sheet = (path, x0, x1) => {
    const n = path.length - 1, k = near ? 6 : detail ? 2 : 1;
    const at = (i, j) => { const t = j / k, u = 2 * t - 1, [z, y] = path[i]; return [lerp(x1, x0, t), y + (k > 1 ? 0.045 * (1 - u * u) : 0) - (near && j === 0 ? 0.03 : 0), z]; };
    m.grid(n, k, at, BLACK, both);
    if (detail) m.grid(n, k, (i, j) => { const p = at(i, j); return [p[0], p[1] - 0.008, p[2]]; }, C.BLACK, { mirror: true, inside: true });
  };
  const bend = (pts) => { // through all the points, smoothly
    const f = pick(1, 1, 6), out = [];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < f; k++) {
      const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]], t = k / f;
      out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)));
    }
    return [...out, pts.at(-1)];
  };
  const fw = [[1.92, 0.66], [1.8, 0.79], [1.6, 0.85], [1.35, 0.84], [1.12, 0.74], [0.9, 0.55], [0.72, 0.41], [0.55, 0.36]], rw = [[-0.95, 0.36], [-0.985, 0.58], [-1.1, 0.76], [-1.3, 0.85], [-1.55, 0.84], [-1.78, 0.72], [-1.95, 0.53], [-2.04, 0.42]];
  sheet(bend(fw), 0.5, spec.W / 2); sheet(bend(rw), 0.52, spec.W / 2);
  for (const s of [1, -1]) {
    m.box(s * 0.665, 0.345, -0.2, 0.31, 0.03, 1.52, BLACK);
    if (detail) m.bar([s * 0.822, 0.35, 0.56], [s * 0.822, 0.35, -0.95], 0.011, C.CHROME, sides);
    if (near) for (let k = 0; k < 7; k++) m.box(s * (0.56 + k * 0.035), 0.363, -0.2, 0.012, 0.006, 1.46, [0x24262a, P.FIXED]);
    if (detail) { // the dumb irons, and a leaf spring under them
      m.bar([s * 0.34, 0.5, 1.45], [s * 0.36, 0.5, 1.72], 0.03, BLACK, sides); m.bar([s * 0.36, 0.5, 1.72], [s * 0.36, 0.42, 1.9], 0.026, BLACK, sides);
      m.bar([s * 0.36, 0.41, 1.88], [s * 0.36, 0.33, 1.45], 0.02, C.BLACK, sides); m.bar([s * 0.36, 0.33, 1.45], [s * 0.36, 0.42, 1.05], 0.02, C.BLACK, sides);
    }
  }
  m.grid(1, 1, (i, j) => [j ? 0.6 : 0.7, j ? 0.52 : 0.35, i ? -0.98 : 0.6], BLACK, both);          // the apron between running board and body
  m.grid(2, 1, (i, j) => [j ? 0.29 : 0.52, j ? 0.55 : [0.7, 0.8, 0.5][i], [1.62, 1.35, 0.8][i]], BLACK, both); // and between wing and bonnet
  m.box(0, 0.47, -0.2, 0.78, 0.13, 3.4, C.BLACK);
  if (detail) { m.bar([TRACK, 0.36, FRONT], [-TRACK, 0.36, FRONT], 0.03, C.BLACK, sides); m.bar([TRACK, R, REAR], [-TRACK, R, REAR], 0.045, C.BLACK, sides); m.box(0, 0.44, -1.98, 0.5, 0.05, 0.1, C.BLACK); }

  // ---------- lamps on a bar between the front wings; two small red ones behind; plates
  const nl = pick(5, 8, 20);
  for (const s of [1, -1]) {
    const [x, y, z] = [s * 0.42, 0.93, 1.55];
    const disc = (r, zz, look, dome) => m.grid(nl, near ? 3 : 1, (i, j) => { const a = (i / nl) * 2 * Math.PI, q = r * (1 - j / (near ? 3 : 1)); return [x + Math.cos(a) * q, y + Math.sin(a) * q, zz + dome * (1 - (q / r) ** 2)]; }, look);
    if (detail) m.grid(nl, near ? 6 : 3, (i, j) => { const a = (i / nl) * 2 * Math.PI, t = j / (near ? 6 : 3), q = 0.112 * Math.sin(t * Math.PI / 2) ** 0.8; return [x + Math.cos(a) * q, y + Math.sin(a) * q, z - 0.13 * Math.cos(t * Math.PI / 2)]; }, C.CHROME);
    if (near) m.grid(nl, 2, (i, j) => { const a = (i / nl) * 2 * Math.PI, q = [0.112, 0.116, 0.097][j]; return [x + Math.cos(a) * q, y + Math.sin(a) * q, z + [0, 0.014, 0.018][j]]; }, C.CHROME);
    disc(near ? 0.098 : 0.105, z + 0.012, C.LENS, 0.018);
    if (detail) m.bar([x, y - 0.1, z - 0.04], [x, 0.76, z - 0.04], 0.016, BLACK, sides);
    m.box(s * 0.6, 0.66, -2.0, 0.07, 0.07, 0.06, BLACK);
    m.grid(near ? 10 : 4, 1, (i, j) => { const n = near ? 10 : 4, a = -(i / n) * 2 * Math.PI, q = j ? 0.001 : 0.028; return [s * 0.6 + Math.cos(a) * q, 0.66 + Math.sin(a) * q, -2.034]; }, C.RED);
  }
  if (detail) {
    m.bar([0.52, 0.8, 1.51], [-0.52, 0.8, 1.51], 0.014, BLACK, sides);
    for (const [z, y] of [[1.93, 0.47], [-2.04, 0.56]]) {
      const s = Math.sign(z);
      m.box(0, y, z - s * 0.01, 0.4, 0.11, 0.012, [0x141517, P.FIXED]);
      if (near) for (const x of [-0.13, -0.05, 0.01, 0.07, 0.13]) m.box(x, y, z, 0.03, 0.065, 0.006, C.PLATE);
    }
    m.bar([0.36, 0.44, 1.9], [-0.36, 0.44, 1.9], 0.016, BLACK, sides);
  }
  yield;
  for (const s of [1, -1]) { spoked(m, s, FRONT, detail, true); spoked(m, s, REAR, detail, false); }

  let glass = null;
  if (near) {
    const g = new Mesher(), [x, , z0] = up(1.2), z1 = up(spec.H)[2];
    g.grid(1, 1, (i, j) => [i ? x : -x, j ? spec.H - 0.02 : 1.2, j ? z1 : z0], [0x9fb0b8, P.GLOSSY]);
    glass = g.geometry(THREE);
  }
  return { body: m.geometry(THREE), glass };
}

/** wheelbase 2850 mm; the rest by eye from a photograph of the museum's car. Its indicator was the driver's arm. */
export const tourer = { L: 4.06, W: 1.66, H: 1.76, axles: [FRONT, REAR], tyre: R, build: buildTourer, indicators: false };
