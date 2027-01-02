// What lies beyond the edge of the map: real hills, woods, lakes, streets and houses, for as far as the haze lets one see.
// The city is cut out along a straight line; this ring (pipeline/build_outskirts.py) is mostly seen from some way off, so a
// house is a box with a roof and windows drawn by its shader, a tree is a trunk and a crown, and streets are plain ribbons
// (the smallest only pixels in a map of the ground, but for those close to the edge and among the houses of LIVED). Between real houses one rides on them: there they lie low, and the residential ones have kerbs. Hedges are kept as streets are.
// The trees up to BY_MAP, in GARDENS and near real houses are only listed here: trees.js plants them with its own models. All others
// get those too as soon as the player comes near: trees/out-there.js.
// It arrives behind the loading screen. Everything is cut into cells, and far ones draw fewer trees.
import { inAny, inE6, inside, inReal, inRealStreets, REAL } from '../core/beyond-edge.js';
import { FROM_EDGE, LEFT, MIDDLE, RIGHT, unpainted } from '../core/far-streets.js';
import { dense, landBeyond, mappedLines, shown } from '../core/land-beyond.js';
import { foldApron, landAround, ringTriangles, surfaceHeight } from '../core/edge-seam.js';
import { Cutter } from '../core/low-water.js';
import { onGrid } from '../core/height-field.js';
import { lowWater } from '../core/low-water.js';
import { distSqToSegment, flatToXZArray, ringBounds, ringTester, rng } from '../core/geo.js';
import { Grid, Table } from '../core/spatial.js';
import { onCardOnly } from '../core/let-go.js';
import { lightClass } from '../core/light-rows.js';
import { roadWidth } from '../core/road-width.js';
import { ROAD_Y } from './roads.js';
import { carParks } from '../traffic/car-park-ground.js';
import { pavedGardens } from '../yards/paving.js';
import { outerClear } from '../yards/outer-clear.js';
import { surveyedGround } from '../yards/surveyed-edges.js';
import { bareRock, beyondUniforms, groundNoise, INDUSTRIAL_ALPHA } from './terrain.js';
import { atFront } from '../yards/gnistang-fronts.js';
import { isClear, isTreeless } from '../yards/outskirts-clear.js';
import { HEATHS } from '../yards/park-ground.js';
import { FAR_HEDGES } from '../yards/far-hedges.js';
import { far } from '../yards/far.js';
import { area, farCemeteries } from '../yards/far-cemeteries.js';
import { farParks, waterGeometry } from '../yards/far-parks.js';
import { LEAF } from './trees/close-up.js';
import { hazy } from './trees/above.js';
import { plantOnApproach } from './trees/out-there.js';
import { GARDEN, forgetSingles, gapsBetween, plantSingles, singleTrees } from './trees/singles.js'; // the trees outside woods, where they really stand

const HEATH = '#5d5c45';               // heather and dry grass, as terrain.js mixes them
const CELL = 600;                      // m, what is hidden or shown as a whole
const STINT = 8;                       // ms of work at a time
const CITY = 2600;                     // m beyond the map up to which a house may already stand in buildings.json, or in far-houses.json (eastern-estates.js)
const GONE = [[-1388.5, -2540, 3], [4059, -1739, 6], [4020, -1238, 6], [3884, -848, 26], [3789, -494, 6], [3868, -487, 6], [4513, -1781, 6], [4516, -1767, 6], [4515, -1696, 6], [4345, -453, 6],
  [-4017.6, 3668.9, 4], [-4028.9, 3728.4, 4], [-4199, 4913, 4], [-4128.5, 4961.5, 4], [-4685.5, 3693.5, 4], // Grimmered
  [-1706, -2731, 6], // Slätta Damm, north
  [4535, -677, 6], [4308, -627, 6], [4309, -613, 6], [4306, -887, 6], [4339, -1132, 6], [4594, -1311, 6], [4552, -1255, 6], [4184, -1368, 6], [4126, -1283, 4], [4120.5, -1238, 4], [4484.5, -925, 4], [4874, -960, 12], [4945, -1502, 30], [4683, -987, 6], [4930, -1533, 6], [4769, -765, 4],
  [5090, -1743, 4], [4860, -1519, 4], [4949, -1373, 4], [5351, -876, 4], [5538, -1454, 4], [5066, -543, 6], [3774, -2270, 4],
  [4653, -1304.5, 3], [4906.5, -1694.5, 3], [4955, -1357, 3], [4520, -2548.5, 3], [4507, -2547.5, 3], [4588, -2555, 3], [4921.5, -846, 3], [5077, -771.5, 3], [4534, -2743, 3], [4528.5, -3015, 3], [4964.5, -2813, 3], [4962, -2772, 3], [4989, -2735.5, 3], // grass, a wood, a fenced terrace, a pitch on the photo of 2025
  [1241, -2665, 6], [1252, -2658, 6], [1362, -2659, 6], [-406, -2594, 6], [1056, -2562, 6], [1497, -2553, 6], [1489, -2540, 6], [1015, -2550, 6], [1103, -2555, 6],
  [-1040, -2605, 3], [-1041, -2583, 3], [-1044, -2621, 3], [-4009, 3088, 5], [-4062, 3126, 4], [-1823, 4268, 4], [-1822, 4272, 4], [-1634, 4312, 4], [-2076, 4370, 5], [-2516, 4144, 4], [3990, 3139, 9],
  [3554, 4294.5, 3], [3554.7, 4320.4, 3], [3556, 4274, 3], [3555, 4285.5, 3], [3561.5, 4381.5, 3], [3628.5, 4408.5, 3], [3699, 4286, 4], [3660.5, 4284, 3], [3548.5, 4254, 3], [3553.5, 4302.5, 3], [3748, 4739.5, 3], // see docs/reference/lackareback.md
  [4070.5, -4807, 6], [4261.5, -4984.5, 6], [3806.5, -4250, 4], [4249.5, -4439, 4], [3807.5, -3349.5, 4], [4195, -3455.5, 6], [4132.5, -2658.5, 4], [4499.5, -2566, 4], [3834.5, -1967.5, 4],
  [4083, -2456.5, 6], [4128, -2492, 6], [4136, -2483, 6], [4050, -2487, 6], [3838, -2481, 6], [3885, -2496, 6], [4137, -3101, 6], [3960, -2888, 6], [4091.5, -2530, 5], [4079, -3048, 5], [4004.5, -2679.5, 4], // see docs/reference/kviberg.md
  [2987, 4175, 8], [2644, 4192, 8], [3137, 4378, 8], [2585, 4381, 8], [3000, 4396, 8], [3053, 4401, 8], [2981, 4523, 12], [2997.5, 4520.5, 5], [2902, 4257, 4], [-4052, 3668, 4], [936, 4200, 5], [1074, 4172.5, 3], [1111, 4192, 3], [1238.5, 4227.5, 3], [1249, 4267.5, 3],
  [5212.5, 4589, 4], // see docs/reference/radasjon.md
  [5493.5, 4404.5, 4], [5561.5, 4336.5, 4], // see docs/reference/radasjon-north.md
  [-5481.5, -66, 5], [-5436.5, -50.5, 4], [-5424.5, -41.5, 4], [-5501, -36, 4], // heaps of gravel and stone, see docs/reference/biskopsgarden.md
  [1574, 4981.5, 5], [1621, 4942, 5], [1651.5, 4979.5, 5], [1701, 5039.5, 5], [1731.5, 5076.5, 5], [1684.5, 5116, 5], // the yards of Bifrost, see docs/reference/bifrost.md
  [-1346, 4848, 5], [-1373, 4852, 5], [-1301, 4812, 5], [-1327, 4847, 5], [-1470.5, 5139, 5]]; // containers, a house that is not there and a hall pulled down since, on Gruvgatan, see docs/reference/gruvgatan.md
  // x, z, m around: no house there any more, or a second box for one; see pipeline/beyond_edge.py, skar-late.js and docs/reference/south-edge.md
const BUILT = [
  [-4560, 3880, -4340, 4210], [-4480, 4240, -4330, 4640], [-4500, 4640, -4330, 4850], [-4335, 5030, -4000, 5490], [-4490, 5300, -4155, 5740], [-4310, 5690, -3990, 5990], [-4170, 5480, -4005, 5660], [-4500, 5737, -4300, 6000], [-4450, 6000, -4280, 6112], [-4480, 2850, -4176, 3130], [-4540, 3080, -4480, 3125], // west of Grimmered
  [-4766, 3130, -4500, 3683], [-4990, 3560, -4640, 3930], [-4640, 3683, -4500, 3830], [-4830, 3830, -4540, 4130], // pipeline/grimmered-villas.json and hagen-west.json
  [-4960, 2930, -4766, 3560], [-5000, 3400, -4960, 3560], [-5005, 3178, -4960, 3214], // hagen-church.json
  [-4500, 6112, -4000, 6752], [-4280, 5995, -4000, 6112], // Tynnered, the areas frolunda and frolunda-north of far_houses.py
  [-4322, 1175, -3970, 1720], [-4250, 1060, -3970, 1175], // Rya, pipeline/rya.json and rya-harbour.js
  [-4745, 985, -4322, 1270], [-4322, 985, -4225, 1175], // its sewage works and the workshops beside them, rya-sewage.json and .js
  [-4800, 1270, -4322, 1860], // its power station, rya-works.json and .js
  [-5398, 442, -5085, 600], [-5394, 600, -4910, 845], // its refinery, rya-refinery.json and .js
  [-4910, 465, -4500, 870], // its tank farm, rya-tanks.json and .js
  [-5005, 2500, -4500, 2950], [-4766, 2930, -4500, 3130], [-4500, 2510, -4340, 2600], // nya-varvet.json, nya-varvet-east.json
  [-5020, 2330, -4500, 2500], [-4530, 2270, -4170, 2510], // nya-varvet-quays.json
  [-4225, 700, -3973, 1060], // bracke-villas.json
  [-5001, 4180, -4500, 5160], // pavelund.json
  [-4990, 2950, -4955, 2970], [-4985, 3040, -4960, 3060], [-4995, 3945, -4950, 4055], [-4866, 3928, -4860, 3934], // hagen-edge.json, and a garage of hagen-west.json
  [-5005, -1000, -4500, 300], // biskopsgarden-west.json
  [-4500, -3200, -2600, 700], [-4000, 4480, -1480, 4860],
  [-1920, -2999, -1335, -2712], [-1335, -3004, -1002, -2642], [-2000, -3450, -1002, -2999], [-3250, -3565, -2000, -3200], // north of Gulmårevägen, the works by Tuvevägen, both sides of that road north of them, and the villas in Tuve
  [3700, 200, 4760, 2500]]; // x0, z0, x1, z1, m: here every house is in buildings.json, see STRIPS in pipeline/beyond_edge.py ...
const ACROSS = [[-1984.5, 4850.5, 2], [-4489, 6280, 2]]; // ... but those that stand across an edge: x, z, m around, of the boxes of theirs in there
BUILT.push([0, -3130, 1000, -2712], [0, -3450, 1003, -3130]); // brunnsbohills and brunnsbonorth, in its STRIPS too
const TOUCH = [-0.3, 0, 0.3].flatMap((along) => [0, -0.3, 0.3].map((across) => [along, across])); // where such a house may meet a box, in parts of its length and depth
const SOLID = 1000;                    // m beyond the map up to which the bike bumps into houses
const BY_MAP = 200;                    // m beyond the map and its strips: up to there, and near real houses farther out, trees.js plants what is sown here, for one rides among them
const TREES = {                        // spacing of trees in the woods, m, up to so far beyond the map (then the last); beyond `simple` m
                                       // a simpler model; `all` of them up to so far, then fewer and fewer, `least` the smallest share: of the pictures only to an eye near the ground
  standard: { spacing: [[200, 9], [700, 11], [Infinity, 14]], simple: 300, all: 700, least: 0.3, end: 3000 },
  cinematic: { spacing: [[300, 8], [900, 10], [Infinity, 13]], simple: 900, all: 1300, least: 0.5, end: 4500 },
};
const HOUSES_END = 4500;               // m
const TANK = 3;                         // the kind of a storage tank
const LOW_EYE = 45;                      // m above the ground: from there most trees hide behind others
const WOOD = 1, MEADOW = 2, YARD = 3, WATER = 4;  // as in KINDS of the pipeline
const FULL = 1.3; // the crowns of a wood reach into each other: seen from above, 83 to 92 % of it is crown, half of it 13 m high or more (heights from space, as in pipeline/outer_woods.py)
const EVERGREENS = [null, 0.1, 0.35, 0.75]; // share of them in a wood, by bits 6-7 of the ground: see MIX in pipeline/outer_woods.py. The first: not known
// Colour of the ground, and how much of the terrain's own grass it hides
const GROUND = [['#6a7744', 0], ['#434a2b', 0.95], ['#868350', 0.75], ['#7f7c74', INDUSTRIAL_ALPHA / 255], ['#424a30', 1], ['#7b766e', 0.8], ['#5f5d59', 0.95], ['#6a7744', 0.9]], ROAD = '#55534f';
const STREET = '#6b6864', PAINTED = 5;   // of the kinds of streets, how many have lines painted on them
const PATH = 10, HEDGE = 11, BED = 12, ASPHALT_PATH = 13, DRIVE = 9;  // places in STREETS of the pipeline: gravel paths, hedges, beds of vegetables; 13 is a path of asphalt, drawn as a street without lines; from DRIVE on, no street breaks the lines of another
const SURVEYED = ['Grimmered', 'West of Grimmered', 'Nya Varvet, western Hagen and Påvelund', 'Toltorp west', 'Toltorp under the rock', 'Toltorp far villas', 'Kyrkbyn', 'Bräcke, west of the outlines', 'North of Gulmårevägen', 'Biskopsgården and Tuve, beyond the outlines']; // districts of plot-edges.json with the real hedges: here none are made up
const HIGHWAYS = 2, RAMP = 5, WEST = -3900; // ... but for the first two places in STREETS and their ramps, which are all west of this x
const KERBED = new Set([6, 7, 8]);      // unclassified and residential streets, living streets: between real houses they get kerbs
const KERB = { wide: 0.15, high: 0.07, down: 0.35, step: 1 }; // m: its top, how far that is above the street, its outer side down into the lawn, and how closely it is asked whether a drive or street comes in
// Across a kerb: m from the edge of the street and above it, then its normal, away from the street and up
const KERB_SHAPE = [[0, 0, -1, 0], [0, KERB.high, -1, 0], [0, KERB.high, 0, 1], [KERB.wide, KERB.high, 0, 1], [KERB.wide, KERB.high, 1, 0], [KERB.wide, -KERB.down, 1, 0]];
const LOW = { ground: 0.17, over: 0.42, kind: 0.006, bike: 0.06, top: 0.02 }; // m above the ground as it is drawn: streets near real houses, where one sees them from close by; and those across the yards of far-yards.js and the tracks of beyond-rails.js, which lie up to 0.26 m high; so much less for each kind; the bike stands so much below the first two, 2 cm in a residential street and 2 cm above a paved path
const KERBS_END = 500;                 // m, from there on no kerbs are drawn
const WALK = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track', 'cycleway']); // no street goes on from these
const CLEAR = 1.2;                     // m between a trunk and a house
const ROUND = [[0, 0], ...Array.from({ length: 8 }, (_, i) => [CLEAR * Math.cos(i * Math.PI / 4), CLEAR * Math.sin(i * Math.PI / 4)])]; // a trunk and round it
const STREET_STEP = 12;                // m between two points of a street, so that it follows the ground
const OVER_TRACK = { room: 4.5, from: 1.5, steep: 0.05 }; // m from the ground up to a bridge above a track with its deck, and below that it is no bridge; the steepest it gets for that
const HEDGES_NEAR = 150;                // m beyond the map, and all of REAL_STREETS, GARDENS and where the real hedges are known: here a rider comes close, so yards.js plants the hedges
const HEDGE_PIECE = 3, STUB = 3;       // m: a hedge of yards.js, and what is too short to be left of one at a street or a house
const AHEAD = 100;                     // m before a kerb or hedge is to be seen: perf.js unfolds its numbers
const HEDGES_LOW = 70;                 // m above the ground, MAX_ABOVE of yards.js
const HEDGE_FADE = { standard: [112, 128], cinematic: [241, 276] }; // m from the eye: there the strips take over from the hedges of yards.js, which sink away over the last 14% of their reach
const BY_HEDGE = 0.4;                  // m between a trunk and the side of a hedge
const WALLS = [
  ['#e6e0d2', '#ddd0a8', '#8a3a2c', '#d8d4cb', '#a9aeac', '#7b3327', '#cbb98a', '#efece4', '#6f7c83'],  // villas
  ['#c9b48a', '#a5694c', '#d5c7a5', '#b8a68a', '#8f5340', '#cfcac0', '#bfae98'],                         // flats
  ['#a9aaa8', '#8c9092', '#c4c1ba', '#6f7678', '#9d6a55', '#b5b0a4'],                                    // halls
  ['#c6c6bf', '#cfccc2', '#a9adab', '#b9bcb6', '#c9c4b2', '#8f9695', '#a3ab9c'],                                    // storage tanks
];

export default {
  name: 'outskirts',
  order: 6,
  init(ctx) {
    ctx.outskirtsComing = true; // until its houses are walls, or it is certain that they won't be: trees.js and shops.js keep clear of them
    ctx.outskirtsBuilding = true; // until all of it stands, or it is certain that it won't: eastern-estates.js stands on this ground
    ctx.later('outskirts', (tools) => build(ctx, tools).finally(() => { ctx.outskirtsComing = ctx.outskirtsBuilding = false; }), { standard: true, first: true });
  },
};

async function build(ctx, { add, pause: rest }) {
  // Steps are small; only rest once a few of them have taken as long as a frame may lose.
  let since = performance.now();
  const pause = async () => { if (performance.now() - since > STINT) { await rest(); since = performance.now(); } };
  const surveyedHedges = ctx.load('far-hedges').then(linesOf, (err) => { console.warn('[outskirts] no real hedges:', err.message); return []; }); // pipeline/far_hedges.py
  const raw = await landBeyond();
  const cemeteries = farCemeteries(ctx), parkland = farParks(ctx), data = withHedges(raw, [...FAR_HEDGES, ...PLACED_HEDGES, ...await surveyedHedges]);
  const { extent_m: [west, south, east, north] } = await ctx.load('meta');
  await ctx.farPaving; // far-paving.js: no trees there
  await pause();
  const { THREE, scene } = ctx, inner = ctx.terrain, river = waterBeyond(inner), ring = landAround(data, inner, river);
  /** How far beyond the play area, m. */
  const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));
  const { inGrid, drawnAt } = groundDrawn(inner, ring), surfaceAt = (x, z) => (inGrid(x, z) ? inner.heightAt(x, z) : surfaceHeight(ring, x, z)), heightAt = (x, z) => (inGrid(x, z) ? inner : ring).heightAt(x, z);

  const cells = new Map(); // key -> { x, z, broad: [], spruce: [], pitched: [], flat: [], tanks: [] }
  const cellAt = (x, z) => {
    const c = Math.floor(x / CELL), r = Math.floor(z / CELL), key = c * 1000 + r;
    let cell = cells.get(key);
    if (!cell) cells.set(key, cell = { x: (c + 0.5) * CELL, z: (r + 0.5) * CELL, broad: [], spruce: [], pitched: [], flat: [], tanks: [] });
    return cell;
  };

  const park = await parkland, ponds = park.waters.map(({ rings }) => rings), map = await groundMap(ctx, data, new Cutter([...river, ...ponds]), pause);
  const far = await ctx.farHouses?.catch(() => null) ?? []; // no tree in them; without them their boxes stay
  ctx.edgeHouses = far;
  const byHomes = await nearHomes([...far, ...(await ctx.load('buildings')).buildings], out, pause);
  const onTrack = await ctx.farTracks?.catch(() => null); // beyond-rails.js; without its lines there are no tracks to keep clear
  // Not on a car park or school yard: of 27 trees sown there, next to the photo of 2025, hardly one stood where a real one does.
  const parks = await ctx.load('landuse').then(({ landuse }) => carParks(landuse)).catch((e) => { console.warn('car-parks.json, for the trees outside the city:', e.message); return null; });
  const gardens = await ctx.load('garden-paving').then(pavedGardens, () => null); // lanes, drives and car parks beside houses
  await ctx.pitchesKnown; // pitches.js
  const places = [...await cemeteries, park], tended = [...places.flatMap(({ land }) => land), ...ponds.map(area)];
  const kept = (x, z) => atFront(x, z) || onTrack?.(x, z) || gardens?.on(x, z) || parks?.on(x, z) || ctx.pitchAt?.(x, z) || tended.some(({ has }) => has(x, z));
  const beside = (x, z) => byHomes(x, z) || inGrid(x, z) && (out(x, z) < BY_MAP || byGardens(x, z) || REAL.some(([x0, z0, x1, z1]) => Math.hypot(Math.max(x0 - x, x - x1, 0), Math.max(z0 - z, z - z1, 0)) < BY_MAP));
  const groundAt = (x, z) => (inGrid(x, z) ? undefined : drawnAt(x, z)); // where the city's terrain does not reach
  ctx.edgeTrees = [];
  ctx.whenBuilt(() => { ctx.edgeTrees = ctx.besideHedges = null; cells.clear(); forgetSingles(); }); // the lists for trees.js, and those of what is drawn here
  const singles = await singleTrees();
  await plantSingles(ctx, singles.filter((t) => (t.surveyed && t.high) || !ctx.onFarPaving?.(t.x, t.z)), { cellAt, beside, groundAt, pause, chance: rng(1987), shut: (x, z) => FELLED.has(`${x},${z}`) || atFront(x, z) || onTrack?.(x, z) || ctx.farPlayAt?.(x, z) || ROUND.some(([i, j]) => ctx.blockedAt(x + i, z + j)?.kind === 'building') });
  const roofed = new Grid(20); // open roofs on pillars: ctx.blockedAt() no longer knows them once one can play
  for (const { r: [ring] } of far.filter((b) => b.open)) {
    const p = flatToXZArray(ring), { minx, minz, maxx, maxz } = ringBounds(p);
    roofed.insert(ringTester(p), minx - CLEAR, minz - CLEAR, maxx + CLEAR, maxz + CLEAR);
  }
  const underRoof = (x, z) => roofed.at(x, z).some((inside) => ROUND.some(([i, j]) => inside(x + i, z + j)));
  await sowTrees(ctx, data, cellAt, out, beside, groundAt, (x, z) => kept(x, z) || underRoof(x, z), gapsBetween(singles), pause);
  const lot = rng(1864);
  for (const [x, z, tall, evergreen] of places.flatMap(({ trees }) => trees)) ctx.edgeTrees.push([x, z, tall * 0.7, tall, evergreen, lot(), lot() * 6.28, groundAt(x, z)]);
  for (const { broad, spruce } of cells.values()) for (const list of [broad, spruce]) list.sort((a, b) => a[5] - b[5]);
  for (const r of await placeHouses(ctx, data, cellAt, out, pause)) ctx.addCollider(r, 'outskirts');
  if (ctx.water) for (const rings of ponds) ctx.addCollider(rings[0], 'water', area(rings)); // before the trees, which look where water is
  const edges = await ctx.load('plot-edges').catch(() => ({})); // without it the hedges stay as they are made up
  const surveyed = surveyedGround(SURVEYED.map((name) => edges[name] ?? {})), unhedged = (x, z) => surveyed(x, z) || isClear(x, z);
  const nearby = (x, z) => inRealStreets(x, z) || out(x, z) < HEDGES_NEAR || byGardens(x, z);
  const planted = (x, z) => nearby(x, z) || hedgeTile(x, z) > 0;
  const hedges = await plantHedges(ctx, data, planted, unhedged, await outerClear(ctx, { ways: drawnWays(ctx, data), near: planted, edges, gardens, parks }, pause), pause);
  ctx.besideHedges = besideHedges(hedgeRows(ctx.gardenHedges ?? []));
  const { lineAt, laneAt, onLane } = await farLines(data, out, byHomes, pause, surveyed);
  Object.assign(ctx, { farLineAt: lineAt, farLane: laneAt });
  ctx.farStreetAt = (x, z) => (byHomes(x, z) && onLane(x, z) && laneAt(x, z) ? LOW.top : 0); // for the wheels, bike/ground.js: ctx.heightAt is there the height of rideOnLanes, not of the lawn
  const crosses = (x, z) => !!(ctx.farPaved?.(x, z) || onTrack?.(x, z)); // a yard, court or track, over which the streets go
  await rideOnLanes(ctx, data, byHomes, { onLane, laneAt }, crosses, drawnAt, pause);
  ctx.outskirtsComing = false; // already here: trees and shops need not wait for the drawing
  const { segments } = await ctx.load('roads');
  const arched = [], ribbons = new Table(16, 9, Float32Array), streets = await streetGeometries(ctx, data, cityEnds(segments, out), drawnAt, (x, z, up) => (inGrid(x, z) ? inner : ring).normalAt(x, z, up), out, pause, surveyed, hedges, surfaceAt, ribbons,
    { byHomes, crosses, onTrack: onTrack ?? undefined, arched, kerbAt: (x, z, s) => byHomes(x, z) && !onLane(x, z, s) && !byRoad(ctx, x, z) && !kept(x, z) && !ctx.farPaved?.(x, z) });
  ctx.whenBuilt(() => ribbons.trim()); // not before: addStreet() below adds more

  const group = new THREE.Group();
  group.name = 'outskirts';
  const terrain = await terrainReady(ctx);
  const ground = new THREE.Mesh(await ringGeometry(THREE, ring, inner, river, pause), terrain.children[0].material);
  ground.userData.noTile = ground.userData.onCard = true;
  ground.receiveShadow = true;
  ground.renderOrder = terrain.renderOrder;
  group.add(ground);
  if (ctx.water) {
    const mesh = new THREE.Mesh(await waterGeometry(THREE, park.waters, ring, inner, surfaceAt, pause), ctx.water.material);
    mesh.name = 'outskirts-water';
    ctx.water.far = [mesh.geometry]; // for water-mirror.js
    mesh.matrixAutoUpdate = false;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  const stripsFrom = { value: new THREE.Vector2() }, looks = { streets: streetMaterial(THREE), hedges: hedgeMaterial(THREE), 'near-hedges': hedgeMaterial(THREE, stripsFrom), kerbs: new THREE.MeshLambertMaterial({ color: '#9b9790', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }) };
  const nearOnly = [];
  for (const geometry of streets) {
    const mesh = new THREE.Mesh(geometry, looks[geometry.name]);
    mesh.name = `outskirts-${geometry.name}`;
    mesh.matrixAutoUpdate = false;
    mesh.userData.noTile = mesh.userData.onCard = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    if (geometry.userData.seen < Infinity) { nearOnly.push(mesh); mesh.userData.maxDist = geometry.userData.seen + AHEAD; }
  }
  ctx.onUpdate(() => { for (const m of nearOnly) m.visible = m.geometry.boundingSphere.distanceToPoint(ctx.camera.position) < m.geometry.userData.seen; }, 'outskirts-near');
  const materials = { trees: treeMaterial(ctx), houses: houseMaterial(ctx), tanks: tankMaterial(ctx) };
  const shapes = { broad: tree(THREE, false), spruce: tree(THREE, true), pitched: house(THREE, true), flat: house(THREE, false), tanks: tank(THREE) };
  const simple = { broad: tree(THREE, false, true), spruce: tree(THREE, true, true) }, drawn = [];
  let n = 0;
  for (const cell of cells.values()) {
    for (const kind of ['broad', 'spruce', 'pitched', 'flat', 'tanks']) {
      const items = cell[kind], leafy = kind === 'broad' || kind === 'spruce';
      if (!items.length) continue;
      const mesh = new THREE.InstancedMesh(shapes[kind], leafy ? materials.trees : materials[kind] ?? materials.houses, items.length);
      items.forEach((it, i) => place(mesh, i, it, heightAt));
      mesh.computeBoundingSphere();
      mesh.matrixAutoUpdate = false;
      mesh.userData.noTile = true; // it is a tile already
      mesh.name = `outskirts-${kind}`;
      group.add(mesh);
      drawn.push({ mesh, leafy, items: leafy ? items : null, spruce: kind === 'spruce', all: items.length, near: shapes[kind], far: simple[kind] });
    }
    if (!(++n % 6)) await pause();
  }
  const limits = TREES[ctx.quality], last = new THREE.Vector3(Infinity, 0, 0);
  let lastFog = 0;
  const choose = () => {
    const eye = ctx.camera.position, fog = scene.fog?.far ?? Infinity;
    if (eye.distanceToSquared(last) < 400 && Math.abs(fog - lastFog) < 50) return;
    last.copy(eye); lastFog = fog;
    const low = eye.y - ctx.heightAt(eye.x, eye.z) < LOW_EYE, full = limits.all * (low ? 0.5 : 1);
    for (const { mesh, all, near, far, pictures } of drawn) {
      const sphere = mesh.boundingSphere, d = Math.max(0, eye.distanceTo(sphere.center) - sphere.radius - 20);
      const woods = pictures && !low; // from high up one sees all of them, as in the city
      mesh.visible = woods || d < (far ? Math.min(fog, limits.end) : ctx.sky?.rain ? Math.min(fog, HOUSES_END) : HOUSES_END); // the haze lets houses through (sky-far-city.js), the rain does not
      if (!far) continue;
      mesh.count = woods ? Math.ceil(all * hazy(d)) : Math.ceil(all * Math.max(limits.least * (low ? 0.6 : 1), Math.min(1, full / Math.max(d, 1))) * (low ? 1 - THREE.MathUtils.smoothstep(d, 0.75 * fog, fog) : 1));
      if (pictures) continue;
      mesh.geometry = d > limits.simple ? far : near;
    }
  };
  choose();
  await add(group);
  // Near the player the trees of the city take their place.
  const rock = await bareRock();
  const taken = await takenAt(data, cells, out, pause), { x0, z0, pixel, width, height } = data, kindAt = (x, z) => { const c = Math.floor((x - x0) / pixel), r = Math.floor((z - z0) / pixel); return c < 0 || r < 0 || c >= width || r >= height ? 0 : data.ground[r * width + c]; };
  ctx.onUpdate(plantOnApproach(ctx, drawn.filter((d) => d.leafy), {
    step: (x, z) => ((kindAt(x, z) & 7) === WOOD ? limits.spacing.find(([m]) => out(x, z) < m)[1] : 0), close: limits.spacing[0][1], groundAt,
    free: (x, z) => out(x, z) > 0 && !inReal(x, z) && !taken(x, z) && rock.at(x, z) < 0.45
      && ((kindAt(x, z) & 7) !== WOOD || !byRoad(ctx, x, z) && !(kindAt(x, z) & 24) && !ctx.farPaved?.(x, z) && !kept(x, z) && !isTreeless(x, z)), // outside the woods they stand where they really do
  }), 'outskirts');
  // From here on the ring is there: the ground beyond the height grid makes way, and the map colours what is left of it.
  for (const { geometry } of terrain.children) if (foldApron(geometry.attributes.position.array, inner)) { geometry.attributes.position.needsUpdate = true; geometry.computeBoundingSphere(); }
  // On a street one rides on the street: it lies up to 0.8 m above the ground, or it would flicker from the air.
  inner.outside = [west, -north, east, -south];
  inner.beyond = (x, z, y) => Math.max(heightAt(x, z), ribbonHeight(ribbons, x, z, y));
  inner.streetAt = (x, z, y) => ribbonHeight(ribbons, x, z, y); // the street alone, -Infinity beside it
  inner.addStreet = ([ax, ay, az], [bx, by, bz], half) => ribbons.add((ax + bx) / 2, (az + bz) / 2, ax, az, bx, bz, ay, by, half); // something else to ride on, no longer than a piece of street (STREET_STEP)
  inner.drawnAt = drawnAt;
  inner.arched = arched;
  inner.surfaceAt = surfaceAt;
  const { beyondMap, beyondArea } = beyondUniforms(THREE);
  beyondMap.value = map;
  beyondArea.value.set(data.x0, data.z0, 1 / (data.width * data.pixel), 1 / (data.height * data.pixel));
  ctx.onUpdate(() => {
    choose();
    // The plants of yards.js are drawn once they are planted, and to an eye near the ground.
    const { x, y, z } = ctx.camera.position;
    if (ctx.stats.yards && y - ctx.heightAt(x, z) < HEDGES_LOW) stripsFrom.value.set(...HEDGE_FADE[ctx.quality]); else stripsFrom.value.set(0, 0);
  }, 'outskirts');
  ctx.stats.outskirts = { houses: data.houses, trees: drawn.reduce((n, d) => n + (d.far ? d.all : 0), 0), cells: cells.size };
}

/** The hedges of far-hedges.json as lines of [x, z], m. */
export const linesOf = ({ unit, hedges }) => hedges.map((p) => {
  const line = [];
  for (let i = 0, x = 0, z = 0; i < p.length; i += 2) line.push([(x += p[i]) * unit, (z += p[i + 1]) * unit]);
  return line;
});

/** The same with more hedges, `lines` of [x, z], and without those that are made up where HEDGED says that the real ones are known. */
export function withHedges({ way, ...data }, lines, real = HEDGED) {
  const { x0, z0, unit } = data, join = (a, more) => { const all = new a.constructor(a.length + more.length); all.set(a); all.set(more, a.length); return all; };
  if (real.length) {
    const line = [], point = [];
    let at = 0;
    for (let s = 0; s < data.streets; at += way.count[s++]) {
      const stays = (way.kind[s] & 15) !== HEDGE || !real.some((area) => inside(area, x0 + way.x[at] * unit, z0 + way.z[at] * unit));
      line.push(stays);
      for (let i = 0; i < way.count[s]; i++) point.push(stays);
    }
    way = Object.fromEntries(Object.entries(way).map(([k, a]) => [k, a.filter((_, i) => (k === 'kind' || k === 'count' ? line : point)[i])]));
    data.streets = way.kind.length;
  }
  const points = lines.flat(), extra = { kind: lines.map(() => HEDGE), count: lines.map((l) => l.length), x: points.map(([x]) => Math.round((x - x0) / unit)), z: points.map(([, z]) => Math.round((z - z0) / unit)) };
  return { ...data, streets: data.streets + lines.length, way: Object.fromEntries(Object.entries(way).map(([k, a]) => [k, join(a, extra[k])])) };
}

/** The ground from above as a texture: colour, and in alpha how much of the grass it hides. */
async function groundMap({ THREE, renderer }, { ground, width, height, pixel, x0, z0 }, cut, pause) {
  const pixels = new Uint8Array(width * height * 4), rgb = (c) => { const v = parseInt(c.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; };
  const table = new Uint32Array(256), bytes = new Uint8Array(table.buffer), road = rgb(ROAD), out = new Uint32Array(pixels.buffer);
  for (let v = 0; v < 256; v++) {
    const [c, hides] = GROUND[v & 7], share = (v >> 3 & 3) / 3, a = share + hides * (1 - share), base = rgb(c);
    for (let j = 0; j < 3; j++) bytes[v * 4 + j] = a ? (road[j] * share + base[j] * hides * (1 - share)) / a : base[j];
    bytes[v * 4 + 3] = Math.round(a * 255);
  }
  for (let r = 0; r < height; r++) {
    for (let i = r * width, end = i + width; i < end; i++) out[i] = table[ground[i]];
    if (r % 300 === 299) await pause();
  }
  const within = (ring, paint) => {
    const xz = ring.flat(), { minx, minz, maxx, maxz } = ringBounds(xz), inside = ringTester(xz), at = (v, from) => Math.floor((v - from) / pixel);
    for (let r = at(minz, z0); r <= at(maxz, z0); r++) {
      for (let c = at(minx, x0); c <= at(maxx, x0); c++) if (inside(x0 + (c + 0.5) * pixel, z0 + (r + 0.5) * pixel)) paint(r * width + c);
    }
  };
  // Only the colour: `ground` itself still says yard, or wood.
  for (const ring of far('MEADOWS')) within(ring, (i) => { if ((ground[i] & 7) === YARD) out[i] = table[(ground[i] & ~7) | MEADOW]; });
  const heath = new Uint32Array(new Uint8Array([...rgb(HEATH), 255]).buffer)[0];
  for (const ring of HEATHS) within(ring, (i) => { if ((ground[i] & 7) && !(ground[i] & 24)) out[i] = heath; }); // not the paths, nor the city's own ground (0)
  // The river, the lakes and the ponds have water of their own (ringGeometry, waterGeometry). Its blue came over the banks: let the colour of the land reach into it, three pixels far.
  const wet = (i) => { const x = x0 + (i % width + 0.5) * pixel, z = z0 + (Math.floor(i / width) + 0.5) * pixel; return [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]].some(([a, b]) => cut.wet(x + a, z + b)); };
  const blue = (i) => (ground[i] & 7) === WATER, sides = [-1, 1, -width, width], done = new Set();
  let shore = [];
  for (let r = 1; r < height - 1; r++) {
    for (let i = r * width + 1, end = i + width - 2; i < end; i++) if (blue(i) && sides.some((d) => !blue(i + d)) && wet(i)) shore.push(i);
    if (r % 100 === 99) await pause();
  }
  for (let pass = 0; pass < 3; pass++) {
    const from = shore.map((i) => out[i + sides.find((d) => !blue(i + d) || done.has(i + d))]);
    shore.forEach((i, k) => { out[i] = from[k]; });
    for (const i of shore) done.add(i);
    shore = [...new Set(shore.flatMap((i) => sides.map((d) => i + d)))].filter((i) => i >= 0 && i < ground.length && blue(i) && !done.has(i));
  }
  await pause();
  const t = new THREE.DataTexture(pixels, width, height);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  t.needsUpdate = true;
  onCardOnly(t);
  renderer.initTexture(t);
  return t;
}

const KEEP_OFF = new Set(['building', 'pool']); // no garden tree grows out of these
/** Fills up the woods, and gardens with small trees. In each cell in random order, so that any first part of them is a fair sample. */
async function sowTrees(ctx, { ground, width, height, pixel, x0, z0 }, cellAt, out, beside, groundAt, kept, gap, pause) {
  const rock = await bareRock();
  const chance = rng(4711), more = rng(1864), { spacing } = TREES[ctx.quality], [[, closest]] = spacing;
  const put = (x, z, wide, wood, evergreens, random = chance, wanted = true) => {
    // Where nobody has looked, a wood is oak and birch with spruce and pine between them, in groups.
    const grove = Math.sin(x * 0.011 + 2 * Math.sin(z * 0.007)) * Math.sin(z * 0.013 + 2 * Math.sin(x * 0.009));
    const spruce = wood && random() < (evergreens ?? 0.38 + grove * 0.5), tall = (wood ? (spruce ? 15 : 13) : GARDEN) * (0.7 + 0.6 * random());
    const tree = [x, z, wide * (wood ? FULL : 1) * (spruce ? 0.62 : 1) * (0.8 + 0.4 * random()), tall, spruce ? 1 : 0, random(), random() * 6.28];
    if (!wanted || (wood && rock.at(x, z) > 0.45) || inReal(x, z) || onStreet(ctx, x, z)) return; // trees.js plants the real ones there. After the last random(), as below: new houses or streets move no tree elsewhere
    if (amongCars(ctx, x, z) || ROUND.some(([i, j]) => KEEP_OFF.has(ctx.blockedAt(x + i, z + j)?.kind))) return; // houses of the city stand out here too
    const real = beside(x, z); // one can ride into it: not on the last metres of the city's roads, nor in its water
    if (real && (byRoad(ctx, x, z) || ctx.blockedAt(x, z)?.kind === 'water')) return;
    if (!ctx.farPaved?.(x, z) && !kept(x, z) && !isTreeless(x, z)) { if (real) ctx.edgeTrees.push([...tree, groundAt(x, z)]); else cellAt(x, z)[spruce ? 'spruce' : 'broad'].push(tree); } // far-yards.js, the tracks, car parks and what outskirts-clear.js lists.
  };
  for (let r = 0; r < height; r++) {
    const z = z0 + (r + 0.5) * pixel;
    for (let c = 0; c < width; c++) {
      const v = ground[r * width + c];
      if (!v) continue;
      const wood = (v & 7) === WOOD;
      if (!wood && !(v & 32)) continue;
      const x = x0 + (c + 0.5) * pixel, away = out(x, z);
      if (!away) continue;
      if (!wood) {
        const u = x + (chance() - 0.5) * pixel, w = z + (chance() - 0.5) * pixel;
        if (gap(u, w)) put(u, w, GARDEN * 0.8, false);
        continue;
      }
      if (v & 24) continue; // a road
      const step = spacing.find(([m]) => away < m)[1];
      if (chance() < (pixel / step) ** 2) put(x + (chance() - 0.5) * pixel, z + (chance() - 0.5) * pixel, step * 0.95, true, EVERGREENS[v >> 6]);
      // The crowns of trees.js don't reach across the wide gaps farther out: near houses the wood is as dense there as by the map. Lots of their own.
      if (step > closest && more() < (pixel / closest) ** 2 - (pixel / step) ** 2) put(x + (more() - 0.5) * pixel, z + (more() - 0.5) * pixel, closest * 0.95, true, EVERGREENS[v >> 6], more, beside(x, z));
    }
    if (r % 60 === 59) await pause();
  }
}

/** Gives a function: does any street, path, hedge or bed out there cover this spot or come within 0.8 m, or a house that is too far out to be a wall? */
export async function takenAt(data, cells, out, pause) {
  const lines = new Grid(40), houses = new Grid(40), ends = [], boxes = []; // the grids hold places in these two long lists: see Table
  for (const [s, kind, points] of mappedLines(data)) {
    if (s % 200 === 199) await pause();
    const r = data.widths[kind] / 2 + 0.8;
    for (let i = 1; i < points.length; i++) {
      const [[a, b], [c, d]] = [points[i - 1], points[i]], parts = Math.ceil(Math.hypot(c - a, d - b) / 40) || 1; // in parts, or a long slanting one would fill many squares
      for (let k = 0; k < parts; k++) {
        const [x0, z0, x1, z1] = [k, k + 1].flatMap((n) => [a + (c - a) * n / parts, b + (d - b) * n / parts]);
        lines.insert(ends.length, Math.min(x0, x1) - r, Math.min(z0, z1) - r, Math.max(x0, x1) + r, Math.max(z0, z1) + r);
        ends.push(x0, z0, x1, z1, r);
      }
    }
  }
  for (const { pitched, flat, tanks } of cells.values()) {
    await pause();
    for (const [x, z, long, , , , turn, short] of [pitched, flat, tanks].flat()) if (out(x, z) >= SOLID) {
      const r = Math.hypot(long, short) / 2 + CLEAR;
      houses.insert(boxes.length, x - r, z - r, x + r, z + r);
      boxes.push(x, z, Math.cos(turn), Math.sin(turn), long / 2 + CLEAR, short / 2 + CLEAR);
    }
  }
  const l = Float32Array.from(ends), h = Float32Array.from(boxes);
  return (x, z) => lines.at(x, z).some((i) => distSqToSegment(x, z, l[i], l[i + 1], l[i + 2], l[i + 3]) < l[i + 4] ** 2) || houses.at(x, z).some((i) => {
    const u = x - h[i], v = z - h[i + 1], c = h[i + 2], s = h[i + 3];
    return Math.abs(u * c - v * s) < h[i + 4] && Math.abs(u * s + v * c) < h[i + 5];
  });
}

/** Is a place on the height grid of the city, and how high is the ground drawn there or on the land around? The city's grid has finer relief than its `h`. */
export function groundDrawn(inner, ring) {
  const inGrid = (x, z) => onGrid(inner, x, z);
  return { inGrid, drawnAt: (x, z) => (inGrid(x, z) ? inner.heightAt(x, z) : drawnHeight(ring, x, z)) };
}

/** Height of the ground on the triangles it is drawn in, before it is sunk: what lies on it keeps that distance. */
const drawnHeight = (ring, x, z) => surfaceHeight(ring, x, z) + ring.down(x, z);

const NEARBY = 210; // m beyond the map: as far as the trees of BY_MAP reach, and the allotments of the city, 160 m
const HEDGED = []; // x0, z0, x1, z1 of places whose hedges are in far-hedges.json
const GARDENS = [[0, -3450, 1003, -2712], [-3250, -3565, -2000, -3200], [-2000, -3450, -1500, -3000], [-4730, 2830, -4170, 5080], [990, 4300, 1770, 4715]]; // x0, z0, x1, z1, m: real homes with gardens stand further out here
const byGardens = inAny(GARDENS), hedgesKnown = inAny(HEDGED);
/** Three questions about the lines of this file, which the city's own index of roads does not know.
 * lineAt(x, z, homes): does a street, path, hedge or bed cover this spot just beyond the map, or come within 0.8 m? In GARDENS the hedges that the city's survey replaces don't count, for they are not drawn. homes: also near the real houses farther out, for the trees there.
 * laneAt(x, z): which street or path is it whose edge is nearest to this spot, there too, up to 7 m from its middle? As ctx.nearestRoad(), or null.
 * onLane(x, z, but): is this spot on a street or path, there too? but: the number of one that does not count. */
export async function farLines(data, out, byHomes, pause, surveyed = () => false) {
  const lanes = new Table(8, 6, Float32Array), green = new Table(8, 3, Float32Array); // x, z, half the width, and of a lane its direction and the number of its street
  const near = ([x, z], homes) => { const d = out(x, z); return d > 0 && (d < NEARBY || byGardens(x, z) || (homes && byHomes(x, z))); };
  for (const [s, kind, mapped] of mappedLines(data)) {
    if (s % 200 === 199) await pause();
    if (!mapped.some(([x, z]) => out(x, z) < 3 * NEARBY || byGardens(x, z)) && !dense(mapped, HOMES).some(([x, z]) => byHomes(x, z))) continue; // points of a straight road can be far apart
    const always = kind === HEDGE || kind === BED, real = kind < HIGHWAYS ? inE6 : inRealStreets; // of the others none is drawn between the real streets, but for a few ramps and bridges
    const half = data.widths[kind] / 2, points = dense(mapped, 1);
    for (const [i, p] of points.entries()) {
      if (!near(p, true) || (!always && real(...p)) || unwalked(kind)?.(...p)) continue;
      if (kind === HEDGE && byGardens(...p) && surveyed(...p)) continue;
      if (always) { green.add(...p, half); continue; }
      const [ax, az] = points[Math.max(i - 1, 0)], [bx, bz] = points[Math.min(i + 1, points.length - 1)], l = Math.hypot(bx - ax, bz - az) || 1;
      lanes.add(...p, half, (bx - ax) / l, (bz - az) / l, s);
    }
  }
  lanes.trim(); green.trim();
  return {
    lineAt: (x, z, homes = false) => near([x, z], homes) && [lanes, green].some((t) => t.near(x, z, 7).some((o) => Math.hypot(t.data[o] - x, t.data[o + 1] - z) < t.data[o + 2] + 0.8)),
    laneAt: (x, z) => {
      if (!near([x, z], true)) return null;
      const d = lanes.data;
      let best = null;
      for (const o of lanes.near(x, z, 7)) {
        const along = (x - d[o]) * d[o + 3] + (z - d[o + 1]) * d[o + 4], m = Math.max(-0.5, Math.min(0.5, along)); // the points are a metre apart
        const px = d[o] + d[o + 3] * m, pz = d[o + 1] + d[o + 4] * m, dist = Math.hypot(x - px, z - pz), width = 2 * d[o + 2];
        if (dist < 7 && (!best || dist - width / 2 < best.dist - best.seg.width / 2)) best = { x: px, z: pz, dist, dir: Math.atan2(d[o + 3], d[o + 4]), seg: { width }, bridge: (data.way.kind[d[o + 5]] & 16) > 0 };
      }
      return best;
    },
    onLane: (x, z, but = -1) => {
      const d = lanes.data; // the points are a metre apart: at the edge of a street the nearest is up to 0.5 m further along it
      for (const o of lanes.near(x, z, WIDEST)) if (d[o + 5] !== but && (d[o] - x) ** 2 + (d[o + 1] - z) ** 2 < d[o + 2] ** 2 + 0.25) return true;
      return false;
    },
  };
}

/** How high a street between real houses is drawn above the ground, m, before its kind takes some off. */
const lowLift = (crosses, x, z) => (crosses(x, z) ? LOW.over : LOW.ground);
/** How high the ground counts under the edge of a street that is nx, nz from its middle: a street leans 8% at most, on the side of a hill it lies free of it. */
const edgeHeight = (drawnAt, x, z, nx, nz, half) => Math.max(drawnAt(x + nx, z + nz), drawnAt(x, z) - half * 0.08);
/** Between the real houses the bike stands on those streets as they are drawn. Elsewhere it follows the height of the land, which is curved: a street can be drawn half a metre above that. On a bridge it stays on the deck, see ribbonHeight(). */
export async function rideOnLanes(ctx, data, byHomes, { onLane, laneAt }, crosses, drawnAt, pause) {
  const squares = new Map(), side = 40;
  for (const [s, kind, mapped] of mappedLines(data)) {
    if (s % 100 === 99) await pause();
    if (kind === HEDGE || kind === BED) continue;
    for (const [x, z] of dense(mapped, 10)) {
      if (!byHomes(x, z)) continue;
      for (const a of [-12, 12]) for (const b of [-12, 12]) { // half the widest street and half a step to every side
        const i = Math.floor((x + a) / side), j = Math.floor((z + b) / side);
        squares.set(i * 4096 + j, [i, j]);
      }
    }
  }
  const level = (x, z, h) => {
    const lane = byHomes(x, z) && onLane(x, z) && laneAt(x, z);
    if (!lane || lane.bridge) return h;
    // Across the street it is a straight line from edge to edge, and its middle says for all of it whether it crosses a yard.
    const half = lane.seg.width / 2, nx = Math.cos(lane.dir) * half, nz = -Math.sin(lane.dir) * half, across = Math.max(-1, Math.min(1, ((x - lane.x) * nx + (z - lane.z) * nz) / half ** 2));
    const [a, b] = [-1, 1].map((side) => edgeHeight(drawnAt, lane.x, lane.z, nx * side, nz * side, half));
    const low = Math.max(a + (b - a) * (across + 1) / 2 + lowLift(crosses, lane.x, lane.z) - LOW.bike, drawnAt(x, z)); // a hump of the ground shows through
    return h > low + STEP_UP ? h : low; // the deck of a bridge above it
  };
  for (const [i, j] of squares.values()) ctx.raiseGround(level, { minx: i * side, minz: j * side, maxx: (i + 1) * side - 0.001, maxz: (j + 1) * side - 0.001 });
}

const WIDEST = 5.5; // m, half of the widest of those streets
const HOMES = 32; // m, the side of the squares below
/** Gives a function: does a real house stand near here beyond the map, within some 30 to 60 m? Such houses are in buildings.json and far-houses.json. */
async function nearHomes(houses, out, pause) {
  const squares = new Set(), key = (i, j) => i * 4096 + j, at = (v) => Math.floor(v / HOMES) + 2048;
  for (const [n, { r: [ring] }] of houses.entries()) {
    if (n % 5000 === 4999) await pause();
    if (!out(ring[0] / 10, -ring[1] / 10)) continue; // most stand in the city
    for (let k = 0; k < ring.length; k += 2) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) squares.add(key(at(ring[k] / 10) + i, at(-ring[k + 1] / 10) + j));
  }
  return (x, z) => squares.has(key(at(x), at(z)));
}

/** Is a line none of the real streets, for half its way between them or more? */
function noStreet(ctx, line) {
  const here = line.filter((p) => inRealStreets(...p));
  return here.length > 0 && here.filter(([x, z]) => ctx.nearestRoad(x, z, 2)).length <= here.length / 2; // at its end it meets a real street
}
const AISLE = 8; // m from the middle of a lane of a car park to the ends of its bays, see traffic/parked.js
/** Do cars stand here, on both sides of a lane of one of the car parks between those streets? */
const amongCars = (ctx, x, z) => inRealStreets(x, z) && !!ctx.nearestRoad(x, z, AISLE, (s) => s.way.sc === 'parking_aisle');

/** Is there one of the real streets here, its pavement included, or a path? */
const onStreet = (ctx, x, z) => inRealStreets(x, z) && byRoad(ctx, x, z);
function byRoad(ctx, x, z) {
  const near = (reach, beside, filter) => { const r = ctx.nearestRoad(x, z, reach, filter); return r && r.dist < r.seg.width / 2 + beside; };
  return near(9, 2.2, (s) => s.width >= 4.5) || near(4, 0.5, (s) => s.width < 4.5);
}

/** How high a hedge is, m: some are kept low, others grow to eye level. s: its number. */
const hedgeHeight = (s) => 0.8 + 0.9 * ((s * 0.61803) % 1);
const lengthOf = (line) => line.reduce((sum, [x, z], i) => sum + (i && Math.hypot(x - line[i - 1][0], z - line[i - 1][1])), 0);

/** Lines of data.way in the kinds that are streets or paths, where they are drawn: not in REAL_STREETS, nor the highways where the real one is. */
function drawnWays(ctx, data) {
  const ways = [];
  for (const [s, kind, mapped] of mappedLines(data)) {
    if (kind === HEDGE || kind === BED) continue;
    const half = data.widths[kind] / 2, line = dense(mapped, STREET_STEP);
    for (const part of shown(line, isHighway(ctx, data.way.kind[s], line) ? inE6 : inRealStreets)) ways.push({ line: part, half });
  }
  return ways;
}
const isHighway = (ctx, mapped, line) => (mapped & 15) < HIGHWAYS || (((mapped & 15) === RAMP || mapped & 16) && line[0][0] < WEST && noStreet(ctx, line)); // 16: a bridge

/** The hedges a rider can come close to, as rows for yards.js, in the places and heights of their strips; and what a bike bumps into. Gives the parts
 * that are left of each, by its number: none stands on a street, a drive or a car park, before a door, in a house, among swings and slides, where unhedged(x, z), or beside a wall, a fence or a hedge that is surveyed. */
async function plantHedges(ctx, data, near, unhedged, clear, pause) {
  const wide = data.widths[HEDGE], rows = [], left = new Map(), Hedge = lightClass('x', 'z', 'rot', 'len', 'luck', 'h', 'wide');
  for (const [s, kind, mapped] of mappedLines(data)) {
    if (kind !== HEDGE || !mapped.some(([x, z]) => near(x, z))) continue;
    const gone = (x, z) => unhedged(x, z) || ctx.farPlayAt?.(x, z) || byRoad(ctx, x, z) || clear.onWay(x, z, 0.5) || clear.paved(x, z) || !!ctx.blockedAt(x, z) || clear.taken(x, z, ...along(mapped, x, z));
    const fine = dense(mapped, 1), parts = fine.some((p) => gone(...p)) ? shown(fine, gone).filter((part) => lengthOf(part) > STUB).map(corners) : [mapped];
    left.set(s, parts);
    for (const part of parts) for (let i = 1; i < part.length; i++) {
      const [[ax, az], [bx, bz]] = [part[i - 1], part[i]], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / HEDGE_PIECE));
      if (L < 0.2) continue;
      for (let k = 0; k < n; k++) rows.push(Object.assign(new Hedge(ax + dx * (k + 0.5) / n, az + dz * (k + 0.5) / n, Math.atan2(dx, dz), L / n + 0.1, (s * 0.38197) % 1, hedgeHeight(s), wide), { kind: 'hedge' }));
    }
    if (left.size % 20 === 0) await pause();
  }
  Hedge.trim();
  (ctx.gardenHedges ??= []).push(...rows);
  ctx.posts?.push({ kind: 'planting', items: rows, shade: [], parts: hedgeBars(wide) });
  return left;
}
// Out here, not where they are used: a function that lives on keeps all that is at hand where it is made.
const hedgeBars = (wide) => ({ len }) => { const r = Math.min(wide, len) / 2, a = len / 2 - r; return [[0, -a, 0, a, r]]; };
const besideHedges = (rows) => (t) => stepAside(t, rows);
/** A Grid of the hedges as [x0, z0, x1, z1, m from that line to the middle of a trunk at least]. */
function hedgeRows(hedges) {
  const rows = new Grid(4);
  for (const { x, z, rot, len, wide = 0.6, under } of hedges) {
    if (under) continue; // the shrubs of a thicket, yards/thickets.js
    const dx = Math.sin(rot) * len / 2, dz = Math.cos(rot) * len / 2, far = wide / 2 + BY_HEDGE;
    rows.insert([x - dx, z - dz, x + dx, z + dz, far], x - Math.abs(dx) - far, z - Math.abs(dz) - far, x + Math.abs(dx) + far, z + Math.abs(dz) + far);
  }
  return rows;
}
const inHedge = (rows, x, z) => rows.at(x, z).find(([ax, az, bx, bz, far]) => distSqToSegment(x, z, ax, az, bx, bz) < far * far);
/** Moves a tree of the map that stands in a hedge out of it, square to it, on the side where it is nearer to the rim. Is it in none now? */
function stepAside(t, hedges) {
  for (let turn = 0; turn < 3; turn++) {
    const row = inHedge(hedges, t.x, t.z);
    if (!row) return true;
    const [ax, az, bx, bz, far] = row, l = Math.hypot(bx - ax, bz - az), out = Math.atan2(t.z - az, t.x - ax); // out: straight away from a round bush, which has no length
    const [nx, nz] = l ? [(bz - az) / l, (ax - bx) / l] : [Math.cos(out), Math.sin(out)], off = (t.x - ax) * nx + (t.z - az) * nz, by = (off < 0 ? -far : far) * 1.01 - off;
    t.x += nx * by;
    t.z += nz * by;
  }
  return !inHedge(hedges, t.x, t.z);
}
/** A line without the points it has halfway along its straight parts. */
const corners = (line) => line.filter(([x, z], i) => {
  const [ax, az] = line[i - 1] ?? [], [bx, bz] = line[i + 1] ?? [];
  if (ax === undefined || bx === undefined) return true;
  const ux = x - ax, uz = z - az, vx = bx - x, vz = bz - z;
  return Math.abs(ux * vz - uz * vx) > 0.01 * Math.hypot(ux, uz) * Math.hypot(vx, vz) || ux * vx + uz * vz < 0;
});
/** Which way a line runs where it passes (x, z). */
function along(line, x, z) {
  let least = Infinity, way = [1, 0];
  for (let i = 1; i < line.length; i++) {
    const [[ax, az], [bx, bz]] = [line[i - 1], line[i]], l = Math.hypot(bx - ax, bz - az), d = distSqToSegment(x, z, ax, az, bx, bz);
    if (l && d < least) { least = d; way = [(bx - ax) / l, (bz - az) / l]; }
  }
  return way;
}

/** Points added to a street halfway between two others where the ground there is not where a straight line would have it. */
function onGround(line, level, half, byHomes) {
  const uneven = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * half, nz = (b[0] - a[0]) / l * half;
    return l > 5 && [-1, 0, 1].some((k) => {
      const at = (t) => level([a[0] + (b[0] - a[0]) * t + nx * k, a[1] + (b[1] - a[1]) * t + nz * k]);
      return Math.abs(at(0.5) - (at(0) + at(1)) / 2) > (byHomes(...a) ? 0.05 : 0.15);
    });
  };
  const halved = (p, i, all) => {
    const q = all[i - 1];
    return q && uneven(q, p) ? [[(q[0] + p[0]) / 2, (q[1] + p[1]) / 2], p] : [p];
  };
  for (let pass = 0; pass < 2; pass++) line = line.flatMap(halved);
  return line;
}

export const BARE = 32;  // more than half the width of any street
const LAP = 0.6;  // m that it goes on below the city's road
const WIDEN = 150; // m, or its whole length, over which it goes over from the width of the city's road to its own
const REACH = 15; // m between the end of a road of the city and the street that goes on from it
/** The city's roads end where the map does, the streets out here begin a few metres on. Gives a function: the end that a street from `at` on towards `next` should start from, or null. */
export function cityEnds(segments, out) {
  const ends = [];
  for (const s of segments) {
    if (s.t !== 'road' || s.tu || s.br || WALK.has(s.c)) continue;
    const { p } = s, n = p.length;
    for (const [i, j] of [[0, 2], [n - 2, n - 4]]) {
      const x = p[i] / 10, z = -p[i + 1] / 10, dx = x - p[j] / 10, dz = z + p[j + 1] / 10, l = Math.hypot(dx, dz) || 1;
      if (out(x + dx / l * 40, z + dz / l * 40) > 0) ends.push({ x, z, ux: dx / l, uz: dz / l, half: roadWidth(s) / 2 });
    }
  }
  return ([x, z], [nx, nz], half) => {
    const l = Math.hypot(nx - x, nz - z) || 1, ux = (nx - x) / l, uz = (nz - z) / l;
    let best = null, least = REACH;
    for (const e of ends) {
      const dx = x - e.x, dz = z - e.z;
      if (Math.abs(dx) > REACH || Math.abs(dz) > REACH) continue; // first: there are thousands of streets
      const on = dx * e.ux + dz * e.uz, d = Math.hypot(dx, dz);
      if (d < least && on > -1 && Math.abs(dx * e.uz - dz * e.ux) < 2 && ux * e.ux + uz * e.uz > 0.8 && Math.abs(e.half - half) < 3) { best = e; least = d; }
    }
    return best;
  };
}

// Where the real hedges are known (far-hedges.json) there are so many that they are cut in tiles and drawn only from nearby: west of Hagen by z, in HEDGED in squares of FIELD m.
const HEDGE_TILES = 5, TILE = 900, HEDGES_SEEN = 1800; // m: a tile from north to south; from there on a hedge is about a pixel high
const FIELD = 2000, FIELDS = 7, field = (v) => Math.max(0, Math.min(FIELDS - 1, Math.floor((v + FIELD * FIELDS / 2) / FIELD)));
function hedgeTile(x, z) {
  if (x < -4450 && z > 2400) return 24 + Math.min(HEDGE_TILES - 1, Math.floor((z - 2400) / TILE));
  return hedgesKnown(x, z) ? 24 + HEDGE_TILES + field(x) * FIELDS + field(z) : 0;
}

/** m that a bridge along this line, straight from bank to bank, has to rise in its middle for what runs on the tracks below. 0 for one that crosses them on the level or is too short. */
function riseOver(line, level, onTrack) {
  const last = line.length - 1, from = level(line[0]), to = level(line[last]);
  let rise = 0;
  for (let k = 0; k < last * 4; k++) {
    const i = k >> 2, f = (k & 3) / 4, [a, b] = [line[i], line[i + 1]], q = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    if (!onTrack(...q)) continue;
    const t = (i + f) / last, free = from + (to - from) * t - level(q);
    if (t > 0.25 && t < 0.75 && free > OVER_TRACK.from && free < OVER_TRACK.room) rise = Math.max(rise, (OVER_TRACK.room - free) / (4 * t * (1 - t)));
  }
  return rise > 0.3 && rise * 4 / lengthOf(line) < OVER_TRACK.steep ? rise : 0;
}

/** How high a street lies here, of the `ribbons` of streetGeometries(); -Infinity beside them. For something at height y the bridges above it don't count. */
function ribbonHeight(ribbons, x, z, y = Infinity) {
  const d = ribbons.data;
  let top = -Infinity;
  for (const o of ribbons.near(x, z, PIECE)) {
    const ax = d[o + 2], az = d[o + 3], dx = d[o + 4] - ax, dz = d[o + 5] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    const high = d[o + 6] + (d[o + 7] - d[o + 6]) * t;
    if (high < y + STEP_UP && Math.hypot(ax + dx * t - x, az + dz * t - z) < d[o + 8]) top = Math.max(top, high);
  }
  return top;
}
const STEP_UP = 1.5; // m
const PIECE = STREET_STEP / 2 + 9; // m from the middle of a piece of street to its farthest corner, and some to spare

/** Adds a piece of a street to { pos, nor, lane, idx }, cut across where its paint changes. from, to: the two corners at either end, as [pos, nor, lane]; bare: see unpainted(). */
function paintPiece({ pos, nor, lane, idx }, from, to, bare) {
  const across = (t, off) => {
    [pos, nor, lane].forEach((list, n) => { for (let j = 0; j < 6; j++) list.push(from[n][j] + (to[n][j] - from[n][j]) * t); });
    for (const at of [-1, -4]) lane[lane.length + at] += BARE * off;
  };
  bare.forEach(([start, off], n) => {
    if (n || off !== from.off) across(start, off); // or it goes on from the corners of the piece before
    across(bare[n + 1]?.[0] ?? 1, off);
    to.off = off;
    const k = pos.length / 3 - 4;
    idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
  });
}

/** Streets as ribbons on the ground, hedges as strips with two sides and a top, and kerbs where kerbAt(x, z, number of the street) is true: one geometry of each per eighth of the land around, of kerbs per cell; the hedges that yards.js plants, too, on their own.
 * surveyed(x, z): are the real hedges known there? hedges: of those that yards.js plants, by number, what is left of them.
 * arched: gets a list for each bridge that rises over a track: the corners [x, y, z] of its asphalt, left and right by turns.
 * ribbons: a Table for each piece of a street: its middle, its two ends, how high each of them lies, and half its width.
 * Attribute `lane` of streets: m from the middle, m along (a bed: its number), half the width (0: no paint, -1: gravel, -2: a bed) and BARE times what is not painted here (far-streets.js). */
export async function streetGeometries(ctx, data, cityEnd, drawnAt, normalAt, out, pause, surveyed = () => false, hedges = new Map(), surfaceAt = drawnAt, ribbons = null, { byHomes = () => false, crosses = () => false, onTrack = () => false, kerbAt = () => false, arched = [] } = {}) {
  const { THREE } = ctx, { way, widths } = data, parts = Array.from({ length: 24 + HEDGE_TILES + FIELDS ** 2 }, () => ({ pos: [], nor: [], lane: [], idx: [] })), kerbs = new Map(), up = [0, 1, 0], runs = [];
  for (const [s, kind, mapped] of mappedLines(data)) {
    const line = dense(mapped, STREET_STEP);
    let kept = [line];
    if (hedges.has(s)) kept = hedges.get(s).map((part) => dense(part, STREET_STEP));
    else if (kind === HEDGE) {
      const gone = (x, z) => surveyed(x, z) || isClear(x, z);
      if (line.some((p) => gone(...p))) kept = shown(dense(mapped, 1), gone);
    } else if (kind === BED) { if (dense(mapped, 1).some((q) => isClear(...q))) kept = []; } else {
      const fine = dense(mapped, 3), over = fine.some((p) => byHomes(...p) && crosses(...p)); // it rises to a yard or track, and comes down again, right beside it
      kept = shown(over ? fine : line, isHighway(ctx, way.kind[s], line) ? inE6 : inRealStreets);
    }
    const covered = unwalked(way.kind[s]);
    if (covered && dense(mapped, 1).some((q) => covered(...q))) kept = kept.flatMap((part) => shown(dense(part, 1), covered));
    for (const part of kept) if (part.length > 1) runs.push([s, part, hedges.has(s)]);
  }
  const kerbsAt = ([x, z]) => {
    const key = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
    if (!kerbs.has(key)) kerbs.set(key, { name: 'kerbs', pos: [], nor: [], idx: [] });
    return kerbs.get(key);
  };
  const level = ([x, z]) => drawnAt(x, z); // but hedges on surfaceAt, or they would float
  const drawn = runs.map(([s, run]) => {
    const kind = way.kind[s] & 15, half = widths[kind] / 2, bridge = way.kind[s] & 16, line = bridge || kind === HEDGE ? run : onGround(run, level, half, byHomes);
    const joined = [null, null]; // the end of the city's road that it goes on from, at either end
    if (kind < PATH) for (const end of [0, 1]) {
      const at = end ? line.at(-1) : line[0], e = cityEnd(at, end ? line.at(-2) : line[1], half);
      if (!e) continue;
      const near = Math.hypot(at[0] - e.x, at[1] - e.z) < 3; // instead of its own end, or a corner would come of it
      line.splice(end ? line.length - near : 0, near, [e.x - e.ux * LAP, e.z - e.uz * LAP]);
      joined[end] = e;
    }
    // Half its width at each point: towards the city's road it takes on that one's.
    let along = 0;
    const length = lengthOf(line), wide = line.map(([x, z], i) => {
      if (i) along += Math.hypot(x - line[i - 1][0], z - line[i - 1][1]);
      return (i === 0 ? joined[0] : i === line.length - 1 ? joined[1] : null)?.half
        ?? half + joined.reduce((sum, e, end) => sum + (e ? (e.half - half) * Math.max(0, 1 - (end ? length - along : along) / Math.min(WIDEN, length)) : 0), 0);
    });
    return { line, half, wide, kind, bridge, joined };
  });
  await pause();
  const roads = drawn.filter(({ kind }) => kind < DRIVE);
  unpainted(roads.map(({ line, wide, kind, bridge }) => ({ line, wide, bridge, rank: kind, painted: kind < PAINTED }))).forEach((bare, i) => { roads[i].bare = bare; });
  await pause();
  for (const [n, { line, half, wide: halves, kind, bridge, joined, bare }] of drawn.entries()) {
    const [s, , near] = runs[n];
    const eighth = Math.floor((Math.atan2(line[0][1], line[0][0]) / Math.PI + 1) * 4) % 8, last = line.length - 1;
    const { pos, nor, lane, idx } = parts[kind === HEDGE ? hedgeTile(...line[0]) || (near ? 16 : 8) + eighth : eighth], first = pos.length;
    const from = level(line[0]), to = level(line[last]), rise = bridge ? riseOver(line, level, onTrack) : 0;
    if (rise) arched.push([]); // its edges, for far-bridges.js
    const freeAt = ([x, z]) => (byHomes(x, z) ? lowLift(crosses, x, z) - kind * LOW.kind : 0.25 + Math.min(out(x, z) / 2000, 1) * 0.6 - kind * 0.015); // where two meet, the larger one lies on top; a bridge has that of its ends
    let along = 0, before = 0, pairs = null; // pairs: the last two corners of a street with paint, see paintPiece()
    line.forEach(([x, z], i) => {
      // Square to the street; at a corner, along the line that halves the angle.
      const [ax, az] = line[Math.max(i - 1, 0)], [bx, bz] = line[Math.min(i + 1, last)], meets = i === 0 ? joined[0] : i === last ? joined[1] : null, turn = i ? -1 : 1;
      if (i) along += Math.hypot(x - ax, z - az);
      const wide = halves[i], l = Math.hypot(bx - ax, bz - az) || 1, [ux, uz] = meets ? [meets.ux * turn, meets.uz * turn] : [(bx - ax) / l, (bz - az) / l], nx = -uz * wide, nz = ux * wide;
      if (kind === HEDGE) {
        const y = surfaceAt(x, z), tall = hedgeHeight(s), k = pos.length / 3;
        for (const [side, high] of [[-1, -0.3], [-0.8, tall], [0.8, tall], [1, -0.3]]) {
          pos.push(x + nx * side, y + high, z + nz * side);
          nor.push(nx * side / half, high > 0 ? 0.8 : 0.1, nz * side / half);
        }
        if (i) for (let j = 0; j < 3; j++) idx.push(k + j - 4, k + j - 3, k + j, k + j, k + j - 3, k + j + 1);
        if (i === 0) idx.push(k, k + 2, k + 1, k, k + 3, k + 2); // its two ends
        if (i === last) idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
        return;
      }
      const lift = meets ? ROAD_Y - 0.03 : bridge ? freeAt(line[0]) + (freeAt(line[last]) - freeAt(line[0])) * i / last : freeAt([x, z]), k = pos.length / 3;
      normalAt(x, z, up);
      for (const side of [-1, 1]) {
        const y = bridge ? Math.max(level([x, z]), level([x + nx * side, z + nz * side]), from + (to - from) * i / last + 4 * rise * i / last * (1 - i / last)) : edgeHeight(drawnAt, x, z, nx * side, nz * side, half);
        pos.push(x + nx * side, y + lift, z + nz * side);
        if (rise) arched.at(-1).push([x + nx * side, y + lift, z + nz * side]);
        nor.push(...up);
        lane.push(side * wide, kind === BED ? s : along, bare ? wide : kind === PATH ? -1 : kind === BED ? -2 : 0);
      }
      if (i && !bare) idx.push(k - 2, k - 1, k, k, k - 1, k + 1);
      const y = (pos[k * 3 + 1] + pos[k * 3 + 4]) / 2;
      if (i && kind !== BED) ribbons?.add((x + ax) / 2, (z + az) / 2, ax, az, x, z, before, y, wide);
      before = y;
      if (bare) { const pair = [pos.splice(k * 3), nor.splice(k * 3), lane.splice(k * 3)]; if (i) paintPiece(parts[eighth], pairs, pair, bare[i]); pairs = pair; }
    });
    if (KERBED.has(kind) && !bridge) for (const side of [0, 1]) addKerb(kerbsAt(line[0]), line.map((_, i) => pos.slice(first + i * 6 + side * 3, first + i * 6 + side * 3 + 3)), side ? 1 : -1, (x, z) => kerbAt(x, z, s));
    if (n % 60 === 59) await pause();
  }
  return [...parts, ...kerbs.values()].map(({ name, pos, nor, lane = [], idx }, i) => {
    const g = new THREE.BufferGeometry();
    g.name = name ?? ['streets', 'hedges'][i >> 3] ?? 'near-hedges';
    for (const [attribute, a] of Object.entries({ position: pos, normal: nor, lane })) if (a.length) g.setAttribute(attribute, new THREE.Float32BufferAttribute(a, 3));
    g.setIndex(idx);
    g.computeBoundingSphere();
    g.userData.seen = i < 24 ? Infinity : name === 'kerbs' ? KERBS_END : HEDGES_SEEN;
    return g;
  }).filter((g) => g.index.count);
}

/** A kerb along one edge of a street, [x, y, z] of its points: the side to the street, the top, and the side to the lawn. side: 1 to the right of the way the points go, -1 to the left. */
function addKerb({ pos, nor, idx }, edge, side, kerbAt) {
  for (let i = 1; i < edge.length; i++) {
    const a = edge[i - 1], b = edge[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (l < 0.01) continue;
    const nx = -(b[2] - a[2]) / l * side, nz = (b[0] - a[0]) / l * side, n = Math.ceil(l / KERB.step), at = (k) => a.map((v, j) => v + (b[j] - v) * k / n);
    const there = (k) => { const [x, , z] = at(k + 0.5); return kerbAt(x + nx * KERB.wide / 2, z + nz * KERB.wide / 2); };
    const piece = (from, to) => {
      const start = pos.length / 3;
      for (const [x, y, z] of [at(from), at(to)]) for (const [out, up, away, upward] of KERB_SHAPE) {
        pos.push(x + nx * out, y + up, z + nz * out);
        nor.push(nx * away, upward, nz * away);
      }
      for (const j of [0, 2, 4]) {
        const p = start + j, q = p + 1, r = p + 6, t = p + 7;
        idx.push(...(side > 0 ? [p, q, r, r, q, t] : [p, r, q, r, t, q]));
      }
    };
    for (let from = 0, k = 0; k <= n; k++) { // from: where the piece begins that goes on as far as k
      if (k < n && there(k)) continue;
      if (k > from) piece(from, k);
      from = k + 1;
    }
  }
}

/** Clipped leaves: darker towards the ground, and no two metres alike. from: they are gone nearer to the eye than its x, m, and whole from its y on. */
function hedgeMaterial(THREE, from = null) {
  const mat = new THREE.MeshLambertMaterial({ color: '#5d7238', side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    s.uniforms.groundNoise = { value: groundNoise(THREE) };
    if (from) s.uniforms.uFrom = from;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOn = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D groundNoise; uniform vec2 uFrom; varying vec3 vOn;')
      .replace('#include <color_fragment>', `#include <color_fragment>${from ? `
        float gone = uFrom.y - distance(vOn, cameraPosition);
        if (gone > (uFrom.y - uFrom.x) * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584))))) discard;` : ''}
        vec2 at = vOn.xz + vOn.y * vec2(0.7, 0.4);
        diffuseColor.rgb *= 1.0 + (texture2D(groundNoise, at * 0.19).r - 0.5) * 1.1 + (texture2D(groundNoise, at * 0.011).g - 0.5) * 0.9;`);
  };
  mat.customProgramCacheKey = () => (from ? 'outskirts-near-hedges' : 'outskirts-hedges');
  return mat;
}

/** Worn asphalt with lines along both edges and dashes in the middle, that fade where they are thinner than a pixel. */
export function streetMaterial(THREE) {
  const mat = new THREE.MeshLambertMaterial({ color: STREET, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  mat.onBeforeCompile = (s) => {
    s.uniforms.groundNoise = { value: groundNoise(THREE) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 lane;\nvarying vec3 vLane;\nvarying vec2 vOn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLane = lane; vOn = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D groundNoise; varying vec3 vLane; varying vec2 vOn;
        float stripe(float d, float px) { float r = max(0.075, px * 0.7); return (1.0 - smoothstep(r * 0.6, r * 1.4, abs(d))) * min(0.075 / r, 1.0); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float px = fwidth(vLane.x), from = abs(vLane.x);
        diffuseColor.rgb *= 1.0 + (texture2D(groundNoise, vOn * 0.027).g - 0.5) * 0.5 + (texture2D(groundNoise, vOn * 0.19).r - 0.5) * 0.35;
        if (vLane.z < -1.5) {
          // Soil, and rows of leaves along the bed: each has its own green, and gaps.
          float luck = fract(vLane.y * 0.61803), leaf = texture2D(groundNoise, vOn * 0.31).r + 0.25 * cos(vLane.x * 14.0);
          diffuseColor.rgb = mix(vec3(0.11, 0.072, 0.046), mix(vec3(0.085, 0.18, 0.045), vec3(0.19, 0.26, 0.08), luck), smoothstep(0.4, 0.6, leaf));
        } else if (vLane.z < 0.0) diffuseColor.rgb *= vec3(1.32, 1.3, 1.08); // gravel
        else if (vLane.z > 0.0) {
          float bare = floor(vLane.z / ${BARE}.0), wide = vLane.z - bare * ${BARE}.0;
          vec3 paint = 1.0 - mod(floor(bare / vec3(${LEFT}, ${MIDDLE}, ${RIGHT})), 2.0); // left, dashes, right
          diffuseColor.rgb *= 1.0 - 0.12 * (1.0 - smoothstep(0.3, 1.1, abs(from - wide * 0.5))); // where the wheels run
          float dash = mix(step(fract(vLane.y / 12.0), 0.25), 0.25, smoothstep(2.0, 6.0, fwidth(vLane.y)));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62), 0.8 * max(stripe(from - wide + ${FROM_EDGE}, px) * (vLane.x < 0.0 ? paint.x : paint.z), stripe(from, px) * dash * paint.y));
        }`);
  };
  mat.customProgramCacheKey = () => 'outskirts-streets';
  return mat;
}

/** Sorts the houses into cells. Returns the outlines of those that one can ride to. */
export async function placeHouses(ctx, { houses, unit, x0, z0, cell, cols, rows, x, z, w, d, angle, tall, kind }, cellAt, out, pause) {
  const solid = [], x1 = x0 + (cols - 1) * cell, z1 = z0 + (rows - 1) * cell;
  for (let i = 0; i < houses; i++) {
    const px = x0 + x[i] * unit, pz = z0 + z[i] * unit, turn = angle[i] / 256 * Math.PI, long = w[i] * unit, short = d[i] * unit, high = tall[i] / 4;
    const c = Math.cos(turn), s = -Math.sin(turn), ex = (Math.abs(c) * long + Math.abs(s) * short) / 2, ez = (Math.abs(s) * long + Math.abs(c) * short) / 2;
    if (px - ex < x0 || px + ex > x1 || pz - ez < z0 || pz + ez > z1) continue; // part of it would hang over the edge of the ground
    // The city itself has some houses beyond its edge, see pipeline/beyond_edge.py. A house that is cut off at the edge keeps its box, which is the rest of it. An open parking deck has no collider: ask for its floor.
    const taken = ([along, across]) => {
      const u = long * along, v = short * across, x = px + Math.cos(turn) * u + Math.sin(turn) * v, z = pz - Math.sin(turn) * u + Math.cos(turn) * v, c = ctx.blockedAt(x, z);
      return ctx.terraceAt?.(x, z) || c?.kind === 'building' && out((c.minx + c.maxx) / 2, (c.minz + c.maxz) / 2) > 0;
    };
    const within = ([x, z, r]) => Math.hypot(px - x, pz - z) < r;
    if (BUILT.some((area) => inside(area, px, pz)) && !ACROSS.some(within)) continue;
    if (out(px, pz) < CITY && TOUCH.some(taken)) continue;
    if (GONE.some(within)) continue;
    const pitched = kind[i] !== 2 && short < 15 && high < 16, eaves = pitched ? Math.max(2.3, high - short * 0.2) : high;
    cellAt(px, pz)[kind[i] === TANK ? 'tanks' : pitched ? 'pitched' : 'flat'].push([px, pz, long, eaves, kind[i], (i * 0.61803) % 1, kind[i] === TANK ? i * 2.4 : turn, short]);
    if (out(px, pz) < SOLID) {
      const ring = new Float64Array(8);
      [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a, b], k) => { ring[k * 2] = px + (a * long * c - b * short * s) / 2; ring[k * 2 + 1] = pz + (a * long * s + b * short * c) / 2; });
      solid.push(ring);
    }
    if (i % 5000 === 4999) await pause();
  }
  return solid;
}

let spare = null;
/** Writes one tree or house into an instanced mesh. */
function place(mesh, i, [x, z, wide, tall, kind, luck, turn, deep], heightAt) {
  const m = mesh.instanceMatrix.array, k = i * 16, c = Math.cos(turn), s = Math.sin(turn), D = deep ?? wide;
  let y = heightAt(x, z);
  if (deep) y = Math.min(y, heightAt(x + c * wide / 2, z - s * wide / 2), heightAt(x - c * wide / 2, z + s * wide / 2)) - 0.2; // no gap below a wall on a slope
  m[k] = c * wide; m[k + 2] = -s * wide; m[k + 5] = tall; m[k + 8] = s * D; m[k + 10] = c * D;
  m[k + 12] = x; m[k + 13] = y; m[k + 14] = z; m[k + 15] = 1;
  spare ??= new mesh.material.color.constructor();
  if (deep) { const list = WALLS[kind]; spare.set(list[Math.floor(luck * list.length)]); } else {
    spare.set(LEAF[kind ? 2 : luck < 0.6 ? 0 : 1]).multiplyScalar(0.8 + 0.4 * (luck * 7 % 1));
  }
  mesh.setColorAt(i, spare);
}

/** One tree, 1 m wide and 1 m high, darker below: a lumpy crown, or a cone in ragged tiers. far: a simple one, for the distance. */
function tree(THREE, spruce, far = false) {
  const pos = [], col = [], index = [], ROUND = far ? 5 : spruce ? 7 : 8;
  // [height, radius, shade] from top to bottom
  const rings = far ? spruce ? [[1, 0.01, 1.1], [0.5, 0.3, 0.8], [0.1, 0.46, 0.6]] : [[1, 0.12, 1.15], [0.66, 0.5, 0.98], [0.22, 0.32, 0.6]]
    : spruce ? [[1, 0.01, 1.15], [0.68, 0.24, 0.95], [0.64, 0.16, 0.6], [0.4, 0.38, 0.85], [0.36, 0.26, 0.5], [0.12, 0.5, 0.7], [0.1, 0.05, 0.35]]
    : [[1, 0.08, 1.2], [0.9, 0.3, 1.12], [0.68, 0.47, 1], [0.44, 0.5, 0.82], [0.25, 0.33, 0.6], [0.2, 0.05, 0.4]];
  rings.forEach(([y, radius, shade], r) => {
    for (let i = 0; i < ROUND; i++) {
      const lump = Math.sin(i * 2.4 + r * 1.9) * Math.cos(i * 1.1 - r * 2.7), a = (i + (r % 2) / 2) / ROUND * Math.PI * 2, R = radius * (1 + lump * 0.24);
      pos.push(Math.cos(a) * R, y + lump * 0.05 * (radius > 0.1 ? 1 : 0), Math.sin(a) * R);
      const s = shade * (1 + lump * 0.2);
      col.push(s, s, s);
      if (!r) continue;
      const here = r * ROUND + i, next = r * ROUND + (i + 1) % ROUND;
      index.push(here - ROUND, next, here, here - ROUND, next - ROUND, next);
    }
  });
  if (!far) for (let i = 0; i < 3; i++) { // the trunk
    const a = i / 3 * Math.PI * 2, k = pos.length / 3;
    for (const [y, turn] of [[0.3, 0], [0.3, 2.1], [-0.05, 0], [-0.05, 2.1]]) { pos.push(Math.cos(a + turn) * 0.025, y, Math.sin(a + turn) * 0.025); col.push(1.1, 0.9, 1.2); }
    index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** Leaves: light and dark clumps, and holes at the outline, as long as they are larger than a pixel. */
function treeMaterial(ctx) {
  const mat = new ctx.THREE.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = (s) => {
    s.uniforms.groundNoise = { value: groundNoise(ctx.THREE) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vLeaf;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 big = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), 1.0);
        // Slanted, so that from no side, nor from above, the leaves are drawn out into stripes.
        vLeaf = vec4((position.x + position.z * 0.6) * big.x, position.y * big.y, dot(instanceMatrix[3].xz, vec2(0.37, 0.61)), position.y * big.y + (position.z * 0.8 - position.x * 0.48) * big.x);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D groundNoise;\nvarying vec4 vLeaf;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 leafAt = vec2(vLeaf.x * 0.13 + vLeaf.z, vLeaf.w * 0.13);
        vec3 clump = texture2D(groundNoise, leafAt).rgb - 0.5;
        diffuseColor.rgb *= 1.0 + clump.g * 1.5 + clump.r * 0.9;
        vec3 toEye = normalize(vViewPosition);
        float rim = abs(dot(normalize(vNormal), toEye)) + abs(dot(toEye, viewMatrix[1].xyz)); // not from above, where all of a spruce is steep
        if (rim < 0.3 + clump.r * 0.9 - clump.g && vLeaf.y > 1.6 && length(vViewPosition) < 500.0) discard;`);
  };
  mat.customProgramCacheKey = () => 'outskirts-trees';
  return mat;
}

/** A box, 1 x 1 x 1 m, standing on the ground. `rise` of a vertex: 1 = the ridge, which the shader lifts in proportion to the depth. */
function house(THREE, pitched) {
  const pos = [], nor = [], rise = [];
  const face = (n, ...v) => { for (const [x, y, z, r = 0] of v) { pos.push(x, y, z); nor.push(...n); rise.push(r); } };
  const quad = (n, a, b, c, d) => face(n, a, b, c, a, c, d);
  const a = 0.5;
  for (const s of [1, -1]) {
    quad([0, 0, s], [-a * s, -0.3, a * s], [a * s, -0.3, a * s], [a * s, 1, a * s], [-a * s, 1, a * s]);
    quad([s, 0, 0], [a * s, -0.3, a * s], [a * s, -0.3, -a * s], [a * s, 1, -a * s], [a * s, 1, a * s]);
    if (!pitched) continue;
    face([s, 0, 0], [a * s, 1, a * s], [a * s, 1, -a * s], [a * s, 1, 0, 1]);
    quad([0, 1, s], [-0.53 * s, 1, 0.55 * s, -0.1], [0.53 * s, 1, 0.55 * s, -0.1], [0.53 * s, 1, 0, 1], [-0.53 * s, 1, 0, 1]);
  }
  if (!pitched) quad([0, 1, 0], [-a, 1, a], [a, 1, a], [a, 1, -a], [-a, 1, -a]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('rise', new THREE.Float32BufferAttribute(rise, 1));
  return g;
}

/** A storage tank, 1 m wide and 1 m high: a drum with a rim and a roof that rises a little towards the middle. */
export function tank(THREE) {
  const g = new THREE.LatheGeometry([[0.5, -0.05], [0.5, 1], [0.49, 1.005], [0.49, 0.99], [0.25, 1.03], [0, 1.045]].map(([x, y]) => new THREE.Vector2(x, y)), 28);
  // Lathe smooths over the edge between wall and roof: here each face goes up, or out.
  const flat = g.toNonIndexed(), p = flat.attributes.position, n = flat.attributes.normal;
  for (let i = 0; i < p.count; i += 3) {
    const wall = Math.min(p.getY(i), p.getY(i + 1), p.getY(i + 2)) < 0;
    for (let k = i; k < i + 3; k++) { const x = p.getX(k), z = p.getZ(k), l = Math.hypot(x, z) || 1; if (wall) n.setXYZ(k, x / l, 0, z / l); else n.setXYZ(k, x * 0.16, 1, z * 0.16); }
  }
  flat.deleteAttribute('uv');
  return flat;
}

/** Painted steel plates: a seam every 2.4 m, streaks of rust and dirt below the rim, and a stair winding up the side. */
export function tankMaterial(ctx) {
  const mat = new ctx.THREE.MeshLambertMaterial();
  mat.onBeforeCompile = (s) => {
    s.uniforms.groundNoise = { value: groundNoise(ctx.THREE) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vDrum; // m across, m up, m across; its height\nvarying float vSide, vWide;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vWide = length(instanceMatrix[0].xyz);
        vDrum = vec4(position.x * vWide, position.y * length(instanceMatrix[1].xyz), position.z * vWide, length(instanceMatrix[1].xyz)); vSide = 1.0 - step(0.5, normal.y);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D groundNoise;\nvarying vec4 vDrum; varying float vSide, vWide;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float px = max(fwidth(vDrum.y), 0.001);
        if (vSide > 0.5) {
          float turn = atan(vDrum.z, vDrum.x) / 6.2832, round_ = turn * vWide * 3.1416;
          float seam = abs(fract(vDrum.y / 2.4 + 0.5) - 0.5) * 2.4, r = max(0.03, px * 0.7);
          diffuseColor.rgb *= 1.0 - 0.35 * (1.0 - smoothstep(r * 0.6, r * 1.4, seam)) * min(0.03 / r, 1.0);
          float streak = textureLod(groundNoise, vec2(round_ * 0.09 + vWide * 3.7, vDrum.y * 0.004), 0.0).g - 0.5, below = vDrum.w - vDrum.y;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.2, 0.13), smoothstep(0.05, 0.4, streak) * 0.45 * exp(-below * 0.16));
          diffuseColor.rgb *= 1.0 - 0.3 * exp(-max(vDrum.y, 0.0) * 1.2);
          // The stair climbs at 40 degrees, with its shadow below it.
          float climb = vDrum.y - fract(turn + 0.5) * vWide * 3.1416 * 0.84, step_ = 1.0 - smoothstep(0.35, 0.35 + px, abs(climb));
          diffuseColor.rgb *= 1.0 - 0.45 * step_;
        } else diffuseColor.rgb *= 0.86 + (texture2D(groundNoise, vDrum.xz * 0.11 + vWide).g - 0.5) * 0.35;`);
  };
  mat.customProgramCacheKey = () => 'outskirts-tanks';
  return mat;
}

const RISE = 0.36; // m the ridge is above the eaves, per m of depth

function houseMaterial(ctx) {
  const mat = new ctx.THREE.MeshLambertMaterial();
  mat.onBeforeCompile = (s) => {
    s.uniforms.uNight = ctx.sky.uniforms.night;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float rise;
        varying vec3 vWall; // m along the wall, m up; how much of a roof this is
        varying vec3 vSize; // m: length of this wall, its height; a random number`)
      .replace('#include <beginnormal_vertex>', `vec3 size = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vec3 objectNormal = normal;
        bool sloping = normal.y > 0.5 && abs(normal.z) > 0.5;
        if (sloping) objectNormal = vec3(0.0, size.y, normal.z * ${(RISE * 2).toFixed(2)} * size.z);`)
      .replace('#include <begin_vertex>', `vec3 transformed = position;
        transformed.y += rise * ${RISE} * size.z / size.y;
        bool side = abs(normal.x) > 0.5;
        vWall = vec3((side ? position.z : position.x) * (side ? size.z : size.x), transformed.y * size.y, normal.y > 0.5 ? (sloping ? 1.0 : 2.0) : 0.0);
        vSize = vec3(side ? size.z : size.x, size.y, fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453));`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uNight;
        varying vec3 vWall, vSize;
        float lit = 0.0;
        float inBar(float t, float half_, float px) { return 1.0 - smoothstep(half_ - px * 0.5, half_ + px * 0.5, abs(t)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float px = max(fwidth(vWall.x), 0.001), py = max(fwidth(vWall.y), 0.001);
        if (vWall.z > 0.5) {
          float luck = vSize.z;
          diffuseColor.rgb = luck < 0.45 ? vec3(0.27, 0.105, 0.065) : luck < 0.75 ? vec3(0.055, 0.056, 0.06) : luck < 0.9 ? vec3(0.14, 0.13, 0.12) : vec3(0.2, 0.09, 0.07);
          if (vWall.z > 1.5) diffuseColor.rgb = mix(vec3(0.085, 0.085, 0.09), vec3(0.3, 0.3, 0.29), luck * luck); // felt or sheet metal
          diffuseColor.rgb *= 0.85 + 0.4 * fract(luck * 17.0);
        } else if (vWall.y < vSize.y - 0.3) {
          // Rows of windows, that melt into a grey average where they are smaller than a pixel.
          float bays = max(1.0, floor(vSize.x / 3.1)), storeys = max(1.0, floor(vSize.y / 2.7 + 0.1));
          vec2 at = vec2((vWall.x / vSize.x + 0.5) * bays, vWall.y / vSize.y * storeys), id = floor(at), wide = vec2(vSize.x / bays, vSize.y / storeys);
          vec2 d = (at - id - vec2(0.5, 0.55)) * wide;
          float pane = inBar(d.x, 0.62, px) * inBar(d.y, 0.68, py), dim = smoothstep(0.8, 2.5, max(px, py));
          pane = mix(pane, 0.2, dim) * step(0.0, vWall.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.055, 0.065), pane * 0.85);
          float on = step(0.62, fract(sin(dot(id + vSize.z * 91.0, vec2(41.3, 289.1))) * 43758.5453));
          lit = pane * mix(on, 0.38, dim) * uNight;
        }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.62, 0.28) * lit * 0.55;');
  };
  mat.customProgramCacheKey = () => 'outskirts-houses';
  return mat;
}

/** The low water that goes on beyond the height grid of the city: outlines, as low-water.js has them. */
export const waterBeyond = (inner) => (inner.water ?? []).filter(([r]) => { for (let i = 0; i < r.length; i += 2) if (!onGrid(inner, r[i], r[i + 1])) return true; return false; });

const BANK = 1.9; // m a bank reaches out into the water, as in bridges.js, and farther where the ground is high
/** The banks out there, as triangles [x, y, z, ...]: from the edge of the ground down into the water. Pieces as in shore.js, so that they begin where those of bridges.js end. */
export function farBanks(ring, inner, water, cut) {
  const tri = [], x1 = ring.x0 + (ring.cols - 1) * ring.cell, z1 = ring.z0 + (ring.rows - 1) * ring.cell;
  for (const r of water.flat()) {
    const n = r.length / 2, at = (i) => { const k = 2 * ((i + n) % n); return [r[k], r[k + 1]]; };
    const normal = (i) => { const [ax, az] = at(i), [bx, bz] = at(i + 1), l = Math.hypot(bx - ax, bz - az) || 1; return [-(bz - az) / l, (bx - ax) / l]; }; // of side i to i + 1
    const corner = (i) => { const [ax, az] = normal(i - 1), [bx, bz] = normal(i), k = Math.max(1 + ax * bx + az * bz, 0.5); return [(ax + bx) / k, (az + bz) / k]; };
    for (let i = 0; i < n; i++) {
      const [ax, az] = at(i), [bx, bz] = at(i + 1), l = Math.hypot(bx - ax, bz - az), parts = Math.ceil(l / 12), [nx, nz] = normal(i), p = corner(i), q = corner(i + 1);
      if (l < 0.05) continue;
      for (let k = 0; k < parts; k++) {
        const t = (k + 0.5) / parts, mx = ax + (bx - ax) * t, mz = az + (bz - az) * t;
        // Along the last of the ground the water is cut off there: no shore, or a bank would dam the river.
        if (onGrid(inner, mx, mz) || mx < ring.x0 + 0.1 || mz < ring.z0 + 0.1 || mx > x1 - 0.1 || mz > z1 - 0.1) continue;
        const wet = cut.wet(mx + nx * 0.4, mz + nz * 0.4);
        if (wet === cut.wet(mx - nx * 0.4, mz - nz * 0.4)) continue; // where two waters meet
        const [a, b, c, d] = [k / parts, (k + 1) / parts].flatMap((e) => {
          const x = ax + (bx - ax) * e, z = az + (bz - az) * e, y = surfaceHeight(ring, x, z), s = (wet ? 1 : -1) * (BANK + 0.5 * Math.max(y, 0));
          const [ox, oz] = e === 0 ? p : e === 1 ? q : [nx, nz];
          return [[x, y + 0.02, z], [x + ox * s, lowWater(0) - 0.25, z + oz * s]];
        });
        for (const v of wet ? [a, b, c, c, b, d] : [a, c, b, c, d, b]) tri.push(...v);
      }
    }
  }
  return tri;
}

/** The hills beyond the height grid of the city, meeting it edge to edge, cut open along the shores of the water. */
export async function ringGeometry(THREE, ring, inner, water, pause = () => {}) {
  const pos = [], rows = ringTriangles(ring, inner, (x, z, y) => pos.push(x, y, z) / 3 - 1);
  let row = rows.next();
  for (; !row.done; row = rows.next()) await pause();
  const idx = row.value, land = pos.length / 3, banks = farBanks(ring, inner, water, ring.rivers), n = land + banks.length / 3;
  const nor = new Float32Array(n * 3), col = new Float32Array(n * 3), low = new THREE.Color('#6a7744').toArray(), face = new THREE.Triangle(), up = new THREE.Vector3();
  for (const v of banks) pos.push(v);
  for (let i = 0; i < n; i++) {
    if (i < land) ring.normalAt(pos[i * 3], pos[i * 3 + 2], nor, i * 3);
    else {
      if ((i - land) % 3 === 0) {
        for (const [k, v] of [face.a, face.b, face.c].entries()) v.fromArray(pos, (i + k) * 3);
        face.getNormal(up).y += 3; // as if it were less steep: grass grows on it, where the shader of the ground would have bare rock
        up.normalize();
      }
      up.toArray(nor, i * 3);
      idx.push(i);
    }
    col.set(low, i * 3);
    if (i % 20000 === 19999) await pause();
  }
  const g = new THREE.BufferGeometry();
  for (const [k, a] of Object.entries({ position: new Float32Array(pos), normal: nor, color: col })) g.setAttribute(k, new THREE.BufferAttribute(a, 3));
  g.setAttribute('paved', new THREE.BufferAttribute(new Int16Array(n * 2), 2, true));
  g.setIndex(idx);
  return g;
}

/** The terrain's group, once its worker has filled the tiles. */
async function terrainReady(ctx) {
  const group = ctx.scene.getObjectByName('terrain');
  while (!group.children.every((m) => m.geometry.index)) await new Promise((r) => setTimeout(r, 200));
  return group;
}

// The places that have a file of their own, src/yards/far/<place>.js. New ones go there, not into the lists above
for (const [list, name] of [[GONE, 'GONE'], [BUILT, 'BUILT'], [ACROSS, 'ACROSS'], [SURVEYED, 'SURVEYED'], [GARDENS, 'GARDENS'], [HEDGED, 'HEDGED']]) list.push(...far(name));
/** Is this spot in one of the outlines in the lists of that name? */
function within(name) {
  const grid = new Grid(40);
  for (const ring of far(name)) {
    const xz = ring.flat(), { minx, minz, maxx, maxz } = ringBounds(xz);
    grid.insert(ringTester(xz), minx, minz, maxx, maxz);
  }
  return (x, z) => grid.at(x, z).some((inside) => inside(x, z));
}
const PATHLESS = within('PATHLESS'), WALKLESS = within('WALKLESS'), BEDLESS = within('BEDLESS');
/** Where no path or bed of this kind is drawn, as a function of x and z; undefined for streets and hedges. */
const unwalked = (kind) => (kind === PATH ? PATHLESS : kind === ASPHALT_PATH ? WALKLESS : kind === BED ? BEDLESS : undefined);
const PLACED_HEDGES = far('HEDGES'), FELLED = new Set(far('FELLED').map(String));
