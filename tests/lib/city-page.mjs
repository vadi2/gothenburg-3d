// The whole city in one page, undrawn, for tests that step the game themselves. Loading it takes longer than most of those tests do, so run-all.mjs keeps such a page open and hands it from
// one test to the next (CITY_PAGE). Run on its own, a test loads its own page here: the same way, so the result is the same.
//
//   const city = await cityPage({ x: 1548, z: -808, t: 17 });   // where the bike starts; t: time of day, or the game's own
//                                                              // draws: true if the test draws a picture itself
//                                                              // looks: false if it only watches who moves: a seventh less time, see LOOKS
//   await city.page.evaluate(...);                              // no frames are drawn: step the game with ctx._update(dt)
//   errors.push(...await city.errors());                        // what the page complained about, loading included
//   await city.tidy();                                         // after much work in the page, or in a loop: what is no longer needed may be 1 GB
//   await city.close();
//
// Leave the page as you found it: put back functions you replace, and switch hurry() off again.
import { spawn, execSync } from 'node:child_process';
import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { drawing, gameReady, startUndrawn } from './frames.mjs';
import { packShapes } from './packed-shapes.mjs';
import { quickRays } from './quick-rays.mjs';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const pack = (page) => page.evaluate(`(${packShapes})(window.__game.ctx.scene)`);
const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });
/** Clears away what the page no longer needs, 1 to 2 s. By itself the browser leaves up to 1.5 GB lying about, and a full run has no room for that. */
export async function tidy(page) {
  await page.evaluate(() => 0); // fails at once if the page has crashed. The calls below would wait for ever then, hence the race too
  let crashed;
  const crash = new Promise((_, no) => { crashed = () => no(new Error('the page crashed: Target crashed')); page.once('crash', crashed); });
  const clear = async () => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('HeapProfiler.collectGarbage');
    await cdp.detach();
  };
  try { await Promise.race([clear(), crash]); } finally { page.off('crash', crashed); }
}

/** Loads the city. debug: a port through which others can use the page too. */
async function load(debug) {
  const port = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
  const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
  const dir = mkdtempSync(join(tmpdir(), 'city-page-')), log = join(dir, 'said.jsonl');
  let context;
  const close = async () => { await context?.close().catch(() => {}); server.removeAllListeners('exit'); server.kill(); rmSync(dir, { recursive: true, force: true }); };
  try {
    await new Promise((r, j) => {
      server.stdout.on('data', (d) => String(d).includes(String(port)) && r());
      server.stderr.on('data', (d) => process.stderr.write(d));
      server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
    });
    // A page of the browser itself, not of a context of its own: only those can be reached through the port.
    context = await pw.chromium.launchPersistentContext(join(dir, 'profile'), {
      viewport: { width: 320, height: 180 },
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...(debug ? [`--remote-debugging-port=${debug}`] : [])],
    });
    const page = context.pages()[0] ?? await context.newPage();
    writeFileSync(log, '');
    const say = (type, text) => appendFileSync(log, `${JSON.stringify({ type, text })}\n`);
    page.on('pageerror', (e) => say('error', String(e)));
    page.on('console', (m) => say(m.type(), m.text()));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
    await startUndrawn(page); // or the loading screen hands all in view to the graphics card: up to 1.5 GB, for tests that never draw it
    if (process.env.KEEP_BAKED) await page.addInitScript(() => { const kept = window.__kept = {}; window.__bake = (file, text) => { kept[file] = text; }; });
    // The houses beyond the map come late, as on a slow line: after most trees are planted. city-sense.mjs looks whether a tree stands in one.
    await page.route('**/data/outskirts.bin', async (r) => { await pause(15_000); await r.continue(); });
    await page.goto(`http://localhost:${port}/?ride&x=0&z=0&t=19.25`, { waitUntil: 'commit' });
    // The browser clears up only when it must, and lets up to 1 GB of rubbish pile up meanwhile, for which other tests would have to wait.
    let loading = true;
    const clearing = (async () => { while (loading) { await pause(8000); if (loading) await tidy(page); } })();
    clearing.catch(() => {}); // the page is gone: gameReady says so
    try { await gameReady(page, { polling: 200 }); } finally { loading = false; }
    await clearing;
    const missing = await page.evaluate(() => {
      const { ctx } = window.__game;
      window.__start = { time: ctx.sky.time, far: ctx.camera.far };
      return Object.entries({
        trees: ctx.trees, lamps: ctx.lampHeads, shops: ctx.shops, 'parked cars': ctx.stats.parked, streets: ctx.stats.streetProps, 'door things': ctx.stats.doorThings,
        traffic: ctx.traffic?.network, platforms: ctx.platforms, 'tram stops': ctx.crowd?.stops.length, bays: ctx.baysAt,
      }).filter(([, v]) => !v).map(([k]) => k);
    });
    if (missing.length) throw new Error(`the city was not finished behind the loading screen: no ${missing.join(', ')}`);
    // What is built from now on would wait here to be drawn, and nothing ever is: 1.5 GB after a few hundred landings.
    await page.evaluate(() => { const { ctx } = window.__game; ctx._prepare.length = 0; ctx.prepare = () => {}; });
    await page.evaluate(`(${quickRays})(window.__game.ctx.THREE); 0`); // 0: what it returns would undo it
    // For the tests that load a city themselves later: run-all.mjs says where to.
    if (process.env.KEEP_BAKED) writeFileSync(process.env.KEEP_BAKED, JSON.stringify(await page.evaluate(() => { const kept = window.__kept; delete window.__kept; delete window.__bake; return kept; })));
    await pack(page); // 0.4 GB, for the tests beside it
    await tidy(page); // of what loading left behind, 0.5 GB
    say('ready', '');
    return { page, browser: context.browser(), context, log, close };
  } catch (e) {
    console.error(readFileSync(log, { encoding: 'utf8', flag: 'a+' }).split('\n').filter((l) => /"type":"(error|warning)"/.test(l)).slice(0, 20).join('\n'));
    await close();
    throw e;
  }
}

/** Features that only change what one sees near the rider: nobody who walks, rides or drives asks what they do in a frame. street-details.js runs on without its tiles: it has the clock of the lights. */
const LOOKS = ['contact', 'perf', 'shops', 'terrain-grass', 'skyline', 'park-beds', 'cemetery-walls', 'pitches', 'playgrounds', 'sky-far-city'];

export async function cityPage({ x = 0, z = 0, t = null, draws = false, looks = true } = {}) {
  let page, context, log, close;
  if (process.env.CITY_PAGE) {
    const given = JSON.parse(process.env.CITY_PAGE), browser = await pw.chromium.connectOverCDP(`http://localhost:${given.debug}`);
    [context] = browser.contexts();
    [page] = context.pages();
    ({ log } = given);
    await pack(page);
    await tidy(page); // of what the test before left behind
    close = async () => {}; // the next test needs it
  } else ({ page, context, log, close } = await load());
  await drawing(page, draws);
  const lines = () => readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const from = lines().length;
  await page.evaluate(({ x, z, t, draws, idle }) => {
    const { ctx, player, land } = window.__game;
    ctx._idle = idle && new Set(idle);
    for (const name of idle ?? []) if (!ctx._owners.includes(name)) throw new Error(`no feature ${name} does anything in a frame: see LOOKS`);
    // What tests that draw have handed to the graphics card takes up to 2 GB of memory here. It never comes back: run-all.mjs gives a page to the tests that draw first.
    const lost = ctx.renderer.getContext().isContextLost();
    if (draws && lost) throw new Error('this page cannot draw any more: a test without draws: true has used it');
    if (!draws && !lost) {
      const gl = ctx.renderer.getContext();
      // Tests read the shapes, and of many only the graphics card has the numbers (src/core/one-copy.js): asked for, they come back and stay.
      ctx.scene.traverse(({ geometry: g }) => { if (g) for (const a of [g.index, ...Object.values(g.attributes)]) void (a?.data ?? a)?.array; });
      ctx.renderer.forceContextLoss();
      gl.readPixels = () => { throw new Error('nothing is drawn on this page: a test that draws says cityPage({ draws: true })'); };
    }
    player.autopilot = null;
    ctx.sky.rain = 0;
    ctx.sky.setTime(t ?? window.__start.time);
    ctx.camera.far = window.__start.far;
    ctx.camera.updateProjectionMatrix();
    player.model.visible = true;
    land(x, z);
  }, { x, z, t, draws, idle: looks ? null : LOOKS });
  /** Everything the page said while the city was loading and since this test began: [{ type, text }]. */
  const said = async () => {
    await pause(200); // the last words may still be on their way
    const all = lines(), ready = all.findIndex((l) => l.type === 'ready');
    return [...all.slice(0, ready), ...all.slice(Math.max(from, ready + 1))];
  };
  return { page, context, said, close, tidy: () => tidy(page), errors: async () => (await said()).filter((l) => l.type === 'error').map((l) => l.text) };
}

// Run by run-all.mjs: loads the city, says where it is, and keeps it until it is stopped.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const debug = Number(process.argv[2]), { log, close } = await load(debug);
  process.on('SIGTERM', async () => { await close(); process.exit(0); });
  console.log(`CITY_PAGE=${JSON.stringify({ debug, log })}`);
}
