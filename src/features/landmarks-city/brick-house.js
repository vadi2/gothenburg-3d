// The tall brick house on Järntorget: four floors of brick over the shops, dark brick stripes, iron balconies in columns,
// three round bays under onion domes, and a steep sheet-metal roof with a row of pointed gables. Outline from the map data
// (OpenStreetMap); storeys, colours and details are read off photos and are interpretations, not a survey.
import { paint } from '../../core/landmark-kit.js';
import { edges, facade, wall } from '../landmarks/facade.js';

const BRICK = paint('#bd9583', 'brick'), DARK = paint('#6f4d42', 0), MOULD = paint('#94705f', 0), PANEL = paint('#7a5547', 0), STONE = paint('#a89c8c', 'step');
const SHEET = paint('#6d7076', 'copper'), DOME = paint('#687d9b', 'slate'), CAP = paint('#5d7089', 0), RED = paint('#b07466', 'copper'), FRAME = paint('#3d2a25', 0), IRON = paint('#1d1e20', 0);

/** The houses of the block it stands on, a point in each. Their ground floors stay, with the shops, doors and gateway in them. */
export const HOUSES = [[-830, 862], [-852, 885], [-815, 882]];
export const LOW = 46; // dm: what stays of them
export const CORNER = [-828.5, 852.1]; // the bend in the front, where the middle bay stands
const BAYS = [[-849.3, 856.6], CORNER, [-804.8, 858.4]], STREETS = [[-859.8, 890.6], ...BAYS, [-813.2, 891.1]];
/** The outline of a ground floor (flat, decimetres, y north) with a plain corner where the map has a round bay, and
 * its street walls exactly in line with the brick above: a wall that is out by a hand's breadth would show through it. */
export function squareCorners(flat) {
  const out = [];
  const inLine = (x, z) => {
    for (let i = 0; i + 1 < STREETS.length; i++) {
      const [ax, az] = STREETS[i], ux = STREETS[i + 1][0] - ax, uz = STREETS[i + 1][1] - az, t = ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), px = ax + ux * t, pz = az + uz * t;
      if (t > -0.02 && t < 1.02 && Math.hypot(x - px, z - pz) < 0.9) return [px, pz];
    }
    return [x, z];
  };
  let last = null;
  for (let i = 0; i < flat.length; i += 2) {
    const c = BAYS.find(([x, z]) => Math.hypot(flat[i] / 10 - x, -flat[i + 1] / 10 - z) < 3.3);
    if (!c) { const [x, z] = inLine(flat[i] / 10, -flat[i + 1] / 10); out.push(x * 10, -z * 10); } else if (c !== last && !(out[0] === Math.round(c[0] * 10) && out[1] === Math.round(-c[1] * 10))) out.push(Math.round(c[0] * 10), Math.round(-c[1] * 10));
    last = c;
  }
  return out;
}
const O = ([x, z]) => [x - CORNER[0], z - CORNER[1]];
const OUTLINE = [[-859.8, 890.6], ...BAYS, [-813.2, 891.1], [-824.3, 888.1], [-820.3, 870], [-829.8, 866.8], [-840.6, 869.4], [-847.2, 894.8]].map(O);
const BASE = 4.45, FLOOR = 3.4, FIRST = 5.5, EAVE = 18.2, TOP = 21.4, YARD = 6.3;
const along = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];

export function buildBrickHouse(THREE, p, fine) {
  const f = facade(p, 41), yard = p.grow(OUTLINE, 0.06), sides = edges(yard);
  const win = { frame: DARK, fw: 0.12, out: 0.05, bar: FRAME, bars: [1, 1], thick: 0.04, lit: 0.45 };
  const flat = { depth: 0.03 }; // the first floor: right behind it stands the wall of the ground floor's own house
  const y = (k) => FIRST + k * FLOOR;
  /** Flat strip `d` metres in front of a wall point, with an underside if it stands out enough to show one. No ends, no top. */
  const strip = ([x, z], [nx, nz], w, y0, y1, d, hex) => {
    const h = w / 2, P = (u, v, q) => [x + nz * u + nx * q, v, z - nx * u + nz * q];
    f.quad(hex, P(-h, y0, d), P(h, y0, d), P(h, y1, d), P(-h, y1, d), [nx, 0, nz]);
    if (d > 0.03) f.quad(hex, P(-h, y0, 0), P(h, y0, 0), P(h, y0, d), P(-h, y0, d), [0, -1, 0]);
  };
  const stripe = (e, y0, y1, d, hex) => (d > 0.1 ? f.block(...along(e, e.len / 2), ...e.n, e.len, y0, y1, d, hex) : strip(along(e, e.len / 2), e.n, e.len, y0, y1, d, hex));
  for (const e of sides.slice(4)) wall(f, e, YARD, EAVE, BRICK);
  f.band(yard, EAVE - 1.0, EAVE - 0.86, 0.1, MOULD); f.band(yard, EAVE - 0.42, EAVE - 0.2, 0.34, MOULD); f.band(yard, EAVE - 0.2, EAVE, 0.55, MOULD);

  // Streets: 0 = Linnégatan side, 1 and 2 = the square, 3 = Landsvägsgatan side.
  const STREET = [{ from: 1.2, to: 2.4, cols: [4, 9] }, { from: 2.4, to: 2.6, cols: [3] }, { from: 2.6, to: 2.4, cols: [5] }, { from: 2.4, to: 1.2, cols: [4, 9] }];
  STREET.forEach(({ from, to, cols }, s) => {
    const e = sides[s], n = Math.round((e.len - from - to) / 2.45), step = (e.len - from - to) / n, X = (i) => along(e, from + step * (i + 0.5));
    // The side streets climb: there the brick starts higher up, in steps of two windows, over the shops of the ground floor.
    const foot = (i) => { const [x, z] = X(Math.min(n - 1, i - (i % 2) + (s ? 1 : 0))); return Math.max(BASE, BASE + 0.6 * Math.ceil((p.ground(x + e.n[0] * 1.5, z + e.n[1] * 1.5) + 3.65 - BASE) / 0.6)); };
    for (let i = 0; i < n; i++) {
      const t0 = i ? from + step * i : 0, t1 = i < n - 1 ? from + step * (i + 1) : e.len, b = foot(i), part = { ...e, a: along(e, t0), b: along(e, t1), len: t1 - t0 };
      wall(f, part, b, EAVE, BRICK); stripe(part, b, b + 0.45, 0.2, STONE);
      const line = (y0, y1, d, hex) => { if (y0 > b + 0.45) stripe(part, y0, y1, d, hex); };
      for (let k = 0; k < 4; k++) { // stripes of dark brick: under the windows, half way up and where their arches start
        line(y(k) - 0.24, y(k) - 0.1, 0.05, MOULD);
        if (k < 3) for (const [v, h, d] of [[0.62, 0.12, 0.012], [1.5, 0.12, 0.012], [2.5, 0.1, 0.05]]) line(y(k) + v, y(k) + v + h, d, DARK);
      }
    }
    for (let i = 0; i < n; i++) {
      const [x, z] = X(i), pair = cols.some((c) => i === c || i === c + 1);
      for (let k = 0; k < 4; k++) {
        if (y(k) - 0.45 < foot(i) + 0.45 && !(k === 0 && foot(i) === BASE)) continue;
        if (k === 3) f.window(x, z, ...e.n, y(3), 1.15, 1.95, { ...win, sill: 0.14 });
        else if (pair) f.window(x, z, ...e.n, y(k) - 0.35, 1.15, 2.6, { ...win, ...(k ? {} : flat), arch: 0.24, bars: [1, 2] });
        else f.window(x, z, ...e.n, y(k), 1.15, 2.25, { ...win, ...(k ? {} : flat), arch: 0.24, sill: 0.14 });
      }
      if (i) { // sunk panels between the top windows
        const [a, b] = along(e, from + step * i);
        strip([a, b], e.n, 0.62, y(3) + 0.1, y(3) + 1.85, 0.015, PANEL); strip([a, b], e.n, 0.34, y(3) + 0.35, y(3) + 1.6, 0.03, BRICK);
      }
    }
    for (let t = 0.3; t < e.len; t += 0.45) f.block(...along(e, t), ...e.n, 0.2, EAVE - 0.72, EAVE - 0.42, 0.26, MOULD); // brackets of the cornice
    if (fine) for (let k = 2; k < 4; k++) for (let t = 0.2; t < e.len; t += 0.3) strip(along(e, t), e.n, 0.13, y(k) - 0.42, y(k) - 0.24, 0.03, DARK); // a row of teeth under each floor
    for (const c of cols) for (let k = 0; k < 3; k++) if (y(k) - 1.2 > Math.max(foot(c), foot(c + 1)) || foot(c) + foot(c + 1) === 2 * BASE) balcony(f, p, along(e, from + step * (c + 1)), e.n, step * 2 + 0.2, y(k) - 0.42);
    for (let i = 1; i < n; i += 3) gable(f, along(e, from + step * (i + 0.5)), e.n);
    f.drain(e, s < 2 ? e.len - 2.15 : 2.15, BASE + 0.5, EAVE - 0.4, { out: 0.12 });
  });
  // The yard: plain rows of windows.
  for (const s of [5, 6, 7, 8]) for (let k = 1; k < 4; k++) f.row(sides[s], Math.max(1, Math.round(sides[s].len / 3.4)), y(k), 1.15, 2, { ...win, margin: 0.6 });

  // Roof: steep blue-grey sheet, then flatter and red behind.
  const rings = [[p.grow(yard, 0.45), EAVE], [p.grow(yard, -1.35), TOP], [p.grow(yard, -5.4), TOP + 1.7]];
  for (let i = 0; i < 2; i++) edges(rings[i][0]).forEach((e, j) => {
    const [r0, y0] = rings[i], [r1, y1] = rings[i + 1], q = (j + 1) % r0.length;
    f.quad(i ? RED : SHEET, [r0[j][0], y0, r0[j][1]], [r0[q][0], y0, r0[q][1]], [r1[q][0], y1, r1[q][1]], [r1[j][0], y1, r1[j][1]], [e.n[0], 1, e.n[1]]);
  });
  p.prism(rings[2][0], TOP + 1.5, TOP + 1.71, RED, RED);
  f.band(rings[1][0], TOP - 0.06, TOP + 0.08, 0.1, CAP);
  for (const [s, t, d] of [[0, 9, 4], [0, 22, 4], [1, 11, 5], [2, 9, 5], [2, 18, 5], [3, 12, 4], [3, 25, 4]]) { const e = sides[s], [x, z] = along(e, t); f.chimney(x - e.n[0] * d, z - e.n[1] * d, TOP + 0.5, TOP + 3.2, 1.5, 0.8, BRICK); }

  for (const i of [1, 2, 3]) bay(THREE, f, p, OUTLINE[i], sides[i - 1].n, sides[i].n, win, y);
  f.done();
}

/** Slab on corbels with a railing of upright bars. */
function balcony(f, p, [x, z], [nx, nz], w, y) {
  const D = 1.05, h = w / 2, P = (u, v, d) => [x + nz * u + nx * d, y + v, z - nx * u + nz * d];
  f.block(x, z, nx, nz, w, y - 0.16, y, D, STONE); f.block(x, z, nx, nz, w - 0.2, y - 0.28, y - 0.16, D - 0.12, MOULD);
  for (const u of [-h + 0.45, 0, h - 0.45]) { f.block(...[0, 2].map((i) => P(u, 0, 0)[i]), nx, nz, 0.26, y - 0.75, y - 0.28, 0.34, MOULD); f.block(...[0, 2].map((i) => P(u, 0, 0)[i]), nx, nz, 0.26, y - 0.5, y - 0.28, 0.72, MOULD); }
  const corners = [[-h + 0.06, 0], [-h + 0.06, D - 0.06], [h - 0.06, D - 0.06], [h - 0.06, 0]];
  for (let i = 0; i < 3; i++) {
    const [u0, d0] = corners[i], [u1, d1] = corners[i + 1], n = Math.round(Math.hypot(u1 - u0, d1 - d0) / 0.17);
    for (const v of [0.1, 0.72, 0.98]) p.limb(P(u0, v, d0), P(u1, v, d1), v > 0.9 ? 0.03 : 0.018, v > 0.9 ? 0.03 : 0.018, IRON, 4);
    for (let k = 0; k <= n; k++) {
      const u = u0 + ((u1 - u0) * k) / n, d = d0 + ((d1 - d0) * k) / n, a = u1 === u0 ? 0 : 0.012, b = u1 === u0 ? 0.012 : 0, N = u1 === u0 ? [nz, 0, -nx] : [nx, 0, nz];
      for (const s of [1, -1]) f.quad(IRON, P(u - a, 0, d - b), P(u + a, 0, d + b), P(u + a, 0.98, d + b), P(u - a, 0.98, d - b), N.map((q) => q * s));
    }
  }
}

/** A pointed gable of brick in the wall's own plane, with two small arched windows. */
function gable(f, [x, z], [nx, nz]) {
  const W = 1.3, H = 1.55, PEAK = 3.35, P = (u, v, d) => [x + nz * u + nx * d, EAVE + v, z - nx * u + nz * d], N = [nx, 0, nz];
  f.quad(BRICK, P(-W, 0, 0.1), P(W, 0, 0.1), P(W, H, 0.1), P(-W, H, 0.1), N); f.tri(BRICK, P(-W, H, 0.1), P(W, H, 0.1), P(0, PEAK, 0.1), N);
  for (const s of [-1, 1]) {
    f.window(...[0, 2].map((i) => P(s * 0.52, 0, 0.1)[i]), nx, nz, EAVE + 0.35, 0.62, 1.35, { frame: DARK, fw: 0.09, out: 0.05, bar: FRAME, bars: [1, 1], arch: true, lit: 0.35 });
    f.quad(BRICK, P(s * W, 0, 0.1), P(s * W, H, 0.1), P(s * W, H, -1), P(s * W, 0, -0.4), [nz * s, 0, -nx * s]);
    const side = [nz * s, 0.7, -nx * s], out = [s * (W + 0.18), H - 0.28];
    f.quad(SHEET, P(...out, 0.3), P(0, PEAK + 0.1, 0.3), P(0, PEAK + 0.1, -2.6), P(...out, -2), side);
    f.quad(MOULD, P(...out, 0.3), P(0, PEAK + 0.1, 0.3), P(0, PEAK - 0.2, 0.3), P(out[0], out[1] - 0.28, 0.3), N);
    f.quad(MOULD, P(out[0], out[1] - 0.28, 0.3), P(0, PEAK - 0.2, 0.3), P(0, PEAK - 0.2, 0.05), P(out[0], out[1] - 0.28, 0.05), [0, -1, 0]);
  }
}

/** Round bay on a column, from the second floor up past the cornice, with a lantern and an onion dome. */
function bay(THREE, f, p, [cx, cz], n0, n1, win, y) {
  const m = [n0[0] + n1[0], n0[1] + n1[1]], l = Math.hypot(...m), n = [m[0] / l, m[1] / l], R = 1.9, x = cx - n[0] * 0.75, z = cz - n[1] * 0.75, turn = Math.atan2(n[0], n[1]);
  const S = 24, ring = (r) => Array.from({ length: S }, (_, i) => { const a = turn + ((i + 0.5) / S) * Math.PI * 2; return [x + Math.sin(a) * r, z + Math.cos(a) * r]; });
  const LOW_ = y(1) - 0.35, HEAD = EAVE + 0.35, LAMP = HEAD + 2.75;
  p.lathe([[0.44, -0.6], [0.44, 0.8], [0.34, 0.9], [0.31, 4.5], [0.44, 4.6], [0.44, 4.95], [0.32, 5.05], [0.3, LOW_ - 1.5], [0.42, LOW_ - 1.4], [0.42, LOW_ - 1.1]], 16, STONE, cx + n[0] * 0.1, 0, cz + n[1] * 0.1);
  p.lathe([[0.6, LOW_ - 1.15], [1.35, LOW_ - 0.6], [R + 0.12, LOW_ - 0.25], [R + 0.16, LOW_]], 20, MOULD, x, 0, z);
  f.walls(ring(R), LOW_, HEAD, BRICK);
  for (let k = 1; k < 4; k++) { f.band(ring(R), y(k) - 0.35, y(k) - 0.12, 0.12, MOULD); f.band(ring(R), y(k) + 2.2, y(k) + 2.4, 0.07, DARK); }
  f.band(ring(R), HEAD - 0.5, HEAD - 0.25, 0.18, MOULD); f.band(ring(R), HEAD - 0.25, HEAD, 0.36, MOULD);
  p.cyl(R + 0.36, R + 0.36, 0.04, S, MOULD, x, HEAD, z);
  f.walls(ring(1.62), HEAD, LAMP, BRICK); f.band(ring(1.62), HEAD, HEAD + 0.3, 0.1, MOULD); f.band(ring(1.62), LAMP - 0.5, LAMP - 0.2, 0.14, MOULD); f.band(ring(1.62), LAMP - 0.2, LAMP, 0.34, MOULD);
  const spread = n0[0] * n1[0] + n0[1] * n1[1] < 0.7 ? 5 : 4; // how many windows look out over the street
  for (let i = 0; i < spread; i++) {
    const a = turn + (i - (spread - 1) / 2) * 0.785, d = [Math.sin(a), Math.cos(a)];
    for (let k = 1; k < 4; k++) f.window(x + d[0] * (R + 0.03), z + d[1] * (R + 0.03), ...d, y(k), 0.95, 2.05, { ...win, depth: 0.02 });
  }
  for (let i = 0; i < 8; i++) { const a = turn + (i / 8) * Math.PI * 2, d = [Math.sin(a), Math.cos(a)]; f.window(x + d[0] * 1.65, z + d[1] * 1.65, ...d, HEAD + 0.45, 0.78, 1.65, { ...win, arch: true, depth: 0.02, lit: 0.2 }); }
  const Y = LAMP;
  p.lathe([[1.9, Y], [1.62, Y + 0.18], [1.5, Y + 0.3], [1.66, Y + 0.62], [1.78, Y + 1.02], [1.76, Y + 1.42], [1.58, Y + 1.85], [1.22, Y + 2.25], [0.72, Y + 2.58], [0.34, Y + 2.8], [0.16, Y + 3.05], [0.1, Y + 3.5]], 28, DOME, x, 0, z);
  p.lathe([[0.1, Y + 3.1], [0.26, Y + 3.2], [0.1, Y + 3.3], [0.05, Y + 4.1], [0.15, Y + 4.18], [0.19, Y + 4.3], [0.15, Y + 4.42], [0, Y + 4.48]], 10, CAP, x, 0, z);
}
