// The bike stands on what is drawn under it: slabs that reach the wall, lawns, decks of bridges, streets under a bridge.
// Those heights come from the features that draw them, so a change there can leave the bike hovering or sunk to its axles
// without any error. Puts the bike down in each place and measures from the rear tyre to the ground that is drawn.
// Build first (npm run build). Usage: node tests/bike-wheels.mjs [outDir]. Writes bike-wheels-report.json.
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const PLACES = [
  ['street', 1470, 1100], ['worn street', 285, -36], ['pavement up to a wall', -990, -159], ['another wide pavement', -1178, -1132],
  ['bridge over the canal', 205, 398], ['footbridge over water', -601, -1027], ['footbridge of planks', -560, -1027],
  ['path mapped as a bridge', 501, -3], ['motorway bridge on land', -833, -1213], ['street under a bridge', -1109, 1498], ['under a trunk road', 891, -1019],
  ['parking bay', 253.3, 525.2], ['another parking bay', 460.6, -603.3],
];
const STATIONS = [35, 66, 81, 94]; // bike-share stations beside streets without a pavement, one on a lawn: their slab lies just above the ground
const RISE = 0.12;                // m at most between a slab and the highest ground under it
const OFF = 0.08; // m that counts as wrong: bare ground is laid only roughly, and dirt lies 5 cm above the asphalt

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
const PORT = Number(process.env.TEST_PORT) || 8100 + Math.floor(Math.random() * 900);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
let browser, exit = 0;
try {
  await new Promise((r, j) => {
    server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
    server.stderr.on('data', (d) => process.stderr.write(d));
    server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
  });
  browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 320, height: 180 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; }); // no frames are drawn
  await page.goto(`http://localhost:${PORT}/?ride&x=${PLACES[0][1]}&z=${PLACES[0][2]}`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 120_000, polling: 200 });
  // The car parks are planned in slices of real time.
  await page.evaluate(async () => { for (let i = 0; i < 6000 && !window.__game.ctx.baysAt; i++) { window.__game.ctx._update(0.05); await new Promise((r) => setTimeout(r, 0)); } });
  const places = [];
  for (const [name, x, z] of PLACES) places.push({ name, ...await page.evaluate(({ x, z }) => {
    const { ctx, player } = window.__game, { THREE, scene } = ctx, v = new THREE.Vector3();
    player.autopilot = { throttle: 0, steer: 0 };
    player.spawn(x, z + 0.55, 0); // the rear wheel on the spot
    // Standing still from the start, while the street is laid around it.
    for (let i = 0; i < 1500 && !(i > 60 && ctx.stats.streetProps && ctx.floor && (i > 400 || ctx.floor.slab?.(x, z) !== null)); i++) ctx._update(0.05);
    for (let i = 0; i < 40; i++) ctx._update(0.05);
    player.model.updateMatrixWorld(true);
    const wheel = player.model.userData.wheels[0], hub = wheel.getWorldPosition(v).clone();
    if (!wheel.geometry.boundingBox) wheel.geometry.computeBoundingBox();
    const ground = [];
    scene.traverseVisible((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !(o.layers.mask & 1) || /sky|cloud|shade|water/.test(o.name)) return;
      for (let a = o; a; a = a.parent) if (a === player.model) return;
      ground.push(o);
    });
    const ray = new THREE.Raycaster(new THREE.Vector3(hub.x, hub.y + 0.3, hub.z), new THREE.Vector3(0, -1, 0), 0, 2);
    const hit = ray.intersectObjects(ground, false).find((h) => h.face.normal.y > 0.5);
    return { off: hit ? +(hit.point.y - (hub.y + wheel.geometry.boundingBox.min.y)).toFixed(3) : null, on: hit && (hit.object.name || hit.object.material.name || hit.object.parent.name) };
  }, { x, z }) });
  for (const p of places) {
    const ok = p.off !== null && Math.abs(p.off) <= OFF;
    if (!ok) exit = 1;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${p.name}: ${p.off === null ? 'no ground found' : `${Math.abs(p.off * 100).toFixed(1)} cm ${p.off > 0 ? 'sunk into' : 'above'} ${p.on}`}`);
  }
  const slabs = [];
  for (const id of STATIONS) slabs.push({ id, ...await page.evaluate(async (id) => {
    const { ctx, player } = window.__game, { THREE, scene, bikeShare } = ctx, s = bikeShare.stations[id];
    player.spawn(s.street.x, s.street.z, s.heading);
    const laid = () => ctx.floor?.knows(s.x, s.z); // every tile around it: a station settles only then, and one tile is known sooner on a slow machine
    for (let i = 0; i < 1200 && !(i > 60 && laid()); i++) { ctx._update(0.05); if (i % 4 === 0) await new Promise((r) => setTimeout(r, 0)); }
    for (let i = 0; i < 80; i++) ctx._update(0.05);
    const ground = [];
    scene.traverseVisible((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !(o.layers.mask & 1) || /sky|cloud|shade|water/.test(o.name) || /street (dirt|wear)/.test(o.material.name)) return;
      for (let a = o; a; a = a.parent) if (a === player.model) return;
      ground.push(o);
    });
    const m = new THREE.Matrix4(), v = new THREE.Vector3(), up = new THREE.Vector3(), ray = new THREE.Raycaster();
    bikeShare.meshes.slabs.getMatrixAt(id, m);
    let clear = Infinity;
    for (const t of [-0.95, -0.5, 0, 0.5, 0.95]) for (const w of [-0.9, 0, 0.9]) {
      v.set(w * bikeShare.halfDepth, 0, t * bikeShare.halfLen).applyMatrix4(m);
      ray.set(up.copy(v).setY(v.y + 1), new THREE.Vector3(0, -1, 0)); ray.far = 4;
      const hit = ray.intersectObjects(ground, false).find((h) => h.face.normal.y > 0.5);
      if (hit) clear = Math.min(clear, v.y - hit.point.y);
    }
    return { clear: Number.isFinite(clear) ? +clear.toFixed(3) : null };
  }, id) });
  for (const s of slabs) {
    const ok = s.clear !== null && s.clear >= 0 && s.clear <= RISE;
    if (!ok) exit = 1;
    console.log(`${ok ? 'ok  ' : 'FAIL'} station ${s.id}: ${s.clear === null ? 'no ground found' : `slab ${(s.clear * 100).toFixed(1)} cm above the ground`}`);
  }
  if (errors.length) { exit = 1; console.error(errors.join('\n')); }
  writeFileSync(`${out}/bike-wheels-report.json`, JSON.stringify({ places, slabs, errors }, null, 1));
} catch (err) {
  console.error(err);
  exit = 1;
} finally {
  await browser?.close();
  server.kill();
}
process.exit(exit);
