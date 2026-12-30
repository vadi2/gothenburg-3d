// The recorder of stutters (src/core/stutter.js): a slow frame made on purpose is found and gets the right cause, a calm minute has none, a normal frame costs next to nothing;
// and in the game itself the same, with the panel of ?stutter. Build first (npm run build).
// Usage: node tests/stutter.mjs [outDir]
// run-all: 40 s
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { drawOnce, drawing, gameReady } from './lib/frames.mjs';

let failed = 0;
const check = (what, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} ${more}`); if (!ok) failed++; };

// ---------- The rules, with a clock of our own
const { createStutters } = await import('../src/core/stutter.js');
{
  let clock = 5000;
  const info = { programs: [], memory: { textures: 0, geometries: 0 } }, gl = { getExtension: () => null, getParameter: () => 'a card' };
  const ctx = { renderer: { info, getContext: () => gl, getPixelRatio: () => 1 }, loading: { active: false, work: 0 }, _owners: ['people', 'trams', 'people'], _spared: () => 0, mode: 'ride', quality: 'standard', player: { position: { x: 1234, z: -777 }, speed: 5 }, sky: { time: 19.3 }, covered: false };
  Object.assign(globalThis, { document: { hidden: false, addEventListener() {}, querySelector: () => null }, innerWidth: 800, innerHeight: 600 });
  const stutters = createStutters(ctx, () => clock);
  /** A frame of the game: ms of each updater, of drawing and of what comes after. During each, something may happen. */
  const frame = ({ people = 1, trams = 1, more = 0, draw = 4, rest = 9.7, inUpdate, inDraw, inRest } = {}) => {
    stutters.begin();
    ctx._took.set([people / 2, trams, people / 2]);
    const n = info.programs.length;
    clock += people + trams + more; inUpdate?.(); stutters.updated();
    ctx._built.set([n, info.programs.length, info.programs.length]); // what is built in an update, trams build
    clock += draw; inDraw?.(); stutters.drawn();
    clock += rest; inRest?.();
  };
  const ride = (s) => { for (let i = 0; i < s * 60; i++) frame(); };
  const causes = () => stutters.report().last.map((s) => s.cause).join();
  ride(60);
  check('a calm minute has none', stutters.report().count === 0 && stutters.report().frames > 3500, JSON.stringify(stutters.report().causes));
  const program = () => info.programs.push({ name: 'made' });
  for (const [what, slow, want] of [
    ['a feature that takes long is named', { trams: 90 }, 'feature:trams'],
    ['also one with two updaters', { people: 80 }, 'feature:people'],
    ['and what no feature did is main.js', { more: 90 }, 'feature:main'],
    ['a new shader while drawing', { draw: 120, inDraw: program }, 'shader'],
    ['one that the graphics card builds afterwards', { rest: 200, inDraw: program }, 'shader'],
    ['one that a feature builds', { trams: 90, inUpdate: program }, 'shader'],
    ['but not when another one is slow', { people: 90, inUpdate: program }, 'feature:people'],
    ['new textures', { rest: 90, inDraw() { info.memory.textures += 3; } }, 'upload'],
    ['drawing with nothing new', { draw: 100 }, 'draw'],
    ['none of these', { rest: 100 }, 'outside'],
  ]) {
    const before = stutters.report().count;
    frame(slow); ride(3);
    const { count, last } = stutters.report();
    check(what, count === before + 1 && last.at(-1).cause === want, `${count - before} found, ${last.at(-1)?.cause}`);
  }
  setFlagsFromString('--expose_gc');
  const clear = runInNewContext('gc'), before = stutters.report().count;
  ride(30); // the object it waits for is old now, and let go
  frame({ people: 70, trams: 60, draw: 90 }); clear();
  await new Promise((r) => { setTimeout(r, 50); });
  ride(3);
  check('memory being cleared up is not blamed on a feature', stutters.report().count === before + 1 && causes().endsWith('garbage'), causes());
  const { last, count } = stutters.report(), one = last[0];
  check('it says where, to 100 m, and how fast', one.x === 1200 && one.z === -800 && one.speed === 18 && one.mode === 'ride' && one.clock === 19.3 && one.ms > 90 && one.usual > 15 && one.usual < 17, JSON.stringify(one));
  for (const [what, ms, go] of [
    ['the time behind the loading screen', 900, (on) => { ctx.loading.active = on; }], ['nor behind the full map', 900, (on) => { ctx.covered = on; }],
    ['nor in a hidden tab', 900, (on) => { document.hidden = on; }], ['nor a jump between two frames', 900, () => { ctx.loading.work++; }],
  ]) { go(true); frame({ rest: ms }); go(false); frame(); ride(3); check(`does not count: ${what}`, stutters.report().count === count, causes()); }
  for (let i = 0; i < 40; i++) frame({ rest: 200 });
  const slowly = stutters.report().count;
  for (let i = 0; i < 60; i++) frame({ rest: 200 });
  check('a machine that is slow all the time does not stutter', stutters.report().count === slowly, `${stutters.report().count - slowly}`);
  for (let k = 0; k < 60; k++) { frame({ trams: 400 + k }); ride(1); }
  const sofar = stutters.report().count;
  frame({ rest: 2500 }); frame({ rest: 400 }); ride(3);
  check('one right after a very long one counts too', stutters.report().count === sofar + 2, `${stutters.report().count - sofar}`);
  const text = JSON.stringify(stutters.summary());
  check('the summary stays small', text.length < 6000 && stutters.summary().worst.length === 10 && stutters.report().last.length === 40, `${text.length} characters`);
  ctx._took.fill(0);
  const t = performance.now(), n = 200_000;
  for (let i = 0; i < n; i++) { stutters.begin(); stutters.updated(); stutters.drawn(); clock += 16; }
  const cost = (performance.now() - t) / n;
  check('a normal frame costs next to nothing', cost < 0.02, `${(cost * 1000).toFixed(2)} µs`);
}

// ---------- In the game
let pw;
try { pw = await import('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }
const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => { server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r()); server.on('exit', (c) => j(new Error(`vite preview exited ${c}`))); });
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 480 } }), errors = [], outside = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('request', (r) => { if (/^http/.test(r.url()) && new URL(r.url()).port !== String(PORT)) outside.push(r.url()); });
  await page.goto(`http://localhost:${PORT}/?ride&x=0&z=0&t=13&only=environment&stutter&lang=en`, { waitUntil: 'commit' });
  await gameReady(page);
  await page.waitForSelector('#stutter li, #stutter strong:not(:empty)');
  // Nothing is drawn but the frame with the new shader: on GitHub, where other tests draw at the same time, the usual frame took over a second, and then one of 2 s is no stutter.
  await drawing(page, false);
  const found = await page.evaluate(async () => {
    const { ctx } = window.__game, { THREE, scene, camera } = ctx, sleep = (ms) => new Promise((r) => { setTimeout(r, ms); }), from = async (cause, go) => {
      await sleep(2500);
      const { count } = window.__game.stutters(), panel = document.getElementById('stutter');
      let fresh = [], tries = 0;
      // A busy machine stutters by itself too, and may clear up its memory just then: so until the right one is there, three times at most.
      while (tries < 3 && !fresh.some((s) => s.cause === cause)) {
        go(++tries);
        const until = performance.now() + 20_000;
        do {
          await sleep(500);
          const now = window.__game.stutters();
          fresh = now.count > count ? now.last.slice(count - now.count) : [];
        } while (!fresh.some((s) => s.cause === cause) && performance.now() < until);
      }
      await sleep(700); // the panel looks twice a second
      return { fresh, tries, panel: panel.innerText };
    };
    let busy = 0;
    ctx.onUpdate(() => { const end = performance.now() + busy; busy = 0; while (performance.now() < end); }, 'slowpoke');
    const feature = await from('feature:slowpoke', (n) => { busy = n * 3000; }); // on GitHub frames of 1.8 s come by themselves
    const shader = await from('shader', (n) => { // long to build: the software that draws here needs a while for so many different steps, 2 s for 600 and 5 for 1200
      const steps = Array.from({ length: 300 + 300 * n }, (_, i) => `v = sin(v * ${(1 + n + i / 7).toFixed(3)} + ${(i / 3).toFixed(3)});`).join('\n');
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `void main() { vec4 v = gl_FragCoord;\n${steps}\ngl_FragColor = v; }` }));
      mesh.frustumCulled = false; mesh.position.copy(camera.position); scene.add(mesh);
      const off = ctx.renderer.render;
      ctx.renderer.render = function (s, cam, ...a) { if (cam === camera) this.render = off; window.__render.call(this, s, cam, ...a); }; // this one only
    });
    return { feature, shader, all: window.__game.stutters() };
  });
  check('a slow feature is found in the game, by its name', found.feature.fresh.some((s) => s.cause === 'feature:slowpoke' && s.ms >= 3000), `try ${found.feature.tries}: ${JSON.stringify(found.feature.fresh.map((s) => [s.cause, s.ms]))}`);
  check('and a new shader', found.shader.fresh.some((s) => s.cause === 'shader'), `try ${found.shader.tries}: ${JSON.stringify(found.shader.fresh.map((s) => [s.cause, s.ms, s.new]))}`);
  check('it knows the build and the graphics card', /^[0-9a-f]{9}$/.test(found.all.build) && found.all.gpu.length > 3, `${found.all.build} ${found.all.gpu}`);
  const panel = `${found.feature.panel}\n${found.shader.panel}`; // it shows only the last ones
  check('the panel shows them', /frames per second/.test(panel) && /slowpoke/.test(found.feature.panel) && /new shader/.test(found.shader.panel), panel.replaceAll('\n', ' | '));
  await drawOnce(page);
  await page.screenshot({ path: `${out}/stutter.png`, timeout: 120_000 });
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copy report' }).click();
  await page.getByRole('button', { name: 'Copied' }).waitFor();
  check('the button copies the report', JSON.parse(await page.evaluate(() => navigator.clipboard.readText())).last.length >= 2);
  check('nothing is sent anywhere or kept', !outside.length && await page.evaluate(() => !document.cookie && !Object.keys(localStorage).some((k) => /stutter/i.test(k))), outside.join(' '));
  check('no errors', !errors.length, errors.join('\n'));
} finally { await browser.close(); server.removeAllListeners('exit'); server.kill(); }
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
