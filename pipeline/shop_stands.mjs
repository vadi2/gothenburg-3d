// Pictures of what stands in shop windows, each 3.9 m wide and 2.4375 m high (shoppers: 6.4 and 2 m) with the floor as its lower edge, in studio
// light on a transparent background. pipeline/shop_rooms.py puts them on the sheet with the rooms.
//   bikes.png    three places of 1.3 m: the game's own model (src/bike/electric-bike.js) in three colours
//   clothes.png  six places of 0.65 m: people of Microsoft Rocketbox (MIT, public/cinematic/people) as mannequins without a head
//   tables.png   two places of 1.95 m: laid tables with chairs, see shop_goods.js
//   guests.png, company.png   the same tables with two people of Microsoft Rocketbox at each
//   shoppers0.png, shoppers1.png   eight places of 0.8 m, 2 m high: people of Microsoft Rocketbox standing about, eight beside each other
//   desks.png    two places of 1.95 m: a desk with screens and a swivel chair, and binders on a shelf with a plant beside it
//   waiting.png two places of 1.95 m: a reception desk, and two armchairs with magazines and a plant
//   reception.png two places of 1.95 m: a hotel's desk with a board of keys, and a trolley of suitcases beside an armchair
//   chairs.png   three places of 1.3 m: Poly Haven's "Barber Shop Chair 01" (CC0), from three sides
//   fruit, bread, books, flowers, toys, screens, pharmacy, glasses, tools, music, pets, interior, footwear, laundry and weights.png   three places of 1.3 m each, see shop_goods.js
// Usage: node pipeline/shop_stands.mjs [name ...]   (all of them without a name; writes to data-raw/rooms/, downloads go to data-raw/models/)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { unzipSync } from 'three/examples/jsm/libs/fflate.module.js';
import { MODELS, SCANS } from './shop_goods.js';

const root = new URL('..', import.meta.url).pathname;
const { chromium } = createRequire('/opt/')('playwright');
const CHAIR = 'BarberShopChair_01', STORE = `${root}data-raw/models/`, AGENT = { headers: { 'User-Agent': 'asset-fetch/1.0' } };
const get = async (url) => { const r = await fetch(url, AGENT); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r; };
for (const name of [CHAIR, ...MODELS]) {
  const folder = `${STORE}${name}/`;
  if (existsSync(`${folder}model.gltf`)) continue;
  const { url, include } = (await (await get(`https://api.polyhaven.com/files/${name}`)).json()).gltf['1k'].gltf;
  for (const [file, from] of [...Object.entries(include).map(([f, v]) => [f, v.url]), ['model.gltf', url]]) { // last: it says that all is there
    mkdirSync(dirname(folder + file), { recursive: true });
    writeFileSync(folder + file, Buffer.from(await (await get(from)).arrayBuffer()));
  }
}
for (const [name] of Object.values(SCANS)) {
  const folder = `${STORE}${name}/`;
  if (existsSync(`${folder}model.obj`)) continue;
  const files = unzipSync(new Uint8Array(await (await get(`https://fuel.gazebosim.org/1.0/GoogleResearch/models/${name}/1/${name}.zip`)).arrayBuffer()));
  mkdirSync(folder, { recursive: true });
  writeFileSync(`${folder}texture.png`, files['materials/textures/texture.png']);
  writeFileSync(`${folder}model.obj`, files['meshes/model.obj']); // last: it says that all is there
}
const server = await createServer({ root, server: { port: 0, hmr: false }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage();
  const wrong = (text) => { console.error(text); process.exitCode = 1; };
  page.on('pageerror', (e) => wrong(String(e)));
  page.on('console', (m) => m.type() === 'error' && wrong(m.text()));
  const { port } = server.httpServer.address(), base = `http://localhost:${port}`;
  await page.route(`${base}/studio`, (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>studio</title>' }));
  await page.route(`${base}/models/**`, (r) => r.fulfill({ body: readFileSync(STORE + new URL(r.request().url()).pathname.slice(8)) }));
  await page.goto(`${base}/studio`);
  const pictures = await page.evaluate(async ({ only, CHAIR, MODELS, SCANS }) => {
    const [THREE, { RoomEnvironment }, { GLTFLoader }, { OBJLoader }, { MeshoptDecoder }, bike, { bikeMaterials }, { createGoods }] = await Promise.all(['/@id/three', '/@id/three/examples/jsm/environments/RoomEnvironment.js', '/@id/three/examples/jsm/loaders/GLTFLoader.js', '/@id/three/examples/jsm/loaders/OBJLoader.js', '/@id/three/examples/jsm/libs/meshopt_decoder.module.js', '/src/bike/electric-bike.js', '/src/bike/materials.js', '/pipeline/shop_goods.js'].map((f) => import(f)));
    const WIDE = 3.9, PX = 3072, loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
    const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.02).texture;

    /** The picture of `things`, with a soft shadow of `r` metres on the floor at each x of `feet`. shade: they throw shadows on each other, under a stronger main light and dimmer surroundings. wide, high: metres in the picture. */
    const picture = (things, feet, r, shade = false, wide = WIDE, high = 2.4375) => {
      renderer.setSize(PX, Math.round(PX * high / wide));
      const scene = new THREE.Scene();
      scene.environment = env; scene.environmentIntensity = 0.5;
      for (const [x, y, z, power] of [[2, 5, 4, 1.6], [-4, 3, 2, 0.5]]) { const l = new THREE.DirectionalLight('#fff3e2', power); l.position.set(x, y, z); scene.add(l); }
      scene.add(...things);
      renderer.shadowMap.enabled = shade;
      if (shade) {
        const key = scene.children.find((o) => o.isLight), c = key.shadow.camera;
        key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.004;
        Object.assign(c, { left: -3.2, right: 3.2, top: 2.6, bottom: -2.6, near: 1, far: 12 }).updateProjectionMatrix();
        key.position.set(1.2, 5, 4.5); key.intensity = 2.6; scene.environmentIntensity = 0.28;
        scene.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
      }
      const camera = new THREE.OrthographicCamera(-wide / 2, wide / 2, high, 0, 0.1, 30), tip = 0.09; // from a little above; the floor under the things is 7.5 cm above the lower edge
      camera.position.set(0, 10 * Math.sin(tip) - 0.075, 10 * Math.cos(tip)); camera.rotation.x = -tip;
      renderer.render(scene, camera);
      if (renderer.getContext().isContextLost()) throw new Error('the graphics context was lost');
      const out = document.createElement('canvas'); out.width = renderer.domElement.width; out.height = renderer.domElement.height;
      const c = out.getContext('2d'), m = PX / wide;
      c.drawImage(renderer.domElement, 0, 0);
      c.globalCompositeOperation = 'destination-over';
      for (const x of feet) {
        c.save(); c.translate((x + wide / 2) * m, out.height - 0.075 * m); c.scale(1, 0.07 / r);
        const f = c.createRadialGradient(0, 0, 0.17 * r * m, 0, 0, r * m); f.addColorStop(0, 'rgba(12,10,8,.6)'); f.addColorStop(1, 'rgba(12,10,8,0)');
        c.fillStyle = f; c.beginPath(); c.arc(0, 0, r * m, 0, 7); c.fill(); c.restore();
      }
      return out.toDataURL('image/png');
    };

    const bikes = () => {
      const PLACE = WIDE / 3, things = [];
      const build = (colour) => {
        const materials = bikeMaterials('cinematic'), g = new THREE.Group(), put = (kit, at = [0, 0, 0], turn = 0) => {
          const mesh = new THREE.Mesh(...kit.build(materials)); mesh.position.set(...at); mesh.rotation.x = turn; g.add(mesh); return mesh; };
        if (colour) Object.assign(materials.lacquer, { vertexColors: false, clearcoat: 1, specularIntensity: 1 }).color.set(colour);
        return { g, put };
      };
      const slots = [['#6d120f', 0.98, 1], ['#16423d', -0.92, 0], ['#b9ad90', 0.95, 1]]; // colour, turned away from us, wheels hung above
      slots.forEach(([colour, turn, hung], i) => {
        const { g, put } = build(colour), x = (i - 1) * PLACE;
        put(bike.frame()); put(bike.steering()); put(bike.wheel(false), bike.REAR); put(bike.wheel(true), bike.FRONT);
        put(bike.crankset(), bike.CRANK); put(bike.chainRun().kit); put(bike.chainRound().kit, bike.REAR);
        for (const s of [1, -1]) put(bike.pedal(s), [0, bike.CRANK[1], bike.CRANK[2] + s * bike.ARM]);
        g.rotation.y = Math.PI / 2 - turn; g.position.x = x; things.push(g);
        if (!hung) return;
        for (const e of [-0.27, 0.3]) { const w = build().put(bike.wheel(false)); w.rotation.set(0, Math.PI / 2 + e, 0); w.position.set(x + e, 1.98 + 0.05 * e, -0.3); things.push(w); }
      });
      return things;
    };

    /** Mannequins: no head, a flat end to the neck, and white plastic wherever skin shows. */
    const clothes = async () => {
      const DIR = '/cinematic/people/', PLACE = WIDE / 6, things = [];
      const [{ people }, moves] = await Promise.all([fetch(`${DIR}people.json`).then((r) => r.json()), loader.loadAsync(`${DIR}moves.glb`)]);
      const plastic = new THREE.MeshStandardMaterial({ color: '#d6d2c8', roughness: 0.45 }), steel = new THREE.MeshStandardMaterial({ color: '#8b8d90', roughness: 0.3, metalness: 1 });
      // who, pose, turned, where skin shows besides hands and neck, how far from the neck (m), how far its colour may be off
      const slots = [['female_05', 1, 0.35, /Foot|Toe/, 0.1, 0.12], ['male_03', 2, -0.2, null, 0.1], ['female_11', 3, -0.3, /Thigh|Calf/, 0.28, 0.16], ['male_02', 1, 0.3, null, 0.13], ['female_14', 2, 0.15, null, 0.15, 0.04], ['male_07', 4, -0.35, null, 0.08]];
      for (const [i, [name, pose, turn, bare, open, off = 0.07]] of slots.entries()) {
        const who = people.find((p) => p.name === name), { scene: body } = await loader.loadAsync(`${DIR}${name}.glb`), mixer = new THREE.AnimationMixer(body);
        mixer.clipAction(moves.animations.find((a) => a.name === `${who.sex}_idle${pose}`)).play(); mixer.update(0.5);
        const x = (i - 2.5) * PLACE, mesh = body.getObjectByName('level0'), geo = mesh.geometry, { skinIndex, skinWeight } = geo.attributes, bones = mesh.skeleton.bones.map((b) => b.name);
        for (const n of ['level1', 'level2']) body.getObjectByName(n).visible = false;
        const part = (v, names) => [0, 1, 2, 3].reduce((sum, k) => sum + (names.test(bones[skinIndex.getComponent(v, k)]) ? skinWeight.getComponent(v, k) : 0), 0);
        const all = geo.index.array, kept = [], cut = new Set();
        for (let t = 0; t < all.length; t += 3) {
          const tri = [all[t], all[t + 1], all[t + 2]], head = tri.map((v) => part(v, /Head/) > 0.5);
          if (!head.some(Boolean)) kept.push(...tri); else tri.forEach((v, k) => head[k] || cut.add(v));
        }
        geo.setIndex(kept);
        body.position.set(x, 0.02, 0); body.rotation.y = turn; body.updateMatrixWorld(true);
        const at = (v) => mesh.localToWorld(mesh.getVertexPosition(v, new THREE.Vector3())), knuckles = ['L', 'R'].map((s) => body.getObjectByName(`Bip01_${s}_Finger2`).getWorldPosition(new THREE.Vector3()));
        const rim = [...cut].map(at), mid = rim.reduce((a, v) => a.add(v), new THREE.Vector3()).divideScalar(rim.length);
        // 2: skin for certain (cuffs belong to the hand too, but are further from the knuckles), 1: skin if it has the colour of skin.
        const skin = new Float32Array(geo.attributes.position.count).map((_, v) => {
          const p = at(v);
          const hand = part(v, /Hand/);
          if (part(v, /Finger/) > 0.1 || (hand > 0.5 && knuckles.some((k) => k.distanceTo(p) < 0.085))) return 2;
          return hand > 0.2 || p.distanceTo(mid) < open || (bare && part(v, bare) > 0.3) ? 1 : 0;
        });
        geo.setAttribute('skin', new THREE.BufferAttribute(skin, 1));
        mesh.frustumCulled = false; mesh.material.side = THREE.DoubleSide;
        mesh.material.onBeforeCompile = (sh) => {
          sh.uniforms.tone = { value: new THREE.Color().setStyle(who.skin, THREE.LinearSRGBColorSpace) };
          sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute float skin; varying float vSkin;\nvoid main() { vSkin = skin;');
          sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec3 tone; varying float vSkin;\nvoid main() {').replace('#include <map_fragment>', `#include <map_fragment>
            vec3 seen = pow(diffuseColor.rgb, vec3(1.0 / 2.2)); float light = dot(seen, vec3(0.34)), full = dot(tone, vec3(0.34));
            float same = (1.0 - smoothstep(${(off * 0.7).toFixed(3)}, ${(off * 1.3).toFixed(3)}, distance(seen / (light * 3.0 + 0.01), tone / (full * 3.0)))) * smoothstep(0.4, 0.55, light / full);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.67, 0.645, 0.58) * mix(0.8, 1.0, clamp(light / full, 0.0, 1.0)), clamp(max(vSkin - 1.0, min(vSkin, 1.0) * same), 0.0, 1.0));`);
        };
        const lid = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), plastic), wide = rim.reduce((a, v) => a + Math.hypot(v.x - mid.x, v.z - mid.z), 0) / rim.length;
        lid.position.copy(mid); lid.scale.set(wide, 0.03, wide);
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.175, 0.012, 48), steel); foot.position.set(x, 0.006, 0);
        things.push(body, lid, foot);
      }
      return things;
    };

    const chairs = async () => {
      const { scene: chair } = await loader.loadAsync(`/models/${CHAIR}/model.gltf`);
      return [0.6, -2.5, -0.75].map((turn, i) => { // its footrest sticks out: the middle of the whole chair to the middle of its place, or it would reach into the next one
        const c = chair.clone(); c.rotation.y = turn;
        c.position.x = (i - 1) * WIDE / 3 - new THREE.Box3().setFromObject(c, true).getCenter(new THREE.Vector3()).x; return c;
      });
    };

    /** Two people at each of the two tables of shop_goods.js. */
    const guests = (pairs) => async () => {
      const DIR = '/cinematic/people/', moves = await loader.loadAsync(`${DIR}moves.glb`);
      return Promise.all(pairs.flat().map(async ([name, sit, hands, look = 0], i) => {
        const side = i % 2 ? 1 : -1, square = i < 2, middle = (square ? -0.5 : 0.5) * WIDE / 2, { scene: body } = await loader.loadAsync(`${DIR}${name}.glb`), mixer = new THREE.AnimationMixer(body);
        const sex = /female|woman/.test(name) ? 'f' : 'm', joint = (n) => body.getObjectByName(`Bip01_${n}`), where = (o) => o.getWorldPosition(new THREE.Vector3());
        mixer.clipAction(moves.animations.find((a) => a.name === `${sex}_sit${sit}`)).play(); mixer.update(0.5);
        for (const n of ['level1', 'level2']) body.getObjectByName(n).visible = false;
        body.traverse((o) => { o.frustumCulled = false; });
        body.rotation.y = -side * (Math.PI / 2 - 0.22); // a little towards the street
        body.updateMatrixWorld(true);
        const hip = where(joint('Pelvis'));
        body.position.set(middle + side * (square ? 0.62 : 0.6) - hip.x, 0.575 - hip.y, -hip.z);
        body.updateMatrixWorld(true);
        /** Turns a joint about an axis of the world. */
        const turn = (o, q) => { const up = o.parent.getWorldQuaternion(new THREE.Quaternion()); o.quaternion.premultiply(up.clone().invert().multiply(q).multiply(up)); o.updateMatrixWorld(true); };
        turn(joint('Head'), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), look));
        /** Turns the joints until what hangs on them is at `to`. */
        const reach = (end, joints, to) => {
          for (let n = 0; n < 40; n++) for (const o of joints) { const from = where(o); turn(o, new THREE.Quaternion().setFromUnitVectors(where(end).sub(from).normalize(), to.clone().sub(from).normalize())); }
        };
        for (const [k, s] of ['L', 'R'].entries()) {
          const foot = joint(`${s}_Foot`), toe = joint(`${s}_Toe0`), at = where(foot), flat = where(toe).sub(at).setY(0).setLength(0.13).setY(-0.07);
          reach(foot, [joint(`${s}_Calf`), joint(`${s}_Thigh`)], at.setY(0.1).add(new THREE.Vector3(side * 0.13, 0, 0))); // back under the chair, off the feet of the table
          reach(toe, [foot], where(foot).add(flat)); // the sole on the floor
          if (!hands[k]) continue; // it stays on the thigh
          const [out, aside, high] = hands[k]; // on the table: metres from its middle to the guest, sideways, and above the top
          reach(joint(`${s}_Hand`), [joint(`${s}_Forearm`), joint(`${s}_UpperArm`)], new THREE.Vector3(middle + side * out, 0.75 + high, aside));
        }
        return body;
      }));
    };

    const middles = (n, wide = WIDE) => Array.from({ length: n }, (_, i) => ((i + 0.5) / n - 0.5) * wide);
    /** People who stand about in a shop: who, how they stand, and how far they are turned from the street. */
    const shoppers = (who) => async () => {
      const DIR = '/cinematic/people/', PLACE = 0.8, wide = who.length * PLACE, at = middles(who.length, wide), moves = await loader.loadAsync(`${DIR}moves.glb`);
      const people = await Promise.all(who.map(async ([name, move, turn], i) => {
        const { scene: body } = await loader.loadAsync(`${DIR}${name}.glb`), mixer = new THREE.AnimationMixer(body);
        mixer.clipAction(moves.animations.find((a) => a.name === `${/female|woman/.test(name) ? 'f' : 'm'}_${move}`)).play(); mixer.update(0.5);
        for (const n of ['level1', 'level2']) body.getObjectByName(n).visible = false;
        body.traverse((o) => { o.frustumCulled = false; });
        body.rotation.y = turn; body.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(body.getObjectByName('level0'), true); // an arm sticks out: the middle of the whole person to the middle of the place
        const size = Math.min(1, 1.86 / (box.max.y - box.min.y)); // some are nearly two metres tall
        body.scale.multiplyScalar(size); body.position.set(at[i] - size * (box.min.x + box.max.x) / 2, -size * box.min.y, 0);
        if (box.max.x - box.min.x > PLACE * 0.97) throw new Error(`${name} is ${(box.max.x - box.min.x).toFixed(2)} m wide, too much for the place`);
        return body;
      }));
      return picture(people, at, 0.3, true, wide, 2);
    };
    const goods = (kind, many = 3, people = () => []) => async () => {
      const models = Object.fromEntries(await Promise.all(MODELS.map(async (m) => [m, (await loader.loadAsync(`/models/${m}/model.gltf`)).scene])));
      await Promise.all(Object.entries(SCANS).map(async ([name, [folder, turn = 0]]) => {
        const [scan, map] = await Promise.all([new OBJLoader().loadAsync(`/models/${folder}/model.obj`), new THREE.TextureLoader().loadAsync(`/models/${folder}/texture.png`)]);
        map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
        scan.traverse((o) => { if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ map, roughness: 0.55 }); });
        scan.rotation.set(-Math.PI / 2, 0, turn); // their z is up
        models[name] = new THREE.Group().add(scan);
      }));
      const timber = await new THREE.TextureLoader().loadAsync('/materials/timber-colour.webp');
      timber.colorSpace = THREE.SRGBColorSpace; timber.wrapS = timber.wrapT = THREE.RepeatWrapping;
      return picture([...createGoods(THREE, models, timber)[kind](), ...await people()], middles(many), 1.8 / many, true);
    };
    // Who sits there (left and right at the square table, then at the round one), which way of sitting, where the left and the right hand are (none: on the thigh), and how far the head is turned.
    const GUESTS = [[['woman_03', 1, [[0.36, -0.1, 0.03], [0.36, 0.14, 0.05]]], ['business_male_04', 2, [[0.36, 0.15, 0.03], null], -0.15]], [['female_05', 2, [null, [0.34, 0.12, 0.17]], -0.2], ['woman_05', 1, [[0.4, 0.14, 0.03], [0.4, -0.1, 0.03]]]]];
    const COMPANY = [[['man_04', 1, [null, [0.36, 0.16, 0.03]], -0.3], ['female_14', 3, [[0.33, 0.16, 0.14], [0.37, -0.12, 0.03]]]], [['male_07', 3, [[0.38, -0.12, 0.03], [0.38, 0.12, 0.03]]], ['man_02', 2, [[0.42, 0.14, 0.03], null], 0.2]]];
    const SHOPPERS = [
      [['woman_01', 'idle1', 0.5], ['man_01', 'idle2', -0.6], ['female_04', 'phone1', 0.9], ['male_04', 'listen1', 2.6], ['woman_04', 'listen2', -1.2], ['man_05', 'idle3', 1.3], ['female_09', 'idle4', -2.7], ['male_11', 'idle1', 0.2]],
      [['woman_02', 'talk1', -0.9], ['man_03', 'phone1', -0.4], ['female_13', 'idle2', 2.4], ['male_14', 'idle4', 1], ['woman_06', 'idle3', 0.8], ['man_06', 'listen2', -2.3], ['female_06', 'listen1', 1.4], ['male_13', 'idle2', -1.4]]];
    const makers = {
      shoppers0: shoppers(SHOPPERS[0]), shoppers1: shoppers(SHOPPERS[1]),
      bikes: () => picture(bikes(), middles(3), 0.58),
      clothes: async () => picture(await clothes(), middles(6), 0.3),
      chairs: async () => { const seats = await chairs(); return picture(seats, seats.map((s) => s.position.x), 0.5); },
      fruit: goods('fruit'), bread: goods('bread'), books: goods('books'), flowers: goods('flowers'),
      toys: goods('toys'), screens: goods('screens'), pharmacy: goods('pharmacy'), glasses: goods('glasses'), tools: goods('tools'), music: goods('music'), pets: goods('pets'), footwear: goods('footwear'), tables: goods('tables', 2), guests: goods('tables', 2, guests(GUESTS)), company: goods('tables', 2, guests(COMPANY)), desks: goods('desks', 2), waiting: goods('waiting', 2), interior: goods('interior'), laundry: goods('laundry'), weights: goods('weights'), reception: goods('reception', 2),
    };
    const made = {};
    for (const name of only.length ? only : Object.keys(makers)) made[name] = await makers[name]();
    return made;
  }, { only: process.argv.slice(2), CHAIR, MODELS, SCANS });
  if (process.exitCode) throw new Error('something went wrong above: the pictures stay as they were');
  mkdirSync(`${root}data-raw/rooms`, { recursive: true });
  for (const [name, url] of Object.entries(pictures)) {
    writeFileSync(`${root}data-raw/rooms/${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
    console.log(`data-raw/rooms/${name}.png`);
  }
} finally {
  await browser.close();
  await server.close();
}
