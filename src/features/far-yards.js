// Asphalt, bays and parked cars round the estates where the city's own streets have ended (REAL in ../core/beyond-edge.js) and lawn or wood was: src/yards/far-yards-plan.js in the east, far-yards-south.js in the south, rya-yards.js in the west. Laid on the hills of outskirts.js once these are there.
import { signedArea } from '../buildings/shapes.js';
import { distSqToSegment, flatToXZArray, inRings, pointInRing, ringBounds, rng, triangulateRings } from '../core/geo.js';
import { onGrid } from '../core/height-field.js';
import { letGo } from '../core/let-go.js';
import { createPiece, keepTiles, piecesOf, shapeOf } from '../core/near-pieces.js';
import { packed } from '../core/pack-geometry.js';
import { Grid } from '../core/spatial.js';
import { GROUND_TILE } from '../core/tile-split.js';
import { fillBays, paintLine } from '../traffic/car-park.js';
import { heap, heapRing, scrap } from '../yards/heaps.js';
import { BEDS, BLOCKS as EAST_BLOCKS, COURTS as EAST_COURTS, DECK, PLAY as EAST_PLAY, RINGS, ROWS, YARDS as EAST_YARDS } from '../yards/far-yards-plan.js';
import { BLOCKS as SOUTH_BLOCKS, COURTS as SOUTH_COURTS, ROWS as SOUTH_ROWS, YARDS as SOUTH_YARDS } from '../yards/far-yards-south.js';
import { FLATS_DECKS, FLATS_PLAY, FLATS_ROWS } from '../yards/far-yards-flats.js';
import { DEALER_ROWS } from '../yards/far-yards-dealer.js';
import { SCHOOL_PLAY, SCHOOL_ROWS } from '../yards/far-yards-school.js';
import { TYNNERED_DECKS, TYNNERED_PLAY, TYNNERED_ROWS } from '../yards/far-yards-tynnered.js';
import { VARVET_ROWS } from '../yards/far-yards-nya-varvet.js';
import { QUAY_ROWS } from '../yards/far-yards-nya-varvet-quays.js';
import { HILL_GRAVEL } from '../yards/far-yards-flats-ground.js';
import { HILL_DECKS, HILL_PLAY, HILL_ROWS } from '../yards/far-yards-hill.js';
import { GRAVEL as BARRACKS_GRAVEL, KVIBERG_ROWS, WORKS_ROWS, WORKS_THINGS } from '../yards/kviberg-yards.js';
import { PAVED as KORTEDALA_PAVED, SITE, GRAVEL as KORTEDALA_GRAVEL, ROWS as KORTEDALA_ROWS, SQUARE_DECK, TOWER_ROWS, YARDS as KORTEDALA_YARDS } from '../yards/kortedala-yards.js';
import { FIELDS as JARNBROTT_FIELDS } from '../yards/jarnbrott-allotments.js';
import { FIELDS as TOFTA_FIELDS } from '../yards/tofta-allotments.js';
import { FIELDS, GARDEN_GRAVEL, GARDEN_ROWS, GARDEN_YARDS } from '../yards/kortedala-allotments.js';
import { GROUND_COURTS, GROUND_GRAVEL, GROUND_LINES, GROUND_PLAY, GROUND_ROWS, GROUND_THINGS, GROUND_YARDS } from '../yards/kviberg-grounds.js';
import { BASIN, PATTERN, WALLS } from '../yards/kortedala-torg.js';
import { farCemeteries } from '../yards/far-cemeteries.js';
import { farParks } from '../yards/far-parks.js';
import { ROW_LANES, ROW_TERRACES } from '../yards/kviberg-rows.js';
import { RYA_YARDS } from '../yards/rya-yards.js';
import { PARAPET } from '../buildings/roofs.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HILLS_COURTS, HILLS_PLAY } from '../yards/brunnsbo-hills.js';
import { ROW_WALLS } from '../yards/brunnsbo-rows.js';
import { PAINTED, boardLook, grain } from '../core/board-look.js';
import { model } from './street-models.js';
import { BAYS } from '../yards/hospital-ways.js';
import { UTBY_ROWS } from '../yards/utby-yards.js';
import { SORTS, build } from '../yards/play-models.js';
import { streetMaterial } from './outskirts.js';
import { COURT_PHOTOS, courtPhoto, GREY_GRAVEL } from '../yards/court-photos.js';
import { far, YARD } from '../yards/far.js';
import { GAMLESTADEN_LINES, GAMLESTADEN_RINGS } from '../yards/gamlestaden-north-yards.js';
import { slim } from '../yards/slim.js';

const LIFT = YARD, COURT = 0.2;  // m above `terrain.drawnAt`, and the lawn is drawn 0.1 m below that: below the streets there, and on top of the yards
const UNDER_TRACKS = 0.04;       // m, likewise: lower than the bed of a track (LIFT in beyond-rails.js)
const PATH = -0.03;              // m, likewise, for paving straight on the grass, as a path to a door
const FOOT = 0.3;                // m: how deep the sides of paving go
const TOUCH = 0.1;               // m between two pieces of paving that are one
const SIDE = 5;                  // m: no triangle has a longer side, so that they follow the ground
const PARKED = 0.08;             // m: what parked.js adds to the height of every car
const SUNK = 0.5;                // m: how deep the blocks go into the ground, which slopes
const STEP = 0.5;                // m: what a bike does not get over
const THIN = 0.3;                // m: a post, or a leg of a table or bench less than a metre wide, which does not stop the camera
const PIECES = 3, FLAT = 0.02;   // of a line of 5 m, where the ground bends by more than FLAT m: in one piece its middle sinks into the asphalt on a crest
const CLEAR = 2.5;               // m beside a yard without a tree
const YARDS = [...EAST_YARDS, ...SOUTH_YARDS, ...KORTEDALA_YARDS, ...ROW_LANES], PAVED = [...KORTEDALA_PAVED, ...ROW_TERRACES], COURTS = [...EAST_COURTS, ...SOUTH_COURTS], PLAY = [...EAST_PLAY, ...FLATS_PLAY, ...HILL_PLAY, ...SCHOOL_PLAY, ...TYNNERED_PLAY], GRAVEL = [...BARRACKS_GRAVEL, ...KORTEDALA_GRAVEL, ...HILL_GRAVEL];
COURTS.push(...HILLS_COURTS); PLAY.push(...HILLS_PLAY); // north of Brunnsbo
YARDS.push(...GARDEN_YARDS); GRAVEL.push(...GARDEN_GRAVEL.map((ring) => [ring])); // the allotments of Kortedala
YARDS.push(...GROUND_YARDS); GRAVEL.push(...GROUND_GRAVEL); COURTS.push(...GROUND_COURTS); PLAY.push(...GROUND_PLAY); // the pitches at Kviberg
YARDS.push(...RYA_YARDS); // in the west
const THINGS = 'far-yards-things', WITH_PHOTO = new Set(['far-yards-courts', 'far-yards-ballast', 'far-yards-rings']); // meshes: what stands there; those with courtMaterial()
const MOWN = { putting: '#7d8f50', teeing: '#6c8043', fairway: '#647a3e', roughgrass: '#968c5c', bunker: '#d6ccb4' }; // the golf course: as in pitches.js, with its long grass and its sand
const flat = (ring) => ring.flatMap(([x, z]) => [x * 10, -z * 10]);
/** m that a painted line, a strip less than 0.2 m wide, lies above other things on a court: lines and courts are cut into other triangles, so on uneven ground a court comes up to 2 cm nearer, seldom more. */
const painted = (ring) => { const long = ring.reduce((sum, [x, z], i) => { const [a, b] = ring.at(i - 1); return sum + Math.hypot(x - a, z - b); }, 0); return Math.abs(signedArea(flat(ring))) / 50 < 0.2 * long ? 0.025 : 0; };
// The places that have a file of their own. New ones go there, not into the lists above
for (const [list, name] of [[YARDS, 'YARDS'], [PAVED, 'PAVED'], [COURTS, 'COURTS'], [GROUND_LINES, 'LINES'], [GRAVEL, 'GRAVEL'], [PLAY, 'PLAY'], [EAST_BLOCKS, 'BLOCKS']]) list.push(...far(name));
RINGS.push(...GAMLESTADEN_RINGS); GROUND_LINES.push(...GAMLESTADEN_LINES.map((rings) => ['#d9dbd4', ...rings])); // of Gamlestaden's courts and play yards
const STRIPS = far('STRIPS');
export { COURTS, GRAVEL, PAVED, STRIPS, YARDS }; // for the test

export default {
  name: 'far-yards',
  order: 61, // after the traffic
  init(ctx) {
    if (!ctx.outskirtsBuilding) return; // no ground there
    const outlines = new Grid(40), paving = new Set(PAVED.map(([, ring]) => ring)), hard = new Set([...YARDS, ...COURTS.map(([, ring]) => ring)]);
    for (const rings of [...YARDS, ...STRIPS, ...GRAVEL, ...[...FIELDS, ...JARNBROTT_FIELDS, ...TOFTA_FIELDS].map((ring) => [ring]), ...[...COURTS, ...PAVED].map(([, ...rings]) => rings), ...[SITE, ...PATTERN.flat()].map(([, ring]) => [ring])]) {
      const laid = rings.map((ring) => flatToXZArray(flat(ring))), { minx, minz, maxx, maxz } = ringBounds(laid[0]);
      outlines.insert({ within: inRings(laid), paving: paving.has(rings[0]), hard: hard.has(rings) || hard.has(rings[0]) }, minx, minz, maxx, maxz);
    }
    const on = (x, z, unpaved = false) => outlines.at(x, z).some((o) => !(unpaved && o.paving) && o.within(x, z));
    /** beyond-rails.js asks this: tracks between two yards or courts lie in asphalt. */
    ctx.onFarYard = (x, z) => outlines.at(x, z).some((o) => o.hard && o.within(x, z));
    /** Outskirts asks this before it plants a tree, yards.js before a bush. */
    ctx.farPaved = (x, z) => [[0, 0], [CLEAR, 0], [-CLEAR, 0], [0, CLEAR], [0, -CLEAR]].some(([a, b]) => on(x + a, z + b));
    const toys = new Grid(8); // what one plays on, with room for a trunk
    for (const [sort, x, z] of PLAY) { const r = SORTS[sort].body + 0.4; toys.insert([x, z, r], x - r, z - r, x + r, z + r); }
    ctx.farPlayAt = (x, z) => toys.at(x, z).some(([a, b, r]) => Math.hypot(a - x, b - z) < r);
    const onTop = [...GROUND_LINES.map(([, ring]) => ring[0]), ...[...RINGS, ...PLAY].map(([, x, z]) => [x, z]), ...['ROWS', 'STONES', 'TIMBER', 'TUNNELS'].flatMap(far), ...EAST_BLOCKS.filter(([, , long, wide, tall, , colour, lift]) => lift === undefined && isContainer(long, wide, tall, colour))]; // what is drawn at the height of COURT, on paving too, and containers and planks
    /** Whether paving lies on the grass, with none of that on it: at most a quarter of it on a yard, gravel, a court or a pattern, which then covers that end. Not on the height grid of the city, where terrain-grass.js would grow through it. */
    const onGrass = ({ xz, minx, minz, maxx, maxz }) => {
      if (xz.some((x, i) => i % 2 === 0 && onGrid(ctx.terrain, x, xz[i + 1])) || onTop.some((p) => p[0] > minx && p[0] < maxx && p[1] > minz && p[1] < maxz && pointInRing(p[0], p[1], xz))) return false;
      let all = 0, covered = 0;
      for (let i = 0.5; i < 12; i++) for (let k = 0.5; k < 12; k++) {
        const x = minx + (maxx - minx) * i / 12, z = minz + (maxz - minz) * k / 12;
        if (!pointInRing(x, z, xz)) continue;
        all++;
        if (on(x, z, true)) covered++;
      }
      return covered <= all / 4;
    };
    /** For each piece of PAVED: does it lie low, as a path in the grass? What touches a higher piece is as high. */
    const lowPaving = () => {
      const pieces = PAVED.map(([, ring]) => { const xz = flatToXZArray(flat(ring)); return { xz, ...ringBounds(xz) }; });
      for (const p of pieces) p.low = onGrass(p);
      for (const high of pieces.filter((p) => !p.low)) { // some of them are found on the way
        const raise = (a) => { for (const b of pieces) if (b.low && touch(a, b)) { b.low = false; raise(b); } };
        raise(high);
      }
      return pieces.map((p) => p.low);
    };
    const looks = looksOf(ctx);
    const quays = far('QUAYS').map((ring) => flatToXZArray(flat(ring)));
    ctx.addPassRule((x, z, c) => c.kind === 'water' && quays.some((ring) => pointInRing(x, z, ring)));
    ctx.farContainers = null; // to come: terrain-yards.js waits
    ctx.later('far-yards', async ({ add, until }) => {
      try {
        await until(() => !ctx.outskirtsBuilding);
        if (!ctx.terrain?.drawnAt) throw new Error('no ground beyond the map');
        const finished = await piecesOf('far-yards'), common = finished.get('common'); // built when the site was published: near-pieces.js
        finished.delete('common');
        const all = { looks, low: common?.low ?? lowPaving(), cemeteries: await farCemeteries(ctx), park: await farParks(ctx) };
        const group = slim(draw(ctx, { ...all, without: new Set(common?.cut) }));
        if (common) {
          for (const { file, parts, key: [square, ...names] } of finished.values()) group.add(...nearby(ctx, looks, file, parts, names, () => squareAgain(ctx, all, square, names)));
          ctx.stats.farYardsFetched = finished.size;
        } else if (globalThis.__keepHouse) keep(ctx, group, all.low);
        await add(group);
        ctx.stats.farYards = YARDS.length;
      } finally { ctx.farContainers ??= []; }
    }, { standard: true });
    let houses = ctx.farHouses ? null : []; // for the decks: with the height of their roof, `top`, once they are built
    ctx.farHouses?.then((all) => ctx.farEntrances.then(() => { houses = all.some((b) => b.top !== undefined) ? all : []; }), () => { houses = []; }); // eastern-estates.js says so
    ctx.parking?.push(function* (cars, pick, found) {
      while (ctx.outskirtsBuilding || !houses) yield 'wait';
      if (!ctx.terrain?.drawnAt) return; // the job above says so
      const ground = Object.create(ctx, { groundAt: { value: ctx.terrain.drawnAt } }), stats = { bays: 0, cars: 0 };
      const jobs = ROWS.map((row) => [ground, row, on]);
      const cover = (deck) => { // a house of cars, with more of them on its roof
        if (!houses.length) return;
        const ring = flatToXZArray(flat(deck.ring)), [x0, z0, x1, z1] = deck.rows[0], house = houses.find((b) => pointInRing((x0 + x1) / 2, (z0 + z1) / 2, flatToXZArray(b.r[0])));
        if (house && house.top === undefined) return; // it could not be built
        const floor = () => deck.floor ?? Math.min(...deck.ring.map(([x, z]) => ctx.farGround(x, z))); // of a deck that no house stands under
        const level = house?.top ?? floor() + deck.high - PARAPET;
        const roof = Object.create(ctx, { groundAt: { value: (x) => level - LIFT + 0.02 + (deck.split && x > deck.split[0] ? deck.split[1] : 0) }, blockedAt: { value: () => false }, postAt: { value: null }, trees: { value: null } }); // the house under it is no obstacle
        for (const row of deck.rows) jobs.push([roof, row, (x, z) => pointInRing(x, z, ring)]);
      };
      cover(DECK);
      for (const row of [...SOUTH_ROWS, ...KVIBERG_ROWS, ...KORTEDALA_ROWS, ...WORKS_ROWS, ...FLATS_ROWS]) jobs.push([ground, row, on]); // last, new ones at the very end: so all others keep their cars
      [...FLATS_DECKS, ...HILL_DECKS].forEach(cover);
      for (const row of [...HILL_ROWS, ...DEALER_ROWS, ...TOWER_ROWS]) jobs.push([ground, row, on]);
      cover(SQUARE_DECK);
      for (const row of [...VARVET_ROWS, ...SCHOOL_ROWS]) jobs.push([ground, row, on]);
      TYNNERED_DECKS.forEach(cover);
      for (const row of TYNNERED_ROWS) jobs.push([ground, row, on]);
      for (const row of GARDEN_ROWS) jobs.push([ground, row, on]);
      for (const row of GROUND_ROWS) jobs.push([ground, row, on]);
      const whole = (ring) => [flatToXZArray(flat(ring))], paved = [...COURTS, ...PAVED].map(([, ring]) => whole(ring)); // their holes don't count here
      const onGravel = covers([...GRAVEL.map(([ring]) => whole(ring)), ...COURTS.filter(([colour]) => GREY_GRAVEL.has(colour)).map(([, ring]) => whole(ring))]), onPaved = covers(paved);
      const onLane = covers(far('YARDS').map((rings) => rings.map((ring) => flatToXZArray(flat(ring)))));
      const isHigher = covers([...STRIPS, ...GRAVEL].map(([ring]) => whole(ring)).concat(paved)); // laid over that asphalt
      for (const row of [...BAYS, ...UTBY_ROWS]) jobs.push([ground, row, on]); // after all of those above
      for (const row of QUAY_ROWS) jobs.push([ground, row, () => true]); // their asphalt is in car-parks.json, not among the outlines here
      const listed = jobs.length;
      for (const row of far('ROWS')) jobs.push([ground, row, on]);
      far('DECKS').forEach(cover);
      const lined = jobs.length; // after these no lines are painted
      for (const [x0, z0, x1, z1, n, full] of far('KERBS')) {
        if (ctx.nearestRoad((x0 + x1) / 2, (z0 + z1) / 2, 9, (s) => s.width >= 4.5)) continue; // a real street has come: parked.js puts the cars there
        jobs.push([ground, [x0, z0, x1, z1, n, (Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI, full], () => true]);
      }
      for (const [i, [there, [x0, z0, x1, z1, n, turn, full], on]] of jobs.entries()) {
        const loose = onGravel(x0, z0), street = i >= lined, low = street ? onLane(x0, z0) && !isHigher(x0, z0) : !loose && !onPaved(x0, z0), floor = (low ? LIFT : COURT) - PARKED; // no lines are painted on gravel
        const before = cars.length;
        const a = (turn * Math.PI) / 180, ax = Math.cos(a), az = -Math.sin(a), gaps = n - 1 || 1, along = Math.hypot(x1 - x0, z1 - z0) / gaps, px = (x1 - x0) / gaps, pz = (z1 - z0) / gaps, wide = Math.abs(px * az - pz * ax);
        const kerb = wide < 1, [lx, lz, reach] = kerb ? [-az, ax, 2.2] : [ax, az, 5]; // one behind the other along a street: the lines run across
        const bays = Array.from({ length: n }, (_, k) => ({ x: x0 + px * k, z: z0 + pz * k, ax, az, long: 5, wide: kerb ? reach : Math.min(wide, along), painted: true }));
        for (let k = 0; k <= n && !loose && !street; k++) { // one line between two bays, not one of each
          const x = x0 + px * (k - 0.5), z = z0 + pz * (k - 0.5);
          const at = (along) => there.groundAt(x + lx * along, z + lz * along), even = Math.abs(at(0) - (at(-2.5) + at(2.5)) / 2) < FLAT, pieces = even ? 1 : PIECES; // parked.js draws a limited number at a time
          for (let j = 0; j < pieces; j++) {
            const from = (j / pieces - 0.5) * reach, to = ((j + 1) / pieces - 0.5) * reach;
            paintLine(there, found, x + lx * from, z + lz * from, x + lx * to, z + lz * to, floor);
          }
        }
        const made = fillBays(there, { bays, full: full / 100, on, floor }, cars, pick, found, rng(i < listed ? 5600 + i : Math.round(x0 * 7919 + z0 * 104729))); // by its place, so that a new file changes no other's cars
        if (there !== ground) for (let c = before; c < cars.length; c++) cars[c].onRoof = true; // at a height of their own, not on the ground
        stats.bays += made.bays; stats.cars += made.cars;
        yield;
      }
      ctx.stats.farParked = stats;
    });
  },
};

/** (x, z) => is that on one of these pieces? Each is [outline, ...holes], rings of [x, z, ...]. */
function covers(pieces) {
  const grid = new Grid(40);
  for (const rings of pieces) { const { minx, minz, maxx, maxz } = ringBounds(rings[0]); grid.insert(inRings(rings), minx, minz, maxx, maxz); }
  return (x, z) => grid.at(x, z).some((within) => within(x, z));
}

/** Does a corner of one of these two pieces of paving lie on the edge of the other? */
function touch(a, b) {
  if (a.minx > b.maxx + TOUCH || a.maxx < b.minx - TOUCH || a.minz > b.maxz + TOUCH || a.maxz < b.minz - TOUCH) return false;
  const onEdge = (p, q) => {
    for (let i = 0; i < p.length; i += 2) for (let k = 0, j = q.length - 2; k < q.length; j = k, k += 2) if (distSqToSegment(p[i], p[i + 1], q[j], q[j + 1], q[k], q[k + 1]) < TOUCH ** 2) return true;
    return false;
  };
  return onEdge(a.xz, b.xz) || onEdge(b.xz, a.xz);
}

/** The sides of what lies as high above the ground as paving does, so that one does not look under it: `side(corners, nx, nz)` for every 2 m round the ring [x, z, ...], `heights(x, z)`: of its top and its foot. */
function edge(ring, heights, side) {
  const n = ring.length / 2;
  let area = 0;
  for (let i = 0, j = n - 1; i < n; j = i++) area += ring[2 * j] * ring[2 * i + 1] - ring[2 * i] * ring[2 * j + 1];
  for (let i = 0; i < n; i++) {
    const [a, b] = area > 0 ? [i, (i + 1) % n] : [(i + 1) % n, i], x0 = ring[2 * a], z0 = ring[2 * a + 1], dx = ring[2 * b] - x0, dz = ring[2 * b + 1] - z0, long = Math.hypot(dx, dz), parts = Math.ceil(long / 2);
    for (let k = 0; k < parts; k++) {
      const [x, z, u, w] = [x0 + dx * k / parts, z0 + dz * k / parts, x0 + dx * (k + 1) / parts, z0 + dz * (k + 1) / parts], [top, foot] = heights(x, z), [next, under] = heights(u, w);
      side([[x, foot, z], [x, top, z], [u, next, w], [u, under, w]], dz / long, -dx / long);
    }
  }
}

/** Name of the square of slim.js that one of its meshes fills: where its first corner lies. */
function squareOf({ index, attributes: { position: p } }) { const v = index.array[0]; return [p.getX(v), p.getZ(v)].map((at) => Math.floor(at / GROUND_TILE)).join(); }

/** As perf.js would pack it, for a file of near-pieces.js. */
function finish(geometry) {
  const shape = shapeOf(geometry);
  for (const [name, a] of Object.entries(shape.attributes)) shape.attributes[name] = packed(name, a) ?? a;
  return shape;
}

/**
 * For bake.mjs: whatever slim.js has cut into squares, all meshes of a square in one file. Written once all else stands: it takes long, and terrain-yards.js and others don't wait for the
 * parked cars for ever, so another city would come out.
 */
function keep(ctx, group, low) {
  const cut = Map.groupBy(group.children.filter((m) => m.name), (m) => m.name).values().filter((meshes) => meshes.length > 1).toArray();
  const squares = [...Map.groupBy(cut.flat(), (m) => squareOf(m.geometry))];
  const shapes = squares.map(([, list]) => list.map((m) => finish(m.geometry))); // now: perf.js takes the numbers away
  ctx.later('finished yards', async ({ until }) => {
    await until(() => ctx.plotEdges || !('feature:yards' in ctx.timings)); // the last that looks where there is room
    await keepTiles('far-yards', shapes, squares.map(([square, list]) => [square, ...list.map((m) => m.name)]), { cut: cut.map(([m]) => m.name), low });
  }, { standard: true });
}

/** The meshes of a square that is in memory only while the rider is near. */
function nearby({ THREE }, looks, file, parts, names, again) {
  const piece = createPiece('far-yards', file, parts, again);
  piece.sphere = piece.geometries.reduce((all, g) => all.union(g.boundingSphere), new THREE.Sphere());
  return names.map((name, k) => Object.assign(meshOf(THREE, name, piece.geometries[k], looks[name]), { userData: { piece } }));
}

/** Should its file not come: the meshes of these names in one square, made here from what reaches into it. */
async function squareAgain(ctx, all, square, names) {
  const made = new Map(slim(draw(ctx, { ...all, square }), true).children.filter((m) => squareOf(m.geometry) === square).map((m) => [m.name, m.geometry]));
  return names.map((name) => finish(made.get(name)));
}

function meshOf(THREE, name, geometry, material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.matrixAutoUpdate = false;
  mesh.receiveShadow = true;
  mesh.castShadow = name === THINGS;
  return mesh;
}

/** The materials, by the names of the meshes. */
function looksOf(ctx) {
  const { THREE } = ctx, over = { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }; // the streets have twice as much
  const covered = (photo) => ctx.materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true, ...over }), photo);
  const boards = boardLook(ctx, new THREE.MeshLambertMaterial({ vertexColors: true })), gravel = covered('gravel'); // before the courts: of two that lie equally high, the one made last is seen
  const courts = [courtMaterial(ctx, 1), courtMaterial(ctx, 2)]; // the second for what lies on the first
  const looks = {
    'far-yards-asphalt': Object.assign(streetMaterial(THREE), over), 'far-yards-courts': courts[0], 'far-yards-ballast': courts[0], 'far-yards-rings': courts[1],
    'far-yards-paving': covered('granite-slabs'), 'far-yards-gravel': gravel, 'far-yards-lawns': covered('lawn'), [THINGS]: boards,
  };
  for (const i of PATTERN.keys()) {
    const plain = new THREE.MeshLambertMaterial({ vertexColors: true, ...over, polygonOffsetFactor: -2 - i, polygonOffsetUnits: -4 - 2 * i });
    looks[`far-yards-pattern-${i}`] = i < 3 ? ctx.materials.cover(plain, 'granite-slabs') : plain; // the last: what grows
  }
  return looks;
}

/** The yards in the asphalt of the streets there, and the courts in their colours. without: names of the meshes that come from files; square: only what reaches into this one, and nothing but its shapes. */
function draw(ctx, { looks, low, cemeteries, park, without = new Set(), square = null }) {
  const { THREE } = ctx, group = new THREE.Group(), high = ctx.terrain.drawnAt, reaches = square && reachesInto(square);
  group.name = 'far-yards';
  const lay = (name, all, lift, attribute, edged = false) => {
    if (without.has(name)) return;
    const flats = square ? all().filter(([[ring]]) => { const { minx, minz, maxx, maxz } = ringBounds(flatToXZArray(ring)); return reaches(minx, minz, maxx, maxz); }) : all();
    if (square && !flats.length) return;
    const pos = [], own = [], photo = [], index = [];
    for (const [rings, value, kind = 0, more = 0] of flats) {
      cutInto(index, rings, (x, z) => { // 38 MB less for the asphalt than without shared corners
        pos.push(x, high(x, z) + lift + more, z); own.push(...(typeof value === 'function' ? value(x, z) : value)); photo.push(kind);
        return pos.length / 3 - 1;
      });
    }
    const level = pos.length, outward = [];
    if (edged) for (const [[ring], value, , more = 0] of flats) edge(withinRim(Array.from({ length: ring.length / 2 }, (_, i) => [ring[i * 2] / 10, -ring[i * 2 + 1] / 10])).flat(), (x, z) => [high(x, z) + lift + more, high(x, z) - FOOT], (corners, nx, nz) => {
      const i = pos.length / 3;
      for (const corner of corners) { pos.push(...corner); own.push(...value); photo.push(0); outward.push(nx, 0, nz); }
      index.push(i, i + 1, i + 2, i, i + 2, i + 3);
    });
    const g = new THREE.BufferGeometry(), nor = new Float32Array(pos.length);
    for (let i = 1; i < level; i += 3) nor[i] = 1;
    nor.set(outward, level);
    g.setIndex(index);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute(attribute, new THREE.Float32BufferAttribute(own, 3));
    if (WITH_PHOTO.has(name)) g.setAttribute('photo', new THREE.Uint8BufferAttribute(photo, 1));
    g.computeBoundingSphere();
    group.add(meshOf(THREE, name, g, looks[name]));
    slim(group, !!square); // one after the other: all of them at once in their full size were the peak of loading
  };
  const paths = (loose) => cemeteries.filter(({ gravel: g }) => g === loose).flatMap((c) => c.paths);
  lay('far-yards-asphalt', () => [...[...YARDS.map((rings) => rings.map(flat)), ...paths(0)].map((rings) => [rings, [0, 0, 0]]), ...STRIPS.map((rings) => [rings.map(flat), [0, 0, 0], 0, COURT - LIFT])], LIFT, 'lane');
  const mown = (sand) => park.ground.filter(([surface]) => (surface === 'bunker') === sand).map(([surface, ...rings]) => [rings, new THREE.Color(MOWN[surface]).toArray(), courtPhoto(MOWN[surface])]);
  lay('far-yards-courts', () => [...COURTS.map(([colour, ...rings]) => [rings.map(flat), new THREE.Color(colour).toArray(), courtPhoto(colour)]), ...mown(true)], COURT, 'color');
  lay('far-yards-ballast', () => far('BALLAST').map(([colour, ...rings]) => [rings.map(flat), new THREE.Color(colour).toArray(), courtPhoto(colour)]), UNDER_TRACKS, 'color');
  lay('far-yards-paving', () => PAVED.map(([colour, ...rings], i) => [rings.map(flat), new THREE.Color(colour).toArray(), 0, low[i] ? PATH - COURT : 0]), COURT, 'color', true);
  const stone = new THREE.Color('#8c796d').toArray(), worn = (x, z) => stone.map((c) => c * (1 + 0.09 * Math.sin(x * 0.21 + Math.sin(z * 0.13) * 2) + 0.07 * Math.sin(z * 0.17 + x * 0.05))); // driven paler here and there
  lay('far-yards-gravel', () => [...[...GRAVEL.map((rings) => rings.map(flat)), ...paths(1), ...park.paths].map((rings) => [rings, worn]), [[flat(SITE[1])], new THREE.Color(SITE[0]).toArray()]], COURT, 'color');
  lay('far-yards-lawns', () => [...mown(false), ...far('LAWNS').map((ring) => [[flat(ring)], new THREE.Color(MOWN.fairway).toArray()])], COURT, 'color');
  lay('far-yards-rings', () => [...RINGS.flatMap(([colour, ...band]) => sectors(...band).map((ring) => [colour, ring])), ...GROUND_LINES].map(([colour, ...rings]) => [rings.map(flat), new THREE.Color(colour).toArray(), courtPhoto(colour), painted(rings[0])]), COURT + 0.02, 'color');
  for (const [i, layer] of PATTERN.entries()) lay(`far-yards-pattern-${i}`, () => layer.map(([colour, ring]) => [[flat(ring)], new THREE.Color(colour).toArray()]), COURT + 0.015 * (i + 1), 'color');
  const things = standing(ctx, looks[THINGS], { shapes: !without.has(THINGS), reaches });
  if (things) group.add(things);
  if (square) return group;
  for (const [x, z, r, h, filled = '#5f6b3a'] of [...BEDS, BASIN]) { // the wall, and the soil a hand below its edge
    const foot = high(x, z) - 0.3, rim = new THREE.LatheGeometry([[r, 0], [r, h + 0.3], [r - 0.3, h + 0.3], [r - 0.3, h + 0.2]].map(([a, b]) => new THREE.Vector2(a, b)), 28), soil = new THREE.CircleGeometry(r - 0.3, 28).rotateX(-Math.PI / 2);
    for (const [g, colour, y] of [[rim, '#a8a298', foot], [soil, filled, foot + h + 0.2]]) {
      const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: colour }));
      mesh.position.set(x, y, z);
      mesh.receiveShadow = mesh.castShadow = true;
      group.add(mesh);
    }
    ctx.addCollider(Float64Array.from({ length: 24 }, (_, i) => (i % 2 ? z + r * Math.cos((i >> 1) * Math.PI / 6) : x + r * Math.sin((i >> 1) * Math.PI / 6))), 'landmark');
  }
  return group;
}

/** The courts: each corner's colour, and over it the photo that its attribute `photo` names, a place in COURT_PHOTOS. */
function courtMaterial(ctx, above) {
  const skin = ctx.materials.use(COURT_PHOTOS, { pick: 'court' });
  const material = new ctx.THREE.MeshLambertMaterial({ name: 'far-yards-courts', vertexColors: true, polygonOffset: true, polygonOffsetFactor: -above, polygonOffsetUnits: -2 * above });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, skin.uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float photo;\nvarying vec2 vPlace; flat varying float vPhoto;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlace = position.xz; vPhoto = photo;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vPlace; flat varying float vPhoto;\n${skin.glsl}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      Photo skin = PHOTO_NONE;
      {
        vec2 px = dFdx(vPlace), py = dFdy(vPlace);
        diffuseColor.rgb *= 1.0 + 0.06 * sin(vPlace.x * 0.13 + 2.0 * sin(vPlace.y * 0.071)) * sin(vPlace.y * 0.11 + 2.0 * sin(vPlace.x * 0.053)); // slow changes of tone, as on the pitches: pitches.js
        if (photoOn > 0.0 && max(dot(px, px), dot(py, py)) < 0.12) {
          skin = courtPick(int(vPhoto + 0.5), vPlace, px, py);
          diffuseColor.rgb *= mix(vec3(1.0), skin.tint, photoOn);
          skin.tilt *= photoOn; skin.occlusion = mix(1.0, skin.occlusion, photoOn);
        }
      }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = photoBend(normal, mat3(viewMatrix) * vec3(1.0, 0.0, 0.0), mat3(viewMatrix) * vec3(0.0, 0.0, 1.0), skin.tilt);')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= skin.occlusion;');
  };
  return material;
}

/** A band round (x, z) from radius r to R in pieces of about 20 degrees. */
function sectors(x, z, r, R, from, to) {
  const n = Math.ceil((to - from) / 20), at = (i, s) => { const a = (from + ((to - from) * i) / n) * Math.PI / 180; return [x + s * Math.cos(a), z + s * Math.sin(a)]; };
  return Array.from({ length: n }, (_, i) => [at(i, R), at(i + 1, R), at(i + 1, r), ...(r ? [at(i, r)] : [])]);
}

const ON_TOP = 2.6; // m: how high a container lies that stands on another one
const HUTS = new Set(['#d8d4c4', '#d8d0b4', '#dcd6bf']); // the builders' by the hospital: as large as a container, but none
/** Has a block, its sides and height in m, the size of a container for ships or lorries, and not the colour of a hut? */
function isContainer(long, wide, tall, colour) {
  const short = Math.min(long, wide), other = Math.max(long, wide);
  return short > 2.35 && short < 2.9 && other > 5 && other < 14 && tall > 2.3 && tall < 3.1 && !HUTS.has(colour);
}
const FENCES = new Set(['#8a4334', '#7c6d5d', '#a09584']), PLANK = 0.15, CAP = [0.04, 0.03]; // garden fences: their colours, m a board; how high the board on top is, and how far it stands out at each side
/** Is a block a fence of boards between gardens? */
export const isFence = (long, wide, tall, colour) => FENCES.has(colour) && Math.min(long, wide) < 0.13 && tall > 1;
const WOOD = '#b08a5e', STEEL = '#777b7d', SADDLE = 0.35; // m: how far a tank lies above the ground
const STONE_GREY = 3.3; // the model's stones are this much darker than white: with it they get the colour that is given
const PACK = [1.15, 1.1]; // m: about as wide and as high as one pack of planks
const INSIDE = { side: 0.036, end: 0.023, top: 0.07 }; // how much smaller the plain box is than the model of a container round it, at each side and end as a part of its width and length: behind the ribs and the slit between the doors, which stretch with it; m at the top

const postBars = () => [[0, 0, 0, 0, THIN / 2]], playBars = ({ sort }) => SORTS[sort].bars; // not in standing(): they live on, and would keep every box there

/** (least x, least z, most x, most z) => does such a box reach into this square? */
function reachesInto(square) {
  const [x, z] = square.split(',').map((n) => n * GROUND_TILE);
  return (minx, minz, maxx, maxz) => minx < x + GROUND_TILE + 1 && maxx > x - 1 && minz < z + GROUND_TILE + 1 && maxz > z - 1;
}

/** Containers, steps, edges and roofs on posts, and what one plays on, in one mesh, or null with shapes = false or nothing in reach. reaches: of reachesInto(): only the mesh, of what may be in there. Near the rider terrain-yards.js draws its container, with ribs and doors, round each box of that size on the ground or on another one, its packs of planks and its pallets of stones: ctx.farContainers. */
export function standing(ctx, material, { shapes = true, reaches = null } = {}) {
  const { THREE } = ctx, high = ctx.terrain.drawnAt, posts = [], containers = [];
  const parts = []; // { shape, colour, kind: of board-look.js, x, z, reach: how far it goes from there }
  const part = (shape, colour, [x, z, long, wide], kind = 0) => { if (shapes) parts.push({ shape, colour, kind, x, z, reach: long + wide + 3 }); };
  /** Nobody rides through what stands there. */
  const stop = (ring) => { if (!reaches) ctx.addCollider(ring, 'landmark'); };
  const solid = (x, z, long, wide, a) => { const c = Math.cos(a), s = Math.sin(a); stop(Float64Array.from([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, j]) => { const u = i * long / 2, v = j * wide / 2; return [x + u * c + v * s, z - u * s + v * c]; }))); };
  for (const block of [...EAST_BLOCKS, ...SOUTH_BLOCKS, ...WALLS, ...WORKS_THINGS, ...ROW_WALLS, ...GROUND_THINGS]) {
    const [x, z, long, wide, tall, turn, colour, lift] = block, foot = lift ?? -SUNK, top = (lift ?? 0) + tall, a = (turn * Math.PI) / 180, y = high(x, z) + LIFT;
    if (lift === undefined && long < THIN && wide < 1) posts.push({ x, z });
    else if (lift === undefined && tall > STEP) solid(x, z, long, wide, a);
    const boxed = (lift === undefined || lift === ON_TOP) && isContainer(long, wide, tall, colour), slim = (side) => (!boxed ? 0 : side * (side === Math.min(long, wide) ? INSIDE.side : INSIDE.end)), low = boxed ? INSIDE.top : 0;
    if (boxed) containers.push({ x, z, y: y + (lift ?? 0), rot: wide > long ? a : a + Math.PI / 2, wide: Math.min(long, wide), long: Math.max(long, wide), tall, colour }); // the model lies along z
    const box = () => new THREE.BoxGeometry(long - 2 * slim(long), top - foot - low, wide - 2 * slim(wide)).rotateY(a).translate(x, y + (foot + top - low) / 2, z);
    if (lift !== undefined || !isFence(long, wide, tall, colour)) { part(box, colour, block); continue; }
    const [thick, out] = CAP;
    part(() => { const boards = box(); boards.userData.upright = PLANK; return boards; }, colour, block, PAINTED);
    part(() => new THREE.BoxGeometry(...(long > wide ? [long, thick, wide + 2 * out] : [long + 2 * out, thick, wide])).rotateY(a).translate(x, y + top + thick / 2, z), colour, block, PAINTED);
  }
  for (const one of far('HEAPS')) {
    if (one[7] === undefined) stop(heapRing(one));
    if (shapes) for (const [shape, colour] of heap(THREE, one)) part(() => shape.translate(0, high(one[0], one[1]) + LIFT, 0), colour, one);
  }
  for (const one of far('SCRAP')) {
    stop(heapRing(one));
    if (shapes) for (const [shape, colour] of scrap(THREE, one)) part(() => shape.translate(0, high(one[0], one[1]) + LIFT, 0), colour, one);
  }
  for (const [x, z, long, wide, tall, turn] of far('TIMBER')) { // packs beside and on each other, planks along the longer side; behind their joints, and far away instead of them, one plain box
    const a = (turn * Math.PI) / 180, y = high(x, z) + LIFT, l = Math.max(long, wide), w = Math.min(long, wide), n = Math.max(1, Math.round(w / PACK[0])), levels = Math.max(1, Math.round(tall / PACK[1])), rot = long >= wide ? a + Math.PI / 2 : a;
    for (let i = 0; i < n; i++) for (let k = 0; k < levels; k++) {
      const v = ((i + 0.5) / n - 0.5) * w;
      containers.push({ kind: 'timber', x: x + v * Math.cos(rot), z: z - v * Math.sin(rot), y: y + (k * tall) / levels, rot, wide: w / n, long: l, tall: tall / levels, colour: WOOD });
    }
    solid(x, z, long, wide, a);
    part(() => new THREE.BoxGeometry(long - 0.2, tall + SUNK - 0.07, wide - 0.2).rotateY(a).translate(x, y + (tall - 0.07 - SUNK) / 2, z), WOOD, [x, z, long, wide]);
  }
  for (const [x, z, long, wide, tall, turn, colour] of far('STONES')) { // high ones are two pallets on each other; far away one plain box, as with planks
    const a = (turn * Math.PI) / 180, y = high(x, z) + LIFT, l = Math.max(long, wide), w = Math.min(long, wide), levels = Math.ceil(tall / 1.2);
    for (let k = 0; k < levels; k++) containers.push({ kind: 'stones', x, z, y: y + (k * tall) / levels, rot: long >= wide ? a + Math.PI / 2 : a, wide: w, long: l, tall: tall / levels, colour: new THREE.Color(colour).multiplyScalar(STONE_GREY) });
    solid(x, z, long, wide, a);
    part(() => new THREE.BoxGeometry(long * 0.86, tall + SUNK - 0.07, wide * 0.86).rotateY(a).translate(x, y + (tall - 0.07 - SUNK) / 2, z), colour, [x, z, long, wide]);
  }
  for (const [x, z, long, wide, tall, turn, colour] of far('TUNNELS')) { // an arch of film over a bed, which follows the slope
    const a = (turn * Math.PI) / 180, [y0, y1] = [-1, 1].map((k) => high(x + k * Math.cos(a) * long / 2, z - k * Math.sin(a) * long / 2) + COURT);
    part(() => new THREE.CylinderGeometry(1, 1, 1, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2) // its axis along x, its back up
      .scale(long, tall, wide / 2).rotateZ(Math.atan2(y1 - y0, long)).rotateY(a).translate(x, (y0 + y1) / 2, z), colour, [x, z, long, wide]);
    solid(x, z, long, wide, a);
  }
  for (const [x, z, long, wide, turn, colour] of far('TANKS')) { // on two saddles, with dished ends
    const a = (turn * Math.PI) / 180, r = wide / 2, y = high(x, z) + LIFT, half = long / 2, set = (g) => g.rotateY(a).translate(x, y, z);
    const side = [0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => [r * Math.sin((k * Math.PI) / 2), half - r * 0.45 * (1 - Math.cos((k * Math.PI) / 2))]), outline = [...side.map(([d, u]) => [d, -u]), ...side.reverse()].map(([d, u]) => new THREE.Vector2(d, u));
    part(() => set(new THREE.LatheGeometry(outline, 24).rotateZ(-Math.PI / 2).translate(0, SADDLE + r, 0)), colour, [x, z, long, wide]);
    for (const u of [-0.3, 0.3]) part(() => set(new THREE.BoxGeometry(0.25, SADDLE + r * 0.4 + SUNK, wide * 0.75).translate(u * long, (SADDLE + r * 0.4 - SUNK) / 2, 0)), STEEL, [x, z, long, wide]);
    solid(x, z, long, wide, a);
  }
  if (!reaches) ctx.farContainers = containers;
  const things = PLAY.map(([sort, x, z, rot, luck, paint]) => ({ sort, x, z, y: high(x, z) + COURT, rot, luck, paint }));
  if (!reaches) ctx.posts?.push({ kind: 'post', items: posts, parts: postBars }, { kind: 'play', items: things, parts: playBars });
  if (!shapes) return null;
  const close = ({ x, z, reach }) => !reaches || reaches(x - reach, z - reach, x + reach, z + reach), made = [];
  parts.forEach((p, n) => { if (close(p)) made[n] = [p.shape(), p.colour]; }); // with gaps: the grain of a board goes by its number
  const toys = things.filter(({ x, z, sort }) => close({ x, z, reach: 2 * SORTS[sort].body + 5 }));
  if (reaches && !toys.length && !made.length) return null;
  const pieces = [grain(THREE, model(THREE, made.filter(Boolean)), made, (_, n) => parts[n].kind), ...toys.map((t) => build(THREE, t.sort, t.paint, t.luck).rotateY(t.rot).translate(t.x, t.y, t.z))];
  const mesh = meshOf(THREE, THINGS, mergeGeometries(pieces), material);
  letGo(...pieces);
  return mesh;
}

const RIM = [-6592, -5152, 6368, 6752]; // m, x0, z0, x1, z1: there the ground ends (outskirts.bin), and with it all paving
/** What lies of a triangle or a larger piece, its corners [x, z], within the rim: its corners. */
function withinRim(piece) {
  if (!piece.some(([x, z]) => x < RIM[0] || z < RIM[1] || x > RIM[2] || z > RIM[3])) return piece;
  for (let k = 0; k < 4 && piece.length; k++) {
    const axis = k % 2, rim = RIM[k], beyond = (p) => (k < 2 ? p[axis] < rim : p[axis] > rim);
    piece = piece.flatMap((p, i) => {
      const q = piece[(i + 1) % piece.length], kept = beyond(p) ? [] : [p];
      if (beyond(p) !== beyond(q)) {
        const at = (rim - p[axis]) / (q[axis] - p[axis]), cross = p.map((v, j) => v + (q[j] - v) * at);
        cross[axis] = rim;
        kept.push(cross);
      }
      return kept;
    });
  }
  return piece;
}

/**
 * The triangles of these rings, cut off at the rim of the map, those with a side longer than SIDE halved until none is left: the numbers of their corners, added to `index`. Both neighbours of a side halve it at the
 * same point, and they share their corners: add(x, z) makes one and returns its number.
 */
export function cutInto(index, rings, add) {
  const known = new Map(); // the numbers by x, and in there by z: a text of both as the key took five times as long
  const number = (x, z) => {
    let line = known.get(x);
    if (!line) known.set(x, line = new Map());
    let i = line.get(z);
    if (i === undefined) line.set(z, i = add(x, z));
    return i;
  };
  const one = (ax, az, bx, bz, cx, cz) => { // triangle, or its halves
    const ab = Math.hypot(ax - bx, az - bz), bc = Math.hypot(bx - cx, bz - cz), ca = Math.hypot(cx - ax, cz - az), most = Math.max(ab, bc, ca);
    if (most <= SIDE) {
      const within = Math.min(ax, bx, cx) >= RIM[0] && Math.min(az, bz, cz) >= RIM[1] && Math.max(ax, bx, cx) <= RIM[2] && Math.max(az, bz, cz) <= RIM[3];
      if (within) index.push(number(ax, az), number(bx, bz), number(cx, cz)); // nearly all of them: no lists for these
      else {
        const left = withinRim([[ax, az], [bx, bz], [cx, cz]]).map(([x, z]) => number(x, z));
        for (let i = 2; i < left.length; i++) index.push(left[0], left[i - 1], left[i]);
      }
    } else if (ab === most) halve(ax, az, bx, bz, cx, cz);
    else if (bc === most) halve(bx, bz, cx, cz, ax, az);
    else halve(cx, cz, ax, az, bx, bz);
  };
  /** Cuts it from the middle of the side a-b to c. */
  const halve = (ax, az, bx, bz, cx, cz) => { const mx = (ax + bx) / 2, mz = (az + bz) / 2; one(mx, mz, bx, bz, cx, cz); one(ax, az, mx, mz, cx, cz); };
  const p = triangulateRings(rings, 0);
  for (let i = p.length - 9; i >= 0; i -= 9) one(p[i], p[i + 2], p[i + 3], p[i + 5], p[i + 6], p[i + 8]); // from the last to the first: the order of the corners stays as it was
}
