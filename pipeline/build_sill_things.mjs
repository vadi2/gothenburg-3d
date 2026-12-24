// Pictures of what stands on window sills (fSill in src/buildings/facade-shader.js), from scanned models of Poly Haven (CC0), and
// puts them under the houses across the street that build_houses_across.py made. The rooms of build_rooms.py go below them.
//
//   node pipeline/build_sill_things.mjs <models> <houses.webp> <rooms.png> <out.webp>
//
// <models> holds one folder for each model named below, <name>/<name>.gltf with its files (https://polyhaven.com/a/<name>, glTF, 1k).
// Needs sharp (npm i --no-save sharp) and Playwright. Six pictures side by side, each 0.4 m wide and 0.6 m high, seen straight on.
import http from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import sharp from 'sharp';

const [models, houses, rooms, out] = process.argv.slice(2), W = 256, H = 384;
const { chromium } = createRequire(`${execSync('npm root -g').toString().trim()}/`)('playwright');
// [model, height in m, x, y of its foot, turn, part of the model]
const pot = (x, tall) => ['planter_pot_clay', tall, x, 0, x * 9];
const THINGS = [
  [pot(-0.02, 0.15), ['calathea_orbifolia_01', 0.3, -0.02, 0.11, 0.4, '_b']],
  [['potted_plant_02', 0.4, -0.02, 0, 0.9]],
  [['potted_plant_04', 0.2, -0.1, 0, 0], ['potted_plant_04', 0.15, 0.09, 0, 2]],
  [pot(-0.09, 0.13), ['periwinkle_plant', 0.25, -0.09, 0.1, 0.3, '_01_LOD0'], pot(0.1, 0.12), ['periwinkle_plant', 0.2, 0.1, 0.09, 2, '_02_LOD0']],
  [['antique_ceramic_vase_01', 0.27, -0.09, 0, 0], ['ceramic_vase_02', 0.17, 0.1, 0, 0]],
  [pot(0, 0.14), ['flower_empodium', 0.26, 0, 0.1, 0.5, '_a_LOD0'], ['flower_empodium', 0.19, 0.05, 0.1, 2.5, '_b_LOD0'], ['flower_empodium', 0.19, -0.05, 0.1, 4, '_c_LOD0']],
];

const html = `<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module">
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true }), loader = new GLTFLoader();
r.setSize(${W * 4}, ${H * 4}); r.setClearColor(0, 0); r.shadowMap.enabled = true;
const room = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
window.shoot = async (things) => {
  const scene = new THREE.Scene(); scene.environment = room; scene.environmentIntensity = 0.45;
  for (const [name, tall, x, y, turn, part] of things) {
    let it = (await loader.loadAsync('/models/' + name + '/' + name + '.gltf')).scene;
    if (part) { it = it.getObjectByName(name + part); if (!it) throw new Error('no ' + name + part); }
    const at = new THREE.Group(), box = new THREE.Box3(); it.rotation.y = turn; at.add(it);
    at.scale.setScalar(tall / box.setFromObject(at).getSize(new THREE.Vector3()).y);
    box.setFromObject(at); const c = box.getCenter(new THREE.Vector3()); at.position.set(x - c.x, y - box.min.y, -c.z);
    at.traverse((o) => { o.castShadow = o.receiveShadow = true; }); scene.add(at);
  }
  const day = new THREE.DirectionalLight('#ffffff', 2.6); day.position.set(-0.5, 1.1, 1.6); day.castShadow = true; // daylight comes in from the street
  Object.assign(day.shadow.camera, { left: -0.5, right: 0.5, top: 0.7, bottom: -0.5, near: 0.01, far: 5 }); day.shadow.mapSize.set(2048, 2048); day.shadow.bias = -0.001; scene.add(day);
  const eye = new THREE.OrthographicCamera(-0.2, 0.2, 0.6, 0, 0.01, 10); eye.position.z = 3; r.render(scene, eye);
  return r.domElement.toDataURL();
};
window.ready = true;</script>`;
const TYPE = { '.js': 'text/javascript', '.gltf': 'model/gltf+json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((ask, give) => {
  const path = decodeURIComponent(ask.url);
  if (path === '/') return give.writeHead(200, { 'content-type': 'text/html' }).end(html);
  const file = path.startsWith('/three/') ? join('node_modules', path) : join(models, path.replace('/models/', ''));
  if (!existsSync(file)) return give.writeHead(404).end();
  give.writeHead(200, { 'content-type': TYPE[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage();
await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => window.ready);
const front = await sharp(houses).metadata(), below = [];
if (front.width !== W * THINGS.length) throw new Error(`the houses are ${front.width} wide, not ${W * THINGS.length}`);
for (const [i, things] of THINGS.entries()) {
  const png = Buffer.from((await page.evaluate((t) => window.shoot(t), things)).split(',')[1], 'base64');
  const cell = await sharp(png).resize(W, H).raw().toBuffer();
  for (let grown = 0; grown < 24; grown++) { // the colours run on where nothing is to be seen, or smaller copies get dark edges
    const from = Buffer.from(cell), seen = (p) => from[p + 3] || from[p] || from[p + 1] || from[p + 2];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const at = (y * W + x) * 4, next = [x && at - 4, x < W - 1 && at + 4, y && at - W * 4, y < H - 1 && at + W * 4].filter((q) => q && seen(q));
      if (!seen(at) && next.length) for (let c = 0; c < 3; c++) cell[at + c] = next.reduce((sum, q) => sum + from[q + c], 0) / next.length;
    }
  }
  below.push(cell);
}
await browser.close(); server.close();
const pixels = (file) => sharp(file).ensureAlpha().raw().toBuffer(), all = Buffer.concat([await pixels(houses), Buffer.alloc(front.width * H * 4), await pixels(rooms)]);
for (const [i, cell] of below.entries()) for (let y = 0; y < H; y++) cell.copy(all, ((front.height + y) * front.width + i * W) * 4, y * W * 4, (y + 1) * W * 4);
await sharp(all, { raw: { width: front.width, height: all.length / front.width / 4, channels: 4 } }).webp({ quality: 74, alphaQuality: 80, effort: 6, exact: true }).toFile(out);
console.log(out, THINGS.length, 'pictures');
