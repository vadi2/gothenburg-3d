// Tracks and main roads go on beyond the edge of the map from where the city's end, and the ground does not come through them: without a browser, in a few seconds.
// Usage: node tests/beyond-edge.mjs
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { createServer } from 'vite';
import { E6 } from '../src/core/beyond-edge.js';
import { foldApron, landAround, ringTriangles, surfaceHeight } from '../src/core/edge-seam.js';
import { Cutter, lowRings } from '../src/core/low-water.js';
import { flatToXZArray, pointInRing } from '../src/core/geo.js';
import { onGrid } from '../src/core/height-field.js';
import { terrainField, terrainTiles } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { readLayer } from './lib/sense.mjs';

globalThis.location ??= { search: '', href: 'http://localhost/' }; // the walls of a house and the woods ask for it
const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' }); // the features ask for import.meta.env
const { takenAt, cityEnds, groundDrawn, streetGeometries, ringGeometry, waterBeyond, farLines, rideOnLanes } = await vite.ssrLoadModule('/src/features/outskirts.js'), { read } = await vite.ssrLoadModule('/src/core/land-beyond.js');
const { plantOnApproach } = await vite.ssrLoadModule('/src/features/trees/out-there.js');
const { narrow } = await vite.ssrLoadModule('/src/features/water.js');
const { lower } = await vite.ssrLoadModule('/src/features/terrain-drape.js');
const { sections, level, EVEN } = await vite.ssrLoadModule('/src/features/beyond-rails.js');

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const file = (name) => readFileSync(new URL(`../public/data/${name}`, import.meta.url)), json = (name) => JSON.parse(file(name));
const packed = (name) => inflate(Uint8Array.from(file(name)).buffer);
const inner = terrainField(json('terrain.json'), await packed('terrain.bin'), await packed('terrain-fine.bin')), data = read(await packed('outskirts.bin')), low = lowRings(readLayer('water').water, readLayer('buildings').buildings), far = waterBeyond({ ...inner, water: low }), ring = landAround(data, inner, far);
const [west, south, east, north] = json('meta.json').extent_m, { segments } = readLayer('roads');
const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));
const { drawnAt: ground, inGrid } = groundDrawn(inner, ring); // as the game asks for it
const endX = ring.x0 + (ring.cols - 1) * ring.cell, endZ = ring.z0 + (ring.rows - 1) * ring.cell, inRing = (x, z) => x > ring.x0 && z > ring.z0 && x < endX && z < endZ; // the last of the ground

// Houses whose floor was set by hand (`exact`) do not follow the ground: when pipeline/far_heights.py changed it, a school stood 7 m over its yard and a parking deck lay in the hill.
{
  const { buildings } = json('far-houses.json'), { settleHeights } = await import('../src/buildings/classify.js');
  const given = buildings.filter((b) => b.floor !== undefined && !b.exact); // before settleHeights, which gives others one on the ground of today
  settleHeights({ stats: {} }, buildings);
  const stands = (b) => {
    const r = b.r[0], top = Math.max(...r.flatMap((v, i) => (i % 2 ? [] : [ground(v / 10, -r[i + 1] / 10)])));
    return { at: [r[0] / 10, -r[1] / 10], above: b.floor - top, covered: top - b.floor - b.h / 10 };
  };
  const set = buildings.filter((b) => b.exact), off = set.map(stands).filter(({ above, covered }) => above > 2.5 || covered > 0);
  check(set.length > 80 && !off.length, `none of the ${set.length} houses beyond the city whose floor is set by hand stands more than 2.5 m over its ground, or in it up to the roof${off.map(({ at, above }) => ` ${at}: ${above.toFixed(1)}`)}`);
  const tower = given.map(stands).filter(({ above }) => above > 2.5);
  check(given.length > 12 && !tower.length, `nor does any of the ${given.length} whose floor a script of the pipeline put at the street (did the ground change? run mapped_places.py again)${tower.map(({ at, above }) => ` ${at}: ${above.toFixed(1)}`)}`);
  // The parking decks as they are built: in the middle of one, between corners that were free, the hill came up through the roof with the cars on it.
  const { extruder } = await vite.ssrLoadModule('/src/buildings/extrude.js'), decks = buildings.filter((b) => b.c === 'parking' && !inGrid(b.r[0][0] / 10, -b.r[0][1] / 10));
  // That floor is there for the door on the street: where too little wall is left above the ground, the builder leaves the door out.
  const shut = given.filter((b) => b.doors).filter((b) => {
    const { entrances: e } = extruder.build({ THREE, heightAt: ground, footAt: ground }, [b], new Map()), [x, z] = b.doors;
    return !e.some((v, i) => i % 2 === 0 && Math.hypot(v - x, e[i + 1] - z) < 3);
  }).map((b) => b.doors.slice(0, 2));
  check(!shut.length, `and each of them has its door on the street${shut.map((at) => ` ${at}`)}`);
  for (const b of decks) b.rc = b.k;
  extruder.build({ THREE, heightAt: ground, footAt: ground }, decks, new Map());
  const flat = decks.filter((b) => b.top !== undefined), under = flat.map((b) => {
    const r = [...flatToXZArray(b.r[0])], xs = r.filter((_, i) => !(i % 2)), zs = r.filter((_, i) => i % 2);
    let hill = -Infinity;
    for (let x = Math.min(...xs) + 0.5; x < Math.max(...xs); x++) for (let z = Math.min(...zs) + 0.5; z < Math.max(...zs); z++) if (pointInRing(x, z, r)) hill = Math.max(hill, ground(x, z));
    return { at: [r[0], r[1]].map(Math.round), over: hill - b.top };
  }).filter(({ over }) => over > 0.15);
  check(flat.length > 30 && !under.length, `the hill does not come through the roof of any of the ${flat.length} parking decks out there${under.map(({ at, over }) => ` ${at}: ${over.toFixed(2)} m`)}`);
}

// The map grows no further: what does not fit on the ground ends with it or is left out (far_layers.py). Flats and halls hung up to 100 m over its edge.
{
  const over = (x, z) => x < ring.x0 || z < ring.z0 || x > endX || z > endZ;
  const houses = json('far-houses.json').buildings.map((b) => flatToXZArray(b.r[0])).filter((r) => r.some((v, i) => i % 2 === 1 && over(r[i - 1], v)));
  check(!houses.length, `no house reaches over the edge of the ground${houses.map(([x, z]) => ` ${x},${z}`)}`);
  const { housesAt } = await import('../src/buildings/districts/settle.js'), cut = json('far-houses.json').buildings.filter((b) => b.whole), lost = cut.filter((b) => !housesAt(cut, ...b.whole).includes(b));
  check(cut.length > 20 && !lost.length, `each of the ${cut.length} houses that end there is still found by the middle of all of it, as the districts list it${lost.map((b) => ` ${b.whole}`)}`);
  const { cutInto } = await vite.ssrLoadModule('/src/features/far-yards.js'), corners = [[ring.x0, ring.z0], [endX, ring.z0], [endX, endZ], [ring.x0, endZ]];
  const squares = corners.map(([x, z]) => {
    const index = [], at = [], side = 30;
    cutInto(index, [[-1, -1, 1, -1, 1, 1, -1, 1].map((v, i) => (i % 2 ? -(z + v * side) : x + v * side) * 10)], (...p) => at.push(p) - 1);
    let area = 0;
    for (let i = 0; i < index.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => at[index[i + k]]); area += ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2; }
    return { stays: !at.some((p) => over(...p)), area: Math.abs(area) / side ** 2 };
  });
  check(squares.every(({ stays, area }) => stays && Math.abs(area - 1) < 1e-6), `and paving is cut off there: of a square round each corner of the ground a quarter is left (${squares.map(({ area }) => area.toFixed(3))})`);
}

// The land around meets the ground of the city along the whole edge of its height grid, and does not lie over the river.
{
  const x1 = inner.x0 + (inner.cols - 1) * inner.cell, z1 = inner.z0 + (inner.rows - 1) * inner.cell, step = 1e-6;
  let worst = 0;
  const meets = (x, z, dx, dz) => { worst = Math.max(worst, Math.abs(ground(x + dx * step, z + dz * step) - inner.heightAt(x, z))); };
  for (let x = inner.x0; x < x1; x += 2) { meets(x, inner.z0, 0, -1); meets(x, z1, 0, 1); }
  for (let z = inner.z0; z < z1; z += 2) { meets(inner.x0, z, -1, 0); meets(x1, z, 1, 0); }
  check(worst < 0.05, `at the edge of the city's height grid the ground goes on at the same height (${worst.toFixed(2)} m apart at most)`);
  // The city's ground as it is drawn along that edge, from corner to corner of its grid.
  const tiles = terrainTiles(inner, [0, 0, 0], [1, 1, 1], low), rimAt = new Map(), key = (x, z) => `${x},${z}`;
  for (const { position: p } of tiles) for (let i = 0; i < p.length; i += 3) if (inGrid(p[i], p[i + 2]) && !((p[i] - inner.x0) % inner.cell) && !((p[i + 2] - inner.z0) % inner.cell)) rimAt.set(key(p[i], p[i + 2]), p[i + 1]);
  const drawn = (x, z) => {
    const u = (x - inner.x0) / inner.cell, v = (z - inner.z0) / inner.cell, t = u % 1 || v % 1, on = (f) => rimAt.get(key(inner.x0 + f(u) * inner.cell, inner.z0 + f(v) * inner.cell));
    return t ? on(Math.floor) * (1 - t) + on(Math.ceil) * t : on(Math.floor);
  };
  const water = new Cutter(low), at = [], rows = ringTriangles(ring, inner, (x, z, y) => at.push([x, y, z]) - 1);
  let row = rows.next(), flooded = 0, area = 0, dry = 0, closed = 0, ajar = 0, sides = 0, bent = 0, bend = '';
  while (!row.done) row = rows.next();
  for (let i = 0; i < row.value.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => at[row.value[i + k]]), up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), m2 = up / 2;
    if (water.wet((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3)) flooded += m2;
    area += m2;
    if (m2 > 1e-6) {
      // Between two corners on the edge the ground follows the city's too, and everywhere things stand on what is drawn.
      for (const [p, q] of [[a, b], [b, c], [c, a]]) if (inGrid(p[0], p[2]) && inGrid(q[0], q[2]) && (p[0] === q[0] || p[2] === q[2])) {
        for (let t = 0.125; t < 1; t += 0.125) {
          const [x, y, z] = p.map((v, k) => v + (q[k] - v) * t), d = Math.abs(drawn(x, z) - y);
          if (d >= 0) { ajar = Math.max(ajar, d); sides += Math.hypot(q[0] - p[0], q[2] - p[2]) / 7; } // else: at a shore, where a corner is missing
        }
      }
      const [x, y, z] = [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3), d = Math.abs(surfaceHeight(ring, x, z) - y);
      if (d > bent) { bent = d; bend = ` at ${x.toFixed(1)}, ${z.toFixed(1)}`; }
    }
    if (Math.abs(m2) > 1e-6) continue;
    // A piece of the wall under the joint: which way does it face?
    const nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), l = Math.hypot(nx, nz);
    if (l && inGrid(a[0] + nx / l, a[2] + nz / l)) closed += l / 2;
  }
  const rim = at.filter(([x, , z]) => inGrid(x, z)), off = rim.filter(([x, y, z]) => { const d = drawn(x, z) - y; return !(Math.abs(d) <= 0.01 || Math.abs(d - 6) <= 0.01); });
  check(rim.length > 1000 && !off.length, `every corner of that mesh on the edge lies on the city's ground as it is drawn or at the foot of the wall there (${off.length} of ${rim.length} do not)`);
  check(sides > 36000 && ajar < 0.1, `between them too (${ajar.toFixed(2)} m off at most, along ${(sides / 1000).toFixed(1)} km)`);
  check(at.flat().every(Number.isFinite) && bent < 0.1, `all that asks for the height of the ground out there gets it as it is drawn (${bent.toFixed(2)} m off at most${bend})`);
  const beyond = (x, z) => x > ring.x0 && z > ring.z0 && x < ring.x0 + (ring.cols - 1) * ring.cell && z < ring.z0 + (ring.rows - 1) * ring.cell && !inGrid(x, z);
  for (const z of [inner.z0, z1]) for (let x = inner.x0 + 0.5; x < x1; x++) if (!water.wet(x, z)) dry += 1;
  for (const x of [inner.x0, x1]) for (let z = inner.z0 + 0.5; z < z1; z++) if (!water.wet(x, z)) dry += 1;
  check(Math.abs(closed / 6 - dry) < 60, `and a wall of 6 m closes the joint, seen from the city (${(closed / 6 / dry * 100).toFixed(1)} % of it, but for the water)`);
  const all = (ring.cols - 1) * (ring.rows - 1) * ring.cell ** 2 - (x1 - inner.x0) * (z1 - inner.z0);
  let river = 0; // m2 of it out there, by points 8 m apart
  for (let z = ring.z0 + 4; z < ring.z0 + (ring.rows - 1) * ring.cell; z += 8) for (let x = ring.x0 + 4; x < ring.x0 + (ring.cols - 1) * ring.cell; x += 8) if (beyond(x, z) && water.wet(x, z)) river += 64;
  // The rim of the city's own ground is folded down into the joint, and nothing else of it: at the shores there were pits, down to the sky.
  let pits = 0, pit = '', flat = 0;
  const skirt = new Set();
  for (const { position: p, index } of tiles) {
    foldApron(p, inner);
    for (let i = 0; i < p.length; i += 3) if (!inGrid(p[i], p[i + 2])) flat++; else if (p[i + 1] < inner.heightAt(p[i], p[i + 2]) - 5) skirt.add(`${Math.round(p[i])},${Math.round(p[i + 2])}`);
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => index[i + k] * 3), x = (p[a] + p[b] + p[c]) / 3, z = (p[a + 2] + p[b + 2] + p[c + 2]) / 3;
      if (x < inner.x0 + 0.03 || x > x1 - 0.03 || z < inner.z0 + 0.03 || z > z1 - 0.03) continue; // the skirt begins 2 cm inside
      if ([a, b, c].some((k) => p[k + 1] < inner.heightAt(p[k], p[k + 2]) - 3)) { pits++; pit = ` at ${x.toFixed(1)}, ${z.toFixed(1)}`; }
    }
  }
  let hems = 0, open = 0;
  const hem = (x, z) => { hems++; if (!skirt.has(`${x},${z}`) && !water.wet(x, z)) open++; };
  for (let x = inner.x0; x <= x1; x += inner.cell) { hem(x, inner.z0); hem(x, z1); }
  for (let z = inner.z0; z <= z1; z += inner.cell) { hem(inner.x0, z); hem(x1, z); }
  check(!flat && open < hems * 0.01, `the rim is folded down all round (${flat} corners still lie outside, and ${open} of ${hems} places on the edge have no skirt)`);
  check(!pits, `no pit in the ground of the city along its edge (${pits} triangles${pit})`);
  check(river > 1e6 && flooded < 200, `the ground is cut open for the river beyond the city's grid (${Math.round(flooded)} m2 of ${Math.round(river / 1e4)} ha under it)`);
  check(Math.abs(area + river - all) < all * 0.001, `and for nothing else (${((area + river) / all * 100).toFixed(2)} % of the land around is ground or river)`);
}

// The river is one kind of water all along, though the edges of the map cut it up: the piece north of the city was drawn as a canal, with stripes from house walls.
{
  const { water } = json('water.json'), pieceAt = (x, z) => water.find((w) => w.r && pointInRing(x, z, flatToXZArray(w.r[0])));
  const along = { 'Götaverken': [-1500, 300], 'Marieholm': [1640, -2500], 'Backa': [1660, -2900], 'Bäckebol': [1860, -3300], 'the harbour mouth': [-5000, 2300], 'Välen bay': [-6480, 4700], 'Fiskebäck harbour': [-6530, 6700] }, small = { 'the small river': [1660, -1150] };
  const wrong = [...Object.entries(along).filter(([, at]) => { const w = pieceAt(...at); return !w || narrow(w); }), ...Object.entries(small).filter(([, at]) => { const w = pieceAt(...at); return !w || !narrow(w); })];
  const canals = water.filter((w) => w.r && w.c === 'canal');
  check(!wrong.length && canals.length > 3 && canals.every(narrow), `the river is wide water from the harbour mouth to the north, and the canals are not ${wrong.map(([name, at]) => `${name} ${at}`).join('; ')}`);
}

// All water ends where the ground does (it hung in the sky 40 m past the edge in the east), and the bays of the sea in the south-west are there.
{
  const waters = json('water.json').water.filter((w) => w.r).map((w) => flatToXZArray(w.r[0])), over = new Set();
  for (const r of waters) for (let i = 0; i < r.length; i += 2) if (r[i] < ring.x0 || r[i] > endX || r[i + 1] < ring.z0 || r[i + 1] > endZ) over.add(`${r[i]},${r[i + 1]}`);
  const dry = Object.entries({ 'Välen bay': [-6480, 4700], 'Fiskebäck harbour': [-6530, 6700] }).filter(([, at]) => !waters.some((r) => pointInRing(...at, r)));
  check(!over.size, `no water beyond the last of the ground (${over.size} corners ${[...over].slice(0, 5).join(' ')})`);
  check(!dry.length, `the sea is in its bays in the south-west ${dry.map(([name]) => name).join(', ')}`);
}

// The ground beyond the height grid of the city is cut open for the river: it lay over the water, which is lower. And no gap at the shore: a bank goes down from it.
{
  const cut = new Cutter(far), g = await ringGeometry(THREE, ring, inner, far);
  const p = g.attributes.position.array, i = g.index.array, spots = [];
  for (let z = -5100; z < 7000; z += 37) for (let x = -6500; x < 6300; x += 37) if (!onGrid(inner, x, z) && cut.wet(x, z) && [[9, 0], [-9, 0], [0, 9], [0, -9]].every(([a, b]) => cut.wet(x + a, z + b))) spots.push([x, z]);
  const at = new Map();
  for (const s of spots) { const k = `${Math.floor(s[0] / 48)},${Math.floor(s[1] / 48)}`; if (!at.has(k)) at.set(k, []); at.get(k).push(s); }
  // Dry places right beside the water, which the cutting must leave.
  const beside = [], dry = new Set();
  for (const [x, z] of spots) for (const [a, b] of [[60.3, 0], [-60.3, 0], [0, 60.3], [0, -60.3]]) if (inRing(x + a, z + b) && !onGrid(inner, x + a, z + b) && !cut.wet(x + a, z + b)) beside.push([x + a, z + b]);
  for (const s of beside) { const k = `${Math.floor(s[0] / 48)},${Math.floor(s[1] / 48)}`; if (!at.has(k)) at.set(k, []); at.get(k).push(s); }
  const covered = new Set();
  let banks = 0, folded = 0, joint = 0, dams = 0;
  for (let t = 0; t < i.length; t += 3) {
    const [a, b, c] = [i[t] * 3, i[t + 1] * 3, i[t + 2] * 3], up = (p[b + 2] - p[a + 2]) * (p[c] - p[a]) - (p[b] - p[a]) * (p[c + 2] - p[a + 2]); // twice the area, seen from above
    if (up < -0.01) folded++;
    else if (up < 0.01) joint++; // upright: the edge between this ground and the city's
    else if (Math.min(p[a + 1], p[b + 1], p[c + 1]) < -1.2) {
      banks++;
      if ([[0, ring.x0], [0, endX], [2, ring.z0], [2, endZ]].some(([k, v]) => [a, b, c].filter((q) => Math.abs(p[q + k] - v) < 0.1).length > 1)) dams++;
    }
    const xs = [p[a], p[b], p[c]], zs = [p[a + 2], p[b + 2], p[c + 2]];
    for (let u = Math.floor(Math.min(...xs) / 48); u <= Math.max(...xs) / 48; u++) for (let v = Math.floor(Math.min(...zs) / 48); v <= Math.max(...zs) / 48; v++) for (const s of at.get(`${u},${v}`) ?? []) {
      if (pointInRing(...s, [xs[0], zs[0], xs[1], zs[1], xs[2], zs[2]])) (beside.includes(s) ? dry : covered).add(`${s}`);
    }
  }
  check(spots.length > 700 && !covered.size, `beyond the height grid the ground is open over the river: ${covered.size} of ${spots.length} places covered ${[...covered].slice(0, 5).join(' ')}`);
  check(beside.length > 100 && beside.every((s) => dry.has(`${s}`)), `and there is ground right beside it, at ${dry.size} of ${new Set(beside.map(String)).size} places ${beside.filter((s) => !dry.has(`${s}`)).slice(0, 5).join(' ')}`);
  // The water itself: level out there and on the wide river, on the height it has in the harbour.
  const places = far.flatMap(([r]) => Array.from({ length: r.length / 2 }, (_, k) => [r[2 * k], 0, r[2 * k + 1]])), heights = (still) => {
    const some = places.filter(([x, , z]) => !still || !onGrid(inner, x, z)), position = some.flat();
    lower({ position, color: some.flatMap(() => [still, 0, 1]) }, inner);
    return position.filter((_, k) => k % 3 === 1);
  };
  check(places.length > 400 && [...heights(0), ...heights(0.6)].every((y) => Math.abs(y + 1.55) < 1e-6), `the river is level at the ${places.length} corners of its outline`);
  check(banks > 500 && !folded, `banks go down from it into the water: ${banks} triangles, ${folded} that face down`);
  check(!dams, `and none across the river where the ground ends (${dams} triangles)`);
  check(joint > 2000, `and the joint with the ground of the city is closed all round: ${joint} triangles`);
}

// The tracks: each of the city's that ends on the edge goes on, and no hump of the ground comes through a bed.
const { tracks } = json('beyond-rails.json');
const bothEnds = ({ c, p }) => [[c, p[0], p[1]], [c, p.at(-2), p.at(-1)]], ends = tracks.flatMap(bothEnds);
const onEdge = segments.filter((s) => s.t === 'rail' && !s.tu && (s.c === 'tram' || s.c === 'standard_gauge')).flatMap(bothEnds)
  .filter(([, x, y]) => Math.min(x - west * 10, east * 10 - x, y - south * 10, north * 10 - y) < 10 && out(x / 10, -y / 10) < 1);
const cut = onEdge.filter(([c, x, y]) => !ends.some(([d, u, v]) => c === d && Math.hypot(x - u, y - v) <= 2));
check(onEdge.length > 10 && !cut.length, `each of the ${onEdge.length} tracks that reach the edge goes on where it ends there (if not: run pipeline/beyond_rails.py again)${cut.map(([, x, y]) => ` ${x / 10},${-y / 10}`)}`);
let through = 0, metres = 0, highest = 0, bank = 0; // highest: within 500 m of the city; bank: further out, where a track crosses a dip
for (const t of tracks) {
  const line = sections(t), wide = t.c === 'tram' ? 1.1 : 1.8;
  level(line, ground, undefined, EVEN[t.c]);
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], l = b.d - a.d;
    if (a.deck || b.deck || a.bank || b.bank) continue; // on a bridge, or on the bank that leads up to it
    if (out(a.x, a.z) > 500) bank = Math.max(bank, a.y - ground(a.x, a.z)); else highest = Math.max(highest, a.y - ground(a.x, a.z));
    metres += l;
    for (const u of [-wide, 0, wide]) {
      const at = (q) => [q.x + q.nx * u, q.z + q.nz * u], [p, q] = [at(a), at(b)], [ya, yb] = [[a, p], [b, q]].map(([e, xz]) => Math.max(e.y, ground(...xz)) + 0.17); // as draw() sets the top of a bed
      for (let d = 0.5; d < l; d++) if (ground(p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l) > ya + (yb - ya) * d / l) through++;
    }
  }
}
check(metres > 30000 && through < 30 && highest < 2 && bank < 5, `along ${Math.round(metres / 1000)} km of track the ground comes through at ${through} places, and the bed lies at most ${highest.toFixed(1)} m above it near the city, ${bank.toFixed(1)} m further out`);
// A track that comes off a bridge at the edge goes down gently from the height of the bridge until it meets the ground, whichever way it was drawn and whether the ground rises
// or not (the last 60 m before that are evened out); one that ends at the ground follows the ground.
const bridge = (x) => (x < 1 ? 5.12 : undefined), rail = Array.from({ length: 201 }, (_, i) => ({ x: i * 4, z: 0, d: i * 4 }));
for (const [land, slope] of [['rising', (x) => Math.min(x / 40, 8)], ['flat', () => 0]]) for (const [name, line] of [['away from', rail.map((q) => ({ ...q }))], ['towards', rail.toReversed().map((q, i) => ({ ...q, d: i * 4 }))]]) {
  level(line, slope, bridge);
  const height = (x) => 5 - x * 0.015, free = (q) => slope(q.x) < height(q.x), low = line.filter((q) => free(q) && slope(q.x + 60) < height(q.x + 60) && Math.abs(q.y - height(q.x)) > 0.02), wrong = line.filter((q) => !!q.raised !== free(q));
  check(line.some((q) => q.raised) && !line.every((q) => q.raised) && !low.length && !wrong.length, `over ${land} ground a track drawn ${name} its bridge goes down gently from the deck to the ground (${low.length} points off it, ${wrong.length} on the wrong side)`);
}
const slope = (x) => x / 40, plain = rail.map(({ x, z, d }) => ({ x, z, d }));
level(plain, slope, () => 0.2);
check(plain.every((q) => !q.raised), 'a track that ends at the ground gets no viaduct');
// The simple trees near the player give way to those of the city, once, and only there; these are as close as in a wood by the map, stand clear of walls and are solid.
{
  const N = 900, lumps = new THREE.InstancedMesh(new THREE.BufferGeometry(), undefined, N), at = (i) => [(i % 30) * 20 + 10.1, Math.floor(i / 30) * 20 + 10.3], planted = [], tiles = [];
  for (let i = 0; i < N; i++) { const [x, z] = at(i); lumps.setMatrixAt(i, new THREE.Matrix4().makeScale(12, 10, 12).setPosition(x, 0, z)); }
  lumps.boundingSphere = new THREE.Sphere(new THREE.Vector3(300, 0, 300), 430);
  const t0 = performance.now(), taken = await takenAt(data, new Map([[0, { pitched: [[9000, 0, 12, 4, 0, 0, 0, 8], [3800, 0, 12, 4, 0, 0, 0, 8]], flat: [], tanks: [] }]]), out, async () => {}), spent = performance.now() - t0;
  check(taken(9000, 3) && taken(9006.5, 0) && !taken(9000, 6) && !taken(9000, 40), 'a house that is too far out to be a wall is known as one, in its own shape');
  const turned = await takenAt({ ...data, streets: 0 }, new Map([[0, { pitched: [[9000, 0, 60, 4, 0, 0, Math.PI / 6, 10]], flat: [], tanks: [] }]]), out, async () => {});
  check(turned(9000 + 28 * Math.cos(Math.PI / 6), -28 * Math.sin(Math.PI / 6)) && !turned(9000 + 28 * Math.cos(Math.PI / 6), 28 * Math.sin(Math.PI / 6)), 'and turned as it is drawn');
  let onLine = 0, middles = 0; // of the mapped streets, wherever they are
  for (let s = 0, first = 0; s < data.streets; first += data.way.count[s++]) for (let i = 1; i < data.way.count[s]; i++) {
    const [x, z] = [[data.way.x, data.x0], [data.way.z, data.z0]].map(([v, from]) => from + (v[first + i - 1] + v[first + i]) / 2 * data.unit);
    middles++; if (taken(x, z)) onLine++;
  }
  check(middles > 10000 && onLine === middles, `no tree on any of the ${middles} pieces of street beyond the map (${onLine} known; indexed in ${Math.round(spent)} ms)`);
  const wall = (x, z) => x > 80 && x < 120, ctx = { THREE, quality: 'standard', stats: {}, camera: { position: new THREE.Vector3(0, 2, 0) }, postAt: () => null, blockedAt: (x, z) => (wall(x, z) ? { kind: 'outskirts' } : null), spare: (step) => { while (!step()); return true; } };
  const cell = { mesh: lumps, spruce: false, items: Array.from({ length: N }, (_, i) => [at(i)[0], at(i)[1], 12, 10]) };
  const frame = plantOnApproach(ctx, [cell], { step: () => 20, close: 9, free: (x, z) => z < 1000, groundAt: () => 0 });
  const left = () => Array.from({ length: N }, (_, i) => i).filter((i) => lumps.instanceMatrix.array[i * 16 + 5] > 0);
  frame();
  check(left().length === N, 'as long as the trees of the city are not there, the simple ones stay');
  ctx.plantTile = (list) => { tiles.push(list); planted.push(...list); };
  for (let i = 0; i < 3; i++) frame();
  const stay = left(), far = (i) => Math.hypot(...at(i)), first = planted.length;
  check(stay.length < N && stay.every((i) => far(i) > 150) && Array.from({ length: N }, (_, i) => i).every((i) => far(i) < 250 || stay.includes(i)), `simple trees give way near the player, and only there (${N - stay.length} of ${N})`);
  check(first > 2.5 * (N - stay.length) && first < 6 * (N - stay.length), `${first} trees stand in their place, as dense as by the map`);
  check(!planted.some((t) => wall(t.x + 2, t.z) || wall(t.x - 2, t.z)), 'none of them in a wall or right beside one');
  let tight = Infinity;
  for (const [i, a] of planted.entries()) for (const b of planted.slice(i + 1)) tight = Math.min(tight, Math.hypot(a.x - b.x, a.z - b.z));
  check(tight > 3, `two of them stand at least 3 m apart (${tight.toFixed(1)})`);
  const t = planted[0];
  check(ctx.postAt(t.x - 0.3, t.z, 0.35, 1, 0)?.kind === 'tree' && !ctx.postAt(t.x - 0.3, t.z, 0.35, -1, 0), 'one bumps into a trunk, and can ride away from it');
  ctx.camera.position.set(30, 2, 0); frame(); ctx.camera.position.set(0, 2, 0); for (let i = 0; i < 3; i++) frame();
  const spots = new Set(planted.map((p) => `${p.x} ${p.z}`));
  check(spots.size === planted.length, 'whoever comes back finds the same trees, not a second set');
  // Once trees.js has its pictures, those take the place of the lumps that are left, and give way to real trees like them.
  const gone = N - left().length, before = planted.length;
  let pictured = null;
  new THREE.Group().add(lumps);
  ctx.farTrees = (list) => { list.reverse(); pictured = list; const mesh = new THREE.InstancedMesh(new THREE.BufferGeometry(), undefined, list.length); list.forEach((t, i) => mesh.setMatrixAt(i, new THREE.Matrix4().setPosition(t.x, 0, t.z))); mesh.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 6); return mesh; };
  for (let i = 0; i < 3; i++) frame();
  check(cell.mesh !== lumps && cell.mesh.parent && !lumps.parent && pictured.length === N - gone && !pictured.some((t) => Math.hypot(t.x, t.z) < 150), `pictures of trees take the place of the ${pictured.length} simple ones that are left, and of no others`);
  ctx.camera.position.set(590, 2, 590); for (let i = 0; i < 3; i++) frame();
  const { array } = cell.mesh.instanceMatrix, off = pictured.filter((t, i) => !array[i * 16 + 5]), fresh = planted.slice(before);
  check(off.length > 0 && off.every((t) => Math.hypot(t.x - 590, t.z - 590) < 250) && off.filter((t) => fresh.some((q) => Math.hypot(q.x - t.x, q.z - t.z) < 0.01 && q.sp === t.sp && q.s === t.s && q.tint === t.tint)).length > off.length * 0.9, `near the player ${off.length} of the pictures become real trees of the same kind and size at the same place`);
}
// The motorways and trunk roads go on from the city's at the same height. From the height grid of the city on, the finer relief there counts: where only its
// coarse part was asked, the motorway at Kungssten lay 2.3 m above the ground, and with it above the city's end of it.
const beside = { THREE, nearestRoad: () => null }, up = (x, z, to) => { to[0] = to[2] = 0; to[1] = 1; };
const inUtby = (x, z) => x > 5200 && x < 5400 && z > -3180 && z < -2980, onYard = (x, z) => x > 5280 && x < 5320 && z > -3140 && z < -3040;
const lines = await farLines(data, out, inUtby, () => {}), { laneAt: farLane, onLane } = lines, kerbAt = (x, z, s) => inUtby(x, z) && !onLane(x, z, s); // as the game asks for them, but for the streets of the city
const streets = await streetGeometries(beside, data, cityEnds(segments, out), ground, up, out, () => {}, undefined, undefined, undefined, null, { byHomes: inUtby, crosses: onYard, kerbAt });
{
  // The residential streets between the real houses out there have kerbs, on both sides and only there: not across a drive or another street, and none of the three faces turned inward.
  const tops = [];
  let inward = 0;
  for (const { attributes: { position: p, normal: n }, index: { array: a } } of streets.filter((g) => g.name === 'kerbs')) for (let i = 0; i < a.length; i += 3) {
    const [q, r, t] = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(p, a[i + k])), middle = q.clone().add(r).add(t).divideScalar(3);
    if (r.sub(q).cross(t.sub(q)).dot(new THREE.Vector3().fromBufferAttribute(n, a[i])) <= 0) inward++;
    if (n.getY(a[i]) === 1) tops.push(middle);
  }
  const lanes = tops.map(({ x, z }) => farLane(x, z));
  const wrong = tops.filter(({ x, y, z }, i) => {
    const lane = lanes[i], beyond = lane && lane.dist - lane.seg.width / 2, over = y - ground(x, z);
    return !lane || lane.seg.width < 5 || lane.seg.width > 6 || beyond < -0.05 || beyond > 0.3 || over < 0.05 || over > (onYard(x, z) ? 0.8 : 0.6);
  });
  const left = tops.filter(({ x, z }, i) => lanes[i] && (x - lanes[i].x) * Math.cos(lanes[i].dir) - (z - lanes[i].z) * Math.sin(lanes[i].dir) > 0).length;
  check(tops.length > 100 && !inward && wrong.length < tops.length / 20 && Math.min(left, tops.length - left) > tops.length / 3, `kerbs along both sides of the streets of Utby (${tops.length} pieces, ${left} on the left), ${wrong.length} where none belongs, ${inward} faces turned inward`);
}
const points = streets.filter((g) => g.name === 'streets').flatMap(({ attributes: { position: { array, count } } }) => Array.from({ length: count }, (_, i) => array.slice(3 * i, 3 * i + 3)));
{
  // The bike stands on the streets between those houses, not half a metre in them.
  const boxes = [], high = [];
  await rideOnLanes({ raiseGround: (fn, box) => boxes.push({ fn, box }) }, data, inUtby, lines, onYard, ground, () => {});
  const stand = (x, z) => boxes.reduce((h, { fn, box: b }) => (x >= b.minx && x <= b.maxx && z >= b.minz && z <= b.maxz ? fn(x, z, h) : h), -99);
  const off = [], sides = [], beds = streets.filter((g) => g.name === 'streets').flatMap(({ attributes: { lane } }) => Array.from({ length: lane.count }, (_, i) => lane.getZ(i) === -2));
  for (let i = 0; i < points.length; i += 2) { // left and right of a street
    const [x, y, z] = [0, 1, 2].map((k) => (points[i][k] + points[i + 1][k]) / 2);
    if (inUtby(x, z) && !beds[i]) off.push(stand(x, z) - y);
    // Beside the middle too, next to a yard (on a slope: bike-wheels.mjs); not where another street may lie on top.
    if (inUtby(x, z) && !beds[i]) for (const side of [0.15, 0.85]) {
      const [a, h, b] = [0, 1, 2].map((k) => points[i][k] * (1 - side) + points[i + 1][k] * side), lane = farLane(a, b);
      if (lane && Math.hypot(lane.x - x, lane.z - z) < 0.6) sides.push(stand(a, b) - h);
    }
    if (onYard(x, z) && !beds[i]) high.push(y - ground(x, z));
  }
  check(high.length > 5 && Math.min(...high) >= 0.26, `where they cross a yard or track they lie above it (${high.length} places, from ${Math.min(...high).toFixed(2)} m)`); // far-yards.js and beyond-rails.js: up to 0.26 m
  let beside = 0, lifted = 0;
  for (let x = 5202; x < 5400; x += 3) for (let z = -3178; z < -2980; z += 3) if (!farLane(x, z)) { beside++; if (stand(x, z) !== -99) lifted++; }
  check(beside > 500 && !lifted, `beside the streets of Utby it stands on the land (${lifted} of ${beside} places not)`);
  for (const list of [off, sides]) list.sort((a, b) => a - b);
  check(sides.length > 50 && sides[0] > -0.15 && sides.at(-1) < 0.15, `and on their left and right side (${sides.length} places, ${sides[0].toFixed(2)} to ${sides.at(-1).toFixed(2)} m)`);
  check(off.length > 50 && off[0] > -0.15 && off.at(-1) < 0.15 && Math.abs(off[off.length >> 1]) < 0.06, `the bike stands on the streets of Utby (${off[0].toFixed(2)} to ${off.at(-1).toFixed(2)} m from their middle, mostly ${off[off.length >> 1].toFixed(2)})`);
}
// In Mölndal the city's E6 goes on to the far side of its strip, and only there the simple one begins.
const highways = segments.filter((s) => s.t === 'road' && !s.tu && !s.br && !s.sc && (s.c === 'motorway' || s.c === 'trunk'))
  .flatMap(({ p, w }) => [[p[0], p[1], w], [p.at(-2), p.at(-1), w]]).map(([x, y, w]) => [x / 10, -y / 10, w / 20]);
const rim = ([x, z]) => x > E6[0] && x < E6[2] && Math.abs(z - E6[3]) < 1, edge = ([x, z]) => out(x, z) < 1 && Math.min(x - west, east - x, -south - z, z + north) < 1;
const roads = highways.filter((a) => rim(a) || edge(a) && highways.filter((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.3).length === 1);
const wrong = roads.flatMap(([x, z, half]) => {
  // Its first cross-section: two points half a road to either side, a little way back under the city's asphalt.
  const near = points.filter((q) => Math.hypot(q[0] - x, q[2] - z) < half + 6), first = near.filter((q) => Math.abs(Math.hypot(q[0] - x, q[2] - z) - half) < 0.3);
  const over = near.map((q) => q[1] - ground(q[0], q[2])), low = Math.min(...over), high = Math.max(...over);
  const joined = first.some((a) => first.some((b) => Math.hypot((a[0] + b[0]) / 2 - x, (a[2] + b[2]) / 2 - z) < 1));
  return joined && low > 0 && high < 0.6 ? [] : [`${x},${z}: ${joined ? `${low.toFixed(1)} to ${high.toFixed(1)} m above the ground` : 'does not go on'}`];
});
check(roads.length > 3 && roads.filter(rim).length === 2 && !wrong.length, `each of the ${roads.length} ends of motorways and trunk roads on the edge goes on at its height ${wrong.join('; ')}`);
await vite.close();
process.exit(bad ? 1 : 0);
