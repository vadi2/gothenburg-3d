// The bike stands on what is drawn under it: slabs that reach the wall, lawns, decks of bridges, streets under a bridge.
// Those heights come from the features that draw them, so a change there can leave the bike hovering or sunk to its axles
// without any error. Puts the bike down in each place and measures from the rear tyre to the ground that is drawn.
// Build first (npm run build). Usage: node tests/bike-wheels.mjs [outDir]. Writes bike-wheels-report.json.
// run-all: 18 s
import { mkdirSync, writeFileSync } from 'node:fs';
import { cityPage } from './lib/city-page.mjs';

const PLACES = [
  ['street', 1470, 1100], ['worn street', 285, -36], ['pavement up to a wall', -990, -159], ['another wide pavement', -1178, -1132],
  ['bridge over the canal', 205, 398], ['footbridge over water', -601, -1027], ['footbridge of planks', -560, -1027],
  ['path mapped as a bridge', 501, -3], ['motorway bridge on land', -833, -1213], ['street where a ramp comes down', -1109, 1498], ['street under a bridge', 178, -710], ['under a trunk road', 891, -1019], ['under a closed corner between two ramps', 2224.5, 2059.8],
  ['cycle path beside a kerb', 1222, 1707], ['bend of a cycle path by a kerb', -2938, 1582], ['another', -2611, 3526],
  ['street between houses far beyond the old edge', 5535.5, -3099], ['paved path there', 5223.5, -3223.5], ['beside a track there', 3251.5, -2660.5], ['beside a yard there', 5538.2, -703.2], ['at the edge of a yard there', 3547.5, -3029.5], ['on a slope there', 5557.5, -2202.5], ['yard of asphalt there', 5533.5, -702.5], ['sports court there', 4200.25, -3435.71], ['gravel there', 1605.65, -2783.28], ['fairway there', -1320.28, -4663.78], ['real street over a yard there', -2298.7, 4856.7], ['another', -1665, 4658.8], ['path over a court there', -2107.5, 4781],
  ['parking bay', 253.3, 525.2], ['another parking bay', 460.6, -603.3],
];
const SLOPES = [['steep street', -993.85, 1368.4, 1.507], ['kerb of a steep street', 2119.19, -672.52, -0.771]]; // the foot on the ground, facing four ways from this heading
const STATIONS = [35, 66, 81, 94]; // bike-share stations beside streets without a pavement, one on a lawn: their slab lies just above the ground
const RISE = 0.12;                // m at most between a slab and the highest ground under it
const STEP = 0.03;                // m that the sole may be off
const OFF = 0.08; // m that counts as wrong: bare ground is laid only roughly, and dirt lies 5 cm above the asphalt

const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
let city, exit = 0;
try {
  city = await cityPage();
  const { page } = city;
  // Just landed, on bare ground 29 cm lower, where a pavement ends: it is still to be laid, so no wheel may stand on it yet.
  const early = await page.evaluate(() => {
    const { ctx, player } = window.__game, { THREE, scene } = ctx, v = new THREE.Vector3(), spare = ctx.spare;
    player.autopilot = { throttle: 0, steer: 0 };
    player.spawn(-122.15, 871.57, 3.06);
    ctx.spare = () => false; // nothing gets laid meanwhile
    try { for (let i = 0; i < 15; i++) ctx._update(0.05); } finally { ctx.spare = spare; }
    const known = ctx.floor.slab(-122.15, 871.57) !== null, ground = []; // laid by a test before this one
    player.model.updateMatrixWorld(true);
    scene.traverseVisible((o) => { if (o.name === 'terrain') o.traverse((m) => m.isMesh && ground.push(m)); });
    return { known, off: player.model.userData.wheels.map((wheel) => {
      const hub = wheel.getWorldPosition(v).clone();
      if (!wheel.geometry.boundingBox) wheel.geometry.computeBoundingBox();
      const hit = new THREE.Raycaster(new THREE.Vector3(hub.x, hub.y + 0.3, hub.z), new THREE.Vector3(0, -1, 0), 0, 2).intersectObjects(ground, false)[0];
      return hit ? +(hit.point.y - (hub.y + wheel.geometry.boundingBox.min.y)).toFixed(3) : null;
    }) };
  });
  const level = early.known || early.off.every((o) => o !== null && Math.abs(o) <= OFF);
  if (!level) exit = 1;
  console.log(`${level ? 'ok  ' : 'FAIL'} before the pavement is laid: ${early.known ? 'laid already, not measured' : `wheels ${early.off.map((o) => (o === null ? 'over nothing' : `${(-o * 100).toFixed(1)} cm`)).join(' and ')} above the ground`}`);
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
  const feet = [];
  for (const [name, x, z, h] of SLOPES) for (const way of [0, 1, 2, 3]) feet.push({ name, way, ...await page.evaluate(({ x, z, h, way }) => {
    const { ctx, player } = window.__game, { THREE, scene } = ctx;
    player.autopilot = { throttle: 0, steer: 0 };
    player.spawn(x, z, h + (way * Math.PI) / 2);
    for (let i = 0; i < 1500 && !(i > 60 && ctx.stats.streetProps && ctx.floor && (i > 400 || ctx.floor.slab?.(x, z) !== null)); i++) ctx._update(0.05);
    for (let i = 0; i < 40; i++) ctx._update(0.05);
    player.model.updateMatrixWorld(true);
    const foot = player.model.userData.foot, ground = [];
    scene.traverseVisible((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !(o.layers.mask & 1) || /sky|cloud|shade|water/.test(o.name) || /street (dirt|wear)/.test(o.material.name)) return;
      for (let a = o; a; a = a.parent) if (a === player.model) return;
      ground.push(o);
    });
    const [off, toe, heel] = [0, 0.16, -0.06].map((ahead) => { // m from the ankle
      const sole = foot.localToWorld(new THREE.Vector3(0, -0.085, ahead));
      const hit = new THREE.Raycaster(new THREE.Vector3(sole.x, sole.y + 0.3, sole.z), new THREE.Vector3(0, -1, 0), 0, 2).intersectObjects(ground, false).find((h) => h.face.normal.y > 0.5);
      return hit ? +(sole.y - hit.point.y).toFixed(3) : null;
    });
    return { off, toe, heel };
  }, { x, z, h, way }) });
  for (const f of feet) for (const part of ['off', 'toe', 'heel']) {
    const ok = f[part] !== null && Math.abs(f[part]) <= STEP;
    if (!ok) exit = 1;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${part === 'off' ? 'foot' : part}, ${f.name}, facing ${f.way * 90}°: ${f[part] === null ? 'no ground found' : `${Math.abs(f[part] * 100).toFixed(1)} cm ${f[part] < 0 ? 'sunk in' : 'above the ground'}`}`);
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
  const errors = await city.errors();
  if (errors.length) { exit = 1; console.error(errors.join('\n')); }
  writeFileSync(`${out}/bike-wheels-report.json`, JSON.stringify({ early, places, feet, slabs, errors }, null, 1));
} catch (err) {
  console.error(err);
  exit = 1;
} finally {
  await city?.close();
}
process.exit(exit);
