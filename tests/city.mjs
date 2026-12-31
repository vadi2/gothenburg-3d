// City-wide ride test: guards what single-feature tests miss, i.e. features that break each other.
// Lands the real bike at hundreds of fixed-seed places all over the map and steps the game without drawing,
// so it is quick and does not depend on rendering speed. It fails when
//   errors  - a feature or the page reported an error
//   spawn   - a landing spot is inside a building, water or another obstacle
//   trapped - the bike cannot get 3 m away, neither forwards nor after turning round
//   ground  - the ground under a ride is not a number, or jumps like a cliff
//   roads   - too many rideable streets run through an obstacle
//   mesh    - a mesh has broken (NaN or infinite) coordinates
//   kept    - what was built around earlier rides and taken out of the scene since stays in memory (1 GB on 25 December)
//   baked   - the bridges the build worked out were not used, as something changed the streets or water before (0.5 s slower)
//   ballast - missing between two tracks, or lying on a road, a bank or a sunken track, at one of twelve known places
//   onBridges, inStreets - a tram track lies in ballast, asphalt or grass where the aerial photo shows another of them, at known places
//   paving  - the asphalt of a tram track ends in a step beside the street, at one of three known places
//   lakes   - one of four lakes beyond the city's streets lets the bike in, or shuts it out of its island, or nothing grows on their shores
// Build first (npm run build). Usage: node tests/city.mjs [outDir]. Writes city-report.json.
// run-all: 85 s, 6.8 GB
import { mkdirSync, writeFileSync } from 'node:fs';
import { cityPage } from './lib/city-page.mjs';

const RIDES = 200;             // landings
const SAMPLES = 6000;          // points tried for the street check
const MAX_STEP = 0.5;          // metres of climb between two 0.05 s steps (at most 0.43 m of riding)
const MAX_BLOCKED = 0.01;      // share of street points inside an obstacle
const MAX_KEPT = 10;           // MB

const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
let city, exit = 0;
try {
  city = await cityPage();
  const { page } = city;

  const r = await page.evaluate(({ RIDES, SAMPLES, MAX_STEP }) => {
    const { ctx, player, land, errors } = window.__game;
    let seed = 20260101;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const at = () => [Math.round(player.position.x), Math.round(player.position.z)];
    const DT = 0.05, HALF = 3000;

    // Rides.
    const noted = new WeakSet();
    window.__noted = [];
    const spawn = [], trapped = [], ground = [], stepMs = [];
    let rides = 0, steepest = 0;
    const ride = (seconds) => { // returns the distance reached from the start
      const { x, z } = player.position;
      let y = ctx.heightAt(x, z), far = 0;
      player.autopilot = { throttle: 1, steer: 0 };
      for (let i = 0; i < seconds / DT; i++) {
        const t = performance.now();
        ctx._update(DT);
        stepMs.push(performance.now() - t);
        const p = player.position, h = ctx.heightAt(p.x, p.z), climb = Math.abs(h - y);
        if (!Number.isFinite(p.x + p.y + p.z + h)) { ground.push([...at(), 'NaN']); return Infinity; }
        steepest = Math.max(steepest, climb);
        if (climb > MAX_STEP) { ground.push([...at(), +climb.toFixed(2)]); return Infinity; }
        y = h;
        far = Math.max(far, Math.hypot(p.x - x, p.z - z));
      }
      return far;
    };
    for (let i = 0; i < RIDES * 20 && rides < RIDES; i++) {
      const x = (rnd() - 0.5) * 2 * HALF, z = (rnd() - 0.5) * 2 * HALF;
      if (!ctx.nearestRoad(x, z, 60)) continue; // open water, fields
      if (rides % 5 === 0) ctx.scene.traverse((o) => { if (o.isMesh && !noted.has(o)) { noted.add(o); window.__noted.push(new WeakRef(o)); } });
      rides++;
      land(x, z);
      const start = at(), hit = ctx.blockedAt(player.position.x, player.position.z);
      if (hit) { spawn.push([...start, hit.kind]); continue; }
      if (ride(2) >= 3) continue;
      land(x, z);
      player.heading += Math.PI;
      if (ride(2) < 3) trapped.push([...start, ctx.nearestRoad(x, z, 60).seg.cls]);
    }

    // Streets that run through an obstacle. Moving things (trams) are not a fault.
    const kinds = {}, blockedAt = [];
    let streets = 0, blocked = 0;
    const isStreet = (s) => !['motorway', 'trunk', 'steps', 'footway', 'path', 'service', 'unknown'].includes(s.cls) && s.level === 0;
    for (let i = 0; i < SAMPLES; i++) {
      const p = ctx.nearestRoad((rnd() - 0.5) * 2 * HALF, (rnd() - 0.5) * 2 * HALF, 40, isStreet);
      if (!p) continue;
      streets++;
      const c = ctx.blockedAt(p.x, p.z);
      if (!c || c.kind === 'tram') continue;
      blocked++;
      kinds[c.kind] = (kinds[c.kind] || 0) + 1;
      if (blockedAt.length < 10) blockedAt.push([Math.round(p.x), Math.round(p.z), c.kind, p.seg.name || p.seg.cls]);
    }

    // Broken geometry. Thousands of tiles share their arrays: read each one once.
    const mesh = [], checked = new Map();
    const isBroken = (a) => {
      if (!(a instanceof Float32Array)) return false;
      if (!checked.has(a)) {
        let sum = 0; // stays 0 unless a value is NaN or infinite
        for (let i = 0; i < a.length; i++) sum += a[i] - a[i];
        checked.set(a, sum !== 0);
      }
      return checked.get(a);
    };
    ctx.scene.traverse((o) => {
      if (isBroken(o.geometry?.attributes.position?.array) || isBroken(o.instanceMatrix?.array)) mesh.push(o.name || o.parent?.name || o.type);
    });
    stepMs.sort((a, b) => a - b);
    return {
      errors, rides, spawn, trapped, ground, steepest: +steepest.toFixed(2),
      streets, blockedShare: +(blocked / streets).toFixed(4), kinds, blockedAt, arrays: checked.size, mesh,
      updateMs: { median: +stepMs[stepMs.length >> 1].toFixed(2), p99: +stepMs[Math.floor(stepMs.length * 0.99)].toFixed(2) },
      readyMs: ctx.timings.ready, bridgesBaked: ctx.stats.bridgesBaked,
    };
  }, { RIDES, SAMPLES, MAX_STEP });

  // Meshes that are out of the scene, but that something still holds on to.
  const cdp = await city.context.newCDPSession(page);
  // In the game three.js goes through the scene before every picture, and what stands still in every eighth: only then skip-hidden.js forgets what was taken out. Nothing is drawn here.
  await page.evaluate(() => { const { ctx } = window.__game; for (let i = 0; i < 9; i++) { ctx._update(0.05); ctx.scene.updateMatrixWorld(); } });
  await cdp.send('HeapProfiler.collectGarbage');
  Object.assign(r, await page.evaluate(async () => {
    const { scene } = window.__game.ctx, seen = new Set();
    const arrays = (o) => [...Object.values(o.geometry?.attributes ?? {}), o.geometry?.index].map((a) => (a?.data?.array ?? a?.array)?.buffer).filter((b) => b && !seen.has(b));
    scene.traverse((o) => arrays(o).forEach((b) => seen.add(b))); // some meshes come and go, but share what is in them with one that stays
    let bytes = 0, gone = 0;
    for (const o of window.__noted.map((w) => w.deref())) {
      let top = o;
      while (top?.parent) top = top.parent;
      if (top === scene) continue;
      gone++;
      if (o) for (const b of arrays(o)) { seen.add(b); bytes += b.byteLength; }
    }
    delete window.__noted;
    // Ballast lies between two railway tracks (4.8 m apart at the end of a bridge, 6.9 to 10.9 m apart in yards) and between two tram tracks,
    // but not on a service road between tracks, over a track in its cutting, or on a bank.
    const bedAt = (x, z) => window.__game.ctx.trackBedAt?.(x, z) ?? NaN;
    const ballast = [
      ...[[2229.9, -2290], [3265, -1967], [1842, -1238], [549, -231], [494, -241], [579, -269], [2068.5, 2277], [-3031.1, 2192.9], [2263.3, -2360], [3738.1, -2148.5]].filter(([x, z]) => !(bedAt(x, z) > 0.1)),
      ...[[1073.2, -496.7], [1897.5, 1876.1], [1197.1, -619], [2333, 2888], [3487.1, -2139.7], [3400.6, -2071.6]].filter(([x, z]) => bedAt(x, z) !== 0),
    ];
    // Tram bridges: ballast on nearly all of them, asphalt by Marklandsgatan, the Central Station, Ullevi, Axel Dahlströms torg, and where a path crosses.
    const beds = [], { THREE } = window.__game.ctx;
    window.__game.ctx.scene.getObjectByName('track-beds').traverse((o) => { if (o.name === 'track-beds-near') beds.push(o); });
    const kindAt = (x, z) => { // 0 ballast, 3 to 4 asphalt; the rails, 5 and 6, lie on top
      const ray = new THREE.Raycaster(new THREE.Vector3(x, 200, z), new THREE.Vector3(0, -1, 0)), hits = [];
      for (const bed of beds) bed.raycast(ray, hits); // not intersectObjects: it leaves out what is hidden far from the camera
      hits.sort((a, b) => a.distance - b.distance);
      return hits.map((h) => h.object.geometry.attributes.bed.getZ(h.face.a)).find((k) => k < 5) ?? NaN;
    };
    const onBridges = [
      ...[[2268, -2515], [-1286, -1484], [2224, -2142], [-2388, 3960], [-898, 2408], [-766, -1225]].filter(([x, z]) => kindAt(x, z) !== 0),
      ...[[-1890, 3654], [172, -463], [1640, -756], [-2355.5, 3882], [-1314.5, -1485], [-1314.5, -1489]].filter(([x, z]) => !(kindAt(x, z) >= 3)),
    ];
    // On the ground: asphalt in Nya Allén, past Svingeln, on Stigbergsliden, Guldhedsgatan, at the depot, the river bridge's ramp and the junction at (-3250, 1998); no scraps of ballast where a bridge or
    // a piece of the map ends; but ballast beside the railway yard, between the houses at (-1824, 1720) and in the north-west, and grass in the roundabout at Korsvägen
    // and down to the crossing at Burgårdsplatsen. And no gap in the track at Järntorget, where the map has only a street.
    const { segments } = await window.__game.ctx.load('roads');
    const inStreets = [
      ...[[-560, 828.1], [1261.7, -281.6], [-1762.2, 863.9], [-1.4, 2140.1], [1513.5, -299.2], [223.7, -616.5], [-3250, 1998], [-3305, 2055], [-406.8, -1546.4], [-540.1, -1473.5], [-1790.2, -1510.7], [-3230.8, 1925.4], [-189.5, 2519.4]].filter(([x, z]) => kindAt(x, z) !== 3),
      ...[[-3190.8, 2215.8]].filter(([x, z]) => !(kindAt(x, z) > 3 && kindAt(x, z) <= 4)), // Majorna's depot: the red-brown asphalt
      ...[[1003.8, -43.3], [1105.8, -20.6], [-1921.3, 3648.7]].filter(([x, z]) => !(kindAt(x, z) >= 3)),
      ...[[922.9, -324.4], [-1824.2, 1720.6], [1032.2, -372.5], [-3374.2, -1046.8]].filter(([x, z]) => kindAt(x, z) !== 0),
      ...[[1146.1, 820.8], [1151.2, 857.7]].filter(([x, z]) => kindAt(x, z) !== 1),
      ...[[-768.4, 735.1]].filter(([x, z]) => !segments.some((s) => s.t === 'rail' && s.c === 'tram' && s.p.some((v, i) => i % 2 === 0 && Math.hypot(v / 10 - x, -s.p[i + 1] / 10 - z) < 1))),
    ];
    // Paving comes up to the rails gently: 1.85 m beside the middle of the track it has half its height, where a steep edge has come down to the street already.
    const paving = [[-561.3, 826.2], [-1790.5, -1512.5], [-3232.2, 1924.2]].map(([x, z]) => [x, z, +bedAt(x, z).toFixed(3)]).filter(([, , y]) => !(y > 0.03 && y < 0.16));
    const shut = ([x, z]) => window.__game.ctx.blockedAt(x, z)?.kind === 'water';
    const lakes = [...[[4566, 2559], [4922, -60], [4688, 5336], [4048, 3976]].filter((p) => !shut(p)), ...[[4438, 2753], [-963, 4296], [5899, 2787], [3894, 3857]].filter(shut)];
    return { gone, keptMB: +(bytes / 1e6).toFixed(1), ballast, onBridges, inStreets, paving, lakes };
  }));
  await cdp.detach();
  // Reeds grow on the shores of Delsjön beside the eye.
  if (!await page.evaluate(async () => {
    const { ctx } = window.__game, { mode } = ctx;
    ctx.mode = 'fly'; // keeps the bike off the camera
    for (let i = 0; i < 200 && !ctx.stats.farShores; i++) {
      ctx.camera.position.set(4436, ctx.heightAt(4436, 2751) + 3, 2751);
      ctx._update(0.02);
      await new Promise((done) => setTimeout(done, 30));
    }
    ctx.mode = mode;
    return ctx.stats.farShores;
  })) r.lakes.push('no shore grows');

  const pageErrors = await city.errors();
  const failures = {
    errors: r.errors.length + pageErrors.length > 0,
    rides: r.rides < RIDES,
    spawn: r.spawn.length > 0,
    trapped: r.trapped.length > 0,
    ground: r.ground.length > 0,
    roads: !(r.blockedShare <= MAX_BLOCKED),
    mesh: r.mesh.length > 0,
    kept: !(r.gone > 100 && r.keptMB <= MAX_KEPT),
    baked: !r.bridgesBaked,
    ballast: r.ballast.length > 0,
    onBridges: r.onBridges.length > 0,
    inStreets: r.inStreets.length > 0,
    paving: r.paving.length > 0,
    lakes: r.lakes.length > 0,
  };
  const report = { failed: Object.keys(failures).filter((k) => failures[k]), pageErrors, ...r };
  writeFileSync(`${out}/city-report.json`, JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report, null, 1));
  if (report.failed.length) { console.error(`FAIL: ${report.failed.join(', ')} ([x, z, what] lists above; open ?ride&x=..&z=.. to look)`); exit = 1; }
} catch (e) { console.error(e); exit = 1; }
await city?.close();
process.exit(exit);
