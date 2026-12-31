// The allotment gardens. Where the map has cottages: a clipped hedge along the lanes and between the plots, a gate and a path to every
// cottage, beds of vegetables and flowers, a greenhouse, a table. Where it has none: plots side by side with narrow aisles of grass, dug
// over whole or into beds on worn ground, a tool shed on every fourth. The map knows the areas, their lanes and the cottages; the rest is invented, always in the same places.
import { Grid } from '../core/spatial.js';
import { flatToXZArray, ringBounds, ringTester } from '../core/geo.js';
import { openPoints } from './plot-ground.js';
import { KERBED } from '../core/road-width.js';

const COTTAGE = 14, SMALLEST = 300; // m²: smaller buildings are sheds; smaller areas are single patches in a park
const DEPTH = 24;                   // m from a lane to a cottage that has its gate there
const BESIDE = 0.8, BEHIND = 2.85;  // m from the edge of a lane to the hedge; behind a pavement
const SPUR = 18;                    // m; a shorter dead end is the path to one door
const STEP = 0.4, SHORTEST = 1.2, LONGEST = 9; // m, of a hedge
const GATE = 0.82;                  // m to each side of its middle
const SLAB = 0.8;                   // m, a piece of path: garden-models.js
const COMMON = { size: [9, 6.6], aisle: 0.7 }; // m, where nobody has a cottage: from the air they lie edge to edge
// Lindholmen (T28), off the city's aerial photo of 2025: rows 5.2 m apart, dug to the edge, hardly a strip of grass, and nothing taller than a person. x, z: where.
const CLOSE = [{ x: -2187, z: 180, size: [8.8, 5.1], aisle: 0.1, close: true }];
export const CROPS = ['greens', 'potatoes', 'beans', 'blooms'];
const BED = [1.5, 0.65];            // m, half its length and width
// At the end of a plot without a cottage: sort, share, where along and across it, half its size, m the ground may differ, how it is turned.
const EXTRAS = [['shed', 0.3, 8, 5.2, 0.95, 1.25, 0.5, -Math.PI / 2], ['greenhouse', 0.08, 7.9, 2, 1.05, 1.35, 0.25, 0], ['collars', 0.16, 8, 2, 0.75, 1.65, 0.3, Math.PI / 2],
  ['table', 0.1, 7.9, 2, 1.1, 1.2, 0.3, 0], ['compost', 0.5, 8.35, 0.7, 0.55, 0.55, 0.3, 0], ['barrel', 0.45, 8.5, 3.6, 0.3, 0.3, 0.3, 0]];

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Generator: pauses often. farHouses: those of the cottages that stand beyond the old edge of the map. things: the lists of gardens.js, which draws what is put there. tools: as in place.js. Returns { plots, cottages }. */
export function* placeAllotments(ctx, { landuse, segments, farHouses }, things, { free, lawn, crowded, hedged, occupy, add, skip }) {
  for (const k of [...CROPS, 'compost', 'barrel', 'dug']) things[k] ??= [];
  const yards = [], count = { plots: 0, cottages: 0 };
  for (const l of landuse) {
    if (l.c !== 'allotments') continue;
    const rings = l.r.map(flatToXZArray), tests = rings.map(ringTester), { minx, minz, maxx, maxz } = ringBounds(rings[0]), p = rings[0];
    let area = 0;
    for (let i = 0; i < p.length; i += 2) { const k = (i + 2) % p.length; area += (p[i] * p[k + 1] - p[k] * p[i + 1]) / 2; }
    if (Math.abs(area) < SMALLEST || skip((minx + maxx) / 2, (minz + maxz) / 2)) continue;
    yards.push({ ring: p, turn: Math.sign(area), box: [minx, minz, maxx, maxz], has: (x, z) => tests.every((t, i) => t(x, z) === !i), cottages: [] });
  }
  const yardAt = (x, z) => yards.find(({ box: b, has }) => x > b[0] && x < b[2] && z > b[1] && z < b[3] && has(x, z));
  const cottages = new Grid(24);
  let n = 0;
  for (const b of [...ctx.buildings.data, ...farHouses]) {
    if (!(++n % 2000)) yield;
    const r = b.r[0], yard = yardAt(r[0] / 10, -r[1] / 10);
    if (!yard) continue;
    const ring = flatToXZArray(r), { minx, minz, maxx, maxz } = ringBounds(ring);
    let area = 0;
    for (let i = 0; i < ring.length; i += 2) { const k = (i + 2) % ring.length; area += (ring[i] * ring[k + 1] - ring[k] * ring[i + 1]) / 2; }
    if (Math.abs(area) < COTTAGE) continue;
    const x = (minx + maxx) / 2, z = (minz + maxz) / 2, v = { x, z, box: [minx, minz, maxx, maxz], ring, yard, luck: hash(x, z, 100), h: 0.8 + 0.45 * hash(x, z, 101), gate: null };
    yard.cottages.push(v);
    cottages.insert(v, ...v.box);
  }
  const toBox = ([a, b, c, d], x, z) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d));
  /** The cottage whose plot x, z lies on; with nx, nz only those on that side. */
  const owner = (x, z, nx = 0, nz = 0, far = DEPTH) => {
    let best = null, least = far;
    for (const v of cottages.near(x, z, far)) { const d = toBox(v.box, x, z); if (d < least && (v.x - x) * nx + (v.z - z) * nz >= 0) { least = d; best = v; } }
    return best;
  };
  const open = (x, z) => free(x, z, 0.55) && !crowded(x, z, 0.8);
  /** Hedges from 0 to L metres along a line, as high as what(m) says; null: none. */
  const hedge = (ax, az, dx, dz, L, what, sort) => {
    let from = 0, high = null, luck = 0;
    for (let m = 0; ; m += STEP) {
      const now = m <= L ? what(ax + dx * m, az + dz * m, m) : null;
      if ((now?.h ?? null) !== high || (high && m - from >= LONGEST)) {
        const to = m - ((now?.h ?? null) === high ? 0 : STEP), len = to - from;
        if (high && len >= SHORTEST) add(ax + (dx * (from + to)) / 2, az + (dz * (from + to)) / 2, dx, dz, len, 'hedge', sort, luck, high);
        from = (now?.h ?? null) === high ? to : m; high = now?.h ?? null; luck = now?.luck ?? 0;
      }
      if (m > L) return;
    }
  };

  // ---------- Along the lanes: first where every cottage has its gate, on the nearest lane, then hedges with openings there
  const lines = [];
  n = 0;
  for (const s of segments) {
    if (!(++n % 1500)) yield;
    if (s.t !== 'road' || s.br || s.tu || s.c === 'steps') continue;
    const p = flatToXZArray(s.p), k = p.length >> 2 << 1;
    if (!yardAt(p[0], p[1]) && !yardAt(p[k], p[k + 1]) && !yardAt(p[p.length - 2], p[p.length - 1])) continue;
    let long = 0;
    for (let i = 0; i + 3 < p.length; i += 2) long += Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]);
    const ends = [0, p.length - 2].some((i) => { const v = owner(p[i], p[i + 1], 0, 0, 4); if (v && long < SPUR) v.spur = true; return v; });
    if (long < SPUR && ends) continue;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]);
      if (L < 2) continue;
      const dx = (p[i + 2] - p[i]) / L, dz = (p[i + 3] - p[i + 1]) / L, seg = ctx.nearestRoad(p[i] + (dx * L) / 2, p[i + 1] + (dz * L) / 2, 1)?.seg;
      for (const side of [1, -1]) {
        const nx = -dz * side, nz = dx * side, off = (seg?.width || 2) / 2 + (KERBED.has(s.c) ? BEHIND : BESIDE);
        lines.push({ ax: p[i] + nx * off, az: p[i + 1] + nz * off, dx, dz, nx, nz, L });
      }
    }
  }
  yield;
  for (const line of lines) for (const v of cottages.near(line.ax + (line.dx * line.L) / 2, line.az + (line.dz * line.L) / 2, line.L / 2 + DEPTH)) {
    const { ax, az, dx, dz, nx, nz, L } = line, m = (v.x - ax) * dx + (v.z - az) * dz + 1.2 * (v.luck - 0.5), deep = (v.x - ax) * nx + (v.z - az) * nz;
    if (v.spur || deep < 1 || deep > DEPTH || m < GATE + 0.3 || m > L - GATE - 0.3 || (v.gate && v.gate.deep <= deep)) continue;
    const x = ax + dx * m, z = az + dz * m;
    if (owner(x, z, nx, nz) === v && open(x, z)) v.gate = { line, m, x, z, deep };
  }
  yield;
  for (const { cottages: list } of yards) for (const v of list) {
    if (!v.gate) continue;
    const { line: { nx, nz }, x, z } = v.gate, rot = Math.atan2(nx, nz);
    let to = 0.4;
    while (to < DEPTH && !ctx.blockedAt(x + nx * to, z + nz * to)) to += 0.2;
    const pieces = Math.max(0, Math.round((to - 0.6) / SLAB));
    for (let i = 0; i < pieces; i++) {
      const m = 0.3 + (i + 0.5) * SLAB, px = x + nx * m, pz = z + nz * m;
      if (!lawn(px, pz) || !free(px, pz, 0.3)) break;
      things.path.push({ x: px, z: pz, rot, luck: v.luck });
      v.way = true;
      occupy(px, pz);
    }
    things.gate.push({ x, z, rot: rot + Math.PI, luck: v.luck, ajar: hash(x, z, 102) < 0.4 });
  }
  for (const { ax, az, dx, dz, nx, nz, L } of lines) {
    const borders = [];
    let last = null;
    hedge(ax, az, dx, dz, L, (x, z, m) => {
      const v = yardAt(x, z)?.cottages.length ? owner(x, z, nx, nz) : null;
      if (v && last && v !== last) borders.push([x, z, v]);
      last = v;
      if (!v || !open(x, z) || ctx.blockedAt(x + nx * 0.6, z + nz * 0.6)) return null;
      return [...cottages.near(x, z, DEPTH)].some((c) => c.gate && Math.hypot(c.gate.x - x, c.gate.z - z) < GATE + 0.05) ? null : v;
    }, 'koloni');
    yield;
    // Between neighbours, lower, until the plot behind begins.
    for (const [x, z, v] of borders) hedge(x + nx * 0.8, z + nz * 0.8, nx, nz, 15, (a, b, m) => {
      const mine = [-1.2, 1.2].map((o) => owner(a + dx * o, b + dz * o));
      return mine[0] !== mine[1] && mine[0] && mine[1] && open(a, b) && !ctx.blockedAt(a + dx * 0.7, b + dz * 0.7) && !ctx.blockedAt(a - dx * 0.7, b - dz * 0.7) ? { h: 0.7 * v.h, luck: v.luck } : null;
    }, 'koloni');
    yield;
  }
  // Round the whole area, higher.
  for (const { ring, turn, has, cottages: list } of yards) {
    if (list.length < 5) continue;
    const all = { h: 1.45, luck: hash(ring[0], ring[1], 103) };
    for (let i = 0; i < ring.length; i += 2) {
      const k = (i + 2) % ring.length, L = Math.hypot(ring[k] - ring[i], ring[k + 1] - ring[i + 1]);
      if (L < 2) continue;
      const dx = (ring[k] - ring[i]) / L, dz = (ring[k + 1] - ring[i + 1]) / L;
      hedge(ring[i] - dz * turn * 0.7, ring[i + 1] + dx * turn * 0.7, dx, dz, L, (x, z) => (has(x, z) && open(x, z) && [-1, 0, 1].every((o) => !ctx.blockedAt(x + 0.6 * o, z + 0.6 * (1 - Math.abs(o)))) ? all : null), 'koloni');
      yield;
    }
  }

  // ---------- What stands on the plots
  /** Is a rectangle turned by rot free? a: half its length along (cos rot, -sin rot); b: half its width. fenced: m, how far from any fence, wall or hedge. */
  const room = (x, z, rot, a, b, uneven, mine, apart = 0.62, fenced = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot);
    let low = Infinity, high = -Infinity;
    for (let i = -Math.ceil(a / 0.8); i <= Math.ceil(a / 0.8); i++) for (const j of b > 0.5 ? [-1, 0, 1] : [-1, 1]) {
      const u = (i / Math.ceil(a / 0.8)) * a, w = j * b, px = x + c * u + s * w, pz = z - s * u + c * w;
      if (!mine(px, pz) || !lawn(px, pz) || !free(px, pz, 0.35) || crowded(px, pz, apart) || (fenced && hedged(px, pz, fenced, true))) return null;
      const y = ctx.heightAt(px, pz); low = Math.min(low, y); high = Math.max(high, y);
    }
    return high - low > uneven ? null : (high - low) / 2;
  };
  const beds = new Grid(6); // the points covered, each with the area whose rows it belongs to: cottages and other areas may have theirs in another direction
  const put = (sort, x, z, rot, a, b, up, turn = 0, area = null) => { // turn: how the thing itself is turned within its rectangle
    const c = Math.cos(rot), s = Math.sin(rot);
    for (let u = -a; u <= a + 0.01; u += Math.max(0.5, a / 2)) for (const w of [-b, 0, b]) { const px = x + c * u + s * w, pz = z - s * u + c * w; occupy(px, pz); beds.insert([px, pz, area], px, pz, px, pz); }
    things[sort].push({ x, z, rot: rot + turn, luck: hash(x, z, 104), up });
  };
  // sort, share, half its length and width, m the ground may differ
  const WISHES = [['greenhouse', 0.34, 1.05, 1.35, 0.2], ['table', 0.5, 1.1, 1.2, 0.3], ['blooms', 0.95, ...BED, 0.6], ['greens', 0.75, ...BED, 0.6], ['potatoes', 0.6, ...BED, 0.6], ['collars', 0.3, 1.65, 0.75, 0.2], ['blooms', 0.7, ...BED, 0.6], ['beans', 0.45, ...BED, 0.6], ['compost', 0.5, 0.6, 0.6, 0.3], ['flagpole', 0.3, 0.3, 0.3, 0.5], ['blooms', 0.4, ...BED, 0.6]];
  for (const yard of yards) for (const v of yard.cottages) {
    // Square to the longest wall of the cottage.
    let long = 0, turn = 0;
    for (let i = 0, p = v.ring; i < p.length; i += 2) { const k = (i + 2) % p.length, dx = p[k] - p[i], dz = p[k + 1] - p[i + 1], L = Math.hypot(dx, dz); if (L > long) { long = L; turn = Math.atan2(-dz, dx); } }
    const w = v.box[2] - v.box[0], d = v.box[3] - v.box[1], mine = (x, z) => yard.has(x, z) && owner(x, z) === v;
    count.cottages++;
    for (const [i, [sort, share, a, b, uneven]] of WISHES.entries()) {
      if (hash(v.x, v.z, 110 + i) > share) continue;
      for (let t = 0; t < 16; t++) {
        const x = v.x + (hash(v.x + t, v.z, 130 + i) - 0.5) * (w + 17), z = v.z + (hash(v.x, v.z + t, 150 + i) - 0.5) * (d + 17), rot = turn + (hash(t, v.x, 170 + i) < 0.5 ? 0 : Math.PI / 2), up = room(x, z, rot, a, b, uneven, mine);
        if (up === null) continue;
        put(sort, x, z, rot, a, b, up);
        break;
      }
      yield;
    }
    // A barrel for the rain at a corner of the cottage.
    for (let i = 0, p = v.ring; i < p.length && hash(v.z, v.x, 105) < 0.55; i += 2) {
      const dx = p[i] - v.x, dz = p[i + 1] - v.z, l = Math.hypot(dx, dz), x = p[i] + (dx / l) * 0.5, z = p[i + 1] + (dz / l) * 0.5;
      if (ctx.blockedAt(x, z) || !lawn(x, z) || !free(x, z, 0.3) || crowded(x, z, 0.8)) continue;
      things.barrel.push({ x, z, rot: 0, luck: v.luck }); occupy(x, z);
      break;
    }
  }
  // Areas without cottages: a pattern of plots along the longest side.
  for (const yard of yards) {
    const { ring, box, has, cottages: list } = yard;
    if (list.length > 2) continue;
    const { size: PLOT, aisle: AISLE, close } = CLOSE.find(({ x, z }) => has(x, z)) ?? COMMON;
    let long = 0, dx = 1, dz = 0;
    for (let i = 0; i < ring.length; i += 2) { const k = (i + 2) % ring.length, x = ring[k] - ring[i], z = ring[k + 1] - ring[i + 1], L = Math.hypot(x, z); if (L > long) { long = L; dx = x / L; dz = z / L; } }
    const cx = (box[0] + box[2]) / 2, cz = (box[1] + box[3]) / 2, R = Math.hypot(box[2] - box[0], box[3] - box[1]) / 2, rot = Math.atan2(-dz, dx),
      inside = (x, z) => has(x, z) && !hedged(x, z, 0.8, true) && !beds.near(x, z, 0.6).some((q) => q[2] !== yard && Math.hypot(q[0] - x, q[1] - z) < 0.6);
    for (let i = Math.floor(-R / (PLOT[0] + AISLE)); i * (PLOT[0] + AISLE) < R; i++) for (let j = Math.floor(-R / (PLOT[1] + AISLE)); j * (PLOT[1] + AISLE) < R; j++) {
      const u0 = i * (PLOT[0] + AISLE), w0 = j * (PLOT[1] + AISLE), at = (u, w) => [cx + dx * (u0 + u) - dz * (w0 + w), cz + dz * (u0 + u) + dx * (w0 + w)], [mx, mz] = at(PLOT[0] / 2, PLOT[1] / 2), taste = hash(mx, mz, 106);
      if (Math.hypot(mx - cx, mz - cz) > R + 6 || (taste < 0.08 && !close)) continue; // nobody has taken it this year
      // A third is dug from edge to edge, the others have beds with trodden ground between them, some hardly any.
      const kind = hash(mx, mz, 109), dug = kind < (close ? 0.45 : 0.33), idle = kind > 0.84, sorts = [hash(mx, mz, 111), hash(mx, mz, 112)];
      let some = false;
      // What stands at the end of the plot comes first, so that no bed takes its place. u, w: its middle; a, b: half its size along the plot and across
      for (const [k, [sort, share, u, w, a, b, uneven, turn]] of EXTRAS.entries()) {
        if (close && (sort === 'shed' || sort === 'greenhouse')) continue;
        if (hash(mx, mz, 113 + k) > share * (idle && k < 4 ? 1.6 : 1)) continue;
        const [x, z] = at(u - COMMON.size[0] + PLOT[0], w), up = room(x, z, rot, a, b, uneven, inside, 0.4);
        if (up !== null) { put(sort, x, z, rot, a, b, up, turn, yard); some = true; }
      }
      // Up to four beds beside each other, two deep.
      for (let k = 0; k < (close ? 6 : 8); k++) {
        const [x, z] = close ? at(1.5 + (k & 1) * 3.3, dug ? 1 + (k >> 1) * 1.34 : 0.85 + (k >> 1) * 1.62) : dug ? at(1.75 + (k & 1) * 3.3, 1.2 + (k >> 1) * 1.34) : at(1.75 + (k & 1) * 3.6, 0.85 + (k >> 1) * 1.62), luck = hash(x, z, 107);
        if (luck < (dug ? 0.12 : idle ? 0.7 : 0.2)) continue;
        const pick = dug ? sorts[k >> 2] : (luck * 13) % 1, sort = pick < 0.12 ? 'beans' : pick < 0.45 ? 'potatoes' : pick < 0.78 ? 'greens' : 'blooms', up = room(x, z, rot, ...BED, 0.55, inside, dug ? 0.02 : 0.28, 0.5); // dug over whole: row touches row
        if (up === null) continue;
        put(sort, x, z, rot, ...BED, up, 0, yard);
        some = true;
      }
      if (some || close) { // there also without a bed: bare ground
        const plot = { x: mx, z: mz, rot, a: PLOT[0] / 2, b: PLOT[1] / 2, luck: hash(mx, mz, 110), dug, close };
        plot.open = openPoints(plot, (x, z) => inside(x, z) && free(x, z, 0.35));
        if (!some && !plot.open.some(Boolean)) continue;
        things.dug.push(plot);
        count.plots++;
      }
      yield;
    }
  }
  return count;
}
