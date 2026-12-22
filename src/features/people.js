// Pedestrians: people strolling along footways and squares, chatting in groups, waiting at stops.
//
// How it stays cheap:
//  * Only the surroundings of the player are populated (RADIUS). The city is cut into cells; a cell's
//    people are spawned when it comes into range and forgotten when it leaves.
//  * Everybody is drawn with two instanced draw calls (detailed + distant body, plus one shadow pass).
//    Limbs move in the vertex shader; the CPU only moves one point per group along a path graph.
//  * The path graph is built in small slices after the game is ready, so loading doesn't wait for it.
//  * They wait for trams (ctx.trams, if there), hurry off the track and step aside for the bike.
//  * Leg phase is driven by distance walked, so feet don't slide.
// Density follows the number of shops/cafés/offices nearby (`places`), so Avenyn is busy and Hisingen is calm.
import { flatToXZArray, pointInRing, ringBounds, distSqToSegment, rng } from '../core/geo.js';
import { Grid } from '../core/spatial.js';

const RADIUS = 190, KEEP = 60;       // spawn radius; extra distance before people are dropped (m)
const CELL = 40;                     // population cell (m)
const NEAR = 30;                     // detailed body + shadow within this distance (m)
const MAX_PEOPLE = 1400;
const HIDE_ABOVE = 450;              // fly-over height where people are smaller than a pixel
const STRIDE = 1.42, SWING = 0.42;   // metres per walk cycle; leg swing (rad) that matches it

// Path classes people use: [density multiplier, usable half width in m].
const WALK = { footway: [1, 0.8], pedestrian: [2.2, 2.2], living_street: [1.2, 2.2], path: [0.6, 0.6], steps: [0.6, 0.7] };
const QUIET = new Set(['parking', 'taxi_or_ride_share_service', 'storage_facility', 'home_service', 'automotive_service', 'building_or_construction_service', '']);
const LIVELY = /restaurant|eatery|cafe|coffee|bar$|store|shopping|station|theat|museum/;

const TOPS = ['#1f2226', '#1f2226', '#26324a', '#26324a', '#4a4f57', '#7d8288', '#b9a888', '#8a7a5c', '#3d5240', '#8c4a2f', '#c79a3a', '#6b2733', '#7fa0b8', '#dcd8cf', '#e0b62c', '#a33b34', '#4f7a78'];
const LEGS = ['#1c1d21', '#1c1d21', '#2b3a55', '#2b3a55', '#3f5678', '#54575c', '#8d7f66', '#3a332d'];
const SKINS = ['#f0c9ae', '#f0c9ae', '#e6b795', '#e6b795', '#d3a07a', '#a8744f', '#7a4f35', '#573726'];
const HAIRS = ['#d9b777', '#c79f5c', '#a57c48', '#6d4a2f', '#4a3323', '#2a1f1a', '#191615', '#a9a6a0', '#9c4f2a'];
const F_LONG = 1, F_COAT = 2, F_PACK = 4, F_HAT = 8, F_UMBRELLA = 16, F_RUG = 32; // umbrellas open when it rains; a rug has no person on it
// Share of the full crowd that is out, by hour of the day.
const OUT = [[0, 0.22], [3, 0.05], [5, 0.05], [7, 0.45], [9, 0.75], [11, 1], [20, 1], [22, 0.6], [24, 0.22]];
const POSE_NONE = 0, POSE_PHONE = 1, POSE_TALK = 2, POSE_KNEES = 3, POSE_LOUNGE = 4, POSE_BENCH = 5; // from 3 on: sitting
const PARKS = new Set(['park', 'garden', 'village_green']);
const LAWN = 0.9;                    // groups sitting on the grass per 40 m cell of park, at noon
const SPORTY = ['#d9482b', '#e0b62c', '#2f8fc4', '#3fa36b', '#1f2226', '#e8e6e0', '#c23b78'];

export default {
  name: 'people',
  order: 1, // init only sets things up (needs no other feature); early, while a frame between features is still cheap
  async init(ctx) {
    const { THREE } = ctx;
    let segments, places, landuse, stops, walkSegs; // filled in below, once downloaded
    const rand = rng(1621); // the year Gothenburg was founded
    const between = (a, b) => a + (b - a) * rand();
    const pick = (a) => a[(rand() * a.length) | 0];

    // Trams and cars join ctx.blockedAt as moving colliders. To people only what stays put is solid:
    // a passing car must not close a footpath for good. (Vehicles: see zoneAt.)
    const solidAt = (x, z) => { const hit = ctx.blockedAt(x, z); return hit && hit.kind !== 'tram' && hit.kind !== 'vehicle' ? hit : null; };

    // ---------- How busy is it here? (people per metre of footway)
    const busy = new Map(), green = new Set(); // green: cells in a park
    const bkey = (ix, iz) => (ix + 500) * 1000 + iz + 500;
    function indexPlaces() { for (const [px, py, cat] of places) {
      if (QUIET.has(cat)) continue;
      const k = bkey(Math.floor(px / 10 / CELL), Math.floor(-py / 10 / CELL));
      busy.set(k, (busy.get(k) || 0) + (LIVELY.test(cat) ? 1.3 : 0.6));
    } }
    function density(x, z) {
      const ix = Math.floor(x / CELL), iz = Math.floor(z / CELL);
      let n = 0;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) n += busy.get(bkey(ix + i, iz + j)) || 0;
      return Math.min(0.2, (green.has(bkey(ix, iz)) ? 0.022 : 0.004) + 0.0032 * n);
    }

    // ---------- Population cells: each holds the paths, squares and stops that spawn people in it.
    const cells = new Map();
    function cellAt(x, z) {
      const ix = Math.floor(x / CELL), iz = Math.floor(z / CELL), k = bkey(ix, iz);
      let c = cells.get(k);
      if (!c) cells.set(k, (c = { x: (ix + 0.5) * CELL, z: (iz + 0.5) * CELL, items: [], pop: 0, active: false }));
      return c;
    }

    // ---------- Path graph. Segments are split where they share a vertex with another one.
    const isWalk = (s) => s.t === 'road' && WALK[s.c] && !s.tu && !(s.lv < 0);
    const uses = new Map();
    const vkey = (p, i) => (p[i] + 50000) * 100000 + p[i + 1] + 50000;
    function countUses(s) {
      const p = s.p, last = p.length - 2;
      for (let i = 0; i <= last; i += 2) {
        const k = vkey(p, i);
        uses.set(k, (uses.get(k) || 0) + (i === 0 || i === last ? 2 : 1));
      }
    }
    const nodes = new Map();
    const nodeAt = (k) => { let n = nodes.get(k); if (!n) nodes.set(k, (n = [])); return n; };
    function addPath(s) {
      const p = s.p, [mult, hw] = WALK[s.c];
      let from = 0, run = 0;
      for (let i = 2; i < p.length; i += 2) {
        run += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) / 10;
        if (i < p.length - 2 && uses.get(vkey(p, i)) < 2 && run < CELL) continue;
        if (run > 0.3) {
          const xz = flatToXZArray(p.slice(from, i + 2)), n = xz.length / 2;
          const cum = new Float32Array(n);
          for (let j = 1; j < n; j++) cum[j] = cum[j - 1] + Math.hypot(xz[2 * j] - xz[2 * j - 2], xz[2 * j + 1] - xz[2 * j - 1]);
          const m = (n >> 1) * 2, mx = n === 2 ? (xz[0] + xz[2]) / 2 : xz[m], mz = n === 2 ? (xz[1] + xz[3]) / 2 : xz[m + 1];
          const d = density(mx, mz) * mult;
          const e = { kind: 'path', xz, cum, len: cum[n - 1], w: d, pop: d * cum[n - 1], hw, y: s.br ? 0.35 : 0.1,
            cross: s.sc === 'crosswalk', a: nodeAt(vkey(p, from)), b: nodeAt(vkey(p, i)), open: null };
          e.a.push(e); e.b.push(e);
          const c = cellAt(mx, mz);
          c.items.push(e); c.pop += e.pop;
        }
        from = i; run = 0;
      }
    }
    // Paths that run through buildings (arcades, indoor malls) are closed. Checked on first use.
    function isOpen(e) {
      if (e.open !== null) return e.open;
      e.open = true;
      const p = e.xz;
      for (let i = 0; i < p.length - 2 && e.open; i += 2) {
        const n = Math.max(1, Math.ceil((e.cum[i / 2 + 1] - e.cum[i / 2]) / 3));
        for (let k = 0; k <= n; k++) {
          const t = k / n;
          if (solidAt(p[i] + (p[i + 2] - p[i]) * t, p[i + 1] + (p[i + 3] - p[i + 1]) * t)) { e.open = false; break; }
        }
      }
      return e.open;
    }

    // ---------- Squares and stops.
    function addPlaza(l) {
      const rings = l.r.map(flatToXZArray), o = rings[0], b = ringBounds(o);
      let area = 0;
      for (let i = 0, j = o.length - 2; i < o.length; j = i, i += 2) area += (o[j] * o[i + 1] - o[i] * o[j + 1]) / 2;
      const x = (b.minx + b.maxx) / 2, z = (b.minz + b.maxz) / 2;
      const pop = Math.min(50, Math.abs(area) * 0.07 * density(x, z));
      const c = cellAt(x, z);
      c.items.push({ kind: 'plaza', rings, b, pop }); c.pop += pop;
    }
    // Parks: fuller paths, and people sitting on the grass.
    function addPark(l) {
      const rings = l.r.map(flatToXZArray), b = ringBounds(rings[0]);
      for (let ix = Math.floor(b.minx / CELL); ix * CELL < b.maxx; ix++) for (let iz = Math.floor(b.minz / CELL); iz * CELL < b.maxz; iz++) {
        const x = (ix + 0.5) * CELL, z = (iz + 0.5) * CELL, k = bkey(ix, iz);
        if (green.has(k) || !inPlaza({ rings }, x, z)) continue;
        green.add(k);
        const c = cellAt(x, z);
        c.items.push({ kind: 'lawn', rings, x, z, pop: LAWN }); c.pop += LAWN;
      }
    }
    // Trees are planted after the start; nobody sits down before that.
    let trunks = null;
    const lawnsWaiting = [];
    function* indexTrunks(list) {
      const map = new Map();
      for (let i = 0; i < list.length; i++) {
        const t = list[i], k = bkey(Math.floor(t.x / CELL), Math.floor(t.z / CELL)), l = map.get(k);
        if (l) l.push(t); else map.set(k, [t]);
        if (i % 4000 === 3999) yield;
      }
      trunks = map;
    }
    /** Is there a trunk within r metres? r must be less than CELL. */
    function nearTrunk(x, z, r) {
      for (let ix = Math.floor((x - r) / CELL); ix <= Math.floor((x + r) / CELL); ix++) for (let iz = Math.floor((z - r) / CELL); iz <= Math.floor((z + r) / CELL); iz++) {
        if (trunks.get(bkey(ix, iz))?.some((t) => Math.hypot(t.x - x, t.z - z) < r)) return true;
      }
      return false;
    }
    /** A bit of open, level grass with room for a rug, or null. */
    function lawnPoint(it) {
      for (let t = 0; t < 6; t++) {
        const x = it.x + between(-0.5, 0.5) * CELL, z = it.z + between(-0.5, 0.5) * CELL, y = ctx.heightAt(x, z);
        if (!inPlaza(it, x, z) || ctx.nearestRoad(x, z, 5) || nearTrunk(x, z, 2.2)) continue;
        if ([[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].some(([i, j]) => solidAt(x + i, z + j) || Math.abs(ctx.heightAt(x + i, z + j) - y) > 0.15)) continue;
        return [x, z];
      }
      return null;
    }
    function addStop(i) {
      const x = stops[i] / 10, z = -stops[i + 1] / 10, pop = 0.6 + density(x, z) * 22;
      const c = cellAt(x, z);
      c.items.push({ kind: 'stop', x, z, pop }); c.pop += pop;
    }
    const rails = new Grid(30);
    function addRail(s) {
      const p = flatToXZArray(s.p);
      for (let i = 0; i < p.length - 2; i += 2) {
        const r = p.subarray(i, i + 4), b = ringBounds(r);
        rails.insert(r, b.minx - 2, b.minz - 2, b.maxx + 2, b.maxz + 2);
      }
    }
    // Street lamps light up whoever walks past at night.
    const LAMP_CELL = 9, lampCells = new Map();
    const lkey = (ix, iz) => (ix + 5000) * 20000 + iz + 5000;
    /** heads: x, y, z of every light, worked out by furniture.js after the start. */
    function* indexLamps(heads) {
      for (let i = 0; i < heads.length; i += 3) {
        const x = heads[i], z = heads[i + 2], k = lkey(Math.floor(x / LAMP_CELL), Math.floor(z / LAMP_CELL)), l = lampCells.get(k);
        if (l) l.push(x, z); else lampCells.set(k, [x, z]);
        if (i % 9000 === 8997) yield;
      }
    }
    // Benches are taken from the scene: furniture.js moves them beside the path, and builds them tile by tile.
    const benchMeshes = new WeakSet();
    let furniture = null;
    function findBenches(fx, fz) {
      furniture ||= ctx.scene.getObjectByName('furniture');
      for (const m of furniture?.children || []) {
        if (!m.isInstancedMesh || !m.instanceColor || benchMeshes.has(m)) continue; // only benches are painted
        benchMeshes.add(m);
        const a = m.instanceMatrix.array;
        for (let o = 0; o < m.instanceMatrix.count * 16; o += 16) {
          const x = a[o + 12], z = a[o + 14], c = cellAt(x, z), pop = Math.min(0.6, 0.12 + density(x, z) * 8);
          const it = { kind: 'bench', x, z, h: Math.atan2(a[o + 8], a[o + 10]), pop };
          c.items.push(it); c.pop += pop;
          if (c.active && Math.hypot(x - fx, z - fz) < RADIUS && rand() < pop) spawnOn(it);
        }
      }
    }
    function findLamp(g) {
      const ix = Math.floor(g.x / LAMP_CELL), iz = Math.floor(g.z / LAMP_CELL);
      let best = 1e9;
      g.lx = g.lz = 1e6;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const l = lampCells.get(lkey(ix + i, iz + j));
        if (l) for (let k = 0; k < l.length; k += 2) {
          const d = (l[k] - g.x) ** 2 + (l[k + 1] - g.z) ** 2;
          if (d < best) { best = d; g.lx = l[k]; g.lz = l[k + 1]; }
        }
      }
    }
    /** Index the city a bit at a time; the caller decides when to take a break. */
    function* buildIndex() {
      walkSegs = segments.filter(isWalk);
      indexPlaces(); yield;
      for (const l of landuse) if (PARKS.has(l.c)) { addPark(l); yield; }
      for (const s of segments) if (s.t === 'rail' && !s.tu) addRail(s);
      yield;
      for (let i = 0; i < stops.length; i += 2) addStop(i);
      for (const l of landuse) if (l.c === 'plaza' || l.c === 'pedestrian') addPlaza(l);
      yield;
      for (let i = 0; i < walkSegs.length; i++) { countUses(walkSegs[i]); if (i % 200 === 199) yield; }
      for (let i = 0; i < walkSegs.length; i++) { addPath(walkSegs[i]); if (i % 100 === 99) yield; }
    }
    let indexing = null, indexed = false;
    // Not awaited: the city can open before its people are out of bed.
    Promise.all(['roads', 'places', 'landuse', 'furniture'].map((l) => ctx.load(l))).then(([r, p, l, f]) => {
      segments = r.segments; places = p.places; landuse = l.landuse; stops = f.points.bus_stop || [];
      indexing = buildIndex();
    }).catch((err) => console.error('[feature people]', err));
    const carRoad = (s) => !WALK[s.cls] && s.cls !== 'cycleway' && s.level >= 0;
    /** Is this a bad spot to stand still: in a building, on tram tracks or in the carriageway? */
    function badSpot(x, z) {
      if (solidAt(x, z)) return true;
      for (const r of rails.at(x, z)) if (distSqToSegment(x, z, r[0], r[1], r[2], r[3]) < 1.8 * 1.8) return true;
      const road = ctx.nearestRoad(x, z, 7, carRoad);
      return !!road && road.dist < road.seg.width / 2 + 0.3;
    }
    /** Room for a chat circle: nothing solid within arm's length either. */
    const cramped = (x, z) => badSpot(x, z) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => solidAt(x + i, z + j));
    const inPlaza = (it, x, z) => pointInRing(x, z, it.rings[0]) && !it.rings.slice(1).some((r) => pointInRing(x, z, r));
    function plazaPoint(it, standing) {
      for (let t = 0; t < 12; t++) {
        const x = between(it.b.minx, it.b.maxx), z = between(it.b.minz, it.b.maxz);
        if (inPlaza(it, x, z) && !(standing ? cramped(x, z) : solidAt(x, z))) return [x, z];
      }
      return null;
    }

    // ---------- People. A group (1–4 people) moves as one; members keep an offset from it.
    const uniforms = { uTime: { value: 0 }, uWet: { value: 0 }, uNight: ctx.sky?.uniforms.night || { value: 0 } };
    const color = new THREE.Color();
    const packed = (hex, vary) => {
      color.set(hex);
      const k = 1 + (rand() - 0.5) * vary, hexInt = color.getHex(THREE.SRGBColorSpace);
      const ch = (sh) => Math.min(255, Math.round(((hexInt >> sh) & 255) * k));
      return ch(16) * 65536 + ch(8) * 256 + ch(0);
    };
    function person(side, back, yaw, pose = POSE_NONE, child = false) {
      const size = child ? between(0.6, 0.78) : between(0.92, 1.07);
      const flags = (rand() < 0.42 ? F_LONG : 0) | (!child && rand() < 0.3 ? F_COAT : 0) | (rand() < 0.27 ? F_PACK : 0) | (rand() < 0.17 ? F_HAT : 0) | (!child && side <= 0 && rand() < 0.6 ? F_UMBRELLA : 0);
      return { side, back, yaw, pose, size, flags, head: child ? 1.22 : 1, girth: between(0.9, 1.18), seed: rand() * 100,
        top: packed(pick(TOPS), 0.3), leg: packed(pick(LEGS), 0.3), skin: packed(pick(SKINS), 0.1), hair: packed(pick(HAIRS), 0.25) };
    }
    let groups = [], count = 0, nextId = 0;
    function addGroup(g) {
      if (count + g.members.length > MAX_PEOPLE) return;
      groups.push(Object.assign({ id: nextId++, h: rand() * Math.PI * 2, phase: rand() * 7, v: 0, speed: 0, pause: 0, px: 0, pz: 0, ax: 0, az: 0, room: g.members.length < 2 ? 0.4 : g.mode === 'stand' ? 0.95 : 0.65, shrink: 1, fresh: true, rank: rand(), shown: 0, lx: 1e6, lz: 1e6 }, g));
      count += g.members.length;
    }
    function company() {
      const r = rand();
      if (r < 0.66) return [person(0, 0, 0, rand() < 0.12 ? POSE_PHONE : POSE_NONE)];
      if (r < 0.9) return [person(-0.34, 0, 0), person(0.34, between(-0.12, 0.12), 0)];
      if (r < 0.97) return [person(-0.32, 0, 0), person(0.3, 0.05, 0, POSE_NONE, true)];
      return [person(-0.36, 0, 0), person(0.36, 0.05, 0), person(0, 0.95, 0)];
    }
    function circle(n) {
      const a0 = rand() * 6.28, r = 0.42 + n * 0.09, out = [];
      for (let i = 0; i < n; i++) {
        const a = a0 + (i / n) * Math.PI * 2 + between(-0.2, 0.2), side = Math.cos(a) * r, back = Math.sin(a) * r;
        out.push(person(side, back, Math.atan2(side, back), rand() < 0.65 ? POSE_TALK : POSE_NONE));
      }
      return out;
    }
    /** One to four people on the grass: alone or side by side, or in a ring around the rug. */
    function picnic() {
      const n = rand() < 0.3 ? 1 : rand() < 0.6 ? 2 : rand() < 0.6 ? 3 : 4, out = [];
      const a0 = rand() * 6.28;
      for (let i = 0; i < n; i++) {
        const pose = n < 3 && rand() < 0.6 ? POSE_LOUNGE : POSE_KNEES;
        if (n < 3) out.push(person(n === 1 ? 0 : i ? 0.42 : -0.42, 0.45, between(-0.2, 0.2), pose));
        else {
          const a = a0 + (i / n) * Math.PI * 2 + between(-0.15, 0.15), side = Math.cos(a) * 0.95, back = Math.sin(a) * 0.95;
          out.push(person(side, back, Math.atan2(side, back), pose));
        }
      }
      for (const p of out) p.flags &= ~(F_COAT | F_PACK | F_UMBRELLA);
      return out;
    }
    function jogger() {
      const p = person(0, 0, 0);
      p.flags &= F_LONG | F_HAT; p.top = packed(pick(SPORTY), 0.2); p.girth = between(0.88, 1);
      return [p];
    }
    const pace = (members) => (members.length > 1 ? between(0.95, 1.25) : between(1.1, 1.65));

    function spawnOn(it) {
      if (it.kind === 'path') {
        if (!isOpen(it)) return;
        const run = rand() < (green.has(bkey(Math.floor(it.xz[0] / CELL), Math.floor(it.xz[1] / CELL))) ? 0.14 : 0.012);
        const members = run ? jogger() : company();
        addGroup({ mode: 'path', run, e: it, s: rand() * it.len, i: 0, dir: rand() < 0.5 ? 1 : -1, lane: between(-0.25, 1), members, speed: run ? between(2.4, 3.3) : pace(members), y: it.y });
      } else if (it.kind === 'plaza') {
        const standing = rand() < 0.55, p = plazaPoint(it, standing);
        if (!p) return;
        if (standing) addGroup({ mode: 'stand', x: p[0], z: p[1], y: 0.05, members: rand() < 0.3 ? [person(0, 0, 0, POSE_PHONE)] : circle(rand() < 0.6 ? 2 : rand() < 0.7 ? 3 : 4) });
        else { const members = company(); addGroup({ mode: 'roam', it, x: p[0], z: p[1], tx: p[0], tz: p[1], y: 0.05, members, speed: pace(members) }); }
      } else if (it.kind === 'bench') {
        if (solidAt(it.x, it.z) || solidAt(it.x + Math.sin(it.h) * 0.5, it.z + Math.cos(it.h) * 0.5)) return;
        const two = rand() < 0.4, side = between(0.3, 0.5) * (rand() < 0.5 ? 1 : -1);
        const members = [person(side, 0, between(-0.15, 0.15), POSE_BENCH)];
        if (two) members.push(person(-side, 0, between(-0.15, 0.15), POSE_BENCH));
        for (const p of members) p.flags &= ~(F_COAT | F_PACK | F_UMBRELLA);
        const x = it.x - Math.sin(it.h) * 0.03, z = it.z - Math.cos(it.h) * 0.03;
        addGroup({ mode: 'sit', x, z, hx: x, hz: z, h: it.h, y: 0, up: 0, rug: null, members });
      } else if (it.kind === 'lawn') {
        if (!trunks) { lawnsWaiting.push(it); return; }
        const p = lawnPoint(it);
        if (!p) return;
        const members = picnic(), rug = members.length > 1 || rand() < 0.4 ? person(0, 0, 0) : null;
        if (rug) Object.assign(rug, { flags: F_RUG, size: 1, girth: members.length > 2 ? 1.15 : 1 });
        addGroup({ mode: 'sit', x: p[0], z: p[1], hx: p[0], hz: p[1], y: 0.02, up: 0, rug, members });
      } else {
        for (let t = 0; t < 5; t++) {
          const x = it.x + between(-3, 3), z = it.z + between(-3, 3);
          if (badSpot(x, z)) continue;
          const r = ctx.nearestRoad(x, z, 15, carRoad);
          addGroup({ mode: 'stand', waiting: true, x, z, y: 0.1, h: (r ? Math.atan2(r.x - x, r.z - z) : rand() * 6.28) + between(-0.5, 0.5), members: [person(0, 0, 0, rand() < 0.5 ? POSE_PHONE : POSE_NONE)] });
          return;
        }
      }
    }
    // Who is out depends on the hour and the weather: a group stays in while its rank is above the share.
    let share = 1, shareStanding = 1, shareSitting = 1, wet = false;
    ctx.sky?.onChange((sky) => {
      const i = Math.max(1, OUT.findIndex(([h]) => h >= sky.time)), [h0, v0] = OUT[i - 1], [h1, v1] = OUT[i];
      wet = sky.rain > 0;
      share = (v0 + ((v1 - v0) * (sky.time - h0)) / (h1 - h0)) * (wet ? 0.65 : 1);
      shareStanding = share * (wet ? 0.35 : 1); // nobody stands around chatting in the rain
      shareSitting = wet ? 0 : share * share;   // nor sits on wet grass, and few do at night
      uniforms.uWet.value = wet ? 1 : 0;
    });
    const isOut = (g) => g.rank < (g.mode === 'sit' ? shareSitting : g.mode === 'stand' && !g.waiting ? shareStanding : share);

    const GROUP_SIZE = 1.4;
    function populate(cell) {
      for (const it of cell.items) {
        const n = it.pop / (it.kind !== 'path' && it.kind !== 'plaza' ? 1 : GROUP_SIZE);
        for (let k = Math.floor(n + rand()); k > 0; k--) spawnOn(it);
      }
    }

    // ---------- Keep the surroundings populated.
    let active = [], since = 1e9; // since: seconds since the last refresh
    const reach = Math.ceil((RADIUS + CELL) / CELL);
    function refresh(fx, fz) {
      active = active.filter((c) => (c.active = Math.hypot(c.x - fx, c.z - fz) < RADIUS + KEEP));
      const kept = [];
      count = 0;
      for (const g of groups) if (Math.hypot(g.x - fx, g.z - fz) < RADIUS + KEEP || g.fresh) { kept.push(g); count += g.members.length; }
      groups = kept;
      const cx = Math.floor(fx / CELL), cz = Math.floor(fz / CELL), until = performance.now() + 5;
      for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) {
        const c = cells.get(bkey(cx + i, cz + j));
        if (!c || c.active || Math.hypot(c.x - fx, c.z - fz) > RADIUS) continue;
        if (performance.now() > until) { since = 1e9; return; } // the rest in the next frame
        c.active = true; active.push(c); populate(c);
      }
      // People wander off over the edge; let as many arrive there, far enough away not to be noticed.
      let want = 0;
      for (const c of active) want += c.pop;
      for (let t = 0; t < 12 && count < want * 0.85; t++) {
        const c = pick(active);
        if (c.items.length && Math.hypot(c.x - fx, c.z - fz) > RADIUS * 0.75) {
          const it = pick(c.items);
          if (it.kind === 'path' && rand() < it.w * 6) spawnOn(it);
        }
      }
    }

    // ---------- Walking.
    // At a junction the next path is picked in proportion to how busy it is, which keeps the crowd
    // where the density map wants it instead of letting it diffuse into the side streets.
    function nextEdge(g) {
      const e = g.e, node = g.dir > 0 ? e.b : e.a;
      let sum = 0, choice = null;
      for (const o of node) {
        if (o === e || !isOpen(o)) continue;
        sum += o.w;
        if (rand() * sum < o.w) choice = o;
      }
      if (!choice) { g.dir = -g.dir; g.s = Math.max(0, Math.min(e.len, g.s)); return; }
      const over = g.dir > 0 ? g.s - e.len : -g.s;
      g.e = choice; g.dir = choice.a === node ? 1 : -1;
      g.s = g.dir > 0 ? Math.min(over, choice.len) : Math.max(0, choice.len - over);
      g.i = g.dir > 0 ? 0 : choice.cum.length - 2;
      g.y = choice.y;
    }
    const turnTo = (h, want, k) => h + Math.atan2(Math.sin(want - h), Math.cos(want - h)) * k;

    // Personal space: every few frames groups that are too close, or will be in a moment, drift apart
    // (ax, az = where to). Looking ahead lets people who meet head-on pass each other on the right.
    const AHEAD = 1.4, HASH = 3; // s, m
    const crowdHash = new Map();
    const hkey = (ix, iz) => (ix + 5000) * 10000 + iz + 5000;
    function keepApart() {
      crowdHash.clear();
      for (const g of groups) {
        if (g.fresh || !isOut(g)) continue; // fresh: has no position yet
        g.ux = Math.sin(g.h); g.uz = Math.cos(g.h);
        const k = hkey(Math.floor(g.x / HASH), Math.floor(g.z / HASH)), l = crowdHash.get(k);
        if (l) l.push(g); else crowdHash.set(k, [g]);
      }
      for (const g of groups) {
        if (g.fresh || g.mode === 'sit' || !isOut(g)) continue;
        const ix = Math.floor(g.x / HASH), iz = Math.floor(g.z / HASH);
        let sx = 0, sz = 0;
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
          const l = crowdHash.get(hkey(ix + i, iz + j));
          if (l) for (const o of l) {
            if (o === g) continue;
            const room = g.room + o.room, rx = g.x - o.x, rz = g.z - o.z;
            const wx = g.ux * g.v - o.ux * o.v, wz = g.uz * g.v - o.uz * o.v, w2 = wx * wx + wz * wz;
            // Separation at the closest moment within the next AHEAD seconds.
            const t = w2 > 0.01 ? Math.max(0, Math.min(AHEAD, -(rx * wx + rz * wz) / w2)) : 0;
            let dx = rx + wx * t, dz = rz + wz * t, d = Math.hypot(dx, dz);
            const gap = room - d;
            if (gap <= 0) continue;
            if (t > 0 && g.v > 0.1 && g.ux * o.ux + g.uz * o.uz < -0.5 && d < 0.3) { dx = -g.uz; dz = g.ux; d = 1; } // head-on: keep right
            else if (d < 0.05) { dx = g.id > o.id ? 1 : -1; dz = 0; d = 1; }
            const share = g.v < 0.1 && o.v > 0.1 ? 0.15 : o.v < 0.1 && g.v > 0.1 ? 0.9 : 0.6; // whoever is walking goes around
            sx += (dx / d) * gap * share; sz += (dz / d) * gap * share;
          }
        }
        if (sx || sz) {
          let x = g.px + sx, z = g.pz + sz;
          const m = Math.hypot(x, z);
          if (m > 1.3) { x *= 1.3 / m; z *= 1.3 / m; }
          const ok = !solidAt(g.x - g.px + x * 1.3, g.z - g.pz + z * 1.3);
          g.ax = ok ? x : 0; g.az = ok ? z : 0;
        } else { g.ax *= 0.93; g.az *= 0.93; }
      }
    }

    // Trams and cars: a zone is a vehicle, or the stretch a moving one is about to cover.
    const TRAM_ROOM = 2.15; // from the track's centre line to where people keep clear
    const ZONE_CELL = 12, zoneGrid = new Map(); // cell -> { at: when it was filled, l: zones }
    const zones = [];
    let zoneCount = 0, zonesAt = 0;
    function addZone(x, z, dx, dz, half, room, ahead) {
      const o = zones[zoneCount] || (zones[zoneCount] = {});
      zoneCount++;
      o.x = x; o.z = z; o.dx = dx; o.dz = dz; o.half = half; o.room = room; o.ahead = ahead;
      const ex = Math.abs(dx) * half + Math.abs(dz) * room, ez = Math.abs(dz) * half + Math.abs(dx) * room;
      for (let ix = Math.floor((x - ex) / ZONE_CELL); ix <= Math.floor((x + ex) / ZONE_CELL); ix++) for (let iz = Math.floor((z - ez) / ZONE_CELL); iz <= Math.floor((z + ez) / ZONE_CELL); iz++) {
        const k = lkey(ix, iz);
        let c = zoneGrid.get(k);
        if (!c) zoneGrid.set(k, (c = { at: 0, l: [] }));
        if (c.at !== zonesAt) { c.at = zonesAt; c.l.length = 0; }
        c.l.push(o);
      }
    }
    function findVehicles(fx, fz) {
      zoneCount = 0; zonesAt = frame;
      if (zoneGrid.size > 4000) zoneGrid.clear();
      const far = (o) => Math.hypot(o.x - fx, o.z - fz) > RADIUS + KEEP;
      for (const t of ctx.trams?.list || []) {
        if (t.state === 'away' || far(t)) continue;
        t.cars.forEach((c, i) => {
          if (!c.visible || c.depth > 2) return;
          addZone(c.x, c.z, c.dx, c.dz, 5.6, TRAM_ROOM, false);
          if (i > 0) return;
          const l = (1.5 + t.speed * 2.5) / 2; // 2.5 s of travel
          addZone(c.x + c.dx * (5.6 + l), c.z + c.dz * (5.6 + l), c.dx, c.dz, l, TRAM_ROOM, true);
        });
      }
      for (const v of ctx.traffic?.vehicles || []) {
        if (v.gone || v.heading === null || far(v)) continue;
        const dx = Math.sin(v.heading), dz = Math.cos(v.heading), half = v.type.length / 2 + 0.2, room = v.type.width / 2 + 0.4;
        addZone(v.x, v.z, dx, dz, half, room, false);
        if (v.speed < 0.3) continue; // standing still: walk past in front of it
        const l = (0.5 + v.speed * 2.2) / 2;
        addZone(v.x + dx * (half + l), v.z + dz * (half + l), dx, dz, l, room, true);
      }
    }
    function zoneAt(x, z) {
      const c = zoneGrid.get(lkey(Math.floor(x / ZONE_CELL), Math.floor(z / ZONE_CELL)));
      if (!c || c.at !== zonesAt) return null;
      let found = null;
      for (const o of c.l) {
        const rx = x - o.x, rz = z - o.z;
        if (Math.abs(rx * o.dx + rz * o.dz) < o.half && Math.abs(rx * o.dz - rz * o.dx) < o.room) {
          if (!o.ahead) return o;
          found = o;
        }
      }
      return found;
    }

    let frame = 0;
    const bike = { on: false, x: 0, z: 0, fx: 0, fz: 0, reach: 0 };
    function step(g, dt) {
      let go = g.pause > 0 ? 0 : wet && !g.run ? g.speed * 1.15 : g.speed, zone = null;
      if (zoneCount && !g.fresh) {
        const ux = Math.sin(g.h), uz = Math.cos(g.h);
        zone = zoneAt(g.x, g.z);
        if (zone) {
          // Caught in its way: finish crossing quickly, or (walking along it, standing) step off sideways below.
          if (zone.ahead && go && Math.abs(ux * zone.dz - uz * zone.dx) > 0.5) { go = Math.max(2.6, g.speed); zone = null; }
        } else if (go && zoneAt(g.x + ux * (0.6 + g.v * 0.4), g.z + uz * (0.6 + g.v * 0.4))) go = 0; // let it pass
      }
      if (g.pause > 0) g.pause -= dt;
      g.v += (go - g.v) * Math.min(1, dt * 4);
      let tx = g.x, tz = g.z;
      const check = g.fresh || (frame + g.id) % 12 === 0;
      if (g.mode === 'path') {
        g.s += g.dir * g.v * dt;
        if (g.s < 0 || g.s > g.e.len) nextEdge(g);
        const { xz, cum } = g.e;
        while (g.i < cum.length - 2 && g.s > cum[g.i + 1]) g.i++;
        while (g.i > 0 && g.s < cum[g.i]) g.i--;
        const j = 2 * g.i, l = cum[g.i + 1] - cum[g.i] || 1, t = (g.s - cum[g.i]) / l;
        const ux = ((xz[j + 2] - xz[j]) / l) * g.dir, uz = ((xz[j + 3] - xz[j + 1]) / l) * g.dir;
        const cx = xz[j] + (xz[j + 2] - xz[j]) * t, cz = xz[j + 1] + (xz[j + 3] - xz[j + 1]) * t;
        const lat = g.lane * g.e.hw; // keep to the right, like (most) people do
        if (check) {
          const body = g.members.length > 1 ? 0.7 : 0.35, wide = lat + body, left = lat - body;
          g.squeeze = !!(solidAt(cx + ux - uz * wide, cz + uz + ux * wide) || solidAt(cx + ux - uz * left, cz + uz + ux * left));
          if (g.fresh && g.squeeze) g.shrink = 0;
          if (!g.fresh && !g.run && !g.e.cross && rand() < 0.0012 && !badSpot(cx, cz)) g.pause = between(3, 10);
        }
        g.shrink += ((g.squeeze ? 0 : 1) - g.shrink) * Math.min(1, dt * 3);
        tx = cx - uz * lat * g.shrink; tz = cz + ux * lat * g.shrink;
        const want = Math.atan2(ux, uz);
        g.h = g.fresh ? want : turnTo(g.h, want, Math.min(1, dt * 5));
      } else if (g.mode === 'roam') {
        const dx = g.tx - g.x + g.px, dz = g.tz - g.z + g.pz, d = Math.hypot(dx, dz);
        if (d < 0.6) {
          if (rand() < 0.35 && !badSpot(g.x, g.z)) g.pause = between(3, 15);
          const p = plazaPoint(g.it, false);
          if (p) {
            let ok = true;
            const n = Math.ceil(Math.hypot(p[0] - g.x, p[1] - g.z) / 3);
            for (let k = 1; k < n && ok; k++) {
              const x = g.x + ((p[0] - g.x) * k) / n, z = g.z + ((p[1] - g.z) * k) / n;
              ok = inPlaza(g.it, x, z) && !solidAt(x, z);
            }
            if (ok) { g.tx = p[0]; g.tz = p[1]; } else if (!(g.pause > 0)) g.pause = 0.5;
          }
        } else {
          g.h = turnTo(g.h, Math.atan2(dx, dz), Math.min(1, dt * 4));
          tx = g.x - g.px + (dx / d) * g.v * dt; tz = g.z - g.pz + (dz / d) * g.v * dt;
        }
        if (d < 0.6) { tx = g.x - g.px; tz = g.z - g.pz; }
      } else { tx = g.x - g.px; tz = g.z - g.pz; }

      // Step aside for the bike.
      let flee = false, wx = g.ax, wz = g.az, quick = 2.5;
      if (bike.on) {
        const rx = g.x - bike.x, rz = g.z - bike.z, ahead = rx * bike.fx + rz * bike.fz;
        if (ahead > -0.8 && ahead < bike.reach) {
          const right = -rx * bike.fz + rz * bike.fx, room = g.members.length > 1 ? 1.7 : 1.3;
          if (Math.abs(right) < room) {
            let sign = right < 0 ? -1 : 1;
            const base = (tx - bike.x) * -bike.fz + (tz - bike.z) * bike.fx;
            let push = sign * room - base;
            if (solidAt(tx - bike.fz * push, tz + bike.fx * push)) push = -sign * room - base;
            flee = true; wx = -bike.fz * push; wz = bike.fx * push; quick = 5;
          }
        }
      }
      if (zone) {
        const lat = (g.x - zone.x) * zone.dz - (g.z - zone.z) * zone.dx, base = (tx - zone.x) * zone.dz - (tz - zone.z) * zone.dx;
        let push = (lat < 0 ? -1 : 1) * (zone.room + 0.15) - base;
        if (solidAt(tx + zone.dz * push, tz - zone.dx * push)) push = -push - 2 * base;
        wx = zone.dz * push; wz = -zone.dx * push; quick = 5;
      }
      if (g.mode === 'sit') { // gets up first, and sits down again once back on the rug
        const away = Math.hypot(g.px, g.pz) > 0.15;
        g.up = Math.max(0, Math.min(1, g.up + (flee || away ? 4 : -1.5) * dt));
        if (g.up < 0.6) quick = 0;
      }
      const kp = Math.min(1, dt * quick);
      if (g.mode === 'sit' && dt) g.v = (Math.hypot(wx - g.px, wz - g.pz) * kp) / dt;
      g.px += (wx - g.px) * kp; g.pz += (wz - g.pz) * kp;

      if (g.mode === 'path' && !g.fresh) {
        const k = Math.min(1, dt * 6); // rounds corners off
        g.x += (tx + g.px - g.x) * k; g.z += (tz + g.pz - g.z) * k;
      } else { g.x = tx + g.px; g.z = tz + g.pz; }
      if (check && (g.px || g.pz) && solidAt(g.x, g.z)) g.px = g.pz = g.ax = g.az = 0;
      g.phase += ((g.v * dt) / (g.run ? 2 : STRIDE)) * Math.PI * 2;
      g.fresh = false;
    }

    // ---------- Drawing.
    const material = new THREE.MeshLambertMaterial();
    material.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\n${POSE_GLSL}\nuniform float uNight;\nvarying vec3 vCloth;\nvarying vec4 vGlow;`)
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 pplPos = position; pplPose(pplPos, objectNormal); vCloth = pplColor(); vGlow = vec4(pplLamp(pplPos, objectNormal) * uNight, fract(aLook.x));')
        .replace('#include <begin_vertex>', 'vec3 transformed = pplPos;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vCloth;\nvarying vec4 vGlow;')
        .replace('#include <color_fragment>', `if (vGlow.w > 0.005 && fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) < vGlow.w) discard;
          diffuseColor.rgb = vCloth;`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vCloth * vGlow.rgb;');
    };
    const depth = new THREE.MeshDepthMaterial();
    depth.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\n${POSE_GLSL}`)
        .replace('#include <begin_vertex>', 'vec3 transformed = position; vec3 pplN = vec3(0.0, 1.0, 0.0); pplPose(transformed, pplN);');
    };
    function crowd(geo, name, shadow) {
      const m = new THREE.InstancedMesh(geo, material, MAX_PEOPLE);
      const attr = (key) => {
        const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX_PEOPLE * 4), 4);
        a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(key, a); return a;
      };
      const c = { mesh: m, n: 0, anim: attr('aAnim'), look: attr('aLook'), col: attr('aCol') };
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false; // culled per person below
      m.castShadow = shadow; m.receiveShadow = shadow; m.customDepthMaterial = depth;
      m.count = 0; m.name = name;
      return c;
    }
    // Made once the index is done, so neither geometry nor shaders add to the loading time.
    let near, far, crowds, warm = false;
    function createCrowds() {
      near = crowd(bodyGeometry(THREE, true), 'people-near', true);
      far = crowd(bodyGeometry(THREE, false), 'people-far', false);
      crowds = [near, far];
      // Compile in the background, then show: no hitch when the first person appears.
      const show = () => { warm = true; };
      const probe = new THREE.Group();
      probe.add(near.mesh, far.mesh);
      near.mesh.visible = far.mesh.visible = true;
      ctx.renderer.compileAsync(probe, ctx.camera, ctx.scene).then(show, show).finally(() => ctx.scene.add(near.mesh, far.mesh));
    }

    function draw(c, g, p, x, y, z, h, phase, amp, pose) {
      const i = c.n++, m = c.mesh.instanceMatrix.array, o = i * 16, q = i * 4;
      const s = p.size, w = s * p.girth, sin = Math.sin(h), cos = Math.cos(h);
      m[o] = cos * w; m[o + 1] = 0; m[o + 2] = -sin * w; m[o + 3] = 0;
      m[o + 4] = 0; m[o + 5] = s; m[o + 6] = 0; m[o + 7] = 0;
      m[o + 8] = sin * s; m[o + 9] = 0; m[o + 10] = cos * s; m[o + 11] = 0;
      m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1;
      let a = c.anim.array; a[q] = phase; a[q + 1] = amp; a[q + 2] = pose; a[q + 3] = p.seed;
      a = c.look.array; a[q] = p.flags + 0.99 * (1 - g.shown); a[q + 1] = p.head; a[q + 2] = g.lx - x; a[q + 3] = g.lz - z;
      a = c.col.array; a[q] = p.top; a[q + 1] = p.leg; a[q + 2] = p.skin; a[q + 3] = p.hair;
    }

    /** The rug stays where it was spread, and follows the slope. */
    function drawRug(c, g) {
      const o = c.n * 16, m = c.mesh.instanceMatrix.array, x = g.hx, z = g.hz;
      draw(c, g, g.rug, x, ctx.heightAt(x, z) + 0.04, z, g.h, 0, 0, POSE_NONE);
      const sx = (ctx.heightAt(x + 0.8, z) - ctx.heightAt(x - 0.8, z)) / 1.6, sz = (ctx.heightAt(x, z + 0.8) - ctx.heightAt(x, z - 0.8)) / 1.6;
      m[o + 1] = m[o] * sx + m[o + 2] * sz; m[o + 9] = m[o + 8] * sx + m[o + 10] * sz;
    }

    const frustum = new THREE.Frustum(), vp = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(), 1.5), look = new THREE.Vector3();
    let planting = null, lighting = null;
    ctx.onUpdate((dt) => {
      if (!indexed) {
        if (!indexing) return;
        // ~5 ms per frame; more on machines whose frames are slow anyway.
        const until = performance.now() + Math.max(5, dt * 200);
        while (performance.now() < until) if (indexing.next().done) { indexed = true; createCrowds(); ctx.mark('peopleIndexed'); break; }
        return;
      }
      if (!warm) return;
      const cam = ctx.camera, cp = cam.position;
      // Centre of interest: the bike, or in the fly-over the ground in the middle of the view.
      let fx = ctx.player.position.x, fz = ctx.player.position.z;
      const flying = ctx.mode === 'fly';
      if (flying) {
        const high = cp.y - ctx.heightAt(cp.x, cp.z);
        near.mesh.visible = far.mesh.visible = high < HIDE_ABOVE;
        if (high >= HIDE_ABOVE) return;
        cam.getWorldDirection(look);
        const t = look.y < -0.1 ? high / -look.y : 0;
        fx = cp.x + look.x * t; fz = cp.z + look.z * t;
      } else near.mesh.visible = far.mesh.visible = true;

      frame++;
      uniforms.uTime.value = (uniforms.uTime.value + dt) % 3600;
      if ((since += dt) > 0.3) { since = 0; refresh(fx, fz); findBenches(fx, fz); } // may ask for another go
      if (!lighting && ctx.lampHeads) lighting = indexLamps(ctx.lampHeads);
      lighting?.next();
      if (!trunks && ctx.trees) {
        planting ||= indexTrunks(ctx.trees.list);
        planting.next();
      } else if (trunks && lawnsWaiting.length) { // a few per frame, so nobody notices
        for (const it of lawnsWaiting.splice(0, 4)) if (Math.hypot(it.x - fx, it.z - fz) < RADIUS) spawnOn(it);
      }

      const pl = ctx.player;
      bike.on = ctx.mode === 'ride';
      bike.x = pl.position.x; bike.z = pl.position.z;
      bike.fx = Math.sin(pl.heading); bike.fz = Math.cos(pl.heading);
      bike.reach = 1.5 + Math.max(0, pl.speed) * 1.3;

      cam.updateMatrixWorld();
      frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      if (frame % 3 === 1) findVehicles(fx, fz);
      if (frame % 6 === 0) keepApart();
      near.n = far.n = 0;
      let out = 0;
      for (const g of groups) {
        // People dissolve into view and out of it, over about half a second.
        const here = isOut(g);
        if (here) out += g.members.length;
        g.shown = here ? Math.min(1, g.shown + dt * 2) : Math.max(0, g.shown - dt * 2);
        if (!g.shown) continue;
        if (uniforms.uNight.value > 0.05 && (g.fresh || g.lx === 1e6 || (frame + g.id) % 12 === 0)) findLamp(g);
        step(g, dt);
        const sin = Math.sin(g.h), cos = Math.cos(g.h), gy = ctx.heightAt(g.x, g.z);
        const d = Math.hypot(g.x - cp.x, gy - cp.y, g.z - cp.z);
        ball.center.set(g.x, gy + 1, g.z);
        if (d > 30 && !frustum.intersectsSphere(ball)) continue; // close ones may still throw a shadow into view
        const c = d < NEAR ? near : far;
        if (g.rug) drawRug(c, g);
        for (const p of g.members) {
          // Where it gets narrow, companions fall in behind each other.
          const side = p.side * g.shrink, back = p.back + (1 - g.shrink) * (p.side > 0 ? 0.7 : p.back > 0.5 ? 0.45 : 0);
          const x = g.x - cos * side - sin * back, z = g.z + sin * side - cos * back;
          // Shorter legs take more steps. Phase offset keeps companions from marching in lockstep.
          draw(c, g, p, x, (c === near ? ctx.heightAt(x, z) : gy) + g.y, z, g.h + p.yaw, g.phase / p.size + p.seed, g.run ? Math.max(0, g.v / 2.1) : Math.min(1, g.v / 1.2),
            p.pose > POSE_TALK ? p.pose + 0.99 * g.up : p.pose || (g.pause > 1 && g.members.length === 1 ? POSE_PHONE : POSE_NONE));
        }
      }
      for (const c of crowds) {
        c.mesh.count = c.n;
        for (const [a, size] of [[c.mesh.instanceMatrix, 16], [c.anim, 4], [c.look, 4], [c.col, 4]]) {
          a.clearUpdateRanges(); a.addUpdateRange(0, c.n * size); a.needsUpdate = c.n > 0;
        }
      }
      ctx.stats.people = out;
      ctx.stats.peopleDrawn = near.n + far.n; // rugs included
    });
  },
};

// ---------- Vertex shader: the walk cycle.
// Body faces +z, is 1.78 m tall. aPart = (bone, colour slot, accessory flag).
// Bones: 0 torso, 1/2 legs, 3/4 arms, 5 head, 6 coat skirt, 7 backpack, 8 umbrella, 9 rug.
const POSE_GLSL = /* glsl */`
attribute vec3 aPart;
attribute vec4 aAnim; // phase, amplitude 0..1, pose (1 phone, 2 talking, 3/4/5 sitting + how far up (fraction)), seed
attribute vec4 aLook; // accessory flags + how far dissolved (fraction), head scale, offset to the nearest lamp
attribute vec4 aCol;  // packed sRGB: top, legs, skin, hair
uniform float uTime;
uniform float uWet;
void pplTurn(inout vec3 p, inout vec3 n, float y0, float a) { // + swings the lower end forward
  float s = sin(a), c = cos(a);
  p.y -= y0;
  p = vec3(p.x, p.y * c + p.z * s, p.z * c - p.y * s);
  n = vec3(n.x, n.y * c + n.z * s, n.z * c - n.y * s);
  p.y += y0;
}
void pplPose(inout vec3 p, inout vec3 n) {
  float bone = aPart.x, amp = aAnim.y, ph = aAnim.x, idle = uTime + aAnim.w;
  if ((aPart.x > 8.5) != (aLook.x >= 32.0)) { p = vec3(0.0); return; }
  if (aPart.z > 0.5 && mod(floor(aLook.x / aPart.z), 2.0) < 0.5) { p = vec3(0.0, 1.2, 0.0); return; } // not worn
  if (aPart.z > 15.5 && uWet < 0.5) { p = vec3(0.0, 1.2, 0.0); return; }
  bool umbrella = uWet > 0.5 && aLook.x >= 16.0;
  float sit = aAnim.z > 2.9 ? 1.0 - smoothstep(0.0, 0.98, fract(aAnim.z)) : 0.0, run = clamp(amp * 5.0 - 5.0, 0.0, 1.0);
  bool lounge = aAnim.z > 3.995 && aAnim.z < 4.995, bench = aAnim.z > 4.995;
  float swing = ${SWING.toFixed(3)} * amp;
  if (bone > 0.5 && bone < 2.5) {
    float a = ph + (bone > 1.5 ? 3.14159 : 0.0);
    float knee = amp * (0.08 + 0.95 * max(0.0, cos(a)));
    float bend = bench ? 1.343 : lounge ? 0.12 + 0.5 * step(0.5, fract(aAnim.w + bone * 0.37)) : 1.28; // sitting: thigh and shin meet the ground
    pplTurn(p, n, 0.48, -mix(knee, bend, sit) * (1.0 - smoothstep(0.43, 0.53, p.y)));
    pplTurn(p, n, 0.90, mix(swing * sin(a) + knee * 0.28, bench ? 1.343 : lounge ? 1.5 + bend * 0.47 : 2.12, sit));
  } else if (bone > 2.5 && bone < 4.5) {
    bool right = bone > 3.5;
    float a = ph + (right ? 0.0 : 3.14159), up = -0.9 * swing * sin(a), elbow = mix(0.18 + 0.3 * amp, 1.6, run);
    if (aAnim.z > 0.5 && aAnim.z < 1.5 && right) { up = 0.35; elbow = 1.75; }
    if (aAnim.z > 1.5 && aAnim.z < 2.5) { float w = sin(idle * 1.7 + bone * 2.0) * 0.5 + 0.5; up = 0.12 + 0.2 * w; elbow = 0.5 + 1.0 * w * w; }
    if (umbrella && !right) { up = 0.1; elbow = 2.1; }
    if (sit > 0.0) { // hands in the lap, leaning back on them, or arms around the knees; now and then a gesture
      float w = right ? smoothstep(0.55, 0.9, sin(idle * 0.5)) * (0.7 + 0.3 * sin(idle * 2.3)) : 0.0;
      up = mix(up, mix(bench ? 0.3 : lounge ? -0.62 : 0.75, 0.5, w), sit); elbow = mix(elbow, mix(bench ? 0.95 : lounge ? 0.05 : 0.45, 1.3, w), sit);
    }
    pplTurn(p, n, 1.15, elbow * (1.0 - smoothstep(1.10, 1.20, p.y)));
    pplTurn(p, n, 1.42, up);
  } else if (bone > 4.5 && bone < 5.5) {
    p.y = 1.5 + (p.y - 1.5) * aLook.y; p.xz *= aLook.y;
    float yaw = (1.0 - 0.7 * min(1.0, amp)) * 0.55 * sin(idle * 0.45) * sin(idle * 0.17);
    float s = sin(yaw), c = cos(yaw);
    p.xz = vec2(p.x * c + p.z * s, p.z * c - p.x * s);
    n.xz = vec2(n.x * c + n.z * s, n.z * c - n.x * s);
    if (aAnim.z > 0.5 && aAnim.z < 1.5) pplTurn(p, n, 1.52, -0.4); // looking at the phone
  } else if (bone > 5.5 && bone < 6.5) {
    float hem = 1.0 - smoothstep(0.5, 0.95, p.y);
    p.z *= 1.0 + hem * amp * (0.35 + 0.75 * abs(sin(ph)));
  }
  if (sit > 0.0 && (bone < 0.5 || bone > 2.5)) pplTurn(p, n, 0.90, sit * (bench ? 0.06 : lounge ? 0.27 : -0.12));
  if (run > 0.0 && (bone < 0.5 || bone > 2.5)) pplTurn(p, n, 0.90, -0.12 * run);
  p.y += 0.05 * run * abs(cos(ph)) - (bench ? 0.325 : 0.8) * sit;
  // Hips sink as the legs spread, so the standing foot stays on the ground; a little sway at rest.
  p.y -= 0.86 * (1.0 - cos(swing * sin(ph)));
  p.x += max(0.0, 1.0 - amp) * (1.0 - sit) * 0.018 * sin(idle * 0.8) * p.y;
}
// Light from the nearest street lamp; reaches as far as the pool of light on the ground (sky-lamps.js).
vec3 pplLamp(vec3 p, vec3 n) {
  float r = dot(aLook.zw, aLook.zw) / 72.0;
  if (r >= 1.0) return vec3(0.0);
  vec3 to = normalize(vec3(aLook.z, 5.9 - p.y, aLook.w));
  float facing = max(0.0, dot(normalize(mat3(instanceMatrix) * n), to));
  return vec3(1.0, 0.70, 0.38) * (0.15 + 0.85 * facing) * (1.0 - r) * (1.0 - r) * 0.9;
}
vec3 pplUnpack(float v) {
  vec3 c = vec3(floor(v / 65536.0), floor(mod(v, 65536.0) / 256.0), mod(v, 256.0)) / 255.0;
  return pow(c, vec3(2.2));
}
vec3 pplColor() {
  float s = aPart.y;
  if (s < 0.5) return pplUnpack(aCol.x);
  if (s < 1.5) return pplUnpack(aCol.y);
  if (s < 2.5) return pplUnpack(aCol.z);
  if (s < 3.5) return pplUnpack(aCol.w);
  if (s < 4.5) return vec3(0.022, 0.02, 0.02);                              // shoes
  if (s > 6.5 && s < 7.5) return pplUnpack(aCol.z) * vec3(0.55, 0.3, 0.3);                // lips
  if (s > 8.5) return s < 9.5 ? pplUnpack(aCol.x) * 0.9 + 0.03 : mix(pplUnpack(aCol.x), vec3(0.75, 0.7, 0.6), 0.75); // rug
  if (s > 7.5) return fract(aAnim.w * 7.0) < 0.55 ? vec3(0.02, 0.02, 0.025) : 0.04 + 0.4 * pow(0.5 + 0.5 * cos(6.2831 * (fract(aAnim.w * 3.0) + vec3(0.0, 0.33, 0.67))), vec3(2.0)); // umbrella
  vec3 dye = 0.5 + 0.5 * cos(6.2831 * (fract(aAnim.w) + vec3(0.0, 0.33, 0.67)));
  return s < 5.5 ? mix(vec3(0.05), dye * 0.3, 0.45) : mix(vec3(0.25), dye * 0.5, 0.6); // bag, hat
}
`;

/** Low-poly body from lofted rings. fine: ~600 triangles, otherwise ~150. */
function bodyGeometry(THREE, fine) {
  const pos = [], part = [], index = [];
  // rings: [y, rx, rz, cx, cz], bottom to top.
  function loft(rings, seg, bone, slot, flag = 0) {
    const base = pos.length / 3;
    for (const [y, rx, rz, cx = 0, cz = 0] of rings) for (let i = 0; i < seg; i++) {
      const a = ((i + 0.5) / seg) * Math.PI * 2;
      pos.push(cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz);
      part.push(bone, slot, flag);
    }
    for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < seg; i++) {
      const a = base + r * seg + i, b = base + r * seg + ((i + 1) % seg), c = a + seg, d = b + seg;
      index.push(a, c, b, b, c, d);
    }
  }
  const S = fine ? 10 : 6, L = fine ? 7 : 4;
  const E = 0.004; // closes the ends
  // Jacket / torso.
  loft(fine
    ? [[0.8, 0.15, 0.1], [0.82, 0.184, 0.142], [1.02, 0.162, 0.118], [1.2, 0.178, 0.122], [1.36, 0.195, 0.118], [1.45, 0.155, 0.09], [1.49, 0.07, 0.068]]
    : [[0.82, 0.19, 0.15], [1.36, 0.2, 0.12], [1.48, 0.07, 0.065]], S, 0, 0);
  // Neck + head, hair, beanie.
  if (fine) loft([[1.46, 0.055, 0.055], [1.54, 0.05, 0.055], [1.56, 0.06, 0.075, 0, 0.012], [1.61, 0.074, 0.093, 0, 0.012], [1.68, 0.08, 0.098, 0, 0.008], [1.74, 0.066, 0.08], [1.775, E, E]], S, 5, 2);
  else loft([[1.46, 0.05, 0.05], [1.6, 0.075, 0.09, 0, 0.01], [1.76, 0.05, 0.06]], S, 5, 2);
  if (fine) {
    loft([[1.6, 0.062, 0.05, 0, -0.05], [1.66, 0.09, 0.086, 0, -0.022], [1.72, 0.09, 0.098, 0, -0.008], [1.77, 0.066, 0.075, 0, -0.004], [1.8, E, E]], S, 5, 3);
    loft([[1.42, 0.07, 0.03, 0, -0.095], [1.5, 0.086, 0.045, 0, -0.08], [1.62, 0.092, 0.07, 0, -0.045], [1.7, 0.07, 0.06, 0, -0.04]], S, 5, 3, F_LONG);
    loft([[1.67, 0.096, 0.112, 0, -0.002], [1.71, 0.098, 0.114, 0, -0.002], [1.78, 0.075, 0.085, 0, -0.01], [1.83, E, E, 0, -0.015]], S, 5, 6, F_HAT);
    // Face: eyes, brows, nose, mouth.
    for (const side of [1, -1]) {
      loft([[1.646, 0.009, 0.006, side * 0.031, 0.099], [1.66, 0.009, 0.006, side * 0.031, 0.1]], 4, 5, 4);
      loft([[1.676, 0.018, 0.006, side * 0.031, 0.098], [1.682, 0.016, 0.006, side * 0.031, 0.097]], 4, 5, 3);
    }
    loft([[1.612, 0.013, 0.02, 0, 0.103], [1.62, 0.013, 0.022, 0, 0.106], [1.665, 0.006, 0.01, 0, 0.1]], 5, 5, 2);
    loft([[1.587, 0.02, 0.006, 0, 0.09], [1.593, 0.022, 0.006, 0, 0.0945]], 4, 5, 7);
  } else {
    loft([[1.63, 0.092, 0.08, 0, -0.03], [1.73, 0.09, 0.095, 0, -0.01], [1.8, E, E]], S, 5, 3);
    loft([[1.67, 0.1, 0.112], [1.83, E, E]], S, 5, 6, F_HAT);
  }
  for (const side of [1, -1]) {
    const lx = side * 0.085, ax = side * 0.208;
    // Trousers, shoe.
    loft(fine
      ? [[0.07, 0.05, 0.055, lx, -0.01], [0.3, 0.056, 0.064, lx, -0.012], [0.44, 0.058, 0.062, lx], [0.53, 0.064, 0.068, lx, 0.004], [0.75, 0.074, 0.082, lx], [0.92, 0.076, 0.084, lx]]
      : [[0.05, 0.055, 0.06, lx], [0.48, 0.062, 0.066, lx], [0.9, 0.075, 0.08, lx]], L, side > 0 ? 1 : 2, 1);
    loft(fine
      ? [[0, 0.046, 0.12, lx, 0.045], [0.03, 0.05, 0.128, lx, 0.045], [0.07, 0.044, 0.095, lx, 0.02], [0.12, 0.04, 0.045, lx, -0.012]]
      : [[0, 0.05, 0.13, lx, 0.045], [0.1, 0.045, 0.06, lx, 0]], L, side > 0 ? 1 : 2, 4);
    // Sleeve, hand.
    loft(fine
      ? [[0.9, 0.034, 0.038, ax], [1.08, 0.042, 0.045, ax], [1.15, 0.043, 0.047, ax], [1.22, 0.046, 0.05, ax], [1.35, 0.052, 0.06, ax - side * 0.008], [1.41, 0.044, 0.052, ax - side * 0.03], [1.44, E, E, ax - side * 0.06]]
      : [[0.88, 0.035, 0.04, ax], [1.15, 0.045, 0.048, ax], [1.44, 0.045, 0.055, ax - side * 0.02]], L, side > 0 ? 3 : 4, 0);
    if (fine) loft([[0.79, E, E, ax, 0.01], [0.81, 0.022, 0.034, ax, 0.008], [0.87, 0.026, 0.036, ax, 0.004], [0.92, 0.022, 0.024, ax]], 6, side > 0 ? 3 : 4, 2);
  }
  // Long coat, backpack.
  loft(fine ? [[0.52, 0.22, 0.185], [0.7, 0.207, 0.172], [0.85, 0.192, 0.15], [1.0, 0.166, 0.122]] : [[0.52, 0.24, 0.2], [0.95, 0.19, 0.145]], S, 6, 0, F_COAT);
  loft(fine
    ? [[1.0, E, E, 0, -0.18], [1.01, 0.125, 0.07, 0, -0.18], [1.22, 0.135, 0.085, 0, -0.18], [1.38, 0.11, 0.065, 0, -0.165], [1.43, E, E, 0, -0.14]]
    : [[1.0, 0.12, 0.07, 0, -0.18], [1.4, 0.09, 0.05, 0, -0.16]], fine ? 8 : 4, 7, 5, F_PACK);
  // Umbrella, held in the left hand: canopy (outside, inside) and handle.
  const U = fine ? 8 : 6, dome = [[1.9, 0.5, 0.5, 0.12, 0.08], [2.02, 0.36, 0.36, 0.12, 0.08], [2.09, 0.18, 0.18, 0.12, 0.08], [2.11, E, E, 0.12, 0.08]];
  loft(dome, U, 8, 8, F_UMBRELLA);
  loft(dome.map(([y, ...o]) => [y - 0.01, ...o]).reverse(), U, 8, 8, F_UMBRELLA);
  if (fine) loft([[1.2, 0.012, 0.012, 0.208, 0.27], [2.16, 0.007, 0.007, 0.12, 0.08]], 4, 8, 4, F_UMBRELLA);

  // Striped picnic rug, 1.8 x 1.7 m, spread around the origin.
  for (let i = 0; i < 6; i++) {
    const base = pos.length / 3, x0 = -0.9 + i * 0.3;
    for (const [x, z] of [[x0, -0.85], [x0 + 0.3, -0.85], [x0, 0.85], [x0 + 0.3, 0.85]]) { pos.push(x, 0, z); part.push(9, i % 2 ? 10 : 9, 0); }
    index.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
