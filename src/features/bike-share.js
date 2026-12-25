// Public bike-share stations from open data: a row of docks standing on the kerb of the nearest street,
// bikes pointing at the carriageway. Generic look: no operator branding.
// The raw points are often mid-street, in a building or beside a tram track, so each station is
// moved to the closest kerb spot that is clear. Checked by tests/bike-share-docks.mjs.
import { distSqToSegment, flatToXZArray, hash01, ringBounds } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { alsoWalked, KERBED } from '../core/road-width.js';
import { crossingPoints } from '../core/crossings.js';
import { mergeGeos } from './furniture.js';
import { closeUps } from '../bike/share-close-ups.js';
import { surface } from '../bike/ground.js';
import { outdoors } from '../bike/materials.js';
import { PHOTOS, slabGeometry, slabMaterial } from './bike-share-slab.js';

const DOCKS = 8, SPACING = 0.7;
const HALF_LEN = (DOCKS * SPACING) / 2 + 0.6; // docks + sign at one end
const HALF_DEPTH = 1;
const KERB_GAP = 0.3;
const SEARCH = 45;                            // metres a station may move
const RAIL_CLEAR = 1.7;                       // from track centreline
const ESCAPE = 22;                            // the bike must be able to get this far away
const PATHS = new Set(['footway', 'path', 'steps', 'bridleway', 'track']);
const PAVEMENT = 2.1; // width of the raised pavement of street-details.js (22 cm above the terrain), with its kerb (24 cm)
const SLAB_KERBED = 0.27, SLAB_FLAT = 0.16, SLAB_DEPTH = 2; // deep: the drawn terrain can lie >1 m below heightAt
const CLEAR = 0.07;                           // how far a slab stands above the highest ground under it, once that is known
const NO_BIKE = new Set(['layby', 'motorway', 'trunk', 'steps']);
const ZEBRA = 1.9;                            // half a crossing's width, plus a little
const TREE_FREE = 7;                          // trees.js plants nothing within 9 m of a data point
const OBSTACLES = { street_lamp: 0.3, bench: 0.9, bollard: 0.2, traffic_signals: 0.4, bus_stop: 1.5, catenary_mast: 0.4, waste_basket: 0.4, post_box: 0.4 };

export default {
  name: 'bike-share',
  order: 45,
  async init(ctx) {
    const { THREE } = ctx;
    const [{ points }, { segments }] = await Promise.all([ctx.load('furniture'), ctx.load('roads')]);
    const flat = points.bicycle_rental || [];
    const n = flat.length / 2;
    const place = createPlacer(ctx, points, segments);

    const mesh = (geo, color, count) => {
      const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial(color ? { color } : { vertexColors: true }), count);
      m.castShadow = true;
      return m;
    };
    const docks = mesh(dockPost(THREE), null, n * DOCKS);
    const post = new THREE.BoxGeometry(0.1, 2.4, 0.6).translate(0, 1.2, 0), green = new THREE.Color('#1f5c43');
    post.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: post.attributes.position.count }, () => green.toArray()).flat(), 3));
    const sign = mesh(post, null, n);
    const bikes = mesh(parkedBike(THREE), null, n * DOCKS);
    const symbols = mesh(bikeSymbol(THREE), '#d9dcd6', n * 2); // both sides of the sign
    symbols.castShadow = false;
    const slabs = mesh(slabGeometry(HALF_DEPTH, SLAB_DEPTH, HALF_LEN), '#8f8d88', n);
    slabs.material = slabMaterial({ halfDepth: HALF_DEPTH, halfLen: HALF_LEN, docks: DOCKS, spacing: SPACING, middle: 0.3, photo: ctx.materials.use(PHOTOS) });
    sign.material = outdoors(docks.material, 0.12); // street dirt and rain; one material, so one shader to compile
    docks.name = 'bike-share-docks'; sign.name = 'bike-share-signs'; bikes.name = 'bike-share-bikes'; slabs.name = 'bike-share-slabs'; symbols.name = 'bike-share-symbols';

    // Bikes near the camera are swapped for a detailed model, and stations settle on the ground (below).
    for (const m of [bikes, docks, symbols]) m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    // Soft shade on the slab, for sky-contact.js: w, l = half sizes.
    const shadeAt = (w, l, dark) => ({ x: d.position.x, z: d.position.z, top: d.position.y - 0.03, w, l, turn: d.rotation.y, dark });
    const stations = [], bikesOf = [];
    const d = new THREE.Object3D();
    let k = 0, parked = 0, unplaced = 0;
    for (let i = 0; i < n; i++) {
      const ox = flat[2 * i] / 10, oz = -flat[2 * i + 1] / 10;
      const s = place(ox, oz);
      if (!s.ok) unplaced++;
      const first = parked, shade = [];
      // u = along the kerb, v = towards the street.
      const ux = Math.sin(s.heading), uz = Math.cos(s.heading), vx = Math.sin(s.facing), vz = Math.cos(s.facing);
      const { slope, tilt } = s, base = s.base + (s.raised ? SLAB_KERBED : SLAB_FLAT);
      const put = (im, idx, along, out, up = 0, scale = null, turn = 0) => {
        d.position.set(s.x + ux * along + vx * out, base + slope * along + tilt * out + up, s.z + uz * along + vz * out);
        d.rotation.set(0, s.facing + turn, 0);
        if (scale) d.scale.set(...scale); else d.scale.set(1, 1, 1);
        d.updateMatrix();
        im.setMatrixAt(idx, d.matrix);
      };
      for (let j = 0; j < DOCKS; j++) {
        const along = (j - (DOCKS - 1) / 2) * SPACING + 0.3;
        put(docks, k++, along, -0.8);
        shade.push(shadeAt(0.08, 0.14, 0.6));
        if (hash01(`${i}:${j}`) < 0.65) { // nobody parks quite straight: turned a little around the dock
          const turn = (hash01(`turn ${i}:${j}`) - 0.5) * 0.11, side = Math.sin(s.facing - s.heading); // side: which way along the kerb is a left turn
          put(bikes, parked++, along - side * 0.9 * Math.sin(turn), 0.1, 0, null, turn);
          shade.push(shadeAt(0.02, 0.6, 0.45));
        }
      }
      bikesOf.push([first, parked]);
      put(sign, i, -HALF_LEN + 0.3, -0.5);
      shade.push(shadeAt(0.05, 0.28, 0.6));
      for (const side of [-1, 1]) put(symbols, 2 * i + (side + 1) / 2, -HALF_LEN + 0.3 + side * 0.055, -0.5, 1.65, [0.06, 0.32, 0.32]);
      d.position.set(s.x, base, s.z);
      d.rotation.set(-Math.atan(slope), s.heading, Math.atan(tilt * Math.sin(s.facing - s.heading)), 'YXZ');
      d.scale.set(1, 1, 1);
      d.updateMatrix();
      slabs.setMatrixAt(i, d.matrix);
      d.rotation.order = 'XYZ';
      stations.push({ id: i, x: s.x, z: s.z, heading: s.heading, facing: s.facing, docks: DOCKS, halfLen: HALF_LEN, halfDepth: HALF_DEPTH, street: s.street, moved: Math.hypot(s.x - ox, s.z - oz), shade, base, slope, tilt });
    }
    slabs.receiveShadow = true;
    bikes.count = parked;
    ctx.scene.add(slabs, docks, sign, symbols, bikes);
    ctx.bikeShare = { stations, halfLen: HALF_LEN, halfDepth: HALF_DEPTH, meshes: { slabs, docks, sign, symbols, bikes } };
    const moved = closeUps(ctx, { stations, bikesOf, docksPer: DOCKS, bikes, docks, sign });
    settle(ctx, stations, (i, up) => {
      for (const [m, from, end] of [[slabs, i, i + 1], [docks, i * DOCKS, (i + 1) * DOCKS], [sign, i, i + 1], [symbols, 2 * i, 2 * i + 2], [bikes, ...bikesOf[i]]]) {
        for (let k = from; k < end; k++) m.instanceMatrix.array[16 * k + 13] += up;
        m.instanceMatrix.needsUpdate = true;
      }
      for (const s of stations[i].shade) s.top += up;
      moved(i, up);
    });
    ctx.stats.bikeShareStations = n;
    ctx.stats.bikeShareUnplaced = unplaced;
  },
};

/**
 * While loading, nobody knows yet where street-details.js will lay a pavement: a station expects one beside every street that
 * could have it. Around the camera the pavements exist, and the station goes down (or up) to just above what is drawn.
 */
function settle(ctx, stations, move) {
  const near = 60, every = 0.2; // m: as far as ctx.floor surely knows the slabs; s
  let wait = 0, turn = 0;
  ctx.onUpdate((dt) => {
    if (!ctx.floor || !ctx.lawnAt || (wait -= dt) > 0) return;
    wait = every;
    const { x, z } = ctx.camera.position;
    for (let n = 0; n < stations.length; n++) { // the next one close by
      const i = turn = (turn + 1) % stations.length, s = stations[i];
      if (Math.hypot(s.x - x, s.z - z) > near) continue;
      if (!ctx.floor.knows(s.x, s.z)) return; // not all laid yet
      const ux = Math.sin(s.heading), uz = Math.cos(s.heading), vx = Math.sin(s.facing), vz = Math.cos(s.facing);
      let base = -Infinity;
      for (let a = -5; a <= 5; a++) for (const o of [-1, 0, 0.6, 1]) {
        const along = (a / 5) * HALF_LEN, out = o * HALF_DEPTH, px = s.x + ux * along + vx * out, pz = s.z + uz * along + vz * out, h = ctx.heightAt(px, pz);
        base = Math.max(base, h + surface(ctx, px, h, pz) - s.slope * along - s.tilt * out);
      }
      base += CLEAR;
      if (Math.abs(base - s.base) > 0.01) { move(i, base - s.base); s.base = base; }
      return;
    }
  });
}

/** Returns place(x, z) => {ok, x, z, heading (along kerb), facing (to street), street: {x, z}}. */
function createPlacer(ctx, points, segments) {
  const rails = new Grid(30), things = new Grid(10), crossings = new Grid(20), taken = [];
  for (const s of segments) {
    if (s.t !== 'rail' || s.tu) continue;
    const xz = flatToXZArray(s.p), b = ringBounds(xz);
    rails.insert({ xz }, b.minx, b.minz, b.maxx, b.maxz);
  }
  for (const [cls, r] of Object.entries(OBSTACLES)) {
    const p = points[cls] || [];
    for (let i = 0; i < p.length; i += 2) { const x = p[i] / 10, z = -p[i + 1] / 10; things.insert({ x, z, r }, x, z, x, z); }
  }

  for (const { x, z } of crossingPoints(points)) crossings.insert({ x, z }, x, z, x, z);


  return function place(ox, oz) {
    // Every road around, via the filter hook (nearestRoad itself only returns one).
    const roads = new Set(), paths = new Set(), ridden = new Set(); // ridden: no rack on it, but it is no street to stand along
    let best = null;
    // Most stations have a good kerb close by; only widen the search for the others.
    for (const reach of [15, SEARCH]) {
      ctx.nearestRoad(ox, oz, reach + 15, (s) => { (PATHS.has(s.cls) ? paths : alsoWalked(s.way) ? ridden : roads).add(s); return false; });
      best = search(ox, oz, reach, roads, [...roads, ...ridden], paths);
      if (best && best.total <= reach) break; // nothing further out can beat it
    }
    // Paths are a last resort, for stations in parks and on Heden with no usable street in range.
    best ||= search(ox, oz, SEARCH, [...paths, ...ridden], [...roads, ...ridden], paths);
    if (!best) return { ok: false, x: ox, z: oz, heading: 0, facing: Math.PI / 2, raised: false, slope: 0, tilt: 0, base: ctx.heightAt(ox, oz), street: { x: ox, z: oz } };
    taken.push(best);
    // A pavement may belong to another street than the one the rack faces.
    const spots = [];
    for (const a of [-1, -0.5, 0, 0.5, 1]) for (const b of [-1, 1]) spots.push([best.x + best.ux * a * HALF_LEN + best.vx * b * HALF_DEPTH, best.z + best.uz * a * HALF_LEN + best.vz * b * HALF_DEPTH]);
    const raised = [...roads].some((r) => KERBED.has(r.cls) && spots.some(([x, z]) => within(x, z, r.xz, r.width / 2 + PAVEMENT)))
      || [...paths].some((p) => p.bridge && spots.some(([x, z]) => within(x, z, p.xz, p.width / 2 + 0.2)));
    const { slope, tilt, base } = lie(best);
    // Where a path climbs the bank beside it, the paving there does too: the slab clears that.
    const bank = raised ? Math.max(0, ...[...paths].filter((p) => !p.bridge && within(best.x, best.z, p.xz, p.width / 2 + HALF_LEN + HALF_DEPTH)).map((p) => above(best, p))) : 0;
    // Along the kerb with the street on the right hand (+x of the slab), so that its bank is always on the other side.
    const way = best.ux * best.vz - best.uz * best.vx > 0 ? -1 : 1;
    return {
      ok: true, x: best.x, z: best.z, heading: Math.atan2(way * best.ux, way * best.uz), facing: Math.atan2(best.vx, best.vz), street: best.street,
      slope: way * slope, tilt, base: base + bank, raised,
    };
  };

  /** Closest clear kerb spot along any of `along`, keeping off the carriageways in `roads`. */
  function search(ox, oz, reach, along, roads, paths) {
    const spots = [];
    for (const seg of along) {
      if (NO_BIKE.has(seg.cls) || seg.bridge || seg.level) continue;
      const p = seg.xz, off = seg.width / 2 + KERB_GAP + HALF_DEPTH;
      for (let i = 0; i < p.length - 2; i += 2) {
        const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], len = Math.hypot(dx, dz);
        if (len < 0.5) continue;
        const ux = dx / len, uz = dz / len, steps = Math.ceil(len / 1.5);
        // Only the part of the street from where a spot can be within reach.
        const mid = (ox - p[i]) * ux + (oz - p[i + 1]) * uz, far = reach + off + 0.01, half = far * far - ((ox - p[i]) * uz - (oz - p[i + 1]) * ux) ** 2;
        if (half < 0) continue;
        const w = Math.sqrt(half), last = Math.min(steps, Math.ceil(((mid + w) / len) * steps));
        for (let s = Math.max(0, Math.floor(((mid - w) / len) * steps)); s <= last; s++) {
          const rx = p[i] + (dx * s) / steps, rz = p[i + 1] + (dz * s) / steps;
          for (const side of [1, -1]) {
            const vx = -uz * side, vz = ux * side; // towards the street
            const x = rx - vx * off, z = rz - vz * off;
            const cost = Math.hypot(x - ox, z - oz);
            if (cost <= reach) spots.push({ cost, x, z, ux, uz, vx, vz, street: { x: rx, z: rz } });
          }
        }
      }
    }
    spots.sort((a, b) => a.cost - b.cost);

    let best = null, bestCost = Infinity;
    for (const s of spots) {
      if (s.cost >= bestCost) break;
      if (ctx.blockedAt(s.x, s.z)) continue;
      // Cheapest question first; a spot that already costs too much needs no further answers.
      s.total = s.cost + Math.max(0, s.cost - TREE_FREE);
      if (s.total < bestCost) s.total += clutter(s);
      if (s.total < bestCost) s.total += 100 * Math.max(0, lie(s).rise - 0.08);
      if (s.total < bestCost) s.total += onPath(s, paths);
      if (s.total < bestCost && isClear(s, roads) && canLeave(s.street)) { best = s; bestCost = s.total; }
    }
    return best;
  }

  /** Soft cost: lamps, benches, crossings... standing in the rack. */
  function clutter(s) {
    let c = 0;
    for (const t of new Set(things.near(s.x, s.z, HALF_LEN + 2))) {
      const dx = t.x - s.x, dz = t.z - s.z;
      if (Math.abs(dx * s.ux + dz * s.uz) < HALF_LEN + t.r && Math.abs(dx * s.vx + dz * s.vz) < HALF_DEPTH + t.r) c += t.cost ?? 6;
    }
    // Crossing points lie mid-street; keep the whole kerb at the zebra free, and not only in front: a cycle path may run behind the rack.
    for (const t of new Set(crossings.near(s.x, s.z, 12))) {
      const dx = t.x - s.x, dz = t.z - s.z, out = dx * s.vx + dz * s.vz;
      if (Math.abs(dx * s.ux + dz * s.uz) < HALF_LEN + ZEBRA && Math.abs(out) < 9) c += 60; // rather another 30 m to walk than a rack in front of a crossing
    }
    return c;
  }

  /**
   * The plane the slab lies in: it follows the ground both ways (sideways up to 15%) and clears the ground everywhere under it.
   * base = its height at the centre, rise = how uneven the ground under it is.
   */
  function lie(s) {
    const ground = (along, out) => ctx.heightAt(s.x + s.ux * along + s.vx * out, s.z + s.uz * along + s.vz * out);
    const slope = (ground(HALF_LEN, 0) - ground(-HALF_LEN, 0)) / (2 * HALF_LEN);
    const tilt = Math.max(-0.15, Math.min(0.15, (ground(0, HALF_DEPTH) - ground(0, -HALF_DEPTH)) / (2 * HALF_DEPTH)));
    let base = -Infinity, low = Infinity;
    for (let a = -4; a <= 4; a++) for (const o of [-HALF_DEPTH, 0, HALF_DEPTH]) {
      const l = (a / 4) * HALF_LEN, h = ground(l, o) - slope * l - tilt * o;
      base = Math.max(base, h); low = Math.min(low, h);
    }
    return { slope, tilt, base, rise: base - low };
  }

  /** Soft cost: standing on a footway. Much more if nobody could ride past, because the rack is solid. */
  function onPath(s, paths) {
    const at = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((a) => [s.x + s.ux * a * HALF_LEN, s.z + s.uz * a * HALF_LEN]);
    const touches = (p, r) => at.some(([x, z]) => within(x, z, p.xz, r));
    let cost = 0;
    for (const p of paths) {
      const r = p.width / 2 + HALF_DEPTH + 0.2;
      if (!within(s.x, s.z, p.xz, r + HALF_LEN) || !touches(p, r)) continue; // most are nowhere near
      // Bridge decks are raised, and where the ground falls away beside a path the rack would have to clear the path, and its other side would stand in the air.
      cost = Math.max(cost, p.bridge ? 60 : (touches(p, HALF_DEPTH + 0.4) ? 40 : 6) + 100 * Math.max(0, above(s, p) - 0.1));
    }
    return cost;
  }

  /** How much higher the path lies than the ground at the long edges of the rack that it stands on or beside, up to a metre from its edge. */
  function above(s, p) {
    let most = 0;
    for (const b of [-1, 1]) for (let a = -1; a <= 1; a += 0.25) {
      const x = s.x + s.ux * a * HALF_LEN + s.vx * b * HALF_DEPTH, z = s.z + s.uz * a * HALF_LEN + s.vz * b * HALF_DEPTH, h = ctx.heightAt(x, z);
      for (let i = 0; i < p.xz.length - 2; i += 2) {
        const ax = p.xz[i], az = p.xz[i + 1], dx = p.xz[i + 2] - ax, dz = p.xz[i + 3] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        const px = ax + t * dx, pz = az + t * dz;
        if (Math.hypot(px - x, pz - z) < p.width / 2 + 1) most = Math.max(most, ctx.heightAt(px, pz) - h);
      }
    }
    return most;
  }

  /** The whole rack is off every carriageway and track, and outside buildings, water and other racks. */
  function isClear(s, roads) {
    for (const t of taken) if (Math.hypot(t.x - s.x, t.z - s.z) < 2 * HALF_LEN + 1) return false;
    const near = [];
    for (const r of roads) if (within(s.x, s.z, r.xz, r.width / 2 + HALF_LEN + HALF_DEPTH)) near.push(r);
    const tracks = [...new Set(rails.near(s.x, s.z, HALF_LEN + 3))];
    for (let a = -1; a <= 1.001; a += 0.25) for (const b of [-1.15, 0, 1]) {
      const x = s.x + s.ux * a * HALF_LEN + s.vx * b * HALF_DEPTH, z = s.z + s.uz * a * HALF_LEN + s.vz * b * HALF_DEPTH;
      if (ctx.blockedAt(x, z)) return false;
      if (near.some((r) => within(x, z, r.xz, r.width / 2 + 0.1))) return false;
      if (tracks.some((r) => within(x, z, r.xz, RAIL_CLEAR))) return false;
    }
    return true;
  }

  /**
   * Flood fill on a 1 m grid: can a bike starting here get ESCAPE metres away?
   * blockedAt is slow beside the river (huge polygons), so samples are memoised and we head outwards first.
   */
  function canLeave({ x, z }) {
    const memo = new Map(), key = (i, j) => i * 1000 + j;
    const free = (i, j) => {
      const k = key(i, j);
      let v = memo.get(k);
      if (v === undefined) memo.set(k, (v = !ctx.blockedAt(x + i, z + j)));
      return v;
    };
    const open = (i, j) => free(i, j) && free(i + 1, j) && free(i - 1, j) && free(i, j + 1) && free(i, j - 1);
    if (!open(0, 0)) return false;
    const seen = new Set([0]), stack = [[0, 0]];
    while (stack.length) {
      const [i, j] = stack.pop();
      if (Math.hypot(i, j) >= ESCAPE) return true;
      const next = [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]].sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
      for (const [a, b] of next) {
        if (seen.has(key(a, b))) continue;
        seen.add(key(a, b));
        if (open(a, b)) stack.push([a, b]);
      }
    }
    return false;
  }
}

const bounds = new WeakMap(); // of each line that within() was asked about

/** Is (x, z) less than r from the line p? */
function within(x, z, p, r) {
  let b = bounds.get(p);
  if (!b) bounds.set(p, (b = ringBounds(p)));
  if (x < b.minx - r || x > b.maxx + r || z < b.minz - r || z > b.maxz + r) return false;
  for (let i = 0; i < p.length - 2; i += 2) if (distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]) < r * r) return true;
  return false;
}

/** One colour per part, as vertex colours. parts: [colour, ...geometries][] */
function painted(THREE, parts) {
  const colors = [];
  for (const [color, ...geos] of parts) {
    const c = new THREE.Color(color);
    for (const g of geos) for (let i = (g.index ?? g.attributes.position).count; i > 0; i--) colors.push(c.r, c.g, c.b);
  }
  const out = mergeGeos(THREE, parts.flatMap(([, ...geos]) => geos));
  out.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return out;
}

/** ~150-triangle bike for the distance, front wheel towards +z. */
function parkedBike(THREE) {
  // Flat shapes are drawn once per side: a DoubleSide material would cost an extra shader compile at load.
  const both = (make, x, y, z) => [1, -1].map((s) => make(s).rotateY((s * Math.PI) / 2).translate(s * x, y, z));
  const tyre = (z) => both(() => new THREE.RingGeometry(0.29, 0.34, 16, 1), 0, 0.34, z);
  const rim = (z) => both(() => new THREE.RingGeometry(0.265, 0.29, 16, 1), 0, 0.34, z);
  const spokes = (z) => [0, 1, 2].flatMap((k) => both(() => new THREE.PlaneGeometry(0.55, 0.012).rotateZ((k * Math.PI) / 3 + 0.3), 0, 0.34, z));
  const tube = (len, y, z, rx, w = 0.05) => new THREE.BoxGeometry(w, len, w).rotateX(rx).translate(0, y, z);
  const box = (w, h, d, y, z) => new THREE.BoxGeometry(w, h, d).translate(0, y, z);
  return painted(THREE, [
    ['#222428', ...tyre(-0.52), ...tyre(0.52), box(0.15, 0.06, 0.26, 0.96, -0.38), box(0.52, 0.04, 0.045, 1.04, 0.33)],
    ['#9a9da1', ...rim(-0.52), ...rim(0.52), ...spokes(-0.52), ...spokes(0.52), tube(0.3, 0.84, -0.35, -0.25, 0.03)],
    ['#e4e6e1', tube(0.62, 0.44, 0.18, 1.12, 0.07), tube(0.5, 0.52, -0.26, -0.25, 0.055), tube(0.5, 0.34, -0.29, Math.PI / 2, 0.04), tube(0.75, 0.68, 0.42, -0.25)],
    ['#2f7d5b', ...both((s) => new THREE.CircleGeometry(0.31, 7, s > 0 ? 0.15 : 0, Math.PI - 0.15), 0.035, 0.36, -0.52), box(0.06, 0.02, 0.4, 0.69, 0.52)], // skirt guards, front mudguard
    ['#54585d', box(0.34, 0.2, 0.26, 0.85, 0.57)],
    ['#c4261d', box(0.05, 0.04, 0.02, 0.76, -0.85)],
  ]);
}

/** A bike as a pictogram for the sign, seen from the side. */
function bikeSymbol(THREE) {
  const wheel = (z) => [1, -1].map((s) => new THREE.RingGeometry(0.27, 0.34, 28, 1).rotateY((s * Math.PI) / 2).translate(0, 0.34, z));
  const tube = (len, y, z, rx) => new THREE.BoxGeometry(0.05, len, 0.05).rotateX(rx).translate(0, y, z);
  return mergeGeos(THREE, [
    ...wheel(-0.52), ...wheel(0.52),
    tube(0.95, 0.5, 0, Math.PI / 2 - 0.2), tube(0.6, 0.65, -0.3, -0.25), tube(0.75, 0.68, 0.42, -0.25),
    new THREE.BoxGeometry(0.05, 0.05, 0.22).translate(0, 1.04, 0.38), new THREE.BoxGeometry(0.05, 0.06, 0.26).translate(0, 0.96, -0.38),
  ]);
}

/** Dock post, street side = +z: sloping top, steel lock plate and a green "ready" lamp. */
function dockPost(THREE) {
  const post = new THREE.BoxGeometry(0.18, 0.9, 0.3).translate(0, 0.45, 0), p = post.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.8 && p.getZ(i) > 0) p.setY(i, 0.8);
  post.computeVertexNormals();
  const box = (w, h, d, y, z, rx = 0) => new THREE.BoxGeometry(w, h, d).rotateX(rx).translate(0, y, z);
  return painted(THREE, [
    ['#2f7d5b', post],
    ['#a4a8ab', box(0.1, 0.22, 0.02, 0.56, 0.155), box(0.2, 0.05, 0.32, 0.025, 0)],
    ['#1b1d20', box(0.035, 0.12, 0.02, 0.56, 0.162), box(0.12, 0.01, 0.14, 0.856, -0.02, Math.atan(0.1 / 0.3))],
    ['#7dff9a', box(0.03, 0.012, 0.03, 0.823, 0.1, Math.atan(0.1 / 0.3))],
  ]);
}
