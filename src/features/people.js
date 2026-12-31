// Pedestrians: people strolling along footways and squares, chatting in groups, waiting at stops.
//
// How it stays cheap:
//  * Only the surroundings of the player are populated (RADIUS). The city is cut into cells; a cell's
//    people are spawned when it comes into range and forgotten when it leaves.
//  * Everybody is drawn with two instanced draw calls (detailed + distant body, plus one shadow pass).
//    Limbs move in the vertex shader; the CPU only moves one point per group along a path graph.
//  * The path graph is built in small slices behind the loading screen.
//  * They wait for trams (ctx.trams, if there), hurry off the track and step aside for the bike.
//  * Leg phase is driven by distance walked, so feet don't slide.
// Density follows the number of shops/cafés/offices nearby (`places`), so Avenyn is busy and Hisingen is calm. Streets where the city has
// counted who walks past have as many as that, over the whole width of the pavement: people/flow.js.
import { passagePath } from '../landmarks/flood-wall.js';
import { createFloor } from './people-floor.js';
import { isIndoors } from '../bridges/indoors.js';
import { SUN_SPOTS } from '../bridges/harbour-pool.js';
import { MARKET_FOLK } from './landmarks/kville-square.js';
import { bodyGeometry, dress, POSE_GLSL, F_BAG, F_TOTE, F_PACK, F_HAT, F_UMBRELLA, F_RUG, HAIR, TOP, LEGS_IN } from './people-body.js';
import { createTableware } from './people/tableware.js';
import { createPavements } from './people/pavement.js';
import { createFlow, freeLanes } from './people/flow.js';
import { createPrams, choosePram, POSE_PUSH } from './people/pram.js';
import { createLuggage, chooseCase, POSE_PULL } from './people/luggage.js';
import { clearLens } from '../core/lens-fade.js';
import { overLamplight } from '../core/over-lamplight.js';
import { flatToXZArray, pooled, pointInRing, ringBounds, distSqToSegment, rng } from '../core/geo.js';
import { alsoWalked, dividedPath, roadWidth } from '../core/road-width.js';
import { Grid } from '../core/spatial.js';
import { BEDS } from '../yards/park.js';

const RADIUS = 190, KEEP = 60;       // spawn radius; extra distance before people are dropped (m)
const CELL = 40;                     // population cell (m)
const FEET = 40;                     // people stand exactly on kerbs and paths within this distance (m)
const DETAIL = { standard: [11, 30], cinematic: [28, 75] }; // finest and middle body, both with shadow, within this distance (m)
const MAX_PEOPLE = 1400;
const HIDE_ABOVE = 450;              // fly-over height where people are smaller than a pixel
const STRIDE = 1.42;                 // metres per walk cycle; SWING in people-body.js matches it

// Path classes people use: [density multiplier, usable half width in m].
const WALK = { footway: [1, 0.8], pedestrian: [2.2, 2.2], living_street: [1.2, 2.2], path: [0.6, 0.6], steps: [0.6, 0.7] };
const QUIET = new Set(['parking', 'taxi_or_ride_share_service', 'storage_facility', 'home_service', 'automotive_service', 'building_or_construction_service', '']);
const LIVELY = /restaurant|eatery|cafe|coffee|bar$|store|shopping|station|theat|museum/;

export const TOPS = ['#2b2e33', '#26324a', '#26324a', '#4a4f57', '#7d8288', '#b9a888', '#8a7a5c', '#3d5240', '#7d5040', '#8a7048', '#6b2733', '#8b9dab', '#dcd8cf', '#dcd8cf', '#8a423c', '#5f7674', '#b39690', '#929f8e', '#574e62', '#456173'];
const COATS = ['#2b2e33', '#26324a', '#a08560', '#b8a27c', '#8d8f8c', '#6b6256', '#3b3f45', '#4c5a48', '#7a3b2e'];
export const JEANS = ['#2b3a55', '#2b3a55', '#3f5678', '#1f2a3d', '#5f7793', '#2b2d33'];
export const LEGS = ['#292a2f', '#292a2f', '#2a2f3b', '#54575c', '#8d7f66', '#3a332d', '#5b5f4a'];
export const SKINS = ['#f0c9ae', '#f0c9ae', '#e6b795', '#e6b795', '#d3a07a', '#a8744f', '#80563c', '#694836'];
export const DARK_HAIRS = ['#4a3323', '#33241b', '#1f1815', '#191615'];
export const HAIRS = ['#d9b777', '#c79f5c', '#a57c48', '#6d4a2f', '#4a3323', '#2a1f1a', '#191615', '#a9a6a0', '#85492e'];
// Share of the full crowd that is out, by hour of the day.
const OUT = [[0, 0.22], [3, 0.05], [5, 0.05], [7, 0.45], [9, 0.75], [11, 1], [20, 1], [22, 0.6], [24, 0.22]];
const POSE_NONE = 0, POSE_PHONE = 1, POSE_TALK = 2, POSE_KNEES = 3, POSE_LOUNGE = 4, POSE_CHAIR = 5, POSE_BENCH = 7; // from 3 on: sitting
const PARKS = new Set(['park', 'garden', 'village_green']);
const ROUND_RUG = [[1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1], [0.8, 0.8], [0.8, -0.8], [-0.8, 0.8], [-0.8, -0.8]]; // who sits on a rug sits up to 0.95 m from its middle, on any side
const NO_RUGS = new Set(['asphalt', 'gravel', 'bare', 'court', 'playground', 'plaza', 'pedestrian', 'flowerbed', 'construction', 'track']); // of landuse: lies in a park, but nobody has a picnic on it
const LAWN = 0.9;                    // groups sitting on the grass per 40 m cell of park, at noon
const RUGS = ['#6b2f2c', '#2c3a52', '#3c4f3a', '#7a6a4c', '#4c4a4e'];
const PRAMS = 0.04, PRAM_PLACES = [[-811, 920, 240, 0.1], [-235, 450, 240, 0.1]]; // share of the walking groups with a pram; more in Haga and around Magasinsgatan
const STATION = [440, -170, 270, 0.3];  // x, z, m around it, share of the walking groups on their way to or from a train or coach
const CLEAR = [3.7, 0.6];            // m in front of the camera that stay free of people: behind a bike (the rider is at 4.9), and on foot, where one meets them face to face
const CUPS = [3.2, 0.64];            // m from which lens-fade.js hides who sits at a table, in the same two cases
const SHOULDERS = 0.65;               // m between the middle of a walker and a visitor on foot, at least: just beyond where lens-fade.js begins
const LEFT = -0.25;                  // how far to the left of the middle of a path they walk at most, 1: its right edge
const DARING = 0.6, USUAL = 1.3, BRISK = 1.8, RUN = 2.8; // share of the groups that cross at red when nothing comes; m/s
const PATIENCE = 25;                // s that they wait for a car or tram in their way: longer than one stands at a stop
const SPORTY = ['#9c4c3b', '#a87551', '#557891', '#5b7a68', '#2b2e33', '#d6d4ce', '#874c63'];

export default {
  name: 'people',
  order: 1, // init only sets things up (needs no other feature); early, while a frame between features is still cheap
  async init(ctx) {
    const { THREE } = ctx;
    let segments, places, landuse, stops, walkSegs, flow; // filled in below, once downloaded
    const rand = rng(1621); // the year Gothenburg was founded
    const between = (a, b) => a + (b - a) * rand();
    const pick = (a) => a[(rand() * a.length) | 0];

    // Trams and cars join ctx.blockedAt as moving colliders. To people only what stays put is solid:
    // a passing car must not close a footpath for good. (Vehicles: see zoneAt.)
    const solidAt = (x, z) => { const hit = ctx.blockedAt(x, z); return hit && hit.kind !== 'tram' && hit.kind !== 'vehicle' ? hit : ctx.penAt?.(x, z) ?? null; };

    const AROUND = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [0.7, -0.7], [-0.7, 0.7], [-0.7, -0.7]];
    /** Is there nothing solid within r metres either? */
    const roomy = (x, z, r) => !solidAt(x, z) && !AROUND.some(([i, j]) => solidAt(x + i * r, z + j * r));
    /** How far a group reaches from its middle, whichever way it turns. */
    const span = (members) => Math.max(0.25, ...members.map((p) => Math.hypot(p.side, p.back) + 0.1));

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
    const isWalk = (s) => s.t === 'road' && (WALK[s.c] || alsoWalked(s)) && (s.tube || (!s.tu && !(s.lv < 0))) // tube: an underpass
      && !isIndoors(s); // upstairs, with no floor in heightAt: they crossed the traffic below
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
    const pavements = createPavements(ctx, vkey), apart = (s) => !!(s.br || s.tube || s.lv || s.sc === 'crosswalk' || s.c === 'living_street');
    const paths = ctx.walkways = []; // for tests/city-sense.mjs
    function addPath(s) {
      const p = s.p, part = dividedPath(s)?.walk, [mult, usual] = WALK[s.c] ?? [WALK.path[0], part ? part.w / 2 - 0.35 : roadWidth(s) / 2 - 0.7];
      const hw = passagePath(s) ? 0.3 : s.c === 'footway' || s.c === 'path' ? roadWidth(s) / 2 - 0.4 : usual; // up to the path's edge, and not beside it
      let from = 0, run = 0;
      for (let i = 2; i < p.length; i += 2) {
        run += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) / 10;
        if (i < p.length - 2 && uses.get(vkey(p, i)) < 2 && run < CELL) continue;
        if (run > 0.3) {
          const line = pavements.line(p, from, i, apart(s)), n = line.length / 2, xz = pooled(2 * n);
          xz.set(line);
          const cum = pooled(n);
          for (let j = 1; j < n; j++) cum[j] = cum[j - 1] + Math.hypot(xz[2 * j] - xz[2 * j - 2], xz[2 * j + 1] - xz[2 * j - 1]);
          const m = (n >> 1) * 2, mx = n === 2 ? (xz[0] + xz[2]) / 2 : xz[m], mz = n === 2 ? (xz[1] + xz[3]) / 2 : xz[m + 1];
          const d = density(mx, mz) * mult;
          const e = { kind: 'path', xz, cum, len: cum[n - 1], w: d, pop: d * cum[n - 1], hw, y: s.br && !s.sunk ? 0.35 : 0.1, from: s.tube ? -Infinity : s.br ? Infinity : undefined, // the height its walkers come from: what lies there on two levels
            off: part?.off ?? 0, cross: s.sc === 'crosswalk', steps: s.c === 'steps', a: nodeAt(vkey(p, from)), b: nodeAt(vkey(p, i)), open: null, wide: false, lanes: null };
          if (!apart(s) && !passagePath(s)) flow.add(e, mult);
          e.a.push(e); e.b.push(e); paths.push(e);
          const c = cellAt(mx, mz);
          c.items.push(e); c.pop += e.pop; e.cell = c;
        }
        from = i; run = 0;
      }
    }
    // Paths that run through buildings (arcades, indoor malls) are closed. Checked on first use,
    // and again once the restaurants have put their terraces out: some fill the footway.
    function isOpen(e) {
      if (e.open !== null && e.seen === ctx.seating?.placed) return e.open;
      e.open = true; e.seen = ctx.seating?.placed;
      const p = e.xz;
      for (let i = 0; i < p.length - 2 && e.open; i += 2) {
        const n = Math.max(1, Math.ceil((e.cum[i / 2 + 1] - e.cum[i / 2]) / 0.25)); // small steps: with 3 m, 41 paths through the corner of a house stayed open
        for (let k = 0; k <= n; k++) {
          const t = k / n;
          const hit = solidAt(p[i] + (p[i + 2] - p[i]) * t, p[i + 1] + (p[i + 3] - p[i + 1]) * t);
          if (hit && hit.kind !== 'railing') { e.open = false; break; } // the railing of a bridge overhead is solid from the air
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
    let trunks = null, baysKnown = false; const hard = new Grid(40); // yards, courts, squares and beds: { rings }
    const EDGES = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]; // m from the middle of a rug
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
        if (!inPlaza(it, x, z) || EDGES.some(([i, j]) => hard.at(x + i, z + j).some((yard) => inPlaza(yard, x + i, z + j)) || ctx.baysAt?.(x + i, z + j)) || ctx.nearestRoad(x, z, 5) || ctx.pitchAt?.(x, z) || ctx.brookAt?.(x, z, 1.5) || ROUND_RUG.some(([i, j]) => ctx.farLineAt?.(x + i, z + j)) || nearTrunk(x, z, 2.2)) continue;
        if (!roomy(x, z, 1.1) || [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].some(([i, j]) => solidAt(x + i, z + j) || Math.abs(ctx.heightAt(x + i, z + j) - y) > 0.15)) continue;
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
    function* indexLamps(heads, from) {
      for (let i = from; i < heads.length; i += 3) {
        const x = heads[i], z = heads[i + 2], k = lkey(Math.floor(x / LAMP_CELL), Math.floor(z / LAMP_CELL)), l = lampCells.get(k);
        if (l) l.push(x, z); else lampCells.set(k, [x, z]);
        if (i % 9000 === 8997) yield;
      }
    }
    let benches = null;
    /** Benches as furniture.js placed them, some time after the start. */
    function findBenches(fx, fz) {
      benches = ctx.posts?.find((l) => l.kind === 'bench')?.items;
      for (const seat of benches || []) {
        const { x, z, rot: h } = seat, c = cellAt(x, z), pop = Math.min(0.6, 0.12 + density(x, z) * 8);
        const it = { kind: 'bench', x, z, h, pop, seat };
        c.items.push(it); c.pop += pop;
        if (c.active && Math.hypot(x - fx, z - fz) < RADIUS && rand() < pop) spawnOn(it);
      }
    }
    let tables = null;
    /** Café tables as shops.js put them on the pavement. Most are taken. */
    function findTables(fx, fz) {
      if (ctx.seating && !ctx.seating.done) return; // the yards add theirs to the list last
      if (!(tables = ctx.cafeTables)) return;
      for (const table of tables.items) {
        const c = cellAt(table.x, table.z), it = { kind: 'table', x: table.x, z: table.z, table, pop: table.top || !table.seats ? 0.8 : 0.5 };
        c.items.push(it); c.pop += it.pop;
        if (c.active && Math.hypot(it.x - fx, it.z - fz) < RADIUS && rand() < it.pop) spawnOn(it);
      }
    }
    function findLamp(g, cp) {
      if (ctx.indoors?.(g.x, g.z)) { // lamps all over the ceiling: the light falls on the side we see
        const dx = cp.x - g.x, dz = cp.z - g.z, d = Math.hypot(dx, dz) || 1;
        g.lx = g.x + (dx / d) * 2.2; g.lz = g.z + (dz / d) * 2.2;
        return;
      }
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
      walkSegs = segments.filter(isWalk); flow = createFlow(segments);
      indexPlaces(); yield;
      for (const l of landuse) if (NO_RUGS.has(l.c)) {
        const rings = l.r.map(flatToXZArray), b = ringBounds(rings[0]);
        hard.insert({ rings }, b.minx, b.minz, b.maxx, b.maxz);
      }
      for (const { x, z, a, b, turn } of BEDS) { // the flower beds of Trädgårdsföreningen are not in that layer; half a rug more all round
        const s = Math.sin(turn), c = Math.cos(turn), far = a + 0.6;
        const ring = Array.from({ length: 10 }, (_, i) => [Math.cos(i * Math.PI / 5) * far, Math.sin(i * Math.PI / 5) * (b + 0.6)]).flatMap(([u, v]) => [x + s * u + c * v, z - c * u + s * v]);
        hard.insert({ rings: [ring] }, x - far, z - far, x + far, z + far);
      }
      yield;
      for (const l of landuse) if (PARKS.has(l.c)) { addPark(l); yield; }
      for (const s of segments) if (s.t === 'rail' && !s.tu) addRail(s);
      yield;
      for (let i = 0; i < stops.length; i += 2) addStop(i);
      for (const l of landuse) if (l.c === 'plaza' || l.c === 'pedestrian' || l.yard === 8) addPlaza(l);
      for (const p of SUN_SPOTS) { const c = cellAt(p.x, p.z), pop = 0.85; c.items.push({ ...p, kind: 'boards', pop }); c.pop += pop; }
      for (const p of MARKET_FOLK) { const c = cellAt(p.x, p.z); c.items.push({ ...p, kind: 'stall' }); c.pop += p.pop; }
      yield;
      for (let i = 0; i < walkSegs.length; i++) { countUses(walkSegs[i]); if (i % 200 === 199) yield; }
      for (let i = 0; i < walkSegs.length; i++) { if (!apart(walkSegs[i])) pavements.add(walkSegs[i].p); if (i % 100 === 99) yield; }
      for (const s of walkSegs) if (s.br) pavements.keep(s.p);
      for (let i = 0; i < walkSegs.length; i++) { addPath(walkSegs[i]); if (i % 100 === 99) yield; }
      flow.settle((e, d) => { e.cell.pop += d * e.len - e.pop; e.w = d; e.pop = d * e.len; });
    }
    let indexing = null, indexed = false;
    // Not awaited: the city can open before its people are out of bed.
    Promise.all(['roads', 'places', 'landuse', 'furniture'].map((l) => ctx.load(l))).then(([r, p, l, f]) => {
      segments = r.segments; places = p.places; landuse = l.landuse; stops = f.points.bus_stop || [];
      indexing = (function* () { yield* buildIndex(); yield* createCrowds(); })();
    }).catch((err) => console.error('[feature people]', err));
    const [CLOSE, NEAR] = DETAIL[ctx.quality];
    const floor = ctx.floor = createFloor(ctx, (s) => !!WALK[s.cls]); // also for sky-contact.js
    const carRoad = (s) => !WALK[s.cls] && s.cls !== 'cycleway' && s.level >= 0;
    const cyclePath = (s) => s.cls === 'cycleway' && s.level >= 0;
    const highAt = (x, z) => ctx.highPlatformAt?.(x, z); // a tram stop on a viaduct
    /** On a tram track or in a carriageway? */
    function inLane(x, z) {
      for (const r of rails.at(x, z)) if (distSqToSegment(x, z, r[0], r[1], r[2], r[3]) < 1.8 * 1.8) return true;
      const road = ctx.nearestRoad(x, z, 7, carRoad);
      return !!road && road.dist < road.seg.width / 2 + 0.3;
    }
    function onCyclePath(x, z) {
      const path = ctx.nearestRoad(x, z, 5, cyclePath);
      return !!path && path.dist < path.seg.width / 2 + 0.4;
    }
    /** Is this a bad spot to stand still: in a building, on tram tracks, in the carriageway or in the way of bikes? */
    function badSpot(x, z) {
      if (solidAt(x, z)) return true;
      if (highAt(x, z) !== undefined) return false; // the streets pass below
      if (inLane(x, z)) return true;
      return onCyclePath(x, z);
    }
    const byPost = (x, z, r) => ctx.postAt?.(x, z, r, undefined, undefined, highAt(x, z));
    /** For those who walk towards dx,dz: walls and water, but also café tables, lamps and trees. */
    const inWay = (x, z, dx, dz) => solidAt(x, z) || ctx.postAt?.(x, z, 0.25, dx, dz);
    /** Room for a chat circle: nothing solid within arm's length either. */
    const cramped = (x, z) => badSpot(x, z) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => solidAt(x + i, z + j));
    // ---------- Wide pavements: who walks there keeps to a lane of their own, clear of trees, lamps and tables.
    const narrow = []; let measured = 0, low = false, unsorted = false; // paths near the visitor whose width is not known yet, the nearest last; how many things stood in the street when they were measured; is the crowd in view?
    function measureWidths(fx, fz) {
      if (!ctx.postsIndexed) return;
      if (ctx.posts.length !== measured) { // a list more has been indexed
        measured = ctx.posts.length; narrow.length = 0;
        for (const c of active) queueWidths(c);
      }
      if (unsorted) { unsorted = false; const far = (e) => Math.hypot(e.xz[0] - fx, e.xz[1] - fz); narrow.sort((a, b) => far(b) - far(a)); }
      const until = performance.now() + (ctx.loading.active ? 50 : 0); // one path in a frame, well ahead of the visitor
      while (narrow.length) {
        const e = narrow.pop();
        e.lanes = isOpen(e) ? freeLanes(e, solidAt, inLane, onCyclePath, byPost) : null; e.measured = measured;
        if (performance.now() >= until) break;
      }
    }
    function queueWidths(c) { for (const e of c.items) if (e.wide && e.measured !== measured) { narrow.push(e); unsorted = true; } }
    ctx.waitFor('pavement widths', () => low && ctx.postsIndexed && narrow.length > 0);
    /** How far to the right g walks in a stretch of path e with these free lanes, or in one without. */
    function placeIn(g, e, dir, free) {
      if (!free) return g.lane * e.hw + dir * e.off;
      const edge = g.members.length > 1 && free.length > 3 ? 1 : 0;
      return dir * free[edge + Math.round((dir > 0 ? g.side : 1 - g.side) * (free.length - 1 - 2 * edge))];
    }
    /** Is there a free lane where somebody walks who goes towards dir, v m to the right? */
    const among = (free, dir, v) => !!free && free.some((lane) => Math.abs(lane - dir * v) < 0.3);
    /** How far to the right of their place on the path itself those of g walk, on a wide pavement. Sets g.clear: nothing stands in their way here, and g.spare: m to their left where they may overtake. */
    function besides(g) {
      const { e, dir } = g, { lanes, len } = e;
      g.clear = false; g.spare = 9;
      if (!lanes) return 0;
      const part = len / lanes.length, i = Math.max(0, Math.min(lanes.length - 1, Math.floor(g.s / part))), own = placeIn(g, e, dir, null);
      const to = Math.max(0, dir > 0 ? (i + 1) * part - g.s : g.s - i * part); // m to where the next stretch begins
      let here = lanes[i], next = lanes[i + dir], then = e, way = dir;
      if (next === undefined) { // on another path
        const node = dir > 0 ? e.b : e.a;
        if (!node.includes(g.next)) g.next = nextPath(g, node);
        then = g.next;
        if (then) { way = then.a === node ? 1 : -1; next = way > 0 ? then.lanes?.[0] : then.lanes?.at(-1); } else { then = e; next = here; } // they will turn back
      }
      g.clear = !!here && (to >= 3 || !!next);
      const place = placeIn(g, e, dir, here), goal = placeIn(g, then, way, next), most = 0.3 + to * 0.5; // over to the next place in time
      const left = here ? (dir > 0 ? here[0] : -here.at(-1)) : own, right = here ? (dir > 0 ? here.at(-1) : -here[0]) : own;
      let at = Math.max(goal - most, Math.min(goal + most, place));
      if (!here || next || to >= 3) at = Math.max(left, Math.min(right, at)); // but not before there is room for it; back to the path itself also past what stands beside it
      if (here) g.spare = Math.max(0, at - left);
      const held = own + g.wide;
      if (g.yields && among(here, dir, held) && (among(next, way, held) || Math.abs(goal - held) <= most)) { // who gives way to a visitor does not drift back into it, while there is time to change lanes later
        g.spare = Math.max(0, held - left);
        return g.wide;
      }
      return at - own;
    }
    const inPlaza = (it, x, z) => pointInRing(x, z, it.rings[0]) && !it.rings.slice(1).some((r) => pointInRing(x, z, r));
    function plazaPoint(it, standing, room = 0.25) {
      for (let t = 0; t < 12; t++) {
        const x = between(it.b.minx, it.b.maxx), z = between(it.b.minz, it.b.maxz);
        if (inPlaza(it, x, z) && (standing ? !cramped(x, z) : roomy(x, z, room) && !byPost(x, z, Math.min(0.7, room + 0.1)))) return [x, z];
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
    const oneOf = (...odds) => { let r = rand(); for (const [v, p] of odds) if ((r -= p) < 0) return v; return odds[0][0]; };
    function person(side, back, yaw, pose = POSE_NONE, child = false) {
      const woman = rand() < 0.5, sits = pose >= POSE_KNEES;
      const size = child ? between(0.6, 0.78) : woman ? between(0.89, 0.99) : between(0.96, 1.07);
      const carries = rand(); // a backpack, a shoulder bag, a carrier bag, or (one in five of the women, one in three of the men) nothing
      let flags = (carries < 0.3 ? F_PACK : carries < (woman ? 0.62 : 0.48) && !child ? F_BAG : carries > 0.82 && !child && pose !== POSE_PHONE ? F_TOTE : 0) | (rand() < 0.12 ? F_HAT : 0) | (!child && side <= 0 && rand() < 0.6 ? F_UMBRELLA : 0);
      const style = woman ? oneOf([HAIR.LONG, 0.33], [HAIR.TAIL, 0.21], [HAIR.BOB, 0.21], [HAIR.BUN, 0.12], [HAIR.SHORT, 0.08], [HAIR.SWEPT, 0.05])
        : oneOf([HAIR.SHORT, 0.52], [HAIR.SWEPT, 0.26], [HAIR.CROPPED, child ? 0 : 0.18], [HAIR.LONG, 0.04]);
      let top = oneOf([TOP.OPEN, 0.24], [TOP.SWEATER, 0.22], [TOP.HOODIE, 0.2], [TOP.TEE, 0.2], [TOP.COAT, 0.14]);
      if (top === TOP.COAT && (child || sits)) top = TOP.OPEN;
      let legs = oneOf([LEGS_IN.JEANS, 0.5], [LEGS_IN.TROUSERS, 0.3], [LEGS_IN.SHORTS, 0.08], [LEGS_IN.SKIRT, 0.12]);
      if (top === TOP.COAT || (legs === LEGS_IN.SKIRT && (!woman || sits))) legs = rand() < 0.5 ? LEGS_IN.JEANS : LEGS_IN.TROUSERS;
      if (legs === LEGS_IN.SHORTS) top = rand() < 0.75 ? TOP.TEE : TOP.SWEATER; // dressed for one kind of weather
      if (top === TOP.TEE) flags &= ~F_HAT;
      const tone = (rand() * SKINS.length) | 0, dark = SKINS.length - tone; // dark skin goes with dark hair
      return { woman, child, gone: 0, near: 1, x: 0, z: 0, side, back, yaw, pose, size, flags, head: child ? 1.22 : between(0.98, 1.03), girth: between(0.95, 1.07), seed: rand() * 100,
        hips: child ? 0.52 : woman ? between(0.75, 1) : between(0, 0.25), belly: child ? 0.15 : rand() ** 3, style, top, legs,
        shirt: packed(pick(top === TOP.COAT ? COATS : TOPS), 0.2), trousers: packed(pick(legs === LEGS_IN.JEANS ? JEANS : LEGS), 0.2), skin: packed(SKINS[tone], 0.08),
        hair: packed(dark > 4 ? pick(HAIRS) : pick(dark > 3 ? DARK_HAIRS : DARK_HAIRS.slice(2)), 0.2) };
    }
    let groups = [], count = 0, nextId = 0;
    // Photographed people near the camera, once they are downloaded. Whoever sits on the grass stays a built figure.
    let scanned = null, scanReach = 0;
    function embody(g) {
      for (const p of g.members) {
        if (p.scan || p.pose === POSE_KNEES || p.pose === POSE_LOUNGE) continue;
        const { look: [hair, top, legs], ...colours } = scanned.cast(p, !!g.run);
        Object.assign(p, colours, { style: HAIR[hair], top: TOP[top], legs: LEGS_IN[legs], flags: p.flags & (F_UMBRELLA | F_PACK | F_BAG | F_TOTE), girth: 1 });
      }
    }
    const photo = ctx.quality === 'cinematic' && ctx.materials.use(['denim']); // for bags; must be asked for early
    ctx.later('people', async (tools) => {
      const { createScanned } = await import('./people/scanned.js'); // not in the main download
      const s = await createScanned(ctx, tools, { night: uniforms.uNight, seconds: uniforms.uTime, wet: uniforms.uWet, photo, clearLens });
      scanned = s; scanReach = s.reach; ctx.scene.add(s.feet);
      for (const g of groups) embody(g);
    }, { standard: true });
    // Every field any mode uses, so that all groups have one shape: many shapes made the step below clearly slower.
    const u = undefined, BLANK = { mode: u, members: u, x: u, z: u, y: u, e: u, s: u, i: u, dir: u, lane: u, run: u, squeeze: u, hemmed: u, it: u, side: u, wide: u, behind: 0, clear: u, spare: u, yields: false, tx: u, tz: u, reach: u, hx: u, hz: u, up: u, rug: u, rugH: u, table: u, lawn: u, deck: u, pram: u, cases: u,
      place: u, waiting: u, idle: u, asked: u, lead: u, way: u, k: u, arrive: u, faces: u, ended: u, pace: u, car: u, rise: u, deckY: u, next: u, lit: u, kerb: u, looks: u, bold: u, boldTo: u, hurry: u, aim: u, sway: u, stood: u };
    /** Some of those who walk push a pram. Not a matter of rand(), whose order decides where everybody is. */
    function maybePram(g) {
      const [p] = g.members, x = g.e ? g.e.xz[0] : g.x, z = g.e ? g.e.xz[1] : g.z;
      if ((g.mode !== 'path' && g.mode !== 'roam') || g.run || g.e?.steps || p.child) return;
      if (Math.hypot(x - STATION[0], z - STATION[1]) < STATION[2] && (p.seed * 53.3) % 1 < STATION[3]) {
        const last = g.members.at(-1), pulls = last.back > 0.5 ? [last] : g.members.filter((q) => !q.child && (q === p || (q.seed * 7.7) % 1 < 0.7)); // nobody walks where a suitcase rolls
        for (const q of pulls) { q.luggage = chooseCase(q); q.pose = POSE_PULL; q.flags &= ~(F_TOTE | F_UMBRELLA); }
        g.cases = true; g.room = g.members.length < 2 ? 0.55 : 0.8;
        return;
      }
      if ((p.seed * 41.7) % 1 > (PRAM_PLACES.find(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r)?.[3] ?? PRAMS)) return;
      p.pram = choosePram(p); p.pose = POSE_PUSH; p.flags &= ~(F_TOTE | F_UMBRELLA);
      g.pram = p; g.speed = Math.min(g.speed, 1.3); g.room = g.members.length < 2 ? 0.7 : 0.85;
    }
    function addGroup(g) {
      if (count + g.members.length > MAX_PEOPLE) return;
      for (const p of g.members) p.round = p.offx = p.offz = 0; // here, as other features bring people of their own
      maybePram(g);
      groups.push(Object.assign({ ...BLANK, side: rand() ** 0.8, wide: 0, kerb: 0, looks: 0, bold: null, hurry: 0, id: nextId++, h: rand() * Math.PI * 2, phase: rand() * 7, v: 0, speed: 0, pause: 0, px: 0, pz: 0, ax: 0, az: 0, room: g.members.length < 2 ? 0.4 : g.mode === 'stand' ? 0.95 : 0.65, shrink: 1, file: 1, filing: 0, balk: 0, hold: 9, over: 0, passing: 0, hemmed: 0, aim: 0, sway: 0, fresh: true, held: 0, rank: rand(), shown: 0, lx: 1e6, lz: 1e6 }, g));
      count += g.members.length;
      if (scanned) embody(groups[groups.length - 1]);
      return groups[groups.length - 1];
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
      for (const p of out) p.flags &= F_HAT;
      return out;
    }
    function jogger() {
      const p = person(0, 0, 0);
      p.flags &= F_HAT; p.top = TOP.TEE; p.shirt = packed(pick(SPORTY), 0.15); p.belly = 0; p.girth = between(0.92, 1);
      while ((p.seed * 23.3) % 1 < 0.18 || ((p.seed * 23.3) % 1 > 0.3 && (p.seed * 23.3) % 1 < 0.44)) p.seed = rand() * 100; // no striped or checked shirts
      p.legs = rand() < 0.5 ? LEGS_IN.SHORTS : LEGS_IN.TROUSERS; p.trousers = packed(LEGS[0], 0.2);
      if (p.style === HAIR.LONG) p.style = HAIR.TAIL;
      return [p];
    }
    const pace = (members) => (members.length > 1 ? between(0.95, 1.25) : between(1.1, 1.65));

    /** A free place to wait on a platform, taken from now on: mostly where the front half of the tram stops, a good step back from the kerb. */
    function platformSpot(it, pair) {
      const { kerb, w } = it.on;
      for (let t = 0; t < 8; t++) {
        const k = kerb[Math.min(kerb.length - 3, 2 + Math.floor((1 - rand() ** 1.5) * (kerb.length - 4)))], o = pair ? w / 2 + 0.15 : between(0.75, w - 0.3);
        const x = k.x + k.rx * o, z = k.z + k.rz * o;
        if (badSpot(x, z) || byPost(x, z, pair ? 0.5 : 0.4) || it.taken.some((q) => Math.hypot(q.x - x, q.z - z) < 1.3)) continue;
        const place = { x, z, h: Math.atan2(-k.rx, -k.rz) + between(-0.7, 0.7) };
        it.taken.push(place);
        return place;
      }
      return null;
    }

    function spawnOn(it) {
      if (it.kind === 'path') {
        if (!isOpen(it)) return;
        const run = rand() < (green.has(bkey(Math.floor(it.xz[0] / CELL), Math.floor(it.xz[1] / CELL))) ? 0.14 : 0.012);
        const members = run ? jogger() : company();
        addGroup({ mode: 'path', run, e: it, s: rand() * it.len, i: 0, dir: rand() < 0.5 ? 1 : -1, lane: between(LEFT, 1), members, speed: run ? between(2.4, 3.3) : pace(members), y: it.y });
      } else if (it.kind === 'plaza') {
        const standing = rand() < 0.55, members = standing ? null : company(), p = plazaPoint(it, standing, members ? span(members) : 0);
        if (!p) return;
        if (standing) addGroup({ mode: 'stand', x: p[0], z: p[1], y: 0.05, members: rand() < 0.3 ? [person(0, 0, 0, POSE_PHONE)] : circle(rand() < 0.6 ? 2 : rand() < 0.7 ? 3 : 4) });
        else addGroup({ mode: 'roam', it, x: p[0], z: p[1], tx: p[0], tz: p[1], y: 0.05, members, reach: span(members), speed: pace(members) });
      } else if (it.kind === 'platform') {
        const pair = it.on.w > 1.7 && rand() < 0.25, place = platformSpot(it, pair);
        if (!place) return;
        const members = pair ? circle(2) : [person(0, 0, 0, rand() < 0.45 ? POSE_PHONE : POSE_NONE)];
        addGroup({ mode: 'stand', waiting: true, x: place.x, z: place.z, y: it.on.top ?? 0.3, at: highAt(place.x, place.z), h: place.h, it, place, members });
      } else if (it.kind === 'bench') {
        if (solidAt(it.x, it.z) || solidAt(it.x + Math.sin(it.h) * 0.5, it.z + Math.cos(it.h) * 0.5)) return;
        const two = rand() < 0.4, side = between(0.3, 0.5) * (rand() < 0.5 ? 1 : -1);
        const members = [person(side, 0, between(-0.15, 0.15), POSE_BENCH)];
        if (two) members.push(person(-side, 0, between(-0.15, 0.15), POSE_BENCH));
        for (const p of members) p.flags &= ~F_UMBRELLA; // the bag stands beside the feet
        const x = it.x - Math.sin(it.h) * 0.03, z = it.z - Math.cos(it.h) * 0.03;
        addGroup({ mode: 'sit', x, z, hx: x, hz: z, h: it.h, y: 0, bench: it.seat, up: 0, rug: null, members });
      } else if (it.kind === 'table') {
        const { table } = it, seat = tables.chair + 0.02, seats = table.seats || [[seat, 0], [-seat, 0], ...(table.third ? [[0, -seat]] : [])], n = table.long ? 2 + Math.floor(rand() * 5) : rand() < 0.25 ? 1 : rand() < 0.6 ? 2 : seats.length;
        const members = seats.slice(0, n).map(([side, back, turn = Math.atan2(side, back)]) => person(side, back, turn + between(-0.12, 0.12), POSE_CHAIR)); // faces the table
        for (const p of members) p.flags &= ~F_UMBRELLA; // the bag stands beside the feet
        addGroup({ mode: 'sit', table, x: it.x, z: it.z, hx: it.x, hz: it.z, h: table.rot, y: 0, deck: table.y, up: 0, rug: null, room: 1.15, members });
      } else if (it.kind === 'stall') { // behind a market stall, or before it
        const p = person(0, 0, between(-0.15, 0.15), rand() < 0.4 ? POSE_TALK : POSE_NONE);
        if (it.sells) p.flags &= ~(F_PACK | F_BAG | F_TOTE | F_UMBRELLA);
        addGroup({ mode: 'stand', x: it.x, z: it.z, y: 0.05, h: it.h, rank: it.sells ? 0.1 : rand(), stood: Infinity, members: [p] }); // close to the stall on purpose
      } else if (it.kind === 'boards') { // at the harbour pool, on a towel or on the steps
        const members = it.h === undefined ? picnic().slice(0, 2) : [person(0, 0, between(-0.3, 0.3), POSE_KNEES)], rug = it.h === undefined ? person(0, 0, 0) : null;
        if (rug) Object.assign(rug, { flags: F_RUG, shirt: packed(pick(RUGS), 0.15), size: 1, girth: 1 });
        addGroup({ mode: 'sit', x: it.x, z: it.z, hx: it.x, hz: it.z, h: it.h ?? rand() * 6.28, y: 0.02, deck: it.y, up: 0, rug, members });
      } else if (it.kind === 'lawn') {
        if (!trunks) { lawnsWaiting.push(it); return; }
        const p = lawnPoint(it);
        if (!p) return;
        const members = picnic(), rug = members.length > 1 || rand() < 0.4 ? person(0, 0, 0) : null;
        if (rug) Object.assign(rug, { flags: members.length > 1 ? F_RUG | F_BAG : F_RUG, // the bit of the shoulder bag: the basket on the rug
          shirt: packed(pick(RUGS), 0.15), size: 1, girth: members.length > 2 ? 1.15 : 1 });
        addGroup({ mode: 'sit', lawn: true, x: p[0], z: p[1], hx: p[0], hz: p[1], y: 0.02, up: 0, rug, members });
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
    let share = 1, shareStanding = 1, shareSitting = 1, shareSmall = 1, wet = false;
    ctx.sky?.onChange((sky) => {
      const i = Math.max(1, OUT.findIndex(([h]) => h >= sky.time)), [h0, v0] = OUT[i - 1], [h1, v1] = OUT[i];
      wet = sky.rain > 0;
      share = (v0 + ((v1 - v0) * (sky.time - h0)) / (h1 - h0)) * (wet ? 0.65 : 1);
      shareStanding = share * (wet ? 0.35 : 1); // nobody stands around chatting in the rain
      shareSitting = wet ? 0 : share * share;   // nor sits on wet grass, and few do at night
      shareSmall = share * (sky.time < 7 || sky.time > 20 ? 0.2 : 1); // babies are asleep at home
      uniforms.uWet.value = wet ? 1 : 0;
    });
    const isOut = (g) => g.rank < (g.table ? (wet && !g.table.roofed ? 0 : share * (1 - 4 * tables.closing(g.table))) : g.mode === 'sit' ? shareSitting : g.mode === 'stand' && !g.waiting ? shareStanding : g.pram ? shareSmall : share);

    const GROUP_SIZE = 1.4;
    function populate(cell) {
      for (const it of cell.items) {
        if (it.taken) it.taken.length = 0;
        const n = it.pop / (it.kind !== 'path' && it.kind !== 'plaza' ? 1 : GROUP_SIZE);
        for (let k = Math.floor(n + rand()); k > 0; k--) spawnOn(it);
      }
    }

    // ---------- Keep the surroundings populated.
    let onPlatforms = false;
    const quays = []; // the platforms, as items
    /** The tram platforms are laid some seconds after the start. */
    function addPlatforms() {
      onPlatforms = true;
      for (const on of ctx.platforms) {
        if (on.w < 1.3 || on.kerb.length < 8) continue; // no room to stand back
        const { x, z } = on.kerb[on.kerb.length >> 1], c = cellAt(x, z), pop = Math.min(8, 2 + density(x, z) * 25);
        const it = { kind: 'platform', x, z, on, pop, taken: [] };
        c.items.push(it); c.pop += pop; quays.push(it);
        if (c.active) for (let k = Math.floor(pop + rand()); k > 0; k--) spawnOn(it);
      }
    }
    /** Do all of g have room to stand with the middle of the group at x,z: no bollard, bin or parked bike where their feet are, and no wall? */
    const standsFree = (g, x, z) => ctx.crowd.placesOf(g).every(([a, b]) => !byPost(a + x - g.x, b + z - g.z, 0.25) && !solidAt(a + x - g.x, b + z - g.z));
    /** Who has come to stand where something is moves a little, before anybody sees them: when they come, and behind the loading screen once more for each list that posts.js has added. */
    function clearOfPosts() {
      if (!ctx.postsIndexed) return;
      const known = ctx.posts.length, gone = new Set();
      for (const g of groups) {
        if (g.mode !== 'stand' || g.stood >= known) continue;
        g.stood = known;
        if ((g.shown && ctx.timings.ready) || standsFree(g, g.x, g.z)) continue;
        let spot = null;
        if (g.place) { // on a platform
          ctx.crowd.leavePlace(g);
          for (let t = 0; t < 4 && !spot; t++) if ((g.place = spot = platformSpot(g.it, g.members.length > 1)) && !standsFree(g, spot.x, spot.z)) { ctx.crowd.leavePlace(g); spot = null; }
        } else for (let k = 0; k < 32 && !spot; k++) {
          const d = 0.4 * (1 + (k >> 3)), x = g.x + Math.sin(k * 0.785) * d, z = g.z + Math.cos(k * 0.785) * d;
          if (!badSpot(x, z) && standsFree(g, x, z)) spot = { x, z };
        }
        if (spot) { g.x = spot.x; g.z = spot.z; } else gone.add(g);
      }
      if (gone.size) groups = groups.filter((g) => !gone.has(g) || void (count -= g.members.length));
    }
    let active = [], since = 1e9; // since: seconds since the last refresh
    const reach = Math.ceil((RADIUS + CELL) / CELL);
    function refresh(fx, fz) {
      if (!onPlatforms && ctx.platforms) addPlatforms();
      active = active.filter((c) => (c.active = Math.hypot(c.x - fx, c.z - fz) < RADIUS + KEEP));
      const kept = [];
      count = 0;
      if (!baysKnown && ctx.baysAt) { // car parks are laid out after the first people sat down (traffic/parked.js), behind the loading screen
        baysKnown = true;
        groups = groups.filter((g) => !(g.lawn && EDGES.some(([i, j]) => ctx.baysAt(g.x + i, g.z + j))));
      }
      for (const g of groups) if (Math.hypot(g.x - fx, g.z - fz) < RADIUS + KEEP || g.fresh) { kept.push(g); count += g.members.length; }
      groups = kept;
      const cx = Math.floor(fx / CELL), cz = Math.floor(fz / CELL), until = performance.now() + 5;
      for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) {
        const c = cells.get(bkey(cx + i, cz + j));
        if (!c || c.active || Math.hypot(c.x - fx, c.z - fz) > RADIUS) continue;
        if (performance.now() > until) { since = 1e9; clearOfPosts(); return; } // the rest in the next frame
        c.active = true; active.push(c); populate(c); queueWidths(c);
      }
      clearOfPosts();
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
    /** The pieces of path e that cross a street at its traffic lights: from, to (m along e), and a place and direction to ask for the light. The map calls few of them crossings. */
    const NONE = [];
    function litPieces(e) {
      const lightAt = ctx.streetDetails?.lightAt;
      if (!lightAt) return NONE;
      if (e.lit) return e.lit;
      e.lit = NONE;
      let last = null;
      const wide = e.hw + Math.abs(e.off), sides = [0, wide, -wide]; // on a slant one side of the path gets there first
      for (let i = 0; i < e.cum.length - 1; i++) {
        const l = e.cum[i + 1] - e.cum[i], n = Math.ceil(l / 0.4), ax = e.xz[2 * i], az = e.xz[2 * i + 1], ux = (e.xz[2 * i + 2] - ax) / (l || 1), uz = (e.xz[2 * i + 3] - az) / (l || 1);
        for (let k = 0; k <= n; k++) {
          const d = n ? (l * k) / n : 0, x = ax + ux * d, z = az + uz * d, s = e.cum[i] + d;
          const w = sides.find((o) => lightAt(x - uz * o, z + ux * o, ux, uz));
          if (w === undefined) last = null;
          else if (last) last.to = s;
          else { if (e.lit === NONE) e.lit = []; e.lit.push(last = { from: s, to: s, x: x - uz * w, z: z + ux * w, ux, uz }); }
        }
      }
      for (const l of e.lit) { l.e = e; l.before = waitingSpot(e, l.from, -1); l.after = waitingSpot(e, l.to, 1); }
      return e.lit;
    }
    /** [x, z] of the middle of path e, q metres along it. */
    function pointOn(e, q) {
      let i = 0;
      while (i < e.cum.length - 2 && q > e.cum[i + 1]) i++;
      const t = (q - e.cum[i]) / (e.cum[i + 1] - e.cum[i] || 1), j = 2 * i;
      return [e.xz[j] + (e.xz[j + 2] - e.xz[j]) * t, e.xz[j + 1] + (e.xz[j + 3] - e.xz[j + 1]) * t];
    }
    /** Where to wait for the crossing that begins at s, m along e: back (-1: towards its start) to where one stands on no track or street, and on no cycle path if that is not far. NaN: nowhere. */
    function waitingSpot(e, s, back) {
      for (const [bad, far] of [[badSpot, 3], [inLane, 12]]) for (let d = 0.5; d < far; d += 0.4) {
        const q = Math.max(0, Math.min(e.len, s + back * d));
        if (!bad(...pointOn(e, q))) return q;
        if (q === 0 || q === e.len) break;
      }
      return NaN;
    }
    /** The crossing whose waiting place is within `reach` metres of s along e, for g who walks towards dir, if the light there is red now or will be when they get to the street. */
    function redAhead(g, e, dir, s, reach) {
      const { lightAt } = ctx.streetDetails || NONE;
      for (const l of litPieces(e)) {
        const d = dir > 0 ? l.before - s : s - l.after;
        if (!(d >= 0 && d < reach) || (g.bold === e && (dir > 0 ? l.to <= g.boldTo : l.from >= g.boldTo))) continue;
        const later = (dir > 0 ? l.from - l.before : l.after - l.to) / USUAL; // s to the street; from far back nobody would find a moment that is green now and then
        if (lightAt(l.x, l.z, l.ux, l.uz, later)?.green === false || (later < 4 && lightAt(l.x, l.z, l.ux, l.uz)?.green === false)) return l;
      }
      return null;
    }
    // Not everybody waits for the green when nothing comes: some look left and right, then walk over quickly or run. Nobody with a child, a pram or a suitcase does.
    const daring = (g) => !g.pram && !g.cases && (g.members[0].seed * 29.3) % 1 < DARING && !g.members.some((p) => p.child);
    const runs = (g) => (g.members[0].seed * 71.9) % 1 < 0.35;
    /** g stands at the red light of crossing g.lit: looks round, and sets g.bold and g.boldTo (how far along that path) once it is safe to go. */
    function lookRound(g, dt) {
      if (!daring(g)) return;
      g.kerb += dt;
      const t = g.kerb - 1 - 2 * ((g.members[0].seed * 13.7) % 1);
      g.looks = t < 0 ? 0 : t < 0.9 ? 1 : t < 1.9 ? -1 : 0; // left first: that is where the nearest cars come from
      if (t < 2.1) return;
      const { e } = g.lit, dir = e !== g.e ? (e.a === (g.dir > 0 ? g.e.b : g.e.a) ? 1 : -1) : g.dir, way = dir > 0 ? e.lit : [...e.lit].reverse();
      let last = g.lit; // or the next half, if there is no place to stand between the two
      for (const o of way) if ((o.from - last.from) * dir > 0 && !(dir > 0 ? o.before > last.to : o.after < last.from)) last = o;
      const over = dir > 0 ? last.to : last.from, to = dir > 0 ? last.after : last.before, end = dir > 0 ? e.len : 0, node = dir > 0 ? e.b : e.a; // to: past the tracks that lie outside the lights
      const goesOn = Number.isNaN(to) || (Math.abs(end - over) < 0.3 && node.some((o) => o !== e && litPieces(o).some((q) => (o.a === node ? q.from < 0.3 : q.to > o.len - 0.3)))); // on another path: too long to look over
      if (!goesOn && emptyStreet(pointOn(e, dir > 0 ? g.lit.before : g.lit.after), pointOn(e, to), runs(g) ? RUN : BRISK)) { g.bold = e; g.boldTo = to; g.lit = null; g.pause = 0; }
      g.kerb -= 2.1; // or they look left and right again
    }
    /** Can one go from a to b at `speed` before anything that drives gets there? Also what stands at its own light counts: it may start. */
    function emptyStreet([ax, az], [bx, bz], speed) {
      const lx = bx - ax, lz = bz - az, l2 = lx * lx + lz * lz || 1, time = Math.sqrt(l2) / speed + 1.2;
      const comes = (x, z, dx, dz, v, half) => {
        const t = Math.max(0, Math.min(1, ((x - ax) * lx + (z - az) * lz) / l2)), rx = ax + lx * t - x, rz = az + lz * t - z;
        const d = Math.hypot(rx, rz) - half, ahead = rx * dx + rz * dz;
        return ahead > -half && (d < 8 || (ahead > (d < 25 ? 0.35 : 0.8) * d && d < 4 + Math.min(Math.max(11, v) * time, v * time + 0.7 * time * time))); // it gains up to 1.4 m/s each second
      };
      for (const v of ctx.traffic?.vehicles || []) if (!v.gone && v.heading !== null && comes(v.x, v.z, Math.sin(v.heading), Math.cos(v.heading), v.speed, v.type.length / 2)) return false;
      for (const t of ctx.trams?.list || []) if (t.state !== 'away') for (const c of t.cars) if (c.visible && c.depth <= 2 && comes(c.x, c.z, c.dx, c.dz, t.speed, 5.6)) return false;
      const { position, heading, speed: v } = ctx.player;
      return !(bike.on && !ctx.player.walking && v > 0.5 && comes(position.x, position.z, Math.sin(heading), Math.cos(heading), v, 1));
    }
    // At a junction the next path is picked in proportion to how busy it is, which keeps the crowd
    // where the density map wants it instead of letting it diffuse into the side streets.
    function nextPath(g, node) {
      let sum = 0, choice = null;
      for (const o of node) {
        if (o === g.e || !isOpen(o) || ((g.pram || g.cases) && o.steps)) continue;
        sum += o.w;
        if (rand() * sum < o.w) choice = o;
      }
      return choice;
    }
    function nextEdge(g) {
      const e = g.e, node = g.dir > 0 ? e.b : e.a, choice = node.includes(g.next) && isOpen(g.next) ? g.next : nextPath(g, node);
      g.next = null;
      if (!choice) { turnBack(g); g.s = Math.max(0, Math.min(e.len, g.s)); return; }
      if (choice.cross && !e.cross && !g.fresh && !g.run && oncoming(choice)) { // wait at the kerb
        g.s = Math.max(0, Math.min(e.len, g.s)); g.pause = between(0.4, 0.8);
        return;
      }
      const stop = !g.fresh && redAhead(g, choice, choice.a === node ? 1 : -1, choice.a === node ? 0 : choice.len, 0.5);
      if (stop && !litPieces(e).some((l) => (g.dir > 0 ? l.to > e.len - 0.3 : l.from < 0.3))) { // nor halfway across
        g.s = Math.max(0, Math.min(e.len, g.s)); g.pause = 0.5; g.next = choice; g.lit = stop;
        return;
      }
      const over = g.dir > 0 ? g.s - e.len : -g.s;
      g.e = choice; g.dir = choice.a === node ? 1 : -1;
      g.s = g.dir > 0 ? Math.min(over, choice.len) : Math.max(0, choice.len - over);
      g.i = g.dir > 0 ? 0 : choice.cum.length - 2;
      g.y = choice.y;
      if (!g.fresh && (e.lanes || choice.lanes)) { // from where they are on a wide pavement, not from the end of the path
        const { xz, cum } = choice, j = 2 * g.i, first = cum[g.i + 1] - cum[g.i], l = (first || 1) * g.dir, ux = (xz[j + 2] - xz[j]) / l, uz = (xz[j + 3] - xz[j + 1]) / l;
        const k = g.dir > 0 ? 0 : xz.length - 2, rx = g.x - g.px - xz[k], rz = g.z - g.pz - xz[k + 1];
        const along = litPieces(choice).length ? Math.min(over, choice.len) : Math.min(Math.max(over, rx * ux + rz * uz), first, choice.len * 0.8); // not past a red light
        g.s = g.dir > 0 ? along : choice.len - along;
        g.wide = rz * ux - rx * uz - (placeIn(g, choice, g.dir, null) - g.over) * g.shrink - g.sway;
      }
    }
    const turnTo = (h, want, k) => h + Math.atan2(Math.sin(want - h), Math.cos(want - h)) * k;

    /** Is there no room for group g, moved by dx,dz to x+dx,z+dz? Whoever walks on the outside must fit too. */
    function tight(g, x, z, dx, dz, half = g.members.length > 1 ? 0.7 : 0.3) {
      const d = Math.hypot(dx, dz) || 1, body = half / d;
      if (d > 0.5 && [0.35, 0.7].some((k) => ctx.postAt?.(x + dx * k, z + dz * k, 0.25, dx, dz))) return true; // on the way there
      return !!(inWay(x + dx, z + dz, dx, dz) || inWay(x + dx * (1 + body), z + dz * (1 + body), dx, dz));
    }

    /** Back along the path. What they walk round stays on the same side of the street, so on their other side. here: on the side where they are, for now. */
    function turnBack(g, here = false) {
      g.dir = -g.dir; g.aim = -g.aim; g.sway = -g.sway; g.wide = -g.wide; g.side = 1 - g.side; g.next = null;
      const lane = here ? -g.lane : g.lane;
      if (g.e?.lanes) g.wide -= ((g.lane + lane) * g.e.hw - 2 * g.over) * g.shrink; // from where they are over to the other side, little by little
      g.lane = lane;
    }

    /** p, whose place is x,z, on the way towards ux,uz, gives way to a post they touch: like somebody who slides round it, and drifts back into place behind it. Sets p.offx and p.offz. */
    function roundPost(p, x, z, ux, uz, dt) {
      const off = Math.hypot(p.offx, p.offz);
      if (!off && !byPost(x, z, SLIM)) return;
      const back = Math.max(0, 1 - (HOP * 0.6 * dt) / (off || 1));
      let qx = x + p.offx * back, qz = z + p.offz * back, side = 0;
      for (let k = 0; k < 3; k++) {
        const hit = byPost(qx, qz, SLIM);
        if (!hit) break;
        let rx = qx - hit.x, rz = qz - hit.z;
        side ||= p.round ||= rx * uz - rz * ux < 0 ? -1 : 1;
        if (rx * ux + rz * uz < 0) { rx += uz * side * HOP * 0.6 * dt; rz -= ux * side * HOP * 0.6 * dt; } // it is in front of them: past it on the side where they are already
        const d = Math.hypot(rx, rz) || 1, out = Math.max(d, hit.r + SLIM + 0.005) / d;
        qx = hit.x + rx * out; qz = hit.z + rz * out;
      }
      if (!side) p.round = 0;
      else if (byPost(qx, qz, SLIM - 0.05) && Math.hypot(p.x - x, p.z - z) < 1.5) { p.round = -side; qx = p.x; qz = p.z; } // between two of them: stays, and tries the other side
      if (solidAt(qx, qz) && !solidAt(x, z)) { p.round = -p.round; qx = x + p.offx * 0.8; qz = z + p.offz * 0.8; }
      const far = Math.max(1, Math.hypot(qx - x, qz - z) / 1.5); // something long: at last through it
      p.offx = (qx - x) / far; p.offz = (qz - z) / far;
    }

    // Personal space: every few frames groups that are too close, or will be in a moment, drift apart
    // (ax, az = where to). Looking ahead lets people who meet head-on pass each other on the right.
    const HOP = 3.4; // m/s, the fastest anybody gets out of the way
    const SLIM = 0.2; // m from the middle of somebody to their side
    const ASIDE = [0, 0.5, -0.5, 0.8, -0.8, 1.1, -1.1, 1.4, -1.4]; // m from the middle of the path, past something that stands there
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
        if (g.fresh || g.mode === 'sit' || g.mode === 'led' || !isOut(g)) continue;
        const ix = Math.floor(g.x / HASH), iz = Math.floor(g.z / HASH);
        let sx = 0, sz = 0;
        g.hold = 9;
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
          const l = crowdHash.get(hkey(ix + i, iz + j));
          if (l) for (const o of l) {
            if (o === g) continue;
            const room = g.room + o.room, rx = g.x - o.x, rz = g.z - o.z;
            // Somebody slower ahead, going the same way: walk past on the left, or keep a step behind.
            if (g.mode === 'path' && g.v > 0.1 && o.v > 0.1 && g.ux * o.ux + g.uz * o.uz > 0.8) {
              const lead = -rx * g.ux - rz * g.uz, beside = Math.abs(rx * g.uz - rz * g.ux), space = room + 0.75;
              if (lead > 0 && lead < space + 0.8 && beside < room * 0.75) {
                if (g.speed > o.speed + 0.12 && !g.squeeze) g.passing = 1.5;
                g.hold = Math.min(g.hold, lead < space ? o.v * 0.8 : o.v * 1.05);
              } else if (g.passing > 0 && lead > -0.6 && lead < space && beside < room * 1.6) g.passing = 1;
            }
            const wx = g.ux * g.v - o.ux * o.v, wz = g.uz * g.v - o.uz * o.v, w2 = wx * wx + wz * wz;
            // Separation at the closest moment within the next AHEAD seconds.
            const t = w2 > 0.01 ? Math.max(0, Math.min(AHEAD, -(rx * wx + rz * wz) / w2)) : 0;
            let dx = rx + wx * t, dz = rz + wz * t, d = Math.hypot(dx, dz);
            let gap = room - d;
            if (gap <= 0) continue;
            // Two or three abreast on a footpath: one behind the other until they have passed.
            if (g.mode === 'path' && g.members.length > 1 && g.e.hw < 1.5) g.filing = 2;
            gap -= Math.max(0, g.room - 0.55) * (1 - g.file) + Math.max(0, o.room - 0.55) * (1 - o.file);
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
          const ok = !tight(g, g.x - g.px, g.z - g.pz, x, z) && !(g.mode === 'stand' && !g.place && byPost(g.x - g.px + x, g.z - g.pz + z, g.members.length > 1 ? 0.7 : 0.25));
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

    /** Will something drive over this crossing in a moment? */
    function oncoming(e) {
      if (!zoneCount) return false;
      const p = e.xz;
      for (let i = 0; i < p.length - 2; i += 2) {
        const n = Math.ceil((e.cum[i / 2 + 1] - e.cum[i / 2]) / 1.5);
        for (let k = 0; k <= n; k++) if (zoneAt(p[i] + ((p[i + 2] - p[i]) * k) / n, p[i + 1] + ((p[i + 3] - p[i + 1]) * k) / n)?.ahead) return true;
      }
      return false;
    }

    let frame = 0;
    const bike = { on: false, x: 0, z: 0, fx: 0, fz: 0, reach: 0 };
    function step(g, dt) {
      let go = g.pause > 0 ? 0 : Math.min(g.hold, wet && !g.run ? g.speed * 1.15 : g.speed), zone = null;
      if (go) { g.lit = g.fresh || g.mode !== 'path' ? null : redAhead(g, g.e, g.dir, g.s, 0.2 + g.v * 0.4); if (g.lit) go = 0; } // lit: waits for the walker's green there
      if (g.v > 0.5) { g.kerb = 0; g.looks = 0; } else if (g.lit) lookRound(g, dt); else if (!(g.pause > 0)) g.looks = 0; // at the end of a path they start for a moment every half second
      if (g.bold && !g.lit && (g.mode !== 'path' || (g.e === g.bold ? (g.boldTo - g.s) * g.dir < 0 : g.next !== g.bold))) g.bold = null; // they are over, or went another way
      const dash = g.bold && go ? (runs(g) ? RUN : BRISK) : 0;
      if (dash) go = Math.max(go, dash);
      g.hurry += Math.max(-dt * 2, Math.min(dt * 3, (dash === RUN ? 1 : 0) - g.hurry)); // how far they have gone over from walking to running
      if (zoneCount && !g.fresh && g.mode !== 'led') {
        const ux = Math.sin(g.h), uz = Math.cos(g.h);
        zone = zoneAt(g.x, g.z);
        if (zone) {
          // Caught in its way: finish crossing quickly, or (walking along it, standing) step off sideways below.
          if (zone.ahead && go && Math.abs(ux * zone.dz - uz * zone.dx) > 0.5) { go = Math.max(2.6, g.speed); zone = null; }
        } else if (go && zoneAt(g.x + ux * (0.6 + g.v * 0.4), g.z + uz * (0.6 + g.v * 0.4))) { // let it pass; but a car may wait for them in turn
          go = 0;
          g.held += dt;
          if (g.held > PATIENCE) { g.held = 0; turnBack(g, true); g.tx = g.x; g.tz = g.z; } // back along the path, on the side where they are, or to another place on the square
        } else if (!g.lit) g.held = 0;
      }
      if (g.pause > 0) g.pause -= dt;
      g.balk -= dt; g.filing -= dt;
      g.file += ((g.filing > 0 ? 0 : 1) - g.file) * Math.min(1, dt * 2);
      g.v += (go - g.v) * Math.min(1, dt * 4);
      let tx = g.x, tz = g.z;
      g.mx = null; // the middle of the path beside them, for those on one
      const check = g.fresh || (frame + g.id) % 12 === 0;
      if (g.mode === 'path') {
        const strays = Math.abs(g.wide) > 0.4 && g.behind > 0.6; // cuts a corner of a wide pavement: the place on the path waits for them
        g.s += g.dir * g.v * dt * (strays ? 0.25 : 1);
        if (g.s < 0 || g.s > g.e.len) nextEdge(g);
        const { xz, cum } = g.e;
        while (g.i < cum.length - 2 && g.s > cum[g.i + 1]) g.i++;
        while (g.i > 0 && g.s < cum[g.i]) g.i--;
        const j = 2 * g.i, l = cum[g.i + 1] - cum[g.i] || 1, t = (g.s - cum[g.i]) / l;
        const ux = ((xz[j + 2] - xz[j]) / l) * g.dir, uz = ((xz[j + 3] - xz[j + 1]) / l) * g.dir;
        const cx = xz[j] + (xz[j + 2] - xz[j]) * t, cz = xz[j + 1] + (xz[j + 3] - xz[j + 1]) * t;
        g.passing -= dt; g.hemmed -= g.v * dt;
        g.over += ((g.passing > 0 && !g.squeeze && g.lane >= LEFT ? Math.min(0.95, g.spare ?? 0) : 0) - g.over) * Math.min(1, dt * 1.6);
        g.mx = cx; g.mz = cz;
        if (g.lane < LEFT) g.lane = Math.min(LEFT, g.lane + 0.1 * g.v * dt); // turned back, and little by little over to the right again
        const lat = g.lane * g.e.hw - g.over + g.dir * g.e.off; // keep to the right, like (most) people do
        const beside = besides(g) - g.wide, most = (g.e.lanes ? 0.55 : 1) * g.v * dt, shift = g.fresh || ctx.loading.active ? beside : Math.max(-most, Math.min(most, beside));
        g.wide += shift;
        if (check) {
          const more = g.members.length > 1, body = more ? 0.7 : 0.35, look = more ? 1.6 : 1.1;
          // Seen in time: in file until the last one is past it as well. One of several walks half a metre in front of the middle then.
          const ahead = (d, o) => [cx + ux * d - uz * o, cz + uz * d + ux * o], post = (d) => ctx.postAt?.(...ahead(d, lat), more ? 0.8 : 0.5, ux, uz);
          if (post(look) || post(look / 2) || solidAt(...ahead(look, lat + body)) || solidAt(...ahead(look, lat - body))) g.hemmed = look + 1.2; // half way: the path may have a bend
          g.squeeze = g.hemmed > 0 && !g.clear;
          // A bollard or a lamp in the middle of the path itself: past it on whichever side is free, seen a little earlier.
          if (!g.squeeze) g.aim = 0;
          else {
            const stands = (o) => [0.5, 1.1, 1.7].some((d) => ctx.postAt?.(...ahead(d, o), 0.28, ux, uz));
            if (stands(g.aim)) g.aim = ASIDE.find((o) => !stands(o) && !solidAt(...ahead(1, o)) && !inLane(...ahead(1, o))) ?? 0;
          }
          if (g.fresh) g.sway = g.aim;
          if (g.fresh && g.squeeze) g.shrink = 0;
          if (!isOpen(g.e) && solidAt(cx + ux * 0.9, cz + uz * 0.9) && !solidAt(cx, cz)) turnBack(g); // a terrace went up here meanwhile
          if (!g.fresh && !g.run && !g.e.cross && rand() < 0.0012 && !g.lit && g.v > 0.5 && !badSpot(cx, cz)) g.pause = between(3, 10); // to look at something; not while they wait at a crossing, or they would miss the green
        }
        g.shrink += ((g.squeeze ? 0 : 1) - g.shrink) * Math.min(1, dt * 3);
        g.sway += (g.aim - g.sway) * Math.min(1, dt * 3.5);
        const off = lat * g.shrink + g.sway + g.wide;
        tx = cx - uz * off; tz = cz + ux * off;
        const drift = g.fresh || !dt ? 0 : shift / dt, v = Math.max(0.1, g.v);
        const want = strays ? Math.atan2(tx - g.x, tz - g.z) : Math.atan2(ux * v - uz * drift, uz * v + ux * drift);
        const turn = Math.min(1, dt * 5), swing = (g.members.length > 1 ? 3 : 6) * dt; // rad: two abreast swing round each other
        g.h = g.fresh ? want : g.h + Math.max(-swing, Math.min(swing, turnTo(0, want - g.h, turn)));
      } else if (g.mode === 'roam') {
        const dx = g.tx - g.x + g.px, dz = g.tz - g.z + g.pz, d = Math.hypot(dx, dz);
        if (d < 0.6) {
          if (rand() < 0.35 && !badSpot(g.x, g.z)) g.pause = between(3, 15);
          const p = plazaPoint(g.it, false, g.reach);
          if (p) {
            let ok = true;
            const n = Math.ceil(Math.hypot(p[0] - g.x, p[1] - g.z) / 0.4); // small steps, or the way cuts through the corner of a house
            for (let k = 1; k < n && ok; k++) {
              const x = g.x + ((p[0] - g.x) * k) / n, z = g.z + ((p[1] - g.z) * k) / n;
              ok = inPlaza(g.it, x, z) && roomy(x, z, g.reach) && (k < 4 || !byPost(x, z, Math.min(0.7, g.reach + 0.1))); // the first metre: they may have come to stand beside a post
            }
            if (ok) { g.tx = p[0]; g.tz = p[1]; } else if (!(g.pause > 0)) g.pause = 0.5;
          }
        } else {
          g.h = turnTo(g.h, Math.atan2(dx, dz), Math.min(1, dt * 4));
          tx = g.x - g.px + (dx / d) * g.v * dt; tz = g.z - g.pz + (dz / d) * g.v * dt;
        }
        if (d < 0.6) { tx = g.x - g.px; tz = g.z - g.pz; }
      } else if (g.mode === 'led') {
        g.wide = 0;
        [tx, tz] = g.lead(g, dt, turnTo);
      } else { tx = g.x - g.px; tz = g.z - g.pz; }

      // Step aside for the bike.
      g.yields = false;
      let flee = false, wx = g.ax, wz = g.az, quick = 2.5;
      if (bike.on && !g.table && !g.rise) { // a table is solid: the bike cannot get at them
        const rx = g.x - bike.x, rz = g.z - bike.z, onFoot = ctx.player.walking;
        let { fx, fz, reach } = bike, ahead = rx * fx + rz * fz;
        // Who walks up to somebody on foot walks round them in time, from whichever side they come: seen from them, then.
        const meets = onFoot && g.mode !== 'sit' && g.v > 0.3 && Math.abs(rx * Math.cos(g.h) - rz * Math.sin(g.h)) < 1.3
          && (g.members.length > 1 || rx * Math.sin(g.h) + rz * Math.cos(g.h) < 0.8 || ctx.player.speed < 0.3 || fx * Math.sin(g.h) + fz * Math.cos(g.h) < 0.5); // somebody alone who is overtaken: as for the bike
        if (meets) { fx = -Math.sin(g.h); fz = -Math.cos(g.h); reach = (g.members.length > 1 ? 4 : 3) + Math.max(0, ctx.player.speed); ahead = rx * fx + rz * fz; }
        if (ahead > (meets && g.members.length > 1 ? -3 : -0.8) && ahead < reach) { // the last of them has to be past
          const right = -rx * fz + rz * fx, room = meets ? 0.9 : g.members.length > 1 ? 1.7 : 1.3;
          if (meets && g.members.length > 1) g.filing = 1; // one behind the other, past the visitor
          if (Math.abs(right) < room) {
            const sign = right < 0 ? -1 : 1, base = (tx - bike.x) * -fz + (tz - bike.z) * fx;
            // The side they are on, else the other. Past somebody on foot also closer where it is narrow, and in the last two metres they stay on their side.
            const level = ahead < 2 && (meets || (onFoot && g.members.length < 2 && g.v > 0.3 && Math.abs(right) > 0.4));
            let push = null, wall = true;
            // Beside a kerb they rather take the side of the houses, and rather squeeze past than step into the road.
            const pass = (to) => [bike.x - fz * sign * to, bike.z + fx * sign * to], road = (to) => +inLane(...pass(to));
            const kerb = meets && !inLane(bike.x, bike.z) && road(room);
            const sides = level ? [room, 0.65] : !meets ? (onFoot ? [room, -room, 0.65, -0.65] : [room, -room]) : kerb && !road(-room) ? [-room, 0.65, -0.65, room] : [room, 0.65, -room, -0.65];
            for (const to of kerb ? sides.sort((a, b) => road(a) - road(b)) : sides) {
              const by = sign * to - base;
              if (meets && inWay(...pass(to), -fx, -fz)) continue; // there is a wall where they would pass
              wall = false;
              if (!tight(g, tx, tz, -fz * by, fx * by, meets ? 0.3 : undefined)) { push = by; break; }
            }
            flee = g.yields = true; quick = meets ? 2 : 5;
            if (push !== null) { wx = -fz * push; wz = fx * push; } else if (onFoot && ahead < 2) { wx = g.px; wz = g.pz; } else wx = wz = 0; // at the water's edge: rather stand still
            if (push === null && meets && ahead > 0.6 && ahead < 1.6 && (wall || Math.abs(right) < 0.6) && g.balk <= 0 && g.mode !== 'led') { g.balk = 3; turnBack(g, true); g.tx = g.x; g.tz = g.z; } // no way past: back
          }
        }
      }
      if (zone) {
        const lat = (g.x - zone.x) * zone.dz - (g.z - zone.z) * zone.dx, base = (tx - zone.x) * zone.dz - (tz - zone.z) * zone.dx;
        let push = (lat < 0 ? -1 : 1) * (zone.room + 0.15) - base;
        if (tight(g, tx, tz, zone.dz * push, -zone.dx * push)) {
          push = -push - 2 * base;
          if (tight(g, tx, tz, zone.dz * push, -zone.dx * push)) push = 0;
        }
        wx = zone.dz * push; wz = -zone.dx * push; quick = 5;
      }
      if (g.mode === 'sit') { // gets up first, and sits down again once back on the rug
        const away = Math.hypot(g.px, g.pz) > 0.15;
        g.up = Math.max(0, Math.min(1, g.up + (flee || away ? 4 : -1.5) * dt));
        if (g.up < 0.6) quick = 0;
      }
      const far = Math.hypot(wx - g.px, wz - g.pz), kp = Math.min(1, dt * quick, far ? (HOP * dt) / far : 1);
      if (g.mode === 'sit' && dt) g.v = (far * kp) / dt;
      g.px += (wx - g.px) * kp; g.pz += (wz - g.pz) * kp;

      if (g.mode === 'path' && !g.fresh && !ctx.loading.active) {
        // Rounds corners off, no faster than a hurried step: at a bend their side of the path is suddenly metres away.
        g.behind = Math.hypot(tx + g.px - g.x, tz + g.pz - g.z);
        const k = Math.min(1, dt * 6, (flee || zone ? HOP + 1.6 * g.v : Math.abs(g.wide) > 0.4 ? 0.1 + 1.15 * g.v : 0.4 + 1.6 * g.v) * dt / (g.behind || 1));
        g.x += (tx + g.px - g.x) * k; g.z += (tz + g.pz - g.z) * k;
      } else { g.x = tx + g.px; g.z = tz + g.pz; }
      if (check && (g.px || g.pz)) {
        if (solidAt(g.x, g.z)) g.px = g.pz = g.ax = g.az = 0;
        else if (tight(g, g.x - g.px, g.z - g.pz, g.px, g.pz)) g.ax = g.az = 0; // it got narrower along the way: back to the middle
      }
      g.phase += ((g.v * dt) / (g.run ? 2 : STRIDE)) * Math.PI * 2;
      g.fresh = false;
    }

    // ---------- For features that lead somebody (trams/boarding.js): mode 'led', where lead(g, dt, turnTo) returns the next [x, z].
    /** Can one walk straight from a to b, on foot all the way: no walls, posts, tracks or car roads? */
    function wayFree(ax, az, bx, bz) {
      const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.45);
      for (let k = 1; k <= n; k++) {
        const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n;
        if (badSpot(x, z) || byPost(x, z, 0.3)) return false;
      }
      return true;
    }
    /** The nearest place within r on each footpath around, nearest first. */
    function pathsNear(x, z, r) {
      const found = [], seen = new Set(), cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const e of cells.get(bkey(cx + i, cz + j))?.items || []) {
        if (e.kind !== 'path' || e.cross || seen.has(e)) continue;
        seen.add(e);
        let best = null, bd = r;
        for (let k = 0; k < e.xz.length - 2; k += 2) {
          const ax = e.xz[k], az = e.xz[k + 1], dx = e.xz[k + 2] - ax, dz = e.xz[k + 3] - az, l2 = dx * dx + dz * dz || 1;
          const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(px - x, pz - z);
          if (d < bd) { bd = d; best = { e, d, x: px, z: pz, i: k / 2, s: e.cum[k / 2] + t * Math.sqrt(l2) }; }
        }
        if (best && isOpen(e)) found.push(best);
      }
      return found.sort((a, b) => a.d - b.d);
    }
    ctx.crowd = {
      get scanned() { return scanned; }, get groups() { return groups; }, stops: quays, add: addGroup, platformSpot, wayFree, pathsNear, badSpot, isOut,
      remove(g) { const i = groups.indexOf(g); if (i >= 0) { groups.splice(i, 1); count -= g.members.length; } },
      /** Where each of a group stands: [x, z]. */
      placesOf(g) {
        const cos = Math.cos(g.h), sin = Math.sin(g.h);
        return g.members.map(({ side, back, near }) => [g.x - (cos * side + sin * back) * near, g.z + (sin * side - cos * back) * near]);
      },
      /** Companions who stand together, each as a group of their own from here on, in the same places. */
      part(g) {
        const at = this.placesOf(g), all = g.members.map((p, k) => ({ ...g, x: at[k][0], z: at[k][1], h: g.h + p.yaw, px: 0, pz: 0, members: [Object.assign(p, { side: 0, back: 0, yaw: 0, near: 1 })], room: 0.4 }));
        for (const one of all.slice(1)) Object.assign(one, { id: nextId++, it: null, place: null });
        groups.splice(groups.indexOf(g), 1, ...all);
        return all;
      },
      leavePlace(g) { const l = g.it?.taken, i = l ? l.indexOf(g.place) : -1; if (i >= 0) l.splice(i, 1); g.place = null; },
    };

    // ---------- Drawing.
    const painted = clearLens(dress(new THREE.MeshLambertMaterial({ name: 'people' }), uniforms, true, ctx.quality === 'cinematic'));
    const plain = clearLens(dress(new THREE.MeshLambertMaterial({ name: 'people-far' }), uniforms, false));
    const depth = new THREE.MeshDepthMaterial();
    depth.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\n${POSE_GLSL}`)
        .replace('#include <begin_vertex>', 'vec3 transformed = position; vec3 pplN = vec3(0.0, 1.0, 0.0); pplPose(transformed, pplN);');
    };
    function crowd(level, name) {
      const geo = bodyGeometry(THREE, level), shadow = level > 0;
      const m = new THREE.InstancedMesh(geo, shadow ? painted : plain, MAX_PEOPLE);
      const attr = (key) => {
        const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX_PEOPLE * 4), 4);
        a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(key, a); return a;
      };
      const c = { mesh: m, n: 0, anim: attr('aAnim'), look: attr('aLook'), col: attr('aCol'), body: attr('aBody') };
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false; // culled per person below
      m.castShadow = shadow; m.receiveShadow = shadow; m.customDepthMaterial = depth;
      m.count = 0; m.name = name;
      return c;
    }
    // Made once the index is done, so neither geometry nor shaders add to the loading time.
    let close, near, far, crowds, tableware, prams, luggage, warm = false;
    function* createCrowds() { // 50 ms in all
      close = crowd(2, 'people-close'); yield;
      near = crowd(1, 'people-near'); yield;
      far = crowd(0, 'people-far');
      crowds = [close, near, far]; yield;
      tableware = createTableware(ctx, uniforms.uTime); yield;
      prams = createPrams(ctx, uniforms.uNight); yield;
      luggage = createLuggage(ctx, uniforms.uNight); yield;
      // Compile in the background, then show: no hitch when the first person appears.
      const show = () => { warm = true; };
      const probe = new THREE.Group();
      for (const m of [...crowds.map((c) => c.mesh), prams.mesh, luggage.mesh]) overLamplight(m);
      probe.add(...crowds.map((c) => c.mesh), tableware.mesh, prams.mesh, luggage.mesh);
      ctx.background('people', ctx.renderer.compileAsync(probe, ctx.camera, ctx.scene).then(show, show).finally(() => ctx.scene.add(...crowds.map((c) => c.mesh), tableware.mesh, prams.mesh, luggage.mesh)));
      for (const m of [...crowds.map((c) => c.mesh), prams.mesh, luggage.mesh]) ctx.prepare(m); // their shadows
    }

    function draw(c, g, p, x, y, z, h, phase, amp, pose) {
      const i = c.n++, m = c.mesh.instanceMatrix.array, o = i * 16, q = i * 4;
      const s = p.size, w = s * p.girth, sin = Math.sin(h), cos = Math.cos(h);
      m[o] = cos * w; m[o + 1] = 0; m[o + 2] = -sin * w; m[o + 3] = 0;
      m[o + 4] = 0; m[o + 5] = s; m[o + 6] = 0; m[o + 7] = 0;
      m[o + 8] = sin * s; m[o + 9] = 0; m[o + 10] = cos * s; m[o + 11] = 0;
      m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1;
      let a = c.anim.array; a[q] = phase; a[q + 1] = amp; a[q + 2] = pose; a[q + 3] = p.seed;
      a = c.look.array; a[q] = p.flags + 0.99 * (1 - g.shown * (1 - p.gone)); a[q + 1] = p.head; a[q + 2] = g.lx - x; a[q + 3] = g.lz - z;
      a = c.col.array; a[q] = p.shirt; a[q + 1] = p.trousers; a[q + 2] = p.skin; a[q + 3] = p.hair;
      a = c.body.array; a[q] = p.hips; a[q + 1] = p.belly; a[q + 2] = p.style; a[q + 3] = p.top + 8 * p.legs;
    }

    /** No blades of grass through the rugs: a sheet below each that only terrain-grass.js sees, as over the steps of landmarks. */
    const sheets = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.8, 1.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#77736c' }), 200);
    sheets.count = 0; sheets.name = 'landmark-steps'; // the name it looks for
    sheets.layers.set(2); sheets.frustumCulled = false; sheets.userData.noTile = true;
    const overParks = new THREE.Group(), at = new THREE.Matrix4();
    overParks.renderOrder = 2.6; overParks.add(sheets); ctx.scene.add(overParks);
    function flattenGrass() {
      let n = 0;
      for (const g of groups) if (g.rug && n < 200) sheets.setMatrixAt(n++, at.makeRotationY(g.rugH ??= g.h).setPosition(g.hx, ctx.heightAt(g.hx, g.hz) + 0.4, g.hz));
      sheets.count = n; sheets.instanceMatrix.needsUpdate = true;
    }

    /** The rug stays where it was spread, and follows the slope. */
    function drawRug(c, g) {
      const o = c.n * 16, m = c.mesh.instanceMatrix.array, x = g.hx, z = g.hz;
      draw(c, g, g.rug, x, ctx.heightAt(x, z) + 0.04, z, g.rugH ??= g.h, 0, 0, POSE_NONE);
      const sx = (ctx.heightAt(x + 0.8, z) - ctx.heightAt(x - 0.8, z)) / 1.6, sz = (ctx.heightAt(x, z + 0.8) - ctx.heightAt(x, z - 0.8)) / 1.6;
      m[o + 1] = m[o] * sx + m[o + 2] * sz; m[o + 9] = m[o + 8] * sx + m[o + 10] * sz;
    }

    const frustum = new THREE.Frustum(), vp = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(), 1.5), look = new THREE.Vector3();
    let planting = null, lighting = null, lampsKnown = 0;
    ctx.onUpdate((dt) => {
      if (!indexed) {
        if (!indexing) return;
        if (ctx.spare(() => indexing.next().done)) { indexed = true; indexing = null; ctx.mark('peopleIndexed'); }
        return;
      }
      if (!warm) return;
      const cam = ctx.camera, cp = cam.position;
      // Centre of interest: the bike, or in the fly-over the ground in the middle of the view.
      let fx = ctx.player.position.x, fz = ctx.player.position.z;
      const flying = ctx.mode === 'fly';
      if (flying) {
        const high = cp.y - ctx.heightAt(cp.x, cp.z);
        for (const c of crowds) c.mesh.visible = high < HIDE_ABOVE;
        low = high < HIDE_ABOVE;
        if (!low) return;
        cam.getWorldDirection(look);
        const t = look.y < -0.1 ? high / -look.y : 0;
        fx = cp.x + look.x * t; fz = cp.z + look.z * t;
      } else { low = true; for (const c of crowds) c.mesh.visible = true; }

      frame++;
      uniforms.uTime.value = (uniforms.uTime.value + dt) % 3600;
      if ((since += dt) > 0.3) { since = 0; refresh(fx, fz); if (!benches) findBenches(fx, fz); if (!tables) findTables(fx, fz); flattenGrass(); } // may ask for another go
      measureWidths(fx, fz);
      if (!lighting && ctx.lampHeads?.length > lampsKnown) { // sky-hung-lamps.js adds more some time later
        lighting = indexLamps(ctx.lampHeads, lampsKnown);
        lampsKnown = ctx.lampHeads.length;
      }
      if (lighting?.next().done) lighting = null;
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
      bike.reach = pl.walking ? 1 + Math.max(0, pl.speed) * 0.6 : 1.5 + Math.max(0, pl.speed) * 1.3;

      cam.updateMatrixWorld();
      frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      if (frame % 3 === 1) findVehicles(fx, fz);
      floor.update(cp.x, cp.z);
      if (frame % 6 === 0) keepApart();
      close.n = near.n = far.n = 0;
      tableware.begin(); prams.begin(); luggage.begin();
      scanned?.begin(dt);
      let out = 0, small = 0, travel = 0;
      const ride = ctx.mode === 'ride', foot = pl.walking ? 1 : 0, clear = CLEAR[foot];
      cam.getWorldDirection(look);
      for (const g of groups) {
        // People dissolve into view and out of it, over about half a second.
        const here = isOut(g);
        if (here) { out += g.members.length; if (g.pram) small++; if (g.cases) travel++; }
        g.shown = here ? Math.min(1, g.shown + dt * 2) : Math.max(0, g.shown - dt * 2);
        if (!g.shown) continue;
        if (uniforms.uNight.value > 0.05 && (g.fresh || g.lx === 1e6 || (frame + g.id) % 12 === 0)) findLamp(g, cp);
        step(g, dt);
        // Their own last height tells the deck of a footbridge from the street below it; the first time, bridge paths are up.
        const sin = Math.sin(g.h), cos = Math.cos(g.h), gy = (g.at = ctx.heightAt(g.x, g.z, g.at ?? g.e?.from));
        const d = Math.hypot(g.x - cp.x, gy - cp.y, g.z - cp.z);
        ball.center.set(g.x, gy + 1, g.z);
        if (d > 30 && !frustum.intersectsSphere(ball)) continue; // close ones may still throw a shadow into view
        // The corner of a house may jut out between two looks ahead (see step): along the wall then, not through it.
        if (g.mx !== null && solidAt(g.x, g.z) && !solidAt(g.mx, g.mz)) {
          let free = 0, wall = 1; // found to a centimetre: with coarser steps they shake
          for (let k = 0; k < 7; k++) { const u = (free + wall) / 2; if (solidAt(g.mx + (g.x - g.mx) * u, g.mz + (g.z - g.mz) * u)) wall = u; else free = u; }
          g.x = g.mx + (g.x - g.mx) * free; g.z = g.mz + (g.z - g.mz) * free;
        }
        const c = d < CLOSE ? close : d < NEAR ? near : far;
        if (g.rug) drawRug(c, g);
        const feet = d < FEET && g.mode !== 'sit'; // near enough to see what the shoes stand on
        for (const p of g.members) {
          // Where it gets narrow, companions fall in behind each other.
          const row = Math.min(g.shrink, g.file), side = p.side * row, back = p.back + (1 - row) * (p.side > 0 ? 0.55 : p.back > 0.5 ? 0.75 : -0.55);
          let x = g.x - cos * side - sin * back, z = g.z + sin * side - cos * back;
          // The way is free for the middle of the group. A companion with a wall in their place comes closer, and moves out again after it.
          if ((side || back) && !g.table) { // chairs were free when they were put out, and a terrace or a parasol is solid as a whole
            const blocked = (k) => solidAt(g.x + (x - g.x) * k, g.z + (z - g.z) * k);
            if (p.near < 1) { const k = Math.min(1, p.near + dt * 0.7); if (!blocked(k)) p.near = k; }
            while (p.near > 0 && blocked(p.near)) p.near = Math.max(0, p.near - 0.2);
            x = g.x + (x - g.x) * p.near; z = g.z + (z - g.z) * p.near;
          }
          if (d < 60 && (g.mode === 'path' || g.mode === 'roam' || (g.mode === 'stand' && g.stood !== Infinity))) {
            roundPost(p, x, z, sin, cos, dt);
            x += p.offx; z += p.offz;
          }
          if (foot && bike.on && !g.table && g.mode !== 'sit') { // a bend in the path, or a hurried visitor: shoulders slide past each other
            const rx = x - bike.x, rz = z - bike.z, off = Math.hypot(rx, rz) || 1e-3, k = SHOULDERS / off;
            if (k > 1 && !solidAt(bike.x + rx * k, bike.z + rz * k)) { x = bike.x + rx * k; z = bike.z + rz * k; }
          }
          p.x = x; p.z = z;
          // Nobody stands in a corner of the picture: who gets nearer to the lens than the rider is dissolves, quickly.
          const ahead = ride && d < 7 ? (x - cp.x) * look.x + (z - cp.z) * look.z : 9;
          if (ahead < 9 || p.gone) p.gone = Math.max(0, Math.min(1, p.gone + dt * (ahead > -1 && ahead < (p.gone && !foot ? clear + 0.4 : clear) && (!foot || Math.hypot(x - cp.x, z - cp.z) < clear) ? 6 : -4)));
          if (p.gone === 1) continue;
          // Shorter legs take more steps. Phase offset keeps companions from marching in lockstep.
          const ground = g.deck ?? (g.bench ? g.bench.y - g.bench.roll * side * p.near : null) ?? (c === far && !feet ? gy : ctx.heightAt(x, z, gy));
          if (!feet) p.lift = null;
          else if (p.lift == null) p.lift = p.step = floor.above(x, z, ground);
          else {
            if ((frame + g.id) % 6 === 0) p.step = floor.above(x, z, ground);
            p.lift += (p.step - p.lift) * Math.min(1, dt * 12); // up and down the kerb
          }
          if (g.table && Math.hypot(x - cp.x, z - cp.z) > CUPS[foot]) tableware.add(g, p, x, z, d); // goes with its owner, whom lens-fade.js hides from there on
          let y = ground + (p.lift ?? g.y);
          if (g.rise) y += (g.deckY - y) * g.rise; // on the step of a tram
          if (p.pram || p.luggage) (p.pram ? prams : luggage).add(g, p, x, y, z, g.h + p.yaw, d, dt, (px, pz) => { const at = c === far && !feet ? gy : ctx.heightAt(px, pz, gy); return at + (feet ? floor.above(px, pz, at) : g.y); }, solidAt);
          if (p.scan && d < scanReach && scanned.draw(g, p, x, y, z, g.h + p.yaw, d)) continue;
          const step = g.run ? 1 : 1 - 0.24 * ((p.seed * 27.1) % 1); // some take shorter steps, and more of them
          draw(c, g, p, x, y, z, g.h + p.yaw, g.phase / (p.size * step) + p.seed, g.run ? Math.max(0, g.v / 2.1) : step * Math.min(1, g.v / 1.2),
            p.pose >= POSE_KNEES ? p.pose + 0.99 * g.up : (p.pram ? POSE_PUSH + p.pram.hands / 4 : p.luggage ? POSE_PULL + 0.06 * p.luggage.stand : p.pose) || (g.pause > 1 && g.members.length === 1 ? POSE_PHONE : POSE_NONE));
        }
      }
      for (const c of crowds) {
        c.mesh.count = c.n;
        for (const [a, size] of [[c.mesh.instanceMatrix, 16], [c.anim, 4], [c.look, 4], [c.col, 4], [c.body, 4]]) {
          a.clearUpdateRanges(); a.addUpdateRange(0, c.n * size); a.needsUpdate = c.n > 0;
        }
      }
      tableware.end(); prams.end(); luggage.end();
      ctx.stats.people = out; ctx.stats.prams = small; ctx.stats.travellers = travel;
      ctx.stats.peopleScanned = scanned?.end() ?? 0;
      ctx.stats.peopleDrawn = close.n + near.n + far.n + ctx.stats.peopleScanned; // rugs included
    });
  },
};
