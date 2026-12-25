// What stands in the courtyards of the inner city: bicycles in stands and bins along the walls, a shed for the refuse, a bench, a frame for
// beating carpets, a table. The yards are the areas marked `yard` in landuse.json, from pipeline/inner_yards.py and kalltorp_courts.py. What stands in one is
// invented, always the same. Called by doors.js, which draws it with the things of the housing estates.
import { flatToXZArray, pointInRing } from '../core/geo.js';

const NEAR = [0.6, 0.9, 1.2, 1.5, 1.9]; // m from the edge of the gravel at which there is a house, if it runs along one
const APART = 30;   // m between two sheds, and between two frames for carpets: one yard can be several areas
const TRIES = 14;   // places tried for each thing

/** Signed area of a ring [x, z, …] in m2: positive if its inside lies to the left of its edges, seen with z down. */
const area = (r) => { let a = 0; for (let i = 0, k = r.length - 2; i < r.length; k = i, i += 2) a += r[k] * r[i + 1] - r[i] * r[k + 1]; return a / 2; };

/** The edges of a yard's area [x, z, …] that run along a wall, (nx, nz) pointing into the yard, `wall`: m from there to the wall; and its size in m2. blocked(x, z): is there a house? */
export function wallEdges(ring, blocked) {
  const signed = area(ring), turn = Math.sign(signed), edges = [];
  for (let i = 0; i < ring.length; i += 2) {
    const k = (i + 2) % ring.length, dx = ring[k] - ring[i], dz = ring[k + 1] - ring[i + 1], long = Math.hypot(dx, dz);
    if (long < 2) continue;
    const nx = (-dz / long) * turn, nz = (dx / long) * turn, mx = ring[i] + dx / 2, mz = ring[i + 1] + dz / 2, wall = NEAR.find((d) => blocked(mx - nx * d, mz - nz * d));
    if (wall) edges.push({ x: ring[i], z: ring[i + 1], dx: dx / long, dz: dz / long, nx, nz, long, wall });
  }
  return { edges, size: Math.abs(signed) };
}

/** Generator. fits, add, park, crowded: those of doors.js; bikes: m, the width of a stand; spread: where sheds and carpet frames stand; hash(a, b, k): 0 to 1; blocked(x, z): is there a house? */
export function* placeCourts(landuse, { fits, add, park, crowded, bikes, spread, hash, blocked }) {
  for (const l of landuse) {
    if (l.c !== 'court') continue;
    yield;
    const ring = flatToXZArray(l.r[0]), { edges, size } = wallEdges(ring, blocked), [x0, z0] = ring, luck = (q) => hash(x0, z0, q);
    if (l.yard === 6) { // a paved place to sit, away from the walls (pipeline/kalltorp_courts.py)
      const x = (x0 + ring[4]) / 2, z = (z0 + ring[5]) / 2, rot = luck(6) < 0.5 ? 0 : Math.PI / 2; // a rectangle: the middle between two opposite corners
      if (!fits(x, z, rot, 5.4, -1.4, 1.4, 0.3)) continue;
      add('picnic', x, z, rot, 1.6, { wood: luck(7) });
      if (luck(9) < 0.5) add('grill', x + 2.4 * Math.cos(rot), z - 2.4 * Math.sin(rot), rot, 0.5);
      continue;
    }
    if (size < 40 || !edges.length) continue;
    const total = edges.reduce((sum, e) => sum + e.long, 0);
    /** Tries for a place with its back `off` m from an edge along a wall. Returns [x, z, rot], front into the yard, or null. */
    function* find(q, off, w, back, front, uneven, trunk) {
      for (let t = 0; t < TRIES; t++) {
        if (t % 4 === 3) yield;
        let along = hash(x0 + t, z0 - t, q) * total, e;
        for (e of edges) { if (along < e.long) break; along -= e.long; }
        const x = e.x + e.dx * along + e.nx * off, z = e.z + e.dz * along + e.nz * off, rot = Math.atan2(e.nx, e.nz);
        if (pointInRing(x + e.nx, z + e.nz, ring) && fits(x, z, rot, w, back, front, uneven, trunk)) return [x, z, rot];
      }
      return null;
    }
    const put = (sort, at, r) => {
      const [x, z] = at;
      if (!spread[sort].near(x, z, APART).some((o) => Math.hypot(o.x - x, o.z - z) < APART)) spread[sort].insert(add(sort, ...at, r), x, z, x, z);
    };
    let at;
    if (size > 150 && luck(1) < 0.8 && (at = yield* find(100, 1.3, 4.8, -1.7, 2.6, 0.45, 1))) put('shed', at, 2.6);
    for (let i = 0; i < Math.min(5, Math.round(size / 110 + luck(2))); i++) if ((at = yield* find(110 + i, -0.4, bikes, 0.1, 2, 0.3)) && !crowded(...at)) park(...at, 0.35 + 0.6 * luck(3));
    if (size > 220 && luck(4) < 0.6 && (at = yield* find(120, 2.5, 3, -0.8, 0.8, 0.3, 0.6))) put('carpets', at, 1.5);
    if (size > 260 && luck(5) < 0.55 && (at = yield* find(130, 3.4, 4.6, -1.4, 1.4, 0.3))) { add('picnic', ...at, 1.6, { wood: luck(6) }); if (luck(7) < 0.4) add('grill', at[0] + 1.9 * Math.cos(at[2]), at[1] - 1.9 * Math.sin(at[2]), at[2], 0.5); }
    for (let i = 0; i < 1 + (size > 300); i++) if (luck(8 + i) < 0.6 && (at = yield* find(140 + i, -0.3, 1.7, -0.15, 0.8, 0.12))) add('bench', ...at, 0.95);
    if (luck(10) < 0.5 && (at = yield* find(150, -0.35, 0.4, -0.2, 0.3, 0.2))) add('bin', ...at, 0.4);
  }
}
