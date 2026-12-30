// Pedestrian streets stay free of cars: nothing drives or is parked on a street that is closed to motor traffic, and only
// buses use the bus streets. On one-way streets everybody drives the right way, nobody vanishes where a street ends, and nobody drives into a parked car at the kerb or on a square. First the data (the main shopping streets by name), then the traffic: it lands beside every
// closed street in the city, watches for a minute of game time and measures where the vehicles are. Draws nothing.
// Build first (npm run build). Usage: node tests/closed-streets.mjs [outDir] [--part=1/2]
// --part=1/2 lands in every second place, 2/2 in the others; run-all.mjs runs both.
// run-all: 65 s
import { roadWidth } from '../src/core/road-width.js';
import { STONE_RED, squareRed } from '../src/core/street-stone.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { fillKey } from '../src/traffic/car-park-fill.js';
import { cityPage } from './lib/city-page.mjs';
import { readLayer, STREETS } from './lib/sense.mjs';

const [part, parts] = process.argv.find((a) => a.startsWith('--part='))?.split('=')[1].split('/').map(Number) ?? [1, 1];
if (!(part >= 1 && part <= parts)) throw new Error('--part: expected 1/2 or 2/2');
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };

const roads = readLayer('roads').segments.filter((s) => s.t === 'road');
const length = (p) => { let l = 0; for (let i = 0; i + 3 < p.length; i += 2) l += Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 10; return l; };
const closed = (s) => s.c === 'pedestrian' || s.no === 1 || s.no === 3;
// Metres that must be closed to cars within the city centre, a little less than today's map has.
for (const [name, metres, kind = closed] of [['Kungsgatan', 550], ['Fredsgatan', 190], ['Korsgatan', 270], ['Haga Nygata', 440], ['Postgatan', 200],
  ['Haga Östergata', 40], ['Skolgatan', 110], ['Östra Larmgatan', 120], ['Vasabron', 60, (s) => s.no === 2]]) {
  const is = roads.filter((s) => s.n === name && Math.hypot(s.p[0], s.p[1]) < 15000 && kind(s)).reduce((sum, s) => sum + length(s.p), 0);
  check(`${name} is closed to cars`, is >= metres, `${Math.round(is)} m, at least ${metres}`);
}

// Under the cars on Kungstorget (kungstorget.js) lie setts in arcs (pipeline/market_square.py), not the garden of the map.
const under = readLayer('landuse').landuse.filter((a) => pointInRing(80, 480, a.r[0].map((v, i) => (i & 1 ? -v : v) / 10)));
const setts = under.filter((a) => a.c === 'plaza' && squareRed(a.r[0].map((v, i) => (i & 1 ? -v : v) / 10), 0) === STONE_RED.haga);
check('Kungstorget is paved with setts', setts.length === 1 && under.length === 1, under.map((a) => a.c).join(', '));

// How full the car parks are was counted for these very aisles and rows: whoever changes them runs pipeline/car_park_bays.mjs and car_park_fill.py again.
const has = new Set([...readLayer('roads').segments.filter((s) => s.sc === 'parking_aisle').map((s) => fillKey(s.p)), ...readLayer('bays').rows.map((row) => fillKey(row, 2))]);
const counted = readLayer('car-park-fill').rows, known = counted.filter((row) => has.has(fillKey(row, 2))).length;
check('the counted car parks are on the map', known > 2000 && known > counted.length * 0.95, `${known} of ${counted.length}`);
// Strips of parking beside a street that the map has as one area only, divided into bays by pipeline/bays.py. way: degrees from east to north; slanted in the first two.
for (const [name, x, z, least, way] of [['Ottfjällsgatan', 3034, -1256, 16, 132], ['Liljeforsgatan', 1402, 2463, 13, 91], ['Falkgatan, north side', 2354, -1243, 38, 79], ['Falkgatan, south side', 2354, -1229, 36, 79],
  ['Propellergången', -3203.3, 631.5, 26, 15], ['the car park below the bend of Oscarsleden', -2203.6, 847.2, 13, 120]]) { // the last two traced off the photo: pipeline/traced_bays.py
  const row = readLayer('bays').rows.find(([x0, y0, x1, y1]) => Math.hypot((x0 + x1) / 20 - x, (y0 + y1) / -20 - z) < 4);
  check(`${name} has its parking bays`, row?.[4] >= least && Math.abs(row[7] - way) < 10, `${row?.[4] ?? 0} at ${row?.[7]}°, at least ${least} at ${way}°`);
}

const lines = (list) => list.map((s) => ({ p: s.p.map((v, i) => (i & 1 ? -v : v) / 10), half: roadWidth(s) / 2, name: s.n ?? s.c }));
// Highways are left to the check by lane: where a closed ramp leaves one, the two lie on top of each other for a while.
const flat = roads.filter((s) => !s.tu && !s.br && !s.lv && (!s.no || (s.c !== 'motorway' && s.c !== 'trunk')));
const shut = lines(flat.filter(closed)), open = lines(flat.filter((s) => STREETS.has(s.c) && !closed(s))), busway = lines(flat.filter((s) => s.c === 'service' && s.no === 2));

// Where to land: near every closed street that cars could be on, none of them more than 250 m away from the next. In the middle of
// the street, or, if that is within 4 m of a street for cars, as far from it as the street goes: the rider stands still for a minute, and
// drivers who creep round them in a bend get onto the closed street beside it.
const CLEAR = 4;
const toOpen = (x, z) => {
  let least = Infinity;
  for (const { p, half } of open) for (let k = 0; k + 3 < p.length; k += 2) {
    const dx = p[k + 2] - p[k], dz = p[k + 3] - p[k + 1], t = Math.max(0, Math.min(1, ((x - p[k]) * dx + (z - p[k + 1]) * dz) / (dx * dx + dz * dz || 1)));
    least = Math.min(least, Math.hypot(x - p[k] - dx * t, z - p[k + 1] - dz * t) - half);
  }
  return least;
};
function clearPoint(p, x, z) {
  let best = [x, z], most = toOpen(x, z);
  if (most >= CLEAR) return best;
  for (let k = 0; k + 3 < p.length; k += 2) for (let n = Math.ceil(Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]) / 10), i = 0; i <= n; i++) {
    const at = [(p[k] + (p[k + 2] - p[k]) * i / (n || 1)) / 10, -(p[k + 1] + (p[k + 3] - p[k + 1]) * i / (n || 1)) / 10], room = toOpen(...at);
    if (room > most) { most = room; best = at; }
  }
  return best;
}
const all = [];
for (const s of roads) if (STREETS.has(s.c) ? s.no : s.c === 'pedestrian' && Math.hypot(s.p[0], s.p[1]) < 9000) {
  if (s.tu) continue;
  const i = s.p.length >> 2 << 1, x = s.p[i] / 10, z = -s.p[i + 1] / 10;
  if (!all.some(([a, b]) => Math.hypot(a - x, b - z) < 250)) all.push(clearPoint(s.p, x, z));
}
const places = [...all.filter((_, i) => i % parts === part - 1), [-2825, 111]]; // and Östra Eriksbergsgatan, whose buses have a street of their own

// Where traffic may leave the city: tunnel mouths and the edge of the map.
const mouths = roads.filter((s) => s.tu && STREETS.has(s.c)).flatMap((s) => { const p = s.p.map((v, i) => (i & 1 ? -v : v) / 10), q = []; for (let i = 0; i < p.length; i += 2) q.push([p[i], p[i + 1]]); return q; });
const [west, south, east, north] = readLayer('meta').extent_m;
const mayLeave = (x, z) => x < west + 60 || x > east - 60 || -z < south + 60 || -z > north - 60 || mouths.some(([a, b]) => Math.hypot(a - x, b - z) < 90);

// Where a bike is left standing in the lane, beside cars in a lay-by: x, z and which way it points. By turns, so that each begins with other cars: a bike set down
// 1 m from where it was may stand right before the bumper of one that was just passing it.
const STANDS_AT = [['Järntorget', -868.1, 882.5, 2.86], ['Mölndalsvägen', 1854.2, 2291.7, -2.5], ['Järntorget', -867.2, 882.8, 2.86], ['Mölndalsvägen', 1897.6, 2390.5, 0.47]];

let city;
try {
  city = await cityPage({ looks: false });
  const { page } = city;
  const r = await page.evaluate(async ({ places, shut, open, busway, standsAt }) => {
    const { ctx, land } = window.__game, breathe = () => new Promise((q) => { setTimeout(q, 0); });
    const CELL = 20, grid = new Map(), id = (i, j) => i * 100003 + j;
    for (const [kind, list] of [['shut', shut], ['open', open], ['busway', busway]]) for (const { p, half, name } of list) for (let k = 0; k + 3 < p.length; k += 2) {
      const e = { kind, half, name, ax: p[k], az: p[k + 1], bx: p[k + 2], bz: p[k + 3] };
      for (let i = Math.floor((Math.min(e.ax, e.bx) - half) / CELL); i <= Math.floor((Math.max(e.ax, e.bx) + half) / CELL); i++)
        for (let j = Math.floor((Math.min(e.az, e.bz) - half) / CELL); j <= Math.floor((Math.max(e.az, e.bz) + half) / CELL); j++) {
          if (!grid.has(id(i, j))) grid.set(id(i, j), []);
          grid.get(id(i, j)).push(e);
        }
    }
    /** Does v drive against the direction of its one-way street? Measured at the piece of the street that it is on, a car's length from its corners. */
    const wrongWay = (v) => {
      const { p, ow } = v.lane.seg;
      const edge = Math.min(v.s, v.lane.length - v.s);
      if (!ow || v.heading === null || edge < v.type.length) return false; // still turning at a corner
      // traffic.js rounds corners over up to 7 m, and takes the heading from points 0.3 of a length before and behind: at a hairpin
      // a car as far as that from the corner already faces the way of the next street, or still that of the last one.
      if (edge < 7 + v.type.length * 0.3) {
        const leaving = v.s > v.lane.length / 2, l = leaving ? v.route[0] : v.prev, k = leaving ? 0 : (l?.xz.length ?? 0) - 4;
        if (l && Math.sin(v.heading) * (l.xz[k + 2] - l.xz[k]) + Math.cos(v.heading) * (l.xz[k + 3] - l.xz[k + 1]) > 0) return false;
      }
      let best = Infinity, along = 0;
      for (let i = 0; i + 3 < p.length; i += 2) {
        const ax = p[i] / 10, az = -p[i + 1] / 10, dx = p[i + 2] / 10 - ax, dz = -p[i + 3] / 10 - az, l = Math.hypot(dx, dz) || 1;
        const t = Math.max(0, Math.min(1, ((v.x - ax) * dx + (v.z - az) * dz) / (l * l))), d = Math.hypot(v.x - ax - dx * t, v.z - az - dz * t);
        if (d < best) { best = d; along = (Math.sin(v.heading) * dx + Math.cos(v.heading) * dz) / l; }
      }
      return along * (ow === 1 ? 1 : -1) < -0.5;
    };
    /** The closed street a point is on, unless a street for cars crosses it there, or for a bus on its own street that one. */
    const closedAt = (x, z, bus = false) => {
      let on = null;
      for (const e of grid.get(id(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []) {
        const dx = e.bx - e.ax, dz = e.bz - e.az, t = Math.max(0, Math.min(1, ((x - e.ax) * dx + (z - e.az) * dz) / (dx * dx + dz * dz || 1)));
        const d = Math.hypot(x - e.ax - dx * t, z - e.az - dz * t);
        if ((e.kind === 'open' || (bus && e.kind === 'busway')) && d < e.half) return null;
        if (e.kind === 'shut' && d < e.half - 0.4) on = e.name;
      }
      return on;
    };
    const NEAR = 10, kerbs = new Map(); // the cars at the kerbs
    /** Do the outlines of two vehicles overlap by more than 5 cm? */
    const box = (o, turn) => ({ x: o.x, z: o.z, s: Math.sin(turn), c: Math.cos(turn), w: o.type.width / 2 - 0.025, l: o.type.length / 2 - 0.025 });
    const reach = (o, x, z) => o.l * Math.abs(o.s * x + o.c * z) + o.w * Math.abs(o.c * x - o.s * z);
    const overlap = (a, b) => [[a.s, a.c], [a.c, -a.s], [b.s, b.c], [b.c, -b.s]].every(([x, z]) => Math.abs((a.x - b.x) * x + (a.z - b.z) * z) < reach(a, x, z) + reach(b, x, z));
    const hits = new Map();
    const hitsKerb = (v) => {
      if (v.heading === null) return;
      const me = box(v, v.heading), i = Math.floor(v.x / NEAR), j = Math.floor(v.z / NEAR);
      for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const c of kerbs.get(id(a, b)) ?? []) {
        if (overlap(me, box(c, c.rot))) hits.set(`${Math.round(c.x)} ${Math.round(c.z)}`, `${v.type.name} in ${v.lane.seg.n ?? v.lane.seg.c}`);
      }
    };
    const driving = new Map(), wrong = new Map(), against = new Map(), vanished = [], parked = [], raised = [], stuck = new Map();
    const lined = { 'Linnégatan': 0, 'Ekedalsgatan': 0, 'Slottsskogsgatan': 0, 'Västra Hamngatan': 0 };
    let seen = 0, oneway = 0, buses = 0, own = 0, cars = 0, quay = 0, lot = 0, passed = 0;
    const standing = ctx.posts.filter((p) => p.kind === 'vehicle' && !p.onDeck).flatMap((p) => p.items);
    for (const c of standing) {
      cars++;
      if (c.quay) quay++;
      const street = c.kerb && ctx.nearestRoad(c.x, c.z, 6, (s) => s.name in lined && s.cls !== 'residential')?.seg.name;
      if (street) lined[street]++;
      if (c.lot) { lot++; if (c.x > 0 && !(ctx.streetDetails.pavedAt(c.x, c.z) <= 0)) raised.push(`${Math.round(c.x)} ${Math.round(c.z)}`); } // x > 0: on Kungstorget, not Skanstorget
      if (c.kerb || c.quay || c.lot) { const k = id(Math.floor(c.x / NEAR), Math.floor(c.z / NEAR)); if (!kerbs.has(k)) kerbs.set(k, []); kerbs.get(k).push(c); }
      const on = closedAt(c.x, c.z);
      if (on) parked.push(`${on} ${Math.round(c.x)} ${Math.round(c.z)}`);
    }
    for (const [x, z] of places) {
      land(x, z);
      const met = new Set();
      for (let i = 0; i < 600; i++) {
        ctx._update(0.1);
        if (i % 20 === 0) await breathe();
        if (i % 5 === 0) for (const v of ctx.traffic.vehicles) {
          met.add(v);
          hitsKerb(v);
          if (/^(Basargatan|Kungstorget)$/.test(v.lane.seg.n)) passed++;
          const { no, n, br, tu, lv } = v.lane.seg, at = `${Math.round(v.x)} ${Math.round(v.z)}`;
          if (no === 2 && v.type.name === 'bus') { buses++; if (v.lane.seg.c === 'service') own++; }
          else if (no) wrong.set(`${n} (${v.type.name})`, at);
          const on = br || tu || lv ? null : closedAt(v.x, v.z, v.lane.seg.c === 'service' && v.type.name === 'bus');
          if (on) driving.set(on, `${at} (${v.type.name}, ${v.dodge.toFixed(1)} m aside)`);
          if (v.lane.seg.ow) oneway++;
          if (wrongWay(v)) { // where, how far along its lane, and how often in a row (every half second), to tell a wide turn from a wrong way
            const times = v.lastWrong?.i === i - 5 ? v.lastWrong.times + 1 : 1;
            v.lastWrong = { i, times };
            against.set(n ?? v.lane.seg.c, `${at} (${v.type.name}, ${v.s.toFixed(1)} of ${v.lane.length.toFixed(1)} m, ${Math.round(v.heading * 57.3)}°, ${times} x)`);
          }
        }
      }
      seen += met.size;
      for (const v of met) if (v.gone && v.s >= v.lane.length) vanished.push([v.lane.seg.n ?? v.lane.seg.c, Math.round(v.lane.to.x), Math.round(v.lane.to.z)]);
      const still = ctx.traffic.vehicles.filter((v) => v.stuck > 25).length;
      if (still) stuck.set(`${Math.round(x)} ${Math.round(z)}`, `${still} of ${ctx.traffic.vehicles.length}`);
    }
    // The buses' own streets: how long, from which one could only go on by turning on the spot, and which are joined to no other street.
    const ownLanes = ctx.traffic.network.lanes.filter((l) => l.seg.c === 'service' && !l.busClosed), busways = ownLanes.reduce((sum, l) => sum + l.length, 0);
    const spot = (l) => `${Math.round(l.to.x)} ${Math.round(l.to.z)}`, at = (l, s) => ctx.traffic.pointOnLane(l, Math.max(0, Math.min(l.length, s)), 0);
    const course = (l, s, t) => { const a = at(l, s), b = at(l, t); return Math.atan2(b.x - a.x, b.z - a.z); }; // over 12 m: the last points of a line may lie anyhow
    const turn = (l, o) => { const d = course(o, 0, 12) - course(l, l.length - 12, l.length); return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); };
    const onward = (l) => { const all = l.to.out.filter((o) => o !== l.reverse && !o.busClosed), good = all.filter((o) => o.cls.bus); return good.length ? good : all; }; // small streets only where there is nothing else
    const hairpins = ownLanes.filter((l) => !onward(l).some((o) => turn(l, o) < 2.7)).map(spot);
    const joined = new Set(ownLanes.flatMap((l) => [l.from, l.to]).filter((n) => [...n.in, ...n.out].some((l) => l.seg.c !== 'service')));
    for (let size = -1; size !== joined.size;) { size = joined.size; for (const l of ownLanes) if (joined.has(l.from) || joined.has(l.to)) joined.add(l.from).add(l.to); }
    const islands = ownLanes.filter((l) => !joined.has(l.from)).map(spot);
    // Lanes side by side: none on a street with a single lane (roundabouts too), and beside parked cars, where they move over by half a car, not over the far kerb.
    const crowded = ctx.traffic.network.lanes.filter((l) => l.laneGap && !l.highway && (l.seg.ln === 1 || (l.beside && l.laneGap + 1 + 0.9 > l.half))).map((l) => `${l.name} ${Math.round(l.xz[0])} ${Math.round(l.xz[1])}`);
    // Seen from the air: every parked car within 1.5 km is in a tile that is drawn (perf.js hides things by their layers, some in tiles of its own).
    const near = (x, z, m) => standing.filter((c) => Math.hypot(c.x - x, c.z - z) < m).length;
    ctx.mode = 'fly'; // main.js moves the camera then, and only when it draws
    ctx.camera.position.set(800, 550, 2100);
    ctx._update(0.01);
    let shown = 0, all = 0;
    ctx.scene.traverse((o) => { const own = o.name === 'parked-far'; if (own) all += o.count; if ((own || o.parent?.name === 'parked-far') && o.layers.mask && (own ? o : o.parent).visible) shown += o.count; });
    const air = { shown, all, about: near(800, 2100, 1500), chalmers: near(800, 2110, 60) };
    // Straight down on the largest car park: parked.js draws all, those on roofs too, up to where parked-far.js takes over.
    ctx.camera.position.set(2222, ctx.heightAt(2222, 2756) + 60, 2756);
    ctx.camera.lookAt(2222, 0, 2756.01);
    ctx._update(0.01);
    const eye = ctx.camera.position;
    air.close = ctx.posts.filter((p) => p.kind === 'vehicle').flatMap((p) => p.items).filter((c) => Math.hypot(c.x - eye.x, c.y - eye.y, c.z - eye.z) < 250).length;
    air.drawn = ctx.stats.parkedDrawn;
    land(...places[0]);
    const deck = standing.filter((c) => Math.hypot(c.x + 3314, c.z - 3866) < 60 && ctx.terraceAt(c.x, c.z)).map((c) => c.y + 0.08 - ctx.heightAt(c.x, c.z)); // 0.08: LIFT in parked.js
    ctx.scene.updateMatrixWorld();
    const ray = new ctx.THREE.Raycaster(), down = new ctx.THREE.Vector3(0, -1, 0);
    const roofs = ctx.posts.filter((p) => p.kind === 'vehicle' && p.onDeck).flatMap((p) => p.items).map((c) => { // how far each car on a roof stands above it, wheels at LIFT over y
      ray.set(new ctx.THREE.Vector3(c.x, c.y + 1, c.z), down);
      const hits = [];
      for (const m of [...ctx.buildings.group.children, ...ctx.scene.getObjectByName('eastern-estates')?.children ?? []]) if (m.geometry?.attributes.aFac && !m.isInstancedMesh) m.raycast(ray, hits); // not intersectObject(): far houses are on no layer
      ctx.scene.getObjectByName('Focushuset')?.raycast(ray, hits); // a landmark with a parking deck of its own
      return { x: Math.round(c.x), z: Math.round(c.z), off: +(Math.min(...hits.map((h) => h.distance)) - 1 + 0.08).toFixed(2) };
    });
    // Motorcycles (motorcycles.js): both ends of each, and how far those are from the middle of the nearest lane. Which of them stand in a car or in a house?
    const lanes = ctx.traffic.network.lanes.flatMap(({ xz }) => Array.from({ length: xz.length / 2 - 1 }, (_, i) => [xz[2 * i], xz[2 * i + 1], xz[2 * i + 2] - xz[2 * i], xz[2 * i + 3] - xz[2 * i + 1]]));
    const motorcycles = ctx.motorcycles.map(({ x, z, rot }) => {
      const ends = [-0.95, 0.95].map((d) => [x + Math.sin(rot) * d, z + Math.cos(rot) * d]);
      let room = Infinity;
      for (const [ax, az, dx, dz] of lanes) for (const [ex, ez] of ends) {
        const t = Math.max(0, Math.min(1, ((ex - ax) * dx + (ez - az) * dz) / (dx * dx + dz * dz || 1)));
        room = Math.min(room, Math.hypot(ex - ax - t * dx, ez - az - t * dz));
      }
      return { at: `${Math.round(x)} ${Math.round(z)}`, ends, room, inside: ends.some(([ex, ez]) => ctx.blockedAt(ex, ez) || ctx.parkedAt(ex, ez, ctx.heightAt(ex, ez))) };
    });
    const { x0, z0, cols, rows, cell } = ctx.terrain, ground = [x0, z0, x0 + (cols - 1) * cell, z0 + (rows - 1) * cell];
    // A bike left standing in the lane: they go round it at Järntorget; on Mölndalsvägen there is hardly room to.
    const atStreet = [...hits], round = {}, stranded = [];
    hits.clear();
    for (const [name, x, z, turn] of standsAt) {
      land(x, z);
      ctx.player.spawn(x, z, turn);
      const went = new Set(), beside = new Map(), sin = Math.sin(turn), cos = Math.cos(turn);
      for (let i = 0; i < 1500; i++) {
        ctx._update(0.1);
        for (const v of ctx.traffic.vehicles) {
          const on = (v.x - x) * sin + (v.z - z) * cos, half = v.type.length / 2; // m beyond the bike
          if (Math.abs(v.dodge) < 0.4 || Math.abs(on) > 22) continue;
          hitsKerb(v);
          const stands = v.speed < 0.05 && v.room > 6 && Math.abs(on) < half + 0.9 && Math.hypot(v.x - x, v.z - z) < half + 3 ? (beside.get(v) ?? 0) + 1 : 0; // room: not in a queue
          beside.set(v, stands);
          if (stands === 300) stranded.push(`${v.type.name} at ${name}`);
          if (on > half) went.add(v);
        }
        if (i % 25 === 0) await new Promise((r) => setTimeout(r));
      }
      round[name] = (round[name] ?? 0) + went.size;
    }
    return { ground, motorcycles, busways, own, hairpins, islands, air, crowded, deck, roofs, driving: [...driving], wrong: [...wrong], parked, against: [...against], vanished, oneway, stuck: [...stuck], hits: atStreet, round, stranded, hitsRound: [...hits], atKerb: [...kerbs.values()].flat().length, seen, buses, cars, quay, lot, passed, raised, lined, square: window.__game.ctx.stats.skanstorget?.cars ?? 0, market: window.__game.ctx.stats.kungstorget?.cars ?? 0, errors: window.__game.errors };
  }, { places, shut, open, busway, standsAt: STANDS_AT });
  console.log(`Watched ${r.seen} vehicles for a minute each in ${places.length} of ${all.length} places, and ${r.cars} parked cars`);
  check('vehicles were about', r.seen > places.length * 10 && r.cars > 500);
  check('nobody drives on a closed street', !r.driving.length, r.driving.map((d) => d.join(' ')).join('; '));
  check('nobody takes a closed street, and only buses a bus street', !r.wrong.length, r.wrong.map((d) => d.join(' ')).join('; '));
  check('no car is parked on a closed street', !r.parked.length, r.parked.slice(0, 30).join('; '));
  check('nobody drives the wrong way in a one-way street', !r.against.length && r.oneway > 10_000, `${r.oneway} sightings ${r.against.map((d) => d.join(' ')).join('; ')}`);
  check('nobody drives into a parked car', !r.hits.length && r.atKerb > 1000 && r.lot > 200 && r.passed > 0, `${r.atKerb} cars, ${r.lot} of them on squares; ${r.passed} sightings among those on Kungstorget; ${r.hits.map((d) => d.join(' ')).join('; ')}`);
  check('nor to get round a bike that stands in the lane', !r.hitsRound.length && r.round['Järntorget'] > 0, `${Object.entries(r.round).map(([at, n]) => `${n} went round at ${at}`).join(', ')}; ${r.hitsRound.map((d) => d.join(' ')).join('; ')}`);
  check('and nobody stops for good half way round it', !r.stranded.length, r.stranded.join('; '));
  check('buses drive on streets of their own', r.busways > 9500 && r.own > 0, `${Math.round(r.busways)} m of lanes, ${r.own} sightings`);
  check('and get on from every one of them', !r.hairpins.length && !r.islands.length, `turning on the spot: ${r.hairpins.join('; ')}; joined to nothing: ${r.islands.join('; ')}`);
  check('nobody drives side by side where there is one lane, or no room beside parked cars', !r.crowded.length, r.crowded.join('; '));
  check('Skanstorget is a nearly full car park', r.square >= 110, `${r.square} cars, at least 110`); // skanstorget.js, from the city's plan
  check('Kungstorget is full of cars', r.market >= 120, `${r.market} cars, at least 120`); // kungstorget.js, as on the aerial photo
  check('cars stand on the parking deck of Högsbohöjd, not under it', r.deck.length >= 33 && r.deck.every((d) => Math.abs(d) < 0.05), `${r.deck.length} cars, at least 33, ${Math.max(...r.deck.map(Math.abs)).toFixed(2)} m off its floor at most`); // hogsbo-deck.js
  const floating = r.roofs.filter((c) => !(Math.abs(c.off) < 0.05)); // also where no roof was found
  // parked.js lays asphalt on the height grid and knows no ground beyond it: a car park there would lie under or over the grass. features/far-yards.js has those.
  const PAST = 5; // m: a corner so close beyond the edge still meets the ground
  const [gx0, gz0, gx1, gz1] = r.ground, laid = [...readLayer('car-parks').areas.map(([ring]) => ring), ...readLayer('bays').rows.map((row) => row.slice(0, 4))];
  const outside = laid.filter((p) => p.some((v, i) => (i & 1 ? -v / 10 < gz0 - PAST || -v / 10 > gz1 + PAST : v / 10 < gx0 - PAST || v / 10 > gx1 + PAST))).map((p) => `${p[0] / 10} ${-p[1] / 10}`);
  check('every car park lies on the height grid', laid.length > 4000 && !outside.length, `${laid.length} of them; beyond it: ${outside.slice(0, 5).join('; ')}`);
  check('cars stand on the roofs of the parking decks of western Hisingen', r.roofs.length >= 80 && !floating.length, `${r.roofs.length} cars, at least 80; ${floating.length} off the roof by 0.05 m or more: ${floating.slice(0, 30).map((c) => `(${c.x}, ${c.z}) ${c.off ?? 'no roof'} m`).join(', ')}`); // roof-cars.js
  const rails = readLayer('roads').segments.filter((s) => s.t === 'rail' && !s.tu).map((s) => s.p.map((v, i) => (i & 1 ? -v : v) / 10));
  const toRail = ([x, z]) => Math.min(...rails.flatMap((p) => Array.from({ length: p.length / 2 - 1 }, (_, i) => distSqToSegment(x, z, p[2 * i], p[2 * i + 1], p[2 * i + 2], p[2 * i + 3])))) ** 0.5;
  // 1.4 m: half a car, and some air; 2 m: half a tram, and some air.
  const amiss = r.motorcycles.filter((m) => m.inside || m.room < 1.4 || m.ends.some((e) => toRail(e) < 2)).map((m) => `${m.at} (${m.inside ? 'in something' : `${m.room.toFixed(1)} m from a lane`})`);
  check('motorcycles stand in their bays, clear of traffic, trams, cars and walls', r.motorcycles.length >= 200 && !amiss.length, `${r.motorcycles.length} of them, at least 200; ${amiss.join('; ')}`);
  check('no pavement runs under the cars on Kungstorget', !r.raised.length, r.raised.join('; '));
  check('cars line the quay across from Feskekörka', r.quay >= 40, `${r.quay}, at least 40`); // quay-row.js, as on the photo
  check('cars stand along the main streets where the map records them', Object.values(r.lined).every((n) => n >= 10), Object.entries(r.lined).map((d) => d.join(' ')).join(', ')); // kerb-parking.js
  check('parked cars show from the air', r.air.about > 1000 && r.air.shown >= r.air.about && r.air.all >= r.cars * 0.9, `${r.air.shown} of ${r.air.all}, ${r.air.about} of them within 1.5 km`); // parked-far.js
  check('and all of those near by', r.air.close > 600 && r.air.drawn === r.air.close, `${r.air.drawn} of ${r.air.close}`);
  check("Chalmers' car park is as full as on the aerial photo", r.air.chalmers >= 95, `${r.air.chalmers} cars, at least 95`); // car-park-fill.json
  const lost = new Set(r.vanished.filter(([, x, z]) => !mayLeave(x, z)).map((d) => d.join(' ')));
  check('nobody vanishes where a street ends', !lost.size, [...lost].join('; '));
  console.log(`Buses on bus streets: ${r.buses} sightings. Standing still for 25 s at the end: ${r.stuck.map((s) => s.join(': ')).join('; ') || 'nobody'}`);
  const errors = await city.errors();
  check('no errors', !errors.length && !r.errors.length, [...errors, ...r.errors].join('\n'));
} catch (e) { console.error(e); failed++; }
await city?.close();
process.exit(failed ? 1 : 0);
