// Pictures of the bikes that stand in the windows of bike shops: the game's own model (src/bike/electric-bike.js) in three
// colours, in studio light, with a transparent background. pipeline/shop_rooms.py puts them on the sheet with the rooms.
// The picture is 3.9 m wide and 2.4375 m high: three places of 1.3 m side by side, the floor is its lower edge.
// Usage: node pipeline/shop_bikes.mjs   (writes data-raw/rooms/bikes.png)
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

const root = new URL('..', import.meta.url).pathname;
const { chromium } = createRequire('/opt/')('playwright');
const server = await createServer({ root, server: { port: 0, hmr: false }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(String(e)));
  page.on('console', (m) => m.type() === 'error' && console.error(m.text()));
  const { port } = server.httpServer.address(), base = `http://localhost:${port}`;
  await page.route(`${base}/studio`, (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>studio</title>' }));
  await page.goto(`${base}/studio`);
  const url = await page.evaluate(async () => {
    const [THREE, { RoomEnvironment }, bike, { bikeMaterials }] = await Promise.all(['/@id/three', '/@id/three/examples/jsm/environments/RoomEnvironment.js', '/src/bike/electric-bike.js', '/src/bike/materials.js'].map((f) => import(f)));
    const PLACE = 1.3, H = 2.4375, WIDE = 3 * PLACE, PX = 3072;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(PX, Math.round(PX * H / WIDE));
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
    const scene = new THREE.Scene(), env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.02);
    scene.environment = env.texture; scene.environmentIntensity = 0.5;
    for (const [x, y, z, power] of [[2, 5, 4, 1.6], [-4, 3, 2, 0.5]]) { const l = new THREE.DirectionalLight('#fff3e2', power); l.position.set(x, y, z); scene.add(l); }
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
      g.rotation.y = Math.PI / 2 - turn; g.position.x = x; scene.add(g);
      if (!hung) return;
      for (const e of [-0.27, 0.3]) { const w = build().put(bike.wheel(false)); w.rotation.set(0, Math.PI / 2 + e, 0); w.position.set(x + e, 1.98 + 0.05 * e, -0.3); scene.add(w); }
    });
    const camera = new THREE.OrthographicCamera(-WIDE / 2, WIDE / 2, H, 0, 0.1, 30), tip = 0.09; // from a little above, the floor in the middle on the lower edge
    camera.position.set(0, 10 * Math.sin(tip) - 0.075, 10 * Math.cos(tip)); camera.rotation.x = -tip;
    renderer.render(scene, camera);
    // A soft shadow under each bike.
    const out = document.createElement('canvas'); out.width = renderer.domElement.width; out.height = renderer.domElement.height;
    const c = out.getContext('2d'), m = PX / WIDE;
    c.drawImage(renderer.domElement, 0, 0);
    c.globalCompositeOperation = 'destination-over';
    for (let i = 0; i < 3; i++) {
      c.save(); c.translate((i + 0.5) * PLACE * m, out.height - 0.075 * m); c.scale(1, 0.12);
      const f = c.createRadialGradient(0, 0, 0.1 * m, 0, 0, 0.58 * m); f.addColorStop(0, 'rgba(12,10,8,.6)'); f.addColorStop(1, 'rgba(12,10,8,0)');
      c.fillStyle = f; c.beginPath(); c.arc(0, 0, 0.58 * m, 0, 7); c.fill(); c.restore();
    }
    return out.toDataURL('image/png');
  });
  mkdirSync(`${root}data-raw/rooms`, { recursive: true });
  writeFileSync(`${root}data-raw/rooms/bikes.png`, Buffer.from(url.split(',')[1], 'base64'));
  console.log('data-raw/rooms/bikes.png');
} finally {
  await browser.close();
  await server.close();
}
