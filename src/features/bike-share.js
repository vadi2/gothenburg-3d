// Public bike-share stations from open data: a row of docks standing on the kerb of the nearest street,
// bikes pointing at the carriageway. Generic look: no operator branding.
// The raw points are often mid-street, in a building or beside a tram track, so each station is
// moved to the closest kerb spot that is clear. Checked by tests/bike-share-docks.mjs.
import { distSqToSegment, flatToXZArray, hash01, ringBounds } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { mergeGeos } from './furniture.js';

const DOCKS = 8, SPACING = 0.7;
const HALF_LEN = (DOCKS * SPACING) / 2 + 0.6; // docks + sign at one end
const HALF_DEPTH = 1;
const KERB_GAP = 0.3;
const SEARCH = 45;                            // metres a station may move
const RAIL_CLEAR = 1.7;                       // from track centreline
const ESCAPE = 22;                            // the bike must be able to get this far away
const PATHS = new Set(['footway', 'path', 'steps', 'bridleway', 'track']);
const NO_BIKE = new Set(['motorway', 'trunk', 'steps']);
const OBSTACLES = { street_lamp: 0.3, bench: 0.9, bollard: 0.2, crossing: 2, traffic_signals: 0.4, bus_stop: 1.5, catenary_mast: 0.4, waste_basket: 0.4, post_box: 0.4 };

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
      const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color }), count);
      m.castShadow = true;
      return m;
    };
    const docks = mesh(new THREE.BoxGeometry(0.18, 0.9, 0.3).translate(0, 0.45, 0), '#2f7d5b', n * DOCKS);
    const sign = mesh(new THREE.BoxGeometry(0.1, 2.4, 0.6).translate(0, 1.2, 0), '#1f5c43', n);
    const bikes = mesh(parkedBike(THREE), '#d9dcd6', n * DOCKS);
    docks.name = 'bike-share-docks'; sign.name = 'bike-share-signs'; bikes.name = 'bike-share-bikes';

    const stations = [];
    const d = new THREE.Object3D();
    let k = 0, parked = 0, unplaced = 0;
    for (let i = 0; i < n; i++) {
      const ox = flat[2 * i] / 10, oz = -flat[2 * i + 1] / 10;
      const s = place(ox, oz);
      if (!s.ok) unplaced++;
      // u = along the kerb, v = towards the street.
      const ux = Math.sin(s.heading), uz = Math.cos(s.heading), vx = Math.sin(s.facing), vz = Math.cos(s.facing);
      const put = (im, idx, along, out) => {
        const x = s.x + ux * along + vx * out, z = s.z + uz * along + vz * out;
        d.position.set(x, ctx.heightAt(x, z), z);
        d.rotation.set(0, s.facing, 0);
        d.updateMatrix();
        im.setMatrixAt(idx, d.matrix);
      };
      for (let j = 0; j < DOCKS; j++) {
        const along = (j - (DOCKS - 1) / 2) * SPACING + 0.3;
        put(docks, k++, along, -0.8);
        if (hash01(`${i}:${j}`) < 0.65) put(bikes, parked++, along, 0.1);
      }
      put(sign, i, -HALF_LEN + 0.3, -0.5);
      stations.push({ id: i, x: s.x, z: s.z, heading: s.heading, facing: s.facing, docks: DOCKS, street: s.street, moved: Math.hypot(s.x - ox, s.z - oz) });
    }
    bikes.count = parked;
    ctx.scene.add(docks, sign, bikes);
    ctx.bikeShare = { stations, meshes: { docks, sign, bikes } };
    ctx.stats.bikeShareStations = n;
    ctx.stats.bikeShareUnplaced = unplaced;
  },
};

/** Returns place(x, z) => {ok, x, z, heading (along kerb), facing (to street), street: {x, z}}. */
function createPlacer(ctx, points, segments) {
  const rails = new Grid(30), things = new Grid(10), taken = [];
  for (const s of segments) {
    if (s.t !== 'rail' || s.tu) continue;
    const xz = flatToXZArray(s.p), b = ringBounds(xz);
    rails.insert({ xz }, b.minx, b.minz, b.maxx, b.maxz);
  }
  for (const [cls, r] of Object.entries(OBSTACLES)) {
    const p = points[cls] || [];
    for (let i = 0; i < p.length; i += 2) { const x = p[i] / 10, z = -p[i + 1] / 10; things.insert({ x, z, r }, x, z, x, z); }
  }

  return function place(ox, oz) {
    // Every road around, via the filter hook (nearestRoad itself only returns one).
    const roads = new Set(), paths = new Set();
    let best = null;
    // Most stations have a good kerb close by; only widen the search for the others.
    for (const reach of [15, SEARCH]) {
      ctx.nearestRoad(ox, oz, reach + 15, (s) => { (PATHS.has(s.cls) ? paths : roads).add(s); return false; });
      best = search(ox, oz, reach, roads, roads);
      if (best && best.total <= reach) break; // nothing further out can beat it
    }
    // Paths are a last resort, for stations in parks and on Heden with no usable street in range.
    best ||= search(ox, oz, SEARCH, paths, roads);
    if (!best) return { ok: false, x: ox, z: oz, heading: 0, facing: Math.PI / 2, street: { x: ox, z: oz } };
    taken.push(best);
    return { ok: true, x: best.x, z: best.z, heading: Math.atan2(best.ux, best.uz), facing: Math.atan2(best.vx, best.vz), street: best.street };
  };

  /** Closest clear kerb spot along any of `along`, keeping off the carriageways in `roads`. */
  function search(ox, oz, reach, along, roads) {
    const spots = [];
    for (const seg of along) {
      if (NO_BIKE.has(seg.cls) || seg.bridge || seg.level) continue;
      const p = seg.xz, off = seg.width / 2 + KERB_GAP + HALF_DEPTH;
      for (let i = 0; i < p.length - 2; i += 2) {
        const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], len = Math.hypot(dx, dz);
        if (len < 0.5) continue;
        const ux = dx / len, uz = dz / len, steps = Math.ceil(len / 1.5);
        for (let s = 0; s <= steps; s++) {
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
      s.total = s.cost + clutter(s);
      if (s.total < bestCost && isClear(s, roads) && canLeave(s.street)) { best = s; bestCost = s.total; }
    }
    return best;
  }

  /** Soft cost: lamps, benches, crossings... standing in the rack. */
  function clutter(s) {
    let c = 0;
    for (const t of new Set(things.near(s.x, s.z, HALF_LEN + 2))) {
      const dx = t.x - s.x, dz = t.z - s.z;
      if (Math.abs(dx * s.ux + dz * s.uz) < HALF_LEN + t.r && Math.abs(dx * s.vx + dz * s.vz) < HALF_DEPTH + t.r) c += 6;
    }
    return c;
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

function within(x, z, p, r) {
  for (let i = 0; i < p.length - 2; i += 2) if (distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]) < r * r) return true;
  return false;
}

/** ~150-triangle bike, front wheel towards +z. */
function parkedBike(THREE) {
  // Two single-sided rings per wheel: a DoubleSide material would cost an extra shader compile at load.
  const wheel = (z) => [1, -1].map((s) => new THREE.RingGeometry(0.27, 0.34, 12, 1).rotateY((s * Math.PI) / 2).translate(0, 0.34, z));
  const tube = (len, y, z, rx) => new THREE.BoxGeometry(0.05, len, 0.05).rotateX(rx).translate(0, y, z);
  return mergeGeos(THREE, [
    ...wheel(-0.52), ...wheel(0.52),
    tube(0.95, 0.5, 0, Math.PI / 2 - 0.2), tube(0.6, 0.65, -0.3, -0.25), tube(0.75, 0.68, 0.42, -0.25),
    new THREE.BoxGeometry(0.5, 0.05, 0.05).translate(0, 1.04, 0.33),
    new THREE.BoxGeometry(0.14, 0.06, 0.26).translate(0, 0.96, -0.38),
    new THREE.BoxGeometry(0.34, 0.24, 0.26).translate(0, 0.85, 0.55),
  ]);
}
