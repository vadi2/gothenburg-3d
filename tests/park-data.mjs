// What several scripts of the pipeline have to agree on: the painted ball court is a pitch with a fence and without parked cars, and the hills that
// are a wood (OVERGROWN in pipeline/crowns.py) are not bare rock as well. Fails when one of them was run again and the next one was not.
// And what the graves of three cemeteries look like, against photos.
// No browser or build needed: node tests/park-data.mjs
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { readLayer } from './lib/sense.mjs';
import { landuseMesh } from '../src/core/landuse-mesh.js';
import { distSqToSegment, flatToXZArray, pointInRing, ringBounds } from '../src/core/geo.js';
import { footpathColor, PER_METRE } from '../src/core/ribbons.js';
import { roadWidth } from '../src/core/road-width.js';
import { PERGOLAS, pergolaFeet } from '../src/features/garden-pergolas.js';
import { GARDEN_PLAY_GROUND, GARDEN_PLAY_SHRUBS, GARDEN_PLAY_THINGS } from '../src/yards/garden-play.js';
import { KUNGSHOJD_GROUND, KUNGSHOJD_THINGS } from '../src/yards/kungshojd-play.js';
import { GOLF_GROUND } from '../src/yards/nya-allen-golf.js';
import { AVENYN_KERB, AVENYN_WALK } from '../src/yards/avenyn-walk.js';
import { CAFE_GROUND, FLOWER_BOXES, GATE_CAFE, TENTS } from '../src/yards/garden-cafe.js';
import { BOULDERS, CONTAINERS, RAMPS, RODA_STEN_GROUND, WALL } from '../src/yards/roda-sten-park.js';
import { TREES as KATRINELUND_TREES } from '../src/yards/katrinelund-yard.js';
import { PARKS_SHRUBS } from '../src/yards/seen-parks.js';
import { TRACED } from '../src/yards/traced-fences.js';
import { AVENYN_BEDS } from '../src/yards/thickets.js';
import { gardenPath } from '../src/core/garden.js';
import { BEDS } from '../src/yards/park.js';
import { roseGardenHedges } from '../src/yards/rose-garden.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const inside = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > y) !== (r[j + 1] > y) && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
const on = (x, y, { r }) => inside(x, y, r[0]) && !r.slice(1).some((h) => inside(x, y, h));

const [X, Y] = [26400, -25600]; // dm, the middle of the court
const court = readLayer('landuse').landuse.find((l) => l.c === 'pitch' && on(X, Y, l));
check('The painted court is a pitch', !!court, 'landuse.json');
const parked = readLayer('bays').rows.filter(([a, b, c, d]) => court && Array.from({ length: 51 }, (_, k) => k / 50).some((k) => on(a + (c - a) * k, b + (d - b) * k, court)));
check('No parking bays on it', !parked.length, `${parked.length} rows`);
const fences = readLayer('park-fences').fences.filter(({ p }) => p.some((_, i) => i % 2 === 0 && Math.hypot(p[i] - X, p[i + 1] - Y) < 300));
check('It has its fence', fences.some((f) => f.h === 30), `${fences.length} pieces`);

const { groves } = readLayer('trees'), cells = gunzipSync(readFileSync('public/data/bare-rock.bin')), [X0, Z0, COLUMNS, ROWS] = [0, 4, 8, 12].map((i) => cells.readInt32LE(i));
/** 0 to 15 at x, y in dm: from 8 on terrain.js draws bare rock, 4 is heath between rocks (pipeline/bare_rock.py). `about`: the most within so many m. */
const bare = (x, y, about = 0) => {
  let most = 0;
  for (let c = Math.floor((x / 10 - about - X0) / 6); c <= Math.floor((x / 10 + about - X0) / 6); c++) for (let r = Math.floor((-y / 10 - about - Z0) / 6); r <= Math.floor((-y / 10 + about - Z0) / 6); r++) most = Math.max(most, cells[16 + r * COLUMNS + c]);
  return most;
};
check('The map of bare rock is whole', cells.length === 16 + COLUMNS * ROWS, `${COLUMNS} x ${ROWS}`);
for (const [name, x0, y0, x1, y1] of [['Guldheden', -800, -31900, 3200, -28400], ['1400, 2300', 13690, -23330, 14300, -22640], ['2630, 1640', 25770, -17840, 26870, -14980], ['-2720, 3300 in Västra kyrkogården', -27600, -33000, -26700, -32700]]) {
  let wood = 0, both = 0;
  for (let x = x0; x < x1; x += 20) for (let y = y0; y < y1; y += 20) if (groves.some((g) => on(x, y, g))) { wood++; if (bare(x, y) > 7) both++; }
  check(`The hill at ${name} is a wood, and no bare rock under it`, wood * 4 > 1500 && both <= wood * 0.02, `${wood * 4} m2 of wood, ${both * 4} m2 of it rock`);
}
check('The top of the hill in Västra kyrkogården is bare rock', bare(-27300, -31200, 12) > 7 && !groves.some((g) => on(-27300, -31200, g)), 'bare-rock.bin');

check('The ground at 1480, 2510 is no rock, with an outcrop east of it and heath round that', !bare(14800, -25100) && bare(15120, -25120) > 7 && [[14950, -25000], [15030, -25360]].every(([x, y]) => bare(x, y, 6) > 3), 'bare-rock.bin');

// Where pipeline/small_parks.py has to run after the scripts that make woods and land use anew.
const { woods } = readLayer('trees');
for (const [x, y] of [[-7550, -12320], [5150, -29400], [13650, 8260]]) check(`The slope at ${x / 10}, ${-y / 10} is a thicket`, groves.some((g) => on(x, y, g)), 'trees.json');
for (const [x, y] of [[-6693, -40615], [35762, 24922], [31674, 15618]]) check(`The closed wood at ${x / 10}, ${-y / 10} is on no map, and a wood here (pipeline/wood_edges.py)`, groves.some((g) => on(x, y, g)), 'trees.json');
for (const [x, y] of [[-12500, -16800], [4320, -41100]]) check(`The gap at ${x / 10}, ${-y / 10} is wood`, woods.some((g) => on(x, y, g)), 'trees.json');
check('The strip below Ramberget is long grass, and no wood', readLayer('landuse').landuse.some((l) => l.c === 'meadow' && l.yard === 12 && on(-19000, 5050, l)) && ![[-19000, 5050], [-18700, 5100]].some(([x, y]) => [...woods, ...groves].some((g) => on(x, y, g))), 'landuse.json, trees.json');

// The yard of Öster om Heden is a garden, and beds lie on top of the park round them (landuse-mesh.js draws them last).
const { landuse } = readLayer('landuse');
for (const [x, y, c] of [[9654, -5625, 'flowerbed'], [9660, -5760, 'grass'], [10120, -5300, 'playground']]) check(`Öster om Heden has its ${c} at ${x / 10}, ${-y / 10}`, landuse.some((l) => l.new && l.c === c && on(x, y, l)), 'landuse.json');
// Where the shade is too deep for inner_yards.py, shaded_yards.py lays asphalt: has to run after it, and to keep off the lawns.
const inShade = (x, z) => landuse.findLast((l) => l.c !== 'residential' && on(x * 10, -z * 10, l));
for (const [x, z] of [[895, 781], [-590, 1420], [890, 905], [-908, 1582], [-2189, 1005]]) check(`The dark yard at ${x}, ${z} is asphalt`, inShade(x, z)?.c === 'court' && inShade(x, z).yard === 10, 'landuse.json');
// Grass that no map knows, where the game would pave (pipeline/seen_lawns.py): one place in each part of the city.
for (const [x, z] of [[-2189, 1386], [-3695, 1318], [1335, -1390], [1557, -1572], [-177, -1496], [-2615, -846], [-1135, -724]])
  check(`The lawn round ${x}, ${z} is grass`, [0, 3, -3, 6, -6].some((dx) => [0, 3, -3, 6, -6].some((dz) => { const l = inShade(x + dx, z + dz); return l?.c === 'grass' && l.yard === 13; })), 'landuse.json');
// The building site behind the concert hall: two knolls and crushed stone, across which the map once led a lane.
check('The hill behind the concert hall has its western knoll', bare(8700, -11250) > 7 && readLayer('rocks').rocks.some((r) => on(8700, -11250, r)), 'bare-rock.bin, rocks.json');
check('No lane loops over it', !readLayer('roads').segments.some(({ p, c }) => c !== 'residential' && p.some((_, i) => i % 2 === 0 && Math.hypot(p[i] - 8700, p[i + 1] + 11250) < 200)), 'roads.json');
for (const [x, z] of [[-1028, 1737], [-912, 1747], [-2506, 2455]]) check(`The dark lawn at ${x}, ${z} is a lawn`, inShade(x, z)?.c === 'garden', 'landuse.json');
// Heden's playground lies on gravel and the grove by the hotel in a lawn: whatever else the map has there lies below.
for (const [x, y, c] of [[7120, -7350, 'gravel'], [7700, -6950, 'gravel'], [7900, -6700, 'gravel'], [9300, -6500, 'grass'], [9150, -6720, 'grass']]) check(`Heden has ${c} at ${x / 10}, ${-y / 10}`, landuse.findLast((l) => on(x, y, l))?.c === c, 'landuse.json');
check("Heden's ball court is blue", JSON.parse(readFileSync('public/data/pitches.json')).pitches.some(([x, y, , , , , surface]) => Math.hypot(x - 7672, y + 7487) < 30 && surface === 'ballcourt'), 'pitches.json');
const { HEDEN_GROUND, hedenPlay, hedenYard } = await import('../src/yards/heden-play.js'), level = { heightAt: () => 0 };
const lamps = readLayer('furniture').points.street_lamp, trunks = Object.values(readLayer('trees').trees).flat(), posts = [lamps, trunks].flatMap((l) => l.flatMap((v, i) => (i % 2 ? [] : [[v / 10, -l[i + 1] / 10]])));
const hit = [...hedenPlay(level).things, ...hedenYard(level, () => true)].filter((t) => posts.some(([x, z]) => Math.hypot(x - t.x, z - t.z) < 1.5));
check('No lamp or tree stands in anything on that playground, nor in its sand', !hit.length && !HEDEN_GROUND.some(([kind, ring]) => kind === 'sand' && posts.some(([x, z]) => inside(x, z, ring.flat()))), hit.map((t) => t.sort).join(', '));
// The playground by Näckrosdammen, the bank by the station and the thicket by Avenyn, all three off the city's aerial photos.
const { NACKROS_BEACH, nackrosPlay } = await import('../src/yards/nackros-play.js');
const [play] = nackrosPlay(level), struck = play.things.filter((t) => posts.some(([x, z]) => Math.hypot(x - t.x, z - t.z) < 1.2));
check('No lamp or tree stands in anything on the playground by Näckrosdammen, nor in its beach', !struck.length && !posts.some(([x, z]) => inside(x, z, NACKROS_BEACH.flat())), struck.map((t) => t.sort).join(', ') || `${play.things.length} things`);
check('That playground has no ground of the map under it', !landuse.some((l) => l.c === 'playground' && on(9656, -12993, l)), 'landuse.json');
const bank = readLayer('trees').trees.bank ?? [];
check('Fifteen young trees stand along the canal by the station', bank.length === 30 && bank.every((v, i) => (i % 2 ? v > 370 && v < 395 : v > 5300 && v < 6200)), `${bank.length / 2} trees`);
const rails = readLayer('roads').segments.filter((s) => s.t === 'rail' && !s.tu), toRail = (x, y) => Math.min(...rails.flatMap(({ p }) => Array.from({ length: p.length / 2 - 1 }, (_, i) => Math.sqrt(distSqToSegment(x, y, ...p.slice(2 * i, 2 * i + 4))) / 10)));
const byTram = bank.flatMap((x, i) => (i % 2 ? [] : [toRail(x, bank[i + 1])]));
check('Their crowns, 1.4 m to each side, are clear of the trams, 1.33 m', byTram.every((d) => d > 2.74), `${Math.min(...byTram).toFixed(2)} m from the track`);
const { thicketBushes } = await import('../src/yards/thickets.js');
const shrubs = thicketBushes({ blockedAt: () => null, nearestRoad: () => null }).filter((b) => b.x > 370 && b.x < 395 && b.z > 505 && b.z < 548);
check('Trees may stand among the shrubs of the thicket by Avenyn', shrubs.length > 20 && shrubs.every((b) => b.under), `${shrubs.length} shrubs`);
const paths = readLayer('roads').segments.filter((s) => s.t === 'road');
for (const [x, y] of [[-9883, -27076], [-9340, -27411], [-9270, -27460]]) {
  check(`The mirror pool has its bed at ${x / 10}, ${-y / 10}, and paving round it, not under it`, landuse.some((l) => l.c === 'flowerbed' && on(x, y, l)) && !landuse.some((l) => l.c === 'plaza' && on(x, y, l)), 'landuse.json');
}
// Paths in parks have the width the city has measured (pipeline/park_paths.py); without "w" a footpath is 2.4 m wide and a drive 4 m.
const wideAt = (x, y) => { let best = [Infinity]; for (const { p, w } of paths) for (let i = 0; i + 3 < p.length; i += 2) { const d = distSqToSegment(x, y, p[i], p[i + 1], p[i + 2], p[i + 3]); if (d < best[0]) best = [d, w]; } return best[1] ?? 0; };
for (const [name, x, y, least, most] of [['The walk to Björngårdsvillan', -13060, -23814, 45, 55], ['The path across its meadow', -12580, -23820, 30, 38], ['The drive past Plikta', -11610, -19510, 55, 65],
  ['A path between graves in Västra kyrkogården', -27770, -30060, 12, 18]]) check(`${name} has its real width`, wideAt(x, y) >= least && wideAt(x, y) <= most, `${wideAt(x, y) / 10} m`);
// The shader reads the width back from the blue of the colour (ribbon() in street-surfaces.js), and leaves out what lies beyond it.
const drawn = (w, kind) => { const b = Math.fround(footpathColor(0, 0, 9, 4, w, kind).b), k = Math.floor((b - 0.2) / 0.03 + 0.01); return k === kind ? (b - 0.2 - 0.03 * k) / PER_METRE : 0; };
const cut = paths.filter(({ c, w }) => ['footway', 'path', 'service'].includes(c) && [0, 1, 3].some((kind) => Math.abs(drawn(w / 10, kind) - w / 10) > 0.02 && w));
check('Paths and drives are drawn as wide as they are', !cut.length, `${cut.length} are not, the widest is ${Math.max(...paths.filter(({ c, w }) => w && ['footway', 'path', 'service'].includes(c)).map(({ w }) => w / 10))} m`);
// And from red and green where its middle runs, on every pixel: it has to come out right at the edge of the map too, 7 km from the origin.
const offMiddle = ([ax, y, bx, v]) => { // m from the middle to the two ends of a piece (dm, y north), as ribbon() reckons it
  const az = -y, bz = -v, c = footpathColor(ax / 10, az / 10, bx / 10, bz / 10, 2, 0), t = Math.floor(((Math.fround(c.g) - 0.33) / 0.03) * 4096 + 0.5) / 4096 * Math.PI, wrap = (d) => d - 64 * Math.round(d / 64);
  return Math.max(...[[ax, az], [bx, bz]].map(([x, z]) => Math.abs(wrap((z * Math.cos(t) - x * Math.sin(t)) / 10 - (Math.fround(c.r) - 0.36) * 1600)) - Math.hypot(bx - ax, bz - az) / 10 * 0.0004));
};
const pieces = paths.filter((s) => ['footway', 'path', 'service'].includes(s.c)).flatMap(({ p }) => Array.from({ length: p.length / 2 - 1 }, (_, i) => p.slice(2 * i, 2 * i + 4))).filter(([a, b, c, d]) => a !== c || b !== d), most = pieces.reduce((m, p) => Math.max(m, offMiddle(p)), 0);
check('The middle of a path or drive is where it runs, all over the city', most < 0.02, `at most ${most.toFixed(3)} m off in ${pieces.length} pieces`);
check('The mirror pool is a pool with a rim, not a pond with reeds', readLayer('water').water.some((w) => w.n === 'Spegeldammen' && w.c === 'reflecting_pool'), 'water.json');
const plazas = readLayer('landuse').landuse.filter((o) => o.c === 'plaza' && o.new).map((o) => o.r.map(flatToXZArray)), paved = (x, z) => plazas.some(([outer, ...holes]) => pointInRing(x, z, outer) && !holes.some((h) => pointInRing(x, z, h)));
check('So is the basin on Haga Kyrkoplan, with paving round it', readLayer('water').water.some((w) => w.n === 'Hagabassängen' && w.c === 'reflecting_pool') && [[-286.5, 1001], [-305, 1000.5], [-295.6, 1008]].every((p) => paved(...p)) && !paved(-295.6, 1000.4), 'water.json, landuse.json');
check('Floras kulle is one round of stone, without a lawn', [[6.6, 580], [2, 578], [11, 582]].every((p) => paved(...p)), 'landuse.json');
check('No path crosses the largest round bed by the mirror pool', !paths.some(({ p }) => p.some((v, i) => i % 2 === 0 && i + 3 < p.length && distSqToSegment(-9788, -27041, v, p[i + 1], p[i + 2], p[i + 3]) < 42 ** 2)), 'roads.json');
const [bed, lawn] = ['flowerbed', 'garden'].map((c) => landuse.find((l) => l.c === c && on(-9750, -26790, l)));
const last = landuseMesh([bed, lawn].filter(Boolean)).position.slice(-9); // the triangle drawn last, m, z south
check('The beds at the entrance of Botaniska are drawn on top of its lawn', !!bed && !!lawn && inside((last[0] + last[3] + last[6]) * 10 / 3, -(last[2] + last[5] + last[8]) * 10 / 3, bed.r[0]), 'landuse-mesh.js');

// Seen on photos: which cemeteries have framed graves on gravel ("g"), frames in a lawn ("f") or stones in a lawn ("s").
const { cell, yards } = readLayer('cemetery-quarters'), LETTERS = { g: 'frames on gravel', f: 'frames in a lawn', s: 'stones in a lawn' };
for (const [name, x, z, kind, least] of [['Örgryte gamla kyrkogård', 1820, 958, 'g', 0.7], ['Östra kyrkogården', 2665, -809, 'g', 0.7], ['Stampens kyrkogård', 1324, -229, 's', 0.9]]) {
  const all = yards.filter((yard) => { const c = Math.floor((x - yard.x) / cell), r = Math.floor((z + yard.y) / cell); return (yard.rows[r]?.[c] ?? '.') !== '.'; }).flatMap(({ rows }) => rows.join('').replaceAll('.', '').split(''));
  const share = all.filter((k) => k === kind).length / all.length;
  check(`${name}: ${LETTERS[kind]}`, share >= least, `${Math.round(share * 100)}% of it`);
}

// The map has 6 m squares, so they reach a little over the fence, but no further.
const burials = readLayer('landuse').landuse.filter((l) => ['cemetery', 'grave_yard'].includes(l.c));
const astray = yards.flatMap(({ x, y, rows }) => rows.flatMap((row, j) => [...row].map((kind, i) => kind !== '.' && [10 * (x + (i + 0.5) * cell), 10 * (y - (j + 0.5) * cell)])))
  .filter((at) => at && ![[0, 0], [60, 0], [-60, 0], [0, 60], [0, -60]].some(([a, b]) => burials.some((l) => on(at[0] + a, at[1] + b, l))));
check('No graves or their gravel outside the cemeteries', !astray.length, `${astray.length} squares${astray.length ? `, the first at ${astray[0].map((v) => Math.round(v / 10))}` : ''}`);

// The running tracks are drawn as ovals (src/features/pitches/tracks.js): their inner edge is where the map has it. The map's own outline of Mossen is rough.
const { OVALS } = await import('../src/features/pitches/tracks.js');
const tracks = readLayer('landuse').landuse.filter((l) => l.c === 'track' && l.r.length === 2).map((l) => l.r[1]);
for (const o of OVALS) {
  const c = Math.cos((o.turn * Math.PI) / 180), k = Math.sin((o.turn * Math.PI) / 180);
  const off = tracks.map((r) => { // m, the worst corner of the map's inner edge
    let worst = 0;
    for (let i = 0; i < r.length; i += 2) { const dx = r[i] / 10 - o.x, dz = -r[i + 1] / 10 - o.z, u = Math.abs(dx * c + dz * k), v = dz * c - dx * k; worst = Math.max(worst, Math.abs(Math.hypot(Math.max(u - o.straight, 0), v) - o.radius)); }
    return worst;
  });
  check(`The track at ${Math.round(o.x)}, ${Math.round(o.z)} lies where the map has it`, Math.min(...off) < (o.lanes ? 1 : 3.5), `${Math.min(...off).toFixed(1)} m off at most`);
}
// Beyond the old edge of the map (pipeline/beyond_edge_green.py), and a playground in Änggården (gardens.py): dm, y north. The edge cut through the second.
const { REAL } = await import('../src/core/beyond-edge.js'), { pitches } = JSON.parse(readFileSync('public/data/pitches.json')), forest = readLayer('trees');
for (const [x, y, c] of [[38890, 8550, 'pitch'], [38000, -15000, 'allotments'], [38700, 3900, 'sand'], [-10520, -29150, 'playground']]) check(`There is ${c} at ${x / 10}, ${-y / 10}`, landuse.some((l) => l.c === c && on(x, y, l)), 'landuse.json');
for (const [x, z, turf] of [[2464, 1837, 'deepturf'], [2252, 400, 'deepturf'], [2346, 809, 'deepturf'], [3911, -898, 'turf'], [3889, -855, 'turf']]) check(`The court at ${x}, ${z} is for football, on artificial turf`, pitches.some((p) => Math.hypot(p[0] / 10 - x, p[1] / 10 + z) < 3 && p[5] === 'football' && p[6] === turf), 'pitches.json');
const whole = pitches.filter((p) => !p[7]), twice = whole.filter((p, i) => whole.some((q, k) => k < i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 50));
for (const [x, z, surface] of [[-2338.5, 1406, 'worngrass'], [-3217.8, 2401.7, 'deepturf'], [-3728, -691, 'greygravel'], [-3659, 879, 'paleturf'], [-3090.6, 2493, 'brightturf'], [-2148, -1335, 'nightturf']]) check(`The pitch at ${x}, ${z} is ${surface}`, pitches.some((p) => Math.hypot(p[0] / 10 - x, p[1] / 10 + z) < 1 && p[6] === surface), 'pitch_looks.py');
const mistakes = [[-2868.3, 2181.6], [-2352.6, 1412.5], [-2300.5, 1391.7], [-3224.6, 2401.5], [-3184.3, 2398.9]].filter(([x, z]) => pitches.some((p) => Math.hypot(p[0] / 10 - x, p[1] / 10 + z) < 1));
check('No asphalt under the gravel pitch at -3728, -691', !landuse.some((l) => l.c === 'asphalt' && on(-37280, 6910, l)), 'inner_yards.py goes before pitch_looks.py');
check('No pitch that is part of another one, or gone', !mistakes.length, mistakes.join(' ') || 'pitch_looks.py');
check('No pitch is there twice', !twice.length, twice.map((p) => `${p[0] / 10},${-p[1] / 10}`).join(' ') || 'none');
for (const [x, z, surface] of [[2224, 5666, 'turf'], [-4350, -3085, 'deepturf'], [-4411, -3087, 'greygravel']]) check(`Beyond the streets there is a pitch of ${surface} at ${x}, ${z}`, pitches.some((p) => Math.hypot(p[0] / 10 - x, p[1] / 10 + z) < 3 && p[6] === surface), 'pitches.json');
const stems = Object.values(forest.trees).flatMap((l) => l.flatMap((v, i) => (i % 2 ? [] : [[v / 10, -l[i + 1] / 10]])));
for (const [i, [x0, z0, x1, z1]] of REAL.entries()) {
  const n = stems.filter(([x, z]) => x > x0 && x < x1 && z > (i ? 4150 : z0) && z < z1).length; // in the south-west what lies south of the old edge
  check(`The strip ${i ? 'south-west' : 'east'} of the edge has its own trees`, n > (i ? 1000 : 6000), `${n} of them mapped, surveyed or seen in a photo`);
}
for (const [x, z] of [[-3420, 4240], [-3275, 4356], [4150, -350]]) check(`There is a wood at ${x}, ${z}`, forest.woods.some((w) => on(10 * x, -10 * z, w)), 'trees.json');
check('The canopy map has the frame that trees.js reads', readLayer('canopy').rows.every(({ h }) => h.length === 884) && /WEST = -4200, NORTH = -3000/.test(readFileSync('src/features/trees.js', 'utf8')), 'beyond_edge_green.py goes after crowns.py');
const { areas: asphalt } = JSON.parse(readFileSync('public/data/car-parks.json'));
check('No asphalt over the sand of that school yard', ![[38700, 3900], [38900, 4650], [38600, 4180]].some(([x, y]) => asphalt.some((r) => on(x, y, { r }))), 'car-parks.json');
// The golf course: sand where the photo of 2025 has it and none where the map had it, and an open yard for the greenkeepers.
const bunker = ([x, z]) => landuse.some((l) => l.c === 'bunker' && on(10 * x, -10 * z, l));
check("The golf course's bunkers lie where they do now", [[3496, 3154], [3424, 2929], [3263, 2263]].every(bunker) && ![[3483, 2878], [3422, 2607], [3413, 2630], [3455, 2138], [3180, 2398]].some(bunker), 'golf_bunkers.py');
// What is mown there lies in pitches.json (golf_grounds.py), or it would not show on the lawn round it.
const mown = pitches.filter((p) => ['putting', 'teeing', 'fairway'].includes(p[6])).map((p) => ({ c: p[6], sport: p[5], x: p[0], y: p[1], r: [p[7]] })), flags = mown.filter((p) => p.sport === 'golf');
const greens = landuse.filter((l) => l.c === 'green');
check('Every green of the golf course is mown short and has its flag', flags.length === greens.length && greens.every((g) => flags.filter((f) => on(f.x, f.y, g) && on(f.x, f.y, f)).length === 1), `${flags.length} flags, ${greens.length} greens`);
const covered = landuse.filter((l) => l.c === 'bunker').filter(({ r: [r] }) => {
  const x = r.reduce((s, v, i) => s + (i % 2 ? 0 : v), 0) / (r.length / 2), y = r.reduce((s, v, i) => s + (i % 2 ? v : 0), 0) / (r.length / 2);
  return mown.some((p) => on(x, y, p));
});
check('None of it lies on a bunker', !covered.length, `${covered.length} covered`);
const ruddalen = pitches.filter((p) => p[5] === 'football' && p[0] < -34000 && p[0] > -37000 && p[1] < -44000 && p[1] > -47000);
check('Ruddalen has its four football pitches whole, three of them turf', ruddalen.length === 4 && ruddalen.every((p) => !p[7]) && ruddalen.filter((p) => p[6] === 'turf').length === 3, ruddalen.map((p) => p[6]).join(' '));
const parkedTrees = stems.filter(([x, z]) => Math.hypot(x - 3299, z - 2212) < 11).length;
check('No tree in the yard of the golf course', !parkedTrees && !forest.woods.some((w) => on(32950, -22150, w)), `${parkedTrees} trees`);
// Small places (pipeline/small_parks.py, which goes after all other scripts). First the entrance park of Slottsskogsvallen, built after the map was drawn.
const inPark = ([x, y]) => x > -16100 && x < -15260 && y < -30550 && y > -31400, hedges = readLayer('park-hedges').hedges.filter(inPark).length;
check('The labyrinth at Slottsskogsvallen is of hedges, not of fences', !readLayer('park-fences').fences.some(({ p }) => inPark(p)) && hedges >= 15, `${hedges} hedges`);
check('Its walls are of concrete', readLayer('cemetery-walls').walls.some(({ s, p }) => s === 'concrete' && inPark(p)), 'cemetery-walls.json');
const doubled = readLayer('plot-edges')['Änggården'].wall.filter(([, ...p]) => inPark(p)).length; // plot_edges.py leaves the park out
check('No garden wall stands on top of them', doubled === 0, `${doubled} walls`);
const birches = forest.trees.birch.filter((v, i, l) => i % 2 === 0 && Math.hypot(v + 16340, l[i + 1] + 30920) < 330).length;
check('Birches stand round its basin', birches >= 12, `${birches} of them`);
const top = (x, z) => { const here = landuse.filter((l) => !['flowerbed', 'dog_park'].includes(l.c) && on(10 * x, -10 * z, l)); return (here.findLast((l) => l.new) ?? here.at(-1))?.c; }; // what is new goes on top (pack.py); a dog park has no ground of its own
for (const [name, x, z, c] of [['The triangle at Slottsskogsvallen', -1610, 3070, 'gravel'], ['The basin in it', -1650, 3091, 'grass'], ['The pitch beyond the eastern edge', 4304, -290, 'gravel']]) check(`${name}: ${c}`, top(x, z) === c, `${top(x, z)}`);
// Yards and grounds that were one lawn in the game and are hard in the city's aerial photo of 2025 (pipeline/seen_ground.py).
for (const [name, x, z, c] of [["The yard of Kyrkbyn's school", -3585, 262, 'asphalt'], ['The drive to it', -3556, 300, 'asphalt'], ['The trees beside the drive', -3572, 291, undefined], ["The preschool's sand in Kyrkbyn", -3540, 140, 'sand'],
  ["The yard of Eriksberg's school", -3868, 950, 'plaza'], ['The green court in it', -3890, 955, undefined], ['The car park on Ramberget', -1975, -797, 'asphalt'], ["The yard of Lunden's old school", 2550, -40, 'asphalt'],
  ["The dogs' ground in Olskroken", 1945, -1115, 'gravel'], ["The dogs' ground in Annedal", -675, 1326, 'gravel']]) check(`${name}: ${c ?? 'lawn'}`, top(x, z) === c || (!c && ['school', 'grass'].includes(top(x, z))), `${top(x, z)}`);
const upRamberget = readLayer('roads').segments.filter((s) => s.n === 'Panoramavägen');
check('Panoramavägen has no pavement', upRamberget.length >= 6 && upRamberget.every((s) => s.np?.join() === '0,7'), `${upRamberget.length} pieces`);
// Fjärdingsparken's meadow and beds, with the path between them and not through them (small_parks.py).
const beds = landuse.filter((l) => l.c === 'flowerbed'), [meadow] = landuse.filter((l) => l.c === 'meadow' && on(-14200, 18980, l));
check('Fjärdingsparken has its meadow with three islands of plants', !!meadow && [[-14300, 18890], [-14155, 18900], [-14070, 18880]].every(([x, y]) => beds.some((b) => on(x, y, b))), 'landuse.json');
const steps = (p) => { const at = []; for (let i = 2; i < p.length; i += 2) for (let k = 0, n = Math.ceil(Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) / 10); k <= n; k++) at.push([p[i - 2] + ((p[i] - p[i - 2]) * k) / n, p[i - 1] + ((p[i + 1] - p[i - 1]) * k) / n]); return at; }; // one a metre
const inFjarding = ([x, y]) => x > -14700 && x < -13450 && y > 18380 && y < 19100;
const ways = readLayer('roads').segments.filter(({ t, p }) => t === 'road' && p.length > 2).flatMap(({ p }) => (p.some((v, i) => i % 2 === 0 && inFjarding([v, p[i + 1]])) ? steps(p).filter(inFjarding) : []));
const through = ways.filter(([x, y]) => [meadow, ...beds].some((b) => b && on(x, y, b))).length;
check('No path runs through them', ways.length > 100 && through === 0, `${through} of ${ways.length} m`);
check('Its path runs along the foot of the meadow', ways.some(([x, y]) => Math.hypot(x + 14130, y - 18706) < 10), 'roads.json');
// What stands beside a path stands beside it: the feet of the pergolas in Trädgårdsföreningen, the beds by Avenyn.
const roomAt = ([x, z]) => paths.reduce((least, s) => { const q = flatToXZArray(s.p); for (let k = 0; k + 3 < q.length; k += 2) least = Math.min(least, Math.sqrt(distSqToSegment(x, z, q[k], q[k + 1], q[k + 2], q[k + 3])) - roadWidth(s) / 2); return least; }, 99);
const beside = Math.min(...[...PERGOLAS.flatMap((p) => pergolaFeet(p).flat()), ...AVENYN_BEDS.flat()].map(roomAt));
check('No foot of a pergola and no bed by Avenyn is on a path', beside > 0.35, `the nearest is ${beside.toFixed(2)} m from the edge of one`);
const inTheWay = [...[...GARDEN_PLAY_THINGS, ...KUNGSHOJD_THINGS].map(([sort, x, z]) => [sort, x, z, 0.45]), ...GARDEN_PLAY_SHRUBS.map(({ x, z, wide }) => ['bush', x, z, wide * 0.4])].filter(([, x, z, r]) => roomAt([x, z]) < r);
check('No plaything and no bush of the playgrounds in Trädgårdsföreningen and on Kungshöjd is on a path', !inTheWay.length, inTheWay.map((v) => v.join(' ')).join('; ') || 'garden-play.js, kungshojd-play.js');
const side = ([ax, az], [bx, bz], [x, z]) => Math.sign((bx - ax) * (z - az) - (bz - az) * (x - ax));
const knotted = [...GARDEN_PLAY_GROUND, ...KUNGSHOJD_GROUND, ...GOLF_GROUND, ...RODA_STEN_GROUND, ...CAFE_GROUND, ...AVENYN_KERB, ...AVENYN_WALK].filter(([, ring]) => ring.some((a, i) => ring.some((c, j) => {
  const b = ring[(i + 1) % ring.length], d = ring[(j + 1) % ring.length];
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
})));
check('No floor drawn by hand crosses its own edge', !knotted.length, knotted.map(([floor, [[x, z]]]) => `${floor} at ${x}, ${z}`).join('; ') || 'all closed');
const tall = (x, z) => readLayer('canopy').rows[Math.floor((z + 3000) / 10)].h[Math.floor((x + 4200) / 10)] !== '0';
for (const [name, x, z] of [['by Eklandagatan', 1145, 1555], ['in Sanna', -3930, 2660], ['above Radiomotet', -3155, 3365]]) check(`There is a wood ${name}, with trees`, forest.woods.some((w) => on(10 * x, -10 * z, w)) && tall(x, z), 'trees.json, canopy.json');
// Trees behind the outlines of the woods, and a grove beside a building site that is not one itself (wood_edges.py).
check('No trees on the animals\' trodden ground in Slottsskogen', !tall(-1655, 2225) && !tall(-1582, 2169), 'BARE in wood_edges.py');
const grove = stems.filter(([x, z]) => Math.hypot(x - 1008, z - 1182) < 18).length;
check('The grove east of Götaplatsen stands', grove >= 15, `${grove} trees`);
for (const [name, x, z] of [['in the south', 1590.4, 2972.4], ['in the west', -3432.4, 449.6], ['in the east', 2100.4, 862.4]]) check(`A tree stands behind the edge of a wood ${name}`, stems.some(([a, b]) => Math.hypot(a - x, b - z) < 0.2), `${x}, ${z}`);
// A fence on the line of a park's wall stands on the wall (park_walls.py), not at its foot.
const spots = readLayer('park-walls').walls.filter((w) => w.f).flatMap(({ p }) => p.flatMap((_, i) => (i % 5 || i + 5 >= p.length ? [] : [[(p[i] + p[i + 5]) / 2, (p[i + 1] + p[i + 6]) / 2]])));
const alongside = spots.filter(([x, y]) => readLayer('park-fences').fences.some(({ p }) => p.some((_, i) => {
  if (i % 2 || i + 3 >= p.length) return false;
  const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], t = Math.min(1, Math.max(0, ((x - p[i]) * dx + (y - p[i + 1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p[i] + t * dx - x, p[i + 1] + t * dy - y) < 10;
})));
check('No fence stands at the foot of a wall that carries it', spots.length > 0 && !alongside.length, `${alongside.length} of ${spots.length}`);
// The basins in the wood by Skatås and the pond east of Rosendal (basins.py): water is drawn under the lawns, and lies on the ground as it is.
const { RIDING_GROUND } = await import('../src/yards/riding-ground.js'), { terrainField } = await import('../src/core/terrain-mesh.js'), { inflate } = await import('../src/core/unpack.js');
const bin = (name) => { const b = readFileSync(`public/data/${name}.bin`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const heights = terrainField(JSON.parse(readFileSync('public/data/terrain.json')), await bin('terrain'), await bin('terrain-fine')).heightAt;
const basins = readLayer('water').water.filter((w) => w.c === 'reflecting_pool' && w.r[0][0] > 40000).map((w) => flatToXZArray(w.r[0]));
let under = 0, steepest = 0;
for (const ring of basins) {
  const { minx, maxx, minz, maxz } = ringBounds(ring), all = [];
  for (let x = minx; x < maxx; x++) for (let z = minz; z < maxz; z++) if (pointInRing(x, z, ring)) { all.push(heights(x, z)); if (RIDING_GROUND.some(([, r]) => pointInRing(x, z, r.flat()))) under++; }
  steepest = Math.max(steepest, Math.max(...all) - Math.min(...all));
}
check('The basins by Skatås and the pond by Rosendal lie level, and no lawn covers them', basins.length === 6 && !under && steepest < 0.05, `${basins.length}, ${under} m2 covered, ${steepest.toFixed(2)} m`);
// The woods beyond the map are of the kind the photo shows (outer_woods.py, bits 6-7 of the ground): build_outskirts.py alone leaves all of them not known.
const land = new Uint8Array(await bin('outskirts')), line = land.indexOf(10), plan = JSON.parse(new TextDecoder().decode(land.subarray(0, line)));
const kindAt = (x, z) => land[line + 1 + 2 * plan.cols * plan.rows + Math.floor((z - plan.z0) / plan.pixel) * plan.width + Math.floor((x - plan.x0) / plan.pixel)];
for (const [name, x, z, sort] of [['west of the terraces in the south-west is pine', -4500, 4400, 3], ['by Delsjövägen is oak and birch', 4100, 700, 1], ['in Mölndal is not known', 500, 5700, 0]])
  check(`The wood ${name}`, (kindAt(x, z) & 7) === 1 && kindAt(x, z) >> 6 === sort, `${kindAt(x, z) >> 6}`);
// Woods that no map has, only the heights from space and the photo; and a clearing among them, a building site that those heights still show with trees.
for (const [name, x, z, wood] of [["by Kviberg's cemetery is one", 3000, -3940, true], ['by Säveån is one', 3564, -2664, true], ['on the hill at (3040, -2740) is one', 3040, -2740, true], ['at (-6160, -3150) is gone', -6160, -3150, false]])
  check(`The wood ${name}`, ((kindAt(x, z) & 7) === 1) === wood, `${kindAt(x, z) & 7}`);
// Between works and halls out there lies asphalt or lawn, as from space and on the photo, and rock on no garden's slope (far_yard_ground.py). build_outskirts.py alone makes gravel of it.
const plain = [[1430, -4150, 'grass'], [2042, -3240, 'paved'], [3460, 5805, 'paved'], [4740, -2575, 'paved'], [-3330, -3010, 'lawn'], [320, -3520, 'lawn'], [-5700, 1550, 'yard']];
for (const [x, z, what] of plain) check(`The ground at ${x}, ${z} is ${what}`, plan.kinds[kindAt(x, z) & 7] === what, plan.kinds[kindAt(x, z) & 7]);
// Slottsskogen's west (small_parks.py): one tree at the place, of that kind, and gravel on the ground.
const kindsAt = (x, z) => Object.entries(forest.trees).filter(([, l]) => l.some((v, i) => i % 2 === 0 && Math.hypot(v / 10 - x, l[i + 1] / 10 + z) < 1)).map(([k]) => k);
check('A Lombardy poplar stands on Azaleamattan', `${kindsAt(-1901.2, 2289.2)}` === 'poplar', `${kindsAt(-1901.2, 2289.2)}`);
for (const [x, z] of [[-1856, 2741], [-1883, 2756], [-1572, 2134], [-1535, 2176]]) check(`There is gravel at ${x}, ${z}`, landuse.some((l) => l.c === 'gravel' && on(10 * x, -10 * z, l)), 'landuse.json');
// Trädgårdsföreningen: no path runs through a hedge or a clipped cube of the rose garden, or over a round flower bed.
const gravelWays = readLayer('roads').segments.map((s) => ({ half: gardenPath(s) / 2, p: flatToXZArray(s.p) })).filter((w) => w.half);
/** m from x, z to the middle of the nearest path, or, drawn, to its side. */
const toPath = (x, z, drawn = false) => { let least = Infinity; for (const { half, p } of gravelWays) for (let i = 0; i + 3 < p.length; i += 2) least = Math.min(least, Math.sqrt(distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3])) - (drawn ? half : 0)); return least; };
const OPEN = 0.5; // m to each side of a path's middle that no leaf reaches into: a bike comes through
const clipped = roseGardenHedges(), crossed = clipped.filter(({ x, z, rot, len, wide }) => [-0.5, 0, 0.5].some((side) => Array.from({ length: 11 }, (_, k) => (k / 10 - 0.5) * len)
  .some((t) => toPath(x + Math.sin(rot) * t + Math.cos(rot) * side * wide, z + Math.cos(rot) * t - Math.sin(rot) * side * wide) < OPEN)));
check('No path runs through the hedges of the rose garden', gravelWays.length > 50 && clipped.length > 30 && !crossed.length, `${clipped.length}, ${crossed.map(({ x, z }) => `${x.toFixed(1)},${z.toFixed(1)}`)}`);
const surveyedHere = readLayer('park-hedges').hedges.filter((h) => { for (let i = 0; i < h.length; i += 2) if (clipped.some((r) => r.len > 1.5 && Math.abs((h[i] / 10 - r.x) * Math.cos(r.rot) + (h[i + 1] / 10 + r.z) * Math.sin(r.rot)) < 1.2 && Math.hypot(h[i] / 10 - r.x, h[i + 1] / 10 + r.z) < r.len / 2 + 1)) return true; return false; });
check('The small garden has its hedge once', !surveyedHere.length, `${surveyedHere.length} of the survey (GROWN in pipeline/cemetery_hedges.py)`);
const trodden = BEDS.filter(({ x, z, a }) => toPath(x, z, true) < a || !landuse.some((l) => l.c === 'grass' && on(10 * x, -10 * z, l)));
check('The flower beds lie on lawns, beside the paths', BEDS.length === 34 && !trodden.length, `${BEDS.length}, ${trodden.map(({ x, z }) => `${x.toFixed(1)},${z.toFixed(1)}`)}`);
const soils = landuse.filter((l) => l.c === 'flowerbed' && l.new && l.r[0][0] > 5400 && l.r[0][0] < 6300 && l.r[0][1] < -350 && l.r[0][1] > -1200).map((l) => flatToXZArray(l.r[0]));
const muddy = gravelWays.filter(({ p }) => p.some((_, i) => i % 2 === 0 && i + 3 < p.length && [0.25, 0.5, 0.75].some((k) => soils.some((s) => pointInRing(p[i] + (p[i + 2] - p[i]) * k, p[i + 1] + (p[i + 3] - p[i + 1]) * k, s)))));
check('The beds of the rose garden lie between its paths (garden_yard.py runs after small_parks.py)', soils.length > 30 && !muddy.length, `${soils.length} beds, ${muddy.map(({ p }) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`)}`);
// The boards west of Stora Teatern follow the ground, as the gravel under them does, on which bikes and people stand.
const { stageBoards, STAGE_GROUND: [[, , , gravel]] } = await import('../src/yards/teatern-stage.js');
const clear = stageBoards(heights).flatMap(({ p, q, top }) => [0, 0.25, 0.5, 0.75, 1].map((t) => top[0] + (top[1] - top[0]) * t - gravel / 10 - heights(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)));
check('The boards west of Stora Teatern lie 3 to 8 cm above the gravel', clear.length > 1000 && Math.min(...clear) > 0.03 && Math.max(...clear) < 0.08, `${Math.min(...clear).toFixed(3)} to ${Math.max(...clear).toFixed(3)} m`);
// Round Röda Sten's art hall one can get past everything: at least a metre between the hall, the painted wall, the containers, the ramps (which stand side by side) and the boulders.
const sides = (x, z, rot, long, wide) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const u = (i * long) / 2, v = (j * wide) / 2, c = Math.cos(rot), n = Math.sin(rot); return [x + u * c + v * n, z - u * n + v * c]; });
const hall = readLayer('buildings').buildings.find(({ n }) => n === 'Röda Sten Konsthall').r[0], ringOf = (flat) => { const xz = flatToXZArray(flat); return Array.from({ length: xz.length / 2 }, (_, i) => [xz[2 * i], xz[2 * i + 1]]); };
const outlines = [[ringOf(hall)], ...CONTAINERS.map((b) => [sides(...b)]), RAMPS.map((b) => sides(...b))].map((rings) => rings.flatMap((ring) => ring.flatMap((a, i) => { const b = ring[(i + 1) % ring.length]; return Array.from({ length: 40 }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / 40, a[1] + ((b[1] - a[1]) * k) / 40]); })));
const wallPoints = WALL.slice(1).flatMap((b, i) => Array.from({ length: 20 }, (_, k) => [WALL[i][0] + ((b[0] - WALL[i][0]) * k) / 20, WALL[i][1] + ((b[1] - WALL[i][1]) * k) / 20]));
const groups = [...outlines, wallPoints, BOULDERS], tight = groups.flatMap((a, i) => groups.slice(i + 1).map((b) => Math.min(...a.flatMap((p) => b.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1]))))));
check("What stands round Röda Sten's art hall leaves room to get past", BOULDERS.length === 53 && Math.min(...tight) > 1, `${groups.length} things, ${Math.min(...tight).toFixed(1)} m at the least`);
// The café at Trädgårdsföreningen's gate: guests get past the ends of the tables, and no pole and no trunk stands in one.
const benches = GATE_CAFE.long.map(([u, v]) => { const s = Math.sin(GATE_CAFE.along), c = Math.cos(GATE_CAFE.along); return { x: GATE_CAFE.at[0] - c * u + s * v, z: GATE_CAFE.at[1] + s * u + c * v, c, s }; });
const toBench = ([x, z]) => Math.min(...benches.map((b) => { const dx = x - b.x, dz = z - b.z; return Math.hypot(Math.max(0, Math.abs(dx * b.c - dz * b.s) - 1.05), Math.max(0, Math.abs(dx * b.s + dz * b.c) - 0.8)); }));
const [boxes, tentPoles, nearTrunk] = [FLOWER_BOXES, TENTS.flat(), stems].map((list) => list.reduce((least, p) => Math.min(least, toBench(p)), 99));
check("The tables at Trädgårdsföreningen's gate stand clear of boxes, tents and trees", boxes > 0.8 && tentPoles > 0.2 && nearTrunk > 0.4, `${boxes.toFixed(1)}, ${tentPoles.toFixed(1)} and ${nearTrunk.toFixed(1)} m`);
// The young trees east of the avenue at Stora Katrinelund and their rounds of bark are two lists: YOUNG in pipeline/small_parks.py, TREES in yards/katrinelund-yard.js.
const small = forest.trees.young, youngAt = []; for (let i = 0; i < small.length; i += 2) if (small[i] > 12860 && small[i] < 13010 && small[i + 1] < -3020 && small[i + 1] > -3430) youngAt.push([small[i] / 10, -small[i + 1] / 10]);
const lone = (a, b) => a.filter(([x, z]) => !b.some(([u, w]) => Math.hypot(x - u, z - w) < 0.3));
const unmatched = [...lone(youngAt, KATRINELUND_TREES), ...lone(KATRINELUND_TREES, youngAt)];
check('Every young tree at Stora Katrinelund has its round of bark', youngAt.length === 18 && !unmatched.length, `${youngAt.length} trees, ${unmatched.join(' ')}`);
// Hedges and bushes set out by hand stand on no fence or wall that is traced by hand (a line may begin with its height, so it has an odd length then).
const traced = Object.values(TRACED).flatMap((place) => Object.values(place).filter((v) => Array.isArray(v?.[0])).flat()).map((line) => (line.length % 2 ? line.slice(1) : line));
const onFence = PARKS_SHRUBS.filter(({ x, z }) => traced.some((l) => l.some((_, i) => i % 2 === 0 && i + 3 < l.length && distSqToSegment(10 * x, -10 * z, l[i], l[i + 1], l[i + 2], l[i + 3]) < 25)));
check('No planting in the parks stands on a traced fence or wall', traced.length > 50 && PARKS_SHRUBS.length > 50 && !onFence.length, `${traced.length} lines, ${PARKS_SHRUBS.length} plants, ${onFence.map(({ x, z }) => `${x.toFixed(1)},${z.toFixed(1)}`)}`);
process.exit(failed ? 1 : 0);
