// What can go wrong while the game loads (src/core/loading.js, src/ui/loading-screen.js): a file that never comes, or a feature that fails, does not
// stop the game, and a missing city says so. When all goes well: loading.mjs. Build first (npm run build). Usage: node tests/loading-faults.mjs [outDir]
// run-all: 150 s, 3 GB
import { gameReady } from './lib/frames.mjs';
import { check, finish, open, out, shown } from './lib/loading-page.mjs';

// ---------- What goes wrong. Few features, and a clock that runs ten times as fast while the page has nothing to do: 30 s of silence take 3 s.
// Not while it works: a slow machine would seem to take minutes for a step, and the game would rightly give up more than the test wants. For the same
// reason only while all that the game waits for is `never`: the worker that makes the ground may be busy for seconds.
const FEW = 'environment,terrain,roads,sky-ridges';
const fast = (p, ...never) => p.addInitScript((never) => {
  const now = performance.now.bind(performance);
  let ahead = 0, last = now(), done = 0;
  performance.now = () => now() + ahead;
  setInterval(() => { // late after a long step, which counts for no more than the 100 ms that were asked for
    const loading = window.__game?.ctx.loading, work = loading?.work ?? 0, left = loading?.waiting() ?? []; // work, ms: the steps between which the page takes a breath
    if (left.length && left.every((name) => never.includes(name))) ahead += 9 * Math.max(0, Math.min(now() - last, 100) - (work - done));
    last = now(); done = work;
  }, 100);
}, never);
{
  const { page, errors, said } = await open(`?t=13&only=${FEW},buildings`, async (p) => { await fast(p, 'roofs.bin', 'roofs.json'); await p.route('**/data/roofs.bin', () => {}); await p.route('**/data/roofs.json', () => {}); });
  await gameReady(page);
  check('a file that never comes does not keep the game from starting', !(await shown(page)) && !errors.length, errors.join());
  const [houses, faults] = await page.evaluate(() => [window.__game.ctx.buildings?.data.length, window.__game.errors.join()]); // faults: also a worker that was given up
  check('and houses without roof colours are still there', houses > 1000 && !faults, faults);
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
    await fast(p, 'stuck');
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
    await fast(p, 'one', 'two', 'slow');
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
  // Only what yards and graves wait for: all of the city took twice as long, and three times the memory. Are none laid out here, but in the city there are?
  // Then they wait for something else now, too: add its feature. (The game goes on without them, as nobody is at work on what they wait for.)
  const HELD = 1200, NEEDED = 'environment,terrain,terrain-yards,terrain-undergrowth,buildings,roads,landuse,furniture,trees,posts,doorsteps,playgrounds,park-hedges,cemetery-walls,yards,cemeteries,traffic,street-details,catenary,hung-lamps';
  const { page, said, errors: thrown } = await open(`?ride&x=1900&z=3400&t=13&only=${NEEDED}`, async (p) => {
    await p.route(/data\/(bedrock|cemetery-hedges)\./, (r) => r.abort());
    // And the parked cars come late: HELD rounds after all that they wait for.
    await p.addInitScript((held) => {
      let game;
      Object.defineProperty(window, '__game', { get: () => game, set(g) {
        game = g;
        const { ctx } = g, done = { yards: () => ctx.terrain?.yards, playgrounds: () => ctx.stats.playgrounds, boulders: () => ctx.terrain?.boulders };
        let rounds = 0;
        window.__early = [];
        ctx.baysComing = true; // parking-bays.js says so, which is not here
        ctx.waitFor('bays', () => ctx.baysComing);
        ctx.onUpdate(() => {
          if (ctx.stats.streetProps && ctx.baysComing) { ctx.loading.stir(); ctx.baysComing = ++rounds < held; } // stir: however long these rounds take
          if (!ctx.stats.parked) for (const name in done) if (done[name]() && !window.__early.includes(name)) window.__early.push(name);
        });
      } });
    }, HELD);
  });
  await gameReady(page);
  const { yards, graves, errors } = await page.evaluate(() => ({ yards: window.__game.ctx.stats.yards, graves: window.__game.ctx.stats.graves, errors: window.__game.errors }));
  check('two small files are missing: the yards and graves are laid out without them, and at once', yards?.rows > 1000 && !yards.rock && graves?.graves > 1000 && !graves.hedges && !errors.length && !thrown.length && !said.some((t) => t.includes('started without waiting')), JSON.stringify([yards, graves, errors, thrown]));
  const { early, parked, boulders } = await page.evaluate(() => ({ early: window.__early, parked: window.__game.ctx.stats.parked, boulders: window.__game.ctx.terrain.boulders?.length }));
  check('goods, playgrounds and boulders wait for the parked cars, however late those come', parked > 1000 && boulders > 100 && !early.length, JSON.stringify([parked, boulders, early]));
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
await finish();
