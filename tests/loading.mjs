// The loading screen (src/core/loading.js, src/ui/loading-screen.js): it goes when all of the city is there, and not before; nothing
// arrives afterwards. A file that never comes does not stop the game, and a missing city says so. Build first (npm run build).
// Usage: node tests/loading.mjs [outDir] [--part=1/2]
// --part=1/2 is the whole city and what happens after the screen has gone, --part=2/2 all that can go wrong; run-all.mjs runs both.
// run-all: 175 s, 7.5 GB
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { featuresFor } from './lib/features.mjs';
import { gameReady, paceFrames, startUndrawn } from './lib/frames.mjs';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const part = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7).split('/')[0] ?? 0); // 0: everything
const out = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'test-results';
mkdirSync(out, { recursive: true });
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };
const WATCH = 20; // s after the screen has gone

async function open(query, before) {
  const page = await (await browser.newContext({ viewport: { width: 480, height: 270 } })).newPage(), errors = [], requests = [], said = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => said.push(m.text()));
  page.on('request', (r) => { if (r.url().startsWith('http')) requests.push(new URL(r.url()).pathname); });
  await paceFrames(page);
  await startUndrawn(page);
  await before?.(page);
  await page.goto(`http://localhost:${PORT}/${query}`, { timeout: 900_000 }); // the whole page: some look at the loading screen at once
  return { page, errors, requests, said };
}
const shown = (page) => page.evaluate(() => getComputedStyle(document.getElementById('loading')).opacity !== '0' && !document.getElementById('loading').classList.contains('done'));

// ---------- The whole city, with its clock running.
if (part !== 2) {
  const { page, errors, requests, said } = await open('', (p) => p.addInitScript(() => {
    window.__bar = [];
    addEventListener('DOMContentLoaded', () => {
      const track = document.querySelector('#loading .bar');
      new MutationObserver(() => window.__bar.push(Number(track.getAttribute('aria-valuenow')))).observe(track, { attributes: true });
    });
  }));
  await page.waitForFunction(() => window.__bar.at(-1) > 25, null, { timeout: 120_000 });
  await page.screenshot({ path: `${out}/loading.png` });
  check('the screen is up while the city is built', await shown(page) && !(await page.evaluate(() => window.__game.ready)));
  await page.evaluate(() => { // counts the pictures drawn onto the canvas itself, but for the last two, which try out how the game looks
    const { renderer, timings } = window.__game.ctx, { render } = renderer;
    window.__onCanvas = 0;
    renderer.render = function (...rest) { if (!this.getRenderTarget() && timings.tidy === undefined) window.__onCanvas++; return render.apply(this, rest); };
  });
  await gameReady(page);
  const bar = await page.evaluate(() => window.__bar);
  check('the bar never goes back and gets to the end', bar.every((v, i) => !i || v >= bar[i - 1]) && bar.at(-1) === 100, [...new Set(bar)].join(' '));
  const largest = Math.max(...bar.map((v, i) => v - (bar[i - 1] ?? 0)));
  check('and moves in small steps', largest <= 20, String(largest));
  check('it waited for everything', !said.some((t) => t.includes('started without waiting')), said.filter((t) => t.startsWith('[loading]')).join(' | '));
  const onCanvas = await page.evaluate(() => window.__onCanvas);
  check('nothing was drawn onto the canvas behind the screen: the browser would show each of these pictures, and loading would wait for that', !onCanvas, String(onCanvas));
  const asked = requests.length;
  const after = await page.evaluate(async (seconds) => {
    const { ctx } = window.__game, { scene, spare } = ctx, known = new Set(), late = new Map(), built = { ms: 0 }, frames = [];
    const look = (fn) => scene.traverse((o) => { if (o.isMesh && !known.has(o)) { known.add(o); fn(o); } });
    look(() => {});
    ctx.spare = (step, weight) => { const t = performance.now(), done = spare(step, weight); built.ms += performance.now() - t; return done; };
    const update = ctx._update;
    ctx._update = (dt) => { const t = performance.now(); update(dt); frames.push(performance.now() - t); };
    for (let s = 0; s < seconds; s++) {
      await new Promise((r) => { setTimeout(r, 1000); });
      look((o) => { const n = o.name || o.parent?.name || o.material?.name || 'a mesh without a name'; late.set(n, (late.get(n) ?? 0) + 1); });
    }
    Object.assign(ctx, { spare, _update: update });
    frames.sort((a, b) => a - b);
    return { late: [...late], built: Math.round(built.ms), frames: frames.length, middle: frames[frames.length >> 1], longest: frames.at(-3), waiting: ctx.loading.waiting() };
  }, WATCH);
  const files = requests.slice(asked);
  const [tidied, how] = await page.evaluate(() => [window.__game.ctx.stats.tidied, window.__game.ctx.loading.tidying]);
  check('what building the city left behind was cleared up behind the screen', tidied === true, `${tidied} ${JSON.stringify(how)}`); // or it stutters in the first seconds
  check(`no file is fetched in the ${WATCH} s after it`, !files.length, files.join(' '));
  check('no mesh is built', !after.late.length, JSON.stringify(after.late));
  check('no building steps are left', after.built < 200 && !after.waiting.length, `${after.built} ms ${after.waiting}`);
  // Two may be the machine's fault.
  check('no frame is far longer than the others', after.longest < Math.max(60, 6 * after.middle), `${after.frames} frames, the middle one ${after.middle.toFixed(1)} ms, the third longest ${after.longest.toFixed(1)} ms`);
  // The lamps come on less than a minute after the start. All that shines then is there already, too.
  const dusk = await page.evaluate(async () => {
    const { ctx } = window.__game, { scene, spare, sky } = ctx, known = new Set(), late = [];
    let built = 0;
    const there = [ctx.stats.quayLamps > 0, ctx.stats.shoreLights > 0, !!scene.getObjectByName('bike-lamp')]; // these are built in one go
    scene.traverse((o) => known.add(o));
    ctx.spare = (step, weight) => { const t = performance.now(), done = spare(step, weight); built += performance.now() - t; return done; };
    const lamps = sky.lamps, time = sky.time;
    sky.setTime(20.7); sky.run(true);
    await new Promise((r) => { setTimeout(r, 5000); });
    ctx.spare = spare;
    scene.traverse((o) => { if (o.isMesh && !known.has(o)) late.push(o.name || o.parent?.name); });
    const lit = [lamps, sky.lamps].map((v) => +v.toFixed(2));
    sky.setTime(time); sky.run(true);
    return { lit, there, built: Math.round(built), late };
  });
  check('nothing is built when the lamps come on', dusk.lit[0] < 0.05 && dusk.lit[1] > 0.3 && dusk.there.every(Boolean) && dusk.built < 50 && !dusk.late.length, JSON.stringify(dusk));
  /** Off to a place on the map. What it took in building steps before one sees it, and in the first frames after the wait. */
  const go = (to) => page.evaluate(async (to) => {
    const { ctx } = window.__game, { spare } = ctx, wait = () => new Promise((r) => { setTimeout(r, 5); }), t = performance.now();
    let before = 0, after = 0;
    ctx.spare = (step, weight) => { const s = performance.now(), done = spare(step, weight); if (ctx.loading.active) before += performance.now() - s; else after += performance.now() - s; return done; };
    const [x, z] = to ?? [ctx.fly.target.x, ctx.fly.target.z];
    ctx.land(x, z, true);
    const waited = ctx.loading.active;
    while (ctx.loading.active) await wait();
    const took = performance.now() - t;
    for (let k = 0; k < 200; k++) await wait();
    ctx.spare = spare;
    return { waited, took: Math.round(took), before: Math.round(before), after: Math.round(after), mode: ctx.mode, there: Math.hypot(ctx.player.position.x - x, ctx.player.position.z - z) < 200 };
  }, to);
  const usual = await go();
  check('where most will land all is there already', usual.there && usual.before + usual.after < 200, JSON.stringify(usual));
  const jump = await go([-2300, 2100]);
  check('a far place is built before one stands there', jump.waited && jump.there && jump.mode === 'ride' && jump.before > 20 && (jump.after < jump.before || jump.took > 3900), JSON.stringify(jump));
  check('no errors', !errors.length, errors.join('\n'));
  await page.context().close();
}

// ---------- What goes wrong. Few features, and a clock that runs ten times as fast while the page has nothing to do: 30 s of silence take 3 s.
// Not while it works: a slow machine would seem to take minutes for a step, and the game would rightly give up more than the test wants.
if (part !== 1) {
  const FEW = 'environment,terrain,roads,sky-ridges';
  const fast = (p) => p.addInitScript(() => {
    const now = performance.now.bind(performance);
    let ahead = 0, last = now(), done = 0;
    performance.now = () => now() + ahead;
    setInterval(() => { // late after a long step, which counts for no more than the 100 ms that were asked for
      const work = window.__game?.ctx.loading.work ?? 0; // ms: the steps between which the page takes a breath
      ahead += 9 * Math.max(0, Math.min(now() - last, 100) - (work - done));
      last = now(); done = work;
    }, 100);
  });
  {
    const { page, errors, said } = await open(`?t=13&only=${FEW},buildings`, async (p) => { await fast(p); await p.route('**/data/roofs.bin', () => {}); await p.route('**/data/roofs.json', () => {}); });
    await gameReady(page);
    check('a file that never comes does not keep the game from starting', !(await shown(page)) && !errors.length, errors.join());
    check('and houses without roof colours are still there', await page.evaluate(() => window.__game.ctx.buildings?.data.length > 1000));
    check('and the console says which', said.some((t) => /roofs\.(bin|json)/.test(t)), said.filter((t) => /loading|roofs/.test(t)).join(' | '));
    await page.context().close();
  }
  {
    const { page, errors } = await open(`?t=13&only=${FEW}`, (p) => p.addInitScript(() => {
      let game;
      Object.defineProperty(window, '__game', { get: () => game, set(g) { game = g; g.ctx.onUpdate(() => { throw new Error('on purpose'); }); g.ctx.onUpdate(() => { window.__later = (window.__later ?? 0) + 1; }); } });
    }));
    await gameReady(page);
    check('a feature that fails in every frame does not keep the game from starting', !(await shown(page)));
    const turns = () => page.evaluate(() => [window.__later, window.__game.ctx.renderer.info.render.frame]), was = await turns();
    await page.waitForFunction(([later, drawn]) => window.__later > later + 1 && window.__game.ctx.renderer.info.render.frame > drawn + 1, was, { timeout: 60_000 }).catch(() => {}); // the check says it
    const now = await turns();
    check('nor stops the picture or the features after it', now.every((v, i) => v > was[i] + 1), `${was} -> ${now}`);
    check('and is reported, once', errors.length === 1 && /on purpose/.test(errors[0]), errors.join());
    await page.context().close();
  }
  {
    const { page, said } = await open(`?t=13&only=${FEW}`, async (p) => {
      await fast(p);
      await p.addInitScript(() => {
        let game;
        Object.defineProperty(window, '__game', { get: () => game, set(g) {
          game = g;
          let late = true;
          g.ctx.onUpdate(() => { if (!g.ctx.timings.built || !late) return; late = false; g.ctx.background('stuck', new Promise(() => {})); g.ctx.background('spoilt', Promise.reject(new Error('on purpose'))); });
        } });
      });
    });
    await gameReady(page);
    const gone = said.filter((t) => t.includes('started without waiting'));
    check('what never gets done is waited for once, and named', gone.length === 1 && gone[0].endsWith(': stuck'), gone.join(' | '));
    const late = await page.evaluate(() => window.__game.errors.join());
    check('what fails late is reported', late === 'spoilt: on purpose', late);
    await page.context().close();
  }
  {
    // Two workers that never answer, started before the features are built, and one that takes its time after them.
    const { page, said } = await open(`?t=13&only=${FEW}`, async (p) => {
      await fast(p);
      await p.addInitScript(() => {
        let game;
        Object.defineProperty(window, '__game', { get: () => game, set(g) {
          game = g;
          const { errors } = g, push = errors.push;
          window.__told = []; // when
          errors.push = (e) => { if (window.__told.push(performance.now()) === 1) fetch('/data/meta.json'); return push.call(errors, e); }; // something else moves just then, as may happen on a slow machine
          for (const n of ['one', 'two']) g.ctx.background(n, new Promise(() => {}));
          g.ctx.background('slow', new Promise((r) => { setTimeout(r, 3000); }).then(() => { window.__slow = true; }));
        } });
      });
    });
    await gameReady(page);
    const { errors, slow, told, background } = await page.evaluate(() => ({ errors: window.__game.errors, slow: window.__slow, told: window.__told, background: window.__game.ctx.timings.background }));
    const apart = told[1] - told[0]; // 10 s of silence, and the game looks once a second, 10 s by this clock: 20 as a rule. One after the other it would be a minute of silence each, so 60 at least
    check('early work that never gets done is given up once, together, and nothing else with it', errors.length === 2 && slow && apart < 45_000 && background < 200_000 && !said.some((t) => t.includes('started without waiting')), JSON.stringify([errors, slow, Math.round(apart), background, said.filter((t) => t.startsWith('[loading]'))]));
    await page.context().close();
  }
  {
    // All but large things that yards and graves can do without: the whole city would take a minute longer.
    const apart = /^(people|cyclists|outskirts|landmarks-.*|tunnel-mouths|boats|audio|shops|rya-.*|savenas-.*|eastern-estates|far-yards|kviberg-barracks|beyond-rails|terrain-(tall-)?grass|terrain-undergrowth)$/;
    const { page, said, errors: thrown } = await open(`?ride&x=1900&z=3400&t=13&only=${featuresFor((name) => !apart.test(name))}`, (p) => p.route(/data\/(bedrock|cemetery-hedges)\./, (r) => r.abort()));
    await gameReady(page);
    const { yards, graves, errors } = await page.evaluate(() => ({ yards: window.__game.ctx.stats.yards, graves: window.__game.ctx.stats.graves, errors: window.__game.errors }));
    check('two small files are missing: the yards and graves are laid out without them, and at once', yards?.rows > 1000 && !yards.rock && graves?.graves > 1000 && !graves.hedges && !errors.length && !thrown.length && !said.some((t) => t.includes('started without waiting')), JSON.stringify([yards, graves, errors, thrown]));
    await page.context().close();
  }
  for (const [what, spoil] of [
    ['the game\'s script does not arrive', (p) => p.route('**/assets/index-*.js', (r) => r.abort())],
    ['something fails before the features are built', (p) => p.addInitScript(() => { let game; Object.defineProperty(window, '__game', { get: () => game, set(g) { game = g; Object.defineProperty(g.ctx, 'scene', { get() { throw new Error('on purpose'); } }); } }); })],
  ]) {
    const { page } = await open(`?t=13&only=${FEW}`, spoil);
    const told = await page.getByRole('button', { name: 'Try again' }).waitFor({ timeout: 60_000 }).then(() => true, () => false);
    check(`${what}: a message and another try`, told);
    await page.context().close();
  }
  {
    let broken = true;
    const { page } = await open(`?t=13&only=${FEW}`, (p) => p.route('**/data/roads.*', (r) => (broken ? r.abort() : r.continue())));
    const again = page.getByRole('button', { name: 'Try again' });
    await again.waitFor({ timeout: 60_000 });
    check('without streets there is no game, but a message', await shown(page) && /could not be loaded/.test(await page.locator('#loading').innerText()));
    await page.screenshot({ path: `${out}/failed.png` });
    broken = false;
    await again.click();
    await gameReady(page);
    check('and trying again helps', !(await shown(page)));
    await page.context().close();
  }
}

await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
