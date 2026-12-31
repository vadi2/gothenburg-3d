// Parked cars and motorcycles: they stand on what is drawn under them, streets, squares and roofs alike, fill the car parks as on the aerial photos, and show from the air.
// None on a street that is closed to cars. How the traffic goes there: closed-streets.mjs. Draws nothing.
// Build first (npm run build). Usage: node tests/parked-cars.mjs
// run-all: 10 s
import { STONE_RED, squareRed } from '../src/core/street-stone.js';
import { distSqToSegment, flatToXZArray, pointInRing } from '../src/core/geo.js';
import { fillKey } from '../src/traffic/car-park-fill.js';
import { Grid } from '../src/core/spatial.js';
import { cityPage } from './lib/city-page.mjs';
import { closedFinder, STREET_LINES } from './lib/closed-at.mjs';
import { gameModule } from './lib/game-module.mjs';
import { readLayer } from './lib/sense.mjs';

const { TRACED } = await gameModule('/src/yards/traced-fences.js');
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };

// Under the cars on Kungstorget (kungstorget.js) lie setts in arcs (pipeline/market_square.py), not the garden of the map.
const under = readLayer('landuse').landuse.filter((a) => pointInRing(80, 480, flatToXZArray(a.r[0])));
const setts = under.filter((a) => a.c === 'plaza' && squareRed(flatToXZArray(a.r[0]), 0) === STONE_RED.haga);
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

let city;
try {
  city = await cityPage();
  const r = await city.page.evaluate(() => {
    const { ctx } = window.__game, raised = [], lined = { 'Linnégatan': 0, 'Ekedalsgatan': 0, 'Slottsskogsgatan': 0, 'Västra Hamngatan': 0 };
    const vehicles = ctx.posts.filter((p) => p.kind === 'vehicle'), standing = vehicles.filter((p) => !p.onDeck).flatMap((p) => p.items);
    for (const c of standing) {
      const street = c.kerb && ctx.nearestRoad(c.x, c.z, 6, (s) => s.name in lined && s.cls !== 'residential')?.seg.name;
      if (street) lined[street]++;
      if (c.lot && c.x > 0 && !(ctx.streetDetails.pavedAt(c.x, c.z) <= 0)) raised.push(`${Math.round(c.x)} ${Math.round(c.z)}`); // x > 0: on Kungstorget, not Skanstorget
    }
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
    air.close = vehicles.flatMap((p) => p.items).filter((c) => Math.hypot(c.x - eye.x, c.y - eye.y, c.z - eye.z) < 250).length;
    air.drawn = ctx.stats.parkedDrawn;
    window.__game.land(0, 0);
    const deck = standing.filter((c) => Math.hypot(c.x + 3314, c.z - 3866) < 60 && ctx.terraceAt(c.x, c.z)).map((c) => c.y + 0.08 - ctx.heightAt(c.x, c.z)); // 0.08: LIFT in parked.js
    ctx.scene.updateMatrixWorld();
    const ray = new ctx.THREE.Raycaster(), down = new ctx.THREE.Vector3(0, -1, 0);
    const roofs = vehicles.filter((p) => p.onDeck).flatMap((p) => p.items).map((c) => { // how far each car on a roof stands above it, wheels at LIFT over y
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
    return { bodies: standing.map(({ x, z, rot, kerb, type: { width, length } }) => ({ x, z, rot, kerb, type: { width, length } })), ground, motorcycles, air, deck, roofs, cars: standing.map((c) => [Math.round(c.x * 100) / 100, Math.round(c.z * 100) / 100]), quay: standing.filter((c) => c.quay).length, raised, lined, square: ctx.stats.skanstorget?.cars ?? 0, market: ctx.stats.kungstorget?.cars ?? 0 };
  });
  const closedAt = closedFinder(STREET_LINES), amid = r.cars.flatMap(([x, z]) => { const on = closedAt(x, z); return on ? `${on} ${Math.round(x)} ${Math.round(z)}` : []; });
  check('no car is parked on a closed street', r.cars.length > 500 && !amid.length, amid.slice(0, 30).join('; '));
  // The survey's walls, fences and hedges make way for what stands on them: a car across one leaves a hole in it. Those at a kerb are drawn behind the pavement.
  const bodies = r.bodies.filter((c) => !c.kerb), cells = new Grid(8), across = new Set();
  for (const c of bodies) { const h = c.type.length / 2; cells.insert(c, c.x - h, c.z - h, c.x + h, c.z + h); }
  for (const district of Object.values({ ...readLayer('plot-edges'), ...TRACED })) for (const kind of ['wall', 'blocks', 'fence', 'hedge', 'steel', 'railing']) for (const row of district[kind] ?? []) {
    const p = flatToXZArray(kind === 'wall' || kind === 'blocks' ? row.slice(1) : row); // those begin with the height
    for (let i = 0; i + 3 < p.length; i += 2) for (let k = 0, m = Math.ceil(Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 0.2); k <= m; k++) {
      const x = p[i] + ((p[i + 2] - p[i]) * k) / (m || 1), z = p[i + 1] + ((p[i + 3] - p[i + 1]) * k) / (m || 1);
      for (const c of cells.at(x, z)) { // 0.3 and 0.4 m: a hedge brushes a car, and its place is known no better
        const s = Math.sin(c.rot), e = Math.cos(c.rot), dx = x - c.x, dz = z - c.z;
        if (Math.abs(dx * s + dz * e) < c.type.length / 2 - 0.4 && Math.abs(dx * e - dz * s) < c.type.width / 2 - 0.3) across.add(`${Math.round(c.x)} ${Math.round(c.z)}`);
      }
    }
  }
  check('no parked car stands across a wall, fence or hedge', bodies.length > 60000 && !across.size, `${across.size} of ${bodies.length}: ${[...across].slice(0, 20).join('; ')}`);
  const near = (x, z, m) => r.bodies.filter((c) => Math.hypot(c.x - x, c.z - z) < m).length; // but right behind one they do
  check('cars stand in front of the railing in Masthugget (-1370, 1150)', near(-1370, 1150, 25) >= 10, `${near(-1370, 1150, 25)}, at least 10`);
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
  const rails = readLayer('roads').segments.filter((s) => s.t === 'rail' && !s.tu).map((s) => flatToXZArray(s.p));
  const toRail = ([x, z]) => Math.min(...rails.flatMap((p) => Array.from({ length: p.length / 2 - 1 }, (_, i) => distSqToSegment(x, z, p[2 * i], p[2 * i + 1], p[2 * i + 2], p[2 * i + 3])))) ** 0.5;
  // 1.4 m: half a car, and some air; 2 m: half a tram, and some air.
  const amiss = r.motorcycles.filter((m) => m.inside || m.room < 1.4 || m.ends.some((e) => toRail(e) < 2)).map((m) => `${m.at} (${m.inside ? 'in something' : `${m.room.toFixed(1)} m from a lane`})`);
  check('motorcycles stand in their bays, clear of traffic, trams, cars and walls', r.motorcycles.length >= 200 && !amiss.length, `${r.motorcycles.length} of them, at least 200; ${amiss.join('; ')}`);
  check('no pavement runs under the cars on Kungstorget', !r.raised.length, r.raised.join('; '));
  check('cars line the quay across from Feskekörka', r.quay >= 40, `${r.quay}, at least 40`); // quay-row.js, as on the photo
  check('cars stand along the main streets where the map records them', Object.values(r.lined).every((n) => n >= 10), Object.entries(r.lined).map((d) => d.join(' ')).join(', ')); // kerb-parking.js
  check('parked cars show from the air', r.air.about > 1000 && r.air.shown >= r.air.about && r.air.all >= r.cars.length * 0.9, `${r.air.shown} of ${r.air.all}, ${r.air.about} of them within 1.5 km`); // parked-far.js
  check('and all of those near by', r.air.close > 600 && r.air.drawn === r.air.close, `${r.air.drawn} of ${r.air.close}`);
  check("Chalmers' car park is as full as on the aerial photo", r.air.chalmers >= 95, `${r.air.chalmers} cars, at least 95`); // car-park-fill.json
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('\n'));
} catch (e) { console.error(e); failed++; }
await city?.close();
process.exit(failed ? 1 : 0);
