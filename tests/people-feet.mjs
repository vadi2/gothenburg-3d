// Pedestrians stand on what is drawn under them: pavement slabs, paths, streets, squares. The people feature finds the
// slabs in the meshes of street-details, so a change there can leave everybody ankle-deep in the pavement without any
// error. Steps the game itself in six places, then measures from each pair of feet to the ground that is drawn.
// The same is asked of a fixed grid of points, whoever walks by: is the ground where the people feature expects it?
// Also: some push a pram, or pull a suitcase by the station, whose wheels stand on the ground too. And nobody sits or stands inside a heap of others, as when something without a place puts people at the origin.
// Whoever sits at a café table has the feet on the ground and a hand by the glass, the glass at the lips for a sip, and they do not all sit alike.
// A picnic is on grass, not on a playground or a car park in the park.
// Drivers brake for them, and nobody waits for ever for a car that stands in their way. And faces: eyes blink now and then and open again, find what they are to look at, and mouths move in speech only.
// Build first (npm run build). Usage: node tests/people-feet.mjs [outDir]. Writes people-feet-report.json.
// run-all: 70 s
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { cityPage } from './lib/city-page.mjs';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { Quaternion, Vector3 } from 'three';
import { createFace, faceAt, lookFrom, moveFace } from '../src/features/people/face.js';

const PLACES = [['Haga Nygata', -811, 920], ['Drottningtorget', 423, -100], ['Avenyn', 560, 830], ['Nordstan', 250, -150], ['Linnégatan', -820, 1500], ['Odinsplatsen', 1070, -269]]; // slabs of light granite on ground that lies lower; a floor indoors; a car park; a square sunk into the ground
const BENCHES = [-180, 324];
const OFF = 0.07;          // m between feet and ground that counts as wrong; slabs are 0.12 m high
const MAX_SHARE = 0.1;     // share of the people who may be wrong: some are halfway up a kerb
const MAX_GROUND = 0.02;   // share of the grid that may be wrong: a café chair stands on it, or an edge runs through it
const ORIGIN = [6, 12], HEAP = 8; // Gustaf Adolfs torg, beside x = z = 0; more people than this in one square metre is a heap
const CAFE = [545, 800], SEEDS = 24, REACH = 0.2, IN_LEG = 0.07; // Avenyn; so many ways to sit for each guest; m from the wrist to the glass at most; m above the middle of a thigh where a wrist is inside the leg
const ANKLE = [0.05, 0.16], LEAN = 0.15; // m from the ground to the lower ankle; m between the neck of who leans back most and who leans forward most
const LIPS = [0.147, 0.165]; // m from the head joint, inside the neck, forwards to the glass at the lips
const PICNICS = [[-1300, 1900], [-1862, 2690]], RUGS = 40; // Slottsskogen with its playgrounds; asphalt yards between lawns; so many rugs at least for the result to mean something
const WAITING = [545, 800], SLID = 0.35; // Avenyn: many walk; m that somebody may move while standing still
const DRIVERS = [423, -100]; // Drottningtorget: cars drive all round it
const ENOUGH = 20, SLABS = 10; // people measured per place, and on slabs over all places, for the result to mean something

/** Ten minutes in the life of a face, 30 pictures a second; and do the models say what can move? */
async function faces() {
  const wrong = [], f = createFace(), s = new Float32Array(8), step = 1 / 30;
  const live = (seconds, look, speaks, see) => { for (let i = 0; i < seconds * 30; i++) { moveFace(f, step, look, speaks, 0.3, s, 0); see?.(s); } };
  let blinks = 0, was = 0, shut = 0, spoke = 0, open = 0;
  live(600, null, 0, ([lid, , jaw]) => { if (lid > 0.8 && was <= 0.8) blinks++; if (lid > 0.5) shut++; was = lid; spoke = Math.max(spoke, jaw); });
  if (blinks < 80 || blinks > 400) wrong.push(`${blinks} blinks in ten minutes`);
  if (shut / 18000 > 0.1) wrong.push(`eyes shut ${Math.round(shut / 180)}% of the time`);
  if (spoke > 0.01) wrong.push('the mouth moves without speech');
  live(5, null, 1, ([, , jaw]) => { open = Math.max(open, jaw); });
  if (open < 0.1) wrong.push('the mouth is still in speech');
  live(1, [0.4, -0.1], 0);
  if (Math.hypot(s[4] - 0.4, s[5] + 0.1) > 0.02) wrong.push(`eyes at ${s[4].toFixed(2)}, ${s[5].toFixed(2)} instead of 0.4, -0.1`);
  if (!s.every(Number.isFinite)) wrong.push('a face that is no number');
  live(1, null, 0);
  let far = 0, least = 9, most = 0; const spots = new Set();
  live(600, null, 0, ([, , , , yaw, pitch]) => { far = Math.max(far, Math.abs(yaw), Math.abs(pitch)); spots.add(Math.round(yaw * 20)); });
  if (far > 0.35 || spots.size < 4) wrong.push('eyes stare or roll with nothing to look at');
  if (Math.abs(s[1] - 0.3) > 0.01) wrong.push(`a smile of ${s[1].toFixed(2)} instead of 0.3`);
  live(5, null, 1, ([, , jaw]) => { least = Math.min(least, jaw); most = Math.max(most, jaw); });
  if (least > 0.05 || most > 0.6) wrong.push('the mouth does not close, or opens too far, in speech');
  live(1, null, 0);
  if (s[2] > 0.01) wrong.push('the mouth stays open after speech');
  blinks = was = 0; live(60, [0.4, -0.1], 0, ([lid]) => { if (lid > 0.8 && was <= 0.8) blinks++; was = lid; });
  if (blinks < 5 || blinks > 40) wrong.push(`${blinks} blinks in a minute of looking at something`);
  live(1, [3, -3], 0);
  if (Math.abs(s[4]) > 0.65 || Math.abs(s[5]) > 0.45) wrong.push('eyes turned too far');
  // The way to a point 1 m to the left, 2 m ahead, 0.5 m below the eyes; then with the head turned to it, which leaves only the way down.
  const a = Math.atan2(1, 1.93), sees = (x, y, z, turn = 0) => lookFrom([Math.cos(turn), 0, Math.sin(turn), 0, 0, 1, 0, 0, -Math.sin(turn), 0, Math.cos(turn), 0], 0, 1, x, y + 0.935, z, []), near = (v, w) => Math.abs(v - w) < 0.02;
  const [left, down] = sees(1, -0.5, 2), [right, up] = sees(-1, 0.5, 2), [none] = sees(Math.sin(a) * 2, -0.5, Math.cos(a) * 2, a);
  if (!near(left, a) || !near(right, -a) || !near(down, 0.22) || !near(up, -0.22) || !near(none, 0)) wrong.push(`the eyes miss the rider: ${[left, down, right, up, none].map((v) => v.toFixed(2))}`);
  if (faceAt(0, 40) !== 480 || faceAt(1, 40) !== 480 + 488) wrong.push('the face stands elsewhere in the row than behind the bones');
  // The models: lids, skin and eyes that have somewhere to go.
  await MeshoptDecoder.ready;
  // How the feet of a model are turned when it stands. Everybody moves as the photographed people do, so they agree on where a flat sole points: a foot may look to the side, but not down (all of ours walked on tiptoe).
  const feet = (glb) => {
    const { nodes } = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12))), up = new Map(nodes.flatMap((n, i) => (n.children ?? []).map((c) => [c, i])));
    return ['L_Foot', 'R_Foot', 'L_Toe0', 'R_Toe0'].map((name) => {
      const q = new Quaternion();
      for (let i = nodes.findIndex((n) => n.name === `Bip01_${name}`); i !== undefined; i = up.get(i)) q.premultiply(new Quaternion(...(nodes[i].rotation ?? [0, 0, 0, 1])));
      return q;
    });
  };
  const flat = { f: feet(readFileSync('public/models/people/female_01.glb')), m: feet(readFileSync('public/models/people/male_08.glb')) }, above = new Vector3(0, 1, 0);
  const everybody = [['public/cinematic/people', 'level0'], ['public/models/people', 'level1']].flatMap(([dir, nearest]) => JSON.parse(readFileSync(`${dir}/people.json`)).people.map((p) => ({ ...p, file: `${dir}/${p.name}.glb`, nearest })));
  for (const { file, nearest, fine, sex } of everybody) {
    const glb = readFileSync(file), size = glb.readUInt32LE(12), { meshes, accessors, bufferViews } = JSON.parse(glb.subarray(20, 20 + size));
    const tilt = fine ? Math.max(...feet(glb).map((q, i) => (above.clone().applyQuaternion(q.multiply(flat[sex][i].clone().invert())).angleTo(above) * 180) / Math.PI)) : 0;
    if (!(tilt < 1)) wrong.push(`${file}: a foot is tilted by ${tilt.toFixed(0)} degrees when it should stand flat`);
    const { attributes, indices } = meshes.find((m) => m.name === nearest).primitives[0];
    const read = (accessor, as) => {
      const { bufferView, byteOffset = 0, count } = accessors[accessor], { byteOffset: from = 0, byteLength, byteStride, count: n, mode, filter } = bufferViews[bufferView].extensions.EXT_meshopt_compression, all = new Uint8Array(n * byteStride);
      MeshoptDecoder.decodeGltfBuffer(all, n, byteStride, glb.subarray(28 + size + from, 28 + size + from + byteLength), mode, filter);
      return Array.from({ length: count }, (_, i) => as(all, byteOffset + i * byteStride, byteStride));
    };
    if (!('_WAYS' in attributes) || !('_JAW' in attributes)) { wrong.push(`${file} does not say how its face moves`); continue; }
    const goes = (v) => Math.max(Math.abs(v[0]), Math.abs(v[1]), Math.abs(v[2])) > 5, corner = (all, at) => new Int8Array(all.buffer, at, 4), every = read(attributes._WAYS, corner), ways = every.filter(goes);
    const moving = [1, 2, 3].map((kind) => ways.filter((v) => v[3] === kind).length), jaw = read(attributes._JAW, corner).filter(goes).length;
    if (Math.min(...moving, jaw) < (fine ? 100 : nearest === 'level0' ? 40 : 10)) wrong.push(`${file}: only ${moving} corners of lids, skin and eyes move, ${jaw} with the jaw`);
    if (!fine && !read(attributes._JAW, corner).some((v) => v[3] > 60)) wrong.push(`${file} does not say what is in the shade of the body: pipeline/people_shade.mjs`);
    // An eye turns as a whole, and nothing that is not an eye hangs on it.
    const index = read(indices, (all, at, wide) => (wide > 2 ? new Uint32Array(all.buffer, at, 1) : new Uint16Array(all.buffer, at, 1))[0]);
    const torn = index.filter((_, i) => i % 3 === 0 && new Set([0, 1, 2].map((k) => every[index[i + k]][3] === 3)).size > 1).length;
    if (torn) wrong.push(`${file}: ${torn} triangles belong half to an eye`);
  }
  return wrong;
}

const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
let city, exit = 0;
try {
  city = await cityPage();
  const { page } = city, places = [];
  // Everybody who is drawn, as [x, y, z, how they sit (0: not, 5: on a chair, 7: on a bench), from photos?]: the built figures, and near the camera the photographed people.
  await page.evaluate(() => {
    window.__everybody = () => {
      const { ctx } = window.__game, all = [], seats = ctx.crowd.groups.filter((g) => g.mode === 'sit' && g.up < 0.5);
      // Where exactly those on benches sit: others walk past right beside them, on ground a little lower.
      const onBench = seats.filter((g) => g.bench).flatMap((g) => ctx.crowd.placesOf(g));
      const sitsAt = (x, z) => (onBench.some(([bx, bz]) => Math.hypot(bx - x, bz - z) < 0.02) ? 7 : seats.some((g) => !g.bench && Math.hypot(g.x - x, g.z - z) < 1.6) ? 5 : 0);
      for (const layer of ['people-close', 'people-near', 'people-far', 'people-scanned']) {
        const m = ctx.scene.getObjectByName(layer), a = m.instanceMatrix.array, pose = m.geometry?.attributes.aAnim.array;
        for (let i = 0; i < m.count; i++) {
          const [x, y, z] = a.slice(i * 16 + 12, i * 16 + 15);
          // The photographed ones do not tell: whoever is in the place of somebody who sits.
          const sits = pose ? (pose[i * 4 + 2] > 2.9 ? pose[i * 4 + 2] : 0) : sitsAt(x, z);
          all.push([x, y, z, sits, !pose]);
        }
      }
      return all;
    };
  });
  for (const [name, x, z] of PLACES) {
    places.push({ name, ...await page.evaluate(async ({ x, z, OFF }) => {
      const { ctx, land } = window.__game, { THREE } = ctx;
      land(x, z);
      // The slabs are built and looked up a slice per frame. Carry on until people are there and the slabs have settled.
      let details; // looked for only until it is there: that takes long in a city of so many objects
      const triangles = () => { let n = 0; (details ??= ctx.scene.getObjectByName('street-details'))?.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) n += o.geometry.attributes.position.count; }); return n; };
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
      // A house seen from afar (far-models.js) has its corners on the graphics card only.
      ctx.scene.traverseVisible((o) => { if (o.isMesh && !o.isInstancedMesh && o.geometry.attributes.position?.array && (!o.material.transparent || o.name === 'shops-standing') && !/people|water|building|sky|^rider/.test(o.name)) ground.push(o); }); // nor the player, who may stand in the way
      ray.far = 1.5;
      // A ray looks at every triangle of a mesh, and streets and lawns are meshes of the whole city. So those are cut up here into the
      // triangles over each 4 m square nearby. What has moved or changed since is asked as a whole.
      const CELL = 4, cut = [], whole = [], square = (v) => Math.floor(v / CELL), ball = new THREE.Sphere();
      for (const o of ground) {
        const { index, attributes: { position }, drawRange } = o.geometry, count = index?.count ?? position.count;
        if (count < 600 || Array.isArray(o.material) || o.isSkinnedMesh || o.isBatchedMesh || o.geometry.morphAttributes.position) { whole.push(o); continue; }
        const squares = new Map(), end = Math.min(count, drawRange.start + drawRange.count), m = o.matrixWorld.elements;
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        ball.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
        // Millions of triangles in every place, nearly all of them far away: no lists before one is near.
        if (Math.abs(ball.center.x - cam.x) < ball.radius + 40 && Math.abs(ball.center.z - cam.z) < ball.radius + 40) for (let i = drawRange.start; i + 2 < end; i += 3) {
          let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
          for (let k = i; k < i + 3; k++) {
            const n = index ? index.getX(k) : k, px = position.getX(n), py = position.getY(n), pz = position.getZ(n), wx = m[0] * px + m[4] * py + m[8] * pz + m[12], wz = m[2] * px + m[6] * py + m[10] * pz + m[14];
            if (wx < x0) x0 = wx; if (wx > x1) x1 = wx; if (wz < z0) z0 = wz; if (wz > z1) z1 = wz;
          }
          if (!(x0 < cam.x + 40 && x1 > cam.x - 40 && z0 < cam.z + 40 && z1 > cam.z - 40)) continue;
          const t = [i, i + 1, i + 2].map((k) => (index ? index.getX(k) : k));
          for (let a = square(Math.max(x0, cam.x - 40)); a <= square(Math.min(x1, cam.x + 40)); a++) for (let b = square(Math.max(z0, cam.z - 40)); b <= square(Math.min(z1, cam.z + 40)); b++) {
            const k = `${a},${b}`;
            if (squares.has(k)) squares.get(k).push(...t); else squares.set(k, [...t]);
          }
        }
        for (const [k, list] of squares) {
          const g = new THREE.BufferGeometry(), piece = new THREE.Mesh(g, o.material);
          g.setAttribute('position', position); g.setIndex(list); g.boundingSphere = o.geometry.boundingSphere;
          piece.name = o.name; piece.matrixWorld.copy(o.matrixWorld);
          squares.set(k, piece);
        }
        cut.push({ o, squares, g: o.geometry, position, version: position.version, start: drawRange.start, count: drawRange.count, at: o.matrixWorld.clone() });
      }
      const under = (x, z) => {
        const list = [...whole], k = `${square(x)},${square(z)}`, near = Math.max(Math.abs(x - cam.x), Math.abs(z - cam.z)) < 40;
        for (const { o, squares, g, position, version, start, count, at } of cut) {
          if (!near || o.geometry !== g || g.attributes.position !== position || position.version !== version || g.drawRange.start !== start || g.drawRange.count !== count || !at.equals(o.matrixWorld)) list.push(o);
          else if (squares.has(k)) list.push(squares.get(k));
        }
        return list;
      };
      const drawn = (x, y, z) => { ray.set(new THREE.Vector3(x, y + 0.6, z), down); return ray.intersectObjects(under(x, z), false)[0]; };
      // A wheel that rolls over an edge is on its way from one height to the other for a moment. In a café chair it is not.
      const onEdge = (p, hit) => {
        if (/shops/.test(hit.object.name)) return false;
        const around = Array.from({ length: 8 }, (_, i) => drawn(p.x + 0.4 * Math.sin((i * Math.PI) / 4), p.y, p.z + 0.4 * Math.cos((i * Math.PI) / 4))).filter((h) => h && !/shops/.test(h.object.name)).map((h) => h.point.y);
        return p.y > Math.min(hit.point.y, ...around) - OFF && p.y < Math.max(hit.point.y, ...around) + OFF;
      };
      const grid = { points: 0, wrong: [] };
      for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) {
        const px = x + i * 2.3, pz = z + j * 2.3;
        if (Math.hypot(px - x, pz - z) > 33 || ctx.blockedAt(px, pz)) continue;
        const h = ctx.heightAt(px, pz), hit = drawn(px, h, pz);
        if (!hit) continue;
        grid.points++;
        const off = hit.point.y - h - ctx.floor.above(px, pz, h);
        if (Math.abs(off) > OFF * 2) grid.wrong.push([Math.round(px), Math.round(pz), +off.toFixed(2)]);
      }
      let people = 0, slabs = 0, prams = 0, travellers = 0, near = 0;
      const wrong = [], floating = [];
      for (let moment = 0; moment < 4; moment++) { // 5 s apart: the result should not hang on who happens to walk by
      if (moment) for (let i = 0; i < 150; i++) ctx._update(1 / 30);
        prams = Math.max(prams, ctx.stats.prams); travellers = Math.max(travellers, ctx.stats.travellers);
        for (const p of ctx.pramSpots) {
          if (Math.hypot(p.x - cam.x, p.z - cam.z) > 35) continue;
          const hit = drawn(p.x, p.y, p.z);
          if (hit) near++;
          if (hit && Math.abs(hit.point.y - p.y) > OFF * 2 && !onEdge(p, hit)) floating.push([Math.round(p.x), Math.round(p.z), +(hit.point.y - p.y).toFixed(2)]); // it may be halfway over a kerb
        }
        for (const [px, py, pz, sits] of window.__everybody()) {
          if (sits || Math.hypot(px - cam.x, py - cam.y, pz - cam.z) > 35) continue; // or too far to see
          const hit = drawn(px, py, pz);
          if (!hit) continue;
          people++;
          if (hit.point.y - ctx.heightAt(px, pz) > 0.15 && !ctx.indoors?.(px, pz)) slabs++; // Nordstan's floor is no pavement
          const off = hit.point.y - py;
          if (Math.abs(off) > OFF) wrong.push([Math.round(px), Math.round(pz), +off.toFixed(2)]);
        }
      }
      return { people, slabs, wrong, prams, travellers, near, floating, grid };
    }, { x, z, OFF }) });
  }
  // Several visits: each time others sit there. What lies under the middle of the rug is asked of the map itself.
  const picnics = await page.evaluate(async (at) => {
    const { ctx, land } = window.__game, { landuse } = await ctx.load('landuse'), rugs = new Map();
    const kinds = ['asphalt', 'gravel', 'court', 'playground', 'plaza', 'flowerbed'], yards = landuse.filter((l) => kinds.includes(l.c));
    const inside = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > y) !== (r[j + 1] > y) && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
    for (const [x, z] of at) for (let visit = 0; visit < 2; visit++) {
      for (const [px, pz, frames] of [[0, 2000, 60], [x, z, 200]]) { land(px, pz); for (let i = 0; i < frames; i++) { ctx._update(1 / 30); if (i % 20 === 0) await new Promise((r) => setTimeout(r)); } }
      for (const g of ctx.crowd.groups) if (g.rug && g.deck === undefined) rugs.set(`${Math.round(g.hx)}, ${Math.round(g.hz)}`, ctx.baysAt?.(g.hx, g.hz) ? 'car park' : yards.find((l) => l.r.reduce((odd, r) => odd !== inside(g.hx * 10, -g.hz * 10, r), false))?.c);
    }
    return { rugs: rugs.size, hard: [...rugs].filter(([, kind]) => kind) };
  }, PICNICS);
  console.log(`${picnics.rugs} picnics, ${picnics.hard.length} on hard ground`);
  const heap = await page.evaluate(async ([x, z]) => {
    const { ctx, land } = window.__game, squares = new Map();
    land(x, z);
    for (let i = 0; i < 240; i++) { ctx._update(1 / 30); if (i % 20 === 0) await new Promise((r) => setTimeout(r)); }
    ctx.mode = 'shot'; // the camera stays where it is put: people further away are only drawn when they are in view
    ctx.camera.position.set(x, 5, z);
    ctx._update(1 / 30);
    for (const [px, , pz] of window.__everybody()) { const k = `${Math.round(px)}, ${Math.round(pz)}`; squares.set(k, (squares.get(k) || 0) + 1); }
    return [...squares].sort((p, q) => q[1] - p[1])[0] || ['', 0];
  }, ORIGIN);
  // Benches stand on the ground, also where a path, a street or (near the camera) the slabs of a pavement cover it, and whoever sits on one is level with it.
  const benches = await page.evaluate(async ([OFF, x0, z0]) => {
    const { ctx, land } = window.__game, sunk = [], apart = [];
    ctx.mode = 'ride';
    land(x0, z0); // beside a row of benches on a pavement
    for (let i = 0; i < 6000 && !(i > 400 && ctx.platformAt && ctx.floor.knows(x0, z0)); i++) { ctx._update(1 / 30); if (i % 20 === 0) await new Promise((r) => setTimeout(r)); }
    for (let i = 0; i < 300; i++) ctx._update(1 / 30); // furniture.js puts them right a few per frame
    // It does so after the people of that frame have sat down: measure after a frame in which no bench got another height.
    const heights = () => ctx.posts.find((l) => l.kind === 'bench').items.map((q) => q.y).join();
    for (let before = ''; before !== (before = heights());) ctx._update(1 / 30);
    const all = ctx.posts.find((l) => l.kind === 'bench').items.filter((q) => Math.hypot(q.x - x0, q.z - z0) < 35); // the slabs are only there near the camera
    for (const { x, y, z } of all) { const h = ctx.heightAt(x, z), up = h + ctx.floor.above(x, z, h) - y; if (up > OFF) sunk.push([Math.round(x), Math.round(z), +up.toFixed(2)]); }
    // On a slope neither end is in the ground or in the air, anywhere in the city: how much higher it is below one end than below the other.
    const slanted = ctx.posts.find((l) => l.kind === 'bench').items.filter((q) => !ctx.platformAt(q.x, q.z)).map((q) => {
      const ax = Math.cos(q.rot) * 0.7, az = -Math.sin(q.rot) * 0.7;
      return [Math.round(q.x), Math.round(q.z), +(ctx.heightAt(q.x + ax, q.z + az) - ctx.heightAt(q.x - ax, q.z - az) - 1.4 * (q.roll || 0)).toFixed(2)];
    }).filter((q) => Math.abs(q[2]) > 0.2);
    let photographed = 0;
    for (let i = 0; i < 300 || (!photographed && i < 3000); i++) { // ten seconds: people come and go
      if (i && i % 300 === 0) { // nobody photographed on a bench: others sit there when you come back
        for (const [x, z] of [[0, 2000], [x0, z0]]) { land(x, z); for (let k = 0; k < 90; k++) ctx._update(1 / 30); }
      }
      ctx._update(1 / 30);
      if (i % 10) continue;
      const sitting = ctx.crowd.groups.filter((g) => g.bench && !g.up);
      for (const [px, py, pz, sits, photo] of window.__everybody()) {
        const g = sits === 7 && sitting.find((s) => Math.hypot(s.bench.x - px, s.bench.z - pz) < 0.8);
        if (!g) continue;
        if (photo) photographed++;
        const b = g.bench, seat = b.y + (b.roll || 0) * ((px - b.x) * Math.cos(b.rot) - (pz - b.z) * Math.sin(b.rot)); // a bench on a slope leans with it
        if (!(Math.abs(py - seat) <= 0.02)) apart.push([Math.round(px), Math.round(pz), +(py - seat).toFixed(2)]);
      }
    }
    const sitting = ctx.crowd.groups.filter((g) => g.bench && !g.up);
    // Every bench in the city says how high it is and how it leans, or whoever sits there is nowhere to be seen.
    const vague = ctx.posts.find((l) => l.kind === 'bench').items.filter((q) => !Number.isFinite(q.y + q.roll)).map((q) => [Math.round(q.x), Math.round(q.z)]);
    return { all: all.length, sitting: sitting.length, vague, photographed, sunk, apart, slanted };
  }, [OFF, ...BENCHES]);
  // The bones of the guests near the camera, each in turn as somebody else (the seed decides how they sit).
  const cafe = await page.evaluate(async ([[x, z], SEEDS, REACH, ANKLE, IN_LEG]) => {
    const { ctx, land } = window.__game, { THREE } = ctx, step = async (n) => { for (let i = 0; i < n; i++) { ctx._update(1 / 30); if (i % 20 === 0) await new Promise((r) => setTimeout(r)); } };
    ctx.mode = 'ride';
    land(x, z);
    const layer = ctx.scene.getObjectByName('people-scanned'), { joints, data, stride } = layer.userData.bones, bind = new THREE.Matrix4(), body = new THREE.Matrix4();
    const guests = () => ctx.crowd.groups.filter((g) => g.table && g.mode === 'sit' && !g.up && Math.hypot(g.x - x, g.z - z) < 35).flatMap((g) => g.members.map((p, i) => ({ g, p, i }))).filter(({ p }) => p.glass && p.scan?.row >= 0);
    await step(60);
    // Chance seats the guests when one arrives, 2 to 16 of them, and after that nobody comes: too few, and one arrives again.
    for (let i = 0; i < 20 && guests().length < 8; i++) { land(0, 2000); await step(60); land(x, z); await step(60); }
    await step(40); // who was drawn at the place before keeps a row for a second
    // Where a joint is in the world: where it is in the model, moved by its matrix in the row of this person, then by the matrix of the body.
    const where = ({ scan }, name) => {
      const j = joints.indexOf(`Bip01_${name}`), o = scan.row * stride + j * 12, v = new THREE.Vector3().setFromMatrixPosition(bind.fromArray(scan.e.inverse, j * 16).invert());
      return new THREE.Vector3(...[0, 4, 8].map((r) => data[o + r] * v.x + data[o + r + 1] * v.y + data[o + r + 2] * v.z + data[o + r + 3])).applyMatrix4(body);
    };
    const some = guests().slice(0, 8), seeds = some.map(({ p }) => p.seed), broken = [], sunk = [], far = [], leans = [], sips = [], inLeg = [];
    let seen = 0, hands = 0, most = 0;
    for (let k = 0; k < SEEDS; k++) {
      some.forEach(({ p }, i) => { p.seed = (k + 0.5 + i / 8) / SEEDS; });
      await step(24);
      for (const { g, p, i } of some) {
        const [x, z] = ctx.crowd.placesOf(g)[i], a = layer.instanceMatrix.array, n = Array.from({ length: layer.count }, (_, n) => n).find((n) => Math.hypot(a[n * 16 + 12] - x, a[n * 16 + 14] - z) < 0.02);
        if (n === undefined || p.scan.row < 0 || g.up) continue;
        body.fromArray(a, n * 16); seen++;
        const from = p.scan.row * stride, who = `${p.scan.e.name}, seed ${p.seed.toFixed(3)}`;
        if (!data.subarray(from, from + joints.length * 12).every(Number.isFinite)) { broken.push(who); continue; }
        const up = Math.min(...['L', 'R'].map((s) => where(p, `${s}_Foot`).y)) - a[n * 16 + 13]; // the ankle
        if (up < ANKLE[0] || up > ANKLE[1]) sunk.push([who, +up.toFixed(3)]);
        for (const s of 'LR') for (const l of 'LR') { // a wrist inside a thigh; right at the hip joint it lies in the lap or beside the body
          const w = where(p, `${s}_Hand`), H = where(p, `${l}_Thigh`), K = where(p, `${l}_Calf`), way = K.clone().sub(H), t = w.clone().sub(H).dot(way) / way.lengthSq(), off = w.clone().sub(H).addScaledVector(way, -t);
          if (t > 0.05 && t < 1 && Math.hypot(off.x, off.z) < 0.05 && off.y > -0.03 && off.y < IN_LEG) inLeg.push([who, `${s} in ${l}`, +off.y.toFixed(3)]);
        }
        const neck = where(p, 'Neck'), hips = where(p, 'Pelvis'), sin = a[n * 16 + 8], cos = a[n * 16 + 10];
        leans.push(+((neck.x - hips.x) * sin + (neck.z - hips.z) * cos).toFixed(3));
        if ((p.seed * 29.3) % 1 >= 0.15 && (p.seed * 47.9) % 1 >= 0.3 && !p.scan.say && !p.scan.sip && !(g.members.length < 2 && p.glass.hand > 0)) { // the others have their hands in the lap, in the air, at the lips or, alone and with the menu on the left, at a phone
          const off = Math.min(...['L', 'R'].map((s) => where(p, `${s}_Hand`).distanceTo(p.glass)));
          hands++; most = Math.max(most, off);
          if (off > REACH) far.push([who, +off.toFixed(2)]);
        }
      }
      if (k % 3) continue;
      // All of them take a sip: is the glass at the mouth, half way through?
      const drinks = some.filter(({ g, p }) => p.scan.row >= 0 && !g.up && !p.scan.say && (p.seed * 29.3) % 1 >= 0.15 && !(g.members.length < 2 && p.glass.hand > 0));
      for (const { p } of drinks) p.scan.sip = 1.3;
      await step(20); // who looked at the rider looks ahead again
      for (const { g, p, i } of drinks) {
        const [x, z] = ctx.crowd.placesOf(g)[i], a = layer.instanceMatrix.array, n = Array.from({ length: layer.count }, (_, n) => n).find((n) => Math.hypot(a[n * 16 + 12] - x, a[n * 16 + 14] - z) < 0.02);
        if (n === undefined || p.scan.row < 0 || !p.scan.sip || !p.glass.up) continue;
        body.fromArray(a, n * 16);
        const head = where(p, 'Head'), ahead = Math.hypot(p.glass.up[0] - head.x, p.glass.up[2] - head.z);
        sips.push([`${p.scan.e.name}, seed ${p.seed.toFixed(3)}, ${g.members.length} at the table`, +ahead.toFixed(3)]);
      }
      for (const { p } of drinks) p.scan.sip = 0;
    }
    some.forEach(({ p }, i) => { p.seed = seeds[i]; });
    return { guests: some.length, seen, hands, most, broken, sunk, far, sips, inLeg, leans: [Math.min(...leans), Math.max(...leans)] };
  }, [CAFE, SEEDS, REACH, ANKLE, IN_LEG]);
  // Drivers see the photographed people too: one of them, put on the road ahead of a car, is seen by its driver. Not always: some are about to turn off.
  const drivers = await page.evaluate(async ([x, z]) => {
    const { ctx, land } = window.__game, tried = new Set();
    ctx.mode = 'ride';
    land(x, z);
    let asked = 0, braked = 0;
    for (let i = 0; i < 2000 && asked < 10; i++) {
      ctx._update(1 / 30);
      if (i % 20 === 0) await new Promise((r) => setTimeout(r));
      const v = i > 200 && i % 30 === 0 && ctx.traffic.vehicles.find((o) => o.amongPeople && !o.gone && o.speed > 4 && o.onFoot === Infinity && !tried.has(o));
      const like = v && ctx.crowd.groups.find((g) => g.members.length === 1 && g.members[0].scan && !g.table && !g.bench)?.members[0];
      if (!like) continue;
      tried.add(v);
      land(v.x + Math.cos(v.heading) * 7, v.z - Math.sin(v.heading) * 7); // near enough for everybody to be photographed, once the camera is there
      for (let k = 0; k < 6; k++) ctx._update(1 / 30);
      const sin = Math.sin(v.heading), cos = Math.cos(v.heading), at = v.type.length / 2 + 4;
      ctx.crowd.remove(ctx.crowd.groups.find((o) => !o.table && !o.bench && Math.hypot(o.x - v.x, o.z - v.z) > 60)); // the city may be full
      const g = ctx.crowd.add({ mode: 'stand', members: [{ ...like, gone: 0, scan: undefined, pram: undefined, luggage: undefined, side: 0, back: 0 }], x: v.x + sin * at, z: v.z + cos * at, h: 0 });
      let photographed = false, seen = false;
      for (let k = 0; k < 12; k++) { ctx._update(1 / 30); if (k > 3) { photographed ||= g.members[0].scan?.row >= 0; seen ||= v.onFoot < Infinity; } }
      ctx.crowd.remove(g);
      if (photographed && !v.gone) { asked++; if (seen) braked++; }
    }
    return { asked, braked, tried: tried.size };
  }, DRIVERS);
  // Cars that stand in somebody's way for good do not hold them for good: they turn back.
  const held = await page.evaluate(async ([x, z]) => {
    const { ctx, land } = window.__game, { traffic } = ctx;
    land(x, z);
    for (let i = 0; i < 100; i++) ctx._update(0.1);
    const some = [];
    for (const g of ctx.crowd.groups) {
      if (some.length < 8 && g.mode === 'path' && !g.e.cross && g.shown > 0.9 && !(g.pause > 0) && g.v > 0.8 && !some.some((o) => Math.hypot(o.x - g.x, o.z - g.z) < 25)) some.push({ g, x: g.x, z: g.z, h: g.h, gone: null, at: [g.x, g.z], slid: 0 });
    }
    ctx.traffic = { ...traffic, vehicles: some.map((o) => ({ x: o.x + Math.sin(o.h) * 3, z: o.z + Math.cos(o.h) * 3, y: 0, heading: o.h + Math.PI / 2, speed: 0, type: traffic.types[0], gone: false })) }; // for all but the traffic itself
    for (let t = 0; t < 90 && some.some((o) => o.gone === null); t += 0.1) {
      ctx._update(0.1);
      for (const o of some) {
        o.g.pause = 0;
        o.long = o.g.v < 0.2 && (o.long || o.g.held > 24.5); // only the turn (PATIENCE in people.js, 25 s): before that they may step aside for each other, or end an overtaking
        if (o.long) o.slid = Math.max(o.slid, Math.hypot(o.g.x - o.at[0], o.g.z - o.at[1])); else o.at = [o.g.x, o.g.z];
        if (o.gone === null && Math.hypot(o.g.x - o.x, o.g.z - o.z) > 6) o.gone = Math.round(t);
      }
      if (Math.round(t * 10) % 50 === 0) await new Promise((r) => setTimeout(r));
    }
    ctx.traffic = traffic;
    return { gone: some.map((o) => o.gone), slid: Math.max(...some.map((o) => o.slid)) };
  }, WAITING);
  console.log(`a car in the way: gone elsewhere after ${held.gone.map((t) => t ?? 'never')} s, at most ${held.slid.toFixed(2)} m sideways while they stood`);
  const errors = await city.errors();
  console.log(`${drivers.braked} of ${drivers.asked} drivers saw a photographed person ahead of them`);
  const failures = errors.map((e) => `error: ${e}`);
  for (const p of places) {
    if (p.grid.points < 300) failures.push(`${p.name}: only ${p.grid.points} points of ground to measure`);
    if (p.grid.wrong.length > p.grid.points * MAX_GROUND) failures.push(`${p.name}: at ${p.grid.wrong.length} of ${p.grid.points} points the ground is not drawn where people stand: [x, z, how much higher (m)] ${JSON.stringify(p.grid.wrong.slice(0, 8))}`);
    if (p.people < ENOUGH) failures.push(`${p.name}: only ${p.people} people to measure`);
    if (p.wrong.length > p.people * MAX_SHARE) failures.push(`${p.name}: ${p.wrong.length} of ${p.people} people do not stand on the ground: [x, z, ground above feet (m)] ${JSON.stringify(p.wrong.slice(0, 8))}`);
  }
  if (!places[0].prams) failures.push(`${places[0].name}: nobody pushes a pram`);
  if (!places[1].travellers) failures.push(`${places[1].name}: nobody has a suitcase`);
  if (picnics.rugs < RUGS) failures.push(`only ${picnics.rugs} picnics to look at`);
  if (picnics.hard.length) failures.push(`a picnic on hard ground: ${JSON.stringify(picnics.hard.slice(0, 8))}`);
  const floating = places.flatMap((p) => p.floating);
  if (floating.length) failures.push(`prams or suitcases off the ground: [x, z, ground above wheels (m)] ${JSON.stringify(floating.slice(0, 8))}`);
  if (benches.all < 5 || !benches.sitting) failures.push(`only ${benches.all} benches to measure, ${benches.sitting} in use`);
  if (benches.vague.length) failures.push(`${benches.vague.length} benches without a height or a lean: [x, z] ${JSON.stringify(benches.vague.slice(0, 8))}`);
  if (!benches.photographed) failures.push('no photographed people on the benches to measure');
  if (benches.sunk.length) failures.push(`${benches.sunk.length} of ${benches.all} benches stand in the ground: [x, z, how deep (m)] ${JSON.stringify(benches.sunk.slice(0, 8))}`);
  if (benches.slanted.length) failures.push(`${benches.slanted.length} benches do not lie along the slope they stand on: [x, z, one end higher above the ground than the other (m)] ${JSON.stringify(benches.slanted.slice(0, 8))}`);
  if (benches.apart.length) failures.push(`sitting above or below their bench: [x, z, how much higher (m)] ${JSON.stringify(benches.apart.slice(0, 8))}`);
  if (cafe.seen < 60 || cafe.hands < 20) failures.push(`only ${cafe.guests} guests at café tables, seen ${cafe.seen} times, ${cafe.hands} times with a hand by the glass`);
  if (cafe.inLeg.length) failures.push(`guests with a hand inside a leg: ${cafe.inLeg.length}, as ${JSON.stringify(cafe.inLeg.slice(0, 8))}`);
  if (cafe.broken.length) failures.push(`guests with bones that are no numbers: ${JSON.stringify(cafe.broken.slice(0, 8))}`);
  if (cafe.sunk.length) failures.push(`${cafe.sunk.length} of ${cafe.seen} guests have their feet in the ground or in the air: [who, lower ankle (m)] ${JSON.stringify(cafe.sunk.slice(0, 8))}`);
  if (cafe.far.length) failures.push(`${cafe.far.length} of ${cafe.hands} guests have no hand by their glass: [who, wrist to glass (m)] ${JSON.stringify(cafe.far.slice(0, 8))}`);
  const missed = cafe.sips.filter(([, ahead]) => ahead < LIPS[0] || ahead > LIPS[1]);
  if (cafe.sips.length < 10) failures.push(`only ${cafe.sips.length} sips to measure`);
  if (missed.length) failures.push(`${missed.length} of ${cafe.sips.length} sips miss the mouth: [who, glass before the head joint (m)] ${JSON.stringify(missed.slice(0, 8))}`);
  if (!(cafe.leans[1] - cafe.leans[0] > LEAN)) failures.push(`all guests sit alike: the neck is ${cafe.leans} m before the hips; ${cafe.sips.length} sips, ${Math.min(...cafe.sips.map((s) => s[1]))} to ${Math.max(...cafe.sips.map((s) => s[1]))} m before the head`);
  if (heap[1] > HEAP) failures.push(`Gustaf Adolfs torg: ${heap[1]} people in one square metre at x, z = ${heap[0]}`);
  if (places.reduce((n, p) => n + p.slabs, 0) < SLABS) failures.push('hardly anyone on a pavement: has street-details changed?');
  if (drivers.asked < 10 || drivers.braked < 5) failures.push(`${drivers.braked} of ${drivers.asked} drivers saw a photographed person ahead of them`);
  if (held.gone.length < 4 || held.gone.filter((t) => t === null).length > held.gone.length / 4) failures.push(`cars that stand in somebody's way hold them for good: gone elsewhere after ${held.gone.map((t) => t ?? 'never')} s, within 90 s`);
  if (held.slid > SLID) failures.push(`who turns back before a standing car slides ${held.slid.toFixed(2)} m while standing, at most ${SLID}`);
  failures.push(...(await faces()).map((f) => `faces: ${f}`));
  writeFileSync(`${out}/people-feet-report.json`, JSON.stringify({ places, heap, benches, cafe, drivers, failures }, null, 1));
  console.log(places.map((p) => `${p.name}: ${p.people} people, ${p.slabs} on slabs, ${p.wrong.length} off the ground; ${p.prams} prams and ${p.travellers} groups with suitcases, ${p.near} measured; ${p.grid.wrong.length} of ${p.grid.points} points of ground wrong`).join('\n') + `\ncafé on Avenyn: ${cafe.guests} guests, ${cafe.seen} poses, wrist at most ${cafe.most.toFixed(2)} m from the glass in ${cafe.hands} of them, neck ${cafe.leans} m before the hips; ${cafe.sips.length} sips, the glass ${Math.min(...cafe.sips.map((q) => q[1]))} to ${Math.max(...cafe.sips.map((q) => q[1]))} m before the head\nGustaf Adolfs torg: at most ${heap[1]} in one square metre; ${benches.sitting} benches in use, ${benches.sunk.length} of ${benches.all} sunk`);
  for (const f of failures) console.error(f);
  if (failures.length) exit = 1;
} catch (e) {
  console.error(e);
  exit = 1;
} finally {
  await city?.close();
}
process.exit(exit);
