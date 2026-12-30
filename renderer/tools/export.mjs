// Takes one place out of the running game: every mesh, instance and vertex attribute near it, plus lamps.
//   node renderer/tools/export.mjs --x -260 --z -330 --radius 900 --out renderer/scenes/harbour
// Needs `npm run build` first. Writes <out>/scene.json and <out>/scene.bin; tools/compile.cpp turns them into a .gscn.
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createWriteStream, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FRONTS, ROWS } from '../../src/features/shops/atlas.js';
import { COLUMNS } from '../../src/features/shops/rooms.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const arg = {}; process.argv.slice(2).forEach((a, i, all) => { if (a.startsWith('--')) arg[a.slice(2)] = all[i + 1]; });
const x = +(arg.x ?? 0), z = +(arg.z ?? 0), radius = +(arg.radius ?? 900), out = resolve(arg.out ?? 'renderer/scenes/place');
mkdirSync(out, { recursive: true });
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');

const port = 7100 + Math.floor(Math.random() * 800);
const site = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', port, '--strictPort', '--bypass-lock'], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok) => site.stdout.on('data', (d) => String(d).includes(port) && ok()));
// The page posts its arrays here, one after the other.
const bin = createWriteStream(`${out}/scene.bin`);
const sink = createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method !== 'POST') { res.end(); return; }
  if (req.url !== '/') { // a picture of its own
    const parts = []; req.on('data', (d) => parts.push(d)); req.on('end', () => { writeFileSync(`${out}/${req.url.replace(/[^a-z.-]/g, '')}`, Buffer.concat(parts)); res.end('ok'); }); return;
  }
  req.on('data', (d) => bin.write(d)); req.on('end', () => res.end('ok'));
}).listen(0);
const sinkPort = sink.address().port;

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 320, height: 180 } });
page.on('pageerror', (e) => console.error('page:', String(e)));
const t0 = Date.now();
await page.goto(`http://localhost:${port}/?ride&quality=cinematic&perf=off&t=19.25&x=${x}&z=${z}`);
await page.waitForFunction(() => window.__game?.ready, null, { timeout: 400_000 }); // GitHub's machines sometimes need more than two minutes
// Trees, people, shop interiors and close-up models arrive in the seconds of play after that. Play them without drawing.
await page.evaluate(async (steps) => {
  const { ctx, player } = window.__game; ctx.renderer.setAnimationLoop(null);
  const step = async (i) => { ctx._update(0.05); await new Promise((r) => setTimeout(r, i % 10 ? 0 : 30)); };
  const there = (re) => { let hit = false; ctx.scene.traverse((o) => { hit ||= re.test(o.name); }); return hit; };
  const from = performance.now(); let i = 0; while (performance.now() - from < 240_000 && ![/^shops/, /^trees-near/, /lamps/].every(there)) await step(i++); // a busy computer needs longer
  if (![/^trees-near/, /lamps/].every(there)) throw new Error(`trees or lamps did not arrive in ${i} steps, ${Math.round((performance.now() - from) / 1000)} s`);
  for (i = 0; i < steps; i++) await step(i);
  player.model.visible = false; // the rider stays at home
}, +(arg.steps ?? 300));
// Trees are only handed to the graphics card where the camera looks: look down from high up to get all of them.
await page.evaluate(({ x, z }) => {
  const { ctx } = window.__game, cam = ctx.camera, own = cam.updateMatrixWorld, was = [cam.position.clone(), cam.quaternion.clone(), cam.fov];
  cam.updateMatrixWorld = function (f) { this.position.set(x, 300, z); this.fov = 150; this.rotation.set(-Math.PI / 2, 0, 0); this.updateProjectionMatrix(); own.call(this, f); };
  const list = []; const seen = new Set();
  for (let i = 0; i < 3; i++) ctx._update(0.001);
  ctx.scene.traverse((o) => { if (o.isInstancedMesh && /^trees-(near|far)$/.test(o.name)) for (let i = 0; i < o.count; i++) {
    const m = o.instanceMatrix.array.slice(i * 16, i * 16 + 16), key = `${m[12].toFixed(1)},${m[14].toFixed(1)}`; if (seen.has(key)) continue; seen.add(key);
    list.push([m, o.geometry.attributes.iKind.getX(i), o.geometry.attributes.iKind.getY(i)]);
  } });
  window.__trees = list;
  // Moored boats are treated the same way: remember all of them as they are now, and put them back once the camera is home.
  const boats = []; ctx.scene.traverse((o) => { if (o.isInstancedMesh && o.parent && [o.name, o.parent.name].includes('boats')) boats.push([o, o.count, o.instanceMatrix.array.slice(0, o.count * 16), o.instanceColor?.array.slice(0, o.count * 3)]); });
  cam.updateMatrixWorld = own; cam.position.copy(was[0]); cam.quaternion.copy(was[1]); cam.fov = was[2]; cam.updateProjectionMatrix(); ctx._update(0.001);
  for (const [o, count, places, tints] of boats) if (count > o.count) { o.count = count; o.visible = true; o.instanceMatrix.array.set(places); if (tints) o.instanceColor.array.set(tints); }
}, { x, z });
console.log(`city ready after ${((Date.now() - t0) / 1000).toFixed(1)} s`);

const info = await page.evaluate(async ({ x, z, radius, sinkPort, rooms }) => {
  const { ctx } = window.__game, { THREE, scene } = ctx;
  let at = 0, waiting = [], size = 0;
  const flush = async () => {
    const body = new Uint8Array(size); let o = 0; for (const w of waiting) { body.set(w, o); o += w.byteLength; }
    waiting = []; size = 0;
    await fetch(`http://localhost:${sinkPort}/`, { method: 'POST', body });
  };
  const send = async (view) => {
    const offset = at, copy = new Uint8Array((view.byteLength + 3) & ~3); copy.set(new Uint8Array(view.buffer, view.byteOffset, view.byteLength));
    waiting.push(copy); size += copy.byteLength; at += copy.byteLength;
    if (size > 32e6) await flush();
    return offset;
  };
  const types = { Float32Array: 'f32', Uint32Array: 'u32', Int32Array: 'i32', Uint16Array: 'u16', Int16Array: 'i16', Uint8Array: 'u8', Uint8ClampedArray: 'u8', Int8Array: 'i8' };
  const attribute = async (a) => {
    let array = a.array;
    if (a.isInterleavedBufferAttribute) {
      array = new a.data.array.constructor(a.count * a.itemSize);
      for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) array[i * a.itemSize + k] = a.data.array[i * a.data.stride + a.offset + k];
    }
    return { type: types[array.constructor.name], size: a.itemSize, count: a.count, normalized: !!a.normalized, each: a.meshPerAttribute ?? 0, at: await send(array.subarray(0, a.count * a.itemSize)) };
  };
  // The renderer knows 7 rows of drawn rooms, and one picture of them and the photos below may be 8192 pixels high at most, so it gets no more than that. The trades of later rows (furniture, shoes) borrow a room before them.
  const DRAWN = 7;
  const sevenRows = (uv) => {
    const out = new Float32Array(uv.count * 2);
    for (let i = 0; i < uv.count; i++) {
      let u = uv.getX(i) * 4, row = (1 - uv.getY(i)) * rooms.rows; // from the top
      if (row >= DRAWN) { const room = rooms.borrowed[Math.floor(u)]; u = u % 1 + room % 4; row = row % 1 + Math.floor(room / 4); }
      out[i * 2] = u / 4; out[i * 2 + 1] = 1 - row / DRAWN;
    }
    return new THREE.BufferAttribute(out, 2);
  };
  const geometries = new Map(), meshes = [], skipped = {};
  const geometry = async (g) => {
    if (geometries.has(g)) return geometries.get(g).id;
    const e = { id: geometries.size, attributes: {}, groups: g.groups, index: null }; geometries.set(g, e);
    for (const [k, a] of Object.entries(g.attributes)) if (!a.isInstancedBufferAttribute) e.attributes[k] = await attribute(k === 'uv' && g.attributes.room ? sevenRows(a) : a);
    if (g.index) e.index = await attribute(g.index);
    if (g.boundingBox == null) g.computeBoundingBox();
    return e.id;
  };
  const material = (m) => ({
    name: m.name, type: m.type, color: m.color?.toArray() ?? [1, 1, 1], emissive: m.emissive?.toArray(), emissiveIntensity: m.emissiveIntensity, roughness: m.roughness, metalness: m.metalness,
    vertexColors: !!m.vertexColors, transparent: !!m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, side: m.side, map: !!m.map, key: m.customProgramCacheKey?.().slice(0, 60),
  });
  // Near the middle always the finest version; the camera hangs high above everything.
  const mid = new THREE.Vector3(); scene.updateMatrixWorld(true);
  scene.traverse((o) => { if (o.isLOD && o.levels.length && mid.setFromMatrixPosition(o.matrixWorld).distanceTo({ x, y: mid.y, z }) < 330) { o.autoUpdate = false; o.levels.forEach((l, i) => { l.object.visible = i === 0; }); } });
  // Tables, chairs and plants of the outdoor cafés, which the game draws only close by.
  scene.traverse((o) => { const at = o.userData?.at; if ((at?.terrace && Math.hypot(at.x - x, at.z - z) < 330) || o.material?.name === 'terrace-glass') o.visible = true; });
  const sphere = new THREE.Sphere(), todo = [];
  scene.traverse((o) => { if ((o.isMesh || o.isLine) && o.geometry?.attributes?.position) todo.push(o); });
  const me = new THREE.Matrix4(), p = new THREE.Vector3();
  for (const o of todo) {
    let shown = true; const path = [];
    for (let q = o; q; q = q.parent) { shown &&= q.visible; if (q.name) path.unshift(q.name); }
    const why = (s) => { skipped[s] = (skipped[s] ?? 0) + 1; };
    // The parts of a tram as patterns, also when none is near: gbg-compile puts whole trams where a file of extras wants one.
    const pattern = /^tram(s|-detail|-glass|-interior)-\d$/.test(o.name);
    if (!shown && !pattern) { why('hidden'); continue; }
    const g = o.geometry;
    const entry = { path: path.join('/'), type: o.type, lines: !!o.isLine, segments: !!o.isLineSegments, material: [o.material].flat().map(material), castShadow: o.castShadow };
    if (!g.boundingSphere) g.computeBoundingSphere();
    if (o.isInstancedMesh) {
      if (!o.count && !pattern) { why('empty'); continue; }
      const keep = [];
      for (let i = 0; i < o.count && shown; i++) {
        o.getMatrixAt(i, me); me.premultiply(o.matrixWorld); p.setFromMatrixPosition(me);
        const s = me.getMaxScaleOnAxis(); if (s < 1e-5) continue;
        if (Math.hypot(p.x - x, p.z - z) < radius + (g.boundingSphere?.radius || 0) * s) keep.push(i);
      }
      if (!keep.length && !pattern) { why('far'); continue; }
      const m = new Float32Array(keep.length * 16); keep.forEach((i, k) => { o.getMatrixAt(i, me); me.premultiply(o.matrixWorld); me.toArray(m, k * 16); });
      entry.count = keep.length; entry.matrices = await send(m);
      if (o.instanceColor) { const c = new Float32Array(keep.length * 3); keep.forEach((i, k) => { for (let q = 0; q < 3; q++) c[k * 3 + q] = o.instanceColor.array[i * 3 + q]; }); entry.colors = await send(c); }
      entry.instanced = {};
      for (const [k, a] of Object.entries(g.attributes)) if (a.isInstancedBufferAttribute) {
        const v = new Float32Array(keep.length * a.itemSize); keep.forEach((i, n) => { for (let q = 0; q < a.itemSize; q++) v[n * a.itemSize + q] = a.getComponent(i, q); });
        entry.instanced[k] = { size: a.itemSize, at: await send(v) };
      }
    } else {
      sphere.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
      if (Math.hypot(sphere.center.x - x, sphere.center.z - z) - sphere.radius > radius) { why('far'); continue; }
      entry.count = 1; entry.matrices = await send(new Float32Array(o.matrixWorld.elements));
    }
    entry.geometry = await geometry(g);
    meshes.push(entry);
  }
  // Heights of the ground, for placing cameras: one value every 4 m.
  const n = Math.ceil(radius / 4) * 2 + 1, ground = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) ground[j * n + i] = ctx.heightAt(x + (i - (n - 1) / 2) * 4, z + (j - (n - 1) / 2) * 4);
  const near = window.__trees.filter(([m]) => Math.hypot(m[12] - x, m[14] - z) < radius), tm = new Float32Array(near.length * 16), tk = new Float32Array(near.length * 2);
  near.forEach(([m, a, b], i) => { tm.set(m, i * 16); tk[i * 2] = a; tk[i * 2 + 1] = b; });
  const trees = { count: near.length, matrices: await send(tm), kinds: await send(tk) };
  // Every street lamp: its light (x, y, z) and the way its arm points.
  const heads = ctx.lampHeads ?? new Float32Array(), dirs = ctx.lampDirs ?? new Float32Array(), lit = [];
  for (let i = 0; i < dirs.length; i++) if (Math.hypot(heads[i * 3] - x, heads[i * 3 + 2] - z) < radius) lit.push(heads[i * 3], heads[i * 3 + 1], heads[i * 3 + 2], dirs[i]);
  const lamps = { count: lit.length / 4, at: await send(new Float32Array(lit)) };
  // Tables of the outdoor cafés and the middles of their chairs, [x, z] each.
  const tables = (ctx.cafeTables?.items ?? []).filter((t) => Math.hypot(t.x - x, t.z - z) < 330).map((t) => {
    const nx = Math.sin(t.rot), nz = Math.cos(t.rot), C = ctx.cafeTables.chair, own = t.seats?.map(([a, b]) => [-a, -b]) ?? [[-C, 0], [C, 0], ...(t.third ? [[0, C]] : [])];
    return { x: t.x, y: t.y, z: t.z, terrace: !!t.seats, roofed: !!t.roofed, seats: own.map(([a, b]) => [t.x + nz * a + nx * b, t.z - nx * a + nz * b]) };
  });
  // Drawings that a mesh shows through its texture coordinates.
  const atlases = [];
  for (const [name, want] of [['shop-fronts', (e) => e.isMesh && e.material.name === 'shopfronts'], ['shop-rooms', (e) => e.isMesh && e.geometry.attributes.room]]) {
    const o = todo.find((e) => want(e) && e.material.map?.image?.toBlob); if (!o) continue;
    const image = o.material.map.image, c = new OffscreenCanvas(image.width, name === 'shop-rooms' ? image.height * DRAWN / rooms.rows : image.height); c.getContext('2d').drawImage(image, 0, 0);
    const blob = await c.convertToBlob();
    await fetch(`http://localhost:${sinkPort}/${name}.png`, { method: 'POST', body: blob }); atlases.push(name);
  }
  { // photographs of rooms like these (src/features/shops/rooms.js): the first 28, 4 beside each other as the renderer wants them; after the rooms come only goods
    const im = await createImageBitmap(await (await fetch('cinematic/shops/rooms.webp')).blob()), w = im.width / rooms.across, h = w * 0.625, c = new OffscreenCanvas(w * 4, h * 7), g = c.getContext('2d');
    // The alpha of a room is how far away things are, 128 at least. A JPEG has none: without this, what is near would come out dark. (Of goods, in the other cells, it is what one sees through.)
    for (let k = 0; k < 28; k++) {
      const x = k % 4 * w, y = Math.floor(k / 4) * h; g.drawImage(im, k % rooms.across * w, Math.floor(k / rooms.across) * h, w, h, x, y, w, h);
      const cell = g.getImageData(x, y, w, h), a = cell.data;
      let room = true;
      for (let i = 3; i < a.length && room; i += 4) room = a[i] >= 128;
      if (room) { for (let i = 3; i < a.length; i += 4) a[i] = 255; g.putImageData(cell, x, y); }
    }
    await fetch(`http://localhost:${sinkPort}/shop-photos.jpg`, { method: 'POST', body: await c.convertToBlob({ type: 'image/jpeg', quality: 0.9 }) });
  }
  const groundAt = await send(ground);
  await flush();
  return { x, z, radius, bytes: at, geometries: [...geometries.values()], meshes, skipped, trees, ground: { n, step: 4, at: groundAt }, lamps, tables, atlases };
}, { x, z, radius, sinkPort, rooms: { across: COLUMNS, rows: ROWS, borrowed: ['home', 'shoes'].map((name) => FRONTS.indexOf(name)) } });
await browser.close(); sink.close(); site.kill();
await new Promise((ok) => bin.end(ok));
writeFileSync(`${out}/scene.json`, JSON.stringify(info));
const tris = info.meshes.reduce((s, m) => { const g = info.geometries[m.geometry]; return s + (g.index?.count ?? g.attributes.position.count) / 3 * m.count; }, 0);
console.log(`${info.meshes.length} meshes, ${info.geometries.length} geometries, ${(tris / 1e6).toFixed(2)} M triangles with instances, ${(info.bytes / 1e6).toFixed(0)} MB, ${((Date.now() - t0) / 1000).toFixed(0)} s`, JSON.stringify(info.skipped));
process.exit(0);
