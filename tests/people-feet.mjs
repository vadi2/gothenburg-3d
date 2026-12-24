// Pedestrians stand on what is drawn under them: pavement slabs, paths, streets, squares. The people feature finds the
// slabs in the meshes of street-details, so a change there can leave everybody ankle-deep in the pavement without any
// error. Steps the game itself in two places, then measures from each pair of feet to the ground that is drawn.
// Also: some push a pram, or pull a suitcase by the station, whose wheels stand on the ground too. And nobody sits or stands inside a heap of others, as when something without a place puts people at the origin.
// Build first (npm run build). Usage: node tests/people-feet.mjs [outDir]. Writes people-feet-report.json.
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const PLACES = [['Haga Nygata', -811, 920], ['Drottningtorget', 423, -100]];
const OFF = 0.07;          // m between feet and ground that counts as wrong; slabs are 0.12 m high
const MAX_SHARE = 0.1;     // share of the people who may be wrong: some are halfway up a kerb
const ORIGIN = [6, 12], HEAP = 8; // Gustaf Adolfs torg, beside x = z = 0; more people than this in one square metre is a heap
const ENOUGH = 20, SLABS = 10; // people measured per place, and on slabs over all places, for the result to mean something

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
  const errors = [], places = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; }); // no frames are drawn
  const [, x0, z0] = PLACES[0];
  await page.goto(`http://localhost:${PORT}/?ride&x=${x0}&z=${z0}`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 120_000, polling: 200 });
  for (const [name, x, z] of PLACES) {
    places.push({ name, ...await page.evaluate(async ({ x, z, OFF }) => {
      const { ctx, land } = window.__game, { THREE } = ctx, layers = ['people-close', 'people-near', 'people-far'];
      land(x, z);
      // The slabs are built and looked up a slice per frame. Carry on until people are there and the slabs have settled.
      const triangles = () => { let n = 0; ctx.scene.getObjectByName('street-details')?.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) n += o.geometry.attributes.position.count; }); return n; };
      let known = -1, calm = 0;
      for (let i = 0; i < 6000 && calm < 300; i++) {
        ctx._update(1 / 30);
        if (i % 20 === 0) await new Promise((r) => setTimeout(r)); // shaders compile in the background
        const n = triangles();
        calm = n && n === known && ctx.stats.peopleDrawn ? calm + 1 : 0;
        known = n;
      }
      const ground = [], ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), cam = ctx.camera.position;
      ctx.scene.updateMatrixWorld(true);
      // Not the light from shop windows, which lies over the street and is hidden by day.
      ctx.scene.traverseVisible((o) => { if (o.isMesh && !o.isInstancedMesh && !o.material.transparent && !/people|water|building|sky/.test(o.name)) ground.push(o); });
      ray.far = 1.5;
      let people = 0, slabs = 0, prams = 0, travellers = 0, near = 0;
      const wrong = [], floating = [];
      for (let moment = 0; moment < 4; moment++) { // 5 s apart: the result should not hang on who happens to walk by
      if (moment) for (let i = 0; i < 150; i++) ctx._update(1 / 30);
        prams = Math.max(prams, ctx.stats.prams); travellers = Math.max(travellers, ctx.stats.travellers);
        for (const p of ctx.pramSpots) {
          if (Math.hypot(p.x - cam.x, p.z - cam.z) > 35) continue;
          ray.set(new THREE.Vector3(p.x, p.y + 0.6, p.z), down);
          const hit = ray.intersectObjects(ground, false)[0];
          if (hit) near++;
          if (hit && Math.abs(hit.point.y - p.y) > OFF * 2) floating.push([Math.round(p.x), Math.round(p.z), +(hit.point.y - p.y).toFixed(2)]); // it may be halfway over a kerb
        }
        for (const layer of layers) {
          const m = ctx.scene.getObjectByName(layer), a = m.instanceMatrix.array, pose = m.geometry.attributes.aAnim.array;
          for (let i = 0; i < m.count; i++) {
            const [px, py, pz] = a.slice(i * 16 + 12, i * 16 + 15);
            if (pose[i * 4 + 2] > 2.9 || Math.hypot(px - cam.x, py - cam.y, pz - cam.z) > 35) continue; // sitting, or too far to see
            ray.set(new THREE.Vector3(px, py + 0.6, pz), down);
            const hit = ray.intersectObjects(ground, false)[0];
            if (!hit) continue;
            people++;
            if (hit.point.y - ctx.heightAt(px, pz) > 0.15) slabs++;
            const off = hit.point.y - py;
            if (Math.abs(off) > OFF) wrong.push([Math.round(px), Math.round(pz), +off.toFixed(2)]);
          }
        }
      }
      return { people, slabs, wrong, prams, travellers, near, floating };
    }, { x, z, OFF }) });
  }
  const heap = await page.evaluate(async ([x, z]) => {
    const { ctx, land } = window.__game, squares = new Map();
    land(x, z);
    for (let i = 0; i < 240; i++) { ctx._update(1 / 30); if (i % 20 === 0) await new Promise((r) => setTimeout(r)); }
    ctx.mode = 'shot'; // the camera stays where it is put: people further away are only drawn when they are in view
    ctx.camera.position.set(x, 5, z);
    ctx._update(1 / 30);
    for (const layer of ['people-close', 'people-near', 'people-far']) {
      const m = ctx.scene.getObjectByName(layer), a = m.instanceMatrix.array;
      for (let i = 0; i < m.count; i++) { const k = `${Math.round(a[i * 16 + 12])}, ${Math.round(a[i * 16 + 14])}`; squares.set(k, (squares.get(k) || 0) + 1); }
    }
    return [...squares].sort((p, q) => q[1] - p[1])[0] || ['', 0];
  }, ORIGIN);
  const failures = errors.map((e) => `error: ${e}`);
  for (const p of places) {
    if (p.people < ENOUGH) failures.push(`${p.name}: only ${p.people} people to measure`);
    if (p.wrong.length > p.people * MAX_SHARE) failures.push(`${p.name}: ${p.wrong.length} of ${p.people} people do not stand on the ground: [x, z, ground above feet (m)] ${JSON.stringify(p.wrong.slice(0, 8))}`);
  }
  if (!places[0].prams) failures.push(`${places[0].name}: nobody pushes a pram`);
  if (!places[1].travellers) failures.push(`${places[1].name}: nobody has a suitcase`);
  const floating = places.flatMap((p) => p.floating);
  if (floating.length) failures.push(`prams or suitcases off the ground: [x, z, ground above wheels (m)] ${JSON.stringify(floating.slice(0, 8))}`);
  if (heap[1] > HEAP) failures.push(`Gustaf Adolfs torg: ${heap[1]} people in one square metre at x, z = ${heap[0]}`);
  if (places.reduce((n, p) => n + p.slabs, 0) < SLABS) failures.push('hardly anyone on a pavement: has street-details changed?');
  writeFileSync(`${out}/people-feet-report.json`, JSON.stringify({ places, heap, failures }, null, 1));
  console.log(places.map((p) => `${p.name}: ${p.people} people, ${p.slabs} on slabs, ${p.wrong.length} off the ground; ${p.prams} prams and ${p.travellers} groups with suitcases, ${p.near} measured`).join('\n') + `\nGustaf Adolfs torg: at most ${heap[1]} in one square metre`);
  for (const f of failures) console.error(f);
  if (failures.length) exit = 1;
} catch (e) {
  console.error(e);
  exit = 1;
} finally {
  await browser?.close();
  server.removeAllListeners('exit');
  server.kill();
}
process.exit(exit);
