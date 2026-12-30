// What the page says when the game cannot go on (index.html): the graphics card gives up, memory runs out, the tab died last time,
// no network, no WebGL 2, or no graphics card at work. Each with a way on that works, and nothing of it for who simply left. Build first (npm run build).
// Usage: node tests/trouble.mjs [outDir]
// run-all: 280 s, 3 GB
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
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };
const SKY = 't=13&only=environment', STREETS = `${SKY},terrain,roads,audio`; // as little as a check needs: it is the loading that takes long

async function open(query, before, { few = SKY, ...options } = {}) {
  const page = await (await browser.newContext({ viewport: { width: 900, height: 600 }, ...options })).newPage();
  await paceFrames(page);
  await startUndrawn(page);
  await before?.(page);
  await page.goto(`http://localhost:${PORT}/?${few}${query}`, { waitUntil: 'commit' });
  return page;
}
const close = (page) => page.context().close();
const told = (page, ms = 60_000) => page.locator('#trouble:visible').waitFor({ timeout: ms }).then(() => page.locator('#trouble').innerText(), () => '');
const lose = (page) => page.evaluate(() => document.getElementById('c').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
/** The screen goes off (`hidden`) or on again. */
const looks = (page, hidden) => page.evaluate((h) => { Object.defineProperty(document, 'hidden', { get: () => h, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
const again = (page) => page.getByRole('button', { name: /Try again|Försök igen/ });
const lighter = (page) => page.getByRole('button', { name: /Lighter version|Lättare version/ });
/** What a tab that died leaves behind: this tab's storage as it was, and no goodbye. */
async function die(page) {
  const cdp = await page.context().newCDPSession(page), gone = new Promise((r) => { page.once('crash', r); });
  cdp.send('Page.crash').catch(() => {});
  await gone;
}
const reopen = async (page, query = '') => { // playwright cannot use a tab again that has crashed, so a new one gets what the browser would have kept
  const next = await page.context().newPage(); // it has an empty storage of its own
  await paceFrames(next);
  await startUndrawn(next);
  return { next, go: () => next.goto(`http://localhost:${PORT}/?${SKY}${query}`, { waitUntil: 'commit' }) };
};
const MARK = 'gothenburg3d.running', marked = (page) => page.evaluate((k) => sessionStorage.getItem(k), MARK);

// ---------- The graphics card gives up during a ride: the message, and then on from the same place.
{
  const page = await open('&ride&x=545&z=800', null, { few: STREETS });
  await gameReady(page);
  const at = await page.evaluate(() => { const p = window.__game.player.position; return [p.x, p.z]; });
  await page.mouse.click(450, 200); // sound begins with the first click
  await page.waitForFunction(() => window.__game.ctx.audio?.on, null, { timeout: 20_000 }).catch(() => {});
  const heard = await page.evaluate(() => window.__game.ctx.audio?.context?.state);
  await page.waitForFunction(() => getComputedStyle(document.getElementById('loading')).visibility === 'hidden'); // the loading screen has faded away
  await lose(page);
  const words = await told(page);
  check('the graphics card gives up during a ride: it says so', /graphics card/.test(words), words.replaceAll('\n', ' '));
  check('nothing behind it can be reached, and "Try again" has the focus', await page.evaluate(() => document.activeElement.id === 'trouble-again' && document.getElementById('credits-link').inert));
  await page.screenshot({ path: `${out}/trouble-graphics.png` });
  const frame = () => page.evaluate(() => window.__game.ctx.renderer.info.render.frame), was = await frame();
  await page.waitForTimeout(500);
  check('the game stands still', await frame() === was);
  await page.mouse.click(20, 20);
  await page.keyboard.press('KeyV');
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.waitForTimeout(300);
  check('and is silent, whatever one presses', heard === 'running' && await page.evaluate(() => window.__game.ctx.audio.context.state) === 'closed', heard);
  await again(page).click();
  await page.waitForFunction(() => window.__game?.ctx.timings.built, null, { timeout: 120_000 });
  await lose(page); // and once more, before the city is there
  await told(page);
  await again(page).click();
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 120_000 });
  const now = await page.evaluate(() => { const { ctx, player: { position: p } } = window.__game; return [p.x, p.z, ctx.mode]; });
  check('another try goes on in the same place', now[2] === 'ride' && Math.hypot(now[0] - at[0], now[1] - at[1]) < 30 && !(await page.locator('#trouble').isVisible()), JSON.stringify([at, now]));
  await close(page);
}
{ // It gives up while the screen of a phone is off: the page loads again by itself, but only once in a short time, and not while somebody looks.
  const page = await open('&ride&x=545&z=800', null, { few: STREETS });
  const old = () => page.evaluate(() => { window.__old = true; }), loadedAgain = () => page.waitForFunction(() => !window.__old && window.__game?.ctx.sun, null, { timeout: 60_000 }).then(() => true, () => false);
  let clock = Date.now(); // stands still between two steps, so a slow machine changes nothing; a page that has loaded again has the real one until the next step
  const later = (s) => page.evaluate((ms) => { Date.now = () => ms; }, clock += s * 1000);
  const silent = async () => !(await page.locator('#trouble').isVisible());
  await gameReady(page);
  await page.evaluate(() => window.__game.ctx.sky.setTime(15.5));
  const state = () => page.evaluate(() => { const { ctx, player: { position: p } } = window.__game; return [p.x, p.z, ctx.sky.time, ctx.mode]; }), at = await state();
  await old();
  await looks(page, true);
  await lose(page);
  await page.waitForFunction(() => window.__game.ctx.loading.stopped);
  await page.waitForTimeout(500); // a page that loads again lives on for a moment
  check('the graphics card gives up while the screen is off: nothing is said, and nothing loads in the dark', await silent() && await page.evaluate(() => window.__old));
  await looks(page, false).catch(() => {}); // the page goes away under it
  check('once somebody looks it loads again by itself', await loadedAgain() && await silent());
  await gameReady(page);
  const now = await state();
  check('at the same place and time', now[3] === 'ride' && Math.hypot(now[0] - at[0], now[1] - at[1]) < 30 && Math.abs(now[2] - at[2]) < 0.05, JSON.stringify([at, now]));
  await later(60);
  await looks(page, true);
  await lose(page);
  check('again soon after that: it says so', /graphics card/.test(await told(page)));
  await again(page).click();
  await page.waitForFunction(() => window.__game?.ctx.sun, null, { timeout: 60_000 });
  await later(1000);
  await old();
  await looks(page, true);
  await looks(page, false);
  await later(4);
  await lose(page).catch(() => {});
  check('some minutes later, just after the screen is on again: it loads again by itself', await loadedAgain() && await silent());
  await later(1000);
  await looks(page, true);
  await looks(page, false);
  await later(6);
  await lose(page);
  check('while somebody has been looking for a while: it says so', /graphics card/.test(await told(page)));
  await close(page);
}
{ // The same without a network.
  const page = await open('');
  await page.waitForFunction(() => window.__game?.ctx.sun, null, { timeout: 60_000 });
  await looks(page, true);
  await lose(page);
  await page.waitForFunction(() => window.__game.ctx.loading.stopped);
  await page.context().setOffline(true);
  await looks(page, false).catch(() => {});
  check('without a network it says so instead of loading again', /graphics card/.test(await told(page)));
  await close(page);
}
{ // The same while it asks after a crash how to go on.
  const page = await open('', (p) => p.addInitScript((k) => sessionStorage.setItem(k, 'a tab that died'), MARK));
  await told(page);
  await page.waitForFunction(() => window.__game, null, { timeout: 60_000 });
  await looks(page, true);
  await lose(page);
  await page.locator('#trouble', { hasText: 'graphics card' }).waitFor({ timeout: 60_000 }).catch(() => {});
  await looks(page, false).catch(() => {});
  check('it gives up in the dark while it asks after a crash: the lighter version is still offered', /graphics card/.test(await told(page)) && await lighter(page).isVisible());
  await close(page);
}
{ // While loading, in Swedish.
  const page = await open('&lang=sv', null, { deviceScaleFactor: 2 });
  await page.waitForFunction(() => window.__game?.ctx.sun, null, { timeout: 60_000 });
  await lose(page);
  const words = await told(page);
  check('the graphics card gives up while the city loads, in Swedish', /Grafikkortet/.test(words) && /lättare/i.test(words), words.replaceAll('\n', ' '));
  await page.waitForTimeout(3000);
  check('and the city does not appear behind it', !(await page.evaluate(() => window.__game.ready)));
  await lighter(page).click();
  await page.waitForURL(/light=1/);
  await gameReady(page);
  check('the lighter version draws one pixel per point', await page.evaluate(() => window.__game.ctx.renderer.getPixelRatio() === 1 && !window.__game.ctx.renderer.getContextAttributes().antialias));
  await lose(page);
  await told(page);
  check('it does not offer itself again', !(await lighter(page).isVisible()) && await again(page).isVisible());
  await close(page);
}
{
  const page = await open('&light=1', (p) => p.addInitScript(() => localStorage.setItem('gothenburg3d.quality', 'cinematic')));
  await page.waitForFunction(() => window.__game, null, { timeout: 60_000 });
  check('and is never Cinematic', await page.evaluate(() => window.__game.ctx.quality) === 'standard');
  await close(page);
}
{ // From Cinematic the lighter one is Standard.
  const page = await open('&quality=cinematic');
  await page.waitForFunction(() => window.__game?.ctx.sun, null, { timeout: 60_000 });
  await lose(page);
  await told(page);
  await lighter(page).click();
  await page.waitForURL(/quality=standard/);
  check('from Cinematic the lighter version is Standard', !/light=/.test(page.url()) && await page.evaluate(() => localStorage.getItem('gothenburg3d.quality')) === 'standard');
  await close(page);
}

{ // In the very last frames of loading, with a breath under way.
  const page = await open('', (p) => p.addInitScript(() => {
    let game;
    Object.defineProperty(window, '__game', { get: () => game, set(g) {
      game = g;
      const { breath } = g.ctx.loading;
      g.ctx.loading.breath = () => { const b = breath(); if (g.ctx.timings.tidy !== undefined) { const slow = performance.now() + 60; while (performance.now() < slow); const next = breath(); window.__trouble('graphics'); return next; } return b; };
    } });
  }));
  await told(page);
  await page.waitForTimeout(1000);
  check('a message in the last moment of loading stays', await page.locator('#trouble').isVisible() && !(await page.evaluate(() => window.__game.ready)));
  await close(page);
}

// ---------- Memory runs out where a script notices it.
for (const [what, spoil] of [
  ['a feature gets no memory', () => { throw new RangeError('Array buffer allocation failed'); }],
  ['a worker dies of it', (ctx) => ctx.background('worker', Promise.reject(new ErrorEvent('error', { message: 'Uncaught RangeError: Array buffer allocation failed' })))],
  ['a promise nobody looks after', () => { Promise.reject(new RangeError('Array buffer allocation failed')); }],
]) {
  const page = await open('', (p) => p.addInitScript(`{
    const spoil = ${spoil};
    let game, done;
    Object.defineProperty(window, '__game', { get: () => game, set(g) { game = g; g.ctx.onUpdate(() => { if (!done) { done = true; spoil(g.ctx); } }); } });
  }`));
  const words = await told(page);
  check(`memory runs out, ${what}: it says so`, /more memory than there is/.test(words) && await lighter(page).isVisible(), words.replaceAll('\n', ' '));
  await close(page);
}

// ---------- The tab died.
for (const ready of [false, true]) {
  const page = await open('');
  if (ready) await gameReady(page); else await page.waitForFunction(() => window.__game, null, { timeout: 60_000 });
  const mark = await marked(page);
  await die(page);
  const { next, go } = await reopen(page);
  await next.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seen')) { sessionStorage.setItem('seen', '1'); if (v) sessionStorage.setItem(k, v); } }, [MARK, mark]);
  await go();
  const words = await told(next), said = ready ? 'during a ride' : 'while loading';
  check(`the tab died ${said}: the next visit says so`, mark && /stopped unexpectedly/.test(words) && await lighter(next).isVisible(), words.replaceAll('\n', ' '));
  if (!ready) await next.screenshot({ path: `${out}/trouble-stopped.png` });
  await next.waitForTimeout(1500);
  check('and builds nothing until it is told how to go on', !(await next.evaluate(() => window.__game?.ctx.timings.bootStart)));
  await again(next).click();
  await next.waitForFunction(() => window.__game?.ready, null, { timeout: 120_000 });
  check('then the city loads', !(await next.locator('#trouble').isVisible()) && !(await next.evaluate(() => document.getElementById('credits-link').inert)));
  await close(next);
}

// ---------- Not a crash.
{
  const page = await open('');
  await page.waitForFunction(() => window.__game, null, { timeout: 60_000 });
  await page.reload({ waitUntil: 'commit' });
  await page.waitForFunction(() => window.__game, null, { timeout: 60_000 });
  check('loaded again while loading: no word of a crash', !(await page.locator('#trouble').isVisible()));
  await page.goto(`http://localhost:${PORT}/credits.html`);
  check('and no mark is left when one goes elsewhere', !(await marked(page)));
  await page.goBack({ waitUntil: 'commit' });
  await page.waitForFunction(() => window.__game, null, { timeout: 60_000 });
  check('nor when one comes back', !(await page.locator('#trouble').isVisible()) && !!(await marked(page)));
  const { next, go } = await reopen(page);
  await go();
  await next.waitForFunction(() => window.__game, null, { timeout: 60_000 });
  check('a second tab beside it hears nothing of the first', !(await next.locator('#trouble').isVisible()));
  await gameReady(next);
  await next.evaluate(() => { const s = document.createElement('script'); s.src = '/not-ours.js'; document.body.append(s); s.src = 'http://localhost:1/x.js'; });
  await next.waitForTimeout(500);
  check('a script of somebody else that does not arrive ends nothing', !(await next.locator('#trouble').isVisible()));
  await looks(next, true);
  const away = await marked(next);
  await looks(next, false);
  check('a tab nobody looks at may be put away by the browser', !away && !!(await marked(next)));
  // A duplicated tab begins with a copy of the storage.
  const copy = await reopen(next), copied = await marked(next);
  await copy.next.addInitScript(([k, v]) => sessionStorage.setItem(k, v), [MARK, copied]);
  await copy.go();
  await copy.next.waitForFunction(() => window.__game?.ctx.timings.bootStart, null, { timeout: 60_000 }).catch(() => {});
  check('a duplicated tab does not take the living one for dead', !(await copy.next.locator('#trouble').isVisible()) && await marked(copy.next) !== copied);
  await close(page);
}
{ // What an extension of the browser puts into the page fails before the game's own script is there.
  const page = await open('', (p) => p.addInitScript(() => document.addEventListener('readystatechange', () => { if (window.__booting) return; const s = document.createElement('script'); s.src = 'http://localhost:1/x.js'; document.head.append(s); })));
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 120_000 }).catch(() => {});
  check('nor does one that fails before the game begins', !(await page.locator('#trouble').isVisible()) && !(await page.evaluate(() => document.getElementById('c').inert)));
  await close(page);
}
{ // A message before the game begins: no city comes up behind it.
  const page = await open('', (p) => p.addInitScript(() => document.addEventListener('readystatechange', () => window.__trouble('network')))); // 'interactive' comes before the game's own script runs
  await page.waitForFunction(() => window.__booting, null, { timeout: 60_000 });
  await page.waitForTimeout(3000);
  check('a message from before the game begins keeps it from beginning', await page.locator('#trouble').isVisible() && !(await page.evaluate(() => window.__game.ctx.timings.bootStart)));
  await close(page);
}
{ // The city becomes ready while one looks elsewhere.
  const page = await open('', (p) => p.addInitScript(() => Object.defineProperty(document, 'hidden', { get: () => true, configurable: true })));
  await page.waitForFunction(() => sessionStorage.length, null, { timeout: 60_000 });
  const before = await marked(page);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 120_000 });
  check('nor is there a mark once the city is ready in a tab nobody looks at', before && !(await marked(page)));
  await close(page);
}

// ---------- No WebGL 2; no network.
{
  const page = await open('', (p) => p.addInitScript(() => { const { getContext } = HTMLCanvasElement.prototype; HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/.test(kind) ? null : getContext.call(this, kind, ...rest); }; }));
  const words = await told(page);
  check('without WebGL 2 it says which browsers have it', /WebGL 2.*Chrome, Edge, Firefox and Safari/.test(words) && !(await lighter(page).isVisible()), words.replaceAll('\n', ' '));
  await close(page);
}
{
  const page = await open('', (p) => p.route('**/data/roads.*', (r) => r.abort()), { few: STREETS, viewport: { width: 360, height: 640 } });
  const words = await told(page);
  check('without the streets it asks to look at the connection', /Check your connection/.test(words) && !(await lighter(page).isVisible()), words.replaceAll('\n', ' '));
  await page.screenshot({ path: `${out}/trouble-network.png` });
  await close(page);
}

// ---------- No graphics card at work: a notice before the city begins, and on from there. This browser does draw in software, but like in all our tests
// a program drives it, and then the game says nothing (graphics-card.js). So here the browser says that a person sits in front of it.
const person = (p) => p.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
const anyway = (page) => page.getByRole('button', { name: /^(Continue anyway|Fortsätt ändå)$/ });
const begun = (page) => page.waitForFunction(() => window.__game?.ctx.timings.bootStart, null, { timeout: 60_000 }).then(() => true, () => false);
const quiet = async (page) => await begun(page) && !(await page.locator('#trouble').isVisible());
/** The browser gives another name for what draws. */
const named = (card) => async (p) => {
  await person(p);
  await p.addInitScript((name) => { const { getParameter } = WebGL2RenderingContext.prototype; WebGL2RenderingContext.prototype.getParameter = function (what) { return what === 0x9246 || what === this.RENDERER ? name : getParameter.call(this, what); }; }, card); // 0x9246: UNMASKED_RENDERER_WEBGL
};
{
  const page = await open('', person);
  const words = await told(page);
  check('without a graphics card it says so, and where Chrome has the switch', /without the graphics card/.test(words) && /then System\. Switch on “Use graphics acceleration when available”/.test(words) && await anyway(page).isVisible() && !(await lighter(page).isVisible()), words.replaceAll('\n', ' '));
  check('a screen reader reads it out, and the button has the focus', await page.getByRole('alertdialog', { name: /without the graphics card/, description: /Switch on/ }).isVisible() && await anyway(page).evaluate((b) => b === document.activeElement));
  await page.screenshot({ path: `${out}/trouble-software.png` });
  await page.waitForTimeout(1500);
  check('nothing is built until one goes on, and a tab closed meanwhile is no crash', !(await page.evaluate(() => window.__game.ctx.timings.bootStart)) && !(await marked(page)));
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__game.ready, null, { timeout: 120_000 });
  check('Enter goes on, and the city loads', !(await page.locator('#trouble').isVisible()) && !(await page.evaluate(() => document.getElementById('credits-link').inert)) && !!(await marked(page)));
  const { next, go } = await reopen(page);
  await person(next);
  await go();
  check('the next visit is not asked again', await quiet(next));
  await lose(next);
  await told(next);
  check('and another message has its own button', await again(next).isVisible() && !(await anyway(next).isVisible()));
  await close(page);
}
{ // On a phone on its side, in Swedish, by touch, with storage switched off.
  const page = await open('&lang=sv', async (p) => {
    await person(p);
    await p.addInitScript(() => { for (const store of ['localStorage', 'sessionStorage']) Object.defineProperty(window, store, { get() { throw new DOMException('switched off', 'SecurityError'); } }); });
  }, { viewport: { width: 667, height: 320 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const words = await told(page), fits = () => page.evaluate(() => [...document.querySelectorAll('#trouble > :not([hidden])')].every((e) => { const b = e.getBoundingClientRect(); return b.top >= 0 && b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight; }));
  check('in Swedish', /utan grafikkortet/.test(words) && /sedan System\. Slå på/.test(words), words.replaceAll('\n', ' '));
  await page.screenshot({ path: `${out}/trouble-software-side.png` });
  const lying = await fits();
  await page.setViewportSize({ width: 320, height: 568 });
  await page.screenshot({ path: `${out}/trouble-software-phone.png` });
  check('all of it is on the screen of a small phone, on its side and upright', lying && await fits(), `on its side: ${lying}`);
  await anyway(page).tap();
  check('without storage it goes on all the same', await quiet(page));
  await close(page);
}
{ // Enlarged a lot in a low window, with a mouse: the button is below the edge.
  const page = await open('', person, { viewport: { width: 320, height: 256 } });
  await told(page);
  await page.evaluate(() => { document.getElementById('loading').scrollTop = 0; });
  const top = await page.evaluate(() => document.querySelector('#loading .title').getBoundingClientRect().top);
  await page.mouse.move(160, 128);
  await page.mouse.wheel(0, 1000);
  const seen = await page.waitForFunction(() => document.getElementById('trouble-again').getBoundingClientRect().bottom <= innerHeight, null, { timeout: 10_000 }).then(() => true, () => false);
  check('in a very low window one can scroll from the top to the button', top >= 0 && seen, `${top}`);
  await close(page);
}
{ // Right after the question of a crash.
  const page = await open('', async (p) => {
    await person(p);
    await p.addInitScript((k) => { sessionStorage.setItem(k, 'a tab that died'); window.focused = 0; addEventListener('focusin', () => { window.focused++; }); }, MARK);
  });
  const first = await told(page);
  await page.keyboard.press('Enter');
  await anyway(page).waitFor({ timeout: 60_000 }).catch(() => {});
  check('after a crash both are asked, one after the other, and the second gets the focus anew', /stopped unexpectedly/.test(first) && /without the graphics card/.test(await told(page)) && await page.evaluate(() => window.focused) === 2);
  await anyway(page).click();
  check('and then the city begins', await quiet(page));
  await close(page);
}
for (const [browserName, userAgent, says] of [
  ['Edge', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0', /then System and performance\. Switch on “Use graphics/],
  ['Firefox', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0', /find Performance.*“Use hardware acceleration when available”/],
  ['Firefox on a phone', 'Mozilla/5.0 (Android 16; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0', /in the settings of your browser: hardware acceleration/],
  ['another browser', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 OPR/127.0.0.0', /in the settings of your browser: hardware acceleration/],
]) {
  const page = await open('', person, { userAgent });
  const words = await told(page);
  check(`${browserName} is told of its own settings`, says.test(words), words.replaceAll('\n', ' '));
  await close(page);
}
for (const card of ['ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11 vs_5_0 ps_5_0, D3D11)', 'llvmpipe (LLVM 19.1.7, 256 bits)', 'llvmpipe, or similar']) {
  const page = await open('', named(card));
  check(`${card}: told`, /without the graphics card/.test(await told(page)));
  await close(page);
}
for (const card of ['ANGLE (Intel, Intel(R) HD Graphics 3000 Direct3D11 vs_4_1 ps_4_1, D3D11)', 'Intel(R) HD Graphics, or similar', 'Apple GPU', 'WebKit WebGL', '']) {
  const page = await open('', named(card));
  check(`${card || 'no name'}: nothing is said`, await quiet(page));
  await close(page);
}
{
  const page = await open('');
  check('nor to a program that drives the browser, like all our tests', await quiet(page));
  await close(page);
}

await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
