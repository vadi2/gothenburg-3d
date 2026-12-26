// What lies and stands in the gardens of villas: a path from the street to the door, a letterbox at the street, shrubs along the
// walls, a table with chairs, now and then a trampoline, a flagpole, a tool shed, a greenhouse, beds of vegetables or a clothes dryer;
// flowers along walls, fences and paths, a barrel for the rain. The map knows none of it; it is invented, always the same.
import { Grid } from '../core/spatial.js';
import { STREETS, BEHIND } from './plots.js';

const LONGEST = 24, SLAB = 0.8; // m, of a path; of one piece of it
const SQUARE = [['shed', 0.26, 1.9, 0.22, true], ['greenhouse', 0.12, 1.9, 0.16, true], ['collars', 0.2, 1.9, 0.2, true], ['dryer', 0.17, 1.6, 0.6, true], ['compost', 0.18, 0.8, 0.3, true]];
const ROUND = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; // the middle of a spot, six points on its rim and six halfway
const BESIDE = 0.98;            // m from the middle of a path to the letterbox
const GATE = 0.8;               // m from the middle of a gate to the outside of its posts, and a hand's breadth
const PLANTS = new Set(['hedge', 'shrubs', 'bush', 'wild']); // the rows one may push into: the others are walls and fences
const POST = 0.62;              // m from the middle of a gate to the middle of each post, see garden-models.js

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/**
 * Generator: pauses often. villas, doors: from placePlots. tools as there, and occupy(x, z): keeps later rows away; hedged(x, z, r, any): is a hedge that near, or any row? trunk(x, z, r): a tree?
 * Returns { path, drive, gate, letterbox, table, trampoline, flagpole, shed, greenhouse, collars, dryer, border, roses, barrel, compost }: lists of { x, z, rot, luck }.
 */
export function* placeGardens(ctx, { villas, doors }, { free, lawn, crowded, hedged, trunk, occupy, along, add, rows }) {
  const things = { path: [], drive: [], gate: [], letterbox: [], table: [], trampoline: [], flagpole: [], shed: [], greenhouse: [], collars: [], dryer: [], border: [], roses: [], barrel: [], compost: [] }, houses = new Set();
  for (const list of villas.map.values()) for (const v of list) houses.add(v);
  const PIECE = 1.5; // m, of a flower border
  /** Flowers from a to b metres along a line wherever there is room, their front towards nx, nz. */
  const plant = (ax, az, dx, dz, a, b, nx, nz, taste) => {
    const many = Math.floor((b - a) / PIECE), from = a + (b - a - many * PIECE) / 2, done = [];
    for (let i = 0; i < many; i++) {
      const m = from + (i + 0.5) * PIECE, x = ax + dx * m, z = az + dz * m;
      if ([-0.7, 0, 0.7].every((u) => lawn(x + dx * u, z + dz * u) && free(x + dx * u, z + dz * u, 0.6) && !crowded(x + dx * u, z + dz * u, 0.62))) done.push([x, z]);
    }
    for (const [x, z] of done) {
      things[taste < 0.6 ? 'border' : 'roses'].push({ x, z, rot: Math.atan2(nx, nz) + (taste < 0.6 && hash(x, z, 120) < 0.5 ? 0.06 : -0.04), luck: hash(x, z, 121) });
      for (const u of [-0.5, 0, 0.5]) occupy(x + dx * u, z + dz * u);
    }
  };
  let n = 0;
  for (const v of houses) {
    if (!(++n % 4)) yield;
    const { box, luck } = v, mine = doors.near(v.x, v.z, v.half + 3).filter(([x, z]) => Math.hypot(Math.max(box[0] - x, 0, x - box[2]), Math.max(box[1] - z, 0, z - box[3])) < 1);
    let sx = 0, sz = 0; // towards the street
    for (const [x, z] of mine.slice(0, 2)) {
      const r = ctx.nearestRoad(x, z, LONGEST, (s) => STREETS.has(s.cls));
      if (!r) continue;
      const ux = (r.x - x) / r.dist, uz = (r.z - z) / r.dist, end = r.dist - r.seg.width / 2 - BEHIND + 0.45;
      sx = ux; sz = uz;
      let open = end > 2, stone = 0, many = 0;
      for (let m = 1.1; open && m < end; m += 0.5) {
        const px = x + ux * m, pz = z + uz * m;
        for (const o of [-0.6, 0, 0.6]) if (ctx.blockedAt(px - uz * o, pz + ux * o) || ctx.postAt?.(px, pz, 0.6, 1, 0.01) || crowded(px, pz, 0.6)) open = false;
        many++; if (!lawn(px, pz)) stone++;
      }
      if (!open) continue;
      const rot = Math.atan2(ux, uz), count = Math.round((end - 0.9) / SLAB), step = (end - 0.9) / count, side = luck < 0.5 ? 1 : -1;
      const flowers = hash(v.x, v.z, 124) < 0.3; // on both sides of the path
      if (flowers) for (const o of [-1, 1]) plant(x - uz * 0.9 * o, z + ux * 0.9 * o, ux, uz, 1.6, end - 1.6, -uz * o, ux * o, hash(v.x, v.z, 123));
      for (let i = 0; i < count; i++) {
        const m = 0.9 + (i + 0.5) * step, px = x + ux * m, pz = z + uz * m;
        occupy(px, pz);
        if (stone < many * 0.6 && lawn(px, pz)) things.path.push({ x: px, z: pz, rot, len: step / SLAB, luck });
      }
      // The letterbox: at the gate, or where a hedge fills that spot on the other side, or else a step further in.
      for (const [back, o] of [[0.75, side], [0.75, -side], [1.35, side], [1.35, -side]]) {
        const bx = x + ux * (end - back) - uz * BESIDE * o, bz = z + uz * (end - back) + ux * BESIDE * o;
        if (!free(bx, bz) || ctx.blockedAt(bx, bz) || hedged(bx, bz, 0.72) || crowded(bx, bz, 0.4)) continue;
        things.letterbox.push({ x: bx, z: bz, rot, luck: hash(v.x, v.z, 41) }); occupy(bx, bz);
        break;
      }
    }

    // A drive beside the house, from the pavement to where the car would stand.
    if (v.way) {
      const { x, z, nx, nz } = v.way, rot = Math.atan2(nx, nz);
      let deep = 0;
      for (; deep < 9; deep += 0.5) if (![-1.25, 0, 1.25].every((o) => { const px = x + nx * deep - nz * o, pz = z + nz * deep + nx * o; return lawn(px, pz) && free(px, pz, 0.6) && !crowded(px, pz, 0.5); })) break;
      if (deep >= 4.5) for (let m = 0; m < Math.floor(deep); m++) {
        const px = x + nx * (m + 0.05), pz = z + nz * (m + 0.05);
        things.drive.push({ x: px, z: pz, rot, luck });
        for (const o of [-1, 0, 1]) occupy(px - nz * o, pz + nx * o);
      }
    }
    // A wooden gate in the opening at the door, some of them left ajar.
    for (const g of v.gates) {
      const wide = g.to - g.from + 0.4;
      if (g.kind !== 'fence' && hash(v.x, v.z, 47) < 0.4 || wide < 1 || wide > 2) continue;
      const m = (g.from + g.to) / 2, x = g.ax + g.dx * m, z = g.az + g.dz * m;
      const met = [-1, 1].every((e) => crowded(x + g.dx * e * (wide / 2 + 0.5), z + g.dz * e * (wide / 2 + 0.5), 0.7)); // by a hedge, fence or wall
      if (met && free(x, z, 0.6) && !hedged(x, z, 0.5, true)) things.gate.push({ x, z, rot: Math.atan2(-g.nx, -g.nz), luck: g.kind === 'fence' ? v.luck : 0.9 * v.luck, ajar: hash(v.z, v.x, 48) < 0.35 });
    }

    // Shrubs along two or three of its walls.
    const p = v.ring;
    for (let i = 0; i < p.length; i += 2) {
      const k = (i + 2) % p.length, L = Math.hypot(p[k] - p[i], p[k + 1] - p[i + 1]);
      if (L < 3) continue;
      const dx = (p[k] - p[i]) / L, dz = (p[k + 1] - p[i + 1]) / L, out = ctx.blockedAt((p[i] + p[k]) / 2 - dz * 0.3, (p[i + 1] + p[k + 1]) / 2 + dx * 0.3) ? -1 : 1, nx = -dz * out, nz = dx * out;
      if (L < 4 || hash(p[i], p[i + 1], 42) < 0.45) { if (hash(p[i + 1], p[i], 122) < 0.7) plant(p[i] + nx * 0.55, p[i + 1] + nz * 0.55, dx, dz, 0.4, L - 0.4, nx, nz, hash(v.x, v.z, 123)); continue; }
      along(p[i] + nx * 0.95, p[i + 1] + nz * 0.95, dx, dz, 0.6, L - 0.6, (x, z) => lawn(x, z) && free(x, z) && !crowded(x, z, 1), (x, z, len) => add(x, z, dx, dz, len, 'shrubs', 'villa', hash(x, z, 43), 0.6 + 0.35 * hash(v.x, v.z, 44)));
    }

    // A barrel for the rain at a corner.
    for (let i = 0; i < p.length && hash(v.z, v.x, 125) < 0.3; i += 2) {
      const dx = p[i] - v.x, dz = p[i + 1] - v.z, l = Math.hypot(dx, dz), x = p[i] + (dx / l) * 0.5, z = p[i + 1] + (dz / l) * 0.5;
      if (ctx.blockedAt(x, z) || !lawn(x, z) || !free(x, z) || crowded(x, z, 0.8)) continue;
      things.barrel.push({ x, z, rot: Math.atan2(dx, dz), luck: v.luck }); occupy(x, z);
      break;
    }

    // One thing each on the lawn, mostly behind the house.
    const spot = (r, away, k) => {
      for (let t = 0; t < 8; t++) {
        const a = 6.283 * hash(v.x + t, v.z, k), d = v.half + r + 1 + 4 * hash(v.x, v.z + t, k), cx = Math.cos(a), cz = Math.sin(a), x = v.x + cx * d, z = v.z + cz * d;
        if (away && cx * sx + cz * sz > 0.2) continue;
        if (away && doors.near(x, z, r + 3.5).some(([a, b]) => Math.hypot(a - x, b - z) < r + 3.5)) continue; // nobody blocks a door
        if (!trunk(x, z, r + 0.3) && ROUND.every((q) => { const e = q > 6 ? r / 2 : q ? r : 0, px = x + e * Math.cos(q * 1.047), pz = z + e * Math.sin(q * 1.047); return lawn(px, pz) && free(px, pz) && !crowded(px, pz, 1); })) { occupy(x, z); for (let q = 0; q < 6; q++) occupy(x + r * 0.7 * Math.cos(q * 1.047), z + r * 0.7 * Math.sin(q * 1.047)); return { x, z, rot: a, luck: hash(x, z, 45) }; }
      }
      return null;
    };
    for (const [sort, share, r, away] of [['trampoline', 0.13, 2.3, true], ['table', 0.36, 1.7, true], ['flagpole', 0.09, 0.9, false]]) {
      if (hash(v.x, v.z, sort.length + 50) > share) continue;
      const it = spot(r, away, sort.length + 60);
      if (it) things[sort].push(it);
    }
    const bushes = Math.floor(4.4 * hash(v.x, v.z, 130)); // planted below, when everything else has its place
    // These stand square to the house, front towards it, on nearly level ground. [sort, share, m round it, m the ground may differ, behind the house]
    let long = 0, turn = 0;
    for (let i = 0; i < p.length; i += 2) { const k = (i + 2) % p.length, dx = p[k] - p[i], dz = p[k + 1] - p[i + 1], L = Math.hypot(dx, dz); if (L > long) { long = L; turn = Math.atan2(dx, dz); } }
    for (const [i, [sort, share, r, uneven, away]] of SQUARE.entries()) {
      if (hash(v.x, v.z, 70 + i) > share) continue;
      const it = spot(r, away, 80 + i);
      if (!it) continue;
      let low = Infinity, high = -Infinity;
      for (let q = 0; q < 6; q++) { const y = ctx.heightAt(it.x + r * 0.7 * Math.cos(q * 1.047), it.z + r * 0.7 * Math.sin(q * 1.047)); low = Math.min(low, y); high = Math.max(high, y); }
      if (high - low > uneven) continue;
      for (let q = 0; q < 4; q++) occupy(it.x + r * 0.55 * Math.cos(q * 1.571), it.z + r * 0.55 * Math.sin(q * 1.571));
      const towards = Math.atan2(v.x - it.x, v.z - it.z);
      things[sort].push({ ...it, rot: sort === 'dryer' ? 6.283 * it.luck : turn + Math.round((towards - turn) / (Math.PI / 2)) * (Math.PI / 2), up: (high - low) / 2 });
    }
    // Large bushes, left to grow: lilac, hazel, mock orange. Not close to a door, and off the wall.
    for (let b = 0, kin = hash(v.x, v.z, 131); b < bushes; b++) for (let t = 0; t < 7; t++) {
      const h = (k) => hash(v.x + t * 1.3, v.z + b * 2.7, k), a = 6.283 * h(132), wide = 1.9 + 1.2 * h(133), r = wide * 0.45, d = v.half + r + 0.4 + 8 * h(134), x = v.x + Math.cos(a) * d, z = v.z + Math.sin(a) * d;
      if (doors.near(x, z, r + 3).some(([p, q]) => Math.hypot(p - x, q - z) < r + 3) || !free(x, z, r + 0.5) || trunk(x, z, r + 0.5) || crowded(x, z, r + 0.4)) continue;
      if (![0, 1, 2, 3, 4, 5].every((q) => { const px = x + (r + 0.35) * Math.cos(q * 1.047), pz = z + (r + 0.35) * Math.sin(q * 1.047); return !ctx.blockedAt(px, pz) && lawn(px, pz); })) continue;
      Object.assign(add(x, z, 1, 0, 1.2, 'bush', 'bush', (kin + 0.31 * b) % 1, wide * (0.9 + 0.35 * h(135))), { wide, rot: 6.283 * h(136) });
      for (let q = 0; q < 6; q++) occupy(x + r * 0.9 * Math.cos(q * 1.047), z + r * 0.9 * Math.sin(q * 1.047)); // its whole width: the next garden puts things out too
      break;
    }
  }
  // Along the inside of fences and walls.
  for (const r of [...rows]) {
    if ((r.kind !== 'fence' && r.kind !== 'wall') || hash(r.x, r.z, 126) > 0.4) continue;
    if (!(++n % 20)) yield;
    const v = villas.near(r.x, r.z, 20).sort((a, b) => Math.hypot(a.x - r.x, a.z - r.z) - Math.hypot(b.x - r.x, b.z - r.z))[0];
    if (!v) continue;
    const dx = Math.sin(r.rot), dz = Math.cos(r.rot), side = (v.x - r.x) * dz - (v.z - r.z) * dx > 0 ? 1 : -1, nx = dz * side, nz = -dx * side;
    plant(r.x + nx * 0.72, r.z + nz * 0.72, dx, dz, -r.len / 2, r.len / 2, nx, nz, hash(v.x, v.z, 123));
  }
  // No gate where a letterbox stands, be it that of the house next door.
  const boxes = new Grid(8);
  for (const b of things.letterbox) boxes.insert(b, b.x, b.z, b.x, b.z);
  things.gate = things.gate.filter((g) => {
    const s = Math.sin(g.rot), c = Math.cos(g.rot);
    return !boxes.near(g.x, g.z, 1).some(({ x, z }) => Math.abs((x - g.x) * c - (z - g.z) * s) < GATE && Math.abs((x - g.x) * s + (z - g.z) * c) < 0.3);
  });
  // Nor where one of its posts would stand in a wall or fence that ends or turns there: the opening stays without a gate.
  const gates = new Grid(8), pierced = new Set();
  for (const g of things.gate) gates.insert(g, g.x, g.z, g.x, g.z);
  for (const r of rows) {
    if (!(++n % 2000)) yield;
    if (PLANTS.has(r.kind)) continue;
    const dx = Math.sin(r.rot), dz = Math.cos(r.rot), half = Math.max(0, r.len / 2 - 0.1), thick = r.kind === 'wall' || r.kind === 'blocks' ? 0.18 : 0.05; // as in features/yards.js
    for (const g of gates.near(r.x, r.z, half + 1)) if ([-POST, POST].some((e) => {
      const x = g.x + Math.cos(g.rot) * e - r.x, z = g.z - Math.sin(g.rot) * e - r.z, along = Math.max(-half, Math.min(half, x * dx + z * dz));
      return Math.hypot(x - dx * along, z - dz * along) < thick;
    })) pierced.add(g);
  }
  things.gate = things.gate.filter((g) => !pierced.has(g));
  return things;
}
