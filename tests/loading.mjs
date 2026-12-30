// The loading screen (src/core/loading.js, src/ui/loading-screen.js): it goes when all of the city is there, and not before; nothing
// arrives afterwards. Then the first ride and the pictures of smoke.mjs, on the same page. What can go wrong while loading: loading-faults.mjs.
// Build first (npm run build). Usage: node tests/loading.mjs [outDir]
// run-all: 190 s, 7.5 GB
import { firstRide } from './lib/first-ride.mjs';
import { gameReady } from './lib/frames.mjs';
import { check, finish, open, out, shown } from './lib/loading-page.mjs';

const WATCH = 20; // s after the screen has gone

// ---------- The whole city, with its clock running.
const { page, errors, requests, said, complaints } = await open('', (p) => p.addInitScript(() => {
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
const { ready, built } = await page.evaluate(() => window.__game.ctx.timings);
console.log(`Ready after ${Math.round(ready / 1000)} s, features built after ${Math.round(built / 1000)} s`);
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
  sky.setTime(time); // and from here on the clock stands still: while it runs, reflections of the sky are drawn again and again, and on a busy machine each frame waited up to 1.5 s for them (GitHub, 30 December: 5 minutes for one place)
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
// The same as smoke.mjs, which would load the whole city once more for it.
await page.setViewportSize({ width: 1280, height: 720 });
await page.evaluate(() => window.__game.land(0, 0));
const ride = await firstRide(page, out);
check('one can ride and fly over the city, without an error', !ride.errors.length && !errors.length && !complaints.length, JSON.stringify({ ...ride, complaints }));
await finish();
