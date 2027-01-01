// What stands outside the doors of the post-war blocks: bicycle stands, benches and bins at the entrances, one bin shed and one
// frame for beating carpets per yard, and a place to sit with a table and a barbecue. The map knows none of them; they are invented, always in the same places.
import { Grid } from '../core/spatial.js';
import { flatToXZArray, distSqToSegment, ringBounds, pointInRing } from '../core/geo.js';
import { indexGreen } from '../features/terrain-tree-beds.js';
import { orient } from '../buildings/shapes.js';
import { estates, OTHERS } from './estates.js';
import { placeCourts } from './courts.js';
import { KARL_GUSTAV_BENCHES } from './karl-gustavsgatan-yard.js';
import { BURGARDEN_BENCHES, HEDEN_BENCHES } from './seen-yards.js';
import { SCHOOL_STANDS, SCHOOL_BENCHES } from './johannebergsskolan-yard.js';
import { LAWN_GRILL } from './johanneberg-lawns.js';
import { KERBED, roadWidth } from '../core/road-width.js';
import { layersOf } from '../core/spare-time.js';
import { DEEPEST, nearerEdge } from '../core/near-kerb.js';
import { doorSpot } from './shop-paths.js';

const PAVED_WAYS = new Set([...KERBED, 'living_street']); // may have a pavement beside them,
const PAVED = 2.3;        // m wide
const STREET = 18, PATH = 6; // m; how far a street with a pavement, and any path or street, can matter
const DOOR = 1.3;         // m to each side of an entrance that stay free
const SLAB = 1.05;        // m; the paving under stands and sheds comes in pieces of this size
const SHEDS = 75, CARPETS = 62; // m apart at least
const TRIES = 26;
const NOT_HERE = new Set(['cemetery', 'grave_yard', 'pitch', 'track', 'playground', 'allotments', 'kindergarten', 'school', 'tee', 'fairway', 'golf_course', 'construction', 'railway']); // no yards of flats
const SEATS = 58;         // m between two places to sit at least
export const PAD = { w: 5.25, d: 4.2 }; // m, the paved ground of such a place, its front towards the path
export const PLACES = 5, APART = 0.42; // bicycles in a stand, m between them
const PAINTS = ['#1f2123', '#1f2123', '#33373b', '#33373b', '#7f2b27', '#2b4766', '#cfcbbf', '#3c5c47', '#767c80', '#6d8fa3', '#b9a27a', '#58293d'];

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Generator: pauses often. Returns lists of { x, z, rot, luck }, front towards (sin rot, cos rot); bikes also have lean, size, low and paint, stands the places left free. */
export function* placeDoorThings(ctx) {
  const data = yield* layersOf(ctx, ['landuse', 'roads'], { 'beyond-rails': { tracks: [] } });
  const among = yield* estates(ctx), onGreen = indexGreen(data.landuse.landuse), { terrain } = ctx;
  yield;
  const out = { stand: [], bench: [], bin: [], carpets: [], shed: [], slab: [], bike: [], picnic: [], grill: [], pergola: [], pad: [] };
  const doors = new Grid(8), trees = new Grid(8), rails = new Grid(16), taken = new Grid(8), stands = new Grid(8), e = ctx.buildings.entrances ?? []; // none if the houses were given up
  let n = 0;
  for (let i = 0; i < e.length; i += 2) { doors.insert({ x: e[i], z: e[i + 1] }, e[i], e[i + 1], e[i], e[i + 1]); if (!(++n % 2000)) yield; }
  for (const t of ctx.trees.list) { trees.insert(t, t.x, t.z, t.x, t.z); if (!(++n % 1000)) yield; }
  for (const s of [...data.roads.segments.filter((s) => s.t === 'rail'), ...data['beyond-rails'].tracks]) {
    const p = flatToXZArray(s.p);
    for (let i = 0; i + 3 < p.length; i += 2) rails.insert([p[i], p[i + 1], p[i + 2], p[i + 3]], Math.min(p[i], p[i + 2]) - 3, Math.min(p[i + 1], p[i + 3]) - 3, Math.max(p[i], p[i + 2]) + 3, Math.max(p[i + 1], p[i + 3]) + 3);
    if (!(++n % 400)) yield;
  }

  const kerbed = (s) => PAVED_WAYS.has(s.cls), anyWay = ctx.roadsNearby(), street = ctx.roadsNearby((s) => s.cls !== 'layby' && kerbed(s)), layBy = ctx.roadsNearby((s) => s.cls === 'layby');
  // The spots asked about lie close together: from where the last one was one often knows that no path, and no street with a pavement, can be near enough.
  const clear = { x: 0, z: 0, dist: 0 }; // dist: m from there to the nearest path or street, at least
  const onPath = (x, z) => {
    if (clear.dist - Math.hypot(x - clear.x, z - clear.z) > PATH + 0.01) return false;
    const path = anyWay(x, z, PATH + 3);
    clear.x = x; clear.z = z; clear.dist = path ? path.dist : PATH + 3;
    return path !== null && path.dist < PATH && path.dist < (path.seg.width || 2) / 2 + 0.2;
  };
  const widest = data.roads.segments.reduce((w, s) => (PAVED_WAYS.has(s.c) ? Math.max(w, roadWidth(s)) : w), 0), far = { x: 0, z: 0, dist: 0 };
  const onPavement = (x, z) => {
    if (far.dist - Math.hypot(x - far.x, z - far.z) > widest / 2 + DEEPEST + PAVED) return false;
    const near = street(x, z, STREET), big = nearerEdge(near, layBy(x, z, STREET));
    far.x = x; far.z = z; far.dist = near ? near.dist : STREET;
    return big !== null && big.dist < big.seg.width / 2 + PAVED;
  };
  /** Is (x, z) free ground? */
  const open = (x, z) => {
    if (ctx.blockedAt(x, z) || ctx.baysAt?.(x, z) || ctx.pitchAt?.(x, z) || terrain.rockAt?.(x, z) || terrain.woodAt?.(x, z) > 0.4) return false;
    if (onPath(x, z) || onPavement(x, z)) return false;
    if (rails.at(x, z).some(([ax, az, bx, bz]) => distSqToSegment(x, z, ax, az, bx, bz) < 9)) return false;
    return !ctx.postAt?.(x, z, 0.4);
  };
  const walkIns = new Grid(8); // shop doors: nothing stands before them, and nothing belongs to them
  for (const s of ctx.shops ?? []) if (!s.indoor) { const [x, z] = doorSpot(s, 0); walkIns.insert({ x, z }, x, z, x, z); }
  /** Room for something w wide and from z0 to z1 deep in its own metres, on ground that differs by at most `uneven` m. trunk: m to the next tree, door: m to the next entrance. */
  const fits = (x, z, rot, w, z0, z1, uneven, trunk = 0.5, door = DOOR) => {
    const s = Math.sin(rot), c = Math.cos(rot), a = Math.max(1, Math.ceil(w / 0.6)), b = Math.max(1, Math.ceil((z1 - z0) / 0.6)), r = Math.hypot(w / 2, Math.max(-z0, z1));
    if ([...doors.near(x, z, r + door), ...walkIns.near(x, z, r + door)].some((d) => { const dx = d.x - x, dz = d.z - z; return Math.abs(dx * c - dz * s) < w / 2 + door && dx * s + dz * c > z0 - door && dx * s + dz * c < z1 + door; })) return false;
    if (taken.near(x, z, r + 4).some((o) => Math.hypot(o.x - x, o.z - z) < 0.85 * r + o.r)) return false;
    if (trees.near(x, z, r + trunk).some((t) => { const dx = t.x - x, dz = t.z - z, u = Math.abs(dx * c - dz * s) - w / 2, v = dx * s + dz * c; return u < trunk && v > z0 - trunk && v < z1 + trunk; })) return false;
    let low = Infinity, high = -Infinity;
    for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) {
      const u = (i / a - 0.5) * w, v = z0 + ((z1 - z0) * j) / b, px = x + c * u + s * v, pz = z - s * u + c * v, y = ctx.heightAt(px, pz);
      low = Math.min(low, y); high = Math.max(high, y);
      if (high - low > uneven || !open(px, pz)) return false;
    }
    return true;
  };
  const add = (sort, x, z, rot, r, more) => { const it = { x, z, rot, luck: hash(x, z, 1), ...more }; out[sort].push(it); if (r) taken.insert({ x, z, r }, x, z, x, z); return it; };
  const offPath = (x, z) => { const near = ctx.nearestRoad(x, z, 12); return !ctx.blockedAt(x, z) && !(near && near.dist < (near.seg.width || 2) / 2 + 0.3); };
  /** A stand with bicycles in it, `full`: how many of its places are taken, 0 to 1. */
  const park = (x, z, rot, full) => {
    const stand = add('stand', x, z, rot, 1.2, { free: [] }), { free } = stand, nx = Math.sin(rot), nz = Math.cos(rot);
    stands.insert(stand, x, z, x, z);
    const bx = x + nx * 1.1, bz = z + nz * 1.1;
    taken.insert({ x: bx, z: bz, r: 1.2 }, bx, bz, bx, bz); // the bicycles stand in front of it
    for (let i = 0; i < PLACES; i++) {
      const h = (q) => hash(x + i * 3.1, z - i * 1.7, q);
      const u = (i + 0.5 - PLACES / 2) * APART;
      if (h(6) > full) { free.push(u); continue; }
      const v = 1.0 + 0.08 * h(7);
      out.bike.push({ x: x + Math.cos(rot) * u + nx * v, z: z - Math.sin(rot) * u + nz * v, rot: rot + (h(8) < 0.88 ? Math.PI : 0) + 0.1 * (h(9) - 0.5), lean: 0.09 * (h(10) - 0.5) + 0.03, size: 0.95 + 0.08 * h(11), low: h(12) < 0.5, paint: PAINTS[Math.floor(h(13) * 0.999 * PAINTS.length)] });
    }
  };
  /** Across a narrow gap or in an inner corner two stands would push their bicycles into each other. */
  const crowded = (x, z, rot) => stands.near(x, z, 4.5).some((o) => Math.hypot(o.x - x, o.z - z) < 4.5 && Math.cos(o.rot - rot) < 0.95);
  /** Paving under it, i pieces wide and j deep from its back edge z0, where there is lawn. */
  const pave = (x, z, rot, many, deep, z0, room = () => true) => {
    const s = Math.sin(rot), c = Math.cos(rot);
    for (let i = 0; i < many; i++) for (let j = 0; j < deep; j++) {
      const u = (i + 0.5 - many / 2) * SLAB, v = z0 + (j + 0.5) * SLAB, px = x + c * u + s * v, pz = z - s * u + c * v;
      if ((onGreen(px, pz) || terrain.pavedAt(px, pz) < 0.55) && room(px, pz)) out.slab.push({ x: px, z: pz, rot, luck: hash(px, pz, 2) });
    }
  };

  // The bicycle racks of the map, where they stand on a lawn: a row of slabs under them, two deep.
  const rows = new Map();
  for (const h of ctx.posts.filter((p) => p.kind === 'rack').flatMap((p) => p.items)) { const k = h.id.slice(0, h.id.lastIndexOf(':')); if (rows.has(k)) rows.get(k).push(h); else rows.set(k, [h]); }
  for (const [first, ...more] of rows.values()) {
    if (!(++n % 20)) yield;
    const { x, z, rot } = first, s = Math.sin(rot), c = Math.cos(rot), us = [0, ...more.map((h) => (h.x - x) * c - (h.z - z) * s)], a = Math.min(...us) - 0.3, b = Math.max(...us) + 0.3, mid = (a + b) / 2;
    pave(x + c * mid, z - s * mid, rot, Math.ceil((b - a) / SLAB), 2, -SLAB, offPath);
  }

  // Known from a photo.
  for (const [x, z, rot, full] of SCHOOL_STANDS) park(x, z, rot, full);
  for (const [x, z, rot, up] of [...SCHOOL_BENCHES, ...KARL_GUSTAV_BENCHES, ...HEDEN_BENCHES, ...BURGARDEN_BENCHES]) add('bench', x, z, rot, 0.95, { up });
  add('grill', ...LAWN_GRILL, 1);

  // At the doors. One landlord per house: stands beside every door or none.
  const houses = [];
  for (const b of ctx.buildings.data) {
    if (!(++n % 300)) yield;
    if (b.open || b.mh) continue;
    const x0 = b.r[0][0] / 10, z0 = -b.r[0][1] / 10;
    if (!among(x0, z0)) continue;
    const ring = orient(b.r[0], true), taste = hash(x0, z0, 3);
    let any = false;
    for (let i = 0; i < ring.length; i += 2) {
      const k = (i + 2) % ring.length, ax = ring[i], az = -ring[i + 1], L = Math.hypot(ring[k] - ax, -ring[k + 1] - az);
      if (L < 3) continue;
      const dx = (ring[k] - ax) / L, dz = (-ring[k + 1] - az) / L, nx = -dz, nz = dx, rot = Math.atan2(nx, nz);
      for (const d of doors.near(ax + (dx * L) / 2, az + (dz * L) / 2, L / 2 + 1)) {
        const m = (d.x - ax) * dx + (d.z - az) * dz;
        if (m < 0 || m > L || Math.abs((d.x - ax) * nx + (d.z - az) * nz) > 0.3) continue;
        any = true;
        yield;
        const luck = (q) => hash(d.x, d.z, q), side = luck(4) < 0.5 ? 1 : -1, at = (u, v) => [d.x + dx * u + nx * v, d.z + dz * u + nz * v];
        const wide = PLACES * APART;
        if (taste < 0.72 && luck(5) < 0.85) for (const s of [side, -side]) {
          const [x, z] = at(s * (DOOR + 0.35 + wide / 2), 0.35);
          if (!fits(x, z, rot, wide, 0.1, 2, 0.3)) continue;
          if (crowded(x, z, rot)) continue;
          park(x, z, rot, 0.25 + 0.65 * taste / 0.72);
          pave(x, z, rot, 2, 2, -0.1);
          break;
        }
        if (luck(14) < 0.34) for (const s of [-side, side]) {
          const [x, z] = at(s * (DOOR + 1.1), 0.45);
          if (!fits(x, z, rot, 1.7, -0.15, 0.8, 0.12)) continue;
          add('bench', x, z, rot, 0.95);
          break;
        }
        if (luck(15) < 0.4) for (const s of [side, -side]) {
          const [x, z] = at(s * (DOOR + 0.25), 2.6);
          if (!fits(x, z, rot, 0.4, -0.2, 0.3, 0.2)) continue;
          add('bin', x, z, rot, 0.4);
          break;
        }
      }
    }
    if (any) houses.push({ ring, x0, z0 });
  }

  // In the yards: turned to the nearest path or street, for whoever empties the bins or carries the carpets.
  const spread = { shed: new Grid(40), carpets: new Grid(40) };
  for (const { ring, x0, z0 } of houses) for (const [sort, apart, w, zb, zf, uneven, off] of [['shed', SHEDS, 4.8, -1.7, 2.6, 0.45, 5], ['carpets', CARPETS, 3, -0.8, 0.8, 0.3, 4]]) {
    yield;
    if (hash(x0, z0, 20) < 0.12) continue;
    for (let t = 0; t < TRIES; t++) {
      if (t % 4 === 3) yield;
      const h = (q) => hash(x0 + t, z0 - t, q + (sort === 'shed' ? 30 : 40)), i = 2 * Math.floor(h(1) * 0.999 * (ring.length / 2)), k = (i + 2) % ring.length;
      const ax = ring[i], az = -ring[i + 1], L = Math.hypot(ring[k] - ax, -ring[k + 1] - az), far = 6.5 + 14 * h(2), m = h(3);
      if (L < 4) continue;
      let x = ax + (ring[k] - ax) * m + ((ring[k + 1] - -az) / L) * far, z = az + (-ring[k + 1] - az) * m + ((ring[k] - ax) / L) * far;
      if (spread[sort].near(x, z, apart).some((o) => Math.hypot(o.x - x, o.z - z) < apart)) continue;
      const way = ctx.nearestRoad(x, z, 14, (s) => s.level === 0 && s.cls !== 'steps');
      if (!way || way.dist < 0.5) continue;
      // Its front to the way, and as close to it as the paving in front allows.
      const rot = Math.atan2(way.x - x, way.z - z), gap = (way.seg.width || 2) / 2 + (kerbed(way.seg) ? PAVED : 0.25) + zf + (sort === 'shed' ? 0.05 : 1.2), move = way.dist - gap;
      if (sort === 'shed' || move < 0) { x += Math.sin(rot) * move; z += Math.cos(rot) * move; }
      if (ctx.terraceAt?.(x, z)) continue; // a parking deck
      if ([0, 1, 2, 3, 4, 5, 6, 7].some((q) => ctx.blockedAt(x + off * Math.cos(q * 0.785), z + off * Math.sin(q * 0.785))) || !fits(x, z, rot, w, zb, zf, uneven, sort === 'shed' ? 1 : 0.6)) continue;
      const it = add(sort, x, z, rot, sort === 'shed' ? 2.6 : 1.5);
      spread[sort].insert(it, x, z, x, z);
      if (sort === 'shed') pave(x, z, rot, 4, 4, -1.6);
      break;
    }
  }

  // A place to sit, in most yards: paved, a table with benches, somewhere to grill; now and then a pergola over the table.
  const seats = new Grid(40), others = new Grid(40);
  for (const l of data.landuse.landuse) if (NOT_HERE.has(l.c)) { const r = flatToXZArray(l.r[0]), b = ringBounds(r); others.insert(r, b.minx, b.minz, b.maxx, b.maxz); }
  for (const { ring, x0, z0 } of houses) {
    yield;
    if (hash(x0, z0, 50) < 0.2 || OTHERS.some(([a, b, c, d]) => x0 > a && x0 < c && z0 > b && z0 < d)) continue;
    for (let t = 0; t < TRIES; t++) {
      if (t % 4 === 3) yield;
      const h = (q) => hash(x0 + t, z0 - t, q + 50), i = 2 * Math.floor(h(1) * 0.999 * (ring.length / 2)), k = (i + 2) % ring.length;
      const ax = ring[i], az = -ring[i + 1], L = Math.hypot(ring[k] - ax, -ring[k + 1] - az), far = 7.5 + 15 * h(2), m = h(3);
      if (L < 6) continue;
      let x = ax + (ring[k] - ax) * m + ((ring[k + 1] + az) / L) * far, z = az + (-ring[k + 1] - az) * m + ((ring[k] - ax) / L) * far;
      if (seats.near(x, z, SEATS).some((o) => Math.hypot(o.x - x, o.z - z) < SEATS)) continue;
      const way = ctx.nearestRoad(x, z, 14, (s) => s.level === 0 && s.cls !== 'steps');
      if (!way || way.dist < 0.5 || kerbed(way.seg)) continue; // beside a path of the yard, not at the street
      const rot = Math.atan2(way.x - x, way.z - z), s = Math.sin(rot), c = Math.cos(rot), move = way.dist - (way.seg.width || 2) / 2 - 0.3 - PAD.d / 2;
      x += s * move; z += c * move;
      if ([0, 1, 2, 3, 4, 5, 6, 7].some((q) => ctx.blockedAt(x + 4.5 * Math.cos(q * 0.785), z + 4.5 * Math.sin(q * 0.785))) || !fits(x, z, rot, PAD.w, -PAD.d / 2, PAD.d / 2, 0.4, 0.4)) continue;
      if (others.at(x, z).some((r) => pointInRing(x, z, r))) continue;
      const side = h(4) < 0.5 ? 1 : -1, at = (u, v) => [x + c * u * side + s * v, z - s * u * side + c * v], roof = h(5) < 0.35, put = (sort, u, v, turn) => add(sort, ...at(u, v), rot + turn, 0, { wood });
      const wood = h(10); // all of it of one age
      const place = add('pad', x, z, rot, 3.2);
      seats.insert(place, x, z, x, z);
      pave(x, z, rot, 5, 4, -PAD.d / 2);
      if (roof) put('pergola', -0.75, -0.5, 0);
      put('picnic', -0.75, roof ? -0.45 : -0.3, roof ? 0 : 0.16 * (h(6) - 0.5));
      if (h(7) < 0.75) put('grill', 1.95, h(8) * 0.5 - 1.1, 0);
      if (h(9) < 0.55) put('bench', 1.85, 1.1, -side * Math.PI / 2);
      break;
    }
  }
  // A little more room at the doors: in a yard there are doors round the corner too.
  yield* placeCourts(data.landuse.landuse, { fits: (x, z, rot, w, z0, z1, uneven, trunk) => fits(x, z, rot, w, z0, z1, uneven, trunk, DOOR + 0.3), add, park, crowded, bikes: PLACES * APART, spread, hash, blocked: ctx.blockedAt });
  return out;
}
