// The whole city in one page, finished and undrawn, for tests that step the game themselves. Loading it and letting it place its
// trees, posts, kerbs and parked cars takes longer than most of those tests do, so run-all.mjs keeps such a page open and hands it from
// one test to the next (CITY_PAGE). Run on its own, a test loads its own page here: the same way, so the result is the same.
//
//   const city = await cityPage({ x: 1548, z: -808, t: 17 });   // where the bike starts; t: time of day, or the game's own
//   await city.page.evaluate(...);                              // no frames are drawn: step the game with ctx._update(dt)
//   errors.push(...await city.errors());                        // what the page complained about, loading included
//   await city.close();
//
// Leave the page as you found it: put back functions you replace, and switch hurry() off again.
import { spawn, execSync } from 'node:child_process';
import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hurry } from './frames.mjs';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });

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
    await page.goto(`http://localhost:${port}/?ride&x=0&z=0&t=19.25`);
    await page.waitForFunction(() => window.__game?.ready, null, { timeout: 180_000, polling: 200 });
    await hurry(page, true);
    const missing = await page.evaluate(async () => {
      const { ctx } = window.__game, start = Date.now();
      window.__start = { time: ctx.sky.time, far: ctx.camera.far };
      // Everything is placed bit by bit: go on until all of it is there and nothing new has arrived for a while.
      const waiting = () => Object.entries({
        trees: ctx.trees, lamps: ctx.lampHeads, shops: ctx.shops, 'parked cars': ctx.stats.parked, streets: ctx.stats.streetProps, 'door things': ctx.stats.doorThings,
        traffic: ctx.traffic?.network, platforms: ctx.platforms, 'tram stops': ctx.crowd?.stops.length, bays: ctx.baysAt,
      }).filter(([, v]) => !v).map(([k]) => k);
      for (let quiet = 0, seen = 0; quiet < 300 || waiting().length;) {
        ctx._update(0.05);
        const n = ctx.posts.length;
        if (n !== seen) { seen = n; quiet = 0; } else quiet++;
        await new Promise((r) => { setTimeout(r, 0); });
        if (Date.now() - start > 180_000) break;
      }
      return waiting();
    });
    await hurry(page, false);
    if (missing.length) throw new Error(`the city was not finished after 180 s: no ${missing.join(', ')}`);
    say('ready', '');
    return { page, browser: context.browser(), context, log, close };
  } catch (e) {
    console.error(readFileSync(log, { encoding: 'utf8', flag: 'a+' }).split('\n').filter((l) => /"type":"(error|warning)"/.test(l)).slice(0, 20).join('\n'));
    await close();
    throw e;
  }
}

export async function cityPage({ x = 0, z = 0, t = null } = {}) {
  let page, context, log, close;
  if (process.env.CITY_PAGE) {
    const given = JSON.parse(process.env.CITY_PAGE), browser = await pw.chromium.connectOverCDP(`http://localhost:${given.debug}`);
    [context] = browser.contexts();
    [page] = context.pages();
    ({ log } = given);
    close = async () => {}; // the next test needs it
  } else ({ page, context, log, close } = await load());
  const lines = () => readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const from = lines().length;
  await page.evaluate(({ x, z, t }) => {
    const { ctx, player, land } = window.__game;
    player.autopilot = null;
    ctx.sky.rain = 0;
    ctx.sky.setTime(t ?? window.__start.time);
    ctx.camera.far = window.__start.far;
    ctx.camera.updateProjectionMatrix();
    player.model.visible = true;
    land(x, z);
  }, { x, z, t });
  /** Everything the page said while the city was loading and since this test began: [{ type, text }]. */
  const said = async () => {
    await pause(200); // the last words may still be on their way
    const all = lines(), ready = all.findIndex((l) => l.type === 'ready');
    return [...all.slice(0, ready), ...all.slice(Math.max(from, ready + 1))];
  };
  return { page, context, said, close, errors: async () => (await said()).filter((l) => l.type === 'error').map((l) => l.text) };
}

// Run by run-all.mjs: loads the city, says where it is, and keeps it until it is stopped.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const debug = Number(process.argv[2]), { log, close } = await load(debug);
  process.on('SIGTERM', async () => { await close(); process.exit(0); });
  console.log(`CITY_PAGE=${JSON.stringify({ debug, log })}`);
}
