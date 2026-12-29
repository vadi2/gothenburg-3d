// "About this building" (src/features/histories.js, src/ui/histories.js), with two texts of its own: off by default and nothing fetched; a click on the building or its sign opens
// the card, any other house nothing, and the click on a street still lands. With mouse, keys and on a phone. The real texts: histories-city.mjs. Build first (npm run build).
// Usage: node tests/histories.mjs [outDir]
// run-all: 60 s, 4 GB
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gameReady, paceFrames, startUndrawn } from './lib/frames.mjs';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${ok ? '' : detail}`); if (!ok) failed++; };
const same = (name, got, want) => check(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

const EVIL = 'Huset <img src=x onerror="window.hacked=1">';
const story = (id, name, at) => ({ id, name, at: [at], years: '1700', en: `The story of ${id}.`, sv: `Historien om ${id}.`, sources: [{ title: `Source of ${id}`, url: `https://example.com/${id}` }] });

/** Two houses with a text and one without, chosen in the page: { mine, other, plain } as [x, z]. */
async function visit({ status = 200, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...options }), page = await context.newPage(), errors = [], asked = [], linked = [], answer = { status, histories: [] };
  page.on('pageerror', (e) => errors.push(String(e)));
  await context.route('**/history-links.json', (route) => { linked.push(1); return route.fulfill({ status, json: { links: [{ en: ['story'], url: { en: 'https://example.com/story' } }] } }); });
  await context.route('**/histories.json', (route) => { asked.push(1); return route.fulfill({ status: answer.status, json: { histories: answer.histories } }); });
  await paceFrames(page);
  await startUndrawn(page);
  await page.goto(`http://localhost:${PORT}/?t=14&lang=en&only=roads,buildings,histories,touch-controls,look-around,map-gestures,minimap,audio,sky`, { waitUntil: 'commit' });
  await gameReady(page);
  // Three houses with four corners, far enough from each other that nothing meant for one meets the next.
  const houses = await page.evaluate(async () => {
    const { ctx } = window.__game, found = [], middle = ({ r: [ring] }) => { let x = 0, z = 0; for (let i = 0; i < ring.length; i += 2) { x += ring[i]; z -= ring[i + 1]; } return [x / ring.length / 5, z / ring.length / 5]; };
    for (const b of (await ctx.load('buildings')).buildings) {
      const [x, z] = middle(b);
      if (b.r[0].length === 8 && b.h > 80 && Math.hypot(x, z) < 1500 && ctx.blockedAt(x, z)?.data === b && ctx.nearestRoad(x, z, 40) && found.every(([a, c]) => Math.hypot(a - x, c - z) > 100)) found.push([x, z]);
      if (found.length === 3) break;
    }
    return found;
  });
  if (houses.length < 3) throw new Error('no three houses for the test');
  const [mine, other, plain] = houses;
  answer.histories = [story('mine', EVIL, mine), story('other', 'Grannen', other)];
  return { page, context, errors, asked, linked, answer, mine, other, plain };
}
const mode = (page) => page.evaluate(() => window.__game.ctx.mode);
const heading = (page) => page.evaluate(() => document.querySelector('#histories .card:not([hidden]) h2')?.textContent ?? null);
const played = (page, s) => page.evaluate((end) => new Promise((r) => { let t = 0, done = false; window.__game.ctx.onUpdate((dt) => { t += dt; if (t > end && !done) { done = true; r(); } }); }), s);
/** The camera above a place; where that place is on the screen, once the signs have followed. */
const above = async (page, [x, z], up = 2) => {
  const spot = await page.evaluate(([px, pz, h]) => {
    const { ctx } = window.__game, { fly, camera } = ctx;
    Object.assign(fly, { dist: 220, pitch: 1.3, yaw: 0, still: true });
    fly.target.set(px + 30, ctx.heightAt(px, pz), pz);
    fly.place();
    camera.updateMatrixWorld();
    const p = camera.position.clone().set(px, ctx.heightAt(px, pz) + h, pz).project(camera);
    return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight];
  }, [x, z, up]);
  await played(page, 0.4);
  return spot;
};
/** The same view; a point of the house on the screen where no sign lies: what is clicked there is the picture. */
const bare = async (page, place) => {
  await above(page, place);
  return page.evaluate(([px, pz]) => {
    const { ctx } = window.__game, { ring } = ctx.blockedAt(px, pz), canvas = ctx.renderer.domElement, found = [];
    for (let i = 0; i < ring.length; i += 2) for (const k of [0.4, 0.6, 0.8]) {
      const x = px + (ring[i] - px) * k, z = pz + (ring[i + 1] - pz) * k, p = ctx.camera.position.clone().set(x, ctx.heightAt(x, z) + 2, z).project(ctx.camera);
      const at = [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight];
      if (document.elementFromPoint(...at) === canvas) found.push(at);
    }
    if (!found.length) throw new Error('the sign covers the whole house');
    return found[0];
  }, place);
};
const landed = (page) => page.waitForFunction(() => window.__game.ctx.mode !== 'fly', null, { timeout: 30_000 }).then(() => true, () => false);
/** The game takes no F while it still prepares a landing. */
const takeOff = async (page) => {
  for (let i = 0; i < 60 && await mode(page) !== 'fly'; i++) { await page.keyboard.press('f'); await page.waitForTimeout(500); }
  if (await mode(page) !== 'fly') throw new Error('did not take off');
};

async function desktop() {
  const { page, context, errors, asked, linked, mine, other, plain } = await visit(), toggle = page.locator('#histories-toggle');
  const signs = () => page.locator('#histories .sign:visible').count();
  same('off at the start', [await toggle.getAttribute('aria-pressed'), await page.locator('#histories').count(), asked.length, linked.length], ['false', 0, 0, 0]);
  await page.mouse.click(...await above(page, mine));
  check('off: a click on the building lands', await landed(page));
  await takeOff(page);

  await context.route('**/assets/**', (route) => route.fulfill({ status: 404 })); // a new version was published while this page was open: its files are gone
  await toggle.click();
  await page.waitForSelector('#histories', { state: 'attached' });
  await above(page, mine);
  await page.waitForSelector('#histories .sign', { state: 'visible' });
  same('on: fetched once', [await toggle.getAttribute('aria-pressed'), asked.length, linked.length], ['true', 1, 1]);
  await page.mouse.click(...await bare(page, mine));
  same('a click opens the card of that building', [await heading(page), await mode(page)], [EVIL, 'fly']);
  check('HTML in a text stays text', !(await page.evaluate(() => window.hacked)));
  same('with its text and its source', [await page.locator('#histories .card').innerText().then((s) => /The story of mine\./.test(s)), await page.locator('#histories .card li a').getAttribute('href')], [true, 'https://example.com/mine']);
  same('a word of the text is a link', [await page.locator('#histories .card .story a').textContent(), await page.locator('#histories .card .story a').getAttribute('href')], ['story', 'https://example.com/story']);
  await page.screenshot({ path: `${out}/histories.png` });
  await page.keyboard.press('Escape');
  same('Escape closes it', await heading(page), null);
  await page.mouse.click(...await above(page, plain));
  const plainLands = await landed(page);
  check('a house without a history opens nothing, and the click lands', plainLands && !(await heading(page)), `${plainLands} ${await heading(page)} ${await mode(page)}`);
  await takeOff(page);

  await above(page, mine);
  await page.locator('#histories .sign:visible').first().focus();
  await page.keyboard.press('Enter');
  same('Enter on a sign opens the card, without landing', [await heading(page), await mode(page)], [EVIL, 'fly']);
  await page.keyboard.press('Enter');
  same('and its first button closes it', [await heading(page), await page.evaluate(() => document.activeElement.className.includes('sign')), await mode(page)], [null, true, 'fly']);
  await page.evaluate(() => document.activeElement.blur());

  const street = await page.evaluate(([x, z]) => { const near = window.__game.ctx.nearestRoad(x, z, 60); return [near.x, near.z]; }, mine);
  await page.mouse.click(...await above(page, street, 0));
  check('a click on a street still lands', await landed(page) && !(await heading(page)));
  await page.waitForFunction(() => window.__game.ctx.mode === 'ride' && !window.__game.ctx.loading.active, null, { timeout: 60_000 }); // it says ride while it still prepares the landing

  // From the bike: look at the wall from the street.
  await page.evaluate(([[x, z], [sx, sz]]) => { const { player, ctx } = window.__game; const d = Math.hypot(sx - x, sz - z); player.spawn(x + (sx - x) / d * (d + 6), z + (sz - z) / d * (d + 6), Math.atan2(x - sx, z - sz)); ctx.player.speed = 0; }, [mine, street]);
  await played(page, 2.5);
  check('riding: the sign is on the wall', await signs() > 0);
  const at = await page.locator('#histories .sign:visible').first().boundingBox();
  const wall = [at.x + at.width / 2, at.y + at.height / 2 + 45]; // below the sign
  await page.mouse.click(...wall);
  same('a click on the wall opens the card', await heading(page), EVIL);
  await page.keyboard.press('Escape');
  same('Escape closes it, without taking off', [await heading(page), await mode(page)], [null, 'ride']);
  await page.mouse.move(...wall);
  await page.mouse.down();
  await page.waitForTimeout(700);
  await page.mouse.up();
  same('a long press there does not', await heading(page), null);
  await page.mouse.move(wall[0] + 40, wall[1]);
  await page.mouse.down();
  await page.mouse.move(...wall, { steps: 4 });
  await page.mouse.up();
  same('nor does looking around', await heading(page), null);
  await played(page, 1);
  await page.locator('#histories .sign:visible').first().click();
  same('a click on the sign opens the card', await heading(page), EVIL);
  await page.evaluate(() => window.__game.land(-1500, 2500));
  await played(page, 0.6);
  same('which goes when the bike is far away', await heading(page), null);
  await takeOff(page);
  await page.mouse.click(...await bare(page, other));
  await page.getByText('Ride there', { exact: true }).click();
  check('"Ride there" lands by that building', await landed(page) && await page.evaluate(([x, z]) => Math.hypot(window.__game.player.position.x - x, window.__game.player.position.z - z) < 80, other));
  await page.waitForFunction(() => !window.__game.ctx.loading.active, null, { timeout: 60_000 });
  await takeOff(page);
  await page.mouse.click(...await bare(page, other));
  await page.getByText('Walk there', { exact: true }).click();
  check('"Walk there" too, on foot', await landed(page) && await page.evaluate(([x, z]) => window.__game.player.walking && Math.hypot(window.__game.player.position.x - x, window.__game.player.position.z - z) < 80, other));
  await page.waitForFunction(() => !window.__game.ctx.loading.active, null, { timeout: 60_000 });
  await page.keyboard.press('b');
  await played(page, 0.3);
  same('B switches it off', [await toggle.getAttribute('aria-pressed'), await page.locator('#histories').isVisible(), asked.length], ['false', false, 1]);
  same('no errors', errors, []);
  await context.close();
}

async function lost() {
  const { page, context, errors, answer, mine } = await visit({ status: 500 }), toggle = page.locator('#histories-toggle');
  await toggle.click();
  await page.waitForFunction(() => /try again/.test(document.getElementById('histories-toggle').textContent));
  same('without the texts it says so and is off', await toggle.getAttribute('aria-pressed'), 'false');
  answer.status = 200;
  await toggle.click();
  await page.waitForSelector('#histories', { state: 'attached' });
  same('and works the next time', [await toggle.textContent(), await toggle.getAttribute('aria-pressed')], ['History', 'true']);
  await page.mouse.click(...await bare(page, mine));
  same('without the list of links the card has plain text', [await heading(page), await page.locator('#histories .card .story').textContent(), await page.locator('#histories .card .story a').count()], [EVIL, 'The story of mine.', 0]);
  same('no errors (lost)', errors, []);
  await context.close();
}

async function phone() {
  const { defaultBrowserType, deviceScaleFactor, ...device } = pw.devices['Pixel 7'];
  const { page, context, errors, mine } = await visit(device);
  await page.tap('#histories-toggle');
  await page.waitForSelector('#histories', { state: 'attached' });
  await page.touchscreen.tap(...await bare(page, mine));
  same('phone: a tap opens the card', [await heading(page), await mode(page)], [EVIL, 'fly']);
  for (const [name, size] of [['upright', page.viewportSize()], ['sideways', { width: 863, height: 360 }]]) {
    await page.setViewportSize(size);
    const { x, y, width, height } = await page.locator('#histories .card').boundingBox(), menu = await page.locator('#hud-menu').boundingBox();
    check(`the card fits, ${name}`, x >= 0 && y >= 0 && x + width <= size.width && y + height <= size.height, JSON.stringify([x, y, width, height]));
    check(`and the menu, ${name}`, menu.x >= 0 && menu.x + menu.width <= size.width, JSON.stringify(menu));
  }
  await page.setViewportSize({ width: 360, height: 740 });
  await page.evaluate(() => { document.getElementById('sound').classList.add('on'); window.__game.land(0, 0); });
  await played(page, 0.4);
  const touching = await page.evaluate(() => {
    const boxes = (all) => [...document.querySelectorAll(all)].filter((e) => e.checkVisibility({ visibilityProperty: true })).map((e) => [e.textContent || 'the sun', e.getBoundingClientRect()]);
    const clock = boxes('#sky-ui .sun i, #sky-ui .sun b');
    return clock.length ? boxes('#hud-menu button').flatMap(([word, a]) => clock.filter(([, b]) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top).map(([c]) => `${word} x ${c}`)) : ['no clock'];
  });
  check('on a narrow phone no word of the menu lies on the clock, with the sound on', !touching.length, touching.join(', '));
  await page.evaluate(() => { window.__game.ctx.mode = 'fly'; });
  await page.touchscreen.tap(...await above(page, mine));
  await page.locator('#histories header button').tap();
  same('and × closes it', await heading(page), null);
  same('no errors (phone)', errors, []);
  await context.close();
}

try { await Promise.all([desktop(), lost(), phone()]); } catch (e) { failed++; console.error('FAIL', e); } finally { await browser.close(); server.kill(); }
process.exit(failed ? 1 : 0);
