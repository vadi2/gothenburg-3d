// The houses beyond the height grid of the city (public/data/far-houses.json): without a browser, in half a minute.
// Usage: node tests/far-houses.mjs
// run-all: 45 s, 1 GB
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import * as THREE from 'three';
import { createServer } from 'vite';

globalThis.location = { search: '' }; // passages.js reads the address
const { settleHeights } = await import('../src/buildings/classify.js');
const { extruder } = await import('../src/buildings/extrude.js');
const HOUSES = (await Promise.all(['eastern-estates', 'gamlestaden-north', 'kviberg-west', 'marieholm', 'kviberg', 'kortedala', 'utby', 'kviberg-tram', 'kvibergshusen', 'kortedala-north', 'bellevue'].map((name) => import(`../src/buildings/districts/${name}.js`)))).flatMap((d) => d.HOUSES);
const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' }); // terrain.js, which it imports, asks for import.meta.env
const { placeHouses, withHedges } = await vite.ssrLoadModule('/src/features/outskirts.js'), { read: unpack } = await vite.ssrLoadModule('/src/core/land-beyond.js');
const { inflate } = await import('../src/core/unpack.js');
const { distSqToSegment, flatToXZArray, pointInRing, ringBounds } = await import('../src/core/geo.js');
const { DECK, ROWS, WAYS, YARDS } = await import('../src/yards/far-yards-plan.js');
const { FLATS_DECKS, FLATS_ROWS } = await import('../src/yards/far-yards-flats.js');
const { DEALER_ROWS } = await import('../src/yards/far-yards-dealer.js');
const { SCHOOL_ROWS } = await import('../src/yards/far-yards-school.js');
const { TYNNERED_DECKS, TYNNERED_ROWS } = await import('../src/yards/far-yards-tynnered.js');
const { VARVET_ROWS } = await import('../src/yards/far-yards-nya-varvet.js');
const { HILL_DECKS, HILL_ROWS } = await import('../src/yards/far-yards-hill.js');
const { GRAVEL, KVIBERG_ROWS, WORKS_ROWS } = await import('../src/yards/kviberg-yards.js');
const { UTBY_ROWS } = await import('../src/yards/utby-yards.js');
const { BAYS } = await import('../src/yards/hospital-ways.js');
const kortedala = await import('../src/yards/kortedala-yards.js');
const { turnedWings, wingsAt } = await import('../src/buildings/wings.js');
const BRICK = (await Promise.all(['brick-estate', 'stabbetorget-south'].map((name) => import(`../src/buildings/districts/${name}.js`)))).flatMap((d) => d.HOUSES);
const { insetRing, orient, signedArea } = await import('../src/buildings/shapes.js'), { LOOKS } = await import('../src/buildings/suburbs.js');
const { lookSides } = await import('../src/buildings/attached.js');
const farSouth = await import('../src/yards/far-yards-south.js');
const { boxMiddle } = await import('../src/buildings/districts/settle.js');

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const edges = JSON.parse(readFileSync('public/data/plot-edges.json', 'utf8'));
const read = (name) => JSON.parse(readFileSync(`public/data/${name}.json`, 'utf8')).buildings;
const houses = read('far-houses'), near = ([x, z], [u, v]) => Math.hypot(x - u, z - v) < 2;

/** What may be at (x, z), in its order: `box` gives [minx, minz, maxx, maxz] of each. All against all took minutes. */
const byPlace = (list, box, size = 64) => {
  const cells = new Map(), none = [], cell = (i, j) => i * 100003 + j;
  for (const item of list) {
    const [i0, j0, i1, j1] = box(item).map((v) => Math.floor(v / size));
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = cell(i, j); if (cells.has(k)) cells.get(k).push(item); else cells.set(k, [item]); }
  }
  return (x, z) => cells.get(cell(Math.floor(x / size), Math.floor(z / size))) ?? none;
};
/** For byPlace: the box of a flat ring, and what is within 2.2 m of a point. */
const box = (ring) => { const { minx, minz, maxx, maxz } = ringBounds(ring); return [minx, minz, maxx, maxz]; };
const nearby = (list, spot) => byPlace(list, (item) => { const [x, z] = spot(item); return [x - 2.2, z - 2.2, x + 2.2, z + 2.2]; });

const middles = houses.map((b) => boxMiddle(b.r[0]));
const at = nearby(middles.keys(), (i) => middles[i]);
const lost = HOUSES.filter((h) => !at(...h).some((i) => near(middles[i], h)));
check(!lost.length, `each of the ${HOUSES.length} houses with a look of its own is there${lost.map((h) => ` ${h[0]},${h[1]}`)}`);
const same = houses.length - new Set(houses.map((b) => String(b.r[0]))).size;
check(!same, `none of them is there more than once (${same})`);
const outOfTown = middles.filter(([x, z]) => Math.hypot(x, z) > 12_000); // two in centimetres stood 54 km out, and the big map drew all the way there
check(!outOfTown.length, `none stands kilometres out of town${outOfTown.map((m) => ` ${m.map(Math.round)}`)}`);
const city = read('buildings').map((b) => boxMiddle(b.r[0])).filter(([x, z]) => x > 3600 || z > 4800 || z < -3400);
const atCity = nearby(city, (c) => c);
const twice = middles.filter((m) => atCity(...m).some((c) => near(m, c)));
check(!twice.length, `none of them stands in buildings.json as well${twice.map((m) => ` ${m}`)}`);
const TALLEST = [[5050.1, -2728.7, 45], [3762.75, 5459.05, 50], [-3553.8, 5876.4, 46.5], [-3251, 6312.9, 56]]; // m: the boiler house of the waste plant, surveyed: 44 m; the tower in Kvarnbyn, sixteen floors (docs/reference/molndal-centre.md); surveyed: the red tower on Mandolingatan, 46.3 m, and the hospital at Frölunda Torg, 55.9 m
const doubled = houses.filter((b, i) => b.c !== 'annexe' && at(...middles[i]).some((j) => j < i && houses[j].c !== 'annexe' && near(middles[j], middles[i]))); // on the line between two areas
check(!doubled.length, `no house stands there twice${doubled.map((b) => ` ${boxMiddle(b.r[0])}`)}`);
const odd = houses.filter((b) => !(b.h >= 18 && b.h < 10 * (TALLEST.find((t) => near(boxMiddle(b.r[0]), t))?.[2] ?? 44)));
check(!odd.length, `${houses.length} houses from 1.8 to 44 m high, but for ${TALLEST.length} known ones${odd.map((b) => ` ${boxMiddle(b.r[0])}: ${b.h}`)}`); // the tower at Kortedala torg: 43.8

// A place is what is asked for (in pipeline/far/ for western_villas.py, in pipeline/mapped/ for mapped_places.py), its houses, its real hedges if it was surveyed, and the ground here without plain boxes and hedges made up
const PIPELINE = process.env.PIPELINE ?? 'pipeline', PLACES = `${PIPELINE}/far/`, ASKED = [PLACES, `${PIPELINE}/mapped/`];
const asks = (dir) => existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json') && !f.endsWith('-houses.json')).map((f) => f.slice(0, -5)) : [], surveyed = asks(PLACES), places = ASKED.flatMap(asks);
// "standing": its houses are those of buildings.json, so it has no list of them, but the doors its paths lead to, each in the wall of a house there
const walls = read('buildings').map((b) => b.r[0]), inWall = ([x, z]) => walls.some((r) => r.some((_, i) => {
  if (i % 2) return false;
  const [ax, az, bx, bz] = [r[i] / 10, -r[i + 1] / 10, r[(i + 2) % r.length] / 10, -r[(i + 3) % r.length] / 10], [dx, dz] = [bx - ax, bz - az];
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(ax + dx * t - x, az + dz * t - z) < 0.7;
}));
const standing = places.filter((p) => existsSync(`${PIPELINE}/mapped/${p}.json`) && JSON.parse(readFileSync(`${PIPELINE}/mapped/${p}.json`, 'utf8')).standing);
const stray = standing.flatMap((p) => { const { doors, gates } = JSON.parse(readFileSync(`${PIPELINE}/mapped/doors/${p}.json`, 'utf8')), all = [...doors, ...gates]; return all.length ? all.filter((d) => !inWall(d)) : [p]; });
check(!stray.length, `${standing.length} of them pave round houses of buildings.json, and every door and gate they lead to is in a wall there${stray.map((d) => ` ${d}`)}`);
// Where the land ends, far_layers.py leaves out the small houses that reach over the edge and cuts the large ones
const outskirts = unpack(await inflate(Uint8Array.from(readFileSync('public/data/outskirts.bin')).buffer));
const { x0: landWest, z0: landNorth } = outskirts, landEast = landWest + (outskirts.cols - 1) * outskirts.cell, landSouth = landNorth + (outskirts.rows - 1) * outskirts.cell;
const reachesOver = (r, room = 0.3) => { const [minx, minz, maxx, maxz] = box(flatToXZArray(r)); return minx < landWest + room || minz < landNorth + room || maxx > landEast - room || maxz > landSouth - room; };
const hanging = houses.filter((b) => reachesOver(b.r[0], 0.29));
check(!hanging.length, `none of them reaches over the edge of the land${hanging.map((b) => ` ${boxMiddle(b.r[0])}`)}`);
const shapes = new Set(houses.map((b) => String(b.r[0]))), unfinished = places.filter((p) => {
  const list = `${PLACES}${p}-houses.json`, ground = `src/yards/far/${p}.js`;
  return (standing.includes(p) ? existsSync(list) : !existsSync(list) || !JSON.parse(readFileSync(list, 'utf8')).every((b) => shapes.has(String(b.r)) || reachesOver(b.r))) || (surveyed.includes(p) && !existsSync(`${PIPELINE}/far-hedges/${p}.json`)) || !existsSync(ground) || !/BUILT/.test(readFileSync(ground, 'utf8')) || !/HEDGED/.test(readFileSync(ground, 'utf8'));
});
check(!unfinished.length, `each of the ${places.length} places in ${ASKED.join(' and ')} has its houses in far-houses.json (or none, if they are in buildings.json), its real hedges, if surveyed, in pipeline/far-hedges/ and its boxes in src/yards/far/${unfinished.map((p) => ` ${p}`)}`);
const inLists = new Set([`${PIPELINE}/`, PLACES].flatMap((d) => existsSync(d) ? readdirSync(d).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(d + f, 'utf8'))).map((list) => list.buildings ?? list) : []).filter(Array.isArray).flat().filter((b) => b?.r).map((b) => String(b.r)));
const cutOnes = [...inLists].map((r) => r.split(',').map(Number)).filter((r) => reachesOver(r)).map((r) => box(flatToXZArray(r)));
const asked = places.flatMap((p) => JSON.parse(readFileSync(ASKED.map((d) => `${d}${p}.json`).find(existsSync), 'utf8')).boxes), stale = houses.filter((b) => { const [x, z] = boxMiddle(b.r[0]); return asked.some(([x0, z0, x1, z1]) => x > x0 + 3 && x < x1 - 3 && z > z0 + 3 && z < z1 - 3) && !inLists.has(String(b.r[0])) && !cutOnes.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1); });
check(!stale.length, `and no house stands there that is in none of the lists${stale.map((b) => ` ${boxMiddle(b.r[0])}`)}`);
const strip = { x0: 0, z0: 0, unit: 0.5, streets: 3, way: { kind: Uint8Array.of(11, 7, 11), count: Uint8Array.of(2, 3, 2), x: Uint16Array.of(20, 30, 20, 30, 40, 200, 210), z: Uint16Array.of(20, 20, 24, 24, 24, 20, 20) } };
const hedged = withHedges(strip, [[[12, 12], [14, 12]]], [[0, 0, 50, 50]]);
check(hedged.streets === 3 && String(hedged.way.kind) === '7,11,11' && String(hedged.way.count) === '3,2,2' && String(hedged.way.x) === '20,30,40,200,210,24,28' && strip.streets === 3, 'where the real hedges are known none is made up; streets and the hedges elsewhere stay');

// A ridge that turns with a house runs over its middle: from one bend to the next both long walls stand as far from it as the look says, all but a few where the wall has a small step
const wallAt = (ring, x, y, dx, dy) => Math.min(...ring.flatMap((px, i) => {
  if (i % 2) return [];
  const py = ring[i + 1], ex = ring[(i + 2) % ring.length] - px, ey = ring[(i + 3) % ring.length] - py, d = dx * ey - dy * ex, far = ((px - x) * ey - (py - y) * ex) / d, along = ((px - x) * dy - (py - y) * dx) / d;
  return far > 0 && along >= 0 && along <= 1 ? [far] : [];
}));
const brick = BRICK.map(([x, z, look]) => ({ x, z, look, ring: orient(houses.find((b) => near(boxMiddle(b.r[0]), [x, z])).r[0], true) }));
const bent = brick.filter(({ look }) => look.turn), slipped = bent.filter(({ ring, look }) => {
  const points = look.turn.slice(0, -1), half = look.turn.at(-1), wings = turnedWings(look.turn, look.pitch);
  return points.slice(1).some((p, i) => {
    const q = points[i], d = Math.hypot(p[0] - q[0], p[1] - q[1]), ax = (p[0] - q[0]) / d, ay = (p[1] - q[1]) / d, off = [];
    for (let s = i ? half : 1; s < d - (i < points.length - 2 ? half : 1); s++) for (const side of [-1, 1]) off.push(Math.abs(wallAt(ring, q[0] + ax * s, q[1] + ay * s, -ay * side, ax * side) - half));
    // at a free end the roof reaches the gable all the way across, wingsAt() allows 0.7 m, and does not run far past it
    const short = [i === 0 && [p, q, -ax, -ay], i === points.length - 2 && [q, p, ax, ay]].filter(Boolean).some(([from, end, ux, uy]) => {
      const past = [-0.7, -0.35, 0, 0.35, 0.7].map((v) => wallAt(ring, end[0] - ux * 2 - uy * v * half, end[1] - uy * 2 + ux * v * half, ux, uy) - 2).filter(Number.isFinite); // none where a slanting or stepped gable ends before that
      return past.length < 3 || !past.every((v) => v < 0.7) || Math.max(...past) < -1;
    });
    return short || off.filter((v) => v > 0.6).length > off.length / 5 || (!off.length && d > 5) || Math.abs(wingsAt(wings, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2) - half * look.pitch) > 0.05;
  });
});
check(bent.length > 15 && !slipped.length, `the ridges of ${bent.length} bent houses run over their middle${slipped.map((h) => ` ${h.x},${h.z}`)}`);
const bare = brick.filter(({ ring, look }) => !insetRing(ring, -0.45) || [look.balcony ?? []].flat().some((row) => !lookSides(ring, row).sides.length));
check(!bare.length, `the ${brick.length} brick houses have eaves, and balconies on each side that should have them${bare.map((h) => ` ${h.x},${h.z}`)}`);

settleHeights({ stats: {} }, houses);
const wrong = HOUSES.filter((h) => h[4] && houses.find((b) => near(boxMiddle(b.r[0]), h))?.h !== h[3]);
check(!wrong.length && HOUSES.some((h) => h[4]), `heights set by hand are kept${wrong.map((h) => ` ${h[0]},${h[1]}`)}`);

// The boxes that outskirts.js still sets down: none may stand in one of these houses
const rings = houses.map((b) => flatToXZArray(b.r[0])).map((ring) => {
  const xs = ring.filter((_, i) => !(i % 2)), zs = ring.filter((_, i) => i % 2);
  return { ring, kind: 'building', minx: Math.min(...xs), maxx: Math.max(...xs), minz: Math.min(...zs), maxz: Math.max(...zs) };
});
const housesAt = byPlace(rings, (c) => [c.minx, c.minz, c.maxx, c.maxz]);
const inside = (x, z) => housesAt(x, z).find((c) => x > c.minx && x < c.maxx && z > c.minz && z < c.maxz && pointInRing(x, z, c.ring)) ?? null;
const cell = { flat: [], pitched: [], tanks: [] };
const [west, south, east, north] = JSON.parse(readFileSync('public/data/meta.json', 'utf8')).extent_m;
const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));
await placeHouses({ blockedAt: inside }, outskirts, () => cell, out, () => {});
const boxes = Object.values(cell).flat(), left = boxes.filter(([x, z, long, , , , turn, short]) => {
  let hit = 0;
  for (let u = -0.45; u < 0.5; u += 0.1) for (let v = -0.45; v < 0.5; v += 0.1) hit += !!inside(x + Math.cos(turn) * u * long + Math.sin(turn) * v * short, z - Math.sin(turn) * u * long + Math.cos(turn) * v * short);
  return hit >= 5; // of 100 points
});
check(boxes.length > 1000 && !left.length, `none of the ${boxes.length} boxes round them reaches into one${left.map((b) => ` ${b.slice(0, 2).map(Math.round)}`)}`);

// Garages and sheds: each with a gate or a door, none with the windows of a hall, and those whose drive the photo shows open towards that
const { openStores, garageLanes } = await import('../src/buildings/open-stores.js'), { GARAGE_DOORS, PLAIN, SHED_DOOR } = await import('../src/buildings/styles.js');
for (const b of houses) if (b.way !== undefined) b.lane = [Math.cos(b.way * Math.PI / 180), Math.sin(b.way * Math.PI / 180)]; // as eastern-estates.js does
openStores(houses);
const known = new Map(houses.filter((b) => b.lane).map((b) => [b, String(b.lane)]));
garageLanes(houses, [], [[[-1e5, 0], [1e5, 0]]], [[[[5000, -300], [5010, -300], [5010, -290], [5000, -290]]]]);
check(known.size > 2000 && [...known].every(([b, lane]) => String(b.lane) === lane), `the ${known.size} garages whose drive is known keep it`);
const yardGarage = { c: 'garage', r: [[50150, 2950, 50200, 2950, 50200, 2900, 50150, 2900]] }; // east of that yard
garageLanes([yardGarage], [], [], [[[[5000, -300], [5010, -300], [5010, -290], [5000, -290]]]]);
const backGarage = { c: 'garage', r: [[50000, 2920, 50060, 2920, 50060, 2901, 50000, 2901]] }; // in it, at its southern edge
garageLanes([backGarage], [], [], [[[[4999.5, -330], [5006.5, -330], [5006.5, -289.8], [4999.5, -289.8]]]]);
check(yardGarage.lane?.[0] < -1 && Math.abs(yardGarage.lane[1]) < 1 && backGarage.lane?.[1] > 1, `one beside a yard opens towards it (${yardGarage.lane}), one at the back of a yard to its middle (${backGarage.lane})`);
const doored = (b) => extruder.build({ THREE, heightAt: () => 0 }, [b], new Map()).tiles.some(({ aFac: F }) => Array.from({ length: F.length / 4 }, (_, i) => 4 * i).some((i) => (F[i] & 15) === PLAIN && (F[i + 2] === GARAGE_DOORS || F[i + 2] === SHED_DOOR)));
const stores = houses.filter((b) => b.h < 60 && ['garage', 'garages', 'shed', 'annexe'].includes(b.c) && Math.abs(signedArea(b.r[0])) < 1e5), plain = (b) => !LOOKS[b.look] || LOOKS[b.look].style === PLAIN;
const slender = (r) => r.every((v, i) => Math.hypot(v - r[(i + 2) % r.length], r[(i + 1) % r.length] - r[(i + 3) % r.length]) < 24 || i % 2); // a round one, whose walls are all too short for a gate
const doorless = stores.filter((b) => !slender(b.r[0]) && !(b.c === 'annexe' && !b.look) && (plain(b) ? !LOOKS[b.look]?.art : b.c.startsWith('garage') && !LOOKS[b.look].blind) && !doored(b));
check(stores.length > 5000 && !doorless.length, `none of the ${stores.length} garages and sheds is bare on all sides or has the windows of a hall${doorless.map((b) => ` ${boxMiddle(b.r[0])} ${b.c} ${b.look}`)}`);
// One look with a fault takes only its own houses with it
const { withoutWrong } = await import('../src/buildings/without-wrong.js'), three = [3, 700, 701];
const rest = withoutWrong(Array.from({ length: 1000 }, (_, i) => i), (list) => { if (list.some((i) => three.includes(i))) throw new Error('no such colour'); return list.length; });
check(rest.built === 997 && rest.wrong.length === 3 && !rest.houses.some((i) => three.includes(i)), `of 1000 houses with 3 that cannot be built the others are there (${rest.built})`);

const { tiles, stacks } = extruder.build({ THREE, heightAt: () => 0 }, houses, new Map());
check(tiles.length > 5 && tiles.every((t) => t.position.every(Number.isFinite)), `${tiles.length} pieces of walls and roofs, every corner somewhere`);
check(stacks.length > 1000, 'balconies on the long houses');
// The car parks between them, far-yards-plan.js: bays on their asphalt, none reaching into a house or over another one
const baysOf = (rows) => rows.flatMap(([x0, z0, x1, z1, n, turn], row) => Array.from({ length: n }, (_, k) => ({ row, x: x0 + ((x1 - x0) * k) / (n - 1 || 1), z: z0 + ((z1 - z0) * k) / (n - 1 || 1), ax: Math.cos((turn * Math.PI) / 180), az: -Math.sin((turn * Math.PI) / 180) })));
const ENDS = [-2.3, 2.3]; // m from the middle of a bay
const strays = (bays, yards, inHouse) => {
  const yardsAt = byPlace(yards.map(([ring]) => ring.flat()), box), baysAt = nearby(bays.keys(), (i) => [bays[i].x, bays[i].z]);
  return [
    ...bays.filter(({ x, z, ax, az }) => !yardsAt(x, z).some((ring) => pointInRing(x, z, ring)) || [0, ...ENDS].some((d) => inHouse(x + ax * d, z + az * d))),
    ...bays.filter((a, i) => baysAt(a.x, a.z).some((j) => j > i && Math.hypot(a.x - bays[j].x, a.z - bays[j].z) < 2.2)),
  ].map((b) => ` row ${b.row}: ${Math.round(b.x)},${Math.round(b.z)}`);
};
const sidesOf = (ring) => ring.map((p, i) => [p, ring[(i + 1) % ring.length]]);
const leftOf = ([[ax, az], [bx, bz]], [x, z]) => (bx - ax) * (z - az) - (bz - az) * (x - ax) > 0, crosses = (p, q) => leftOf(p, q[0]) !== leftOf(p, q[1]) && leftOf(q, p[0]) !== leftOf(q, p[1]);
const walled = WAYS.filter((way) => way.some((ring) => sidesOf(ring).some(([[x, z], [u, v]]) => { const n = Math.ceil(Math.hypot(u - x, v - z)); return Array.from({ length: n }, (_, k) => k / n).some((t) => inside(x + (u - x) * t, z + (v - z) * t)); }))); // every metre of their edges
const twisted = WAYS.filter((way) => way.some((ring) => { const sides = sidesOf(ring); return sides.some((p, i) => sides.some((q, j) => j > i + 1 && !(i === 0 && j === sides.length - 1) && crosses(p, q))); }));
check(WAYS.length > 40 && !walled.length, `none of the ${WAYS.length} walks, lanes and places at Spåntorget, Robertshöjd, the hospital and Stabbegatan reaches into a house${walled.map(([[p]]) => ` ${p.map(Math.round)}`)}`);
check(!twisted.length, `and none of their outlines crosses itself${twisted.map(([[p]]) => ` ${p.map(Math.round)}`)}`);
const middle = baysOf([...ROWS, ...KVIBERG_ROWS, ...BAYS, ...UTBY_ROWS]), off = strays(middle, [...YARDS, ...GRAVEL], inside);
check(middle.length > 600 && !off.length, `${middle.length} bays on their car parks${off}`);
const tight = [...ROWS, ...BAYS, ...UTBY_ROWS, ...farSouth.ROWS, ...FLATS_ROWS, ...HILL_ROWS, ...DEALER_ROWS, ...VARVET_ROWS, ...SCHOOL_ROWS, ...TYNNERED_ROWS].filter(([x0, z0, x1, z1, n, turn]) => { const a = (turn * Math.PI) / 180, px = (x1 - x0) / (n - 1), pz = (z1 - z0) / (n - 1), wide = Math.abs(px * Math.sin(a) + pz * Math.cos(a)); return wide < 1 ? Math.hypot(px, pz) < 5.4 : wide < 2; });
check(!tight.length, `room for a car in every bay${tight.map((r) => ` ${r[0]},${r[1]}`)}`);
const decks = [DECK, ...FLATS_DECKS, ...HILL_DECKS, ...TYNNERED_DECKS], roofless = decks.filter(({ ring }) => !ring.every(([x, z]) => houses.some((b) => b.c === 'parking' && b.r[0].some((v, i) => i % 2 === 0 && Math.hypot(v / 10 - x, b.r[0][i + 1] / 10 + z) < 0.2))));
const onDecks = decks.map(({ rows }) => baysOf(rows)), offDeck = decks.flatMap(({ ring }, i) => onDecks[i].filter(({ x, z, ax, az }) => ![-2.7, 2.7].every((d) => pointInRing(x + ax * d, z + az * d, ring.flat()))));
check(decks.length > 3 && onDecks[0].length > 100 && onDecks.every((bays, i) => bays.length > (HILL_DECKS.includes(decks[i]) ? 30 : 40)) && !offDeck.length && !roofless.length, `${onDecks.flat().length} bays on ${decks.length} parking decks from end to end, each with the outline of its house${offDeck.map((b) => ` ${Math.round(b.x)},${Math.round(b.z)}`)}${roofless.map(({ ring }) => ` ${ring[0]}`)}`);
// Those at Högsbo hospital and south of it, and at Nya Varvet, far-yards-south.js, among the houses of buildings.json and far-houses.json and the streets of outskirts.bin
const southern = [...read('buildings'), ...houses].map((b) => b.r[0]).filter((r) => r[1] < -44000 || (r[0] < -43000 && r[1] < -24500 && r[1] > -27000)).map(flatToXZArray), bays = baysOf([...farSouth.ROWS, ...FLATS_ROWS, ...HILL_ROWS, ...DEALER_ROWS, ...VARVET_ROWS, ...SCHOOL_ROWS, ...TYNNERED_ROWS]), lanes = [];
const { way, widths, unit } = outskirts;
for (let s = 0, first = 0; s < outskirts.streets; first += way.count[s++]) {
  const kind = way.kind[s] & 15, at = (i) => [outskirts.x0 + way.x[first + i] * unit, outskirts.z0 + way.z[first + i] * unit];
  if (kind < 10) for (let i = 1; i < way.count[s]; i++) lanes.push([...at(i - 1), ...at(i), widths[kind] / 2]); // from 10 on: paths, hedges and beds
}
const astray = strays(bays, farSouth.YARDS, (x, z) => southern.some((ring) => pointInRing(x, z, ring)));
check(southern.length > 100 && bays.length > 700 && !astray.length, `${bays.length} bays on the car parks in the south${astray}`);
/** Those bays that reach more than 0.3 m over the edge of their asphalt. */
const overEdge = (list, yards) => {
  const edges = yards.flatMap((rings) => rings.flatMap((ring) => ring.map((p, i) => [...p, ...ring[(i + 1) % ring.length]])));
  const yardsAt = byPlace(yards.map((rings) => rings.map((ring) => ring.flat())), ([ring]) => box(ring));
  const edgesAt = byPlace(edges, ([x0, z0, x1, z1]) => [Math.min(x0, x1) - 0.3, Math.min(z0, z1) - 0.3, Math.max(x0, x1) + 0.3, Math.max(z0, z1) + 0.3]);
  const paved = (x, z) => yardsAt(x, z).some(([ring, ...holes]) => pointInRing(x, z, ring) && !holes.some((h) => pointInRing(x, z, h))) || edgesAt(x, z).some((e) => distSqToSegment(x, z, ...e) < 0.3 ** 2);
  return list.filter(({ x, z, ax, az }) => ENDS.some((d) => !paved(x + ax * d, z + az * d))).map((b) => ` row ${b.row}: ${Math.round(b.x)},${Math.round(b.z)}`);
};
const over = overEdge(bays, farSouth.YARDS);
check(!over.length, `none of them more than 0.3 m over the edge of its asphalt${over}`);
const lanesAt = byPlace(lanes, ([x0, z0, x1, z1, half]) => { const m = Math.max(half, 0.5); return [Math.min(x0, x1) - m, Math.min(z0, z1) - m, Math.max(x0, x1) + m, Math.max(z0, z1) + m]; });
const inStreet = (list, most = 0.5) => list.filter(({ x, z, ax, az }) => ENDS.some((d) => lanesAt(x + ax * d, z + az * d).some(([x0, z0, x1, z1, half]) => distSqToSegment(x + ax * d, z + az * d, x0, z0, x1, z1) < (half - most) ** 2))).map((b) => ` row ${b.row}: ${Math.round(b.x)},${Math.round(b.z)}`);
const inLane = inStreet(bays);
check(lanes.length > 1000 && !inLane.length, `none of them more than half a metre in a street${inLane}`);
// Those at Kortedala and north of the barracks, kortedala-yards.js
const upNorth = baysOf([...kortedala.ROWS, ...kortedala.TOWER_ROWS]), beside = strays(upNorth, kortedala.YARDS, inside);
check(upNorth.length > 400 && !beside.length, `${upNorth.length} bays on the car parks of Kortedala${beside}`);
const outside = overEdge(upNorth, kortedala.YARDS);
check(!outside.length, `none of those more than 0.3 m over the edge of its asphalt${outside}`);
const crossing = inStreet(upNorth);
check(!crossing.length, `none of those more than half a metre in a street${crossing}`);
// The allotment garden in the wood east of it, kortedala-allotments.js, and with it Järnbrott's, jarnbrott-allotments.js
const { FIELDS: jarnbrottFields } = await import('../src/yards/jarnbrott-allotments.js'), garden = await import('../src/yards/kortedala-allotments.js'), { CROPS } = await import('../src/yards/allotments.js'), grown = Object.fromEntries([...CROPS, 'greenhouse', 'shed', 'collars', 'table', 'compost', 'barrel'].map((k) => [k, []])), dug = garden.placeFarAllotments(grown);
const planted = Object.entries(grown).flatMap(([kind, list]) => list.map((o) => ({ kind, ...o }))), ways = [...garden.GARDEN_GRAVEL.map((r) => r.flat()), ...garden.GARDEN_YARDS.map(([r]) => r.flat())];
const misplaced = planted.filter(({ x, z }) => inside(x, z) || ways.some((r) => pointInRing(x, z, r)) || ![...garden.FIELDS, ...jarnbrottFields].some((r) => pointInRing(x, z, r.flat()))), stands = baysOf(garden.GARDEN_ROWS);
check(dug.length > 60 && planted.length > 400 && !misplaced.length, `${dug.length} plots with ${planted.length} beds, greenhouses and so on in the allotments of Kortedala and Järnbrott, none in a hut or on a path${misplaced.map((o) => ` ${o.kind} ${Math.round(o.x)},${Math.round(o.z)}`)}`);
check(![...strays(stands, garden.GARDEN_YARDS, inside), ...overEdge(stands, garden.GARDEN_YARDS)].length, 'and the four cars there stand on their asphalt');
// The pitches, car parks and school yards at Kviberg, kviberg-grounds.js
const grounds = await import('../src/yards/kviberg-grounds.js'), byPitch = baysOf(grounds.GROUND_ROWS), unpaved = [...strays(byPitch, grounds.GROUND_YARDS, inside), ...overEdge(byPitch, grounds.GROUND_YARDS), ...inStreet(byPitch)];
check(byPitch.length > 500 && !unpaved.length, `${byPitch.length} bays beside the pitches at Kviberg, on their asphalt, in no house and no street${unpaved}`);
const shut = [...grounds.GROUND_THINGS, ...grounds.GROUND_PLAY.map(([, ...at]) => at)].filter(([x, z]) => inside(x, z) || lanes.some(([x0, z0, x1, z1, half]) => distSqToSegment(x, z, x0, z0, x1, z1) < half ** 2));
check(grounds.GROUND_THINGS.length > 500 && !shut.length, `goals, fences, masts, nets and what one plays on there stand in no house and no street${shut.map(([x, z]) => ` ${Math.round(x)},${Math.round(z)}`)}`);
const square = kortedala.SQUARE_DECK, level = baysOf(square.rows), rim = square.ring.flat();
check(level.length > 40 && level.every(({ x, z, ax, az }) => ENDS.every((d) => pointInRing(x + ax * d, z + az * d, rim))) && square.ring.every(([x, z]) => houses.some((b) => b.c === 'parking' && b.r[0].some((v, i) => i % 2 === 0 && Math.hypot(v / 10 - x, b.r[0][i + 1] / 10 + z) < 0.2))), `${level.length} bays on the deck beside the square from end to end, which has the outline of its house`);
// Those in the works' yards by the river, kviberg-yards.js
const works = baysOf(WORKS_ROWS), amiss = [...strays(works, YARDS, inside), ...overEdge(works, YARDS), ...inStreet(works)];
check(works.length > 90 && !amiss.length, `${works.length} bays in the works' yards by the river, on their asphalt, in no house and no street${amiss}`);
// Of Backa's two places and Eklanda: what the check of every place at the end does not look at
const northern = byPlace([...read('buildings').filter((b) => b.r[0][1] > 34000), ...houses].map((b) => flatToXZArray(b.r[0])), box), covered = (x, z) => northern(x, z).some((ring) => pointInRing(x, z, ring));
const touches = (ring, hit) => ring.some(([x, z], i) => { const [u, v] = ring[(i + 1) % ring.length], n = Math.ceil(Math.hypot(u - x, v - z)); return Array.from({ length: n }, (_, k) => k / n).some((t) => hit(x + (u - x) * t, z + (v - z) * t)); }); // every metre of its edge
const schools = await import('../src/yards/far/backa-schools.js'), offGround = schools.PLAY.filter(([, x, z]) => covered(x, z) || !schools.COURTS.some(([, ring]) => pointInRing(x, z, ring.flat())));
check(!offGround.length, `the ${schools.PLAY.length} toys round Backa's schools stand on their ground${offGround.map((p) => ` ${p.slice(0, 3)}`)}`);
for (const [place, courts] of [['backa', 20], ['sagengatan', 20], ['eklanda', 9]]) { // and more courts than that
  const { COURTS, PLAY } = await import(`../src/yards/far/${place}.js`);
  const loose = PLAY.filter(([, x, z]) => covered(x, z) || !COURTS.some(([, ring]) => pointInRing(x, z, ring.flat())));
  check(PLAY.length > 10 && !loose.length, `the ${PLAY.length} swings and climbing frames of ${place} stand on their sand${loose.map((p) => ` ${p.slice(0, 3)}`)}`);
  const indoors = COURTS.filter(([, ring]) => touches(ring, covered));
  check(COURTS.length > courts && !indoors.length, `none of its ${COURTS.length} walks, playgrounds and pitches runs into a house${indoors.map(([, [p]]) => ` ${p.map(Math.round)}`)}`);
}
// Those of the places that have a file of their own, src/yards/far/<place>.js
const { far } = await vite.ssrLoadModule('/src/yards/far.js'), laid = await vite.ssrLoadModule('/src/features/far-yards.js');
const everyHouse = [...read('buildings'), ...houses].map((b) => ({ deck: b.c === 'parking', xz: flatToXZArray(b.r[0]), ...ringBounds(flatToXZArray(b.r[0])) }));
const everyAt = byPlace(everyHouse, (h) => box(h.xz)), inHouse = (x, z) => everyAt(x, z).some((h) => x > h.minx && x < h.maxx && z > h.minz && z < h.maxz && pointInRing(x, z, h.xz));
const ground = [...laid.YARDS, ...laid.STRIPS, ...laid.GRAVEL, ...[...laid.COURTS, ...laid.PAVED].map(([, ...rings]) => rings)];
const unread = laid.COURTS.filter(([colour]) => !/^#[0-9a-f]{6}$/.test(colour)).map(([colour]) => ` ${colour}`);
check(!unread.length, `the colour of each of the ${laid.COURTS.length} courts can be read, as it says which photographed ground lies there (court-photos.js)${unread}`);
const { BESIDE } = await vite.ssrLoadModule('/src/features/pitches.js'), { pitches } = JSON.parse(readFileSync('public/data/pitches.json'));
const afar = pitches.filter((p) => p[8] === 1).map((p) => [p[0] / 10, -p[1] / 10]), drawn = [...laid.COURTS, ...BESIDE.filter(([surface, ring]) => surface !== 'roughgrass' && ring)].map(([, ring]) => ring.flat());
const coveredTwice = afar.filter(([x, z]) => drawn.some((ring) => pointInRing(x, z, ring)));
check(afar.length > 150 && !coveredTwice.length, `none of the ${afar.length} pitches laid 1 dm above the ground, most of them by far_pitches.py, lies on a court that is drawn already${coveredTwice.map((p) => ` ${p}`)}`);
const kerbs = far('KERBS').map(([x0, z0, x1, z1, n]) => [x0, z0, x1, z1, n, (Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI]); // one behind the other: along their row
const own = baysOf([...far('ROWS'), ...kerbs]), older = baysOf([...ROWS, ...farSouth.ROWS, ...FLATS_ROWS, ...HILL_ROWS, ...DEALER_ROWS, ...kortedala.ROWS, ...kortedala.TOWER_ROWS, ...KVIBERG_ROWS, ...WORKS_ROWS, ...VARVET_ROWS, ...SCHOOL_ROWS, ...TYNNERED_ROWS, ...BAYS, ...UTBY_ROWS]);
const sides = kerbs.flatMap((row) => baysOf([row])).flatMap((b) => [-0.9, 0.9].map((d) => ({ ...b, x: b.x - b.az * d, z: b.z + b.ax * d })));
const olderAt = nearby(older, ({ x, z }) => [x, z]);
const parkedTwice = own.filter((a) => olderAt(a.x, a.z).some((b) => Math.hypot(a.x - b.x, a.z - b.z) < 2.2)).map((b) => ` twice: ${Math.round(b.x)},${Math.round(b.z)}`);
const narrow = (rows) => rows.filter(([x0, z0, x1, z1, n, turn]) => { const a = (turn * Math.PI) / 180, px = (x1 - x0) / (n - 1), pz = (z1 - z0) / (n - 1), wide = Math.abs(px * Math.sin(a) + pz * Math.cos(a)); return wide < 1 ? Math.hypot(px, pz) < 5.4 : wide < 2; }).map((r) => ` narrow: ${r[0]},${r[1]}`);
const badly = [...strays(own, ground, inHouse), ...overEdge(own, ground), ...inStreet(own), ...inStreet(sides, 0.4), ...parkedTwice, ...narrow([...far('ROWS'), ...kerbs])];
check(kerbs.length > 30 && !badly.length, `${own.length} bays and places at the kerb of the places with a file of their own, with room for a car, on their asphalt, slabs or gravel, in no house and no street${badly}`);
// The allotments in those files: PLOTS, planted by placeFarAllotments as Kortedala's are
const beds = Object.fromEntries(Object.keys(grown).map((k) => [k, []])), plots = garden.placeFarAllotments(beds, far('PLOTS')), asphalt = [...laid.YARDS, ...laid.GRAVEL].map((rings) => rings.map((r) => r.flat())), sealed = (x, z) => asphalt.some(([rim, ...holes]) => pointInRing(x, z, rim) && !holes.some((h) => pointInRing(x, z, h)));
const holds = (p, x, z) => { const c = Math.cos(p.rot), s = Math.sin(p.rot), dx = x - p.x, dz = z - p.z; return Math.abs(c * dx - s * dz) < p.a && Math.abs(s * dx + c * dz) < p.b; };
const inPlots = Object.values(beds).flat(), walks = JSON.parse(readFileSync('public/data/roads.json', 'utf8')).segments.flatMap(({ p, w = 20 }) => p.slice(3).flatMap((_, i) => (i % 2 ? [] : [[p[i] / 10, -p[i + 1] / 10, p[i + 2] / 10, -p[i + 3] / 10, w / 20]])));
const walksAt = byPlace(walks, ([x0, z0, x1, z1, half]) => [Math.min(x0, x1) - half, Math.min(z0, z1) - half, Math.max(x0, x1) + half, Math.max(z0, z1) + half]), onWay = (x, z) => walksAt(x, z).some(([x0, z0, x1, z1, half]) => distSqToSegment(x, z, x0, z0, x1, z1) < half ** 2);
const misplanted = inPlots.filter(({ x, z }) => inHouse(x, z) || onWay(x, z) || sealed(x, z) || plots.filter((p) => holds(p, x, z)).length > 1);
check(plots.length > 15 && inPlots.length > 100 && !misplanted.length, `${plots.length} plots of allotments with ${inPlots.length} beds, huts and barrels: in no house, on no path or asphalt and not in each other${misplanted.map(({ x, z }) => ` ${Math.round(x)},${Math.round(z)}`)}`);
// What T57's looks and yards need beyond that: a house for each look, green inside its asphalt, and nothing in a wall
for (const file of ['backa-works', 'backa-river']) {
  const { settle, HOUSES, ROOFS = new Map() } = await import(`../src/buildings/districts/${file}.js`);
  const want = HOUSES.length + ROOFS.size, found = settle(read('buildings'));
  check(found === want, `each of the ${want} looks of ${file} has its house, ${found} do`);
}
for (const [file, least] of [['backa-works', 800], ['backa-river', 200]]) {
  const { ROWS: rows, YARDS: yards, BLOCKS: blocks } = await import(`../src/yards/far/${file}.js`), bays = baysOf(rows).length;
  check(bays > least, `${bays} bays in ${file}`);
  const across = yards.filter(([ring, ...holes]) => holes.some((h) => h.some((p) => !pointInRing(...p, ring.flat())) || sidesOf(h).some((p) => sidesOf(ring).some((q) => crosses(p, q)))));
  check(!across.length, `every green spot lies inside its asphalt${across.map(([[p]]) => ` ${p}`)}`);
  const inWall = blocks.filter(([x, z, long, wide, , turned]) => { const a = (turned * Math.PI) / 180, [u, v] = [Math.cos(a), -Math.sin(a)]; return [-0.48, 0, 0.48].some((k) => [-0.45, 0.45].some((q) => inHouse(x + u * long * k - v * wide * q, z + v * long * k + u * wide * q))); });
  check(!inWall.length, `nothing on the ground stands in a wall${inWall.map(([x, z]) => ` ${Math.round(x)},${Math.round(z)}`)}`);
}
const trailers = far('TRAILERS'), wrongTrailers = trailers.filter(([x0, z0, x1, z1], i) => {
  const l = Math.hypot(x1 - x0, z1 - z0), [u, v] = [(x1 - x0) / l, (z1 - z0) / l], [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2];
  return Math.abs(l - 13.6) > 0.2 || [-6.8, 0, 6.8].some((k) => [-1.25, 1.25].some((q) => inHouse(x + u * k - v * q, z + v * k + u * q))) || trailers.some(([a, b, c, d], j) => j > i && Math.hypot((a + c) / 2 - x, (b + d) / 2 - z) < 2.8);
});
check(trailers.length > 25 && !wrongTrailers.length, `${trailers.length} trailers without a lorry, 13.6 m long, in no house and not in each other${wrongTrailers.map(([x, z]) => ` ${Math.round(x)},${Math.round(z)}`)}`);
// The bridges and pipes at the car works, works-bridges.js
const { BRIDGES, FRONTS, SHAFTS } = await import('../src/yards/works-bridges.js');
const loose = BRIDGES.flatMap((bridge) => [bridge.line[0], bridge.line.at(-1)].filter(([x, z]) => !inside(x, z) && !SHAFTS.some(([a, b, long, wide]) => Math.abs(x - a) < long / 2 && Math.abs(z - b) < wide / 2)
  && !BRIDGES.some((other) => other !== bridge && other.line.some(([a, b], i) => i && distSqToSegment(x, z, ...other.line[i - 1].slice(0, 2), a, b) < 0.01))));
check(BRIDGES.length > 8 && !loose.length, `both ends of ${BRIDGES.length} bridges lie in a hall, on the ground or on another bridge${loose.map(([x, z]) => ` ${x},${z}`)}`);
const footed = BRIDGES.flatMap(({ line, wide }) => line.filter(([x, z, , leg = 1], i) => {
  const [a, b] = [line[Math.max(i - 1, 0)], line[Math.min(i + 1, line.length - 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return leg && [-0.5, 0.5].some((s) => inside(x - v * wide * s, z + u * wide * s));
}));
check(!footed.length, `none of their legs stands in a house${footed.map(([x, z]) => ` ${x},${z}`)}`);
const misfits = FRONTS.flatMap(([, walls]) => walls).filter(([x0, z0, x1, z1]) => { const l = Math.hypot(x1 - x0, z1 - z0), [x, z, u, v] = [(x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / l, (z1 - z0) / l]; return !inside(x + v * 0.3, z - u * 0.3) || inside(x - v * 0.3, z + u * 0.3); });
check(FRONTS.length > 60 && !misfits.length, `the gates and windows of ${FRONTS.length} halls there are on their walls and look outward${misfits.map(([x, z]) => ` ${x},${z}`)}`);
// Walls that the slope would hide, uphill.js: on a hillside that rises 7 m under a house of 10 m
const { clearTheSlope } = await import('../src/buildings/uphill.js'), onSlope = (c, h, more) => ({ r: [[0, 0, 100, 0, 100, 100, 0, 100]], c, h, ...more });
const slope = [onSlope('detached', 39), onSlope('garage', 28), onSlope('detached', 90), onSlope('detached', 18), onSlope('parking', 22), onSlope('detached', 39, { floor: 3 }), onSlope(null, 28), onSlope('retail', 55, { r: [[0, 0, 100, 0, 100, 900, 0, 900]] }), onSlope(null, 12, { r: [[0, 0, 100, 0, 100, 900, 0, 900]] })];
clearTheSlope(slope, (x) => x * 0.7);
const floors = slope.map((b) => b.floor?.toFixed(1)).join(' ');
check(floors === '5.2 5.4 0.1 7.0  3.0 5.4 2.7 ', `on a hillside 2.1 m of a house shows uphill, 1.2 m of a garage, a large hall or what has no kind, and decks, also one with a garden, and surveyed floors stay as they are: ${floors}`);
const knoll = [onSlope('retail', 55, { r: [[0, 0, 100, 0, 100, 900, 0, 900]] })];
clearTheSlope(knoll, (x, z) => 4 - Math.abs(z + 45) / 10);
check(Math.abs(knoll[0].floor + 0.3) < 0.05, `a knoll halfway along a wall of a large hall counts as well, not only its corners: ${knoll[0].floor.toFixed(2)}`);
// What stands on the ground, drawn on a level one: the board fences, some given across instead of along
const solid = [], mesh = laid.standing({ THREE, terrain: { drawnAt: () => 0 }, addCollider: (ring) => solid.push(ring) }, new THREE.MeshBasicMaterial());
const fences = far('BLOCKS').filter(([, , long, wide, tall, , colour, lift]) => lift === undefined && laid.isFence(long, wide, tall, colour));
const solidAt = byPlace(solid, box), open = fences.filter(([x, z]) => !solidAt(x, z).some((ring) => pointInRing(x, z, ring)));
check(fences.length > 1700 && !open.length, `nobody rides through one of the ${fences.length} fences between gardens${open.map(([x, z]) => ` ${x},${z}`)}`);
const legs = far('BLOCKS').filter(([, , long, wide, tall, , , lift]) => lift === undefined && long < 0.3 && wide >= 0.3 && wide < 1 && tall > 0.5), legWalls = legs.filter(([x, z]) => solidAt(x, z).some((ring) => pointInRing(x, z, ring)));
check(legs.length > 20 && !legWalls.length, `none of the ${legs.length} legs of tables stops the camera like a wall${legWalls.map(([x, z]) => ` ${x},${z}`)}`);
const { position, normal, grain: boards } = mesh.geometry.attributes, up = Array.from({ length: position.count / 3 }, (_, i) => 3 * i).filter((i) => Math.floor(boards.getZ(i)) === 2 && Math.abs(normal.getY(i)) < 0.1 && Math.max(...[0, 1, 2].map((k) => position.getY(i + k))) - Math.min(...[0, 1, 2].map((k) => position.getY(i + k))) > 1);
const lyingBoards = up.filter((i) => [0, 1, 2].some((k) => Math.abs(Math.abs(boards.getY(i + k) - boards.getY(i + (k + 1) % 3)) - Math.abs(position.getY(i + k) - position.getY(i + (k + 1) % 3))) > 0.01));
check(up.length === 8 * fences.length && !lyingBoards.length, `and the boards on all their ${up.length / 2} sides stand upright`);
const lying = (name) => far(name).map(([x, z, long, wide, , turned]) => [x, z, long, wide, turned]);
const inHouses = (stacks, least) => stacks.filter(([x, z, long, wide, turned]) => {
  const a = (turned * Math.PI) / 180, [u, v] = [Math.cos(a), -Math.sin(a)];
  return !(long > least && wide > least) || [-0.5, 0, 0.5].some((k) => [-0.5, 0.5].some((q) => inHouse(x + u * long * k - v * wide * q, z + v * long * k + u * wide * q)));
});
for (const [what, stacks, least] of [['stacks of planks and tanks', [...lying('TIMBER'), ...far('TANKS')], 1], ['pallets of stones', lying('STONES'), 0.8]]) {
  const wrong = inHouses(stacks, least);
  check(stacks.length > 25 && !wrong.length, `${stacks.length} ${what}, in no house${wrong.map(([x, z]) => ` ${Math.round(x)},${Math.round(z)}`)}`);
}
// The models in place of plain walls, boiler-houses.js: each has its house and is built whole, on a slope as well
const { MODELS, houseOf } = await import('../src/features/boiler-houses.js'), { createKit } = await import('../src/core/landmark-kit.js'), { facade } = await import('../src/features/landmarks/facade.js');
const broken = MODELS.filter((model) => {
  const { build, high } = model;
  const p = createKit().parts(), f = facade(p, 1);
  build(p, f, (x, z) => (z - x) / 12); f.done();
  const { array } = p.merge().getAttribute('position');
  return !houseOf(model, houses) || array.length < 900 || !array.every(Number.isFinite) || !array.some((v, i) => i % 3 === 1 && v > high - 0.5);
});
check(!broken.length, `each of the ${MODELS.length} models in place of a far house has that house, and every corner somewhere${broken.map(({ name }) => ` ${name}`)}`);
const wrongDecks = far('DECKS').filter(({ ring, rows, high }) => {
  const on = baysOf(rows), corner = ([x, z]) => everyHouse.some(({ deck, xz }) => deck && xz.some((v, i) => i % 2 === 0 && Math.hypot(v - x, xz[i + 1] - z) < 0.2));
  return !(high > 0) || !on.length || !ring.every(corner) || narrow(rows).length || on.some((a, i) => ![-2.7, 2.7].every((d) => pointInRing(a.x + a.ax * d, a.z + a.az * d, ring.flat())) || on.some((b, j) => j > i && Math.hypot(a.x - b.x, a.z - b.z) < 2.2));
});
check(!wrongDecks.length, `${far('DECKS').length} parking decks of theirs, each with its height and the outline of its house, the bays inside${wrongDecks.map(({ ring }) => ` ${ring[0]}`)}`);
const upside = [...far('BUILT'), ...far('GARDENS')].filter(([x0, z0, x1, z1]) => !(x0 < x1 && z0 < z1)), nameless = far('SURVEYED').filter((name) => !edges[name]);
check(!upside.length && !nameless.length, `their areas run from north-west to south-east, their hedges are in plot-edges.json${upside.map((a) => ` ${a}`)}${nameless}`);
const empty = far('BUILT').filter(([x0, z0, x1, z1]) => !everyHouse.some((h) => h.minx < x1 && h.maxx > x0 && h.minz < z1 && h.maxz > z0));
check(!empty.length, `and there are real houses in each of the ${far('BUILT').length} areas without boxes${empty.map((a) => ` ${a}`)}`);
const { inlaid } = await import('../src/yards/inlaid.js');
const laidIn = JSON.stringify(inlaid(['A', 'a'], inlaid(['B', 'b'], ['C', 'c']), ['D', 'd']));
check(laidIn === JSON.stringify([['A', 'a', 'b', 'd'], ['B', 'b', 'c'], ['C', 'c'], ['D', 'd']]), `a court has a hole for each that lies directly in it: ${laidIn}`);
process.exit(bad ? 1 : 0);
