// The swimming pools of private gardens. The map has their outlines and nothing else. A round one of 3 to 6 m across is a steel pool that
// stands on the lawn, 1.2 m high, with a ladder over its side; the others are let into the ground, with a rim of pale stone and a deck
// of planks or paving round them. What stands beside them is made up. Where: garden-pools.js.
import { model, box, cyl } from '../features/street-models.js';
import { grain, BARE, SLAB } from '../core/board-look.js';
import { flatToXZArray } from '../core/geo.js';
import { poolWater } from '../bridges/harbour-pool.js';

const LARGEST = 60;               // m2; larger ones are public baths,
const HOTEL = '39770,20045';       // but for this one in Torpa, by its first corner: pipeline/bjorkekarr_yards.py
const RIM = 0.32, RAISED = 0.24, LOW = 0.15; // m, the stone round the water: how wide, how high above the lawn with a deck and with paving
const WALL = 1.2, FULL = 1.06;    // m, a pool of steel: its wall, the water in it
const PLANK = 0.145, PAVE = 0.5;  // m
const BLOCK = [0.5, 0.25], STEEP = 0.6; // m, the stones of a wall under the paving, long and tall; how high such a wall has to be to show them, with the 0.4 m of it or so that are in the ground on a level lawn
const GREYS = ['#8f8b82', '#97938a', '#86827a', '#9c978c', '#8a877f'];
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

const area = (p) => { let s = 0; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) s += p[j] * p[i + 1] - p[i] * p[j + 1]; return s / 2; };

/** Is this water of the map a pool in somebody's garden, or the hotel's? Those are drawn here, not by water.js and pond-shores.js. */
export const gardenPool = (w) => w.c === 'swimming_pool' && !!w.r && !w.n && !poolWater(w) && (Math.abs(area(w.r[0])) / 100 < LARGEST || String(w.r[0].slice(0, 2)) === HOTEL);

/**
 * What it looks like: { x, z, cos, sin, half: [u, v], round, ring, luck }. u runs along its longer side: x + u cos - v sin, z + u sin + v cos.
 * ring: its corners in u, v, for a pool that is neither round nor square.
 */
export function shapeOf(w) {
  const xz = flatToXZArray(w.r[0]), p = [], size = Math.abs(area(xz));
  for (let i = 0; i < xz.length; i += 2) if (!i || Math.hypot(xz[i] - xz[0], xz[i + 1] - xz[1]) > 0.05) p.push([xz[i], xz[i + 1]]);
  let long = 0, cos = 1, sin = 0, round = 0;
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); round += l; if (l > long) { long = l; cos = (b[0] - a[0]) / l; sin = (b[1] - a[1]) / l; } });
  const u = p.map(([x, z]) => x * cos + z * sin), v = p.map(([x, z]) => z * cos - x * sin), mid = (l) => (Math.min(...l) + Math.max(...l)) / 2, wide = (l) => (Math.max(...l) - Math.min(...l)) / 2;
  const mu = mid(u), mv = mid(v), s = { x: mu * cos - mv * sin, z: mu * sin + mv * cos, cos, sin, half: [wide(u), wide(v)], round: false, ring: null, luck: hash(p[0][0], p[0][1], 1) };
  if (s.half[1] > s.half[0]) Object.assign(s, { cos: -sin, sin: cos, half: [s.half[1], s.half[0]] });
  if ((4 * Math.PI * size) / round ** 2 > 0.9 && s.half[0] / s.half[1] < 1.2) { s.round = true; s.half = [0, 0].fill(Math.sqrt(size / Math.PI)); } else if (size / (4 * s.half[0] * s.half[1]) < 0.86) {
    s.ring = p.map(([x, z]) => [(x - s.x) * s.cos + (z - s.z) * s.sin, (z - s.z) * s.cos - (x - s.x) * s.sin]);
    if (s.ring.reduce((t, a, i) => { const b = s.ring[(i + 1) % s.ring.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0) < 0) s.ring.reverse();
  }
  return s;
}

/** The corners moved outwards by d metres. */
export function wider(ring, d) {
  const n = ring.length, side = ring.map((a, i) => { const b = ring[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; });
  return ring.map(([u, v], i) => { const s = side[i], t = side[(i + n - 1) % n], a = s[0] + t[0], b = s[1] + t[1], k = (2 * d) / Math.max(a * a + b * b, 1.2); return [u + a * k, v + b * k]; });
}

/** Four corners, uv 0 to 1 from the first; the side that is seen is the one towards `face`. */
function quad(T, a, b, c, d, face) {
  const g = new T.BufferGeometry(), A = new T.Vector3(...a), n = new T.Vector3(...b).sub(A).cross(new T.Vector3(...c).sub(A)).normalize(), turned = n.dot(new T.Vector3(...face)) < 0;
  if (turned) n.negate();
  const order = turned ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3], P = [a, b, c, d], UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
  g.setAttribute('position', new T.Float32BufferAttribute(order.flatMap((i) => P[i]), 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(order.flatMap(() => n.toArray()), 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(order.flatMap((i) => UV[i]), 2));
  return g;
}
const TOP = [0, 1, 0];

/** A wall from a to b, [u, v], up to `top`, where the lawn falls away under the paving: hewn blocks in courses, each half a block on from the one below, before dark joints. */
function stones(T, put, a, b, top, foot, out, tone) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), many = Math.max(1, Math.round(long / BLOCK[0])), rows = Math.ceil((top - foot) / BLOCK[1]), JOINT = 0.006;
  const at = (t, y, d = 0) => [a[0] + ((b[0] - a[0]) * t) / many + out[0] * d, y, a[1] + ((b[1] - a[1]) * t) / many + out[2] * d];
  put(quad(T, at(0, foot), at(many, foot), at(many, top), at(0, top), out), '#55524c');
  const gap = (JOINT * many) / long;
  for (let r = 0; r < rows; r++) {
    const y1 = top - r * BLOCK[1] - (r ? JOINT : 0), y0 = Math.max(foot, top - (r + 1) * BLOCK[1] + JOINT);
    for (let k = r % 2 ? -0.5 : 0; k < many; k++) {
      const [t0, t1] = [Math.max(0, k) + gap, Math.min(many, k + 1) - gap];
      put(quad(T, at(t0, y0, 0.015), at(t1, y0, 0.015), at(t1, y1, 0.015), at(t0, y1, 0.015), out), tone(k * 2 + 40, r + 20), SLAB);
    }
  }
}

const isWood = (s) => s.luck < 0.55;

/** Everything but the water, in u, height, v round the middle of the pool. deck: m of it on the sides +u, -u, +v, -v. */
export function poolModel(T, s) {
  const parts = [], kinds = [], put = (g, colour, kind = 0) => { parts.push([g, colour]); kinds.push(kind); };
  if (s.round) steel(T, s, put); else sunk(T, s, put);
  return { geometry: grain(T, model(T, parts), parts, (_, n) => kinds[n]), water: s.round ? FULL : isWood(s) ? RAISED - 0.13 : LOW - 0.08 };
}

function sunk(T, s, put) {
  const [hu, hv] = s.half, foot = s.foot, wood = isWood(s), UP = wood ? RAISED : LOW, floor = wood ? UP - 0.025 : UP - 0.05, built = !wood && floor - foot > STEEP, tone = (i, j, list) => list[Math.floor(hash(i + s.x, j + s.z, 2) * 0.999 * list.length)];
  const PLANKS = s.luck < 0.3 ? ['#8d8577', '#989082', '#857d70', '#928a7d'] : ['#9a7550', '#a37e57', '#8f6c4a', '#a07a55'], SLABS = s.luck < 0.78 ? ['#a8a49b', '#9f9b92', '#b0aca2', '#a49f95'] : ['#a99a86', '#b3a48f', '#a0917d', '#ae9d88'], STONE = ['#c4bfb3', '#bcb7ab', '#cac6bb'];
  const flat = (u0, u1, v0, v1, y, colour, kind, along = true) => put(along ? quad(T, [u0, y, v0], [u0, y, v1], [u1, y, v1], [u1, y, v0], TOP) : quad(T, [u0, y, v0], [u1, y, v0], [u1, y, v1], [u0, y, v1], TOP), colour, kind);
  if (s.ring) {
    // Round a bend the planks and slabs follow the edge.
    const at = (r, i) => r[i % r.length], band = (from, to, y, i, row, tones, kind, piece) => {
      const [a, b, c, d] = [at(from, i), at(from, i + 1), at(to, i + 1), at(to, i)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), many = piece ? Math.max(1, Math.round(l / piece)) : 1, gap = 0.003 / Math.max(l, 0.1), mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, y, p[1] + (q[1] - p[1]) * t];
      for (let k = 0; k < many; k++) { const t0 = k / many + gap, t1 = (k + 1) / many - gap; put(quad(T, mix(a, b, t0), mix(d, c, t0), mix(d, c, t1), mix(a, b, t1), TOP), tone(i * 9 + k, row, tones), kind); }
    };
    const drop = (ring, y0, y1, out, colour, kind) => ring.forEach((a, i) => { const b = at(ring, i + 1); put(quad(T, [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y0, b[1]], [(b[1] - a[1]) * out, 0, (a[0] - b[0]) * out]), colour, kind); });
    const rim = wider(s.ring, RIM), wide = Math.max(s.deck[0], RIM + 0.02), rows = Math.max(1, Math.round((wide - RIM) / (wood ? PLANK : PAVE)));
    s.ring.forEach((_, i) => band(s.ring, rim, UP, i, 0, STONE, SLAB, 0.5));
    drop(s.ring, 0, UP, -1, '#cfe0e0', 0); drop(rim, floor - 0.02, UP, 1, '#c9c4b8', 0);
    for (let k = 0; k < rows; k++) { const a = RIM + ((wide - RIM) * k) / rows, b = RIM + ((wide - RIM) * (k + 1)) / rows - 0.006, from = wider(s.ring, a), to = wider(s.ring, b); s.ring.forEach((_, i) => band(from, to, floor, i, k + 1, wood ? PLANKS : SLABS, wood ? BARE : SLAB, wood ? 0 : PAVE)); }
    s.ring.forEach((_, i) => band(rim, wider(s.ring, wide), floor - 0.012, i, 0, ['#3a3732'], 0, 0));
    if (built) wider(s.ring, wide).forEach((a, i, all) => { const b = at(all, i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; stones(T, put, a, b, floor, foot, [(b[1] - a[1]) / l, 0, (a[0] - b[0]) / l], (i, j) => tone(i, j, GREYS)); });
    else drop(wider(s.ring, wide), foot, floor, 1, wood ? PLANKS[0] : '#8f8b82', wood ? BARE : 0);
  } else {
    const [e, w, n, m] = s.deck, U0 = -hu - w, U1 = hu + e, V0 = -hv - m, V1 = hv + n, ru = hu + RIM, rv = hv + RIM;
    /** Cuts a strip or a slab along what the pool and its rim take of it. */
    const round = (u0, u1, v0, v1, draw) => {
      if (u0 >= ru || u1 <= -ru || v0 >= rv || v1 <= -rv) return draw(u0, u1, v0, v1);
      if (u0 < -ru) draw(u0, -ru, v0, v1);
      if (u1 > ru) draw(ru, u1, v0, v1);
      const a = Math.max(u0, -ru), b = Math.min(u1, ru);
      if (v0 < -rv) draw(a, b, v0, -rv);
      if (v1 > rv) draw(a, b, rv, v1);
    };
    if (wood) {
      const many = Math.max(1, Math.round((V1 - V0) / PLANK)), one = (V1 - V0) / many;
      for (let k = 0; k < many; k++) {
        const v0 = V0 + k * one, cut = U0 + (U1 - U0) * (0.3 + 0.4 * hash(k, s.x, 3)); // no plank is as long as the deck
        for (const [j, a, b] of [[0, U0, cut - 0.002], [1, cut + 0.002, U1]]) round(a, b, v0 + 0.003, v0 + one - 0.003, (...r) => flat(...r, floor, tone(k, j, PLANKS), BARE));
      }
      round(U0, U1, V0, V1, (...r) => flat(...r, floor - 0.02, '#2b2722', 0));
    } else {
      const a = Math.max(1, Math.round((U1 - U0) / PAVE)), b = Math.max(1, Math.round((V1 - V0) / PAVE)), du = (U1 - U0) / a, dv = (V1 - V0) / b;
      for (let i = 0; i < a; i++) for (let k = 0; k < b; k++) round(U0 + i * du, U0 + (i + 1) * du, V0 + k * dv, V0 + (k + 1) * dv, (...r) => flat(...r, floor, tone(i, k, SLABS), SLAB));
    }
    const edge = wood ? [PLANKS[0], BARE] : ['#8f8b82', 0];
    for (const [a, b, out] of [[[U0, V0], [U1, V0], [0, 0, -1]], [[U0, V1], [U1, V1], [0, 0, 1]], [[U0, V0], [U0, V1], [-1, 0, 0]], [[U1, V0], [U1, V1], [1, 0, 0]]]) {
      if (built) stones(T, put, a, b, floor, foot, out, (i, j) => tone(i, j, GREYS));
      else put(quad(T, [a[0], floor, a[1]], [a[0], foot, a[1]], [b[0], foot, b[1]], [b[0], floor, b[1]], out), ...edge);
    }
    // The rim in stones of about half a metre, and the wall of the pool down to the water.
    for (const [side, len] of [[0, 2 * ru], [1, 2 * hv]]) for (const o of [-1, 1]) {
      const many = Math.round(len / 0.5), l = len / many, near = side ? hu : hv, far = near + RIM;
      for (let k = 0; k < many; k++) {
        const a = -len / 2 + k * l + 0.003, b = a + l - 0.006, lo = Math.min(o * near, o * far), hi = Math.max(o * near, o * far);
        if (side) flat(lo, hi, a, b, UP, tone(k, o + 5, STONE), SLAB); else flat(a, b, lo, hi, UP, tone(k, o, STONE), SLAB);
      }
      const p = (t, d, y) => (side ? [o * d, y, t] : [t, y, o * d]), face = side ? [o, 0, 0] : [0, 0, o], h = side ? hv : hu, r = side ? rv : ru;
      put(quad(T, p(-h, near, 0), p(h, near, 0), p(h, near, UP), p(-h, near, UP), face.map((c) => -c)), '#cfe0e0');
      put(quad(T, p(-r, far, 0), p(r, far, 0), p(r, far, UP - 0.001), p(-r, far, UP - 0.001), face), '#c4bfb3');
    }
    beside(T, s, put, floor, UP);
  }
}

/** Steps of steel tube at one end, a cover on a roller at the other, and two sun loungers where there is room. */
function beside(T, s, put, floor, UP) {
  const [hu, hv] = s.half, [e, w, n, m] = s.deck, STEEL = '#c3c8cb', rod = (points, r, colour) => { for (let i = 0; i + 1 < points.length; i++) put(bar(T, points[i], points[i + 1], r), colour); };
  const end = s.luck * 7 % 1 < 0.5 ? 1 : -1;
  for (const v of [-0.25, 0.25]) rod([[end * (hu + 0.55), floor - 0.02, v], [end * (hu + 0.55), UP + 0.62, v], [end * (hu + 0.42), UP + 0.76, v], [end * (hu + 0.12), UP + 0.78, v], [end * (hu - 0.06), UP + 0.6, v], [end * (hu - 0.1), -0.05, v]], 0.021, STEEL);
  if ((end > 0 ? w : e) > 0.75 && s.luck * 13 % 1 < 0.6) {
    const u = -end * (hu + 0.55), y = floor + 0.42, l = 2 * hv + 0.1;
    put(new T.CylinderGeometry(0.15, 0.15, l - 0.3, 14).rotateX(Math.PI / 2).translate(u, y, 0), '#4f86ad');
    rod([[u, y, -l / 2 - 0.05], [u, y, l / 2 + 0.05]], 0.035, STEEL);
    for (const o of [-1, 1]) for (const f of [-0.2, 0.2]) rod([[u, y, (o * l) / 2], [u + f, floor, (o * l) / 2]], 0.02, STEEL);
  }
  const side = n >= m ? 1 : -1;
  if (Math.max(n, m) > 2.3 && hu > 1.6) for (const u of [-0.55, 0.62]) {
    const a = side * (hv + 0.45), z = (d) => a + side * d, at = u * (hu > 3 ? 1.1 : 1) - end * hu * 0.3, CLOTH = s.luck < 0.5 ? '#e9e6dd' : '#5f7d8c';
    for (let k = 0; k < 9; k++) put(box(T, 0.6, 0.025, 0.11, at, floor + 0.32, z(0.1 + k * 0.135)), '#a98a63', BARE);
    put(box(T, 0.56, 0.05, 1.2, at, floor + 0.36, z(0.66)), CLOTH);
    put(new T.BoxGeometry(0.56, 0.05, 0.72).rotateX(-side * 0.75).translate(at, floor + 0.6, z(1.5)), CLOTH);
    put(new T.BoxGeometry(0.6, 0.025, 0.74).rotateX(-side * 0.75).translate(at, floor + 0.565, z(1.53)), '#a98a63', BARE);
    for (const x of [-0.27, 0.27]) for (const d of [0.12, 1.2]) put(box(T, 0.05, 0.32, 0.05, at + x, floor + 0.16, z(d)), '#977a56', BARE);
  }
}

const bar = (T, a, b, r) => {
  const p = new T.Vector3(...a), way = new T.Vector3(...b).sub(p), g = new T.CylinderGeometry(r, r, way.length() + r, 8, 1);
  return g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), way.clone().normalize())).translate(...p.addScaledVector(way, 0.5).toArray());
};

/** A wall of steel sheet between posts, a rail to hold on to, a ladder over it, the filter with its hoses. */
function steel(T, s, put) {
  const r = s.half[0], [SHEET, POST] = [['#dfe3e4', '#f3f4f3'], ['#7f97a6', '#e8ebec'], ['#8b7a66', '#6b5d4e'], ['#5f6a70', '#aeb6ba']][Math.floor(s.luck * 3.999)], RIB = '#' + new T.Color(SHEET).multiplyScalar(0.8).getHexString(), around = Math.max(28, Math.round(r * 14)), posts = Math.round((2 * Math.PI * r) / 1.15);
  put(new T.CylinderGeometry(r + 0.03, r + 0.03, WALL + 0.3, around, 1, true).translate(0, WALL / 2 - 0.15, 0), SHEET);
  for (const y of [0.3, 0.6, 0.9]) put(new T.CylinderGeometry(r + 0.036, r + 0.036, 0.05, around, 1, true).translate(0, y, 0), RIB); // pressed ribs
  const inside = new T.CylinderGeometry(r, r, 0.35, around, 1, true).translate(0, WALL - 0.17, 0), i = inside.index.array;
  for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]];
  for (let k = 0, a = inside.attributes.normal.array; k < a.length; k++) a[k] = -a[k];
  put(inside, '#9fd0dc');
  put(new T.RingGeometry(r - 0.02, r + 0.13, around, 1).rotateX(-Math.PI / 2).translate(0, WALL + 0.02, 0), POST);
  put(new T.CylinderGeometry(r + 0.13, r + 0.13, 0.06, around, 1, true).translate(0, WALL - 0.01, 0), POST);
  put(new T.RingGeometry(r, r + 0.4, around, 1).rotateX(-Math.PI / 2).translate(0, 0.035, 0), '#a7a196'); // gravel
  if (s.foot < -0.4) put(new T.CylinderGeometry(r + 0.4, r + 0.4, 0.035 - s.foot, around, 1, true).translate(0, (0.035 + s.foot) / 2, 0), '#a7a196'); // built up where the lawn falls away
  for (let k = 0; k < posts; k++) { const a = (k / posts) * 2 * Math.PI; put(new T.BoxGeometry(0.06, WALL + 0.2, 0.12).translate(r + 0.06, WALL / 2 - 0.1, 0).rotateY(a), POST); }
  const turn = s.luck * 37 % 6.283, add = (g, colour) => put(g.rotateY(turn), colour);
  for (const v of [-0.24, 0.24]) add(bar(T, [r + 0.75, -0.05, v * 1.3], [r + 0.12, WALL + 0.55, v], 0.022), '#e4e7e8'), add(bar(T, [r - 0.55, 0.9, v * 1.2], [r + 0.02, WALL + 0.55, v], 0.022), '#e4e7e8'), add(bar(T, [r + 0.13, WALL + 0.55, v], [r + 0.01, WALL + 0.55, v], 0.022), '#e4e7e8');
  for (let k = 1; k < 5; k++) { const f = (k * 0.27 + 0.05) / (WALL + 0.6); add(box(T, 0.12, 0.03, 0.56 - 0.08 * f, r + 0.75 - 0.63 * f, k * 0.27, 0), '#c9cdcf'); }
  const side = turn + 1.1, pump = (g, colour) => put(g.rotateY(side), colour);
  pump(cyl(T, 0.22, 0.22, 0.62, 14, r + 0.75, 0.34, 0), '#3c4347'); pump(cyl(T, 0.1, 0.16, 0.16, 12, r + 0.75, 0.72, 0), '#22272a'); pump(box(T, 0.5, 0.1, 0.75, r + 0.75, 0.04, 0.1), '#8f8d88'); pump(box(T, 0.2, 0.22, 0.26, r + 0.75, 0.2, 0.36), '#2d5570');
  for (const [v, y] of [[-0.12, 0.8], [0.2, 0.3]]) { pump(bar(T, [r + 0.02, y, v], [r + 0.4, y - 0.12, v], 0.02), '#30363a'); pump(bar(T, [r + 0.4, y - 0.12, v], [r + 0.72, 0.3, v], 0.02), '#30363a'); }
}

/** The surface, with what its shader needs to look into the water: place, turn and size of the pool in it. */
export function poolWaterGeometry(T, s) {
  const [hu, hv] = s.half, flat = s.round ? new T.Shape(Array.from({ length: 36 }, (_, i) => new T.Vector2(hu * Math.cos((i * Math.PI) / 18), hu * Math.sin((i * Math.PI) / 18)))) : new T.Shape((s.ring ?? [[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv]]).map((p) => new T.Vector2(...p)));
  const g = new T.ShapeGeometry(flat), p = g.attributes.position, size = new Float32Array(4 * p.count);
  for (let i = 0; i < p.count; i++) { p.setXYZ(i, p.getX(i), 0, p.getY(i)); size.set([hu, s.round ? -1 : hv, s.deep ?? (s.round ? 1 : 1.35), s.luck], 4 * i); }
  const i = [...g.index.array];
  for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; // seen from above
  g.setIndex(i); g.deleteAttribute('uv');
  g.setAttribute('normal', new T.Float32BufferAttribute(Array.from({ length: 3 * p.count }, (_, k) => (k % 3 === 1 ? 1 : 0)), 3));
  return g.setAttribute('basin', new T.BufferAttribute(size, 4));
}

/** Clear water: one looks along the bent ray to the wall or the floor of the pool. The sky in it comes from sky-env.js. `paved`: a pale floor without a liner or tiles, in clear shallow water. */
export function poolWaterMaterial(T, time, paved = false) {
  const material = new T.MeshStandardMaterial({ name: 'pool water', roughness: 0.06, metalness: 0 });
  material.onBeforeCompile = (s) => {
    s.uniforms.poolTime = time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 basin; varying vec4 vBasin; varying vec3 vIn, vRay;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBasin = basin; vIn = position; vRay = (vec4((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition, 0.0) * modelMatrix).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float poolTime; varying vec4 vBasin; varying vec3 vIn, vRay;
      vec2 poolSlope(vec2 p) { // of the ripples that the filter keeps going
        vec2 g = vec2(0.0);
        g += vec2(0.8, 0.6) * cos(dot(p, vec2(0.8, 0.6)) * 5.1 + poolTime * 1.9);
        g += vec2(-0.5, 0.86) * cos(dot(p, vec2(-0.5, 0.86)) * 7.7 - poolTime * 2.3);
        g += vec2(0.2, -0.98) * cos(dot(p, vec2(0.2, -0.98)) * 12.3 + poolTime * 3.1) * 0.7;
        return g * 0.02;
      }
      float poolLight(vec2 p) { // the net of light on the floor
        p += 0.35 * vec2(sin(p.y * 2.1 + poolTime * 0.7), sin(p.x * 2.4 - poolTime * 0.6));
        float a = abs(sin(p.x * 3.3 + sin(p.y * 2.7 + poolTime))), b = abs(sin(p.y * 3.9 + sin(p.x * 3.1 - poolTime * 0.8)));
        return pow(1.0 - min(a, b), 3.0);
      }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {
        vec2 slope = poolSlope(vIn.xz);
        vec3 d = refract(normalize(vRay), normalize(vec3(-slope.x, 1.0, -slope.y)), 0.75);
        float down = vBasin.z / max(-d.y, 0.05), wall;
        if (vBasin.y < 0.0) { float a = dot(d.xz, d.xz), b = dot(d.xz, vIn.xz), c = dot(vIn.xz, vIn.xz) - vBasin.x * vBasin.x; wall = (sqrt(max(b * b - a * c, 0.0)) - b) / max(a, 1e-4); }
        else { vec2 t = (sign(d.xz) * vBasin.xy - vIn.xz) / (abs(d.xz) + 1e-4) * sign(d.xz); wall = max(min(t.x, t.y), 0.0); }
        float far = min(down, wall), onWall = step(wall, down);
        vec3 hit = vIn + d * far;
        vec3 liner = ${paved ? 'vec3(0.44, 0.375, 0.26)' : 'mix(vec3(0.2, 0.54, 0.68), vec3(0.32, 0.6, 0.63), step(0.6, fract(vBasin.w * 5.0)))'};
        liner *= mix(0.92 + 0.3 * poolLight(hit.xz * 1.7), 0.72, onWall);
        // Under the rim a band of small tiles.
        vec2 tile = vec2(hit.x + hit.z, hit.y) / 0.075, line = abs(fract(tile) - 0.5);
        float sharp = clamp(1.5 - 2.0 * max(fwidth(tile.x), fwidth(tile.y)), 0.0, 1.0), band = onWall * step(-0.2, hit.y) * step(0.0, vBasin.y);
        vec3 tiles = vec3(0.08, 0.25, 0.42) * (0.8 + 0.5 * fract(sin(dot(floor(tile), vec2(12.9, 78.2))) * 43758.5));
        tiles = mix(vec3(0.1, 0.28, 0.45), mix(tiles, vec3(0.6, 0.68, 0.7), step(0.43, max(line.x, line.y))), sharp);
        ${paved ? '' : 'liner = mix(liner, tiles, band);'}
        diffuseColor.rgb = liner * exp(-(far + ${paved ? '0.0' : '0.6'}) * vec3(0.5, 0.11, 0.06));
      }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec2 g = poolSlope(vIn.xz); normal = normalize(mat3(viewMatrix) * mat3(poolTurn) * vec3(-g.x, 1.0, -g.y)); }`)
      .replace('void main() {', 'varying vec3 vTurnX, vTurnZ;\nvoid main() {\nmat3 poolTurn = mat3(vTurnX, vec3(0.0, 1.0, 0.0), vTurnZ);');
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vTurnX, vTurnZ;\nvoid main() {\nvTurnX = modelMatrix[0].xyz; vTurnZ = modelMatrix[2].xyz;');
  };
  if (paved) material.customProgramCacheKey = () => 'pool water, paved'; // three.js tells programs apart by the source of onBeforeCompile, which is the same for both
  return material;
}

export const DECK = { RIM, WALL };
