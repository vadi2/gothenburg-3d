// Trees. Outside woods nearly all of them stand where they do in reality: 80,000 are mapped one by one, 20,000 surveyed (pipeline/build_trees.py).
// Where crowns are seen from space that nobody has mapped, a tree stands under each (pipeline/canopy.py). Woods are only partly
// mapped, so they are filled up, but not their glades. Trees are as tall as the canopy
// map shows them; the quarter of them it doesn't see are small.
//
// 1. Everything is painted into one coarse raster: woods first, then no-go areas
//    (buildings, water, roads, rails, pitches), so testing a candidate spot is one array read.
// 2. Nearly every tree one sees is a card with a picture of a real one: upright near the ground (trees/cards.js),
//    turned to the camera from the air and in the distance (trees/above.js). Around the camera stands a detailed
//    model of each species (trees/close-up.js). Until the pictures are here, two instanced meshes (near + far LOD)
//    stand in; after that they only cast the shadows, the far one from the air. The near geometry holds three models and the vertex
//    shader collapses the two an instance is not; the far geometry is one 26-triangle shape that morphs into each
//    species. Trees are stored per tile, and only tiles in view are copied into the instance buffers.
import { REAL, withStrips } from '../core/beyond-edge.js';
import { distSqToSegment, flatToXZArray, rng } from '../core/geo.js';
import { dividedPath, KERBED, roadWidth } from '../core/road-width.js';
import { addTrack, trackBeside, YARD } from '../core/side-tracks.js';
import { Grid } from '../core/spatial.js';
import { overGround } from '../core/sun-shadow.js';
import { CLEAR } from '../core/tall-fog.js';
import { groundSink } from '../core/terrain-mesh.js';
import { lighten } from '../core/light-rows.js';
import { GIVEN } from '../yards/given-beds.js';
import { byArbour } from '../yards/seminary.js';
import { BIRCH, BIRCHES, LIMB, LINDEN, SPRUCE, TOP, CARD_MIDDLE, closeGeometry, FORKED, FULL, growWood, IS_STEMLESS, LEAF, NAMES, OVAL, PINE, shapeOf, SHAPE_OF, SPECIES, STEM_LINE, STEMLESS, WOODLAND } from './trees/close-up.js';
import { placesOf, putTrees } from './trees/places.js';
import { singleTrees } from './trees/singles.js';
import { plantVerges } from './trees/verges.js';
import { onPaddock } from '../yards/karralund-paddocks.js';
import { byPlanks } from '../bridges/plank-shore.js';
import { onSlipway } from '../bridges/slipway.js';
import { trimByWalls } from './trees/by-walls.js';
import { TRUNK as STEM } from './posts.js';
import { ABOVE, ABOVE_CELL, ABOVE_IN_SHADE, ABOVE_METRES, ABOVE_MORE, ABOVE_ONE, ABOVE_SHADE, ABOVE_SHADE_PARS, ABOVE_VERTEX, aboveGeometry, BOXES, hazy } from './trees/above.js';
import { cardGeometry, CARD_BARK, CARD_CELL, CARD_LEAVES, CARD_VERTEX, cardFragment, CARD_SUN, OUTLINE, PICTURES, ROWS } from './trees/cards.js';
import { nearKerb } from '../core/near-kerb.js';
import { streetY } from '../core/street-height.js';

// Evergreens stand only where they are mapped, surveyed or green in a photo taken before the leaves were out (pipeline/crowns.py): none by lot.
const EVERGREEN = new Set(['needle', 'cityneedle', 'scotspine', 'pine']);

// Size, m below the ground and width of each crown. The hornbeam is an egg: a slim, high crown over a wide middle one and a slightly narrower low one. The maples are low domes, the poplar a column some 20 m high and 5 m wide.
const SHAPED = { hornbeam: [[1.5, 3.2, 0.42], [1.2, 3, 0.72], [0.85, 2.6, 0.95]], maple: [[0.85, 3, 1.5]], lowmaple: [[0.55, 2.1, 1.5]], poplar: [[1.9, 2, 0.36], [1.5, 1.6, 0.5], [1, 0.8, 0.6]] };
// Trees in rows that are kept alike, and willows: size, m below the ground, width, forked or not. willow: some 13 m high and 16 wide, its thick limbs part right above the ground. smallwillow: some 11 to 12 m high and 9 wide, yellow-green (the last number). pollard: some 8 m high and 5 m wide, a few thick limbs on a clear stem. low: 7 m high, 6 wide, closed; by-walls.js cuts back those that stand close to a house or a stop shelter. gean: a cherry some 9 m high and 7 to 8 wide. lime: 14 m high, some 10 wide. avenue: old limes of 15 m, bare up to 4 or 5, whose crowns meet over the walk between two rows, wider than the 7 to 8 m of the real ones, for the rows stand 9 to 10 m apart here. quay: 11 m high, 7 wide, crown to crown. bank: young, 6 m high, slim enough for the trams beside them; like quay it may stand so near water and tracks that the raster would forbid it. Where nothing is said about forking, about half of them do.
const ROW = { pollard: [0.84, 0.2, 0.72, true], low: [0.76, 0.5, 1.06, false], gean: [0.95, 0.5, 1.0], lime: [1.48, 0.9, 0.85], willow: [1.66, 3.1, 0.98, true], smallwillow: [1.3, 2, 0.78, true, 0.9], avenue: [1.52, 0.4, 0.86], quay: [1.12, 0.5, 0.86, false], bank: [0.62, 0.2, 0.62, false] };
const PAVED = 2.1; // streets that street-details.js gives pavements, m wide with their kerb
const BAYS = 8;          // m from the middle of a car park's lane to the back of its bays (parked.js)
const SLIM = 0.66;       // the share of slim, leaning stems among the trees inside a wood
const THIN_SOIL = 9;     // m: lower woods than this
// m, x0, z0, x1, z1: the parks of the inner city, and Slottsskogen. What is written about them names few birches (docs/reference/city-parks.md, slottsskogen-parts.md)
const FEW_BIRCHES = [[-1300, -700, 1500, 1700], [-1990, 1800, -1250, 3250]];
const BUSH_REACH = 4.4;  // m from the stem of a thicket's bush of size 1 to the tips of its crown
const CLIPPED = 'Linnégatan'; // the street with the clipped rows, as in pipeline/build_trees.py
// Limes cut to one box on bare trunks at Götaplatsen: before the brick house in the west and on the terrace by the museum's stairs. x0, z0, x1, z1, which way the row runs
const BOXED = [[696, 1072, 719, 1102, 0.624], [827, 1115, 840, 1131, 0.689]];
const KERB = 0.9;        // m from the carriageway to the trunks of a clipped row
const RIDER = 0.6;       // m from where a bike rides to the middle of a trunk
const kerbed = (s) => KERBED.has(s.cls);
const CELL = 2;          // raster cell, m
const STEP = 5;          // candidate spacing for area planting, m (so at most 400 trees/ha)
const TILE = 64;         // culling / LOD tile, m
const DETAIL = {
  // close:  distance (m) over which the close-up model dissolves into the near one
  // shadows: whether the close-up model casts its own; otherwise the near one does it for both
  // photo:  the leaves, how many pixels wide the picture of one species is, and its anisotropy
  // cards:  from less than UPRIGHT above the ground, trees in tiles closer than this (m) are upright pictures of a tree, see trees/cards.js; all others are those of trees/above.js
  // near:   tiles closer than this (m) use the detailed model, which casts the shadows (from the air the simple one does further away), and is seen until the pictures are here
  // room:   at most this many detailed trees
  // leaves: where the drawn leaves start to show and where they are complete, m
  // thin:   [beyond m, share]. From street level most distant trees hide behind something, so only a share is drawn
  standard: { close: [16, 22], shadows: false, photo: ['materials/leaves.webp', 512, 1], cards: 260, near: 85, room: 6000, leaves: '80.0, 35.0', thin: [[900, 0.25], [500, 0.4], [280, 0.65]] },
  cinematic: { close: [42, 52], shadows: true, photo: ['cinematic/leaves.webp', 1024, 2], cards: 400, near: 400, room: 40000, leaves: '220.0, 60.0', thin: [[900, 0.5], [600, 0.75]] },
};
const WEBGPU = { close: [28, 34] }; // standard with src/webgpu/: its light shows sooner that a picture of a tree is flat and soft
const LOW = 45;          // "street level": camera less than this above the ground, m
const TALLEST = 30;      // m, about the height of the largest tree: how far its shadow reaches
const UPRIGHT = 20;      // upright cards only below this height: seen from above, they look squashed
const HIDDEN = 0.7;      // share of the trees further than 50 m away that is left out in the middle of a wood
const FAR = CLEAR;       // from the street the haze hides most of what is beyond, and towards it trees become fewer, or a whole tile would vanish at once
const FIRM = 254;        // raster: water, tracks and street furniture, no tree at all
const BLOCKED = 255;     // raster: a building or road, or the margin that invented trees keep to one
const MAX_GROVE = 1.25;  // how much denser than average a grove can get

// The same as in pipeline/canopy.py and beyond_edge_green.py
const LETTERS = [0, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 25], SQUARE = 10, WEST = -4200, NORTH = -3000;
const WOOD = 1;          // raster: a wood
const PER_HA = 135;      // trees filled in there
// A low wood closes its roof too: its trees stand closer and spread wider, the more so the lower it is than this (m). At most so much.
const CLOSES = 13, CLOSER = 2.2, WIDER = 1.5;
// A crown is as wide as its neighbours leave it. The widest are fitted to the canopy seen from space in six parks: with these, crowns cover
// about two thirds of it, and little of the open ground. Along streets crowns are cut back; in a closed belt they spread.
const REACH = [3.7, 2.4, 2.4], WIDEST = [1.1, 1.6, 1], NARROWEST = 0.55, CUT_BACK = 0.8, SPREADING = 1.25; // m at size 1, and times that: linden, birch, spruce
const ROOMY = [0.6, 1.6]; // outside and in a wood: how near neighbours may be, in crown radii, before they take the light from the lower boughs
const FORK_REACH = 1.3;  // a forked linden's crown is up to this much wider
const LOW_CROWN = 0.2;   // of what a tree is taller than TALL: so much of its stem is sunk, for the crowns of old trees begin at 4 or 5 m
const TALL = 10;         // m
const UNDERRATED = 10;   // m, see lift()
const PATIENCE = 600;    // frames to wait for the tram masts, and for the pavements, at most
const NO_TREES = new Set(['pitch', 'playground', 'gravel', 'track', 'tee', 'green', 'bunker', 'sand', 'fairway', 'flowerbed', 'plaza',
  'pedestrian', 'stadium', 'railway', 'construction', 'bare', 'marina', 'plant_nursery']);

export default {
  name: 'trees',
  order: 1, // only registers work here (see below); boot renders a frame per feature, cheapest while the scene is empty
  async init(ctx) {
    // Riding doesn't need trees, so they don't hold up the start: planting runs as a generator, a few
    // milliseconds per frame, starting once every feature is up (updaters don't run before that).
    const photo = ctx.materials.use(['bark']);
    let data = null, asked = false;
    const load = () => Promise.all(['meta', 'landuse', 'buildings', 'water', 'roads', 'furniture', 'trees', 'canopy'].map((n) => ctx.load(n)).concat(ctx.load('beyond-rails').catch(() => ({ tracks: [] })))).then((d) => { data = d; }, (e) => { ctx.treesComing = false; throw e; });
    singleTrees(); // those beyond the map: outskirts.js hands them over
    ctx.treesComing = true; // until they stand, or it is certain that they won't: shops.js sets its tables out round them
    let job = (function* () {
      const [meta, { landuse }, { buildings }, { water }, { segments }, { points }, mapped, canopy, { tracks }] = data;
      const mask = yield* paintMask(withStrips(meta.extent_m), { landuse, woods: [...mapped.woods, ...mapped.groves], buildings: [...buildings, ...(ctx.modelled ?? [])], water, segments, points, farTracks: tracks });
      const planted = yield* plant(mask, mapped.trees, ctx, segments, heights(canopy), meta.extent_m);
      // Lamps, benches, tram masts and hire bikes stand where they are drawn by now, not quite where the raster has them: no trunk inside one.
      // Nor on the road in a cutting, which is dug wider than the road on the map.
      // Nor inside a house just beyond the map: those came while the trees were being planted, which waited for them.
      while (ctx.furniture && !ctx.furniture.done) yield true; // ends the turn
      for (let i = 0; i < PATIENCE && ctx.streetDetails && !ctx.streetDetails.pavedAt && !ctx.streetDetails.done; i++) yield true;
      const { room, placed } = ctx.furniture ?? {}, trees = [], pavedAt = ctx.streetDetails?.pavedAt;
      if (pavedAt) for (const t of planted) if (t.onStrip) { onStrip(ctx, t, pavedAt); yield; }
      for (const [i, t] of planted.entries()) {
        if (i % 500 === 499) yield;
        if (ctx.besideHedges && !ctx.besideHedges(t)) continue; // those just beyond the map: outskirts.js
        if (ctx.blockedAt(t.x, t.z)?.kind !== 'outskirts' && !byPlanks(t.x, t.z) && !onSlipway(t.x, t.z) && !ctx.trenches?.at(t.x, t.z, false, null, 0.3) && (!room || room.fits(t, [[0, 0, 0, 0, STEM[t.sp] * t.s]], placed))) trees.push(t);
      }
      trees.push(...crownsBetween(trees));
      ctx.stats.treesTrimmed = yield* trimByWalls(trees, [...buildings, ...(ctx.edgeHouses ?? [])], [...(ctx.modelled ?? []), ...(ctx.treeWalls ?? [])]); // the last: landmarks whose walls are not those of the map
      const tiles = yield* buildTiles(ctx, trees);
      const shapes = yield* buildShapes(ctx.THREE, DETAIL[ctx.quality].close);
      const tileOf = tileMaker(ctx), again = createMeshes(ctx, tiles, trees.length, photo, shapes, tileOf);
      ctx.plantTile = (list) => { tiles.push(slimTile(tileOf(list))); again(); }; // later, for trees/out-there.js
      yield;
      const list = trees.filter((t) => t.form !== STEMLESS); // for the others a tree is a trunk
      ctx.stats.trees = list.length;
      ctx.trees = { list: yield* lighten(list, ['next', 'room', 'row']) }; // `next`: the one beside it in the lists of plant()
      ctx.mark('treesPlanted');
    })();
    let done = false, spent = 0; // ms
    ctx.onUpdate(() => {
      if (!asked) { asked = true; load(); } // the map of trees must not compete with the downloads that the start waits for
      if (done || !data) return;
      const t = performance.now();
      ctx.spare(() => { const step = job.next(); done = !!step.done; return done || step.value; }, 4); // a city without trees looks bare: these first
      if (done) { ctx.treesComing = false; data = job = null; }
      ctx.stats.treesMs = Math.round(spent += performance.now() - t);
    });
  },
};

// ---------- Raster ----------

/** Raster over the play area in world x,z. Values: 0 = open ground, WOOD, FIRM, BLOCKED. */
function* paintMask([minx, miny, maxx, maxy], { landuse, woods, buildings, water, segments, points, farTracks }) {
  const x0 = minx, z0 = -maxy;
  const w = Math.ceil((maxx - minx) / CELL), h = Math.ceil((maxy - miny) / CELL);
  const data = new Uint8Array(w * h);

  /** Set cells of row j whose centres lie in [xa, xb]. */
  function span(j, xa, xb, value) {
    const i0 = Math.max(0, Math.ceil((xa - x0) / CELL - 0.5)), i1 = Math.min(w - 1, Math.floor((xb - x0) / CELL - 0.5));
    for (let k = j * w + i0, e = j * w + i1; k <= e; k++) data[k] = value;
  }
  const firstRow = (z) => Math.max(0, Math.ceil((z - z0) / CELL - 0.5));
  const lastRow = (z) => Math.min(h - 1, Math.floor((z - z0) / CELL - 0.5));

  /** Even-odd scanline fill of data rings (decimetres, north up), optionally grown by `grow` metres. */
  const crossings = Array.from({ length: h }, () => []);
  function fill(rings, value, grow = 0) {
    let top = h, bottom = -1;
    for (const r of rings) {
      for (let i = 0, k = r.length - 2; i < r.length; k = i, i += 2) {
        let xa = r[k] / 10, za = -r[k + 1] / 10, xb = r[i] / 10, zb = -r[i + 1] / 10;
        if (za > zb) [xa, za, xb, zb] = [xb, zb, xa, za];
        const j0 = firstRow(za), j1 = lastRow(zb), slope = (xb - xa) / (zb - za);
        for (let j = j0; j <= j1; j++) {
          const z = z0 + (j + 0.5) * CELL;
          if (z < zb) crossings[j].push(xa + slope * (z - za)); // half-open, so shared vertices count once
        }
        if (j0 < top) top = j0;
        if (j1 > bottom) bottom = j1;
      }
    }
    const extra = Math.round(grow / CELL);
    for (let j = top; j <= bottom; j++) {
      const xs = crossings[j];
      if (xs.length > 2) xs.sort((a, b) => a - b); else if (xs[0] > xs[1]) xs.reverse();
      for (let q = Math.max(0, j - extra); q <= Math.min(h - 1, j + extra); q++) {
        for (let i = 0; i + 1 < xs.length; i += 2) span(q, xs[i] - grow, xs[i + 1] + grow, value);
      }
      xs.length = 0;
    }
  }

  /** Set every cell whose centre is within r metres of a data polyline (a union of capsules). */
  function stroke(p, r, value, closed = false) {
    const n = p.length;
    for (let i = closed ? 0 : 2; i < n; i += 2) {
      const k = i ? i - 2 : n - 2;
      const ax = p[k] / 10, az = -p[k + 1] / 10, dx = p[i] / 10 - ax, dz = -p[i + 1] / 10 - az;
      const l2 = dx * dx + dz * dz, rl = r * Math.sqrt(l2);
      const j1 = lastRow(Math.max(az, az + dz) + r);
      for (let j = firstRow(Math.min(az, az + dz) - r); j <= j1; j++) {
        // A capsule is convex, so each row is one interval: the hull of the two end discs and the body.
        const pz = z0 + (j + 0.5) * CELL - az;
        let lo = Infinity, hi = -Infinity;
        const ea = r * r - pz * pz, eb = r * r - (pz - dz) * (pz - dz);
        if (ea >= 0) { const e = Math.sqrt(ea); lo = -e; hi = e; }
        if (eb >= 0) { const e = Math.sqrt(eb); lo = Math.min(lo, dx - e); hi = Math.max(hi, dx + e); }
        if (l2 > 0) {
          let a = -Infinity, b = Infinity; // body: |cross| <= r * l and 0 <= dot <= l2
          if (dz) { const u = (pz * dx - rl) / dz, v = (pz * dx + rl) / dz; a = Math.min(u, v); b = Math.max(u, v); } else if (Math.abs(pz * dx) > rl) b = -Infinity;
          if (dx) { const u = (-pz * dz) / dx, v = (l2 - pz * dz) / dx; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); } else if (pz * dz < 0 || pz * dz > l2) b = -Infinity;
          if (a <= b) { lo = Math.min(lo, a); hi = Math.max(hi, b); }
        }
        if (lo <= hi) span(j, ax + lo, ax + hi, value);
      }
    }
  }

  // Margins include the ~1.4 m a tree can be from the centre of its cell.
  for (const w of woods) { fill(w.r, WOOD); yield; }
  for (const l of landuse) if (NO_TREES.has(l.c)) { fill(l.r, 0); yield; }
  for (const b of buildings) { fill([b.r[0]], BLOCKED, 3.4); stroke(b.r[0].slice(0, 2), 3.4, BLOCKED, true); yield; }
  for (const s of segments) if (s.t === 'road' && !s.tu) { stroke(s.p, roadWidth(s) / 2 + (/^(motorway|trunk)/.test(s.c) ? 2.8 : 1.8), BLOCKED); yield; } // highways have a guard rail
  const tracks = new Grid(20);
  for (const s of segments) if (s.t === 'rail' && !s.tu) { stroke(s.p, 3, FIRM); addTrack(tracks, s, flatToXZArray(s.p)); yield; }
  for (const s of segments) if (s.t === 'rail' && !s.tu && s.c !== 'tram') { // nothing grows in the ballast between two railway tracks either (track-beds.js)
    const p = flatToXZArray(s.p);
    for (let i = 0; i < p.length - 2; i += 2) {
      const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = Math.hypot(dx, dz), n = Math.ceil(l / 3);
      for (let k = 0; k < n; k++) for (const side of [1, -1]) {
        const q = { x: p[i] + dx * k / n, z: p[i + 1] + dz * k / n, nx: -dz / l, nz: dx / l }, half = side * trackBeside(tracks, s, q, side, 6, YARD) / 2;
        if (Number.isFinite(half)) stroke([q.x * 10, -q.z * 10, (q.x + q.nx * half) * 10, -(q.z + q.nz * half) * 10], 2, FIRM);
      }
    }
    yield;
  }
  for (const t of farTracks) { stroke(t.p, 3, FIRM); yield; } // beyond the map, each on a bed of its own
  for (const o of water) {
    if (o.r) { fill(o.r, FIRM); for (const r of o.r) stroke(r, 2.4, FIRM, true); } else if (o.l) stroke(o.l, 3.4, FIRM);
    yield;
  }
  const dot = (flat, r) => { for (let i = 0; i < (flat?.length || 0); i += 2) stroke([flat[i], flat[i + 1], flat[i], flat[i + 1]], r, FIRM); };
  dot(points.street_lamp, 1.5); dot(points.catenary_mast, 1.5); dot(points.bench, 1.8); dot(points.waste_basket, 1.5);
  dot(points.bus_stop, 3); dot(points.bicycle_rental, 9);

  return {
    minx: x0, minz: z0, maxx: x0 + w * CELL, maxz: z0 + h * CELL,
    at(x, z) {
      const i = Math.floor((x - x0) / CELL), j = Math.floor((z - z0) / CELL);
      if (i < 0 || j < 0 || i >= w || j >= h) return FIRM;
      return data[j * w + i];
    },
  };
}

/** (x, z) => height in m of what grows there, 0 if a tree there is too small to be seen from space. See pipeline/canopy.py. */
function heights({ rows }) {
  const grid = rows.map(({ h }) => Uint8Array.from(h, (c) => LETTERS[parseInt(c, 36)]));
  return (x, z) => grid[Math.floor((z - NORTH) / SQUARE)]?.[Math.floor((x - WEST) / SQUARE)] ?? 0;
}

// ---------- Placement ----------

function* plant(mask, mapped, ctx, segments, tall, extent) {
  // Every tree starts its own numbers from where it stands, so that a house that comes or goes changes the trees
  // around it, and not every tree planted after them.
  const from = (a, b) => rng((Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ 1621) >>> 0); // the year Gothenburg was founded
  const grid = rng(1621); // three numbers for each square, whatever comes of it
  let rand = grid; // of the tree at hand
  // The houses beyond the map may be there or not yet: they don't count until all is planted, or the trees would be others every time.
  const wallAt = (x, z) => { const c = ctx.blockedAt(x, z); return c?.kind === 'outskirts' ? null : c; };
  const trees = [];
  // Trees by the 4 m bucket they stand in, chained by `next` where there are more. It stays on them: deleting it from 200,000 trees
  // takes 75 ms, and leaves objects that everything after this reads more slowly.
  const B = 4, bw = Math.ceil((mask.maxx - mask.minx) / B) + 2, taken = new Map();
  const bucket = (x, z) => (Math.floor((z - mask.minz) / B) + 1) * bw + Math.floor((x - mask.minx) / B) + 1;
  function crowded(x, z, d) {
    const k = bucket(x, z);
    const n = Math.ceil(d / B);
    for (let j = -n * bw; j <= n * bw; j += bw) for (let i = -n; i <= n; i++) {
      for (let t = taken.get(k + i + j); t; t = t.next) if ((t.x - x) ** 2 + (t.z - z) ** 2 < d * d) return true;
    }
    return false;
  }
  // Bike-share racks move from their data point (the raster keeps that free) to the nearest clear kerb.
  const racks = ctx.bikeShare?.stations ?? [];
  const cell = (x, z) => Math.floor(x / 16) * 4096 + Math.floor(z / 16), nearRack = new Set();
  for (const r of racks) for (const i of [-10, 10]) for (const j of [-10, 0, 10]) { nearRack.add(cell(r.x + i, r.z + j)); nearRack.add(cell(r.x, r.z + j)); }
  const inRack = (x, z) => nearRack.has(cell(x, z)) && racks.some((r) => {
    const dx = x - r.x, dz = z - r.z;
    if (dx * dx + dz * dz > 100) return false;
    const ux = Math.sin(r.heading), uz = Math.cos(r.heading);
    return Math.abs(dx * ux + dz * uz) < r.halfLen + 1.5 && Math.abs(dx * uz - dz * ux) < r.halfDepth + 1.5;
  });
  function add(x, z, sp, s, sunk) { // sunk: a plant on a verge, m. Those keep apart by themselves, closer than the buckets can tell
    if (sunk !== undefined) rand = from(Math.round(x * 10), Math.round(z * 10));
    // Obstacles other features added (landmarks, ...) are not in the raster. Water is, holes included,
    // whereas its colliders would also rule out islands.
    const hit = wallAt(x, z);
    if (hit && hit.kind !== 'water') return;
    const wood = mask.at(x, z) === WOOD; // darker there
    const t = { x, z, sp, s, sunk: sunk ?? 0, a: rand() * Math.PI * 2, tint: rand() * (wood ? 0.75 : 1), wide: 1, high: 0, street: false, next: undefined };
    if (inRack(x, z)) return;
    trees.push(t);
    if (sunk !== undefined) { t.next = null; return; } // null: not in a bucket yet
    const k = bucket(x, z);
    t.next = taken.get(k);
    taken.set(k, t);
  }

  /** Gives a tree its height in m, as seen from space. */
  function grow(t, h) {
    t.high = h * (0.92 + rand() * 0.16);
    t.sunk = Math.max(0, t.high - TALL) * LOW_CROWN;
    t.s = (t.high + t.sunk) / TOP[t.sp];
  }
  /** In a closed belt a low square is often a gap between old crowns or the edge of one: halfway from its height to the tallest one beside it. */
  function closed(x, z) {
    const own = tall(x, z);
    let h = own;
    if (own) for (let i = -8; i <= 8; i += 8) for (let j = -8; j <= 8; j += 8) h = Math.max(h, tall(x + i, z + j));
    return (own + h) / 2;
  }
  /** m to the third nearest tree, at most far. */
  function third(t, far) {
    const n = Math.ceil(far / B), k = bucket(t.x, t.z);
    let a = far * far, b = a, c = a;
    for (let j = -n * bw; j <= n * bw; j += bw) for (let i = -n; i <= n; i++) for (let o = taken.get(k + i + j); o; o = o.next) {
      const d = (o.x - t.x) ** 2 + (o.z - t.z) ** 2;
      if (o === t || d >= c) continue;
      if (d < a) { c = b; b = a; a = d; } else if (d < b) { c = b; b = d; } else c = d;
    }
    return Math.sqrt(c);
  }
  /** Makes a crown as wide as the third nearest tree lets it. */
  function spread(t) {
    const own = REACH[t.sp] * t.s;
    t.room = (0.9 * third(t, own * 2)) / own; // at most 1.8
    const low = mask.at(t.x, t.z) === WOOD ? Math.min(WIDER, Math.max(1, CLOSES / t.high)) : 1;
    t.wide = Math.max(NARROWEST, Math.min(WIDEST[t.sp] * (t.street ? CUT_BACK : t.closed ? SPREADING : low), t.room));
  }
  /** The heights worked out from space are too small for low trees in woods: in the city's photos their shadows are longer than such a tree's (6 to 9 m high above Per Dubbsgatan, where 4 to 6 were measured). */
  function lift(t) {
    t.high += (UNDERRATED - t.high) * 0.3;
    t.s = t.high / TOP[t.sp];
  }
  /** Low pines: in the photo their crowns are 4 to 6 m wide where there is room. */
  function lowPine(t) {
    if (t.high >= UNDERRATED) return;
    lift(t);
    const own = REACH[LINDEN] * t.s;
    t.wide = Math.max(t.wide, Math.min(1.15, (2.1 + t.tint * 0.8) / own, (0.65 * third(t, 6)) / own));
  }
  /** Beside a path through a wood the raster has no wood: there the ground 12 m around decides. */
  function inWood(x, z) {
    if (mask.at(x, z) === WOOD) return true;
    let n = 0;
    for (let k = 0; k < 8; k++) n += mask.at(x + Math.cos(k * Math.PI / 4) * 12, z + Math.sin(k * Math.PI / 4) * 12) === WOOD;
    return n > 4;
  }
  /**
   * Which of the broad-leaved shapes it has. A tree with room around it, or at the edge of a wood, has leaves almost to the ground; inside a wood
   * stems are bare. Not where a path runs below the crown.
   */
  function shape(t) {
    if (t.sp !== LINDEN || t.street || t.pine) return;
    const lot = (t.tint * 53) % 1;
    const around = (r, is) => { for (let k = 0; k < 8; k++) if (is(mask.at(t.x + Math.cos(k * Math.PI / 4) * r, t.z + Math.sin(k * Math.PI / 4) * r))) return true; return false; };
    const wood = mask.at(t.x, t.z) === WOOD, light = (t.room ?? 1) > ROOMY[+wood] || (wood && around(9, (v) => v === 0));
    const r = REACH[LINDEN] * t.s * t.wide, overPath = () => around(r * 0.4, (v) => v > WOOD) || around(r * 0.8, (v) => v > WOOD);
    if (light && lot < 0.8 && !overPath()) t.form = FULL;
    else if (t.high && lot < SLIM && inWood(t.x, t.z)) { // it stands on the ground with its whole stem, see grow()
      const s = t.high / TOP[LINDEN]; t.wide *= t.s / s; t.s = s; t.sunk = 0; t.form = WOODLAND; t.slim = 0.55;
    }
    else if (lot > 0.7) t.form = OVAL; // the others: see buildTiles
  }
  /** Off these streets and paths? stem: its radius, m, where it is known. */
  function clear(x, z, streets, stem = 0) {
    for (const { xz, width, cls } of streets) {
      const d2 = (Math.max(1.3, width / 2 + (cls === 'cycleway' ? 0.25 : 0.5)) + stem) ** 2; // trees stand right beside the asphalt of a cycle path, but nobody rides into one
      for (let i = 0; i < xz.length - 2; i += 2) if (distSqToSegment(x, z, xz[i], xz[i + 1], xz[i + 2], xz[i + 3]) < d2) return false;
    }
    return true;
  }
  /** The streets and paths within 12 m. */
  function streetsAt(x, z) {
    const streets = [];
    ctx.nearestRoad(x, z, 12, (s) => { streets.push(s); return false; }); // only collects. Level -1 too: tunnels are not in there, but dips under a bridge are
    return streets;
  }

  /** May a mapped tree stand here? Close to walls and kerbs the raster is too coarse, so measure. */
  function free(x, z, streets) {
    const m = mask.at(x, z);
    if (m < FIRM) return true;
    if (m === FIRM) return false;
    if (!clear(x, z, streets)) return false;
    return !wallAt(x + 1.4, z) && !wallAt(x - 1.4, z) && !wallAt(x, z + 1.4) && !wallAt(x, z - 1.4);
  }
  /** The mapped spot or the nearest free one: streets here are drawn a little wider or narrower than they are. */
  function settle(x, z) {
    if (mask.at(x, z) < FIRM) return [x, z];
    const streets = streetsAt(x, z);
    if (free(x, z, streets)) return [x, z];
    for (let r = 1; r <= 4; r++) for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, u = x + Math.cos(a) * r, v = z + Math.sin(a) * r;
      if (free(u, v, streets)) return [u, v];
    }
    return null;
  }

  /**
   * For a clipped row: the first place out from the kerb of its own carriageway that is on no path, so that the row stays as straight as it can.
   * Where a wide path leaves none there: in a pit at the kerb, as in reality, before it steps back behind the path.
   */
  function kerbside(x, z) {
    const r = nearKerb(ctx, x, z, 12, (s) => kerbed(s) && s.name === CLIPPED); // not a side street at its corner
    if (!r || r.dist < 0.1) return null;
    const ux = (x - r.x) / r.dist, uz = (z - r.z) / r.dist, kerb = r.seg.width / 2, free = Math.max(r.dist, kerb + KERB);
    const far = (s, pit) => { // m from the middle of a street or path to a trunk
      if (kerbed(s)) return s.width / 2 + (pit && s === r.seg ? 0 : 0.6);
      return s.width / 2 + (pit ? Math.max(0.03, RIDER - (dividedPath(s.way)?.ride.w ?? s.width) / 4) : 0.2); // beside the path, and clear of the bikes, which keep to the middle of their half
    };
    for (const [from, to, sides, pit] of [[free, free + 1.2, [0, 1.2, -1.2]], [kerb + 0.5, kerb + 1.5, [0, 1.2, -1.2, 2.4, -2.4], true], [free + 1.2, free + 4, [0, 1.2, -1.2]]]) {
      for (let out = from; out < to; out += pit ? 0.1 : 0.3) for (const along of sides) {
        const u = r.x + ux * out - uz * along, v = r.z + uz * out + ux * along, ways = [];
        ctx.nearestRoad(u, v, 12, (s) => { ways.push(s); return false; }); // only collects
        if (ways.every((s) => { const w = ctx.nearestRoad(u, v, 12, (o) => o === s); return !w || w.dist > Math.max(1.3, far(s, pit)); })
          && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => wallAt(u + i, v + j))) return { x: u, z: v, dir: r.dir };
      }
    }
    return null;
  }

  const noise = valueNoise(rng(57));
  // Trees come in patches of a kind, so that a street or a grove looks planted together.
  const patch = (x, z, own) => rand() * own + noise(x / 90 + 500, z / 90) * (1 - own);
  /** Above which patch() a tree in a wood or a park is a birch. h: its height, m, 0 where unknown. On thin soil woods stay low, and birches are at home there. */
  const birchFrom = (x, z, wood, h, other) => (wood && h > 0 && h < THIN_SOIL ? 0.62 : FEW_BIRCHES.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1) ? 0.93 : wood ? 1 - BIRCHES : other);
  const count = (size) => {
    const m = new Map(), key = (x, z) => Math.floor(x / size) * 4096 + Math.floor(z / size);
    return { add(x, z) { const k = key(x, z); m.set(k, (m.get(k) || 0) + 1); }, at: (x, z) => m.get(key(x, z)) || 0 };
  };
  const dense = count(32);

  let n = 0;
  const { young = [], ...grown } = mapped;
  // The squares of 16 m with a tree of a belt in them or beside them: "leafy" ones stand round Skansen Kronan too, by themselves.
  const inBelt = new Set(), { belt = [] } = mapped;
  for (let i = 0; i < belt.length; i += 2) for (let u = -16; u <= 16; u += 16) for (let v = -16; v <= 16; v += 16) inBelt.add(cell(belt[i] / 10 + u, -belt[i + 1] / 10 + v));
  for (const [kind, p] of Object.entries(grown)) for (let i = 0; i < p.length; i += 2) {
    if (++n % 200 === 0) yield;
    const mx = p[i] / 10, mz = -p[i + 1] / 10;
    rand = from(p[i], p[i + 1]);
    dense.add(mx, mz);
    if (kind === 'clipped') {
      const r = kerbside(mx, mz), stood = trees.length;
      if (!r || crowded(r.x, r.z, 4)) continue;
      add(r.x, r.z, LINDEN, 1);
      if (trees.length > stood) Object.assign(trees[stood], { s: 1.34 + rand() * 0.1, sunk: 1.3, wide: 1.12, deep: 0.5, tint: rand() * 0.05, row: r.dir, a: r.dir + (rand() < 0.5 ? 1 : -1) * Math.PI / 2 });
      continue;
    }
    if (kind === 'alder') { // at the edge of a pond or river, where the raster allows no tree (FIRM), so settle() is not asked: with a second stem from the same root, a bush beside it, or both; leaves low over the water
      const s = 1.1 + rand() * 0.4, way = rand() * 6.283, tint = rand() * 0.3, lot = rand();
      const streets = streetsAt(mx, mz), fits = (x, z, k) => clear(x, z, streets, STEM[LINDEN] * s * k);
      let root = fits(mx, mz, 1) && [mx, mz]; // where a path runs along the bank: beside it, on whichever side is nearer and dry
      for (let r = 0.5; !root && r <= 4; r += 0.5) for (let k = 0; !root && k < 12; k++) {
        const x = mx + Math.cos(k * Math.PI / 6) * r, z = mz + Math.sin(k * Math.PI / 6) * r;
        if (fits(x, z, 1) && !wallAt(x, z) && !crowded(x, z, 2.2)) root = [x, z];
      }
      if (!root) continue;
      const parts = [[1, 0, 0]]; // size, m from the root, which way
      if (lot < 0.5) parts.push([0.8, 1.1, way]);
      if (lot > 0.3) parts.push([0.42, 2.2, way + 2.4]);
      for (const [k, off, a] of parts) {
        const x = root[0] + Math.sin(a) * off, z = root[1] + Math.cos(a) * off, stood = trees.length;
        if (off && (wallAt(x, z) || !fits(x, z, k))) continue;
        add(x, z, LINDEN, s * k);
        if (trees.length > stood) Object.assign(trees[stood], { sunk: s * k * (k < 0.5 ? 2.6 + rand() : 1.1 + rand() * 0.9), wide: 0.95 + rand() * 0.25, tint });
      }
      continue;
    }
    if (kind === 'cherry') { // forked low, with a flat, wide crown that reaches over the path
      const stood = trees.length;
      add(mx, mz, LINDEN, 0.66 + rand() * 0.06);
      if (trees.length > stood) Object.assign(trees[stood], { sunk: 0.15, wide: 1.4, tint: 0.35 + rand() * 0.3 });
      continue;
    }
    if (SHAPED[kind]) { // crowns on one stem, deep enough in the ground to have leaves almost down to it
      const tint = 0.3 + rand() * 0.4, a = rand() * 6.283;
      for (const [i, [s, sunk, wide]] of SHAPED[kind].entries()) {
        const stood = trees.length;
        add(mx, mz, LINDEN, s);
        if (trees.length > stood) Object.assign(trees[stood], { sunk, wide, tint, a, deep: 1, crown: i > 0 }); // a: the stems lie in one another. deep: none forks. crown: no trunk of its own (posts.js)
      }
      continue;
    }
    const spot = kind === 'quay' || kind === 'bank' ? clear(mx, mz, streetsAt(mx, mz)) && [mx, mz] : settle(mx, mz); // on a quay the raster allows no tree, so near the water
    if (!spot || crowded(spot[0], spot[1], 2.2)) continue;
    if (ROW[kind]) { // kept alike, so the lot has little to say
      const [size, sunk, wide, fork, tint] = ROW[kind], stood = trees.length;
      add(spot[0], spot[1], LINDEN, size * (0.96 + rand() * 0.08));
      if (trees.length > stood) Object.assign(trees[stood], { sunk, wide, fork, tint: tint ?? rand() * 0.45 });
      if (trees.length > stood && kind === 'avenue') trees[stood].onStrip = true;
      continue;
    }
    const boxed = kind === 'broad' && BOXED.find(([x0, z0, x1, z1]) => mx > x0 && mx < x1 && mz > z0 && mz < z1);
    if (boxed) {
      const stood = trees.length;
      add(spot[0], spot[1], LINDEN, 0.62 + rand() * 0.02);
      if (trees.length > stood) Object.assign(trees[stood], { sunk: 0, wide: 1.25, deep: 0.75, tint: 0.1 + rand() * 0.1, row: boxed[4], a: boxed[4] + (rand() < 0.5 ? 1 : -1) * Math.PI / 2 });
      continue;
    }
    if (kind === 'belt' && !tall(mx, mz)) continue; // added between the mapped ones: only where crowns were measured
    const [x, z] = spot, m = mask.at(x, z), wood = m === WOOD;
    const pick = patch(x, z, wood ? 0.6 : 0.15), birch = birchFrom(x, z, wood, tall(mx, mz), kind === 'broad' ? 0.85 : 0.66); // the "broad" ones line streets: mostly lindens and their like
    const sp = kind === 'scrub' ? (pick > 0.56 ? BIRCH : LINDEN) : kind === 'scotspine' || kind === 'old' ? LINDEN : EVERGREEN.has(kind) ? SPRUCE : kind === 'leafy' || kind === 'belt' ? (pick > 0.93 ? BIRCH : LINDEN) : kind === 'birch' ? BIRCH : pick > birch ? BIRCH : LINDEN;
    // The size of those the canopy map doesn't decide.
    let size = kind === 'old' ? 1.3 + rand() * 0.2 : kind === 'scrub' ? 0.55 + rand() * 0.4 : kind === 'pine' ? 0.5 + rand() * 0.15 : kind === 'scotspine' ? 1.05 + rand() * 0.3 : (kind === 'broad' ? 0.52 : 0.4) + rand() * 0.18; // the last: a young one, or a kind that stays low
    const stood = trees.length, low = kind === 'scrub' && (sp === LINDEN || rand() < 0.3);
    let inside = 1; // a thicket's plants away from roads and parked cars reach into one another
    if (kind === 'scrub') { // back from the pavement, and what is low so far that its leaves are not in people's way: smaller there, so that the thicket has no gaps
      const path = ctx.nearestRoad(x, z, 12), street = nearKerb(ctx, x, z, 14, kerbed);
      const room = Math.min(path ? path.dist - (path.seg.way?.sc === 'parking_aisle' ? BAYS : (path.seg.width || 2) / 2) : 9, street ? street.dist - street.seg.width / 2 - PAVED : 9);
      if (low) size = Math.min(size, room / BUSH_REACH);
      inside = Math.min(1.25, Math.max(1, room / (size * BUSH_REACH)));
      if (low ? size < 0.3 : room < 0.8) continue;
    }
    add(x, z, sp, size);
    if (trees.length === stood) continue;
    const t = trees[stood];
    if (low) { t.sunk = size * (2 + rand() * 1.6); t.wide = (1.05 + rand() * 0.25) * inside; } // willow and hazel: no trunk to speak of, leaves down to the ground
    else if (kind === 'scrub') t.wide = inside; // birches among them
    if (kind === 'pine') t.wide = 2;
    if (kind === 'scotspine') { t.pine = true; t.wide = 0.62 + rand() * 0.2; }
    if (kind === 'scrub' || kind === 'pine') continue;
    t.street = kind === 'broad' && !inWood(x, z);
    t.closed = kind === 'belt' || (kind === 'leafy' && inBelt.has(cell(mx, mz)));
    const h = t.closed ? closed(mx, mz) : tall(mx, mz);
    if (h && (kind !== 'old' || h > 8)) grow(t, h); else shape(t); // the canopy map misses some old ones: what stands low there has grown over 13 m all the same. The shape of the grown ones follows when their width is known
  }
  ctx.stats.treesMapped = trees.length;

  // In woods nobody has mapped them all: a jittered grid where crowns are seen, thinned a little by smooth noise.
  const share = (STEP * STEP) / 10000;
  // The city first, with the lots it always had, then the strips beyond its edge
  const [west, south, east, north] = extent, city = [west, -north, east, -south];
  const inCity = (x, z) => x >= west && x <= east && z >= -north && z <= -south;
  for (const area of [city, ...REAL]) {
    const [x0, z0, x1, z1] = area;
    for (let z = z0; z < z1; z += STEP) {
      yield;
      for (let x = x0; x < x1; x += STEP) {
        const px = x + grid() * STEP, pz = z + grid() * STEP, roll = grid();
        const h = mask.at(px, pz) === WOOD && !byArbour(px, pz) && !onPaddock(px, pz) && tall(px, pz);
        const full = PER_HA * Math.min(CLOSER, Math.max(1, CLOSES / h));
        if (!h || (area !== city && inCity(px, pz)) || roll > full * MAX_GROVE * share) continue; // cheap reject before the noise
        // Under a closed roof of leaves the trees stand evenly.
        const lump = noise(px / 38, pz / 38);
        const grove = Math.min(MAX_GROVE, Math.max(0.35, lump * 4));
        const there = dense.at(px, pz) * 9.8; // mapped trees per hectare around here
        if (roll > (full * grove - there) * share || crowded(px, pz, 3.2)) continue;
        rand = from(Math.round(px * 10), Math.round(pz * 10));
        const k = patch(px, pz, 0.6);
        const stood = trees.length;
        add(px, pz, k > birchFrom(px, pz, true, h) ? BIRCH : LINDEN, 1);
        if (trees.length > stood) grow(trees[stood], h);
      }
    }
  }
  for (const t of trees) if (t.pine && t.high) { lowPine(t); if (++n % 1000 === 0) yield; } else if (t.high && t.sp !== SPRUCE) { if (t.high < UNDERRATED && inWood(t.x, t.z)) lift(t); spread(t); shape(t); if (++n % 1000 === 0) yield; }
  const before = trees.length;
  yield* plantVerges({
    segments, ctx, noise, free: (x, z) => mask.at(x, z) < WOOD && !crowded(x, z, 1.5) && !ctx.terraceAt?.(x, z),
    add: (x, z, birch, size, sunk) => add(x, z, birch ? BIRCH : LINDEN, size, sunk),
  });
  ctx.stats.vergePlants = trees.length - before;

  // Planted lately (pipeline/court_lawns.py). They come last and draw their own lots, so that every other tree stays as it is.
  const lot = rng(2012);
  for (let i = 0; i < young.length; i += 2) {
    const x = young[i] / 10, z = -young[i + 1] / 10, s = 0.42 + lot() * 0.3, a = lot() * Math.PI * 2, tint = lot();
    if (free(x, z, []) && !crowded(x, z, 3.2)) trees.push({ x, z, sp: noise(x / 40, z / 40) > 0.5 ? BIRCH : LINDEN, s, sunk: 0, a, tint, wide: 1, next: undefined });
  }

  for (const [x, z] of GIVEN.flatMap((b) => b.trees)) if (free(x, z, [])) trees.push({ x, z, sp: LINDEN, s: 0.5 + lot() * 0.16, sunk: 0, a: lot() * Math.PI * 2, tint: lot(), wide: 1 }); // in beds that are known
  for (const [x, z, s] of ctx.gardenTrees ?? []) if (free(x, z, [])) trees.push({ x, z, sp: LINDEN, s: s * (0.92 + lot() * 0.16), sunk: 0, a: lot() * Math.PI * 2, tint: lot(), wide: 1 }); // in the garden of a landmark
  // Sown by outskirts.js right beyond the map and by the houses there, where one rides so close that its simple models would show. They come late on a slow line.
  while (ctx.outskirtsComing) yield true;
  const SHORE = [[0, 0], [1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]], inWater = (x, z) => SHORE.some(([i, j]) => ctx.blockedAt(x + i, z + j)?.kind === 'water');
  for (const [x, z, across, tall, evergreen, luck, a, ground, surveyed] of ctx.edgeTrees ?? []) {
    if (++n % 200 === 0) yield;
    const sp = !evergreen && (surveyed ? noise(x / 90 + 500, z / 90) > 0.68 : luck < BIRCHES) ? BIRCH : LINDEN; // surveyed: a row or a square is of one kind; the evergreens are pines, as those of crowns.py in the woods within
    const known = x > mask.minx && x < mask.maxx && z > mask.minz && z < mask.maxz; // the raster ends before the last of them
    if (!known && inWater(x, z)) continue; // ponds and streams out there
    if (!(known ? free : clear)(x, z, streetsAt(x, z)) || crowded(x, z, 2.2) || ctx.farLineAt?.(x, z, true)) continue; // the last: streets and paths out there
    const s = tall / TOP[sp], wide = evergreen ? 0.62 + luck * 0.2 : Math.max(0.9, Math.min(1.4, across / (2 * REACH[sp] * s))); // no broader or slimmer than such a crown can be
    const k = bucket(x, z), t = { x, z, sp, s, sunk: 0, a, tint: (luck * 7) % 1, wide, pine: !!evergreen, next: taken.get(k), ground }; // ground: its height, where the exact terrain does not reach and the coarse one may come later
    trees.push(t);
    taken.set(k, t);
  }

  // Most tram masts are not on the map. catenary.js has put them up by now, as a rule.
  const masts = () => ctx.posts.find((p) => p.kind === 'mast')?.items;
  for (let i = 0; i < PATIENCE && 'feature:catenary' in ctx.timings && !masts(); i++) yield true;
  const gone = new Set();
  for (const t of trees) {
    if (++n % 5000 === 0) yield;
    if ((t.x < west || t.x > east || t.z < -north || t.z > -south) && inWater(t.x, t.z)) gone.add(t); // the shores of the lakes beyond the city came after the trees of its map
    if (!('next' in t) || t.next === null) { const k = bucket(t.x, t.z); t.next = taken.get(k); taken.set(k, t); } // plants on the verges and on court lawns
  }
  for (const m of masts() ?? []) {
    if (++n % 500 === 0) yield;
    for (let k = bucket(m.x, m.z), j = -bw; j <= bw; j += bw) for (let i = -1; i <= 1; i++) for (let t = taken.get(k + i + j); t; t = t.next) {
      if (Math.hypot(t.x - m.x, t.z - m.z) < Math.max(0.6, STEM[t.sp] * t.s + 0.35)) gone.add(t);
    }
  }
  return gone.size ? trees.filter((t) => !gone.has(t)) : trees;
}

function valueNoise(rand) {
  const N = 256, g = Float32Array.from({ length: N * N }, rand);
  const at = (i, j) => g[(j & (N - 1)) * N + (i & (N - 1))];
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y);
    let u = x - i, v = y - j;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  };
}

// ---------- Drawing ----------

/** Moves a tree at the edge of a raised strip onto it, by at most a metre: its trunk stood half over the edge, on the lower asphalt beside its own pit. */
function onStrip(ctx, t, pavedAt) {
  const stem = STEM[LINDEN] * t.s, r = stem + 0.15, masts = ctx.posts.find((p) => p.kind === 'mast')?.items ?? [];
  const path = (x, z) => ctx.nearestRoad(x, z, 6, (s) => !kerbed(s)), before = path(t.x, t.z)?.dist ?? 6;
  const free = (x, z) => { // no nearer to where people ride, and clear of the masts, as in plant()
    const p = path(x, z);
    return (!p || p.dist >= Math.min(before, p.seg.width / 2 + 0.25 + stem)) && masts.every((m) => Math.hypot(m.x - x, m.z - z) >= Math.max(0.6, stem + 0.35));
  };
  const on = (x, z) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].filter(([i, j]) => pavedAt(x + i, z + j) > 0).length;
  if (on(t.x, t.z) % 5 === 0) return; // wholly on it or wholly beside it
  for (let d = 0.2; d < 1.1; d += 0.2) for (let a = 0; a < 6.2; a += Math.PI / 6) {
    const x = t.x + Math.sin(a) * d, z = t.z + Math.cos(a) * d;
    if (on(x, z) === 5 && free(x, z)) { t.x = x; t.z = z; return; }
  }
}

/** The crowns of a clipped row have grown into one another: one more, without a stem, between every two neighbours. A round one wide enough to reach the next would be a smear. */
function crownsBetween(trees) {
  const rows = trees.filter((t) => t.row !== undefined), between = [];
  for (const t of rows) {
    const way = Math.cos(t.row) < 0 ? -1 : 1, ex = way * Math.sin(t.row), ez = way * Math.cos(t.row); // south, whichever way its piece of the street was drawn
    let next = null, near = 13; // m: further apart there is a street or a gate between them
    for (const o of rows) {
      const dx = o.x - t.x, dz = o.z - t.z, d = Math.hypot(dx, dz);
      if (d < near && dx * ex + dz * ez > 0.7 * d) { near = d; next = o; }
    }
    if (next) t.a = Math.atan2(next.x - t.x, next.z - t.z) + Math.sign(t.a - t.row) * Math.PI / 2; // beside a lay-by the kerb runs another way than the row
    if (next && near > 4) between.push({ ...t, x: (t.x + next.x) / 2, z: (t.z + next.z) / 2, s: (t.s + next.s) / 2, tint: next.tint, form: STEMLESS, crown: true, next: undefined });
  }
  return between;
}

/** Group trees into tiles, with their instance data packed contiguously per tile. */
function* buildTiles(ctx, trees) {
  const groups = new Map();
  for (let i = 0; i < trees.length; i++) {
    const t = trees[i], k = Math.floor(t.x / TILE) * 100003 + Math.floor(t.z / TILE);
    let g = groups.get(k);
    if (!g) groups.set(k, (g = []));
    g.push(t);
    if (i % 4000 === 3999) yield; // there are 170,000
  }
  const tiles = [], tileOf = tileMaker(ctx);
  for (const list of groups.values()) { tiles.push(slimTile(tileOf(list))); yield; }
  return tiles;
}

/** The same with places.js in place of its matrices. Only the WebGPU renderer asks for these, near the rider. */
function slimTile({ n, mat, kind, box }) {
  let all = null;
  return { n, ...placesOf(mat), kind, box, get mat() { return (all ??= putTrees(this, 0, n, new Float32Array(16 * n), 0)); } };
}

/** Gives a function that turns trees standing close together into one tile. */
function tileMaker(ctx) {
  const { THREE, terrain } = ctx;
  const sink = terrain ? groundSink(terrain) : () => 0; // the bare ground is drawn lower; in a lawn the foot is just a little deeper
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), corner = new THREE.Vector3();
  const shuffle = rng(7);
  return (list) => {
    // Random order, so that any prefix of a tile is an even thinning of it.
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(shuffle() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    const mat = new Float32Array(list.length * 16), kind = new Float32Array(list.length * 2);
    const box = new THREE.Box3();
    list.forEach((t, i) => {
      p.set(t.x, (t.ground !== undefined ? t.ground - 0.1 : streetY(ctx, t.x, t.z) - Math.max(0.1, sink(t.x, t.z))) - t.sunk, t.z);
      // Neighbours differ in height and width, and half of the lindens fork low, unless fork says which.
      const vary = (k) => (t.tint * k) % 1, wide = t.s * t.wide * (0.86 + vary(37) * 0.28), tall = t.s * (0.9 + vary(91) * 0.2);
      // deep: a clipped tree reaches this share as far across the street as along it. Those have no gaps, so none of them forks. flat: as much, for a tree by a wall.
      m.compose(p, q.setFromAxisAngle(up, t.a), s.set(wide, tall, wide * (t.deep ?? t.flat ?? 1))).toArray(mat, i * 16);
      kind[2 * i] = t.pine ? PINE : t.form ?? (t.sp === LINDEN && !t.deep && (t.fork ?? vary(53) < 0.5) ? FORKED : t.sp); kind[2 * i + 1] = t.tint;
      const out = REACH[t.sp] * wide * FORK_REACH;
      box.expandByPoint(corner.set(p.x - out, p.y, p.z - out)); box.expandByPoint(corner.set(p.x + out, p.y + TOP[t.sp] * tall, p.z + out));
    });
    return { n: list.length, mat, kind, box };
  };
}

/** The models of a tree, one per step: together they take the time of several frames. */
function* buildShapes(THREE, withClose) {
  const near = nearGeometry(THREE); yield;
  const far = farGeometry(THREE); yield;
  const close = [];
  if (withClose) for (const shape of SPECIES.keys()) { close.push(closeGeometry(THREE, shape)); yield; }
  return { near, far, close, card: cardGeometry(THREE), above: aboveGeometry(THREE) };
}

function createMeshes(ctx, tiles, total, photo, shapes, tileOf) {
  const { THREE, scene, camera } = ctx;
  const { close: CLOSE, shadows, photo: [leafFile, leafWidth, anisotropy], cards: CARDS, near: NEAR, room, leaves, thin } = { ...DETAIL[ctx.quality], ...(ctx.quality === 'standard' && ctx.renderer.weathers ? WEBGPU : {}) };
  const time = { value: 0 };

  const eye = { value: new THREE.Vector3() }, leafMap = { value: null }, ready = { value: 0 }; // 0..1, the close-up model takes over once its leaves are here
  const way = { value: new THREE.Vector4(0, 0, 0, ON_FOOT) }; let parted = 0; // see PART
  const cardMap = { value: null }, cardSun = { value: null }, aboveMap = { value: null }, aboveSun = { value: null };
  // 0..1. shown: once their pictures are here, cards take over from the models. flat: near the ground upright ones, otherwise those of above.js.
  // low and high: how much is there of each kind.
  const shown = { value: 0 }, flat = { value: 0 }, low = { value: 0 }, high = { value: 0 };

  // Pick the species, vary the leaf colour, and sway a little in the wind. model: 'close' | 'near' | 'far' | 'card' | 'above' | 'away', which is 'above' for the woods beyond the map: see farTrees.
  const patch = (model, shadow = false) => (shader) => {
    const close = model === 'close', near = model === 'near', far = model === 'far', away = model === 'away', above = away || model === 'above', card = above || model === 'card';
    const part = above ? 'vPart' : 'uPart'; // how much of it is there
    Object.assign(shader.uniforms, { uTime: time, uEye: eye, uWay: way, uLeaves: leafMap, uReady: ready, uPart: near ? shown : above ? high : low, uShown: shown, uCards: above ? aboveMap : cardMap, uCardSun: above ? aboveSun : cardSun, uUpright: cardMap, uOutline: { value: OUTLINE }, uBoxes: { value: BOXES } });
    const pick = (a, b, c) => `(iKind.x < 0.5 ? ${a} : iKind.x < 1.5 ? ${b} : ${c})`;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 iKind;
        uniform float uTime;
        uniform vec3 uEye;
        uniform float uReady, uPart;
        ${far ? 'attribute vec3 position1, position2, color1, color2;\nattribute float aCrown;\nvarying vec4 vLeaf;' : 'varying vec4 vLeaf;\nvarying float vClose;'}
        ${near ? 'attribute float aSpecies, aCrown;' : card ? `uniform float ${above ? `uShown, uBoxes[${BOXES.length}]` : `uOutline[${SPECIES.length * ROWS.length}]`};\n${above ? `varying vec2 vLevels;\nvarying float vPart;\n${ABOVE_SHADE_PARS}` : ''}\nvarying vec2 vCard;\nvarying vec3 vViews, vTurn;\nvarying float vKind;${away ? '' : '\nvarying vec3 vMetres;'}` : close ? 'attribute vec2 aUv;\nattribute vec3 aOut;\nvarying vec2 vCard;\nvarying float vKind;' : ''}
        ${close ? `varying vec3 ${shadow ? 'vRay' : 'vToEye'};` : ''}
        ${(near || close) && !shadow ? 'varying float vTree;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${far ? `transformed = ${pick('position', 'position1', 'position2')};
        // No two crowns alike; the offset gives each its own leaf masses.
        transformed += aCrown * (iKind.x > 1.5 ? 0.2 : 0.55) * sin(transformed.yzx * vec3(1.3, 1.9, 1.6) + iKind.y * vec3(40.0, 71.0, 23.0));
        vLeaf = vec4(transformed + iKind.y * vec3(9.0, 5.0, 7.0), aCrown);` : `
        // How much of this tree the close-up model shows; the near model fills in the rest.
        vClose = ${CLOSE ? `uReady - uReady * smoothstep(${CLOSE[0].toFixed(1)}, ${CLOSE[1].toFixed(1)}, distance(instanceMatrix[3].xyz + vec3(0.0, 5.0, 0.0), uEye))` : '0.0'};
        ${shadow ? (shadows ? 'vClose = step(0.5, vClose);' : 'vClose = 0.0;') : ''}`}
        // The two overlap while they change over, so that no holes open: first the close-up model comes, then the other one goes.
        ${shadow ? '' : close ? 'vClose = min(1.0, vClose * 2.0);' : near || card ? 'vClose = max(0.0, vClose * 2.0 - 1.0);' : ''}
        ${near && !shadow ? 'vClose = max(vClose, uPart * 2.0 - 1.0);' : ''}
        ${card ? `${above ? `${ABOVE_VERTEX}${away ? '' : ABOVE_METRES}${ABOVE_SHADE}
        vPart = ${away ? 'uShown' : `distance(uEye, instanceMatrix[3].xyz) < ${CARDS - 8}.0 ? uPart : uShown`}; // there are no upright ones further out. 8: what the camera moves before the next select()` : CARD_VERTEX}
        vLeaf = vec4(transformed, 1.0);
        if (vClose >= 1.0 || ${part} <= 0.0${away ? ' || size.y <= 0.0' : ''}) transformed = vec3(0.0);` : ''}
        ${far || card ? '' : `// No two crowns alike: push the leaves and limbs about, more towards the edge.
        vec3 moved = position;
        ${close ? `// A leaf card goes as one piece with its twig: were each corner pushed by itself, it would be bent and its leaves drawn out.
        float stemOf = ${SHAPE_OF}; ${CARD_MIDDLE}
        if (aUv.x >= 0.0 && abs(stemOf - ${SPRUCE}.0) > 0.5) moved = twig;` : ''}
        vec3 lump = sin(moved.yzx * vec3(0.9, 1.3, 1.1) + iKind.y * vec3(40.0, 71.0, 23.0));
        transformed += lump * vec3(0.32, 0.22, 0.32) * smoothstep(0.2, 2.0, length(moved.xz));`}
        ${(near || close) && !shadow ? 'vTree = iKind.y;' : ''}
        ${near ? `if (abs(aSpecies - iKind.x) > 0.5 || vClose >= 1.0) transformed = vec3(0.0);
        vLeaf = vec4(position, aCrown);` : ''}
        ${close && !shadow ? `// Leaves on the far side of the crown are hidden by the near side: skip them.
        mat3 turn = mat3(instanceMatrix);
        vec3 scales = vec3(dot(turn[0], turn[0]), dot(turn[1], turn[1]), dot(turn[2], turn[2]));
        vToEye = (cameraPosition - instanceMatrix[3].xyz) * turn / scales - transformed; // in the river's mirror: the mirror's camera, not the rider's
        vec3 toEye = normalize((uEye - instanceMatrix[3].xyz) * turn / scales - vec3(0.0, 6.5, 0.0)); // the same for a whole card
        // From below, the top of a crown is still seen between the boughs and along its edge.
        if (aUv.x >= 0.0 && dot(aOut, toEye) < length(aOut) * (-0.3 - 1.2 * max(0.0, -toEye.y))) transformed = vec3(0.0);` : ''}
        ${close ? `if (vClose <= 0.0) transformed = vec3(0.0);
        vLeaf = vec4(position, step(0.0, aUv.x)); vCard = aUv; vKind = iKind.x;${shadow ? '' : `
        ${STEM_LINE}
        vLeaf.xz -= (1.0 - vLeaf.w) * stemLine; // the bark goes round the stem, not round the tree's axis`}` : ''}
        ${close && shadow ? `// Where in the crown's shadow this lands: the same for all leaves along a ray of sun, and no matter where the camera is.
        vec3 sun = normalize(vec3(viewMatrix[0].z, viewMatrix[1].z, viewMatrix[2].z)), across = normalize(vec3(sun.z, 0.0, -sun.x) + 1e-4);
        vec3 spot = mat3(instanceMatrix) * transformed;
        vRay = vec3(dot(spot, across) + iKind.y * 37.0, dot(spot, cross(sun, across)) + iKind.y * 61.0, 0.5);` : ''}
        transformed.x += sin(uTime * 1.3 + iKind.y * 40.0 + transformed.y * 0.35) * 0.0012 * transformed.y * transformed.y;
        ${card ? '' : `if (${IS_STEMLESS} && vLeaf.w < 0.5) transformed = vec3(0.0);`}
        ${near || far ? '// The simple model of a Scots pine is a linden with a longer stem and a crown that starts high.\nif (abs(iKind.x - 0.4) < 0.05) transformed.y = aCrown > 0.5 ? 9.95 - 0.62 * (9.95 - transformed.y) : 1.3 * transformed.y;\n// So is a tree inside a wood, with a stem half as thick.\nif (iKind.x < -0.42) transformed = aCrown > 0.5 ? vec3(transformed.x, 9.95 - 0.8 * (9.95 - transformed.y), transformed.z) : transformed * vec3(0.5, 1.35, 0.5);' : ''}
        ${shadow || card ? '' : 'if (abs(iKind.x - 0.4) < 0.05) vColor.rgb *= mix(mix(vec3(1.15, 1.08, 1.05), vec3(1.9, 1.05, 0.62), smoothstep(2.6, 5.5, position.y)), vec3(0.8, 0.74, 1.3), vLeaf.w); // PINE: grey-brown plates at the foot, orange further up; needles that are more grey than green\nif (iKind.x < -0.42) vColor.rgb *= mix(vec3(1.7, 1.6, 1.35) * mix(vec3(1.0), vec3(0.72, 0.95, 0.45), smoothstep(0.0, 0.8, -(mat3(instanceMatrix) * normal).z / length(instanceMatrix[0].xyz)) * smoothstep(4.5, 0.8, position.y)), vec3(1.0), clamp(vLeaf.w, 0.0, 1.0)); // WOODLAND: grey-brown, with moss on the north side of the foot'}`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        ${far ? `vColor.rgb = ${pick('color', 'color1', 'color2')};` : ''}
        // No two trees alike: from deep blue-green to olive, and lighter or darker regardless of that.
        vColor.rgb *= mix(vec3(0.78, 0.86, 1.05), vec3(1.25, 1.1, 0.95), iKind.y) * (0.72 + 0.5 * fract(iKind.y * 7.3));
        ${far || card ? '' : `// Within a crown, some boughs are yellower than others.
        vColor.rgb *= 1.0 + 0.45 * vLeaf.w * sin(dot(position, vec3(1.9, 1.3, 1.6)) + iKind.y * 50.0) * sin(dot(position, vec3(-1.1, 1.7, 1.4))) * vec3(0.32, 0.2, -0.3);`}`);
    if (far) shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${LEAVES}`)
      // Leaf masses with shade between them and a broken outline, until they are too small to see.
      .replace('#include <color_fragment>', `#include <color_fragment>
        float masses = vLeaf.w * smoothstep(380.0, 130.0, length(vViewPosition));
        if (masses > 0.0) {
          float mass = clump(vLeaf.xyz * vec3(0.8, 1.0, 0.8)), outline = smoothstep(190.0, 90.0, length(vViewPosition)); // further away it would flicker
          if (outline > 0.0 && dot(normalize(vNormal), normalize(vViewPosition)) < outline * (0.12 - 0.5 * mass)) discard;
          diffuseColor.rgb *= 1.0 + masses * 0.6 * mass;
        }`)
      .replace('#include <lights_fragment_end>', sunThrough('0.24', '1.0'));
    if (near) shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${LEAVES}${shadow ? '' : `${TRUNK}\nuniform vec4 uWay;\nuniform vec3 uEye;`}`)
      // Leaves break the facets into lighter and darker clumps.
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${shadow ? '' : BARK_STEPS}
        ${CLOSE ? 'if (vClose > 0.0 && (vLeaf.w > 0.5 ? piece(vLeaf.xyz) : 0.5) < vClose) discard; // the trunk changes in one go' : ''}
        ${shadow ? '' : PART('vLeaf.w > 0.5')}
        float leafFade = vLeaf.w * smoothstep(${leaves}, length(vViewPosition)); // gone before the far model takes over
        if (leafFade > 0.0) {
          float leaves = 0.3 * clump(vLeaf.xyz * 4.3) + 0.24 * clump(vLeaf.zxy * mat3(0.8, 0.6, 0.0, -0.48, 0.64, 0.6, 0.36, -0.48, 0.8) * 8.1);
          // Where the crown curves out of sight, drop the gaps between clumps: a leafy outline instead of straight edges.
          if (dot(normalize(vNormal), normalize(vViewPosition)) < leafFade * max(0.15, 0.3 - 1.1 * leaves)) discard;
          diffuseColor.rgb *= 1.0 + leafFade * leaves;
        }
        float masses = vLeaf.w - leafFade; // where leaves are too small to see, leaf masses as on the far model
        if (masses > 0.0) {
          float mass = clump(vLeaf.xyz * 1.6);
          if (dot(normalize(vNormal), normalize(vViewPosition)) < masses * (0.12 - 0.5 * mass)) discard;
          diffuseColor.rgb *= 1.0 + masses * 0.5 * mass;
        } else if (vLeaf.w < 0.5) {
          float seen = smoothstep(50.0, 25.0, length(vViewPosition));
          if (seen > 0.0) diffuseColor.rgb *= mix(vec3(1.0), ${shadow ? 'vec3(1.0)' : 'trunk(vLeaf.xyz, alongX, alongY, vLeaf.w < -0.5, false)'}, seen);
        }`)
      // Sun flecks: the crown's shadow has gaps, larger than the drawn ones so they survive the shadow map's blur.
      .replace('#include <alphatest_fragment>', !shadow ? '' : `
        if (vLeaf.w > 0.5) {
          float gap = clump(vLeaf.xyz * 1.7);
          if (gap < -0.25 && gap + clump(vLeaf.zxy * 2.3) < -0.85) discard; // a clump is never below -0.6
        }`)
      .replace('#include <lights_fragment_end>', sunThrough('0.3', 'max(vLeaf.w, 0.0)'));
    if (close) shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${LEAVES}${shadow ? '' : `${TRUNK}\nuniform vec4 uWay;\nuniform vec3 uEye;`}
        uniform sampler2D uLeaves;
        varying vec2 vCard;
        varying float vKind;
        varying vec3 ${shadow ? 'vRay' : 'vToEye'};
        ${COVERED(leafWidth, anisotropy)}
        ${shadow ? '' : SLANTED(leafWidth)}`)
      .replace('#include <color_fragment>', `
        ${shadow ? '' : `${BARK_STEPS}
        bool onLimb = vCard.x < ${(LIMB + 1).toFixed(1)}; limbAt = vec2(${LIMB.toFixed(1)} - vCard.x, vCard.y); limbX = dFdx(vec2(-vCard.x, vCard.y)); limbY = dFdy(vec2(-vCard.x, vCard.y));
        float slant; leafAt = slanted(vCard, alongX, alongY, slant);`}
        if (vClose < 1.0 && (vLeaf.w > 0.5 ? piece(vLeaf.xyz) : 0.5) >= vClose) discard;
        ${shadow ? '' : PART('vLeaf.w > 0.5 || length(vLeaf.xz) > 0.5', `(vLeaf.w > 0.5 ? 1.0 : ${BOUGH})`)}
        if (vLeaf.w > 0.5) {
          vec4 leaf = texture2D(uLeaves, leafAt);
          if (covered(leaf.a) < 0.5) discard;
          if (outside(vCard, slant)) discard;
          // A card seen edge-on would be a spike.
          if (abs(dot(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), normalize(vViewPosition))) < 0.2) discard;
          diffuseColor.rgb = vColor.rgb * (vKind < 0.5 ? ${glsl(LEAF[LINDEN])} : vKind < 1.5 ? ${glsl(LEAF[BIRCH])} : ${glsl(LEAF[SPRUCE])}) * leaf.rgb * 2.5; // the mean of the texture is 0.4
        } else if (length(vLeaf.xz) > 0.5) { // limbs and twigs
          diffuseColor.rgb = vColor.rgb * mix(${glsl(BARK[LINDEN])}, mix(${glsl(BARK[BIRCH])}, vec3(0.13, 0.11, 0.1), smoothstep(0.5, 1.1, length(vLeaf.xz))), step(0.5, vKind))${shadow ? '' : ' * trunk(vLeaf.xyz, alongX, alongY, false, onLimb)'};
        } else {
          diffuseColor.rgb = vColor.rgb * (vKind < 0.5 ? ${glsl(BARK[LINDEN])} : vKind < 1.5 ? ${glsl(BARK[BIRCH])} : ${glsl(BARK[SPRUCE])}) ${shadow ? '' : ' * trunk(vLeaf.xyz, alongX, alongY, vKind > 0.5 && vKind < 1.5, onLimb && (vKind < 0.5 || vKind > 1.5))'};
        }`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;') // cards look alike from both sides
      .replace('#include <lights_fragment_end>', sunThrough('0.2', 'vLeaf.w * (vKind > 1.5 ? 0.6 : 1.0)', true))
      .replace('#include <alphatest_fragment>', !shadow ? '' : `
        if (vLeaf.w > 0.5) {
          leafAt = vCard;
          if (covered(texture2D(uLeaves, vCard).a) < 0.5) discard;
          // Sun flecks: many layers of cards would close every gap, so these go through all of them.
          if (vKind < 1.5 && clump(vRay * vec3(1.5, 1.5, 1.0)) + 0.6 * clump(vRay.yxz * vec3(3.1, 3.1, 1.0)) < -0.8) discard;
        }`);
    if (card) shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${LEAVES}
        uniform sampler2D uCards, uCardSun;
        uniform float uPart;
        varying vec2 vCard;
        varying vec3 vViews, vTurn;
        varying float vKind;
        ${above ? 'varying vec2 vLevels;\nvarying float vPart, vShade;' : ''}
        ${away ? '' : 'varying vec3 vMetres;'}${above && !away ? '\nuniform sampler2D uUpright;' : ''}`)
      .replace('#include <color_fragment>', `
        if (${part} < 1.0 || vClose > 0.0) { float part = piece(vLeaf.xyz); if (part >= ${part} * 2.0 || part < vClose) discard; }
        ${away ? ABOVE_ONE.cell : above ? ABOVE_CELL : CARD_CELL}
        ${cardFragment(away ? ABOVE_ONE : above ? ABOVE_MORE : CARD_LEAVES, away)}${above ? '' : CARD_BARK}
        if (vKind > 1.5) diffuseColor.rgb *= mix(vec3(1.0), vec3(2.3, 1.75, 1.25), smoothstep(40.0, 160.0, length(vViewPosition))); // spruces: the pictures are nearly black, a wood of them from afar is not`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = cardNormal;\nvec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_end>', above ? CARD_SUN + ABOVE_IN_SHADE : CARD_SUN);
    if ((near || close || (card && !above)) && !shadow) {
      Object.assign(shader.uniforms, photo.uniforms);
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${photo.glsl}`);
    }
    if ((near || close) && !shadow) {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <normal_fragment_maps>', `
          vec3 trunkUp = mat3(viewMatrix) * vec3(0.0, 1.0, 0.0);
          normal = photoBend(normal, cross(normal, trunkUp), trunkUp, barkTilt);`)
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= barkOpen;');
    }
  };
  /** Leaves let sunlight through, so the shaded side of a crown is green instead of black. glow: and shine against the sun. */
  const sunThrough = (amount, leaf, glow) => `#include <lights_fragment_end>
    #ifdef SUN_COLOR
      ${glow ? `float against = max(0.0, -dot(normalize(vViewPosition), SUN_DIRECTION)), shaded = 1.0 - max(0.0, dot(normal, SUN_DIRECTION));
      vec3 through = ${amount} + shaded * (0.16 + 0.7 * against * against) * vec3(1.0, 1.0, 0.55);` : `float through = ${amount};`}
      reflectedLight.indirectDiffuse += ${leaf} * through * SUN_COLOR * BRDF_Lambert(diffuseColor.rgb);
    #endif`;
  const glsl = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
  /** A material and its shadow counterpart. The callbacks share their source text, so each needs its own cache key. */
  const materials = (model, options) => [
    new THREE.MeshLambertMaterial({ name: `trees-${model}`, vertexColors: true, ...options }),
    new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, ...options }),
  ].map((m, i) => Object.assign(m, { onBeforeCompile: patch(model, i === 1), customProgramCacheKey: () => `trees-${model}` }));
  // In this order, because three.js draws by material: what is close hides what is far, which then costs little.
  const [closeMaterial, closeDepth] = materials('close', { side: THREE.DoubleSide }), [cardMaterial] = materials('card'), [aboveMaterial] = materials('above'), [awayMaterial] = materials('away');
  const [nearMaterial, nearDepth] = materials('near'), [farMaterial, farDepth] = materials('far');

  const ROOM = 1024, LOOKS = 40; // trees; choices between which the camera has gone some 100 m or has looked all around
  /** elastic: room only for as many as reserve() asks for. Nearly all trees of the city are in view from high up, and a tenth from a street; each has 72 bytes here and as many on the graphics card. */
  function lod(name, geo, material, capacity, elastic = false) {
    let has = elastic ? Math.min(ROOM, capacity) : capacity, most = 0, looks = 0;
    const kinds = (room) => new THREE.InstancedBufferAttribute(new Float32Array(room * 2), 2).setUsage(THREE.DynamicDrawUsage);
    let kind = kinds(has);
    geo.setAttribute('iKind', kind);
    const mesh = new THREE.InstancedMesh(geo, material, has);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.name = name;
    mesh.count = 0;
    mesh.userData.elastic = elastic; // see perf-instances.js
    mesh.frustumCulled = false; // culled per tile below
    scene.add(mesh);
    return {
      mesh,
      reset() { mesh.count = 0; },
      /** n trees will be pushed, after a reset(). Gives room back that has not been used for a while. */
      reserve(n) {
        if (!elastic) return;
        most = Math.max(most, n);
        const spare = ++looks >= LOOKS && has > 3 * most + ROOM;
        if (n > has || spare) {
          has = Math.min(capacity, Math.ceil(most * 1.25) + ROOM);
          mesh.dispose(); // the matrices on the graphics card; the browser clears away the kinds
          mesh.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(has * 16), 16).setUsage(THREE.DynamicDrawUsage);
          geo.setAttribute('iKind', kind = kinds(has));
        }
        if (looks >= LOOKS) looks = most = 0;
      },
      push(t, share = 1) {
        const n = Math.min(Math.ceil(t.n * share), has - mesh.count);
        putTrees(t, 0, n, mesh.instanceMatrix.array, mesh.count);
        kind.array.set(n < t.n ? t.kind.subarray(0, n * 2) : t.kind, mesh.count * 2);
        mesh.count += n;
      },
      /** A single tree of a tile. */
      add(t, i) {
        if (mesh.count === has) return;
        putTrees(t, i, 1, mesh.instanceMatrix.array, mesh.count);
        kind.array.set(t.kind.subarray(i * 2, i * 2 + 2), mesh.count++ * 2);
      },
      commit() {
        for (const [a, size] of [[mesh.instanceMatrix, 16], [kind, 2]]) {
          a.clearUpdateRanges();
          a.addUpdateRange(0, mesh.count * size);
          a.needsUpdate = true;
        }
      },
    };
  }

  const elastic = !!ctx.renderer.isWebGLRenderer, near = lod('trees-near', shapes.near, nearMaterial, Math.min(total, room));
  near.mesh.castShadow = true; // not receiveShadow: barely visible on foliage, and a third of the cost of near trees
  near.mesh.customDepthMaterial = nearDepth;
  near.mesh.userData.tiles = tiles; // every tree of the city, for the rays of the WebGPU renderer (webgpu/scene/casters/trees.js)
  const far = lod('trees-far', shapes.far, farMaterial, total, elastic); // seen until the pictures are here
  far.mesh.castShadow = false; // from the air it does, see below
  far.mesh.customDepthMaterial = farDepth;
  const close = !CLOSE ? [] : SPECIES.map((_, shape) => {
    const l = lod(`trees-close-${NAMES[shape]}`, shapes.close[shape], closeMaterial, 600);
    l.mesh.castShadow = shadows;
    l.mesh.customDepthMaterial = closeDepth;
    return l;
  });

  // Trees fill more of the picture than anything else that comes late, so none of their jobs waits in the queue.
  if (CLOSE) ctx.later('lime-wood', async ({ model }) => growWood(THREE, close[LINDEN].mesh.geometry, LINDEN, await model('models/lime-wood.glb')), { standard: true, first: true });

  const cards = lod('trees-cards', shapes.card, cardMaterial, Math.min(total, room * 2)), over = lod('trees-above', shapes.above, aboveMaterial, total, elastic);
  over.mesh.userData.noTile = true; // select() picks and thins these: perf.js would leave out small trees far away once more, and go through all of them in every frame

  for (const { mesh } of [near, far, cards, over, ...close]) ctx.prepare(mesh, true);

  const reach = CLOSE ? CLOSE[1] + 9 : 0; // the selection below stays valid while the camera moves 8 m
  const frustum = new THREE.Frustum(), pv = new THREE.Matrix4(), wide = camera.clone();
  const lastPos = new THREE.Vector3(Infinity, 0, 0), lastDir = new THREE.Vector3(), dir = new THREE.Vector3(), look = new THREE.Vector3(), end = new THREE.Vector3();

  /** Trees far away, with those pictures and nothing else: one mesh that stays as it is. A tree without a size is not drawn. */
  const farTrees = (list) => {
    const { n, mat, kind } = tileOf(list), geometry = new THREE.BufferGeometry(), mesh = new THREE.InstancedMesh(geometry, awayMaterial, 0);
    for (const [name, a] of Object.entries(shapes.above.attributes)) if (name !== 'iKind') geometry.setAttribute(name, a);
    geometry.setIndex(shapes.above.index).setAttribute('iKind', new THREE.InstancedBufferAttribute(kind, 2));
    geometry.boundingSphere = shapes.above.boundingSphere;
    mesh.instanceMatrix = new THREE.InstancedBufferAttribute(mat, 16);
    mesh.count = n;
    mesh.userData.still = true; // see perf.js
    return mesh;
  };

  // Re-select tiles only after the camera has moved or turned noticeably; the culling frustum is
  // widened to cover the movement in between.
  let level = false; // so low that upright cards will do
  let lastSeen = 0;  // m, how far trees are seen in this weather
  const fall = new THREE.Vector3(), shadow = new THREE.Box3(), shaded = new THREE.Box3();
  function select() {
    camera.updateMatrixWorld();
    camera.getWorldDirection(dir);
    const haze = ctx.scene.fog?.far ?? FAR, seen = Math.min(FAR, haze); // from high up one sees further than FAR
    const still = Math.max(8, (camera.position.y - 600) / 20); // m: from high up a step changes little, and copying all trees of the city takes time
    if (Math.abs(haze - lastSeen) < still * 2.5 && camera.position.distanceToSquared(lastPos) < still * still && dir.dot(lastDir) > 0.995) return;
    lastSeen = haze;
    lastPos.copy(camera.position); lastDir.copy(dir);
    wide.fov = Math.min(camera.fov + 16, 150); wide.aspect = camera.aspect * 1.1; wide.near = 0.1; wide.far = haze;
    wide.updateProjectionMatrix();
    frustum.setFromProjectionMatrix(pv.multiplyMatrices(wide.projectionMatrix, camera.matrixWorldInverse));
    // From the air also those of which only the shadow can be seen.
    const { position: from, target: { position: to } } = ctx.sun, aerial = far.mesh.castShadow;
    fall.subVectors(to, from).setY(0).multiplyScalar(TALLEST / Math.max(1, from.y - to.y)).clampLength(0, 100);
    const around = [], flats = [], overs = [], fars = [];
    near.reset(); far.reset(); cards.reset(); over.reset(); for (const c of close) c.reset();
    const height = camera.position.y - ctx.heightAt(camera.position.x, camera.position.z);
    level = height < UPRIGHT;
    const loaded = !!cardMap.value, upright = loaded && (level || flat.value > 0), aloft = !level || flat.value < 1;
    // In the middle of a wood the nearest crowns hide what stands behind them, so that much less of it is drawn.
    let around50 = 0;
    if (level) for (const t of tiles) if (t.box.distanceToPoint(camera.position) < 50) around50 += t.n;
    const behind = 1 - HIDDEN * Math.min(1, Math.max(0, (around50 / 2.5 - 50) / 40)); // about 2.5 ha
    for (const t of tiles) {
      const d = t.box.distanceToPoint(camera.position);
      if (d > haze) continue;
      // Tiles right around the camera stay in even when off screen: their shadows may be visible.
      if (d > 30 && !frustum.intersectsBox(aerial ? shaded.copy(t.box).union(shadow.copy(t.box).translate(fall)) : t.box)) continue;
      if (d < NEAR) near.push(t, d > 50 ? behind : 1);
      if (d < reach) for (let i = 0; i < t.n; i++) {
        const m = i * t.step, away = Math.hypot(t.at[m] - camera.position.x, t.at[m + 1] + 5 - camera.position.y, t.at[m + 2] - camera.position.z);
        if (away < reach) around.push([away, t, i]);
      }
      const share = Math.min(hazy(d), (height < LOW && thin.find(([m]) => d > m)?.[1]) || 1) * behind * (height < LOW ? 1 - THREE.MathUtils.smoothstep(d, 0.75 * seen, seen) : 1);
      if (upright && d < CARDS) {
        for (let i = 0, m = 0, n = d > 50 ? t.n * behind : t.n; i < n; i++, m += t.step) flats.push([Math.hypot(t.at[m] - camera.position.x, t.at[m + 2] - camera.position.z), t, i]);
      }
      if (loaded && (aloft || d >= CARDS)) overs.push([d, t, d > 50 ? share : 1]);
      if (d >= NEAR && d <= seen && (aerial || shown.value < 1)) fars.push([d, t, share]);
    }
    // Front to back, so that crowns behind crowns cost little.
    around.sort((a, b) => a[0] - b[0]);
    for (const [, t, i] of around) close[shapeOf(t.kind[i * 2])].add(t, i);
    flats.sort((a, b) => a[0] - b[0]);
    for (const [, t, i] of flats) cards.add(t, i);
    overs.sort((a, b) => a[0] - b[0]);
    for (const [lod, list] of [[far, fars], [over, overs]]) {
      lod.reserve(list.reduce((n, [, t, share]) => n + Math.ceil(t.n * share), 0));
      for (const [, t, share] of list) lod.push(t, share);
    }
    near.mesh.userData.shadowOnly = far.mesh.userData.shadowOnly = shown.value >= 1; // see perf-instances.js
    near.commit(); far.commit(); cards.commit(); over.commit(); for (const c of close) c.commit();
    ctx.stats.treesNear = near.mesh.count;
    ctx.stats.treesCards = cards.mesh.count;
    ctx.stats.treesAbove = over.mesh.count;
    ctx.stats.treesFar = far.mesh.count;
    ctx.stats.treesClose = close.reduce((n, c) => n + c.mesh.count, 0);
  }
  // Small, and first: until they are here, simple models with drawn leaves stand in.
  ctx.later('tree-pictures', async ({ texture }) => {
    const maps = await Promise.all([...PICTURES, ...ABOVE].map((file) => texture(file, { anisotropy: 1 })));
    for (const t of maps) { t.minFilter = THREE.LinearMipmapNearestFilter; ctx.renderer.initTexture(t); }
    [cardMap.value, cardSun.value, aboveMap.value, aboveSun.value] = maps;
    flat.value = +level;
    lastPos.x = Infinity; // select again
  }, { standard: true, first: true });
  if (CLOSE) ctx.later('tree-leaves', async ({ texture }) => {
    const t = await texture(leafFile, { srgb: true, anisotropy });
    t.minFilter = THREE.LinearMipmapNearestFilter; // half the reads; leaves hide the steps between levels
    ctx.renderer.initTexture(t);
    leafMap.value = t;
  }, { standard: true, first: true });
  ctx.onUpdate((dt) => {
    time.value += dt;
    if (leafMap.value) ready.value = Math.min(1, ready.value + dt);
    if (cardMap.value) for (const [u, step] of [[shown, dt], [flat, level ? dt : -dt]]) {
      const was = u.value, now = u.value = Math.min(1, Math.max(0, was + step));
      if (now !== was && (was % 1 === 0 || now % 1 === 0)) lastPos.x = Infinity; // select again at the start and the end of the change
    }
    if (shown.value === 1) ctx.farTrees ??= farTrees; // for trees/out-there.js
    low.value = Math.min(shown.value, flat.value); high.value = Math.min(shown.value, 1 - flat.value);
    eye.value.copy(camera.position);
    // Getting on or off the bike opens and closes the way within half a second, as the camera moves.
    parted += ((ctx.mode === 'ride' && ctx.player && !ctx.player.walking ? 1 : 0) - parted) * (1 - Math.exp(-6 * dt));
    look.copy(camera.position);
    if (parted > 0.01) look.lerp(end.copy(ctx.player.position).setY(ctx.player.position.y + HEAD), BEYOND * parted); // lerp goes on past the end
    way.value.set(look.x, look.y, look.z, ON_FOOT + (PARTED - ON_FOOT) * parted);
    // The simple models cast shadows from the air only: from a street hardly any of those can be seen.
    const up = overGround(ctx) > (far.mesh.castShadow ? 30 : 36);
    if (up !== far.mesh.castShadow) { far.mesh.castShadow = up; lastPos.x = Infinity; } // select again
    select();
  });
  return () => { lastPos.x = Infinity; }; // select again: there are more tiles
}

/** What hangs between the chase camera and the rider, or right at the camera, parts: a low crown would fill the picture with dark leaves.
 *  Boughs go with them where they are closer still; trunks stay, and so does the shade. It goes piece by piece, each always at the same distance: no grain, nothing flickers. */
const PARTED = 2.2, BEYOND = 1.6; // m, radius round the line of sight; that line goes on past the rider, to this many times their distance
const ON_FOOT = 1.8;              // m, round somebody's own eyes: nobody walks with their face in the leaves
const BOUGH = 0.4;                // for boughs this share of the radius: they hide little, and one that is cut off beside the trunk looks sawn
const HEAD = 1.4;                 // m above the ground, the rider
/** GLSL. uWay: where the line of sight ends, in the world, and the radius that opens round it. leaf: whether this is a part that goes. share: of the radius. */
const PART = (leaf, share = '1.0') => `if (${leaf}) {
          vec3 way = mat3(viewMatrix) * (uWay.xyz - uEye), at = -vViewPosition - (viewMatrix * vec4(uEye, 1.0)).xyz; // from the rider's camera, in a mirror too
          vec3 off = at - way * clamp(dot(at, way) / max(dot(way, way), 1e-4), 0.0, 1.0);
          float open = uWay.w * ${share}, wide = dot(off, off) / (open * open);
          if (wide < 1.0 && (wide < 0.45 || piece(vLeaf.xyz) > (wide - 0.45) / 0.55)) discard;
        }`;

const BARK = ['#5d574e', '#d2cfc6', '#54483c'];
/** Darker towards the bottom of the crown, as if shaded by the leaves above. */
const crownShade = (y, y0, y1) => 0.8 + 0.34 * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));

/** Leaf clumps: one jittered blob per grid cell, each a little lighter or darker, with shade in the gaps. About -0.6..0.8. */
const LEAVES = `varying vec4 vLeaf;
float clump(vec3 p) {
  vec3 c = floor(p), h = fract(c * vec3(0.1031, 0.1030, 0.0973));
  h += dot(h, h.yxz + 33.33);
  h = fract((h.xxy + h.yxx) * h.zyx);
  float d = length(p - c - 0.3 - 0.4 * h);
  return smoothstep(0.55, 0.2, d) * (0.6 + 0.8 * h.x) - 0.6;
}
varying float vClose;
/** 0..1 per leaf-sized piece of the tree; the close-up and near models show complementary pieces while they swap. */
float piece(vec3 p) {
  vec3 h = fract(floor(p * 5.0 + 2.0 * clump(p * 3.0)) * vec3(0.1031, 0.1030, 0.0973));
  h += dot(h, h.yxz + 33.33);
  return fract((h.x + h.y) * h.z);
}`;

/** Coverage of a leaf card at leafAt, corrected for what smaller mip levels average away. */
const COVERED = (width, anisotropy) => `vec2 leafAt; // where on the picture it is read, set in main()
float covered(float g) {
  vec2 px = fwidth(leafAt) * vec2(${3 * width}.0, ${width}.0);
  return g * (1.0 + 0.25 * max(0.0, log2(max(min(px.x, px.y), max(px.x, px.y) / ${anisotropy}.0)))); // the level that the filter reads
}`;

/**
 * Where on the picture of a spray to read. A card seen at a slant squeezes its picture, and leaves become streaks. So across the squeeze less of the picture is
 * shown, around its middle: the leaves keep their shape. slant: 1 seen straight on, 0 edge-on; the card is flat, so both its triangles say the same.
 * Twigs with needles, in the last third, are streaks anyway.
 * outside(): beyond the outline of the spray, which stays that of the whole picture, read from a level of 16 by 16 squares a spray. With 0.25 a slanted card
 * covers as much of itself as one seen straight on (93 to 110%).
 */
const SLANTED = (width) => `vec2 slanted(vec2 uv, vec3 alongX, vec3 alongY, out float slant) {
  vec2 x = dFdx(uv), y = dFdy(uv);
  slant = 1.0;
  if (vKind > 1.5 || abs(vKind - 0.4) < 0.05) return uv;
  float area = x.x * y.y - x.y * y.x;
  area = abs(area) < 1e-20 ? 1e-20 : area;
  vec3 across = (alongX * y.y - alongY * x.y) / area, up = (alongY * x.x - alongX * y.x) / area, eye = normalize(vToEye); // metres for one whole picture
  vec3 face = normalize(cross(across, up));
  slant = min(1.0, abs(dot(face, eye)));
  vec3 squeezed = eye - face * dot(face, eye);
  squeezed /= max(length(squeezed), 1e-5);
  vec2 d = uv - vec2(vKind > 0.5 ? 0.5 : 0.16667, 0.5); // from the middle of the spray
  return uv - vec2(dot(squeezed, across) / dot(across, across), dot(squeezed, up) / dot(up, up)) * dot(squeezed, across * d.x + up * d.y) * (1.0 - slant);
}
bool outside(vec2 uv, float slant) {
  return textureLod(uLeaves, uv, ${(Math.log2(width) - 4).toFixed(1)}).a < 0.25 * smoothstep(0.0, 0.3, 1.0 - slant);
}`;

/** Photographed bark (T26's library) over the drawn one. The photo goes once around the stem, so it has no seam; on limbs it runs along them. */
const BARK_STEPS = 'vec3 alongX = dFdx(vLeaf.xyz), alongY = dFdy(vLeaf.xyz); vec2 barkTilt = vec2(0.0); float barkOpen = 1.0;';
const TRUNK = `
varying float vTree; // another number for every tree
vec4 dice(vec2 c) {
  vec4 h = fract(c.xyxy * vec4(0.1031, 0.1030, 0.0973, 0.1099));
  h += dot(h, h.wzxy + 33.33);
  return fract((h.xxyz + h.yzzw) * h.zywx);
}
/**
 * How black a birch is, 0..1. The bark is white with thin lines across it, some in rows, and black lozenges where it has burst: few and
 * small high up, large and close together below, until they are one cracked crust at the foot. px: metres per pixel.
 */
float birchBlack(vec3 p, float px) {
  float turn = atan(p.z, p.x) / 6.2831853 + 0.5, black = 0.0;
  float rag = 0.012 * sin(p.y * 61.0 + 9.0 * sin(turn * 18.8495559)) + 0.008 * sin(p.y * 173.0 + turn * 43.9822972); // m: torn edges
  for (int k = 0; k < 2; k++) { // two layers of lozenges, or they would stand in columns. Each fits in its cell, torn edge and all
    float n = k == 0 ? 2.0 : 3.0, high = k == 0 ? 0.52 : 0.4, most = k == 0 ? 1.1 : 0.85;
    vec2 at = vec2(turn * n, p.y / high + 7.0 * vTree + (k == 0 ? 0.0 : 0.4)), c = floor(at);
    at.x += 0.37 * c.y; c.x = floor(at.x);
    vec4 h = dice(vec2(mod(c.x, n), c.y) + float(k) * 17.0 + 3.0 + floor(vTree * 97.0));
    float low = smoothstep(4.5, 0.3, p.y), size = most * (0.35 + 0.65 * h.y) * (0.4 + 0.6 * low);
    vec2 d = abs(at - c - vec2(0.4 + 0.2 * h.z, 0.42 + 0.16 * h.w)) * vec2(1.0 / n, high); // metres: the stem is one round
    float inside = 1.0 - (d.x + rag) / (0.13 * size) - (d.y + rag) / (0.16 * size);
    black = max(black, step(h.x, 0.25 + 0.65 * low) * smoothstep(-0.1 - 12.0 * px, 0.12 + 12.0 * px, inside));
  }
  vec2 at = vec2(turn * 7.0 + 0.5 * sin(floor(p.y * 26.0) * 2.4), p.y * 26.0), c = floor(at); // the thin lines
  vec4 h = dice(vec2(mod(c.x, 7.0), c.y) + 91.0 + floor(vTree * 97.0));
  float rows = 0.5 + 0.5 * sin(p.y * 5.3 + 2.0 * sin(p.y * 2.1)), thick = 0.0015 + 0.003 * h.w; // m, to either side
  float along = smoothstep(0.02, -0.01, abs(at.x - c.x - 0.5) / 7.0 - 0.055 * h.y), across = smoothstep(thick + px, thick - px, abs(at.y - c.y - 0.3 - 0.4 * h.z) / 26.0) * min(1.0, 2.0 * thick / px);
  black = max(black, step(h.x, 0.1 + 0.4 * rows) * 0.7 * along * across);
  float tongues = 0.17 * sin(turn * 31.4159265 + 40.0 * vTree + 1.7 * sin(p.y * 6.0)) + 0.1 * sin(turn * 69.1150384 + 70.0 * vTree + 2.3 * sin(p.y * 11.0 + 1.0)); // m: the crust runs up between them
  return max(black, smoothstep(0.03 + px, -0.03 - px, p.y - 0.42 + tongues + 2.0 * rag));
}
vec2 limbAt, limbX, limbY; // metres around a limb and along it, and per pixel: see closeGeometry()
#define trunk(p, px, py, birch, limb) trunkAt(p, px, py, birch, limb, barkTilt, barkOpen)
vec3 trunkAt(vec3 p, vec3 px, vec3 py, bool birch, bool limb, inout vec2 tilt, inout float open) {
  float black = birch ? birchBlack(p, max(length(px), length(py))) : 0.0;
  vec3 drawn = limb ? vec3(1.0) // a factor on the colour
    : birch ? mix(vec3(1.0 + 0.1 * clump(p * vec3(2.0, 9.0, 2.0))), vec3(0.09, 0.08, 0.074), 0.92 * black)
    : vec3(0.98 + 0.5 * clump(p * vec3(17.0, 3.2, 17.0)));
  if (photoOn <= 0.0) return drawn;
  const float turn = 1.6 / 6.2831853; // metres of photo per radian
  float r = max(length(p.xz), 0.03);
  vec2 around = vec2(-p.z, p.x) / (r * r) * turn;
  vec2 at = limb ? limbAt : vec2(atan(p.z, p.x) * turn, p.y);
  vec2 ax = limb ? limbX : vec2(dot(around, px.xz), px.y);
  vec2 ay = limb ? limbY : vec2(dot(around, py.xz), py.y);
  Photo b;
  if (birch && black < 0.5) { // smooth, with lines across: the same photo a quarter turned, and faint. The black is cracked like any old bark
    b = bark(at.yx, ax.yx, ay.yx);
    b.tilt = 0.3 * b.tilt.yx; b.occlusion = mix(1.0, b.occlusion, 0.4);
    b.tint = mix(vec3(1.0), vec3(dot(b.tint, vec3(0.333))), 0.4);
  } else b = bark(at, ax, ay);
  if (!limb) tilt = b.tilt * photoOn;
  open = mix(1.0, b.occlusion, photoOn);
  return mix(drawn, birch ? drawn * b.tint : b.tint, photoOn);
}`;

/** Detailed models of all three species in one geometry (metres), tagged by aSpecies; aCrown is 1 on foliage, -1 on birch bark, 0 on other bark. */
function nearGeometry(THREE) {
  const pos = [], nor = [], col = [], species = [], leafy = [];
  const c = new THREE.Color(), v = new THREE.Vector3(), out = new THREE.Vector3();

  /** crown: [y0, y1, yCentre] for foliage shading (yCentre null: shaded outward from the stem), null for bark. lobe: [x, y, z, r, R], a leaf mass of radius r in a crown of radius R. */
  function part(sp, geo, hex, crown, lobe) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.computeVertexNormals();
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      v.fromBufferAttribute(g.attributes.normal, i);
      if (!crown) v.set(x, 0, z).normalize(); // a round stem
      // Foliage: blend facet normals with outward ones, for soft shading that keeps some facets.
      if (crown) v.multiplyScalar(0.6).add(out.set(x, crown[2] === null ? 0 : y - crown[2], z).normalize()).normalize();
      // A leaf mass is round by itself, so that each catches the light; the creases between them are dark.
      let shade = crown ? crownShade(y, crown[0], crown[1]) : 0.9;
      if (lobe) {
        out.set(x, y - crown[2], z).normalize().multiplyScalar(0.5);
        v.set(x - lobe[0], y - lobe[1], z - lobe[2]).normalize().add(out).normalize();
        shade *= 0.5 + 0.6 * Math.min(1, Math.hypot(x, (y - crown[2]) * lobe[3], z) / lobe[4]) ** 2;
      }
      c.set(hex).multiplyScalar(shade);
      pos.push(x, y, z); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); species.push(sp); leafy.push(crown ? 1 : sp === BIRCH ? -1 : 0);
    }
  }
  const trunk = (sp, r, h) => {
    part(sp, new THREE.CylinderGeometry(r * 0.7, r, h - 0.4, 8, 1, true).translate(0, h / 2 + 0.2, 0), BARK[sp], null);
    part(sp, new THREE.CylinderGeometry(r, r * 1.4, 0.4, 8, 1, true).translate(0, 0.2, 0), BARK[sp], null); // flared foot
  };
  /** A crown of radius r and half height h around height y: a core with leaf masses spiralling around it, uneven in size and reach. */
  function crown(sp, y, r, h, count, size, hexes, shade) {
    const rand = rng(31 + sp), centre = [shade[0], shade[1], y];
    const lobe = (x, dy, z, a, b, hex) => {
      const g = new THREE.IcosahedronGeometry(1, 0).rotateY(rand() * 6).rotateX(rand() * 6), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const k = 1 + 0.16 * Math.sin(v.x * 5.1 + x * 3) * Math.sin(v.y * 4.3 + dy) + 0.1 * Math.sin(v.z * 6.7 + z); // the same where corners meet
        p.setXYZ(i, x + v.x * a * k, y + dy + v.y * b * k, z + v.z * a * k);
      }
      part(sp, g, hex, centre, [x, y + dy, z, r / h, r]);
    };
    lobe(0, 0, 0, r * 0.78, h * 0.82, hexes[0]);
    for (let i = 0; i < count; i++) {
      const up = 1 - (2 * (i + 0.5)) / count, turn = i * 2.4 + rand() * 0.5, w = Math.sqrt(1 - up * up), k = 0.5 + 0.16 * rand(), a = size * (0.85 + 0.35 * rand());
      lobe(Math.cos(turn) * w * r * k, up * h * k, Math.sin(turn) * w * r * k, a, a * 0.85 * Math.sqrt(h / r), hexes[i % hexes.length]);
    }
  }

  // Linden: broad rounded crown, clear stem so cyclists pass underneath. ~10 m.
  trunk(LINDEN, 0.24, 4.7);
  crown(LINDEN, 6.35, 3, 3.6, 8, 1.7, [LEAF[LINDEN], '#5f6f3a', '#4e6438'], [3, 10]);
  // Birch: white stem, slender light crown. ~11 m.
  trunk(BIRCH, 0.16, 6);
  crown(BIRCH, 7, 1.85, 4.2, 7, 1.2, [LEAF[BIRCH], '#667848'], [3, 11]);
  // Spruce: tiers of drooping branches, every second rim point drawn in and up. ~12 m.
  trunk(SPRUCE, 0.2, 2);
  [[2.35, 3.2], [2, 3.1], [1.6, 3], [1.2, 2.8], [0.75, 2.4]].forEach(([r, h], tier) => {
    const g = new THREE.ConeGeometry(r, h, 10, 1, true).rotateY(tier * 1.9).translate(0, h / 2, 0), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.01 && (i % 11) % 2) p.setXYZ(i, p.getX(i) * 0.68, 0.45, p.getZ(i) * 0.68);
    part(SPRUCE, g.translate(0, 1.4 + tier * 1.95, 0), LEAF[SPRUCE], [1.5, 12, null]);
  });

  // Corners that are equal in everything are stored once: smooth leaf masses then need a fifth of the vertices.
  const seen = new Map(), index = [], keep = [];
  for (let i = 0; i < species.length; i++) {
    const key = [...pos.slice(i * 3, i * 3 + 3), ...nor.slice(i * 3, i * 3 + 3), species[i], leafy[i]].map((n) => Math.round(n * 1e3)).join();
    if (!seen.has(key)) seen.set(key, keep.push(i) - 1);
    index.push(seen.get(key));
  }
  const g = new THREE.BufferGeometry().setIndex(index);
  const set = (name, a, n) => g.setAttribute(name, new THREE.Float32BufferAttribute(keep.flatMap((i) => a.slice(i * n, i * n + n)), n));
  set('position', pos, 3); set('normal', nor, 3); set('color', col, 3); set('aSpecies', species, 1); set('aCrown', leafy, 1);
  return g;
}

/** One low-poly tree (3-sided trunk + 5-sided crown); positionN/colorN hold its shape as each species. */
function farGeometry(THREE) {
  // Crown profile per species: [radius, height] of the crown's rings, top to bottom.
  const PROFILE = [
    [[0, 9.9], [2.7, 8.1], [2.7, 4.8], [0, 3.1]],
    [[0, 11.1], [1.65, 9.1], [1.65, 5], [0, 3.1]],
    [[0, 11.6], [1.15, 6.6], [2.2, 1.7], [0, 1.7]],
  ];
  const TRUNK = [[0.22, 4.2], [0.15, 5], [0.2, 2]]; // [radius, height]
  const crown = new THREE.SphereGeometry(1, 5, 3).toNonIndexed().attributes.position;
  const trunk = new THREE.CylinderGeometry(1, 1, 1, 3, 1, true).toNonIndexed().attributes.position;
  const g = new THREE.BufferGeometry(), c = new THREE.Color(), v = new THREE.Vector3(), nor = [];
  for (const sp of [LINDEN, BIRCH, SPRUCE]) {
    const pos = [], col = [], rings = PROFILE[sp];
    const put = (x, y, z, hex, shade) => { pos.push(x, y, z); c.set(hex).multiplyScalar(shade); col.push(c.r, c.g, c.b); };
    for (let i = 0; i < crown.count; i++) {
      v.fromBufferAttribute(crown, i);
      const [r, y] = rings[Math.round((Math.acos(Math.max(-1, Math.min(1, v.y))) / Math.PI) * 3)];
      if (sp === LINDEN) nor.push(v.x, v.y, v.z); // outward normals suit all three
      const l = Math.hypot(v.x, v.z) || 1;
      put((v.x / l) * r, y, (v.z / l) * r, LEAF[sp], crownShade(y, rings[3][1], rings[0][1]));
    }
    for (let i = 0; i < trunk.count; i++) {
      v.fromBufferAttribute(trunk, i);
      if (sp === LINDEN) nor.push(v.x, 0, v.z);
      put(v.x * TRUNK[sp][0], (v.y + 0.5) * TRUNK[sp][1], v.z * TRUNK[sp][0], BARK[sp], 0.9);
    }
    g.setAttribute(`position${sp || ''}`, new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute(`color${sp || ''}`, new THREE.Float32BufferAttribute(col, 3));
  }
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aCrown', new THREE.Float32BufferAttribute(Array.from({ length: nor.length / 3 }, (_, i) => +(i < crown.count)), 1));
  return g;
}
