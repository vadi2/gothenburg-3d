// The ground in front of the tram tunnel's mouths. The height grid rounds off the cutting there, so that the tracks climbed the hill they ought to
// enter. In the city's aerial photo (CC0, 2025) both pairs of tracks run up to one straight wall that has an opening for each; in its scan (2022, a value every
// half metre) they fall evenly towards it, at 3 to 4%.
// Without three.js or ctx.
import { DM, distSqToSegment, ringBounds } from './geo.js';
import { TUNNELS, outsideTunnel, tunnelIn } from './tram-tunnels.js';
import { RAIL_HALF, TUBE, split } from './trenches.js';

const [EASTWARD, WESTWARD] = TUNNELS;
/** The two mouths under each wall, [x, y, x, y] in dm. level: height of the ground at the wall. grade: how much it rises for each metre in front of it. reach: m from the wall to where it begins to follow the hill again. */
export const COURTS = [
  { name: 'Chalmers', mouths: [...EASTWARD.slice(0, 2), ...WESTWARD.slice(2)], level: 41.6, grade: 0.038, reach: 46 },
  { name: 'Korsvägen', mouths: [...EASTWARD.slice(2), ...WESTWARD.slice(0, 2)], level: 5.45, grade: 0.036, reach: 36 },
];
const THICK = 0.15;      // m from the middle of the wall to its faces, where the tracks run straight at it
const BESIDE = 2.6;      // m from the middle of a track where the bank begins, more than RAIL_HALF
const BANK = [[24, 1.6], [28, 0.3], [32, 0.06]]; // [m from the wall, rise of the bank per m there]: rock at the wall, and gentle where streets cross
const RISE = 0.15;       // rise of the ground along the track, per m, past `reach`
const LONG = 64, STEP = 0.5; // m along the track that are looked at, and how finely
const SIDE = 84;         // m to either side of the mouths
const NEARLY = 0.4;      // m: less than that above the hill, the floor may dip into it between two places that were looked at. A triangle left whole there would stand open beside its lowered neighbour
const BARE = 0.12;       // m that the bare ground is drawn below the floor, at least
const GRID = 0.8;        // m, the same for the bare ground: divides the squares it is made of, so that both sides of an edge are cut at the same places, also where small ones meet a large one
const CELL = 1.2;        // m, how finely the drawn ground is cut to follow the new one

/**
 * tracks: [x, z, ...] in m, all of the trams'. Returns the courts: { name, level, grade, reach, x, z: a mouth, ux, uz: along the wall, fx, fz: out of the tunnel,
 * width: m between the mouths along the wall, deep: half the thickness of the wall, m, box: [x0, z0, x1, z1], tracks: [[x, z, ...] from each mouth outwards], floorAt(x, z), at(x, z) }.
 * at() gives [m along the wall from the first mouth, m in front of it].
 */
export function findCourts(tracks) {
  const parts = tracks.filter((xz) => tunnelIn(xz)).flatMap((xz) => outsideTunnel(xz));
  return COURTS.map((c) => {
    const [x, z, bx, bz] = c.mouths.map((v, i) => (i % 2 ? -v : v) * DM), width = Math.hypot(bx - x, bz - z), ux = (bx - x) / width, uz = (bz - z) / width;
    const own = [[x, z], [bx, bz]].map(([mx, mz]) => {
      for (const p of parts) for (const out of [p, reversed(p)]) if (Math.hypot(out[0] - mx, out[1] - mz) < 0.2) return out;
      return null;
    });
    if (own.includes(null)) return null;
    const out = (-uz * (own[0][2] - x) + ux * (own[0][3] - z)) > 0 ? 1 : -1, fx = -uz * out, fz = ux * out;
    const at = (px, pz) => [(px - x) * ux + (pz - z) * uz, (px - x) * fx + (pz - z) * fz];
    // Tracks may run at the wall at an angle. It is so thick that the whole mouth of the tunnel lies inside it, and the hill begins at its back.
    const ways = own.map((p) => { const l = Math.hypot(p[2] - p[0], p[3] - p[1]), dx = (p[2] - p[0]) / l, dz = (p[3] - p[1]) / l; return { along: dx * ux + dz * uz, out: dx * fx + dz * fz }; });
    const deep = THICK + RAIL_HALF * Math.max(...ways.map((w) => Math.abs(w.along))), behind = 0.05 - deep, beside = BESIDE / Math.min(...ways.map((w) => w.out));
    const [first, last] = ways.map((w) => w.along / w.out); // m along the wall for every metre in front of it
    // How far the tracks reach to either side, at every distance from the wall.
    const n = LONG / STEP + 1, low = new Float64Array(n).fill(Infinity), high = new Float64Array(n).fill(-Infinity);
    for (const p of own) {
      let k = 0;
      for (let i = 0; i + 3 < p.length && k < n; i += 2) {
        const [u, t] = at(p[i], p[i + 1]), [v, s] = at(p[i + 2], p[i + 3]);
        for (; k < n && k * STEP <= s; k++) { const a = u + (v - u) * Math.max(0, (k * STEP - t) / (s - t || 1)); low[k] = Math.min(low[k], a); high[k] = Math.max(high[k], a); }
      }
    }
    const floorAt = (px, pz) => {
      const [u, t] = at(px, pz), k = Math.max(0, t) / STEP, i = Math.floor(k);
      if (t < behind - 1e-3 || i + 1 >= n || !Number.isFinite(low[i + 1])) return Infinity;
      const f = k - i, inside = Math.min(0, t), a = low[i] + (low[i + 1] - low[i]) * f + first * inside, b = high[i] + (high[i + 1] - high[i]) * f + last * inside;
      return c.level + Math.min(Math.max(0, t), c.reach) * c.grade + Math.max(0, a - beside - u, u - b - beside) * bankAt(t) + Math.max(0, t - c.reach) * RISE;
    };
    const { minx, minz, maxx, maxz } = ringBounds([[-SIDE, behind], [width + SIDE, behind], [width + SIDE, LONG], [-SIDE, LONG]].flatMap(([u, t]) => [x + ux * u + fx * t, z + uz * u + fz * t]));
    return { ...c, x, z, ux, uz, fx, fz, width, ways, deep, behind, box: [minx, minz, maxx, maxz], tracks: own, floorAt, at };
  }).filter(Boolean);
}

function bankAt(t) {
  const i = BANK.findIndex(([m]) => t < m);
  if (i < 1) return BANK[i ? BANK.length - 1 : 0][1];
  const [m, a] = BANK[i - 1], [n, b] = BANK[i];
  return a + (b - a) * (t - m) / (n - m);
}

const reversed = (p) => { const out = []; for (let i = p.length - 2; i >= 0; i -= 2) out.push(p[i], p[i + 1]); return out; };

export const nearestCourt = (courts, x, z) => courts.reduce((best, c) => (best && Math.hypot(best.x - x, best.z - z) <= Math.hypot(c.x - x, c.z - z) ? best : c), null);

/** The height of the ground with the courts dug into it: ground(x, z) is the hill. near: the height one is at, passed on to it. */
export const dug = (courts, ground) => (x, z, near) => {
  const y = ground(x, z, near);
  for (const { box, floorAt } of courts) if (x > box[0] && x < box[2] && z > box[1] && z < box[3]) return Math.min(y, floorAt(x, z));
  return y;
};

/** From where to where the wall stands, m along it from the first mouth: past the ends nothing is dug. from, to: the outer sides of the openings. */
export function wallSpan({ x, z, ux, uz, fx, fz, width, deep, behind, floorAt }, hill, from, to) {
  const cut = (u) => [deep, 0, behind].some((t) => { const px = x + ux * u + fx * t, pz = z + uz * u + fz * t; return hill(px, pz) - floorAt(px, pz) > 0.05; });
  while (from > -30 && cut(from)) from -= 0.25;
  while (to < width + 30 && cut(to)) to += 0.25;
  return [from - CELL, to + CELL]; // the ground is drawn in pieces of that size: one that is cut may reach past the place
}

/** The tunnel behind each mouth, for trenches.js: the tracks [x, z, ...] from the mouth inwards, and the height they keep. */
export const tubesOf = (courts, tracks) => tracks.flatMap((xz) => {
  const hole = tunnelIn(xz);
  if (!hole) return [];
  return [xz, reversed(xz)].map((line, back) => {
    const from = back ? length(xz) - hole[1] : hole[0], p = piece(line, from, from + TUBE);
    const court = courts.find(({ x, z, ux, uz, width }) => distSqToSegment(p[0], p[1], x, z, x + ux * width, z + uz * width) < 0.1);
    return court && { xz: p, y: court.level };
  }).filter(Boolean);
});

const length = (p) => { let l = 0; for (let i = 2; i < p.length; i += 2) l += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return l; };

/** The part of a line between two distances along it. */
function piece(p, from, to) {
  const out = [];
  let m = 0;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const l = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), put = (at) => out.push(p[i] + (p[i + 2] - p[i]) * (at - m) / l, p[i + 1] + (p[i + 3] - p[i + 1]) * (at - m) / l);
    if (l && m + l > from && m < to) { if (!out.length) put(Math.max(from, m)); put(Math.min(to, m + l)); }
    m += l;
  }
  return out;
}

/** Tells whether anything is dug, or NEARLY, within a box of the court, [m along the wall, m in front of it] twice: looked up in squares of a metre. */
function digging(court, ground) {
  const wide = Math.ceil(court.width) + 2 * SIDE + 1, dig = new Uint8Array(wide * (LONG + 1));
  for (let t = 0; t <= LONG; t++) for (let i = 0; i < wide; i++) {
    const u = i - SIDE, f = Math.max(t, court.behind), x = court.x + court.ux * u + court.fx * f, z = court.z + court.uz * u + court.fz * f;
    if (ground(x, z) - court.floorAt(x, z) > -NEARLY) dig[t * wide + i] = 1;
  }
  return (u0, t0, u1, t1) => {
    const a = Math.max(0, Math.floor(u0) + SIDE - 1), b = Math.min(wide - 1, Math.ceil(u1) + SIDE + 1);
    for (let t = Math.max(0, Math.floor(t0) - 1); t <= Math.min(LONG, Math.ceil(t1) + 1); t++) for (let i = a; i <= b; i++) if (dig[t * wide + i]) return true;
    return false;
  };
}

/**
 * Lowers what lies on the ground in front of the wall: cuts the triangles there finely enough and moves them down. attrs: { name: { array, size, full } } with
 * position; full: what stands for 1 in its numbers; lists: index lists; bounds: the box of each as { lo, hi }, which is kept right. bare: it is the bare ground, which lies BARE below the floor
 * wherever it was. Returns { attrs: { name: array }, lists } or null if nothing lies there.
 */
export function sink(court, ground, attrs, lists, bounds = null, bare = false) {
  const names = Object.keys(attrs).sort((a, b) => (b === 'position') - (a === 'position')), pos = attrs.position.array, { box, ux, uz, fx, fz } = court;
  const depth = (x, z) => { const [, t] = court.at(x, z), back = Math.max(0, court.behind - t); return Math.max(0, ground(x, z) - court.floorAt(x + fx * back, z + fz * back)); };
  const floor = (x, z) => ground(x, z) - depth(x, z);
  const wx = court.x + fx * court.behind, wz = court.z + fz * court.behind, start = {}, s = fx * uz - fz * ux > 0 ? 1 : -1; // s = 1: the front lies to the right of the wall's direction
  let width = 0;
  for (const n of names) { start[n] = width; width += attrs[n].size; }
  const count = pos.length / 3, extra = [], normal = start.normal, full = attrs.normal?.full ?? 1;
  const corner = (i) => { const v = []; for (const n of names) { const { array, size } = attrs[n]; for (let k = 0; k < size; k++) v.push(array[i * size + k]); } return v; };
  const put = (poly, down, made) => {
    const first = count + extra.length / width;
    for (const v of poly) {
      const w = v.slice(), by = down ? depth(v[0], v[2]) : 0;
      if (by > 0) {
        const y = v[1] - by, low = floor(v[0], v[2]) - BARE; // on a steep hill the bare ground is drawn up to half a metre too low, or too high: not here
        w[1] = bare || y < low ? y + (low - y) * Math.min(1, by) : y;
        if (normal) {
          const e = 0.4, a = floor(v[0] - e, v[2]) - floor(v[0] + e, v[2]), b = floor(v[0], v[2] - e) - floor(v[0], v[2] + e), l = Math.hypot(a, 2 * e, b);
          if (Number.isFinite(l)) { w[normal] = full * a / l; w[normal + 1] = full * 2 * e / l; w[normal + 2] = full * b / l; }
        }
      }
      for (const x of w) extra.push(x);
    }
    for (let i = 2; i < poly.length; i++) made.push(first, first + i - 1, first + i);
  };
  // Cuts a polygon every `cell` m along the direction (dx, dz).
  const [cell, ox, oz] = bare ? [GRID, 0, 0] : [CELL, court.x, court.z];
  const slices = (poly, dx, dz) => {
    const out = [], at = poly.map((v) => (v[0] - ox) * dx + (v[2] - oz) * dz), to = Math.max(...at);
    let rest = poly;
    for (let k = Math.floor(Math.min(...at) / cell) + 1; k * cell < to && rest.length > 2; k++) {
      const m = k * cell, x = ox + dx * m, z = oz + dz * m, [right, left] = split(rest, x, z, x - dz, z + dx);
      if (left.length > 2) out.push(left);
      rest = right;
    }
    if (rest.length > 2) out.push(rest);
    return out;
  };
  let hit = false, digs = null;
  const made = lists.map((list, n) => {
    if (bounds && !(bounds.hi[3 * n] > box[0] && bounds.lo[3 * n] < box[2] && bounds.hi[3 * n + 2] > box[1] && bounds.lo[3 * n + 2] < box[3])) return list;
    const kept = [], added = [];
    for (let t = 0; t < list.length; t += 3) {
      const [a, b, c] = [3 * list[t], 3 * list[t + 1], 3 * list[t + 2]];
      const x0 = Math.min(pos[a], pos[b], pos[c]), x1 = Math.max(pos[a], pos[b], pos[c]), z0 = Math.min(pos[a + 2], pos[b + 2], pos[c + 2]), z1 = Math.max(pos[a + 2], pos[b + 2], pos[c + 2]);
      if (x1 < box[0] || x0 > box[2] || z1 < box[1] || z0 > box[3] || x1 - x0 > 200 || z1 - z0 > 200) { kept.push(list[t], list[t + 1], list[t + 2]); continue; }
      const [p, q, r] = [a, b, c].map((i) => court.at(pos[i], pos[i + 2]));
      digs ??= court.digs ??= digging(court, ground);
      if (!digs(Math.min(p[0], q[0], r[0]), Math.min(p[1], q[1], r[1]), Math.max(p[0], q[0], r[0]), Math.max(p[1], q[1], r[1]))) { kept.push(list[t], list[t + 1], list[t + 2]); continue; }
      const whole = [corner(list[t]), corner(list[t + 1]), corner(list[t + 2])], [right, left] = split(whole, wx, wz, wx + ux, wz + uz), [front, back] = s > 0 ? [right, left] : [left, right];
      const cells = front.length > 2 && front.some((v) => court.at(v[0], v[2])[1] > court.behind + 1e-3) ? (bare ? slices(front, 1, 0).flatMap((p) => slices(p, 0, 1)) : slices(front, fx, fz).flatMap((p) => slices(p, ux * s, uz * s))) : [];
      if (!cells.some((p) => p.some((v) => depth(v[0], v[2]) > 0.005))) { kept.push(list[t], list[t + 1], list[t + 2]); continue; }
      if (back.length > 2) put(back, false, added);
      for (const p of cells) put(p, true, added);
    }
    if (!added.length) return list;
    hit = true;
    if (bounds) for (const i of added) bounds.lo[3 * n + 1] = Math.min(bounds.lo[3 * n + 1], extra[(i - count) * width + 1]);
    return Uint32Array.from([...kept, ...added]);
  });
  if (!hit) return null;
  const more = extra.length / width, out = {};
  for (const n of names) {
    const { array, size } = attrs[n], g = new array.constructor(array.length + more * size);
    g.set(array);
    for (let i = 0; i < more; i++) for (let k = 0; k < size; k++) g[array.length + i * size + k] = extra[i * width + start[n] + k];
    out[n] = g;
  }
  return { attrs: out, lists: made };
}
