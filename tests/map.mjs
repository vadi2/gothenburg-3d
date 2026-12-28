// Test of the map: build must already exist (npm run build). Usage: node tests/map.mjs
// Opens the map from the street and from the air, looks around, and travels by clicking and tapping streets.
// run-all: 133 s
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { gameReady, startUndrawn } from './lib/frames.mjs';

let pw;
try { pw = await import('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => { server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r()); server.on('exit', (c) => j(new Error(`vite preview exited ${c}`))); });
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };

async function open(query, options = {}) {
  const page = await (await browser.newContext({ viewport: { width: 1000, height: 700 }, ...options })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await startUndrawn(page); // drawing the city takes a third of the processor time, and this test only looks at the maps
  await page.goto(`http://localhost:${PORT}/?t=19.25&only=roads,minimap,bike-share,touch-controls&${query}`, { waitUntil: 'commit' });
  await gameReady(page);
  await page.evaluate(() => { window.frames = 0; window.__game.ctx.onUpdate(() => { window.frames++; }); });
  return {
    page, errors,
    state: () => page.evaluate(() => {
      const { ctx, player: p } = window.__game, m = ctx.minimap;
      return { mode: ctx.mode, open: m.full.open, x: p.position.x, z: p.position.z, speed: p.speed, view: { ...m.full.view }, tip: document.querySelector('.map-tip').textContent };
    }),
    /** Screen position of a world point on the open map. */
    spot: (x, z) => page.evaluate(([x, z]) => { const v = window.__game.ctx.minimap.full.view; return [innerWidth / 2 + (x - v.x) * v.px, innerHeight / 2 + (z - v.z) * v.px]; }, [x, z]),
    /** Let time pass and frames be drawn: a busy machine draws only one or two a second. */
    async wait(ms = 400, frames = 4) {
      const from = await page.evaluate(() => window.frames);
      await page.waitForTimeout(ms);
      await page.waitForFunction((n) => window.frames >= n, from + frames, { timeout: 60_000 });
    },
  };
}
const AVENYN = [560, 830]; // on Kungsportsavenyen

async function riding() {
  const { page, errors, state, spot, wait } = await open('ride&x=0&z=0');
  let a = await state();
  await page.keyboard.press('m'); await wait();
  a = await state();
  check('M opens the map where the bike is', a.open && Math.hypot(a.view.x - a.x, a.view.z - a.z) < 2);
  await page.keyboard.down('w'); await wait(600); await page.keyboard.up('w');
  let b = await state();
  check('W moves the map, not the bike', b.view.z < a.view.z && Math.hypot(b.x - a.x, b.z - a.z) < 0.5);
  await page.keyboard.press('0');
  await page.mouse.move(300, 200); await page.mouse.wheel(0, -120); await wait();
  b = await state();
  check('wheel zooms in', b.view.px > a.view.px * 1.2);
  await page.mouse.down(); await page.mouse.move(420, 260, { steps: 4 }); await page.mouse.up(); await wait();
  check('a drag does not travel', (await state()).open);
  for (let i = 0; i < 12; i++) await page.keyboard.press('-');
  await wait();
  // The map goes as far as the real houses do, also those beyond the old edge of the city: x -3973 to 3759, z -2538 to 4141.
  const reach = await page.evaluate(() => { const { x0, z0, cell, cols, rows } = window.__game.ctx.minimap.engine.reach; return [x0, z0, x0 + cols * cell, z0 + rows * cell]; });
  const edges = [await spot(reach[0], reach[1]), await spot(reach[2], reach[3])], far = await Promise.all([[-5800, 6500], [-2400, -3800], [5600, -1200], [3900, 5200]].map((p) => spot(...p)));
  check('zoomed right out, the whole city is centred', Math.abs(edges[0][0] + edges[1][0] - 1000) < 2 && Math.abs(edges[0][1] + edges[1][1] - 700) < 2, JSON.stringify(edges.map((e) => e.map(Math.round))));
  check('and what was built beyond its old edge is on it', far.every(([x, y]) => x > 0 && x < 1000 && y > 0 && y < 700), JSON.stringify(far.map((p) => p.map(Math.round))));
  // By the commonest colour of the 13 by 13 pixels round each (a letter of a name can lie on the spot itself), once the tiles are there: plain paper, the river's mouth, the woods of Änggårdsbergen in the city and those east of Delsjön.
  const colour = (x, z) => page.evaluate(([x, z]) => {
    const v = window.__game.ctx.minimap.full.view, c = document.querySelector('#map-view canvas'), d = c.width / innerWidth;
    const { data } = c.getContext('2d').getImageData((innerWidth / 2 + (x - v.x) * v.px) * d - 6, (innerHeight / 2 + (z - v.z) * v.px) * d - 6, 13, 13), seen = new Map();
    for (let i = 0; i < data.length; i += 4) { const k = data.slice(i, i + 3).join(); seen.set(k, (seen.get(k) ?? 0) + 1); }
    return [...seen].reduce((a, b) => (b[1] > a[1] ? b : a))[0].split(',').map(Number);
  }, [x, z]);
  const is = { paper: ([r, g, b]) => r === 201 && g === 197 && b === 188, water: ([r, , b]) => b > r + 40, wood: ([r, g, b]) => g > r + 8 && g > b + 25, land: ([r, g, b]) => r > g && g > b && r > 225 };
  // Real houses come to one empty place after another, so the map says where there is still none: the square nearest to its middle that is 800 m or more from all of them, so that those beside it are paper too (GONE in full-map.js: 7).
  const bare = await page.evaluate(() => {
    const { x0, z0, cell, cols, rows, far } = window.__game.ctx.minimap.engine.reach, off = (i) => Math.hypot(i % cols - cols / 2, Math.floor(i / cols) - rows / 2);
    let best = -1;
    far.forEach((d, i) => { if (d >= 8 && (best < 0 || off(i) < off(best))) best = i; });
    return [x0 + (best % cols + 0.5) * cell, z0 + (Math.floor(best / cols) + 0.5) * cell];
  });
  for (const [name, x, z, what] of [[`nothing real stands, ${bare},`, ...bare, 'paper'], ['the river meets the sea', -4600, 2100, 'water'], ['there is a wood in the city', -300, 3500, 'wood'], ['there is one beyond it', -500, 4500, 'wood'], ['there are homes far out', -5300, 5400, 'land']]) {
    let c;
    for (let i = 0; i < 60 && !is[what](c = await colour(x, z)); i++) await wait(500);
    check(`where ${name} the map shows ${what}`, is[what](c), c.join());
  }
  // Zooming shows no blurred squares that then turn sharp one by one: what the next step needs is there before it, and what was just seen is kept.
  await page.evaluate(() => {
    const { engine } = window.__game.ctx.minimap, { draw } = engine;
    window.whole = []; engine.draw = (...a) => { const all = draw(...a); if (a[0].canvas.closest('#map-view')) window.whole.push(all); return all; };
  });
  const zoomed = {}, calm = () => page.waitForFunction(() => { // whole, and all it fetches for the next step has come
    const n = window.whole.length, still = window.whole.at(-1) && n === window.before; window.before = n; return still;
  }, null, { polling: 1500, timeout: 60_000 }).then(() => true, () => false);
  await page.evaluate(() => { window.__game.ctx.minimap.full.view.px = 0.8; }); // where single houses can be told apart
  await page.keyboard.press('0');
  check('after a look at the whole city it comes to rest up close', await calm(), await page.evaluate(() => `drawn ${window.whole.length} times, ${window.whole.filter((all) => !all).length} with tiles missing`));
  for (const [i, key] of ['=', '=', '=', '-', '-', '-', '-', '=', '='].entries()) {
    await page.evaluate(() => { window.whole = []; window.before = null; });
    await page.keyboard.press(key); await calm();
    zoomed[`${i + 1}${key === '=' ? '+' : '-'}`] = await page.evaluate(() => window.whole.filter((all) => !all).length);
  }
  check('zooming in and out, the map is whole at once', Object.values(zoomed).every((n) => n < 3), JSON.stringify(zoomed));
  await page.keyboard.press('Escape'); await wait();
  check('Escape closes it', !(await state()).open);

  await page.locator('#map-open').click(); await wait();
  check('the word at the bottom opens it', (await state()).open);
  await page.keyboard.press('0'); await page.keyboard.press('-'); await page.keyboard.press('-'); await page.keyboard.press('-'); // Avenyn on screen
  const p = await spot(...AVENYN);
  await page.mouse.move(...p); await wait();
  check('names the street under the mouse', /Kungsportsavenyen/.test((await state()).tip), (await state()).tip);
  await page.mouse.click(...p); await wait();
  b = await state();
  check('a click rides there', !b.open && b.mode === 'ride' && Math.hypot(b.x - AVENYN[0], b.z - AVENYN[1]) < 30, `${b.x.toFixed()},${b.z.toFixed()}`);

  // Streets beyond the old edge that only the picture of the land around knows (T50): one with no real street near, and one with a real one 65 to 140 m away, to which the bike went at first.
  const outer = await page.evaluate(() => {
    const { minimap: { engine }, nearestRoad } = window.__game.ctx, found = [null, null], { x0, z0, cell, cols, far } = engine.reach;
    for (let x = -5800; x < 5800; x += 50) for (let z = -5000; z < 6300; z += 50) {
      const hit = engine.nearestFar(x, z, 20), d = hit && (nearestRoad(hit.x, hit.z, 420)?.dist ?? 999);
      if (!hit || far[Math.floor((hit.z - z0) / cell) * cols + Math.floor((hit.x - x0) / cell)] > 2) continue; // not where the map fades out
      if (d > 420) found[0] ??= [hit.x, hit.z];
      if (d > 65 && d < 140) found[1] ??= [hit.x, hit.z];
    }
    return found;
  });
  check('there are streets beyond the old edge to ride to', outer.every(Boolean), JSON.stringify(outer));
  for (const to of outer.filter(Boolean)) {
    await page.waitForFunction(() => !window.__game.ctx.covered && window.__game.ctx.mode === 'ride');
    await page.keyboard.press('m');
    await page.evaluate(([x, z]) => { const { view } = window.__game.ctx.minimap.full; view.x = x; view.z = z; view.px = 0.6; }, to);
    await page.mouse.move(501, 351); await wait();
    check('there the map says that one can ride too', /^Ride/.test((await state()).tip), (await state()).tip);
    // A click while an earlier landing is still being prepared is lost: click until the bike is there.
    const there = () => page.evaluate(([x, z]) => { const { x: a, z: b } = window.__game.player.position; return Math.hypot(a - x, b - z) < 40; }, to);
    for (let i = 0; i < 20 && !await there(); i++) {
      if (!(await state()).open) await page.keyboard.press('m');
      await page.evaluate(([x, z]) => { const { view } = window.__game.ctx.minimap.full; view.x = x; view.z = z; view.px = 0.6; }, to);
      await wait(); await page.mouse.click(500, 350); await wait(1000);
    }
    b = await state();
    check('and a click rides there', !b.open && await there(), `${b.x.toFixed()},${b.z.toFixed()} for ${to.map(Math.round)}`);
  }

  // After dark the map turns dark, so it does not outshine the street.
  const light = () => page.evaluate(() => {
    const c = document.querySelector('#map-view canvas'), d = c.getContext('2d').getImageData(c.width * 0.25, c.height * 0.25, c.width / 2, c.height / 2).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2];
    return Math.round(sum / (d.length / 4) / 3);
  });
  const at = async (hour) => { await page.evaluate((h) => window.__game.ctx.sky.setTime(h), hour); await wait(1500, 10); await page.keyboard.press('m'); await wait(1500, 10); const l = await light(); await page.keyboard.press('m'); return l; };
  const day = await at(12), night = await at(23), again = await at(12);
  check('the map is dark at night', night < 90, night);
  check('and light by day, also after a night', day > 160 && again > 160, `${day} ${again}`);
  check('no errors (ride)', !errors.length, errors.join('; '));
}

async function flying() {
  const { page, errors, state, spot, wait } = await open('');
  await page.keyboard.press('m'); await wait();
  await page.mouse.click(...await spot(-300, -1000).then(([x, y]) => [Math.max(5, x), Math.max(5, y)]));
  await wait(300);
  check('a click on the river goes nowhere', (await state()).open, (await state()).tip);
  await page.mouse.click(...await spot(...AVENYN));
  await page.waitForFunction(() => window.__game.ctx.mode === 'ride', null, { timeout: 90_000 }); // about 40 frames, however slow they are
  const a = await state();
  check('from the air it swoops down to the street', Math.hypot(a.x - AVENYN[0], a.z - AVENYN[1]) < 30);
  check('no errors (fly)', !errors.length, errors.join('; '));
}

async function touching() {
  const { page, errors, state, spot, wait } = await open('ride&x=0&z=0', { viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });
  await page.locator('#map-open').tap(); await wait();
  check('a tap on the word opens it', (await state()).open);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  const a = await state();
  await touch('touchStart', [150, 400], [240, 400]); await touch('touchMove', [105, 400], [285, 400]); await touch('touchEnd'); await wait();
  const b = await state();
  check('pinch zooms in 2x and stays put', b.open && Math.abs(b.view.px / a.view.px - 2) < 0.1, (b.view.px / a.view.px).toFixed(2));
  await page.locator('#map-view [data-do=in]').tap(); await wait();
  const c = await state(), at = () => page.evaluate(() => window.__game.player.position.toArray().map(Math.round).join());
  check('the button zooms in, and the map stays open', c.open && c.view.px > b.view.px * 1.2, `${b.view.px} to ${c.view.px}`);
  const stood = await at();
  await page.locator('#map-view [data-do=close]').tap(); await wait();
  check('the cross closes it, and nobody has moved', !(await state()).open && await at() === stood, `${stood} to ${await at()}`);
  await page.locator('#map-open').tap(); await wait();
  const [x, y] = await spot(120, 60);
  await page.touchscreen.tap(x, y); await wait();
  check('a tap rides there', !(await state()).open);
  check('no errors (touch)', !errors.length, errors.join('; '));
}

// One after the other: three cities at once starve each other of processor time.
for (const visit of [riding, flying, touching]) {
  try { await visit(); } catch (e) { console.error(e); failed++; }
  for (const c of browser.contexts()) await c.close();
}
await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
