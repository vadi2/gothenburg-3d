// Bike-share dock tester: visits every station and checks that
//   placed  - it is near its open-data point and there is one rack per point
//   ground  - every dock stands on the surface that is drawn there (raycast: pavement, slab, terrain...), neither
//             sunk nor floating, outside buildings and water
//   zebra   - no dock stands in front of a pedestrian crossing
//   tree    - no tree grows through the rack
//   street  - docks are beside a rideable street, not on a carriageway or tram track (a path is accepted, and
//             counted as besidePathOnly, when the data has no classified street within 45 m of the station)
//   visible - pixels of its docks are really drawn when seen from the street
//   ride    - the real bike physics gets 20 m away from the docks
// It measures the rendered instance matrices and raw data, not what the feature claims about itself.
// Build first (npm run build). Usage: node tests/bike-share-docks.mjs [outDir] [--workers=1] [--part=1/3]
// --part=1/3 visits every third station, 2/3 and 3/3 the others; run-all.mjs runs all three.
// Writes bike-share-report.json, and bike-share-grid.png with pictures of up to 9 stations (part 1 only: the first one takes
// ten seconds of building shaders); exits 1 if any station fails.
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { drawing, hurry, startUndrawn } from './lib/frames.mjs';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const args = process.argv.slice(2);
const out = args.find((a) => !a.startsWith('--')) || 'test-results';
// One page is fastest without a graphics card: software rendering already uses every core, and each page loads the city.
const workers = Number(args.find((a) => a.startsWith('--workers='))?.split('=')[1]) || 1;
const [part, parts] = args.find((a) => a.startsWith('--part='))?.split('=')[1].split('/').map(Number) ?? [1, 1];
if (!(part >= 1 && part <= parts)) throw new Error('--part: expected 1/3, 2/3 or 3/3');
mkdirSync(out, { recursive: true });
const t0 = Date.now();
const PORT = Number(process.env.TEST_PORT) || 5200 + Math.floor(Math.random() * 700); // stays below 6000, which Chromium blocks
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
let browser, exit = 0;
try {
  await new Promise((r, j) => {
    server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
    server.stderr.on('data', (d) => process.stderr.write(d));
    server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
  });
  browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

  const runs = await Promise.all(Array.from({ length: workers }, async (_, w) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 180 } });
    const pageErrors = [];
    page.on('pageerror', (e) => pageErrors.push(String(e)));
    await startUndrawn(page); // the first full frames would compete with the setup for the processor
    await page.goto(`http://localhost:${PORT}/?ride&x=0&z=0`);
    await page.waitForFunction(() => window.__game?.ready, null, { timeout: 180_000 });
    await hurry(page, true);
    const expected = await page.evaluate(setup);
    await hurry(page, false);
    await drawing(page, true);
    const results = [], shots = [];
    const every = Math.floor(expected / 9);
    for (let i = part - 1 + w * parts; i < expected; i += workers * parts) {
      results.push(await page.evaluate((id) => window.__dockTest.check(id), i));
      if (part === 1 && i % every === 0 && i / every < 9) shots.push({ i, url: await page.evaluate((id) => window.__dockTest.shot(id), i) });
    }
    const errors = await page.evaluate(() => window.__game.errors.filter((e) => e.startsWith('bike-share')));
    await page.close();
    return { expected, results, shots, errors: [...errors, ...pageErrors] };
  }));

  const expected = Array.from({ length: runs[0].expected }, (_, i) => i).filter((i) => i % parts === part - 1).length;
  const results = runs.flatMap((r) => r.results).sort((a, b) => a.id - b.id);
  const errors = [...new Set(runs.flatMap((r) => r.errors))];
  const failed = results.filter((r) => r.fails.length);
  const byCheck = {};
  for (const r of failed) for (const f of r.fails) { const k = f.split(':')[0]; byCheck[k] = (byCheck[k] || 0) + 1; }
  const max = (k) => Math.max(...results.map((r) => r[k] ?? 0)), min = (k) => Math.min(...results.map((r) => r[k] ?? 0));
  const summary = {
    stations: results.length, expected, passed: results.length - failed.length, failsByCheck: byCheck, errors,
    besidePathOnly: results.filter((r) => r.besidePath).map((r) => r.id), maxMovedM: max('movedM'), minDockPixels: min('dockPixels'), minRideM: min('rideM'), seconds: Math.round((Date.now() - t0) / 1000),
  };
  writeFileSync(`${out}/bike-share-report.json`, JSON.stringify({ summary, results }, null, 1));

  const shots = runs.flatMap((r) => r.shots).sort((a, b) => a.i - b.i);
  if (shots.length) {
    const grid = await browser.newPage({ viewport: { width: 1440, height: 270 * Math.ceil(shots.length / 3) } });
    await grid.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(3,480px);font:14px sans-serif">${shots.map((s) =>
      `<div style="position:relative;height:270px"><img src="${s.url}" width=480 height=270><b style="position:absolute;left:6px;top:4px;color:#fff;background:#0008;padding:2px 6px">#${s.i}</b></div>`).join('')}</body>`);
    await grid.screenshot({ path: `${out}/bike-share-grid.png` });
  }

  console.log(JSON.stringify(summary, null, 1));
  for (const r of failed) console.log(`#${r.id} (${r.x}, ${r.z}) ${r.fails.join('; ')}`);
  if (failed.length || errors.length || !expected || results.length !== expected) exit = 1;
} catch (e) { console.error(e); exit = 1; } finally {
  await browser?.close();
  server.kill();
}
process.exit(exit);

// ---- Runs in the page. Returns the number of stations the data says there should be.
async function setup() {
  const { ctx, player } = window.__game;
  const { THREE, renderer, scene, camera } = ctx;
  renderer.setAnimationLoop(null); // we step physics and rendering ourselves
  const [{ points }, { segments }, { water }] = await Promise.all([ctx.load('furniture'), ctx.load('roads'), ctx.load('water')]);
  const raw = points.bicycle_rental;
  const n = raw.length / 2;
  const zebras = points.crossing.flatMap((v, i, f) => (i & 1 ? [] : [[v / 10, -f[i + 1] / 10]]));
  const docks = scene.getObjectByName('bike-share-docks');
  const extras = ['bike-share-signs', 'bike-share-bikes'].map((o) => scene.getObjectByName(o)).filter(Boolean);
  const slabDepth = scene.getObjectByName('bike-share-slabs')?.geometry.parameters.height ?? 0;
  const perStation = docks.count / n;

  const WIDTH = { motorway: 14, trunk: 12, primary: 11, secondary: 10, tertiary: 8, residential: 6.5, unclassified: 6, living_street: 5, service: 4, pedestrian: 5, cycleway: 2.6, footway: 2.4, path: 1.8, bridleway: 2, track: 3 };
  const PATHS = ['footway', 'path', 'steps', 'bridleway', 'track'];
  const lines = [];
  for (const s of segments) {
    if (s.tu || (s.t === 'road' ? s.c === 'steps' : s.t !== 'rail')) continue;
    const xs = s.p.filter((_, i) => !(i & 1)), ys = s.p.filter((_, i) => i & 1);
    lines.push({
      p: s.p, rail: s.t === 'rail', half: (WIDTH[s.c] ?? 4) / 2, path: PATHS.includes(s.c), known: s.c !== 'unknown',
      street: s.t === 'road' && !PATHS.includes(s.c) && !['motorway', 'trunk'].includes(s.c) && !s.br && !s.lv,
      b: [Math.min(...xs) / 10, Math.min(...ys) / 10, Math.max(...xs) / 10, Math.max(...ys) / 10],
    });
  }
  const segDist = (p, x, z) => {
    let best = Infinity;
    for (let i = 0; i < p.length - 2; i += 2) {
      const ax = p[i] / 10, az = -p[i + 1] / 10, dx = p[i + 2] / 10 - ax, dz = -p[i + 3] / 10 - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      best = Math.min(best, Math.hypot(ax + t * dx - x, az + t * dz - z));
    }
    return best;
  };
  const segDistXZ = (x, z, a, b) => {
    const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
    return (a.x + t * dx - x) ** 2 + (a.z + t * dz - z) ** 2;
  };
  const inRing = (r, x, z) => {
    let c = false;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const xi = r[i] / 10, zi = -r[i + 1] / 10, xj = r[j] / 10, zj = -r[j + 1] / 10;
      if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
    }
    return c;
  };
  const inWater = (x, z) => water.some((w) => w.r && w.r.reduce((c, r) => c !== inRing(r, x, z), false));

  // Trees, kerbs and pavements are built in slices after `ready`; wait, so we test the finished city.
  // The limit catches a build that hangs. It is as long as the one for loading: with a quarter of a core the work itself takes over 60 s.
  for (let t = Date.now(), frames = 0; !(ctx.trees && ctx.stats.streetProps); frames++) {
    if (Date.now() - t > 180_000) throw new Error(`not finished after 180 s and ${frames} frames: ${ctx.trees ? '' : 'trees '}${ctx.stats.streetProps ? '' : 'street details'}`);
    ctx._update(0.1);
    await new Promise((done) => setTimeout(done, 0));
  }

  const m = new THREE.Matrix4(), v = new THREE.Vector3();
  const dockAt = (k) => { docks.getMatrixAt(k, m); m.premultiply(docks.matrixWorld); return new THREE.Vector3().setFromMatrixPosition(m); };
  function rack(id) {
    const pos = Array.from({ length: perStation }, (_, j) => dockAt(id * perStation + j));
    const c = pos.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(perStation);
    return { pos, c };
  }

  // Where a rider would pass the rack: the street beside it, else (parks, Heden) the path beside it.
  function streetBeside(c) {
    const ok = (s) => !['steps', 'motorway', 'trunk'].includes(s.cls) && !s.bridge && !s.level;
    const street = ctx.nearestRoad(c.x, c.z, 50, (s) => ok(s) && !PATHS.includes(s.cls));
    if (street && street.dist - street.seg.width / 2 <= 6) return street;
    return ctx.nearestRoad(c.x, c.z, 6, ok) || street;
  }

  // Seen from the street: eye height, on the nearest rideable street, 6-12 m before/after the rack.
  function viewpoints(c) {
    const r = streetBeside(c);
    if (!r) return [];
    const list = [];
    for (const d of [7, 11]) for (const s of [1, -1]) {
      const x = r.x + Math.sin(r.dir) * d * s, z = r.z + Math.cos(r.dir) * d * s;
      if (!ctx.blockedAt(x, z)) list.push([x, z]);
    }
    return list;
  }
  function aim(c, [x, z], far = 150) { // short draw distance culls most of the city, so checks run faster
    camera.position.set(x, ctx.heightAt(x, z) + 2.3, z);
    camera.far = far; camera.updateProjectionMatrix();
    camera.lookAt(v.set(c.x, c.y + 0.6, c.z));
    camera.updateMatrixWorld();
    ctx.mode = 'fly'; ctx._update(0.001); // tile culling and sun follow the camera; 'fly' keeps the bike off it
  }
  const W = 320, H = 180, target = new THREE.WebGLRenderTarget(W, H);
  // Draws only the part of the picture around the rack, and nothing behind it: that hides no dock, and docks of the next
  // station do not count. Without lights and air, which make no difference to what hides what: most of the time here
  // goes to building shaders, and those are far smaller.
  function grab(pos) {
    let x0 = W, y0 = H, x1 = 0, y1 = 0, far = 0;
    for (const p of pos) for (const dx of [-1, 1]) for (const dy of [-1, 2]) for (const dz of [-1, 1]) {
      v.set(p.x + dx, p.y + dy, p.z + dz);
      far = Math.max(far, v.distanceTo(camera.position));
      v.project(camera);
      const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    const w = Math.min(W, Math.ceil(x1)) - x0, h = Math.min(H, Math.ceil(y1)) - y0;
    if (!(w > 0 && h > 0)) return [];
    const buf = new Uint8Array(w * h * 4), lights = [], { environment, fog, background } = scene;
    scene.traverseVisible((o) => { if (o.isLight) lights.push(o); });
    for (const l of lights) l.visible = false;
    Object.assign(scene, { environment: null, fog: null, background: null });
    target.setSize(w, h);
    camera.far = far; camera.setViewOffset(W, H, x0, y0, w, h);
    renderer.setRenderTarget(target); renderer.render(scene, camera);
    renderer.readRenderTargetPixels(target, 0, 0, w, h, buf);
    renderer.setRenderTarget(null);
    camera.clearViewOffset();
    Object.assign(scene, { environment, fog, background });
    for (const l of lights) l.visible = true;
    return buf;
  }
  // Let the lazily built pavements around the camera catch up (nearest tile first, at least one per update).
  const settle = () => { for (let i = 0; i < 6; i++) ctx._update(0.1); };

  // Worst gap between a dock's foot and the topmost ground-like surface drawn there. + floats, - is buried.
  const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0);
  function footGap(pos) {
    const objs = [];
    scene.traverseVisible((o) => { if (o.isMesh && o !== docks && !extras.includes(o) && (!o.isInstancedMesh || o.name === 'bike-share-slabs')) objs.push(o); });
    let worst = 0, on = '', step = 0, hollow = false;
    for (const p of [pos[0], pos[pos.length >> 1], pos[pos.length - 1]]) {
      ray.set(v.set(p.x, p.y + 0.8, p.z), down);
      const hit = ray.intersectObjects(objs, false)[0];
      // How far the foot is above the ground: the drawn surface under the slab, or street level (heightAt) where the
      // terrain mesh is drawn lower than that. The slab must still reach down to what is drawn.
      const under = ray.intersectObjects(objs.filter((o) => o.name !== 'bike-share-slabs'), false)[0];
      const drop = under ? under.distance - 0.8 : Infinity;
      if (drop > slabDepth - 0.1) hollow = true;
      step = Math.max(step, Math.min(drop, p.y - ctx.heightAt(p.x, p.z)));
      const gap = hit ? hit.distance - 0.8 : Infinity;
      if (Math.abs(gap) > Math.abs(worst)) { worst = gap; on = hit?.object.name || hit?.object.parent?.name || '?'; }
    }
    return [worst, on, step, hollow];
  }

  // Unobstructed dock pixels: one depth-tested render with the dock posts in a flat marker colour.
  // Parked bikes and signs are hidden so only the docks count.
  const marker = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0, 1), fog: false, toneMapped: false });
  function dockPixels(c, vp, pos) {
    aim(c, vp);
    const mat = docks.material;
    renderer.shadowMap.autoUpdate = false;
    for (const e of extras) e.visible = false;
    docks.material = marker;
    const a = grab(pos);
    docks.material = mat;
    for (const e of extras) e.visible = true;
    renderer.shadowMap.autoUpdate = true;
    let px = 0;
    for (let i = 0; i < a.length; i += 4) if (a[i] > 250 && a[i + 1] < 5 && a[i + 2] > 250) px++;
    return px;
  }

  // Drive the real bike with the autopilot, starting on the street beside the rack. It follows the street;
  // when blocked it tries the next start heading. Fixed 1/30 s steps, so results don't depend on FPS.
  function ride(c) {
    const r = streetBeside(c);
    if (!r) return 0;
    let best = 0;
    ctx.mode = 'ride';
    for (const turn of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) {
      player.spawn(r.x, r.z, r.dir + turn);
      for (let t = 0; t < 12 && best < 20; t += 1 / 30) {
        const p = player.position, h = player.heading;
        const ahead = ctx.nearestRoad(p.x + Math.sin(h) * 5, p.z + Math.cos(h) * 5, 6, (s) => s.cls !== 'steps' && !s.level);
        let steer = 0;
        if (ahead) {
          const e = Math.atan2(ahead.x - p.x, ahead.z - p.z) - h;
          steer = Math.max(-1, Math.min(1, 2 * Math.atan2(Math.sin(e), Math.cos(e))));
        }
        player.autopilot = { throttle: 1, steer };
        ctx._update(1 / 30);
        // Net distance from the docks, so spinning or rubbing on a wall doesn't count.
        best = Math.max(best, Math.hypot(player.position.x - c.x, player.position.z - c.z));
        if (player.bumps > 5) break;
      }
      if (best >= 20) break;
    }
    player.autopilot = null;
    return best;
  }

  const round = (x) => Math.round(x * 10) / 10;
  window.__dockTest = {
    check(id) {
      const { c } = rack(id), fails = [];
      const movedM = Math.hypot(c.x - raw[2 * id] / 10, c.z + raw[2 * id + 1] / 10);
      if (!(movedM <= 50)) fails.push(`placed: ${round(movedM)} m from its data point`);
      const vps = viewpoints(c);
      aim(c, vps[0] ?? [c.x, c.z]); settle();
      const { pos } = rack(id); // the station has come down to the ground that is drawn, its docks with it
      const [gap, surface, step, hollow] = footGap(pos);
      if (hollow) fails.push('ground: the slab hangs in the air');
      if (Math.abs(gap) > 0.05) fails.push(`ground: dock ${gap > 0 ? 'floats' : 'buried'} ${Math.round(Math.abs(gap) * 100)} cm (${surface})`);
      if (step > 0.5) fails.push(`ground: dock stands ${round(step)} m above the ground`);
      const a = pos[0], b = pos[pos.length - 1];
      const trees = ctx.trees.list.filter((t) => Math.abs(t.x - c.x) < 10 && Math.abs(t.z - c.z) < 10
        && Math.sqrt(segDistXZ(t.x, t.z, a, b)) < 1.5).length;
      if (trees) fails.push(`tree: ${trees} in the rack`);
      // Crossing points lie on the street's centreline; a zebra is 3 m wide.
      const [ux, uz] = [(b.x - a.x) / Math.hypot(b.x - a.x, b.z - a.z), (b.z - a.z) / Math.hypot(b.x - a.x, b.z - a.z)];
      const zebra = pos.some((p) => zebras.some(([x, z]) => Math.abs((x - p.x) * ux + (z - p.z) * uz) < 1.5 && Math.abs((z - p.z) * ux - (x - p.x) * uz) < 8.5
        && ctx.nearestRoad(x, z, 1, (s) => s === ctx.nearestRoad(c.x, c.z, 12, (q) => !PATHS.includes(q.cls))?.seg)));
      if (zebra) fails.push('zebra: docks in front of a crossing');
      const kinds = new Set(pos.map((p) => ctx.blockedAt(p.x, p.z)?.kind).filter(Boolean));
      if (pos.some((p) => inWater(p.x, p.z))) kinds.add('water');
      if (kinds.size) fails.push(`ground: in ${[...kinds].join('+')}`);

      const near = lines.filter(({ b }) => c.x > b[0] - 60 && c.x < b[2] + 60 && -c.z > b[1] - 60 && -c.z < b[3] + 60);
      let edge = Infinity, pathEdge = Infinity, on = false, rail = Infinity;
      for (const l of near) for (const p of pos) {
        const d = segDist(l.p, p.x, p.z);
        if (l.rail) { rail = Math.min(rail, d); continue; }
        if (l.path) { pathEdge = Math.min(pathEdge, d - l.half); continue; }
        if (d < l.half) on = true;
        if (l.street) edge = Math.min(edge, d - l.half);
      }
      const [rx, rz] = [raw[2 * id] / 10, -raw[2 * id + 1] / 10];
      const besidePath = edge > 4 && pathEdge <= 4 && !lines.some((l) => l.street && l.known && segDist(l.p, rx, rz) <= 45);
      if (edge > 4 && !besidePath) fails.push(`street: ${round(edge)} m from a rideable street`);
      if (on) fails.push('street: docks on the carriageway');
      if (rail < 1.4) fails.push(`street: docks ${round(rail)} m from a track`);

      let dockPx = 0;
      for (const vp of vps) { dockPx = Math.max(dockPx, dockPixels(c, vp, pos)); if (dockPx >= 100) break; }
      if (dockPx < 100) fails.push(`visible: only ${dockPx} dock pixels from the street`);
      const rideM = ride(c);
      if (rideM < 20) fails.push(`ride: got only ${round(rideM)} m away`);
      const trunk = ctx.trees.list.find((t) => Math.sqrt(segDistXZ(t.x, t.z, a, b)) < 1.5);
      return { id, trunk: trunk && [round(trunk.x), round(trunk.z)], x: round(c.x), z: round(c.z), movedM: round(movedM), gapCm: Math.round(gap * 100), stepCm: Math.round(step * 100), edgeM: isFinite(edge) ? round(edge) : null, besidePath, dockPixels: dockPx, rideM: round(rideM), fails };
    },
    shot(id) {
      const { c } = rack(id);
      player.model.visible = false;
      player.position.copy(c); // the sun's shadow box follows the player
      const vps = viewpoints(c);
      if (vps.length) { aim(c, vps[0]); settle(); }
      const { pos } = rack(id);
      const px = vps.map((vp) => dockPixels(c, vp, pos));
      if (vps.length) aim(c, vps[px.indexOf(Math.max(...px))], 600);
      settle();
      renderer.setPixelRatio(1); renderer.setSize(960, 540, false);
      renderer.render(scene, camera);
      const url = renderer.domElement.toDataURL('image/jpeg', 0.9);
      renderer.setSize(320, 180, false);
      return url;
    },
  };
  return n;
}
