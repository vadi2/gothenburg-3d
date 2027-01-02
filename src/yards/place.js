// Where hedges and beds of shrubs stand between the houses of the suburbs: along the walls between the entrances, along
// the paths of the estate, and in beds on its lawns. The map knows none of them; they are invented, always in the same places.
import { isClear } from './outskirts-clear.js';
import { Grid, Table } from '../core/spatial.js';
import { flatToXZArray, distSqToSegment, pointInRing, ringBounds } from '../core/geo.js';
import { KUGGEN_MIDDLE } from '../core/kuggen-paving.js';
import { KERBED, roadWidth } from '../core/road-width.js';
import { classify } from '../buildings/classify.js';
import { LAMELLA, MODERN } from '../buildings/styles.js';
import { orient, signedArea } from '../buildings/shapes.js';
import { MARGIN } from '../features/posts.js';
import { indexGreen } from '../features/terrain-tree-beds.js';
import { OTHERS } from './estates.js';
import { GARDEN } from './hogsbo-grounds.js';
import { pavedGardens } from './paving.js';
import { PAD } from './doors.js';
import { placePlots } from './plots.js';
import { placeRowGardens } from './anggarden.js';
import { placeSurveyed, openGates } from './surveyed-edges.js';
import { TRACED } from './traced-fences.js';
import { placeSteps } from './garden-steps.js';
import { placeGardens } from './gardens.js';
import { byPlanks } from '../bridges/plank-shore.js';
import { onSlipway } from '../bridges/slipway.js';
import { placePlanters } from './planters.js';
import { placePark } from './park.js';
import { doorSpot, placeShopPaths, slabDepth } from './shop-paths.js';
import { placeThickets } from './thicket.js';
import { placeGardenBushes, STEMS } from './garden-bushes.js';
import { far as farLists } from './far.js';
import { PLOT_ROWS, plotRing } from './kortedala-allotments.js';
import { PLOT_ROWS as JARNBROTT_ROWS } from './jarnbrott-allotments.js';
import { placeCourtPlants } from './court-plants.js';
import { placeCourtRows } from './court-rows.js';
import { placeAllotments } from './allotments.js';
import { PLACED } from './placed-rocks.js';
import { placeRocks } from './rocks.js';
import { ALLOTMENT_THINGS } from './allotment-square.js';
import { COURTYARD_THINGS } from './brantings-courts.js';
import { SLOPE_THINGS } from './nursery-slope.js';
import { REDBERG_THINGS } from './redbergslid-courts.js';
import { KLIPPAN_THINGS } from './klippan-garden.js';
import { SILVERKALLA_THINGS } from './silverkalla-beds.js';
import { TERRACE_GARDEN_THINGS } from './gotaplatsen-garden.js';
import { TERRACE_WALL_ROWS } from './masthugg-terrace-yard.js';
import { GARDEN_ROWS } from './karralund-gardens.js';
import { FLATS_ROWS } from './motorway-flats-gardens.js';
import { YARD_TABLES } from './anggarden-yards.js';
import { PAVILION_ROWS } from './pavilion-garden.js';
import { PLACE_ROWS } from './harlanda-places.js';
import { HUSEN_HEDGES } from './kvibergshusen-yards.js';
import { TRAM_HEDGES } from './kviberg-tram-yards.js';
import { ROW_BOARDS, ROW_HEDGES, ROW_TABLES } from './harlanda-rows.js';
import { layersOf } from '../core/spare-time.js';
import { DEEPEST, nearKerb } from '../core/near-kerb.js';

const DRAWN_GARDEN = GARDEN.flat(); // allotments that hogsbo-grounds.js draws
const TOWN = 1500;        // m from Gustaf Adolfs torg: closer in, yards are paved
const HOMES = new Set([undefined, null, 'apartments', 'residential', 'dormitory']);
const SQUARES = [[235, 2550, 350, 2670], [355, 1925, 450, 2000], [-2822, 2378, -2758, 2438], [-1968, 914, -1920, 957], [-1002, 2684, -920, 2752]]; // Doktor Fries torg and the entrance of Chalmers: paving and shops; the pool Plaskis; Stigbergstorget; the mirror pool in Botaniska. [x0, z0, x1, z1]
// Streets beyond the edge of the map, which only outskirts.js knows, where a yard still reaches them: x, z of both ends, half the width.
const FAR_STREETS = [[4614, -722, 4677, -763, 3.5], [4677, -763, 4711, -780, 3.5], [4711, -780, 4779, -807, 3.5]]; // along the home for the old, Björkekärr
const FROM_WALL = 1;      // m from the wall to the middle of a row
const DOOR = 2;           // m to each side of an entrance that stay free
const FRONT = 3.2;        // m before a shop window that stay free, more where its slabs reach further
const ROOM = 0.9;         // m from the middle of a row to a path, a lamp, a trunk
const YARD = 38;          // m from a house: its yard
const WALKS = new Set(['footway', 'path', 'cycleway', 'pedestrian']);
const PAVED = 2.1, TO_WALL = 5.4; // m wide with their kerb, and as much wider where a wall is that near
const STREET = 18;        // m to look for a wide street
const PLOT = 15;          // m; at most one bed on the lawn in each square of this size
const BEHIND = 0.85, BESIDE = 1.1, EDGE = 3; // m from parking bays to the middle of the hedge; how much further out the edge of the asphalt may lie
const HOGSBO_SOUTH = [-4000, 4200, -1480, 4860], WAY_IN = 5; // [x0, z0, x1, z1]: here also the hedges along paths and parking bays leave a gap before a door, up to so many metres from it
const TRAMPOLINE = 1.8;   // m, half as wide as one: gardens.js
const LONGEST = 12;       // m, of one row: the ground bends
const MARKET = [-2395, 3945, -2275, 4065]; // Axel Dahlströms torg: a square with shops, no beds of a yard. [x0, z0, x1, z1]
const PIER_END = [-3065, 815, -3000, 915]; // Eriksberg's first pier: boards over the water, no beds in the photos either

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/**
 * Generator: pauses often. Returns rows { x, z, rot, len, kind: 'hedge' | 'shrubs' | 'fence' | 'wall' | 'blocks' | 'railing' | 'steel', luck, h, tall?, up? } with their middle in x, z and
 * their length along (sin rot, cos rot), and how many there are of each sort.
 * Visitors get what it returns from a file (../core/baked.js): plain data only, and what it does to ctx on the way does not happen for them. features/yards.js makes the rocks solid.
 */
export function* placeRows(ctx) {
  const data = yield* layersOf(ctx, ['landuse', 'roads'], { bedrock: { bedrock: [] }, soil: { brush: [] }, 'plot-edges': {}, 'garden-steps': {}, 'garden-paving': { areas: [], paved: [] }, 'garden-bushes': { bushes: [] }, 'beyond-rails': { tracks: [] }, 'far-houses': { buildings: [] } });
  const { terrain } = ctx, onGreen = indexGreen(data.landuse.landuse);
  yield;
  const doors = new Grid(8), trees = new Grid(8), rails = new Grid(16), homes = new Grid(40), rows = [], count = { wall: 0, path: 0, bay: 0, bed: 0, plot: 0, border: 0, villa: 0, planter: 0, park: 0, thicket: 0, court: 0, koloni: 0, seat: 0, bush: 0, survey: 0 };
  const e = ctx.buildings.entrances ?? []; // none if the houses were given up
  for (let i = 0; i < e.length; i += 2) {
    doors.insert([e[i], e[i + 1]], e[i] - DOOR, e[i + 1] - DOOR, e[i] + DOOR, e[i + 1] + DOOR);
    if (i % 4000 === 0) yield;
  }
  // Shops: nothing grows before the window, and hedges and walls stay open where one walks in.
  const fronts = new Grid(8), ways = []; // ways: [x, z] of every shop door and along the paths to them
  for (const s of ctx.shops ?? []) {
    if (s.indoor) continue;
    const deep = Math.max(FRONT, slabDepth(s) + 0.5), r = s.w / 2 + deep;
    fronts.insert({ s, deep }, s.x - r, s.z - r, s.x + r, s.z + r);
    ways.push(doorSpot(s, 0), doorSpot(s, 2.2));
  }
  const byShop = (x, z) => fronts.at(x, z).some(({ s, deep }) => { const dx = x - s.x, dz = z - s.z, out = dx * s.nx + dz * s.nz; return out > -0.5 && out < deep && Math.abs(dx * s.nz - dz * s.nx) < s.w / 2 + 0.3; });
  let n = 0;
  for (const t of ctx.trees.list) { trees.insert(t, t.x - ROOM, t.z - ROOM, t.x + ROOM, t.z + ROOM); if (!(++n % 1000)) yield; }
  for (const s of [...data.roads.segments.filter((s) => s.t === 'rail'), ...data['beyond-rails'].tracks]) {
    const p = flatToXZArray(s.p), r = 4;
    for (let i = 0; i + 3 < p.length; i += 2) rails.insert([p[i], p[i + 1], p[i + 2], p[i + 3]], Math.min(p[i], p[i + 2]) - r, Math.min(p[i + 1], p[i + 3]) - r, Math.max(p[i], p[i + 2]) + r, Math.max(p[i + 1], p[i + 3]) + r);
  }
  yield;

  const wide = (s) => s.width > 6 || KERBED.has(s.cls);
  const widest = data.roads.segments.reduce((w, s) => (s.t === 'road' ? Math.max(w, roadWidth(s)) : w), 0), far = { x: 0, z: 0, dist: 0 }; // dist: m from there to the nearest wide street, at least
  // A disc of more than half a metre is asked about as five small ones, in a cross. Mostly nothing is near: one question about the whole disc shows that first.
  const touch = (x, z, r) => ctx.postAt?.(x, z, r);
  const post = (x, z, r) => {
    if (r <= 0.5) return touch(x, z, r);
    if (r < MARGIN && !touch(x, z, r + 1e-6)) return null;
    const o = r - 0.5;
    return touch(x, z, 0.5) || touch(x + o, z, 0.5) || touch(x - o, z, 0.5) || touch(x, z + o, 0.5) || touch(x, z - o, 0.5);
  };
  const anyRoad = ctx.roadsNearby();
  const byStreet = (x, z, room, byWall) => {
    const reach = Math.max(room, 0.6);
    // Spots are asked about in rows: from where the last one was one often knows that no wide street can be near enough.
    if (far.dist - Math.hypot(x - far.x, z - far.z) > widest / 2 + DEEPEST + reach + PAVED + byWall) return false;
    const big = nearKerb(ctx, x, z, STREET, wide);
    far.x = x; far.z = z; far.dist = big ? big.street : STREET;
    return big !== null && big.dist < big.seg.width / 2 + reach + (KERBED.has(big.seg.cls) ? PAVED + byWall : 0.4);
  };
  /** Lawn or garden, away from everything that is walked, ridden or stood on. room: m from the edge of a path. wild: in a wood instead. cling: on rock, too. */
  const free = (x, z, room = ROOM, byWall = 0, stone = false, wild = false, cling = false) => {
    // All of these must hold, in whatever order: what costs next to nothing is asked first.
    for (const s of SQUARES) if (x > s[0] && x < s[2] && z > s[1] && z < s[3]) return false;
    if (ctx.terraceAt?.(x, z) || byPlanks(x, z) || onSlipway(x, z)) return false; // the stone floor of a landmark, the planks at Lindholmen's dock
    if (ctx.farLineAt?.(x, z, true)) return false; // the streets, hedges and beds of outskirts.js
    if (ctx.baysAt?.(x, z)) return false; // parking bays, and the asphalt round them
    if (ctx.farPaved?.(x, z)) return false; // the car parks, yards and courts of far-yards.js
    if (isClear(x, z)) return false; // the paths and yards of outskirts-clear.js
    for (const d of doors.at(x, z)) if (Math.hypot(d[0] - x, d[1] - z) < DOOR) return false;
    if (byShop(x, z)) return false;
    for (const t of trees.at(x, z)) if (Math.hypot(t.x - x, t.z - z) < ROOM) return false;
    for (const r of rails.at(x, z)) if (distSqToSegment(x, z, r[0], r[1], r[2], r[3]) < 16) return false;
    for (const [ax, az, bx, bz, half] of FAR_STREETS) if (distSqToSegment(x, z, ax, az, bx, bz) < (half + room) ** 2) return false;
    if (!wild && terrain.woodAt?.(x, z) > 0.4) return false;
    const road = anyRoad(x, z, 3 + room);
    if (road && road.dist < (road.seg.width || 2) / 2 + room - 0.05) return false;
    if (ctx.blockedAt(x, z) || !(stone || wild || terrain.pavedAt(x, z) < 0.45 || onGreen(x, z)) || ctx.pitchAt?.(x, z) || (!cling && terrain.rockAt?.(x, z))) return false;
    return !byStreet(x, z, room, byWall) && !post(x, z, Math.max(0.75, room - 0.6));
  };
  const taken = new Table(6, 3); // x, z and what stands there: its place in `kinds`, 0 where only nothing may grow
  taken.kinds = ['', 'hedge', 'shrubs'];
  const spot = (x, z, kind) => {
    if (!taken.kinds.includes(kind)) taken.kinds.push(kind);
    taken.add(x, z, taken.kinds.indexOf(kind));
  };
  const crowded = (x, z, r = 1.7) => taken.near(x, z, r).some((q) => (taken.data[q] - x) ** 2 + (taken.data[q + 1] - z) ** 2 < r * r);
  const hedged = (x, z, r, any) => {
    const { data: spots, kinds } = taken;
    return taken.near(x, z, r).some((q) => {
      const kind = kinds[spots[q + 2]];
      return (any ? kind : kind === 'hedge' || kind === 'shrubs') && Math.hypot(spots[q] - x, spots[q + 1] - z) < r;
    });
  };
  const add = (x, z, dx, dz, len, kind, sort, luck, h) => {
    const many = Math.max(1, Math.ceil(len / 0.8)); // from end to end
    for (let i = 0; i <= many; i++) { const a = (i / many - 0.5) * len; spot(x + dx * a, z + dz * a, kind); }
    const row = { x, z, rot: Math.atan2(dx, dz), len, kind, luck, h };
    rows.push(row);
    count[sort]++;
    return row;
  };
  /** Rows wherever ok(m) holds between a and b metres along a line. */
  const along = (ax, az, dx, dz, a, b, ok, make) => {
    let from = null;
    for (let m = a; ; m += 0.5) {
      const on = m <= b && ok(ax + dx * m, az + dz * m);
      if (on && from === null) from = m;
      if (from !== null && (!on || m - from >= LONGEST)) {
        const to = on ? m : m - 0.5;
        if (to - from >= 2.4) make(ax + (dx * (from + to)) / 2, az + (dz * (from + to)) / 2, to - from);
        from = on ? m : null;
      }
      if (m > b) return;
    }
  };

  const onTrack = (x, z) => rails.at(x, z).some((r) => distSqToSegment(x, z, r[0], r[1], r[2], r[3]) < 4);
  const drives = pavedGardens(data['garden-paving']), lawn = (x, z) => (terrain.pavedAt(x, z) < 0.45 || onGreen(x, z)) && !drives.on(x, z);
  const shopPaths = yield* placeShopPaths(ctx.shops ?? [], {
    lawn, taken: (x, z) => !!post(x, z, 0.5),
    blocked: (x, z) => !!ctx.blockedAt(x, z) || onTrack(x, z) || !!ctx.pitchAt?.(x, z) || trees.at(x, z).some((t) => Math.hypot(t.x - x, t.z - z) < 0.5),
    way: (x, z) => { const road = anyRoad(x, z, 5); return !!((road && road.dist < (road.seg.width || 2) / 2) || ctx.baysAt?.(x, z) || ctx.terraceAt?.(x, z)); },
  });
  ways.push(...shopPaths.spots);
  const open = new Grid(8);
  for (const w of ways) open.insert(w, ...w, ...w);
  const surveyed = yield* placeSurveyed(ctx, { ...data['plot-edges'], ...TRACED }, { add, doors: { near: (x, z, r) => [...doors.near(x, z, r), ...open.near(x, z, r)] }, post, onTrack, byShop });
  const occupy = (x, z) => taken.add(x, z, 0);
  const steps = yield* placeSteps(ctx, data['garden-steps'], { doors, onTrack, post, edges: rows, occupy });
  count.stairs = steps.count;
  for (const [x, z] of ways) doors.insert([x, z], x - DOOR, z - DOOR, x + DOOR, z + DOOR); // only now: a stair may lead to a shop
  const shopSlabs = shopPaths.slabs.filter((q) => !crowded(q.x, q.z, 0.5)); // none on such a stair

  // The boards between the gardens of Härlanda's long rows and their tables: nothing grows there.
  for (const [, , [ax, az, bx, bz]] of ROW_BOARDS) for (const t of [0, 0.5, 1]) occupy(ax + (bx - ax) * t, az + (bz - az) * t);
  for (const [x, z] of [...ROW_TABLES, ...YARD_TABLES]) occupy(x, z);

  // The beds in the gardens of Kärralund's new quarter, the hedges between those of Härlanda's long rows, what grows on its two small places, the small gardens by Änggården's main road and the shrubs round the Botanical Garden's café: of every one the longest part that is clear of paths, doors, walls, tables and trunks.
  const bare = (x, z) => {
    const road = anyRoad(x, z, 5), hit = post(x, z, 0.25);
    return !ctx.blockedAt(x, z) && !(road && road.dist < (road.seg.width || 2) / 2 + 0.4) && !hit && !doors.at(x, z).some((d) => Math.hypot(d[0] - x, d[1] - z) < DOOR);
  };
  for (const [i, [x, z, dx, dz, len, high, kind = high ? 'hedge' : 'shrubs', slim]] of [...GARDEN_ROWS, ...TERRACE_WALL_ROWS, ...ROW_HEDGES, ...PLACE_ROWS, ...FLATS_ROWS, ...PAVILION_ROWS, ...TRAM_HEDGES, ...HUSEN_HEDGES].entries()) {
    const steps = Math.max(4, Math.ceil(len / 0.3)), at = (k) => (k / steps - 0.5) * len;
    let from = 0, best = [0, 0];
    for (let k = 0; k <= steps; k++) {
      if (![-0.45, 0, 0.45].every((o) => bare(x + dx * at(k) - dz * o, z + dz * at(k) + dx * o))) from = k + 1;
      else if (k - from > best[1] - best[0]) best = [from, k];
    }
    const mid = (at(best[0]) + at(best[1])) / 2, long = at(best[1]) - at(best[0]);
    if (long <= 0.6) continue;
    const row = add(x + dx * mid, z + dz * mid, dx, dz, long, kind, 'bed', hash(x, z, 5), high ?? 0.6 + 0.3 * (i % 3) / 2);
    if (slim) row.wide = row.small = slim; // as in court-rows.js
  }
  placeCourtRows(ctx, { add, anyRoad, post, doors, rows, steps: steps.rows });

  // Round the places to sit: a hedge or shrubs along the back, and often at one side.
  for (const p of ctx.sitting ?? []) {
    const s = Math.sin(p.rot), c = Math.cos(p.rot), side = p.luck < 0.4 ? 1 : p.luck < 0.8 ? -1 : 0, kind = p.luck * 7 % 1 < 0.4 ? 'hedge' : 'shrubs', back = PAD.d / 2 + 0.75, by = PAD.w / 2 + 0.75;
    const row = (u0, v0, du, dv, len) => along(p.x + c * u0 + s * v0, p.z - s * u0 + c * v0, c * du + s * dv, c * dv - s * du, 0, len, (x, z) => free(x, z) && !crowded(x, z, 1.4),
      (x, z, l) => add(x, z, c * du + s * dv, c * dv - s * du, l, kind, 'seat', p.luck * 5 % 1, 0.85 + 0.35 * (p.luck * 11 % 1)));
    row(-PAD.w / 2 - 0.5, -back, 1, 0, PAD.w + 1);
    if (side) row(side * by, -PAD.d / 2 + 0.6, 0, 1, PAD.d - 0.8);
    yield;
  }
  yield* placePark(data.roads.segments, { free, crowded, add });
  yield* placeThickets({ brush: data.soil.brush, crowded, add, free: (x, z, room, cling) => free(x, z, room, 0, false, true, cling) });
  yield* placeCourtPlants(data.landuse.landuse, { free, crowded, along, add, blocked: ctx.blockedAt });

  const others = (x, z) => OTHERS.some(([a, c, d, f]) => x > a && x < d && z > c && z < f);
  const plots = yield* placePlots(ctx, data.roads.segments, {
    // In the others' districts: only gardens read off the photos, and in Chalmers and Guldheden those the city surveyed.
    crowded, surveyed, add, skip: (x, z) => others(x, z) && !drives.read(x, z) && !(z < OTHERS[0][3] && surveyed(x, z)),
    far: TOWN, paved: (x, z) => terrain.pavedAt(x, z) > 0.6 && !onGreen(x, z), free: (x, z) => free(x, z, 0.6, 0, true),
  });
  yield* openGates(plots.villas, rows, taken, doors, spot, ctx.blockedAt);
  const trunk = (x, z, r) => trees.near(x, z, r).some((t) => Math.hypot(t.x - x, t.z - z) < r);
  const graves = new Grid(40); // a garden ends at the wall of a cemetery, and at the allotments that gardens.js digs later
  for (const l of data.landuse.landuse) if (l.c === 'cemetery' || l.c === 'grave_yard') { const r = flatToXZArray(l.r[0]), b = ringBounds(r); graves.insert(r, b.minx, b.minz, b.maxx, b.maxz); }
  for (const row of [...PLOT_ROWS, ...JARNBROTT_ROWS, ...farLists('PLOTS')]) { const r = Float64Array.from(plotRing(row).flat()), b = ringBounds(r); graves.insert(r, b.minx, b.minz, b.maxx, b.maxz); }
  const dug = (x, z) => graves.at(x, z).some((r) => pointInRing(x, z, r)), garden = (x, z) => lawn(x, z) && !dug(x, z);
  const gardens = yield* placeGardens(ctx, plots, { along, add, crowded, hedged, free, rows, lawn: garden, trunk, occupy });
  gardens.path.push(...shopSlabs);
  yield* placeRowGardens(ctx, { crowded, free }, gardens);
  for (const [x, z, rot] of [...ROW_TABLES, ...YARD_TABLES]) if (!ctx.blockedAt(x, z) && !hedged(x, z, 1.4, true)) gardens.table.push({ x, z, rot, luck: hash(x, z, 6) });
  yield* placeGardenBushes(ctx, [...data['garden-bushes'].bushes, ...farLists('BUSHES').map(([x, z, wide, wild]) => [x * 10, -z * 10, wide * 10, wild])], { free, lawn, crowded, trunk, doors, add });
  // Small bushes fit between the spots that a trampoline takes: there it goes, being invented.
  const grown = new Grid(8);
  for (const r of rows) if (r.kind === 'bush') grown.insert(r, r.x, r.z, r.x, r.z);
  gardens.trampoline = gardens.trampoline.filter(({ x, z }) => !grown.near(x, z, TRAMPOLINE + 1.5).some((b) => Math.hypot(b.x - x, b.z - z) < TRAMPOLINE + b.wide * STEMS));

  count.allotments = yield* placeAllotments(ctx, { landuse: data.landuse.landuse, segments: data.roads.segments, farHouses: data['far-houses'].buildings.filter((b) => b.c === 'allotment_house') }, gardens, {
    free, crowded, hedged, add, skip: (x, z) => pointInRing(x, z, DRAWN_GARDEN), lawn, occupy,
  });
  for (const [kind, x, z, rot, luck] of [...ALLOTMENT_THINGS, ...KLIPPAN_THINGS, ...SILVERKALLA_THINGS, ...TERRACE_GARDEN_THINGS, ...COURTYARD_THINGS, ...REDBERG_THINGS, ...SLOPE_THINGS]) gardens[kind].push({ x, z, rot, luck }); // seen from the air

  // Along the walls.
  n = 0;
  for (const b of ctx.buildings.data) {
    if (!(++n % 400)) yield;
    if (b.open || b.mh || !(b.look || HOMES.has(b.c))) continue;
    const x0 = b.r[0][0] / 10, z0 = -b.r[0][1] / 10, far = Math.hypot(x0, z0);
    if (far < TOWN) continue;
    const ring = orient(b.r[0], true), area = signedArea(ring), style = classify(b, b.h / 10, area, far);
    if (area < 120 || (style !== LAMELLA && style !== MODERN)) continue;
    const box = [Infinity, Infinity, -Infinity, -Infinity], house = { box, ring };
    for (let i = 0; i < ring.length; i += 2) { box[0] = Math.min(box[0], ring[i]); box[1] = Math.min(box[1], -ring[i + 1]); box[2] = Math.max(box[2], ring[i]); box[3] = Math.max(box[3], -ring[i + 1]); }
    homes.insert(house, box[0] - YARD, box[1] - YARD, box[2] + YARD, box[3] + YARD);
    // One gardener per house: the same sort of planting all round it.
    const taste = hash(x0, z0, 1);
    // Högsbo, Chalmers and Guldheden: beds along the walls also where the ground is paved, as in photos; at Pennygången tall and dense.
    const estate = others(x0, z0), tall = !!b.look?.startsWith('pennygangen');
    if ((taste < 0.12 && !tall) || b.unplanted) continue; // `unplanted`: shops on a square, with nothing before their windows
    for (let i = 0; i < ring.length; i += 2) {
      const k = (i + 2) % ring.length, ax = ring[i], az = -ring[i + 1], L = Math.hypot(ring[k] - ax, -ring[k + 1] - az);
      if (L < 7) continue;
      const dx = (ring[k] - ax) / L, dz = (-ring[k + 1] - az) / L, nx = -dz, nz = dx, wall = hash(ax, az, 2);
      if (wall < 0.2) continue;
      along(ax + nx * FROM_WALL, az + nz * FROM_WALL, dx, dz, 0.8, L - 0.8, (x, z) => free(x, z, ROOM, TO_WALL - FROM_WALL, estate) && !ctx.blockedAt(x + nx * 0.6, z + nz * 0.6) && !crowded(x, z, 1.4), (x, z, len) => {
        const luck = hash(x, z, 3);
        if (luck > 0.86) return; // here nothing was ever planted, or it died
        add(x, z, dx, dz, len, taste > 0.72 && !tall ? 'hedge' : 'shrubs', 'wall', taste * 0.6 + luck * 0.4, tall ? 0.9 + 0.9 * hash(x, z, 4) : 0.7 + 0.35 * hash(x0, z0, 4));
      });
      yield;
    }
  }

  const yard = (x, z) => homes.at(x, z).some(({ box }) => x > box[0] - YARD && x < box[2] + YARD && z > box[1] - YARD && z < box[3] + YARD);
  const inWay = (x, z) => x > HOGSBO_SOUTH[0] && x < HOGSBO_SOUTH[2] && z > HOGSBO_SOUTH[1] && z < HOGSBO_SOUTH[3] && doors.near(x, z, WAY_IN).some((d) => Math.hypot(d[0] - x, d[1] - z) < WAY_IN);
  // Behind the parking bays, between the cars and the lawn: a low clipped hedge or shrubs, round the corners of the row as well.
  n = 0;
  for (const q of ctx.bayRows ?? []) {
    if (!(++n % 10)) yield;
    const L = Math.hypot(q[2] - q[0], q[3] - q[1]), D = Math.hypot(q[6] - q[0], q[7] - q[1]), dx = (q[2] - q[0]) / L, dz = (q[3] - q[1]) / L, nx = (q[6] - q[0]) / D, nz = (q[7] - q[1]) / D;
    // One gardener per car park, or per 70 m of a large one; every fifth has none.
    const i = Math.round(q[6] / 70), j = Math.round(q[7] / 70), taste = hash(i, j, 21), kind = hash(i, j, 22) < 0.7 ? 'hedge' : 'shrubs', h = 0.75 + 0.3 * hash(i, j, 23);
    if (L < 5 || taste < 0.2 || others(q[6], q[7]) || surveyed(q[6], q[7])) continue;
    /** The hedge from a to b along (ux, uz), moved outwards (ox, oz) to the edge of the car park, if that is near. */
    const plant = (px, pz, ux, uz, a, b, ox, oz) => {
      const spots = [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => a + (b - a) * t);
      let out = 0;
      while (out < EDGE && spots.filter((m) => ctx.baysAt(px + ux * m + ox * out, pz + uz * m + oz * out)).length > 2) out += 0.25;
      if (out >= EDGE) out = 0; else if (out) out += 0.25;
      const ax = px + ox * out, az = pz + oz * out;
      along(ax, az, ux, uz, a, b, (x, z) => yard(x, z) && free(x, z) && !crowded(x, z) && !inWay(x, z), (x, z, len) => add(x, z, ux, uz, len - 0.2, kind, 'bay', taste, h));
    };
    plant(q[6] + nx * BEHIND, q[7] + nz * BEHIND, dx, dz, -0.4, L + 0.4, nx, nz);
    if (L > 9) for (const [x, z, out] of [[q[6], q[7], -BESIDE], [q[4], q[5], BESIDE]]) plant(x + dx * out - nx * 0.9, z + dz * out - nz * 0.9, -nx, -nz, 0, 2.8, dx * Math.sign(out), dz * Math.sign(out)); // not up to the lane: drivers must see
  }

  // Clipped hedges along the paths, mostly on one side.
  n = 0;
  for (const s of data.roads.segments) {
    if (!(++n % 1500)) yield;
    if (s.t !== 'road' || s.br || s.tu || !WALKS.has(s.c)) continue;
    const p = flatToXZArray(s.p), luck = hash(p[0], p[1], 5);
    if (luck > 0.55 || !yard(p[0], p[1])) continue;
    const seg = ctx.nearestRoad((p[0] + p[2]) / 2, (p[1] + p[3]) / 2, 1)?.seg, off = (seg?.width || 2) / 2 + ROOM + 0.05;
    for (const side of luck < 0.1 ? [1, -1] : [luck < 0.32 ? 1 : -1]) for (let i = 0; i + 3 < p.length; i += 2) {
      const ax = p[i], az = p[i + 1], L = Math.hypot(p[i + 2] - ax, p[i + 3] - az), dx = (p[i + 2] - ax) / L, dz = (p[i + 3] - az) / L;
      if (L < 5) continue;
      const nx = -dz * side * off, nz = dx * side * off;
      along(ax + nx, az + nz, dx, dz, 1.2, L - 1.2, (x, z) => yard(x, z) && Math.sin(x * 0.075 + luck * 40) + Math.sin(z * 0.09 + luck * 70) > -0.35 && free(x, z) && !crowded(x, z) && !surveyed(x, z) && !inWay(x, z), (x, z, len) => {
        add(x, z, dx, dz, len, 'hedge', 'path', luck * 1.8, 0.75 + 0.45 * hash(p[0], p[1], 6));
      });
    }
    yield;
  }

  const rocks = yield* placeRocks(ctx, data.bedrock.bedrock, { free: (x, z, room) => !drives.on(x, z) && free(x, z, room), crowded, skip: others, occupy });
  count.rock = rocks.length - PLACED.length; // those that bedrock.json brought
  count.placedRock = PLACED.length;

  // Beds on the lawns: two or three short rows beside each other.
  const seen = new Set();
  for (const list of homes.map.values()) for (const house of list) {
    if (seen.has(house)) continue;
    seen.add(house);
    const { box } = house;
    for (let j = Math.floor((box[1] - YARD) / PLOT); j <= (box[3] + YARD) / PLOT; j++) for (let i = Math.floor((box[0] - YARD) / PLOT); i <= (box[2] + YARD) / PLOT; i++) {
      const id = i * 65536 + j;
      if (seen.has(id)) continue;
      seen.add(id);
      if (hash(i, j, 7) > 0.34) continue;
      const x = (i + 0.2 + 0.6 * hash(i, j, 8)) * PLOT, z = (j + 0.2 + 0.6 * hash(i, j, 9)) * PLOT, a = 3.1416 * hash(i, j, 10), dx = Math.sin(a), dz = Math.cos(a);
      const len = 3 + 4 * hash(i, j, 11), lines = hash(i, j, 12) < 0.6 ? [-0.5, 0.5] : [-1, 0, 1];
      let open = true;
      // The spots are up to 2.1 m apart: a trunk is looked for as far as the middle between four of them.
      for (let m = -len / 2 - 0.6; open && m <= len / 2 + 0.6; m += 1.2) for (const o of [lines[0] - 1, 0, 1 - lines[0]]) {
        const px = x + dx * m - dz * o * 1.05, pz = z + dz * m + dx * o * 1.05;
        if (!free(px, pz, 1.8) || dug(px, pz) || trunk(px, pz, 1.3) || crowded(px, pz, 2.5) || [0, 1, 2, 3, 4, 5].some((k) => ctx.blockedAt(px + 3 * Math.cos(k * 1.047), pz + 3 * Math.sin(k * 1.047)))) { open = false; break; }
      }
      if (open && hash(i, j, 15) < 0.32) { // two to four large bushes instead
        const many = Math.max(2, Math.round(len / 1.8)), luck = hash(i, j, 13);
        for (let q = 0; q < many; q++) {
          const m = (q - (many - 1) / 2) * 1.7, o = 0.9 * (hash(i + q, j, 16) - 0.5), wide = 2 + 0.9 * hash(i, j + q, 17);
          if (post(x + dx * m - dz * o, z + dz * m + dx * o, wide * 0.45)) continue;
          Object.assign(add(x + dx * m - dz * o, z + dz * m + dx * o, dx, dz, 1.2, 'bush', 'bush', luck, wide * (0.95 + 0.25 * hash(i, j - q, 18))), { wide, rot: 6.283 * hash(i - q, j, 19) });
        }
      } else if (open) lines.forEach((o) => add(x - dz * o * 1.05, z + dx * o * 1.05, dx, dz, len - (o === 0 ? 0 : 1.1 * Math.abs(o)), 'shrubs', 'bed', hash(i, j, 13), 0.8 + 0.4 * hash(i, j, 14)));
      yield;
    }
  }

  // Beds with a rim where a yard is paved, but none on a building site or in a railway yard (pipeline/rail_yards.py).
  const sites = data.landuse.landuse.filter((l) => l.c === 'construction' || l.c === 'brownfield' || l.yard === 24).map((l) => { const ring = flatToXZArray(l.r[0]); return { ring, b: ringBounds(ring) }; });
  const onSite = (x, z) => sites.some(({ ring, b }) => x > b.minx && x < b.maxx && z > b.minz && z < b.maxz && pointInRing(x, z, ring));
  const planters = yield* placePlanters(ctx, new Set([...homes.map.values()].flat()), { free: (x, z) => free(x, z, 1.4, 0, true), paved: (x, z) => terrain.pavedAt(x, z) > 0.6 && !onGreen(x, z) && !onSite(x, z), crowded, add, skip: (x, z) => ctx.indoors?.(x, z) || x > MARKET[0] && x < MARKET[2] && z > MARKET[1] && z < MARKET[3] || x > PIER_END[0] && x < PIER_END[2] && z > PIER_END[1] && z < PIER_END[3] || Math.hypot(x - KUGGEN_MIDDLE[0], z - KUGGEN_MIDDLE[1]) < 55 }); // photos show none round Kuggen
  for (const r of rows) r.line = undefined; // of use to surveyed-edges.js alone
  return { rows, count, gardens, planters, rocks, steps: steps.rows };
}
