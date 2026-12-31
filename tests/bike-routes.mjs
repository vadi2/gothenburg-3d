// Follows the city's main cycle routes, as they run in reality, and counts what would stop or annoy a daily cyclist in the game:
// neither a path nor a painted lane where there is a path, paths too narrow to meet on, steps in height, and things standing on the path.
// The routes are lines from OpenStreetMap (pipeline/bike_routes.py → tests/fixtures/bike-routes.json), so the game is compared
// with the city and not with its own data. Build first (npm run build).
// Usage: node tests/bike-routes.mjs [outDir] [--list]     Every place found goes to <outDir>/bike-routes.json.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { cityPage } from './lib/city-page.mjs';
import { flatToXZArray } from '../src/core/geo.js';
import { pathJoints, slopedPath } from '../src/core/path-joints.js';
import { pathRise } from '../src/core/path-rise.js';
import { dividedPath, KERBED, linesOf, roadWidth } from '../src/core/road-width.js';
import { near } from './lib/near.mjs';
import { underStreets } from './lib/under-streets.mjs';

// Over all routes together: metres for what goes on for a while, places for the rest. The limits are what is left today and some room; a fix lowers them.
const LIMITS = { missing: 290, narrow: 50, step: 20, wall: 12, post: 16 };
const IN_WALLS = 850; // m, see edges
const UNDER_STREETS = 11600; // m of cycle path in the whole city that a street beside it covers: 9.7 km on 31 December, 11.6 before it, 18.5 before pipeline/streets_off_paths.py
const IN_METRES = new Set(['missing', 'narrow']);
const SAYS = {
  missing: 'no path or lane within 5 m of the real one', narrow: 'path narrower than 2 m, or 1.5 m where nobody comes the other way', step: 'a step of over 6 cm across the way',
  wall: 'a wall, house or water on the path', post: 'a tree, lamp or other thing on the path',
};
const out = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'test-results';
const { routes } = JSON.parse(readFileSync(new URL('./fixtures/bike-routes.json', import.meta.url), 'utf8'));

const city = await cityPage({ x: -130, z: -640, t: 14 });
// How far the drawn surface lies above ctx.heightAt: the function by which the bike stands on it, as text, with what it needs.
const source = (f) => readFileSync(new URL(f, import.meta.url), 'utf8').replace(/^(import .*|export .* from .*)$/gm, '').replace(/^export /gm, '');
const results = await city.page.evaluate(({ routes, ground }) => {
  const drawn = new Function(`${ground}\nreturn surface;`)();
  const { ctx } = window.__game, floor = ctx.floor;
  // Pavements are only laid near the camera: ask for them where they will be.
  ctx.floor = { slab: (x, z) => ctx.heightAt(x, z) + ctx.streetDetails.pavedAt(x, z) };
  const me = ctx.player.position, kept = me.clone();
  const EVERY = 2, REACH = 5, NARROW = 2, NARROW_ONE_WAY = 1.5, STEP = 0.06, CLOSE = 0.25; // m
  const WAYS = new Set(['cycleway', 'path', 'track', 'footway', 'pedestrian', 'living_street']);
  const OWN = new Set(['cycleway', 'path']);
  const surface = (seg, x, z) => ctx.heightAt(x, z, ctx.bridges.heightOn(seg.way, x, z) ?? ctx.groundAt(x, z));

  /** Puts samples in a row into places: [{ x, z, m, what }], m metres long. */
  const places = (found) => {
    const list = [];
    for (const f of found) {
      const last = list.at(-1);
      if (last && f.at - last.to <= 3 * EVERY && last.what === f.what) { last.to = f.at; last.m = last.to - last.from + EVERY; } else list.push({ x: Math.round(f.x), z: Math.round(f.z), what: f.what, from: f.at, to: f.at, m: EVERY });
    }
    return list.map(({ x, z, what, m }) => ({ x, z, what, m: Math.round(m) }));
  };

  const all = routes.map(({ n, p, k }) => {
    const found = { missing: [], narrow: [], step: [], wall: [], post: [] };
    let at = 0, metres = 0, carry = 0;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const ax = p[i] / 10, az = -p[i + 1] / 10, bx = p[i + 2] / 10, bz = -p[i + 3] / 10, len = Math.hypot(bx - ax, bz - az);
      const own = k[i / 2] === '0';
      if (own) metres += len;
      let d = carry;
      for (; d < len; d += EVERY) {
        if (!own) continue; // in the street itself, or pushed across: not a path
        const x = ax + (bx - ax) * d / len, z = az + (bz - az) * d / len, s = at + d;
        const hit = ctx.nearestRoad(x, z, REACH, (r) => OWN.has(r.cls));
        if (!hit) {
          if (ctx.nearestRoad(x, z, REACH, (r) => !WAYS.has(r.cls)) && ctx.streetDetails.paintAt(x, z)?.bikes.some((b) => b.own)) continue; // a lane of its own, painted on the street
          const other = ctx.nearestRoad(x, z, REACH, (r) => WAYS.has(r.cls));
          found.missing.push({ x, z, at: s, what: other ? other.seg.cls : 'nothing' });
          continue;
        }
        const w = hit.seg.halfAt ? 2 * hit.seg.halfAt(hit.x, hit.z) : hit.seg.width;
        if (w < (hit.seg.way.ow ? NARROW_ONE_WAY : NARROW)) found.narrow.push({ x: hit.x, z: hit.z, at: s, what: hit.seg.cls });
        const dx = Math.sin(hit.dir), dz = Math.cos(hit.dir), y = surface(hit.seg, hit.x, hit.z);
        me.set(hit.x, y, hit.z); // what is a wall depends on where the bike is: on a bridge or under it
        // Along the route, on the path nearest to it: straight on, a path that ends at another one would go on over the grass.
        const on = (e) => {
          const f = Math.min(1, (d + e) / len), q = ctx.nearestRoad(ax + (bx - ax) * f, az + (bz - az) * f, REACH, (r) => OWN.has(r.cls));
          return q && { x: q.x, z: q.z, h: ctx.heightAt(q.x, q.z, y) + drawn(ctx, q.x, y, q.z) };
        };
        for (let e = 0, last = on(0); e < EVERY; e += CLOSE) {
          const next = on(e + CLOSE), rise = next && last && Math.hypot(next.x - last.x, next.z - last.z) < 3 * CLOSE ? Math.abs(next.h - last.h) : 0; // further: now it follows another path beside it
          last = next;
          if (rise > STEP + CLOSE * 0.1) { found.step.push({ x: hit.x, z: hit.z, at: s, what: `${Math.round(rise * 100)} cm`.replace(/^\d{3,} cm/, 'over a metre') }); break; }
        }
        const sides = [0, Math.max(0, Math.min(0.8, w / 2 - 0.35))].flatMap((o) => (o ? [o, -o] : [0]));
        if (sides.some((o) => ctx.blockedAt(hit.x + dz * o, hit.z - dx * o))) found.wall.push({ x: hit.x, z: hit.z, at: s, what: 'solid' });
        for (const o of sides) {
          const post = [1, -1].map((q) => ctx.postAt(hit.x + dz * o, hit.z - dx * o, 0.35, dx * q, dz * q, y)).find(Boolean);
          if (post) { found.post.push({ x: hit.x, z: hit.z, at: s, what: post.kind }); break; }
        }
      }
      carry = d - len;
      at += len;
    }
    return { n, metres: Math.round(metres), ...Object.fromEntries(Object.entries(found).map(([c, f]) => [c, places(f)])) };
  });
  me.copy(kept);
  ctx.floor = floor;
  return all;
}, { routes, ground: `${source('../src/core/geo.js')}\nconst KERBED = new Set(${JSON.stringify([...KERBED])});\n${source('../src/bike/ground.js')}` });

// Bike lanes painted on streets, as the aerial photo of 2025 or OpenStreetMap shows them: [x, z, lanes of their own, bikes painted among the cars].
const LANES = [[728, 1318, 2, 0], [-1149, 2869, 1, 0], [-2421, 2558, 1, 0], [2060, -1189, 1, 0], [1916, -817, 0, 1], [-220, 235, 0, 1], [-115, 536, 1, 0], [-130, 1500, 0, 0], [681, 1144.6, 1, 0]];
const laned = await city.page.evaluate((all) => all.map(([x, z]) => {
  const p = window.__game.ctx.streetDetails.paintAt(x, z), bikes = p?.bikes ?? [];
  const lined = bikes.filter((b) => b.own && p.lines.some((l) => l.gap === 0 && l.off * b.side > 0 && Math.abs(p.half - Math.abs(l.off) - 1.5) < 0.2));
  return [lined.length, bikes.filter((b) => !b.own).length];
}), LANES);
// What is painted at places looked up in the city's aerial photo of 2025: z a zebra, b squares for bikes, r red asphalt, - nothing.
const PAINT = [[1151, 794, 'b'], [-1936, -1441, 'zbr'], [-477, 1251, 'zbr'], [1273, 1862, 'zb'], [2227, -931, 'b'], [-3257, 1706, 'br'], [741, 828, 'zb'], [-1025, 962, '-'], [2485, -747, '-']];
const painted = await city.page.evaluate((places) => places.map(([x, z]) => {
  const near = window.__game.ctx.streetDetails.crossings.filter((c) => Math.hypot(c.x - x, c.z - z) < 5), has = (k) => near.some((c) => c[k]);
  return near.length ? (has('zebra') ? 'z' : '') + (has('bikes') ? 'b' : '') + (has('red') ? 'r' : '') || '-' : 'no crossing';
}), PAINT);

// Every cycle path in the city, not only the main routes: how much of its edge lies in a house or behind a wall.
const edges = await city.page.evaluate(async () => {
  const { ctx } = window.__game, me = ctx.player.position, kept = me.clone(), EVERY = 4;
  const list = [];
  for (const s of (await ctx.load('roads')).segments) {
    if (s.c !== 'cycleway' || s.br || s.tu || s.lv) continue;
    const half = (s.w ?? 26) / 20 - 0.35;
    for (let i = 0, carry = 0; i + 3 < s.p.length; i += 2) {
      const ax = s.p[i] / 10, az = -s.p[i + 1] / 10, dx = s.p[i + 2] / 10 - ax, dz = -s.p[i + 3] / 10 - az, len = Math.hypot(dx, dz);
      for (; carry < len; carry += EVERY) {
        const x = ax + dx * carry / len, z = az + dz * carry / len;
        me.set(x, ctx.groundAt(x, z), z);
        if ([0, half, -half].some((o) => ctx.blockedAt(x - dz / len * o, z + dx / len * o))) list.push([Math.round(x), Math.round(z)]);
      }
      carry -= len;
    }
  }
  me.copy(kept);
  return { m: list.length * EVERY, list };
});

// Nor may a wall, house, railing or water shut the middle of one, for longer than a rider can miss: 1.5 m.
const shut = await city.page.evaluate(async () => {
  const { ctx } = window.__game, me = ctx.player.position, kept = me.clone(), EVERY = 0.5, list = [];
  ctx.placing = true; // not traffic: a car may be just passing where the test before left the bike
  for (const s of (await ctx.load('roads')).segments) {
    if (s.c !== 'cycleway' || s.tu) continue;
    let run = null;
    for (let i = 0; i + 3 < s.p.length; i += 2) {
      const ax = s.p[i] / 10, az = -s.p[i + 1] / 10, dx = s.p[i + 2] / 10 - ax, dz = -s.p[i + 3] / 10 - az, n = Math.ceil(Math.hypot(dx, dz) / EVERY) || 1;
      for (let k = 0; k < n; k++) {
        const x = ax + dx * k / n, z = az + dz * k / n;
        me.set(x, ctx.bridges.heightOn(s, x, z, 1) ?? ctx.groundAt(x, z), z);
        // As wide as a bike with its rider is to whatever it runs into.
        const l = Math.hypot(dx, dz) || 1, hit = [0, -0.42, 0.42].map((o) => ctx.blockedAt(x - dz / l * o, z + dx / l * o)).find(Boolean);
        if (!hit) run = null; else if (run) run.m += EVERY; else list.push(run = { x: Math.round(x), z: Math.round(z), m: EVERY, what: hit.kind });
      }
    }
  }
  ctx.placing = false;
  me.copy(kept);
  return list.filter((r) => r.m > 1.5);
});

// The middle of paths as the city has measured it: how far the game's path is beside it.
const { places: middles } = JSON.parse(readFileSync(new URL('./fixtures/path-middles.json', import.meta.url), 'utf8'));
const beside = await city.page.evaluate((all) => all.map(([x, z]) => {
  const hit = window.__game.ctx.nearestRoad(x, z, 5, (r) => r.cls === 'cycleway');
  return [x, z, hit ? Math.hypot(hit.x - x, hit.z - z) : 5];
}), middles);

const errors = await city.errors();
await city.close();
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/bike-routes.json`, JSON.stringify(results));

const list = process.argv.includes('--list'), sum = (c, f) => results.reduce((n, r) => n + f(r[c]), 0), metres = (l) => l.reduce((n, p) => n + p.m, 0);
console.log(`${'route'.padEnd(34)}  length ${Object.keys(LIMITS).map((c) => c.padStart(16)).join('')}`);
for (const r of results) console.log(`${r.n.padEnd(34)} ${String(r.metres).padStart(5)} m ${Object.keys(LIMITS).map((c) => `${r[c].length} (${metres(r[c])} m)`.padStart(16)).join('')}`);
let bad = errors.length;
for (const e of errors.slice(0, 5)) console.log('FAIL page error:', e);
for (const [c, limit] of Object.entries(LIMITS)) {
  const places = sum(c, (l) => l.length), m = sum(c, metres), ok = (IN_METRES.has(c) ? m : places) <= limit;
  if (!ok) bad++;
  near(SAYS[c], IN_METRES.has(c) ? m : places, limit);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${SAYS[c]}: ${places} places, ${m} m (at most ${limit} ${IN_METRES.has(c) ? 'm' : 'places'})`);
  if (!ok || list) for (const r of results) for (const p of r[c].slice(0, list ? 99 : 3)) console.log(`       ${p.x},${p.z}  ${p.m} m  ${p.what}  (${r.n})`);
}
const off = beside.filter(([, , d]) => d > 0.5);
if (off.length) bad++;
console.log(`${off.length ? 'FAIL' : 'ok  '} ${middles.length} paths lie within 0.5 m of where the city has measured them${off.map(([x, z, d]) => `; ${x},${z}: ${d.toFixed(1)} m`).join('')}`);
console.log(`${edges.m <= IN_WALLS ? 'ok  ' : 'FAIL'} the edge of a cycle path lies in a house or behind a wall for ${edges.m} m in the whole city (at most ${IN_WALLS} m)`);
if (edges.m > IN_WALLS) bad++;
if (shut.length) bad++;
console.log(`${shut.length ? 'FAIL' : 'ok  '} no cycle path in the whole city is shut across its middle${shut.map((r) => `; ${r.x},${r.z}: ${r.m} m, ${r.what}`).join('')}`);
if (list) console.log(`       ${edges.list.map((p) => p.join()).join('  ')}`);
LANES.forEach(([x, z, own, among], i) => {
  const ok = laned[i][0] === own && laned[i][1] === among;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} bike lanes at ${x},${z}: ${laned[i].join(' with a line, bikes only: ')} (expected ${own}, ${among})`);
});
PAINT.forEach(([x, z, want], i) => {
  if (painted[i] !== want) bad++;
  console.log(`${painted[i] === want ? 'ok  ' : 'FAIL'} the crossing at ${x},${z} is painted ${painted[i]}, in reality ${want}`);
});
const { segments } = JSON.parse(readFileSync(new URL('../public/data/roads.json', import.meta.url), 'utf8'));
// Where people walk on slabs (2) or reddish asphalt (7) beside the asphalt for bikes: pipeline/walk_sides.py.
const LAID = { 2: 7.5, 7: 1.2 }, laidPaths = segments.filter((s) => s.c === 'cycleway' && s.s); // km at least: 9.3 and 1.6 on 30 December
const km = (list) => list.reduce((sum, { p }) => { for (let i = 2; i < p.length; i += 2) sum += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) / 1e4; return sum; }, 0);
const wrong = laidPaths.filter((s) => !LAID[s.s] || !(s.f > 1)), laid = Object.keys(LAID).map((kind) => km(laidPaths.filter((s) => s.s === +kind))), laidOk = !wrong.length && Object.values(LAID).every((least, i) => laid[i] >= least);
if (!laidOk) bad++;
console.log(`${laidOk ? 'ok  ' : 'FAIL'} beside a cycle path people walk on slabs for ${laid[0].toFixed(1)} km and on reddish asphalt for ${laid[1].toFixed(1)} km (at least ${Object.values(LAID).join(' and ')}), nowhere without a line between${wrong.map((s) => `; ${s.p[0] / 10},${-s.p[1] / 10}`).join('')}`);
// Paths on either side of a main street, each for one direction: pipeline/one_way_paths.py. Bikes keep to the middle of their side there, and no dashes divide it.
const ONE_WAY = 26, oneWays = segments.filter((s) => s.c === 'cycleway' && s.ow), dashed = oneWays.filter((s) => linesOf(s).some((l) => l.gap)); // km at least: 31.5 on 30 December
const oneWayOk = km(oneWays) >= ONE_WAY && !dashed.length;
if (!oneWayOk) bad++;
console.log(`${oneWayOk ? 'ok  ' : 'FAIL'} ${km(oneWays).toFixed(1)} km of cycle path are for one direction (at least ${ONE_WAY}), ${dashed.length} of them with a line down the middle all the same`);
// A side for bikes of less than 1.85 m, on a divided path: often the two measured edges are of that side alone, and people walk beside them (pipeline/whole_paths.py).
const TIGHT = 10, tight = segments.filter((s) => s.c === 'cycleway' && !s.br && !s.tu && dividedPath(s)?.ride.w < 1.85); // km at most: 8.3 on 30 December, 12.2 before it
if (km(tight) > TIGHT) bad++;
near('km of divided cycle path with less than 1.85 m for bikes', km(tight), TIGHT);
console.log(`${km(tight) <= TIGHT ? 'ok  ' : 'FAIL'} ${km(tight).toFixed(1)} km of divided cycle path have less than 1.85 m for bikes (at most ${TIGHT})`);
const { found: under, metres: covered } = underStreets(segments);
if (covered > UNDER_STREETS) bad++;
near('m of cycle path under a street beside it', covered, UNDER_STREETS);
console.log(`${covered <= UNDER_STREETS ? 'ok  ' : 'FAIL'} streets cover the cycle path beside them for ${covered} m in the whole city (at most ${UNDER_STREETS} m)`);
if (list) for (const q of under.filter((r) => r.over > 1)) console.log(`       ${q.x},${q.z}  ${q.over.toFixed(1)} m  ${q.street}`);
// Between a kerb and the path close beside it no grass is left: a path 2 m wide north of a street 6 m wide, `gap` m from it.
const beside6 = (gap, c = 'residential', more = []) => pathRise([{ t: 'road', c, w: 60, p: [0, 0, 1000, 0] }, ...more]).strips(Float64Array.of(10, -4 - gap, 90, -4 - gap), 2)
  .map(({ xz, halves }) => [xz[0], xz.at(-2), -xz[1] - halves[0], -xz[1] + halves[0]].map((v) => +v.toFixed(2)).join());
for (const [what, got, want] of [
  ['0.5 m from a kerb is paved up to it, on that side only', beside6(0.5), '10,90,3.1,3.56'], // m along the street, and from its middle
  ['0.5 m from a kerb leaves a side street 6 m wide free', beside6(0.5, 'residential', [{ t: 'road', c: 'residential', w: 60, p: [500, 0, 500, 500] }]), '10,46.88,3.1,3.56 53.13,90,3.1,3.56'], // to 0.16 m
  ['1.2 m from a kerb keeps its grass', beside6(1.2), ''], ['against the kerb needs nothing', beside6(0), ''], ['beside a lane without a kerb stays as it is', beside6(0.5, 'service'), ''],
]) {
  const ok = got.join(' ') === want;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} a cycle path ${what}${ok ? '' : `: ${got.join(' ') || 'nothing'}, expected ${want || 'nothing'}`}`);
}
// Where a path goes on wider, or with its line further to one side, edges and lines run over along a slope: they arrive where the next path has them.
const gaps = [];
for (const [s, ends] of pathJoints(segments)) {
  const { xz, lines, wedges } = slopedPath(s, flatToXZArray(s.p), ends);
  ends.forEach((next, end) => {
    if (!next) return;
    const x = xz.at(end ? -2 : 0), z = xz.at(end ? -1 : 1), wide = roadWidth(next.o) / 2;
    const reach = Math.max(roadWidth(s) / 2, ...wedges.flatMap((w) => { const i = end ? w.halves.length - 1 : 0, far = Math.hypot(w.xz[2 * i] - x, w.xz[2 * i + 1] - z); return far < wide + 1 ? [far + w.halves[i] * Math.hypot(1, w.slants[i])] : []; }));
    const theirs = linesOf(next.o), off = Math.max(0, ...lines.at(end ? -1 : 0).map((l) => { const o = theirs.find((q) => !q.gap === !l.gap); return o && dividedPath(s) && dividedPath(next.o) && !s.s && !next.o.s ? Math.abs(Math.abs(end ? l.to : l.off) - Math.abs(o.off)) : 0; }));
    if (wide - reach > 0.16 || off > 0.16) gaps.push(`${x.toFixed(0)},${z.toFixed(0)}`);
  });
}
const widthsOk = !gaps.length && pathJoints(segments).size > 150; // 211 on 31 December
if (!widthsOk) bad++;
console.log(`${widthsOk ? 'ok  ' : 'FAIL'} ${pathJoints(segments).size} cycle paths slope to the width or the line of the next (more than 150), ${gaps.length} of them short of it ${gaps.slice(0, 8).join(' ')}`);
process.exit(bad ? 1 : 0);
