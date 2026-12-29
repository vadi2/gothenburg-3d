// Physically based materials: a mirror shows the sky that is really there, and a rough one is as bright as the matte
// material next to it. Both rest on small changes to three's shaders (sky-env.js), which an upgrade of three can undo.
// Build first (npm run build). Usage: node tests/reflections.mjs
// run-all: 47 s
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { gameReady } from './lib/frames.mjs';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 400, height: 400 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(`http://localhost:${PORT}/?only=environment,roads`, { waitUntil: 'commit' });
await gameReady(page);

const result = await page.evaluate(() => {
  const { ctx } = window.__game, { THREE: T, renderer, scene, sky } = ctx;
  renderer.setAnimationLoop(null);
  const gl = renderer.getContext(), camera = new T.PerspectiveCamera(20, 1, 0.1, 5000);
  const shoot = () => {
    renderer.render(scene, camera);
    const px = new Uint8Array(4), { width, height } = renderer.domElement;
    gl.readPixels(width >> 1, height >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return [...px.slice(0, 3)];
  };
  const plate = new T.Mesh(new T.PlaneGeometry(4, 4));
  plate.position.y = 300; // above the city
  const look = (material, normal, eye) => { // the colour of a plate that faces `normal`, seen from `eye`
    plate.material = material;
    plate.lookAt(plate.position.clone().add(normal));
    scene.add(plate);
    camera.position.copy(plate.position).addScaledVector(eye, 8);
    camera.lookAt(plate.position);
    const px = shoot();
    scene.remove(plate);
    return px;
  };
  const mirror = new T.MeshStandardMaterial({ metalness: 1, roughness: 0 }), rough = new T.MeshStandardMaterial({ color: '#999' });
  const matte = new T.MeshLambertMaterial({ color: '#999' });
  sky.reflect([mirror, rough, matte]);

  const off = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
  const out = [];
  // The last one: while the clock runs, the map is drawn a part per frame. Ten seconds are a quarter of an hour of nightfall.
  for (const [name, time, rain, run] of [['golden hour', 19.25], ['noon', 12], ['dusk', 21.2], ['night', 23.5], ['rain', 15, true], ['clock running', 20.9, false, 10]]) {
    sky.setTime(time); sky.setRain(!!rain);
    ctx._update(0.3);
    if (run) { sky.run(true); for (let t = 0; t < run; t += 0.05) ctx._update(0.05); sky.setTime(sky.time); }
    scene.fog = null;
    const drops = scene.getObjectByName('rain'); // they fall at random, now and then across the one pixel that is read
    if (drops) drops.visible = false;
    let sees = 0, bright = 0;
    for (const [round, up] of [[0, 0.6], [2.1, 0.96], [4.2, 0.7]]) {
      const to = new T.Vector3(Math.sin(round) * Math.cos(up), Math.sin(up), Math.cos(round) * Math.cos(up));
      const eye = new T.Vector3(-to.x, to.y, -to.z);
      const seen = look(mirror, to.clone().add(eye).normalize(), eye);
      camera.position.copy(plate.position);
      camera.lookAt(plate.position.clone().add(to));
      sees = Math.max(sees, off(seen, shoot()));
    }
    for (const n of [[0, 1, 0], [1, 0.1, 0], [-1, 0.1, 0.4], [0, -1, 0.2]]) {
      const normal = new T.Vector3(...n).normalize(), eye = normal.clone().add(new T.Vector3(0.2, 0.1, 0.3)).normalize();
      bright = Math.max(bright, off(look(rough, normal, eye), look(matte, normal, eye)));
    }
    scene.fog = new T.Fog('#fff', 1, 2); // the next update sets it
    out.push({ name, sees, bright });
  }
  return { out, matteUntouched: matte.envMap === null };
});

let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };
for (const { name, sees, bright } of result.out) {
  check(`${name}: a mirror shows the sky`, sees <= 5, `${sees} of 255 off`);
  check(`${name}: a rough surface is as bright as a matte one`, bright <= 6, `${bright} of 255 off`);
}
check('matte materials are left alone', result.matteUntouched);
check('no errors', !errors.length, errors.join('\n'));
await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
