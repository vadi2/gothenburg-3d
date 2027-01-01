// Does the city make sense? Looks for nonsense all over the map: houses on streets and in the water, houses inside each other,
// lamps in walls, shopfronts that face a wall or hang in the air. Prints every find with its place (open it with ?ride&x=..&z=..).
// It fails when there are more finds of a kind than LIMITS allows. When you have fixed some, lower the limit; never raise one.
// The first half needs the data only, the second loads the game once and draws nothing: some 15 seconds together.
// Build first (npm run build). Usage: node tests/city-sense.mjs [outDir]. Writes city-sense.json with all places.
// run-all: 190 s, 7.6 GB
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { isUpstairs } from '../src/bridges/indoors.js';
import { isShip } from '../src/landmarks/ships.js';
import { inReal } from '../src/core/beyond-edge.js';
import { distSqToSegment, flatToXZArray, pointInRing } from '../src/core/geo.js';
import { Grid } from '../src/core/spatial.js';
import { tunnelIn } from '../src/core/tram-tunnels.js';
import { between } from '../src/features/elbow-room.js';
import { cityPage } from './lib/city-page.mjs';
import { near } from './lib/near.mjs';
import { isOpen, middle, openCity, readLayer, share, STREETS } from './lib/sense.mjs';

const GARDEN = /^(planting|planter|fence|grave|door-|garden-)/; // what stands between the houses
const HOLES = {}; // the start of a tram track -> from where to where it runs through a tunnel, in metres along it
for (const s of readLayer('roads').segments) if (s.c === 'tram') { const hole = tunnelIn(flatToXZArray(s.p)); if (hole) HOLES[s.p.slice(0, 2)] = hole; }
const LIMITS = {
  'kerb on a carriageway': 0,
  'landing under or above the street': 0, 'up on the bridge above': 0,
  // Of 525 on 24 December, most were graves and trees in cemetery hedges and letterboxes in garden hedges.
  'garden thing inside another': 4, 'planting inside a building': 4,
  'shelter on a street': 0, // or on a track; fix the data with pipeline/clear_streets.mjs
  'thing inside another': 0, 'post in a guard rail': 0, 'thing on a track': 0, 'masts side by side': 2,
  'building on a street': 1, 'hut on a bridge': 0, 'home on a railway': 0, 'house above the ground': 0, 'building in the water': 0, 'buildings overlap': 7,
  'street ends in nothing': 0, 'landmark without its building': 0, 'two landmarks on one spot': 0, 'street through a house': 0,
  'lamp inside a building': 0, 'bench inside a building': 0, 'bike inside a building': 0, 'bench in the water': 0, 'pole over the water': 0,
  'lamp on the kerb': 30, 'mast on the kerb': 21, // or up to 0.6 m into the street. 17 and 11 on 25 December: a wall or another carriageway right behind them, or a track
  'lamp on a street': 0, 'tree on a street': 0, 'tree on a path': 0, 'tree in a house beyond the map': 0, 'tree in a cutting': 0, 'far tree where one rides': 0, 'tree crown in a house': 14, // 4 on 26 December: stems by the parking deck at (704, 2338), which is drawn 1.8 m narrower than the map has it
  'court cut into squares': 0, 'lookout not joined up': 0, 'terrace not joined up': 0,
  'stop on a street': 0, 'mast on a street': 0,
  'parked car away from the kerb': 0, 'vehicle on a street': 0, 'parked car across a path': 0, 'vehicle inside a building': 0,
  'railing in the way on a bridge': 12, // 2 on 29 December: a railing across another deck or up through it, or on past a sharp bend of its own
  'railing alone in the roadway': 0, // 7 before bridges/loose-rails.js
  'low bridge over a street': 0, 'street without a surface': 0,
  'track without rails': 0, 'rails on the hill above a tunnel': 0, 'street under the ground': 0, 'street too steep': 13, // 3 on 24 December
  'cars drive through a house': 0, 'camera in a parked car': 0, 'landing between parked cars': 0, 'landing off the deck': 0, 'landing against a wall': 0, 'landing across the street': 0,
  'people walk in the carriageway': 10, // lengthways, not where they cross; 237 before 24 December, then 0
  'person inside a building': 0, 'person in the water': 0, 'person off the ground': 0, 'person sits on a street': 0, 'thing above the ground': 2, // a shed and a compost bin on sloping plots, level with the higher side
  'tall grass on paving': 0, 'place without its tall grass': 0, // 597 on 25 December
  'thing inside a terrace': 0, 'terrace in the way': 0, 'terrace into a wall': 0,
  'shop facing a wall': 0, 'shop floating or buried': 0, 'café table off the ground': 0, 'shop door on a carriageway': 16, // narrow streets without a pavement
  'shop in a closed yard': 0, 'shop beside a motorway': 0, // 34 and 1 on 26 December
  'plants before a shop door': 0, 'table or stand in a shop door': 0, 'house before a shop name': 0, // what a house's look draws on its walls the shops know (src/buildings/overhangs.js); if something else of yours came in between, add the shop's point to HUNG in src/features/shops/catalog.js
  'shop front that does not know its windows': 33, // 23 on 30 December, on halls built elsewhere: see endFronts in shops.js. Not the bays of modelled houses (slim), which no drawn wall cuts
  'shop with a namesake down the street': 16, // within 150 m; 6 on 31 December, 231 before. Does it grow? More names for the trade in src/features/shops/catalog.js
  'thing in front of a door': 6, // within 1.3 m of it
  'door facing a wall': 11, 'house without a free door': 2, // of houses that have doors; one inside the wall of the house next door counts too
  'house in a lane': 6, 'wall or water in a lane': 0, // more than 1.2 m in from the edge of the street, where you ride into it
};
// What belongs in the water, each looked at on 25 December: [x, z] of its middle, and what carries it. Yours stands on a pier or floats too: look at it, and add it.
const AFLOAT = [
  [-3440, 1092, 'Eriksberg crane, astride the quay'], [-2828, 728, 'pier shed'], [-2845, 689, 'pier shed'], [-3044, 839, 'on its pier'], [-3007, 690, 'fish shop on the pier'], [-1616, 364, 'Örnen, on its pier'],
  [-612, 202, 'Eira, a ship'], [1710, 1363, 'Lisen, a boat'], [357, -997, 'Astoria, a ship'], [-579, -1080, 'the sauna on stilts'], [-588, -1019, 'on the bathing jetty'],
  [1128, 3118, 'a shed on grass, where the map has a pool that is not drawn'],
  [1762, -3276, 'a boathouse on a foot of stone in the river'],
];
const finds = {}, found = (kind, x, z, what = '') => (finds[kind] ??= []).push([Math.round(x), Math.round(z), what].filter((v) => v !== '').join(' '));
for (const kind of Object.keys(LIMITS)) finds[kind] = [];

// ---------- The data, with today's street widths
const { segments } = readLayer('roads');
const buildings = readLayer('buildings').buildings.filter((b) => !isShip(b));
const city = openCity({ buildings, segments, water: readLayer('water').water });
const street = (e) => e.s.t === 'road' && STREETS.has(e.s.c) && !e.s.br;
const track = (e) => e.s.t === 'rail' && !e.s.br && !(e.s.lv < 0);
for (const h of city.all) {
  const above = city.onViaduct(h);
  if (h.b.c === 'shelter' && h.area < 60 && share(city.pointsIn(h), (x, z) => city.linesAt(x, z).some((e) => street(e) && !(e.s.lv < 0) && !above || track(e))) > 0.1) found('shelter on a street', ...middle(h.rings[0]), `${Math.round(h.area)} m2`);
  if (isOpen(h.b)) continue;
  const points = city.pointsIn(h), at = middle(h.rings[0]), what = `${h.b.n ?? h.b.c ?? 'building'} ${Math.round(h.area)} m2`;
  const gate = city.passages.get(h.b)?.runs.length; // a street through a house, with a gateway
  const on = (test) => share(points, (x, z) => city.linesAt(x, z).some(test));
  if (!gate && on(street) > 0.15) found('building on a street', ...at, what);
  if (h.area < 60 && on((e) => STREETS.has(e.s.c) && e.s.br) > 0.15) found('hut on a bridge', ...at, what);
  if (['detached', 'semidetached_house', 'apartments', 'residential', 'house', 'terrace'].includes(h.b.c) && on(track) > 0.15) found('home on a railway', ...at, what);
  if (share(points, (x, z) => !!city.wetAt(x, z)) > 0.5 && !(h.b.h > 500) && !AFLOAT.some(([x, z]) => Math.hypot(x - at[0], z - at[1]) < 3)) found('building in the water', ...at, what);
  if (!h.b.mh && share(points, (x, z) => city.buildingsAt(x, z).some((o) => o.i < h.i && !isOpen(o.b) && !o.b.mh && Math.abs(o.b.h - h.b.h) < 60)) > 0.3) found('buildings overlap', ...at, what);
}
// Streets and paths through a house have a gateway. Stairs indoors do not need one, nor a way through the house one floor up.
for (const s of segments) {
  if (s.t !== 'road' || s.tu || s.lv < 0 || s.br || s.c === 'steps' || isUpstairs(s)) continue;
  const p = s.p, walls = new Map();
  for (let i = 0; i + 3 < p.length; i += 2) {
    const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 10, n = Math.ceil(L / 0.5);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, x = (p[i] + (p[i + 2] - p[i]) * t) / 10, z = -(p[i + 1] + (p[i + 3] - p[i + 1]) * t) / 10;
      for (const h of city.buildingsAt(x, z)) {
        const open = city.passages.get(h.b)?.pieces ?? [];
        if (isOpen(h.b) || h.b.mh || open.some((_, q) => q % 5 === 0 && distSqToSegment(x, z, open[q], open[q + 1], open[q + 2], open[q + 3]) < open[q + 4])) continue;
        const w = walls.get(h) ?? { x, z, l: 0 };
        w.l += L / n;
        walls.set(h, w);
      }
    }
  }
  for (const [h, w] of walls) if (w.l > 2) found('street through a house', w.x, w.z, `${s.n ?? s.c} ${h.b.n ?? h.b.c ?? ''}`.trim());
}
// Larger streets do not simply stop: every end meets another street, or the edge of the map.
const ends = new Map(), key = (x, y) => `${Math.round(x / 10)},${Math.round(y / 10)}`, [west, south, east, north] = readLayer('meta').extent_m;
for (const s of segments) if (s.t === 'road') for (let i = 0; i < s.p.length; i += 2) { const k = key(s.p[i], s.p[i + 1]); ends.set(k, (ends.get(k) ?? 0) + 1); }
for (const s of segments) {
  if (s.t !== 'road' || !['motorway', 'trunk', 'primary', 'secondary', 'tertiary'].includes(s.c)) continue;
  for (const i of [0, s.p.length - 2]) {
    const x = s.p[i] / 10, y = s.p[i + 1] / 10;
    if (ends.get(key(s.p[i], s.p[i + 1])) < 2 && x > west + 5 && x < east - 5 && y > south + 5 && y < north - 5
      && city.linesAt(x, -y, 1).filter((e) => e.s !== s && e.s.t === 'road').length === 0) found('street ends in nothing', x, -y, `${s.n ?? s.c}`);
  }
}

// ---------- The city as the game furnishes it
const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
let game, exit = 0;
try {
  game = await cityPage();
  const { page } = game, errors = [];
  await page.evaluate(async ([names, holes, upstairs]) => {
    const { ctx, errors } = window.__game, streets = new Set(names), list = [];
    // Furniture and shops are placed after boot, bit by bit: go on until nothing new arrives for a while.
    let steps = 0;
    for (let quiet = 0, seen = 0; quiet < 300 && steps < 6000; steps++) {
      ctx._update(0.05);
      const n = ctx.posts.length + !!ctx.shops + !!ctx.trees;
      if (n !== seen || !ctx.shops || !ctx.trees || !ctx.lampHeads || !ctx.stats.parked) { seen = n; quiet = 0; } else quiet++;
      if (steps % 5 === 0) await new Promise((q) => { setTimeout(q, 0); });
    }
    const isStreet = (s) => streets.has(s.cls) && !s.bridge;
    const withCars = (s) => isStreet(s) && s.no !== 1; // what closes a street to cars stands on it, but never on one that has cars
    const onStreet = (x, z, inset, which = isStreet) => { const q = ctx.nearestRoad(x, z, 8, which); return !!q && q.dist < (q.seg.halfAt?.(x, z) ?? q.seg.width / 2) - inset; };
    /** What a point is well inside of: not merely touching a wall. */
    const inside = (x, z, r, own = null) => { // own: the shop whose own terrace may be there
      let hit = null;
      for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const c = ctx.blockedAt(x + a, z + b); if (!c || (own && c.kind === 'terrace' && c.data === own)) return null; hit ??= c.kind; }
      return hit;
    };
    // Tracks, by the 10 m cells they run through.
    const { segments } = await ctx.load('roads'), rails = new Map();
    for (const s of segments) {
      if (s.t !== 'rail' || s.tu) continue;
      for (let i = 0, p = s.p; i + 3 < p.length; i += 2) {
        const o = { ax: p[i] / 10, az: -p[i + 1] / 10, bx: p[i + 2] / 10, bz: -p[i + 3] / 10, used: s.c === 'tram' || s.c === 'standard_gauge', s };
        for (let X = Math.floor((Math.min(o.ax, o.bx) - 5) / 10); X <= (Math.max(o.ax, o.bx) + 5) / 10; X++) for (let Z = Math.floor((Math.min(o.az, o.bz) - 5) / 10); Z <= (Math.max(o.az, o.bz) + 5) / 10; Z++) {
          const k = `${X},${Z}`;
          if (rails.has(k)) rails.get(k).push(o); else rails.set(k, [o]);
        }
      }
    }
    /** The way to the middle of every track within 5 m: [metres, x, z, do trams or trains run there at ground level?]. */
    const tracksNear = (x, z) => (rails.get(`${Math.floor(x / 10)},${Math.floor(z / 10)}`) ?? []).map(({ ax, az, bx, bz, used, s }) => {
      const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), tx = ax + t * dx - x, tz = az + t * dz - z;
      return [Math.hypot(tx, tz), tx, tz, () => used && !(s.lv < 0) && !(ctx.bridges.heightOn(s, x + tx, z + tz) - ctx.groundAt(x + tx, z + tz) > 1)];
    }).filter(([d]) => d < 5);
    /** In the middle of a street a tram mast may stand only between two tracks that run along it, not in a junction. */
    const betweenTracks = (x, z) => {
      const near = tracksNear(x, z).sort((a, b) => a[0] - b[0]), seen = new Set();
      if (!near.some(([d, a, b]) => near.some(([e, f, g]) => a * f + b * g < -0.7 * d * e))) return false;
      const [d, a, b] = near[0]; // the way to the track, so a street that runs along it lies square to this
      for (let q; (q = ctx.nearestRoad(x, z, 8, (s) => isStreet(s) && !seen.has(s))); seen.add(q.seg)) {
        if (q.dist < q.seg.width / 2 - 0.4 && Math.abs(a * Math.sin(q.dir) + b * Math.cos(q.dir)) > 0.7 * d) return false;
      }
      return true;
    };
    ctx.placing = true; // walls and water only: a tram that happens to pass a shop is not a wall
    const kinds = {}, solids = [];
    for (const { kind, items, parts, onDeck } of ctx.posts) {
      kinds[kind] = (kinds[kind] ?? 0) + items.length;
      if (onDeck) continue; // on a viaduct, above the streets this looks at
      items.forEach((it, i) => { // the footprint of each, as posts.js reads it
        const s = Math.sin(it.rot || 0), c = Math.cos(it.rot || 0), first = solids.length;
        for (const [ax, az, bx, bz, r] of (typeof parts === 'function' ? parts(it) : parts) ?? []) solids.push([it.x + ax * c + az * s, it.z - ax * s + az * c, it.x + bx * c + bz * s, it.z - bx * s + bz * c, r, kind, i]);
        if (kind !== 'buffer-stop') { // in the way of a tram, which is 2.65 m wide
          const near = solids.slice(first).some(([ax, az, bx, bz, r]) => [0, 0.5, 1].some((f) => tracksNear(ax + (bx - ax) * f, az + (bz - az) * f).some(([d, , , used]) => d - r < 1.3 && used())));
          if (near) list.push(['thing on a track', it.x, it.z, kind]);
        }
        if (kind !== 'vehicle') return;
        const w = it.type.width / 2 - 0.1, l = it.type.length / 2 - 0.1;
        const corners = [[w, l], [-w, l], [-w, -l], [w, -l]].map(([a, b]) => [it.x + a * c + b * s, it.z - a * s + b * c]);
        const wall = corners.map(([x, z]) => ctx.blockedAt(x, z)?.kind).find((k) => k);
        if (wall) list.push([`car with a corner in the ${wall}`, it.x, it.z]);
        if (!it.kerb && corners.some(([x, z]) => onStreet(x, z, 0.1))) list.push(['car with a corner on a street', it.x, it.z]);
      });
      for (const item of items) {
        const { x, z } = item, hit = inside(x, z, 0.3);
        if (hit === 'building') list.push([`${kind} inside a building`, x, z]);
        else if (hit === 'water') list.push([`${kind} in the water`, x, z]);
        else if (hit === 'terrace') list.push(['thing inside a terrace', x, z, kind]);
        if ((kind === 'signal' || kind === 'sign') && ctx.bridges.inWater(x, z)) { // blockedAt, which inside() asks, lets riders half a metre past the railing and round the end of a bridge
          const on = ctx.bridges.deckAt(x, z, Infinity);
          if (!on?.drawn && !on?.wedge) list.push(['pole over the water', x, z, kind]);
        }
        if (item.kerb) { // parked along a street: both ends right at its kerb, so that there is room to pass and it blocks no other street
          for (const e of [-2, 2]) {
            const q = ctx.nearestRoad(x + Math.sin(item.rot) * e, z + Math.cos(item.rot) * e, 8, isStreet), inset = q ? q.seg.width / 2 - q.dist : 0;
            if (inset < 0.7 || inset > 1.35) { list.push(['parked car away from the kerb', x, z, `${inset.toFixed(1)} m`]); break; }
          }
        } else if (onStreet(x, z, 0.4, item.gate ? withCars : isStreet) && !(kind === 'mast' && betweenTracks(x, z))) list.push([`${kind} on a street`, x, z]);
        else if (kind === 'tree' && onStreet(x, z, 0, (s) => !s.bridge && !streets.has(s.cls))) list.push(['tree on a path', x, z]); // a stem is solid: nobody rides through it
        else if (kind === 'vehicle' && !item.kerb && ctx.nearestRoad(x, z, 1, (s) => !s.bridge && !s.tunnel && s.cls !== 'service' && !streets.has(s.cls))) list.push(['parked car across a path', x, z]); // its middle within 1 m of the path's
      }
    }
    // Kerbs end where the carriageway of a side street or a track begins.
    const index = ctx.streetIndexJob.result;
    for (const p of index.kerbed) for (const side of [1, -1]) for (const [[ax, az], [bx, bz]] of ctx.streetDetails.kerbs(p, side)) {
      const n = Math.ceil(Math.hypot(bx - ax, bz - az) * 2) || 1;
      for (let i = 0; i <= n; i++) {
        const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n, o = index.covering(x, z, 1 << 0 | 1 << 3, 0.2); // streets and tracks
        if (o) { list.push(['kerb on a carriageway', x, z, `${p.cls} into ${o.cls ?? 'track'}`]); break; }
      }
    }
    for (const { kind, items, onDeck } of ctx.posts) if ((kind === 'lamp' || kind === 'mast') && !onDeck) for (const { x, z } of items) {
      const q = ctx.nearestRoad(x, z, 9, (s) => isStreet(s) && s.level === 0), inside = q && (q.seg.halfAt?.(x, z) ?? q.seg.width / 2) - q.dist;
      if (q && inside > -0.15 && inside < 0.6) list.push([`${kind} on the kerb`, x, z, `${q.seg.name || q.seg.cls}, ${inside.toFixed(2)} m`]);
    }
    const masts = ctx.posts.filter((p) => p.kind === 'mast').flatMap((p) => p.items);
    masts.forEach((m, i) => { if (masts.some((o, j) => j < i && Math.hypot(o.x - m.x, o.z - m.z) < 2)) list.push(['masts side by side', m.x, m.z]); });
    const named = Map.groupBy(ctx.shops, (s) => s.name);
    for (const s of ctx.shops) {
      if (s.name && named.get(s.name).some((o) => o !== s && Math.hypot(o.x - s.x, o.z - s.z) < 150)) list.push(['shop with a namesake down the street', s.x, s.z, s.name]);
      const at = (d) => [s.x + s.nx * d, s.z + s.nz * d], up = s.y - ctx.heightAt(...at(0.6));
      if (inside(...at(1), 0.1, s) || inside(...at(1.8), 0.1, s)) list.push(['shop facing a wall', s.x, s.z, s.type]);
      if (up > 1 || up < -0.6) list.push(['shop floating or buried', s.x, s.z, `${up.toFixed(1)} m`]);
      if (s.terrace) { // the whole edge of the deck stays clear of streets, and of the line people walk along
        const line = (u, d) => [s.x + s.nz * u + s.nx * d, s.z - s.nx * u + s.nz * d];
        const edge = [-0.5, -0.25, 0, 0.25, 0.5].map((u) => line(u * s.w, s.terrace.depth));
        if (edge.some(([x, z]) => onStreet(x, z, 0) || ctx.nearestRoad(x, z, 1.2, (g) => g.level >= 0))) list.push(['terrace in the way', s.x, s.z, s.type]);
        // A deck over the footway along the houses is fine where people can walk past in front of it.
        const covers = [0.5, 1.2, 1.9, 2.6].some((d) => d < s.terrace.depth && ctx.nearestRoad(...line(0, d), 0.4, (g) => g.level >= 0));
        if (covers && !ctx.nearestRoad(...line(0, s.terrace.depth + 3), 2.9, (g) => g.level >= 0 && ['footway', 'path', 'pedestrian'].includes(g.cls))) list.push(['terrace in the way', s.x, s.z, `${s.type}, no way past`]);
        if (edge.some(([x, z]) => ctx.blockedAt(x, z)?.kind === 'building')) list.push(['terrace into a wall', s.x, s.z, s.type]);
      }
      if (onStreet(...at(0.3), 0.4)) list.push(['shop door on a carriageway', s.x, s.z, s.type]);
      if (!s.indoor) {
        const way = (g) => g.level >= 0 && g.cls !== 'motorway' && g.cls !== 'trunk', lanes = ctx.nearestRoad(...at(2), 18, (g) => g.level >= 0);
        if (lanes && !way(lanes.seg)) list.push(['shop beside a motorway', s.x, s.z, s.name]);
        // Walk outwards from its door, half a metre at a time, until there is a street or path. Its own terrace is no wall.
        const wall = (x, z) => { const c = ctx.blockedAt(x, z); return c && !(c.kind === 'terrace' && c.data === s); };
        const cells = [[0, 0]], seen = new Set(['0,0']), [x, z] = at(2.2);
        let out = false;
        for (let k = 0; k < cells.length && !out; k++) {
          const [i, j] = cells[k];
          out = !!ctx.nearestRoad(x + i / 2, z + j / 2, 0.8, way);
          for (const [u, v] of out ? [] : [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (!seen.has(`${u},${v}`) && !wall(x + u / 2, z + v / 2)) { seen.add(`${u},${v}`); cells.push([u, v]); }
        }
        if (!out) list.push(['shop in a closed yard', s.x, s.z, `${s.name}, ${cells.length / 4} m²`]);
      }
      for (const d of [1, 2]) if (!s.indoor && ctx.postAt(s.x + s.nz * s.door + s.nx * d, s.z - s.nx * s.door + s.nz * d, 0.3)?.kind === 'planting') { list.push(['plants before a shop door', s.x, s.z, `${s.type}, ${d} m`]); break; }
      for (const d of [0.5, 0.8, 1.1]) if (!s.indoor && !s.terrace) {
        const what = ctx.postAt(s.x + s.nz * s.door + s.nx * d, s.z - s.nx * s.door + s.nz * d, 0.35)?.kind;
        if (/^(table|board|goods|door-)/.test(what)) { list.push(['table or stand in a shop door', s.x, s.z, what]); break; }
      }
      if (!s.house && !s.indoor && !s.slim && s.top === undefined) list.push(['shop front that does not know its windows', s.x, s.z, s.type]);
    }
    // Does a ray from the street meet a wall of the houses as drawn before the middle of a shop's name or window?
    const { Vector3, Ray } = ctx.THREE, corners = [new Vector3(), new Vector3(), new Vector3()], hit = new Vector3(), sight = new Ray(), looked = new Map(), covered = new Set(), cell = (v) => Math.floor(v / 8);
    for (const s of ctx.shops) if (!s.indoor && !s.terrace) for (const k of new Set([0.4, 1.4, 2.4].map((d) => `${cell(s.x + s.nx * d)},${cell(s.z + s.nz * d)}`))) looked.set(k, [...(looked.get(k) ?? []), s]);
    ctx.scene.updateMatrixWorld(true);
    ctx.scene.getObjectByName('buildings').traverse((mesh) => {
      if (!mesh.isMesh || mesh.isInstancedMesh) return;
      const { position } = mesh.geometry.attributes, { index } = mesh.geometry;
      for (let i = 0, n = index ? index.count : position.count; i < n; i += 3) {
        corners.forEach((c, j) => c.fromBufferAttribute(position, index ? index.getX(i + j) : i + j).applyMatrix4(mesh.matrixWorld));
        const xs = corners.map((c) => c.x), zs = corners.map((c) => c.z);
        for (let X = cell(Math.min(...xs)); X <= cell(Math.max(...xs)); X++) for (let Z = cell(Math.min(...zs)); Z <= cell(Math.max(...zs)); Z++) for (const s of looked.get(`${X},${Z}`) ?? []) for (const h of [(s.top ?? 3.46) - 0.33, 1.5]) {
          sight.origin.set(s.x + s.nx * 2.4, s.y + h, s.z + s.nz * 2.4); sight.direction.set(-s.nx, 0, -s.nz);
          if (sight.intersectTriangle(...corners, false, hit) && hit.distanceTo(sight.origin) < 2.05) covered.add(s);
        }
      }
    });
    for (const s of covered) list.push(['house before a shop name', s.x, s.z, s.name]);
    for (const t of ctx.cafeTables.items) if (!t.seats || t.shuts) for (const u of [-ctx.cafeTables.chair, 0, ctx.cafeTables.chair]) { // those that stay out at night stand in yards or on a deck
      const x = t.x + Math.cos(t.rot) * u, z = t.z - Math.sin(t.rot) * u, h = ctx.heightAt(x, z);
      const off = t.y - h - Math.max(ctx.streetDetails.pavedAt(x, z) || -Infinity, ctx.floor.above(x, z, h)); // below, some are measured against the slabs as drawn
      if (Math.abs(off) > 0.17) { list.push(['café table off the ground', t.x, t.z, `${off.toFixed(2)} m`]); break; }
    }
    // Two hand-built models of the same house: their roofs cover the same ground. Seen from above, metre by metre.
    const roofs = [];
    for (const name of ['landmarks-city', 'landmarks-buildings']) for (const m of ctx.scene.getObjectByName(name)?.children ?? []) {
      const pos = m.geometry?.attributes.position, index = m.geometry?.index;
      if (!pos || !m.name) continue;
      m.updateWorldMatrix(true, false);
      const e = m.matrixWorld.elements, cells = new Set(), v = [0, 0, 0, 0, 0, 0];
      for (let t = 0, n = index ? index.count : pos.count; t + 2 < n; t += 3) {
        let low = Infinity;
        for (let k = 0; k < 3; k++) {
          const i = index ? index.getX(t + k) : t + k, x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
          low = Math.min(low, y); v[2 * k] = e[0] * x + e[4] * y + e[8] * z + e[12]; v[2 * k + 1] = e[2] * x + e[6] * y + e[10] * z + e[14];
        }
        const [ax, az, bx, bz, cx, cz] = v, area = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
        if (low < 3 || Math.abs(area) < 0.02) continue;
        for (let x = Math.ceil(Math.min(ax, bx, cx)); x <= Math.max(ax, bx, cx); x++) for (let z = Math.ceil(Math.min(az, bz, cz)); z <= Math.max(az, bz, cz); z++) {
          const p = ((bx - x) * (cz - z) - (bz - z) * (cx - x)) / area, q = ((cx - x) * (az - z) - (cz - z) * (ax - x)) / area;
          if (p >= 0 && q >= 0 && p + q <= 1) cells.add((x + 20000) * 40000 + z + 20000);
        }
      }
      if (cells.size > 20) roofs.push([m.name, cells, m.position.x, m.position.z]);
    }
    for (const [i, [a, A]] of roofs.entries()) for (const [b, B, x, z] of roofs.slice(i + 1)) {
      let both = 0;
      for (const c of A.size < B.size ? A : B) if ((A.size < B.size ? B : A).has(c)) both++;
      if (both > 0.2 * Math.min(A.size, B.size)) list.push(['two landmarks on one spot', x, z, `${a} / ${b}, ${both} m2`]);
    }
    kinds.landmarks = roofs.length;
    ctx.placing = false;
    // Ride along every lane, at the height of the street itself: nothing solid may stand more than 1.2 m in from the edge.
    const CARS = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street']);
    const rider = ctx.player.position, before = [ctx.mode, rider.clone()], MOVES = ['tram', 'car', 'vehicle'];
    let lanes = 0; // km
    ctx.mode = 'ride';
    for (const s of segments) {
      if (s.t !== 'road' || s.tu || !CARS.has(s.c)) continue;
      const p = s.p, i0 = Math.min(2 * Math.floor(p.length / 4), p.length - 4), same = (o) => o.xz.length === p.length && Math.abs(o.xz[0] - p[0] / 10) < 0.01 && Math.abs(o.xz[1] + p[1] / 10) < 0.01;
      const width = ctx.nearestRoad((p[i0] + p[i0 + 2]) / 20, -(p[i0 + 1] + p[i0 + 3]) / 20, 1, same)?.seg.width;
      if (!width) continue;
      const reach = Math.max(0, width / 2 - 1.2), across = Math.max(1, Math.ceil(2 * reach)), hits = [];
      for (let i = 0; i + 3 < p.length; i += 2) {
        const ax = p[i] / 10, az = -p[i + 1] / 10, dx = p[i + 2] / 10 - ax, dz = -p[i + 3] / 10 - az, l = Math.hypot(dx, dz);
        lanes += l / 1000;
        for (let d = 0.5; d < l; d++) for (let k = 0; k <= across; k++) {
          const o = -reach + 2 * reach * k / across, x = ax + (dx * d - dz * o) / l, z = az + (dz * d + dx * o) / l;
          const up = ctx.bridges.heightOn(s, x, z) ?? ctx.groundAt(x, z);
          rider.set(x, ctx.heightAt(x, z, up), z);
          const c = ctx.blockedAt(x, z);
          if (!c || MOVES.includes(c.kind)) continue;
          const near = hits.find((h) => h.kind === c.kind && Math.hypot(h.x - x, h.z - z) < 12); // one for each stretch
          if (near) { near.n++; near.x = x; near.z = z; } else hits.push({ kind: c.kind, x, z, x0: x, z0: z, n: 1 });
        }
      }
      for (const h of hits) list.push([h.kind === 'building' ? 'house in a lane' : 'wall or water in a lane', h.x0, h.z0, `${s.n || s.c}, ${h.kind}, ${h.n} m2`]);
    }
    ctx.mode = before[0]; rider.copy(before[1]);
    if (lanes < 500) errors.push(`rode only ${Math.round(lanes)} km of lanes, too few to check`);
    // Every street and track is drawn: look straight down on the ground, streets, decks and rails every 5 m along each line.
    const CELL = 4, cells = new Map(), lookAt = [], id = (a, b) => a * 100003 + b;
    for (const s of segments) {
      if (s.tu || (s.t !== 'road' && s.t !== 'rail')) continue;
      const side = s.t === 'rail' ? 0.72 : 0; // a rail, not the middle of the track
      const hole = s.c === 'tram' && holes[s.p.slice(0, 2)]; // from where to where a tram tunnel runs, along the track
      let left = 2, along = 0;
      for (let i = 0, p = s.p; i + 3 < p.length; i += 2) {
        const dx = (p[i + 2] - p[i]) / 10, dz = -(p[i + 3] - p[i + 1]) / 10, l = Math.hypot(dx, dz);
        for (; left < l; left += 5) {
          const x = p[i] / 10 + (dx * left - dz * side) / l, z = -p[i + 1] / 10 + (dz * left + dx * side) / l, k = id(Math.floor(x / CELL), Math.floor(z / CELL));
          if (hole && Math.min(Math.abs(along + left - hole[0]), Math.abs(along + left - hole[1])) < 2) continue; // right at the mouth
          const at = { s, x, z, inside: hole && along + left > hole[0] && along + left < hole[1], top: s.sunk ? ctx.bridges.heightOn(s, x, z) : ctx.heightAt(x, z, Infinity), ground: -Infinity, drawn: false };
          lookAt.push(at);
          if (cells.has(k)) cells.get(k).push(at); else cells.set(k, [at]);
        }
        left -= l; along += l;
      }
    }
    /** Calls fn(place, y) for every place under a triangle of the mesh, or at most `near` metres beside one. */
    const under = (mesh, near, fn) => {
      const a = mesh.geometry.attributes.position.array, index = mesh.geometry.index?.array, e = mesh.matrixWorld.elements, n = index?.length ?? a.length / 3;
      const at = (i, k) => { const j = 3 * (index ? index[i] : i); return e[k] * a[j] + e[4 + k] * a[j + 1] + e[8 + k] * a[j + 2] + e[12 + k]; };
      for (let i = 0; i < n; i += 3) {
        const ax = at(i, 0), ay = at(i, 1), az = at(i, 2), bx = at(i + 1, 0) - ax, by = at(i + 1, 1), bz = at(i + 1, 2) - az, cx = at(i + 2, 0) - ax, cy = at(i + 2, 1), cz = at(i + 2, 2) - az;
        const d = bx * cz - cx * bz;
        if (Math.abs(d) < 1e-4) continue; // upright
        const slack = 1e-6 + near * Math.max(Math.hypot(bx, bz), Math.hypot(cx, cz)) / Math.abs(d), low = Math.min(ay, by, cy), high = Math.max(ay, by, cy);
        const x1 = Math.floor((ax + Math.max(0, bx, cx) + near) / CELL), z1 = Math.floor((az + Math.max(0, bz, cz) + near) / CELL);
        for (let X = Math.floor((ax + Math.min(0, bx, cx) - near) / CELL); X <= x1; X++) for (let Z = Math.floor((az + Math.min(0, bz, cz) - near) / CELL); Z <= z1; Z++) {
          for (const p of cells.get(id(X, Z)) ?? []) {
            const u = ((p.x - ax) * cz - cx * (p.z - az)) / d, w = (bx * (p.z - az) - (p.x - ax) * bz) / d;
            if (u >= -slack && w >= -slack && u + w <= 1 + slack) fn(p, Math.min(high, Math.max(low, ay + u * (by - ay) + w * (cy - ay))));
          }
        }
      }
    };
    const SURFACES = ['roads', 'paths', 'landuse', 'passage-floors', 'bridge-surface', 'bridge-structure', 'sunk-roads', 'Götaplatsen', 'Jubileumsbadet', 'flume-bridge', 'gnistang', 'park-brook-slabs'], RAILS = ['rails', 'sunk-rails', 'tram-link-rails', 'bridge-surface', 'bridge-structure', 'bridge-bars', 'bridge-lines'];
    if (!ctx.scene.getObjectByName('Lookout on Sörhallsberget') || !ctx.terraceAt(-2606, 512)) list.push(['lookout not joined up', -2606, 512, 'its model in landmarks-river.js, its floor in the terraceAt of landmarks-buildings.js: without that, the survey walls stand in it too']);
    if (!ctx.scene.getObjectByName("Terrace of Jättesten's boiler house") || !ctx.terraceAt(-3643, -1240) || ctx.heightAt(-3643, -1240) - ctx.bareAt(-3643, -1240) < 0.3) list.push(['terrace not joined up', -3643, -1240, 'its model in landmarks-river.js, its floor in jattesten-boiler-house.js']);
    ctx.scene.updateMatrixWorld(true);
    ctx.scene.traverse((m) => {
      if (m.isMesh && m.userData.terrace) under(m, 0, (p, y) => { if (p.s.t === 'road' && Math.abs(y - p.top) < 0.3 && ctx.terraceAt(p.x, p.z)) p.drawn = true; }); // the stone in front of a landmark
      if (m.isMesh && m.parent.name === 'pitches' && m.children.length) list.push(['court cut into squares', ...m.geometry.attributes.position.array.slice(0, 3).filter((_, i) => i !== 1), 'drawn nearest square first, so the track covers its own grass: noTile in pitches.js']);
      if (!m.isMesh || m.layers.mask === 4 || m.isInstancedMesh || m.children.some((c) => c.isMesh)) return; // cut into tiles: look at those
      const named = (names) => names.includes(m.name) || names.includes(m.parent.name);
      if (named(['terrain'])) under(m, 0, (p, y) => { p.ground = Math.max(p.ground, y); });
      if (named(SURFACES)) under(m, 0.75, (p, y) => { if (p.s.t === 'road' && Math.abs(y - p.top) < 1) p.drawn = true; });
      // A footpath ends at the floor of a playground or a square laid by hand: that floor has to be there, as high as ctx.laidAt says.
      if (named(['pitches'])) under(m, 0, (p, y) => { if (['footway', 'path'].includes(p.s.c) && !p.s.br && Math.abs(y - p.top - ctx.laidAt(p.x, p.z)) < 0.05) p.drawn = true; });
      if (named(['Lisebergsbron'])) under(m, 0, (p, y) => { if (p.s.n === 'Lisebergsbron' && y - p.top > 5) p.drawn = true; }); // a covered footbridge, a model
      if (named(RAILS)) under(m, 0.75, (p) => { if (p.s.t === 'rail') p.drawn = true; });
    });
    const low = []; // one for each bridge
    for (const p of lookAt) {
      const what = `${p.s.n ?? p.s.c}${p.s.br ? ' (bridge)' : ''}`;
      if (p.s.n === 'Lisebergsbron' && ctx.blockedAt(p.x, p.z)?.kind === 'building') continue; // its street goes on indoors, through the hotel's gallery
      if (upstairs.includes(p.s.p.join()) && ['building', 'door'].includes(ctx.blockedAt(p.x, p.z)?.kind)) continue; // one floor up in a house that is closed there (src/bridges/indoors.js)
      const roofed = p.s.sunk && ctx.trenches.at(p.x, p.z, true)?.d < 0; // the covered part of a cutting
      if (p.s.t === 'road' && !roofed && p.ground - p.top > 0.3) list.push(['street under the ground', p.x, p.z, what]);
      // Less than 1.6 m is the edge of a ramp beside the street, not a bridge across it.
      const room = p.top - ctx.groundAt(p.x, p.z);
      if (streets.has(p.s.c) && !p.s.br && room > 1.6 && room < 3.4 && !low.some(([, x, z]) => Math.hypot(x - p.x, z - p.z) < 30)) low.push(['low bridge over a street', p.x, p.z, `${what}, ${room.toFixed(1)} m`]);
      if (p.s.t === 'road' && !p.drawn && p.ground - p.top <= 0.3) list.push(['street without a surface', p.x, p.z, what]);
      if (p.s.t === 'rail' && !p.drawn && !p.inside) list.push(['track without rails', p.x, p.z, what]);
      if (p.inside && p.drawn) list.push(['rails on the hill above a tunnel', p.x, p.z, what]);
    }
    list.push(...low);
    // The steepest streets of Gothenburg climb some 20 m in 100. Driveways and garage ramps may be steeper; bridges and their ramps are not
    // looked at here. Measured over 6 m on what you ride on, a shorter street (from 3 m) over its own length. One find for each hill.
    const hills = [], RUN = 6, ridden = (x, z) => ctx.heightAt(x, z, ctx.groundAt(x, z));
    let climbed = 0;
    for (const s of segments) {
      if (s.t !== 'road' || s.tu || s.br || s.lv || s.sunk || !streets.has(s.c)) continue;
      const line = [], p = s.p;
      for (let i = 0; i + 3 < p.length; i += 2) {
        const ax = p[i] / 10, az = -p[i + 1] / 10, dx = p[i + 2] / 10 - ax, dz = -p[i + 3] / 10 - az, n = Math.round(Math.hypot(dx, dz) / 2) || 1;
        for (let k = 0; k < n; k++) line.push([ax + dx * k / n, az + dz * k / n]);
      }
      line.push([p.at(-2) / 10, -p.at(-1) / 10]);
      const far = (i, k) => Math.hypot(line[k][0] - line[i][0], line[k][1] - line[i][1]);
      const run = Math.min(RUN, Math.max(3, ...line.map((_, k) => far(0, k))));
      for (let i = 0, k = 0; i < line.length; i++) {
        while (k < line.length && far(i, k) < run) k++;
        if (k === line.length) break;
        const [x, z] = line[i], slope = Math.abs(ridden(...line[k]) - ridden(x, z)) / far(i, k);
        climbed += 2;
        if (slope < 0.3) continue;
        const place = { x, z, slope, what: s.n ?? s.c }, hill = hills.find((h) => Math.hypot(h.x - x, h.z - z) < 60);
        if (!hill) hills.push(place); else if (slope > hill.slope) Object.assign(hill, place);
      }
    }
    if (climbed < 500000) errors.push(`measured the slope of only ${Math.round(climbed / 1000)} km of streets`);
    for (const h of hills.sort((a, b) => b.slope - a.slope)) list.push(['street too steep', h.x, h.z, `${h.what}, ${Math.round(h.slope * 100)} %`]);
    let landed = 0;
    if (!lookAt.some((p) => p.ground > -Infinity)) errors.push('found no ground to compare the streets with');
    // Ramps, bridges and what runs beneath them: you land on the street you picked, not under or above it.
    for (const s of segments) {
      if (s.t !== 'road' || s.tu || s.lv || ['motorway', 'trunk', 'steps'].includes(s.c)) continue;
      const i = Math.min(2 * Math.floor(s.p.length / 4), s.p.length - 4), x = (s.p[i] + s.p[i + 2]) / 20, z = -(s.p[i + 1] + s.p[i + 3]) / 20;
      const on = (px, pz) => ctx.bridges.heightOn(s, px, pz) ?? ctx.groundAt(px, pz);
      if (on(x, z) - ctx.groundAt(x, z) < 0.7 && ctx.heightAt(x, z, Infinity) - on(x, z) < 1.3) continue;
      window.__game.land(x, z);
      const p = ctx.player.position;
      landed++;
      if (Math.hypot(p.x - x, p.z - z) < 8 && Math.abs(p.y - on(p.x, p.z)) > 1.5) list.push(['landing under or above the street', x, z, `${s.n || s.c}, ${(p.y - on(p.x, p.z)).toFixed(1)} m`]);
    }
    // No daylight under a wall: the foot of a house, as it is drawn, against the ground along all its walls.
    // The middle one of its corners: a neighbour may go lower at a shared one, and above a gateway a wall starts higher up.
    const feet = new Map(), corner = (x, z) => Math.round(x * 10) * 1e6 + Math.round(z * 10), v = new ctx.THREE.Vector3();
    ctx.scene.getObjectByName('buildings').traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh) return;
      const a = m.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld);
        const k = corner(v.x, v.z);
        if (!(feet.get(k) <= v.y)) feet.set(k, v.y);
      }
    });
    let footed = 0;
    const pieces = Map.groupBy(ctx.buildings.drawn().filter((b) => b.of), (b) => b.of); // a row of garages that goes down a slope in steps: each has a foot of its own
    for (const b of (await ctx.load('buildings')).buildings.flatMap((o) => pieces.get(o) ?? [o])) {
      if (b.mh || b.open) continue; // starts in the air, or is a roof on posts: canopies.js draws it, and what stands at its corners is a neighbour's
      const corners = [];
      for (const r of b.r) for (let i = 0; i < r.length; i += 2) corners.push(feet.get(corner(r[i] / 10, -r[i + 1] / 10)));
      const drawn = corners.filter((y) => y !== undefined).sort((p, q) => p - q);
      if (!drawn.length) continue; // a model of its own
      const foot = drawn[(drawn.length - 1) >> 1];
      footed++;
      let gap = 0.1, at = null;
      for (const r of b.r) for (let i = 0; i < r.length; i += 2) {
        const k = (i + 2) % r.length, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], n = Math.ceil(Math.hypot(dx, dy) / 15); // every 1.5 m
        for (let j = 0; j < n; j++) {
          const x = (r[i] + (dx * j) / n) / 10, z = -(r[i + 1] + (dy * j) / n) / 10, d = foot - ctx.heightAt(x, z);
          if (d > gap) { gap = d; at = [x, z]; }
        }
      }
      if (at) list.push(['house above the ground', ...at, `${b.n ?? b.c ?? ''} ${gap.toFixed(1)} m`]);
    }
    if (footed < 15000) errors.push(`only ${footed} houses were measured against the ground`);
    // Beside parked cars you land next to the row, not in a gap of it, and the camera does not come down in a car. By their own outlines, not ctx.parkedAt.
    const cars = ctx.posts.filter((p) => p.kind === 'vehicle').flatMap((p) => p.items), player = ctx.player;
    /** Metres from the middle of car c: along it and across it. */
    const from = (c, { x, z }) => {
      const dx = x - c.x, dz = z - c.z, s = Math.sin(c.rot), k = Math.cos(c.rot);
      return [Math.abs(dx * s + dz * k), Math.abs(dz * s - dx * k)];
    };
    const inCar = (c, p) => {
      const [along, across] = from(c, p);
      return along < c.type.length / 2 && across < c.type.width / 2 && Math.abs(p.y - c.y) < 2.5;
    };
    // Every car: with every so many, one car more or less in the city and you look at others.
    const rows = new Map(), row = (x, z) => `${Math.floor(x / 20)},${Math.floor(z / 20)}`, eye = new ctx.THREE.Vector3(), aim = new ctx.THREE.Vector3();
    for (const c of cars) { const k = row(c.x, c.z); if (!rows.has(k)) rows.set(k, []); rows.get(k).push(c); }
    const carsBy = ({ x, z }) => [-10, 10].flatMap((i) => [-10, 10].flatMap((j) => rows.get(row(x + i, z + j)) ?? [])); // within 10 m at least
    let kerbside = 0;
    for (const { x, z, rot } of cars) {
      const s = Math.sin(rot), k = Math.cos(rot), at = player.position;
      window.__game.land(x + 3 * k, z - 3 * s); // by a link or a test, and below as from the air
      for (const facing of [null, rot, rot + Math.PI]) {
        if (facing !== null) player.spawnOnRoad(x + 3 * k, z - 3 * s, facing, true);
        if (Math.hypot(at.x - x, at.z - z) < 12) kerbside++;
        const near = carsBy(at), line = near.filter((c) => { // cars parked the way the bike faces, in one line with it
          const [along, across] = from(c, at);
          return along < 6 && across < c.type.width / 2 && Math.abs(at.y - c.y) < 2.5 && Math.abs(Math.cos(player.heading - c.rot)) > 0.97;
        });
        const ahead = line.filter((c) => (c.x - at.x) * Math.sin(player.heading) + (c.z - at.z) * Math.cos(player.heading) > 0).length;
        if ((ahead && ahead < line.length) || near.some((c) => inCar(c, at))) list.push(['landing between parked cars', at.x, at.z]);
        player.chaseView(eye, aim); // where the camera comes to rest
        // Along the street, whichever way: of those that meet here, one has to go where the bike faces. Right at a sharp bend that is the leg 3 m ahead or behind.
        const h = player.heading, goes = (d) => {
          const passed = new Set(), px = at.x + Math.sin(h) * d, pz = at.z + Math.cos(h) * d;
          for (let q; passed.size < 6 && (q = ctx.nearestRoad(px, pz, d ? 3 : 12, (o) => !passed.has(o))); passed.add(q.seg)) if (Math.abs(Math.cos(h - q.dir)) > 0.5) return true; // 60 degrees
          return false;
        };
        if (ctx.nearestRoad(at.x, at.z, 12) && ![0, 3, -3].some(goes)) list.push(['landing across the street', at.x, at.z]);
        if (carsBy(eye).some((c) => inCar(c, eye))) list.push(['camera in a parked car', eye.x, eye.z]);
        if (!ctx.nearestRoad(x + 3 * k, z - 3 * s, 400)) { // no street to go by, as bike.js asks it, from the place you asked for and not from the car: still on its floor, and not against its wall
          if (Math.abs(at.y - ctx.heightAt(x + 3 * k, z - 3 * s)) > 1.05) list.push(['landing off the deck', at.x, at.z]);
          if ([0, 1, 2, 3, 4, 5, 6, 7].some((n) => ctx.blockedAt(at.x + Math.sin(n * Math.PI / 4) * 0.45, at.z + Math.cos(n * Math.PI / 4) * 0.45))) list.push(['landing against a wall', at.x, at.z]);
        }
      }
    }
    // People only live around the bike: land in places spread over the map and look at who is there.
    const visited = new Set();
    let people = 0, onGrass = 0; // people; those who sit on the ground
    const ray = new ctx.THREE.Raycaster();
    /** Is a floor of a hand-built model drawn at this height? It goes on around the person: the seat of a chair is no floor. */
    const drawnUnder = (x, y, z) => {
      const models = []; ctx.scene.updateMatrixWorld();
      ctx.scene.traverse((m) => { if (m.isMesh && !m.isInstancedMesh && m.visible && m.name) models.push(m); });
      const floorAt = (u, v) => {
        ray.set(new ctx.THREE.Vector3(x + u, y + 0.3, z + v), new ctx.THREE.Vector3(0, -1, 0)); ray.near = 0.15; ray.far = 0.45;
        return ray.intersectObjects(models, false).some(({ face }) => face.normal.y > 0.9);
      };
      return floorAt(0, 0) && [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].filter(([u, v]) => floorAt(u, v)).length > 2;
    };
    /** On the step of a tram that stands at a stop, no higher than its floor. By the place, not by who is in ctx.crowd: whoever has just got in is still drawn for a frame. */
    const onTramStep = (x, y, z) => ctx.trams.list.some((t) => t.state === 'dwell' && t.cars.some((c) => {
      const dx = x - c.x, dz = z - c.z, side = dx * c.dz - dz * c.dx, along = dx * c.dx + dz * c.dz; // the doors are at -1.3 m
      return c.visible && Math.abs(along) < 5 && side > -1.9 && side < -1.2 && y > ctx.heightAt(x, z, y) - 0.1 && y < c.y + c.slope * along + 0.85;
    }));
    const starts = segments.filter((s) => s.t === 'road' && !s.tu && !s.br && ['footway', 'pedestrian', 'living_street', 'residential', 'tertiary'].includes(s.c))
      .map(({ p: [x, y] }) => [x / 10, -y / 10, `${Math.floor(x / 12000)},${Math.floor(-y / 12000)}`]);
    for (const [x, z] of [[-2440, -2560], [-2640, -2550], [-2790, -2640]]) starts.push([x, z, `${x},${z}`]); // lawns beyond the old edge, where people sat on the streets
    for (const [x, z, cell] of starts) {
      if (visited.has(cell)) continue;
      visited.add(cell);
      window.__game.land(x, z);
      for (let i = 0; i < 16; i++) { ctx._update(0.05); if (i % 8 === 0) await new Promise((q) => { setTimeout(q, 0); }); }
      const seen = new Set();
      ctx.scene.traverse((m) => {
        if (!m.isInstancedMesh || !m.name.startsWith('people-')) return;
        for (let i = 0, a = m.instanceMatrix.array; i < m.count * 16; i += 16) {
          const [px, py, pz] = [a[i + 12], a[i + 13], a[i + 14]], id = `${px.toFixed(1)},${pz.toFixed(1)}`;
          if (seen.has(id)) continue;
          seen.add(id); people++;
          const hit = inside(px, pz, 0.1);
          const pose = Math.floor(m.geometry.attributes.aAnim.array[i / 4 + 2]); // 3 and 4: on the ground, see people.js
          if (pose === 3 || pose === 4) {
            if (z < -2529) onGrass++; // beyond the old edge, in the north
            if (ctx.farLineAt(px, pz)) list.push(['person sits on a street', px, pz]);
          }
          if (hit === 'building') list.push(['person inside a building', px, pz]);
          else if (hit === 'water') list.push(['person in the water', px, pz]);
          // Bridges have two floors, and a companion may walk half a step beside the deck: any floor within 1 m will do.
          const floors = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([u, v]) => [ctx.heightAt(px + u, pz + v, py), ctx.groundAt(px + u, pz + v)]);
          if (Math.min(...floors.map((y) => Math.abs(py - y))) <= 0.6) continue;
          // heightAt() does not know the decks people sit on. Is there one under this person, within 0.15 m of the feet?
          const deck = ctx.shops.some((q) => { // of a restaurant; its boards are drawn a little after we land
            if (!q.terrace || Math.abs(q.y + q.terrace.floor - py) > 0.15) return false;
            const dx = px - q.x, dz = pz - q.z, out = dx * q.nx + dz * q.nz, along = dx * q.nz - dz * q.nx;
            return out > 0 && out < q.terrace.depth && Math.abs(along) < q.w / 2;
          });
          if (!deck && !onTramStep(px, py, pz) && !drawnUnder(px, py, pz)) list.push(['person off the ground', px, pz]);
        }
      });
    }
    // Grass that nobody mows grows on natural banks and slopes beside highways. It is only drawn round the bike: look at three highways where it
    // once grew out of the paving too, at the pavements of Klippan beside Oscarsleden, at the bank by (1427, 486), and at Stampgatan, a paved street by the canal that need not have any.
    for (const [x, z, any] of [[740, -916], [-2362, 1043], [1739, -1605], [-3278, 1812], [1427, 486], [880, -50, true]]) {
      const grass = ctx.scene.getObjectByName('tall-grass'), a = grass.instanceMatrix.array;
      grass.count = 0; // what was drawn at the place before
      window.__game.land(x, z);
      for (let k = 0; k < 80; k++) { ctx._update(0.05); if (k % 8 === 0) await new Promise((q) => { setTimeout(q, 0); }); } // a few blocks of it per frame
      const count = grass.visible ? grass.count : 0;
      if (!count && !any) list.push(['place without its tall grass', x, z]);
      for (let k = 0; k < count * 16; k += 16) if (ctx.terrain.pavedAt(a[k + 12], a[k + 14]) >= 0.35 || ctx.streetDetails.pavedAt(a[k + 12], a[k + 14]) > 0) list.push(['tall grass on paving', a[k + 12], a[k + 14]]);
    }
    // The lines people walk along: 8 m or more lengthways inside a carriageway, more than 1 m in from its edge. Crossings are fine.
    const KERBED = ['primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'layby'], walkways = ctx.walkways ?? [];
    let walked = 0; // km
    for (const e of walkways) {
      walked += e.len / 1000;
      if (e.cross || e.y > 0.2) continue; // or on a bridge
      for (let i = 0, run = 0; i + 3 < e.xz.length; i += 2) {
        const [ax, az, bx, bz] = e.xz.slice(i, i + 4), l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 2);
        for (let k = 0; k < n; k++) {
          const x = ax + (bx - ax) * (k + 0.5) / n, z = az + (bz - az) * (k + 0.5) / n, q = ctx.nearestRoad(x, z, 9, (g) => KERBED.includes(g.cls) && g.level === 0);
          const along = q && q.dist < q.seg.width / 2 - 1 && Math.abs(Math.sin(q.dir) * (bx - ax) + Math.cos(q.dir) * (bz - az)) > 0.85 * l;
          if (!along) { run = 0; continue; }
          if (run < 8 && run + l / n >= 8) list.push(['people walk in the carriageway', x, z, q.seg.name || q.seg.cls]);
          run += l / n;
        }
      }
    }
    if (walked < 100) errors.push(`only ${Math.round(walked)} km of walkways, too few to check`);
    // Every lane, on the path that cars take: both sides of a car stay out of the houses. One find for each stretch.
    for (let i = 0; i < 4000 && !ctx.traffic.network; i++) { ctx._update(0.05); if (i % 8 === 0) await new Promise((q) => { setTimeout(q, 0); }); }
    const paths = ctx.traffic.network?.lanes ?? [], car = {};
    ctx.placing = true;
    for (const l of paths) {
      if (l.bridge) continue; // under or over the houses
      for (let s = 1, last = -99; s < l.length; s += 2) for (const right of l.laneGap ? [-l.laneGap, l.laneGap] : [0]) {
        ctx.traffic.pointOnLane(l, s, right, car);
        for (const w of [-0.9, 0.9]) {
          const x = car.x - car.dz * w, z = car.z + car.dx * w;
          if (ctx.blockedAt(x, z)?.kind !== 'building') continue;
          if (s - last > 12) list.push(['cars drive through a house', x, z, l.name || l.seg.c]);
          last = s;
        }
      }
    }
    ctx.placing = false;
    // Things that stand on grass or bare ground, against the ground as it is drawn: some of it lies lower than ctx.heightAt.
    const stands = /^(yard-(hedge|shrubs)|plot-(?:fence|wall|blocks|plain|steel|railing)|garden-(table|trampoline|barrel|letterbox|compost|shed|gate|border|roses)|grave-(low|hedge|arch|slab|rough|far|frame)|doorstep$|trees-near|furniture)/;
    const down = new ctx.THREE.Raycaster(), top = new ctx.THREE.Vector3(), south = new ctx.THREE.Vector3(0, -1, 0), place = new ctx.THREE.Matrix4(), measured = new Set();
    down.far = 3;
    for (const [px, pz] of [[604, 3950], [-2129, 2639], [-3048, 2751], [1435, 1141], [300, 2450], [2700, -700]]) {
      window.__game.land(px, pz);
      for (let i = 0; i < 300; i++) { ctx._update(1 / 30); if (i % 10 === 0) await new Promise((q) => { setTimeout(q, 0); }); }
      ctx.scene.updateMatrixWorld(true);
      const floor = [], things = [];
      ctx.scene.traverseVisible((o) => {
        if (!o.isMesh) return;
        let names = ''; for (let p = o; p; p = p.parent) names += `${p.name}/`;
        if (!o.isInstancedMesh) { if (/(^|\/)(terrain|landuse|paths|roads|street-details|track-beds|tram-platforms|bridges?)/.test(names)) floor.push(o); } else if (stands.test(o.name || o.parent?.name)) things.push(o);
      });
      for (const o of things) for (let i = 0, n = 0; i < o.count && n < 40; i++) {
        o.getMatrixAt(i, place);
        const [x, y, z] = [12, 13, 14].map((k) => place.elements[k]), name = o.name || o.parent.name, id = `${name} ${x.toFixed(1)} ${z.toFixed(1)}`;
        if (Math.hypot(x - px, z - pz) > 60 || place.elements[0] ** 2 + place.elements[2] ** 2 === 0 || measured.has(id)) continue;
        n++;
        down.set(top.set(x, y + 1, z), south);
        const hit = down.intersectObjects(floor, false)[0];
        if (!hit) continue;
        measured.add(id);
        if (y - hit.point.y > 0.08) list.push(['thing above the ground', x, z, `${name} ${(y - hit.point.y).toFixed(2)} m`]);
      }
    }
    // The railings of bridges, as drawn. At the end of a deck that goes on nowhere one does stand across it: that is what it is for.
    let panels = 0;
    const seen = new Set();
    ctx.scene.traverse((o) => {
      if (!o.isMesh || !/bridge-bars/.test(o.name + o.parent?.name)) return;
      const p = o.geometry.attributes.position;
      if (seen.has(p)) return; // the meshes of the tiles share it
      seen.add(p);
      for (let i = 0; i < p.count; i += 4) { // four corners each, the first two at the foot, 0.24 m above the deck
        panels++;
        const [a, b] = [i, i + 1].map((k) => [p.getX(k), p.getY(k) - 0.24, p.getZ(k)]), n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.25));
        const wrong = (k) => {
          const [x, foot, z] = a.map((v, j) => v + (b[j] - v) * (k + 0.5) / n);
          if (!ctx.bridges.noRailAt(x, z, foot)) return false;
          const own = ctx.bridges.deckAt(x, z, foot + 0.3)?.piece.d;
          const end = own && [[own.pts[0], own.pts[1]], [own.pts.at(-1), own.pts.at(-2)]].find(([q]) => Math.hypot(q.x - x, q.z - z) < own.hw + 0.5 && Math.abs(q.y - foot) < 0.1);
          if (!end || ctx.bridges.noRailAt(x, z, foot, own)) return true;
          const [q, back] = end, m = Math.hypot(q.x - back.x, q.z - back.z);
          return ctx.bridges.noRailAt(x + (q.x - back.x) / m, z + (q.z - back.z) / m, foot, own); // another deck a metre further on
        };
        const k = Array.from({ length: n }, (_, j) => j).find(wrong);
        if (k === undefined) continue;
        const [x, , z] = a.map((v, j) => v + (b[j] - v) * (k + 0.5) / n), id = `${Math.round(x)} ${Math.round(z)}`;
        if (seen.has(id)) continue;
        seen.add(id); list.push(['railing in the way on a bridge', x, z]);
      }
    });
    // Nor does one stand alone in the roadway, with a deck as high as its foot on both sides: what is left between two cuts (bridges/loose-rails.js).
    const bars = [], ends = new Map(), read = new Set(), near = (x, z) => `${Math.round(x)},${Math.round(z)}`;
    ctx.scene.traverse((o) => {
      if (!o.isMesh || !/bridge-bars/.test(o.name + o.parent?.name) ) return;
      const p = o.geometry.attributes.position;
      if (read.has(p)) return;
      read.add(p);
      for (let i = 0; i < p.count; i += 4) bars.push([i, i + 1].map((k) => [p.getX(k), p.getY(k) - 0.24, p.getZ(k)]));
    });
    for (const b of bars) for (const e of b) { const k = near(e[0], e[2]); if (!ends.has(k)) ends.set(k, []); ends.get(k).push([b, e]); }
    const goesOn = (b, [x, y, z]) => [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => ends.get(`${Math.round(x) + i},${Math.round(z) + j}`)?.some(([o, e]) => o !== b && Math.hypot(e[0] - x, e[1] - y, e[2] - z) < 0.6)));
    for (const b of bars) {
      const [[ax, ay, az], [bx, by, bz]] = b, l = Math.hypot(bx - ax, bz - az);
      if (l > 6 || l < 0.05 || goesOn(b, b[0]) || goesOn(b, b[1])) continue;
      const road = (t, w) => {
        const y = ay + (by - ay) * t, on = ctx.bridges.deckAt(ax + (bx - ax) * t + (bz - az) / l * w, az + (bz - az) * t - (bx - ax) / l * w, y + 0.5);
        return !!on && Math.abs(on.y - y) < 0.5 && (Math.abs(w) < 2 || !on.cap || on.off < on.piece.d.hw ** 2); // past the end of a deck it only guesses
      };
      if ([0.15, 0.5, 0.85].every((t) => [-2, -1.2, -0.6, 0.6, 1.2, 2].every((w) => road(t, w)))) list.push(['railing alone in the roadway', (ax + bx) / 2, (az + bz) / 2, `${l.toFixed(1)} m`]);
    }
    if (panels < 15000) list.push(...Array.from({ length: 99 }, () => ['railing in the way on a bridge', 0, 0, `only ${panels} panels found: are railings missing, or has the mesh another name?`]));
    // Tables and goods outside shops, against the slabs as drawn.
    let laid = 0;
    for (const [px, pz] of [[595, 835], [62, 282], [-620, 966], [-10, 309]]) {
      window.__game.land(px, pz);
      for (let i = 0; i < 300; i++) { ctx._update(1 / 30); if (i % 10 === 0) await new Promise((q) => { setTimeout(q, 0); }); }
      ctx.scene.updateMatrixWorld(true);
      const floor = [];
      ctx.scene.traverseVisible((o) => { let names = ''; for (let p = o; p; p = p.parent) names += `${p.name}/`; if (o.isMesh && !o.isInstancedMesh && /(^|\/)(terrain|landuse|paths|roads|street-details)/.test(names)) floor.push(o); });
      for (const t of [...ctx.cafeTables.items.filter((o) => !o.seats || o.shuts), ...ctx.posts.find((l) => l.kind === 'goods').items]) {
        if (Math.hypot(t.x - px, t.z - pz) > 50) continue;
        down.set(top.set(t.x, t.y + 1, t.z), south);
        const hit = down.intersectObjects(floor, false)[0];
        if (!hit) continue;
        laid++;
        if (Math.abs(t.y - hit.point.y) > 0.08) list.push(['café table off the ground', t.x, t.z, `${(t.y - hit.point.y).toFixed(2)} m from the slabs`]);
      }
    }
    if (laid < 30) errors.push(`only ${laid} tables on the pavement were measured, too few to check`);
    if (measured.size < 500) errors.push(`only ${measured.size} things on the ground were measured, too few to check`);
    if (paths.length < 5000) errors.push(`only ${paths.length} lanes, too few to check`);
    for (const { x, z } of ctx.trees.list) if (ctx.blockedAt(x, z)?.kind === 'outskirts') list.push(['tree in a house beyond the map', x, z]);
    for (const { x, z } of ctx.trees.list) if (ctx.trenches.at(x, z)) list.push(['tree in a cutting', x, z]);
    // The trees of outskirts.js are smooth lumps, to be seen from afar. One rides beyond the old edge too: there trees.js draws them.
    const { extent_m: [w0, s0, e0, n0] } = await ctx.load('meta');
    let lumps = 0;
    ctx.scene.traverse((m) => {
      if (!/^outskirts-(broad|spruce)$/.test(m.name)) return;
      for (let i = 0, a = m.instanceMatrix.array; i < a.length; i += 16, lumps++) {
        const x = a[i + 12], z = a[i + 14];
        if (Math.hypot(Math.max(w0 - x, x - e0, 0), Math.max(-n0 - z, z + s0, 0)) < 180) list.push(['far tree where one rides', x, z]);
      }
    });
    // Under a bridge out there one stays on the street below, also when one starts over (R); without a height one gets the deck.
    for (const [x, z] of [[-4203, 984], [3877, -2739], [-4507, -31], [-4574, 191], [4161, -2145], [3034, 5794], [4006, 5584]]) {
      const ground = ctx.terrain.drawnAt(x, z), below = ctx.heightAt(x, z, ground) - ground, top = ctx.heightAt(x, z) - ground;
      ctx.player.spawn(x, z, 0, ground + below);
      ctx.player.spawnOnRoad(x, z, 0);
      const { x: px, y, z: pz } = ctx.player.position, again = y - ctx.terrain.drawnAt(px, pz);
      if (top < 2) errors.push(`no bridge at ${x}, ${z} any more (${top.toFixed(1)} m): take another one`);
      else if (below > 1.5 || again > 1.5) list.push(['up on the bridge above', x, z, `${below.toFixed(1)} m, starting over ${again.toFixed(1)} m, deck ${top.toFixed(1)} m`]);
    }
    if (onGrass < 10) errors.push(`only ${onGrass} people sat on the lawns beyond the edge, too few to check`);
    if (lumps < 50000) errors.push(`only ${lumps} trees beyond the map were found, too few to check`);
    if (!ctx.stats.outskirts) errors.push('no houses beyond the map, so no tree was checked against them');
    const crowns = ctx.trees.list.flatMap(({ x, z, sp, s, wide, deep, flat, a }) => [x, z, sp, s * wide, deep ?? flat ?? 1, a].map((v) => Math.round(v * 100) / 100));
    const huts = ctx.buildings.data.filter((b) => b.h < 30).map((b) => b.r[0].slice(0, 4).join()); // the game makes many a house without a known height lower
    const walls = ctx.treeWalls.map((b) => b.r[0]); // of landmarks that stand where the map has another house or none. Also low ones: trees.js keeps clear of those too
    window.__sense = { list, kinds, crowns, huts, walls, solids, shops: ctx.shops.length, steps, errors, people, places: visited.size, landed, kerbside, looked: lookAt.length, doors: [...ctx.buildings.entrances] };
  }, [[...STREETS, 'layby'], HOLES, segments.filter(isUpstairs).map((s) => s.p.join())]);
  await game.tidy(); // before the text comes on top: 1 GB
  const r = JSON.parse(await page.evaluate(() => { const text = JSON.stringify(window.__sense); delete window.__sense; return text; })); // as text: Playwright takes half a minute for this many small arrays
  for (const { type, text } of await game.said()) {
    if (type === 'error') errors.push(text);
    const lost = /no building at (-?[\d.]+),(-?[\d.]+)/.exec(text);
    if (lost) found('landmark without its building', +lost[1], +lost[2], text.slice(0, 40));
  }
  for (const f of r.list) found(...f);
  // Every door opens onto something: no wall within 1.5 m, unless the house has no other wall left.
  const homes = new Map(), ways = [];
  for (let i = 0; i < r.doors.length; i += 2) {
    const x = r.doors[i], z = r.doors[i + 1], w = city.wallAt(x, z);
    if (!w) continue;
    const home = homes.get(w.h) ?? { x, z, free: 0 };
    if ([0.25, 0.6, 1, 1.5].some((d) => city.buildingsAt(x + w.nx * d, z + w.nz * d).some((o) => !isOpen(o.b)))) found('door facing a wall', x, z, w.h.b.n ?? w.h.b.c ?? '');
    else { home.free++; ways.push([x + w.nx * 0.85, z + w.nz * 0.85, x + w.nx * 0.95, z + w.nz * 0.95, 0.35]); }
    homes.set(w.h, home);
  }
  for (const [h, { x, z, free }] of homes) if (!free) found('house without a free door', x, z, h.b.n ?? h.b.c ?? '');
  // Leaves may brush a wall, but nobody has a metre of crown in the bedroom. Widths: about those of the models in trees.js.
  // Houses that are on the map but not in the game: a landmark's file lists what was pulled down since (`gone`), next to the houses it models (`at`, `also`, `covers`).
  const files = new URL('../src/features/landmarks/', import.meta.url), sites = [], pulled = new Set();
  for (const f of readdirSync(files)) sites.push(...[(await import(new URL(f, files))).default].flat().filter((site) => site?.at));
  const mapped = ([x, z]) => buildings.filter((b) => pointInRing(x * 10, -z * 10, b.r[0])), modelled = new Set(sites.flatMap((site) => [site.at, ...(site.also ?? []), ...(site.covers ?? [])]).flatMap(mapped));
  for (const point of sites.flatMap((site) => site.gone ?? [])) {
    const b = mapped(point).find((o) => !modelled.has(o) && !pulled.has(o)); // one a point, as in the game
    if (b) pulled.add(b);
  }
  // Of an `open` landmark only the walls it tells itself are real (ctx.treeWalls, below), not the outline on the map: a crown may reach over that, but no tree stands in it.
  const redrawn = new Set(sites.filter((site) => site.solids?.length && site.open && !site.unplanted).flatMap((site) => mapped(site.at)));
  const walls = new Grid(20), span = (ring, k) => ring.filter((_, i) => i % 2 === k);
  for (const flat of r.walls) { const ring = flatToXZArray(flat), xs = span(ring, 0), zs = span(ring, 1); walls.insert(ring, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)); }
  // Outside the map and its strips trees.js plants what outskirts.js sows, and must wait for it.
  let beyond = 0;
  for (let i = 0; i < r.crowns.length; i += 6) { const [x, z] = r.crowns.slice(i, i + 2); if ((x < west || x > east || -z < south || -z > north) && !inReal(x, z)) beyond++; }
  if (beyond < 4000) errors.push(`only ${beyond} trees just outside the map: trees.js did not get those of outskirts.js`);
  if (r.walls.length < 10) errors.push(`only ${r.walls.length} walls of landmarks, too few to check crowns against`);
  if (pulled.size < 10) errors.push(`only ${pulled.size} houses found that were pulled down, too few to be all of them`);
  if (redrawn.size < 20) errors.push(`only ${redrawn.size} houses found whose landmark tells its own walls, too few to be all of them`);
  const huts = new Set(r.huts), tall = (b) => !pulled.has(b) && !huts.has(b.r[0].slice(0, 4).join()) && !isOpen(b); // over a shed a crown has room
  const crosses = (ax, az, bx, bz, ring) => { // a crown goes through a thin wall and ends behind it
    for (let i = 0, k = ring.length - 2; i < ring.length; k = i, i += 2) {
      const [cx, cz, dx, dz] = [ring[k], ring[k + 1], ring[i], ring[i + 1]], side = (px, pz, qx, qz, x, z) => (qx - px) * (z - pz) - (qz - pz) * (x - px);
      if (side(ax, az, bx, bz, cx, cz) * side(ax, az, bx, bz, dx, dz) < 0 && side(cx, cz, dx, dz, ax, az) * side(cx, cz, dx, dz, bx, bz) < 0) return true;
    }
    return false;
  };
  for (let i = 0; i < r.crowns.length; i += 6) {
    const [x, z, sp, size, flat, a] = r.crowns.slice(i, i + 6), reach = [3.7, 2.4, 2.4][sp] * size - 1, s = Math.sin(a), c = Math.cos(a);
    if (city.buildingsAt(x, z).some(({ b }) => redrawn.has(b) && tall(b))) { found('tree crown in a house', x, z, 'its stem'); continue; }
    if (reach <= 0) continue;
    const near = walls.near(x, z, reach);
    for (let k = 0; k < 16; k++) {
      const u = reach * Math.cos(k * Math.PI / 8), v = Math.max(0, (reach + 1) * flat - 1) * Math.sin(k * Math.PI / 8);
      const px = x + c * u + s * v, pz = z - s * u + c * v;
      if (city.buildingsAt(px, pz).some(({ b }) => tall(b) && !redrawn.has(b)) || near.some((ring) => pointInRing(px, pz, ring) || crosses(x, z, px, pz, ring))) { found('tree crown in a house', x, z, `${(2 * reach + 2).toFixed(1)} m wide`); break; }
    }
  }
  // Benches in lamps, bike racks in hire bikes. Rails, fences and hedges are chains whose links do touch.
  const standing = new Grid(4), CHAINS = ['rail', 'barrier', 'railing', 'planting', 'fence'], met = new Set();
  for (const b of r.solids) {
    const [x1, z1, x2, z2, m, kind, i] = b, x = (x1 + x2) / 2, z = (z1 + z2) / 2, box = [Math.min(x1, x2) - m, Math.min(z1, z2) - m, Math.max(x1, x2) + m, Math.max(z1, z2) + m];
    for (const o of standing.near(x, z, Math.max(box[2] - x, box[3] - z))) {
      if (o[5] === kind && (o[6] === i || CHAINS.includes(kind))) continue;
      if (between(b, o) > -0.08) continue;
      const pair = [`${kind} ${i}`, `${o[5]} ${o[6]}`].sort().join();
      if (met.has(pair)) continue;
      met.add(pair);
      const names = [kind, o[5]].sort();
      found(names.some((n) => GARDEN.test(n)) && names.join() !== 'door-bench,lamp' ? 'garden thing inside another' : names.includes('rail') && !names.includes('tree') ? 'post in a guard rail' : 'thing inside another', x, z, names.join(' and '));
    }
    standing.insert(b, ...box);
  }
  for (const w of ways) {
    const o = standing.near(w[0], w[1], 0.6).find((q) => between(w, q) < 0);
    if (o) found('thing in front of a door', w[0], w[1], o[5]);
  }
  console.log(`Looked at ${city.all.length} buildings, ${r.shops} shops and`, JSON.stringify(r.kinds));
  for (const k of ['lamp', 'bench', 'tree', 'bin', 'mast', 'sign', 'bike', 'vehicle', 'pillar']) if (!r.kinds[k]) errors.push(`no ${k} was placed, so none was checked`);
  if (!r.shops) errors.push('no shops were checked');
  if (homes.size < 10_000) errors.push(`only ${homes.size} houses with doors were checked`);
  console.log(`and at ${r.people} people in ${r.places} places, and straight down on streets and tracks in ${r.looked} places, and landed on ${r.landed} ramps and streets under bridges`);
  if (r.landed < 300) errors.push(`only ${r.landed} landings on ramps and under bridges, too few to check`);
  if (r.kerbside < 40000) errors.push(`only ${r.kerbside} landings beside parked cars, too few to check`);
  if (r.people < 100) errors.push(`only ${r.people} people were out, too few to check`);

  for (const [kind, places] of Object.entries(finds).sort((a, b) => b[1].length - a[1].length)) {
    const limit = LIMITS[kind] ?? 0, bad = places.length > limit;
    if (bad) exit = 1;
    console.log(`${bad ? 'FAIL' : 'ok  '} ${kind}: ${places.length} (limit ${limit})${places.length < limit ? ' - lower the limit' : ''}`);
    near(kind, places.length, limit);
    for (const p of places.slice(0, bad ? 40 : 8)) console.log(`       ${p}`);
  }
  for (const e of [...errors, ...r.errors]) { console.log('FAIL', e); exit = 1; }
  writeFileSync(`${out}/city-sense.json`, JSON.stringify(finds, null, 1));
} catch (e) { console.error(e); exit = 1; }
await game?.close();
process.exit(exit);
