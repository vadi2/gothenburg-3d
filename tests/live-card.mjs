// The card "Being built right now" (src/ui/live-card.js) and the pins on the city (src/ui/change-pins.js), with saved answers instead of GitHub and only the streets of the city. Build first (npm run build).
// Usage: node tests/live-card.mjs [outDir]
// run-all: 300 s, 4.2 GB
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { today } from '../public/updates/feed.js';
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

// --- What the build leaves for the game: scripts/updates-copy.mjs, with an answer of our own
const dir = mkdtempSync(join(tmpdir(), 'live-card-'));
const git = (words) => execSync(`git -c user.name=test -c user.email=test@example.com ${words}`, { cwd: dir, stdio: 'pipe' }).toString().trim(); // run-all.mjs tests a copy without git
git('init -q'); git('commit -q --allow-empty --no-gpg-sign -m built');
const [head, seconds] = git('log -1 --format=%H,%ct').split(',');
writeFileSync(join(dir, 'stub.mjs'), `const merged = process.env.MERGED;
globalThis.fetch = async (url) => ({ ok: true, json: async () => (merged && /closed/.test(url) && /&page=1$/.test(url) ? [{ number: 1, title: 'A', body: '', merged_at: merged, updated_at: merged, merge_commit_sha: '${head}',
  head: { ref: 'claude/t07-a', repo: { full_name: 'vadi2/gothenburg-3d' } } }] : []) });`);
const plainPage = readFileSync('dist/index.html', 'utf8'), marks = () => [...readFileSync(join(dir, 'index.html'), 'utf8').matchAll(/<meta name="updates" content="([^"]*)">/g)].map((m) => m[1]);
const save = (env) => execSync(`node --import "${join(dir, 'stub.mjs')}" "${resolve('scripts/updates-copy.mjs')}" "${join(dir, 'updates.json')}"`, { cwd: dir, env: { ...process.env, ...env }, stdio: 'pipe' });
for (const [name, env, want] of [['when its last change was merged', { MERGED: '2026-12-24T10:00:07Z' }, '2026-12-24T10:00:07.000Z'], ['or else when that was committed', {}, new Date(seconds * 1000).toISOString()]]) {
  writeFileSync(join(dir, 'index.html'), plainPage);
  save(env); save(env);
  same(`the published page says once ${name}`, marks(), [want]);
  same(`and the list next to it ${name}`, new Date(JSON.parse(readFileSync(join(dir, 'updates.json'), 'utf8')).built).toISOString(), want);
}
rmSync(dir, { recursive: true });
const midnight = new Date().setHours(0, 0, 0, 0), list = () => [{ at: midnight + 3, agent: 'T07' }, { at: midnight + 2, agent: 'other' }, { at: midnight + 1, agent: 'T07' }, { at: midnight - 1, agent: 'T02' }];
same('changes of today', today({ list, from: midnight - 5 }), { count: 3, agents: 1, more: false });
same('or more, if the list does not reach back to midnight', today({ list, from: midnight + 1 }).more, true);

// --- The card
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

const RAW = 'https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/', API = 'https://api.github.com/';
let now = Date.now();
const at = (minutes) => now - minutes * 60_000;
const PAIR = '<svg xmlns="http://www.w3.org/2000/svg" width="1928" height="540"><rect width="960" height="540" fill="#357"/><rect x="968" width="960" height="540" fill="#b63"/></svg>';
const saved = (id, agent, title, age, pictures = 1) => ({ id, agent, title, at: at(age), pictures: Array(pictures).fill({ src: `${RAW}${id}.jpg`, place: 'Haga', detail: '' }) });
const pull = (number, title, age) => ({ number, title, body: `Secret words ![Before and after: Haga](${RAW}${number}.jpg)`, draft: false, merged_at: new Date(at(age)).toISOString(), updated_at: new Date(at(age)).toISOString(),
  user: { login: 'secret-login' }, head: { ref: 'claude/t10-x', repo: { full_name: 'vadi2/gothenburg-3d' } } });
const EVIL = 'Roofs <img src=x onerror="window.hacked=1">';
const copy = { at: at(20),  from: at(3000), scanned: 100, open: [], updates: [saved(5, 'T07', EVIL, 30), saved(4, 'T22', 'No picture', 40, 0), saved(3, 'T02', 'Trees', 50), saved(2, 'T02', 'More trees', 60), saved(1, 'T16', 'Kerbs', 70)] };

async function visit({ published = true, closed = [pull(5, EVIL, 30)], status = 200, headers = {}, pictures = true, saves = copy, news = true, only = 'roads,live-card,touch-controls,sky,audio', ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...options });
  const page = await context.newPage(), asked = [], errors = [], answers = { closed, status, held: [] }; // lost: the list of the build does not come; broken: no picture comes; held: pictures that never come, or not yet
  page.on('pageerror', (e) => errors.push(String(e)));
  await context.route(/^https?:\/\/(?!localhost)/, (route) => {
    const url = route.request().url();
    asked.push(url);
    if (url.startsWith(RAW) && answers.broken) return route.abort();
    if (url.startsWith(RAW) && (!pictures || answers.hold?.(url))) return answers.held.push(route);
    if (url.startsWith(RAW)) return route.fulfill({ contentType: 'image/svg+xml', body: PAIR });
    return url.startsWith(API) ? route.fulfill({ status: answers.status, headers: { 'access-control-allow-origin': '*', ...headers }, json: answers.closed }) : route.abort();
  });
  await context.route('**/updates.json', (route) => { asked.push('updates.json'); return answers.lost ? route.abort() : route.fulfill({ json: saves }); });
  if (news) await context.addInitScript(() => localStorage.setItem('g3d-news', 'on')); // as somebody who switched them on
  if (published) {
    await context.route((url) => url.pathname === '/', async (route) => { // the mark scripts/updates-copy.mjs leaves
      const answer = await route.fetch();
      return route.fulfill({ response: answer, body: (await answer.text()).replace('</head>', `<meta name="updates" content="${new Date(at(35)).toISOString()}"></head>`) });
    });
  }
  await paceFrames(page);
  await startUndrawn(page);
  await page.addInitScript(() => { // what was asked for before the city could be played
    window.__early = 0;
    const { open } = XMLHttpRequest.prototype;
    XMLHttpRequest.prototype.open = function (...a) { if (!window.__game?.ready) window.__early++; return open.apply(this, a); };
    window.__counted = 0; // fetch() would hold up a landing until GitHub answers
    let real = window.fetch;
    Object.defineProperty(window, 'fetch', { get: () => { const now = real; return (...a) => { if (/github|updates\.json/.test(a[0]?.url ?? a[0])) window.__counted++; return now(...a); }; }, set: (f) => { real = f; } });
  });
  const load = async () => { await page.goto(`http://localhost:${PORT}/?t=19.25&only=${only}`, { waitUntil: 'commit' }); await gameReady(page); };
  await load();
  return { page, asked, errors, answers, load };
}
const rows = (page) => page.locator('#live-card li b').allTextContents();
const three = (page) => page.waitForFunction(() => document.querySelectorAll('#live-card li').length === 3);
const mode = (page) => page.evaluate(() => window.__game.ctx.mode);
/** Some minutes later: the card looks at the clock when the tab comes back into view. */
const later = (page, minutes) => page.evaluate((ms) => { const { now: real } = Date; Date.now = () => real() + ms; document.dispatchEvent(new Event('visibilitychange')); }, minutes * 60_000);

/** Seconds of the game, however slow this machine is. */
const played = (page, s) => page.evaluate((end) => new Promise((r) => { let t = 0; window.__game.ctx.onUpdate((dt) => { t += dt; if (t > end) r(); }); }), s);
/** Until it is so, or 20 s have gone: the check that follows says what is there instead. */
const until = async (so) => { for (const t = Date.now(); !(await so()) && Date.now() - t < 20_000;) await new Promise((r) => { setTimeout(r, 50); }); };

/** The large picture over the city. `opener`: its small one. Whatever is done there, the game behind it stays as it is. */
async function large(name, page, asked, opener, { touch = false, place = 'Haga' } = {}) {
  const viewer = page.locator('#viewer'), act = (what) => (touch ? what.tap() : what.click());
  const game = () => page.evaluate(() => { const { ctx, player } = window.__game, { dist, yaw, target } = ctx.fly;
    return [ctx.mode, dist, yaw, target.x, target.z, !!ctx.covered, document.getElementById('sky-ui')?.className, player.autopilot, document.querySelector('#change-pins .panel')?.hidden, document.querySelector('#live-card')?.className]; });
  const hold = (down) => page.evaluate((type) => { for (const code of ['KeyW', 'ArrowLeft', 'KeyD']) dispatchEvent(new KeyboardEvent(type, { code })); }, down ? 'keydown' : 'keyup');
  const before = asked.length;
  await page.evaluate(() => { window.__game.ctx.fly.still = true; }); // without the slow turn of a city nobody has touched
  await act(opener);
  await viewer.waitFor({ state: 'visible' });
  await page.waitForSelector('#viewer .stage.ready');
  same(`${name}: a click on the small picture shows it large, with its place`, await page.locator('#viewer-place').textContent(), place);
  same(`${name}: it is the picture that was there already`, asked.slice(before).filter((u) => u.startsWith(RAW)), []);
  const box = await viewer.boundingBox(), size = page.viewportSize();
  check(`${name}: it fits, and is large`, box.x >= 0 && box.y >= 0 && box.x + box.width <= size.width && box.y + box.height <= size.height && box.width > Math.min(size.width, (size.height - 170) * 1.7) * 0.9, JSON.stringify([box, size]));
  await page.screenshot({ path: `${out}/large-${name.replaceAll(/\W+/g, '-')}.png` });
  const stage = await page.locator('#viewer .stage').boundingBox(), line = async () => Math.round(await page.locator('#wipe').inputValue());
  await (touch ? page.touchscreen.tap(stage.x + stage.width / 4, stage.y + 20) : page.mouse.click(stage.x + stage.width / 4, stage.y + 20));
  check(`${name}: the line goes where one points`, Math.abs(await line() - 25) < 2, await line());
  const was = await game();
  await page.locator('#wipe').focus();
  await page.keyboard.press('ArrowRight');
  check(`${name}: an arrow moves the line`, Math.abs(await line() - 26) < 2, await line());
  await page.keyboard.press('Enter');
  await viewer.getByRole('button', { name: 'Close' }).focus(); // letters typed into a field never reach the game
  for (const key of ['w', 'm', 't', 'f', 'b', 'h']) await page.keyboard.press(key);
  await hold(true);
  if (!touch) { await page.mouse.move(stage.x + 50, stage.y + 50); await page.mouse.wheel(0, 400); }
  await played(page, 0.5);
  await hold(false);
  same(`${name}: no key and no wheel reaches the city`, [await viewer.isVisible(), ...await game()], [true, ...was]);
  const shut = async (how, close) => {
    if (!await viewer.isVisible()) await act(opener);
    await close();
    await viewer.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => !history.state?.viewer);
    await page.waitForTimeout(100); // for a second step back, which would leave the game
    same(`${name}: ${how} closes it and nothing else`, await game(), was);
    const free = () => page.evaluate(() => document.activeElement === document.body);
    await until(free);
    check(`${name}: after ${how} the keys are the game's again`, await free(), await page.evaluate(() => document.activeElement.outerHTML.slice(0, 80)));
  };
  await shut('Escape', () => page.keyboard.press('Escape'));
  await shut('a click beside it', () => (touch ? page.touchscreen.tap(size.width / 2, 3) : page.mouse.click(size.width / 2, 3)));
  await shut('Back', () => page.goBack());
  await shut('its button', () => act(viewer.getByRole('button', { name: 'Close' })));
  // Chrome 153 says only later that it is closed, on a slow computer much later: a key pressed until then is the game's all the same. (Chrome 159 lets go by itself.)
  const kept = [];
  for (const how of ['its button', 'a click beside it', 'Back']) {
    await act(opener);
    await viewer.waitFor({ state: 'visible' });
    kept.push(await page.evaluate((how) => new Promise((done) => {
      const large = document.getElementById('viewer'), focus = () => done(document.activeElement.id || document.activeElement.tagName);
      if (how === 'Back') { addEventListener('popstate', focus, { once: true }); history.back(); return; } // after the viewer's own listener
      (how === 'its button' ? large.querySelector('.viewer-head button') : large).click();
      focus();
    }), how));
    await viewer.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => !history.state?.viewer);
  }
  same(`${name}: closed by its button, by a click beside it or by Back, it lets go of the keys at once`, kept, ['BODY', 'BODY', 'BODY']);
  // Opened again before the step back in the history has arrived, as happens on a slow computer: it stays, and Back closes it.
  await act(opener);
  await viewer.waitFor({ state: 'visible' });
  const again = await opener.evaluate((small) => new Promise((done) => {
    const large = document.getElementById('viewer');
    addEventListener('popstate', () => setTimeout(() => done([large.open, !!history.state?.viewer])), { once: true });
    large.addEventListener('close', () => small.click(), { once: true });
    large.close();
  }));
  same(`${name}: opened again at once, it stays open`, again, [true, true]);
  await shut('Back, after that,', () => page.goBack());
  // Both clicks at once, before the page heard of the closing: no step in the history too many, on which Back would do nothing.
  await act(opener);
  await viewer.waitFor({ state: 'visible' });
  const steps = await opener.evaluate((small) => new Promise((done) => {
    const large = document.getElementById('viewer'), were = history.length;
    large.addEventListener('close', () => setTimeout(() => done([large.open, history.length - were]), 300), { once: true });
    large.close();
    small.click();
  }));
  same(`${name}: closed and opened in one go, it stays open`, steps, [true, 0]);
  await shut('its button, after that,', () => act(viewer.getByRole('button', { name: 'Close' })));
  await opener.focus(); // with the keyboard: there and back
  await page.keyboard.press('Enter');
  await viewer.waitFor({ state: 'visible' });
  await page.keyboard.press('Escape');
  await viewer.waitFor({ state: 'hidden' });
  same(`${name}: opened with Enter, the keyboard goes back to the small picture`, [await opener.evaluate((b) => b === document.activeElement), ...await game()], [true, ...was]);
  await page.evaluate(() => document.activeElement.blur());
}

async function desktop() {
  const { page, asked, errors, answers, load } = await visit();
  await three(page);
  same('newest with pictures, newest first', await rows(page), [EVIL, 'Trees', 'More trees']);
  check('HTML in a title stays text', !(await page.evaluate(() => window.hacked)));
  same('nothing is asked before the city can be played', await page.evaluate(() => [window.__early, window.__counted]), [0, 0]);
  const count = await page.locator('#live-card .count').textContent(), mine = copy.updates.filter((u) => u.at >= midnight);
  if (mine.length > 1) check('real numbers', count.startsWith(`${mine.length} improvements today by `), count);
  same('what is not in this game yet says so', await page.locator('#live-card li').evaluateAll((l) => l.map((li) => !!li.querySelector('em'))), [true, false, false]);
  same('each leads to its place on the page', await page.locator('#live-card li a').evaluateAll((l) => l.map((a) => a.getAttribute('href'))), ['/updates.html#u5', '/updates.html#u3', '/updates.html#u2']);
  same('each half shows its own side', await page.locator('#live-card li:first-child img').evaluateAll((l) => l.map((img) => {
    const frame = img.parentElement.getBoundingClientRect(), r = img.getBoundingClientRect(), middle = (frame.left + frame.width / 2 - r.left) / r.width;
    return middle > 0 && middle < 0.49 ? 'before' : middle > 0.51 && middle < 1 ? 'after' : middle;
  })), ['before', 'after']);
  check('"Made with AI" stays', await page.locator('#updates-link').isVisible());
  await page.screenshot({ path: `${out}/live-card.png` });

  await large('card', page, asked, page.locator('#live-card .pair').nth(1));
  await page.setViewportSize({ width: 1280, height: 480 }); // low, so that the large picture ends beside the card, as on a very wide screen
  await page.locator('#live-card .pair').first().dblclick();
  check('a double click opens it and does not close it again', await page.locator('#viewer').isVisible());
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1280, height: 720 });

  answers.closed = [pull(7, 'Second new', 1), pull(6, 'First new', 2), pull(5, EVIL, 30)];
  await page.evaluate(() => { window.__moved = 0; const { animate } = Element.prototype; Element.prototype.animate = function (...a) { window.__moved++; return animate.apply(this, a); }; });
  await later(page, 4);
  await page.waitForFunction(() => document.querySelector('#live-card li b').textContent === 'Second new' && document.querySelectorAll('#live-card li').length === 3);
  same('new ones come in at the top', await rows(page), ['Second new', 'First new', EVIL]);
  check('and slide', await page.evaluate(() => window.__moved) >= 2);

  // Someone takes the pictures out of a pull request that is shown.
  answers.closed = [pull(7, 'Second new', 1), { ...pull(6, 'First new', 2), body: '' }, pull(5, EVIL, 30)];
  await later(page, 4);
  await page.waitForFunction(() => ![...document.querySelectorAll('#live-card li b')].some((b) => b.textContent === 'First new'), null, { timeout: 10_000 });
  await until(async () => (await rows(page))[2] === 'Trees');
  same('one that lost its pictures goes, and the next takes its place', await rows(page), ['Second new', EVIL, 'Trees']);
  const settled = asked.length;
  await page.waitForTimeout(1500);
  check('and then it is quiet', asked.length === settled && !(await page.evaluate(() => document.getElementById('live-card').getAnimations({ subtree: true }).some((a) => !a.animationName))));

  // A large picture opened while a new row waits for its own: the row it was opened from stays until it is closed.
  await page.evaluate(() => { const real = window.setTimeout; window.setTimeout = (f, ms, ...a) => (ms === 4000 ? 0 : real(f, ms, ...a)); }); // the card's patience with a slow picture
  answers.hold = (url) => url.endsWith('/8.jpg');
  answers.closed = [pull(8, 'While looking', 0), ...answers.closed];
  await later(page, 4);
  await until(() => answers.held.length);
  await page.locator('#live-card .pair').nth(2).focus();
  await page.keyboard.press('Enter');
  await page.locator('#viewer').waitFor({ state: 'visible' });
  answers.hold = null;
  for (const route of answers.held) await route.fulfill({ contentType: 'image/svg+xml', body: PAIR });
  await page.waitForTimeout(1500);
  same('behind a large picture the card stays as it is', await rows(page), ['Second new', EVIL, 'Trees']);
  await page.evaluate(() => new MutationObserver((_, seen) => { seen.disconnect(); window.__keyboard = document.activeElement.closest('header')?.parentElement.className; }).observe(document.querySelector('#live-card ul'), { childList: true }));
  await page.keyboard.press('Escape');
  await until(async () => !(await rows(page)).includes('Trees'));
  same('and goes on when it is closed', await rows(page), ['While looking', 'Second new', EVIL]);
  same('the keyboard leaves the row before that slides out', await page.evaluate(() => window.__keyboard), 'card');
  await page.keyboard.press('Enter');
  same('Enter does not land when the row it was on has gone', await mode(page), 'fly');
  await page.evaluate(() => document.activeElement.blur());
  if (!await page.locator('#live-card .card').isVisible()) await page.locator('#live-card .badge').click();

  check('nothing else of the text is on the page', !/Secret words|secret-login/.test(await page.content()));

  // The keys and the wheel belong to the card while they are on it.
  await page.evaluate(() => { window.__wheels = 0; addEventListener('wheel', () => requestAnimationFrame(() => { window.__wheels++; }), { capture: true, passive: true }); });
  const wheel = async (n) => { await page.mouse.wheel(0, 400); await page.waitForFunction((k) => window.__wheels >= k, n); return page.evaluate(() => window.__game.ctx.fly.dist); };
  const dist = await page.evaluate(() => window.__game.ctx.fly.dist);
  await page.locator('#live-card .count').hover();
  same('the wheel on the card does not zoom', await wheel(1), dist);
  await page.mouse.move(500, 300);
  check('beside it, it does', await wheel(2) > dist);
  await page.locator('#live-card header button').focus();
  await page.keyboard.press('Enter');
  check('Enter makes it small, and does not land', await page.locator('#live-card .badge').isVisible() && await mode(page) === 'fly', await mode(page));
  await page.keyboard.press('Enter');
  check('and opens it again', await page.locator('#live-card .card').isVisible() && await mode(page) === 'fly');

  await page.evaluate(() => window.__game.land(0, 0));
  await page.waitForFunction(() => document.querySelector('#live-card .badge').getClientRects().length);
  check('riding: a badge', !(await page.locator('#live-card .card').isVisible()));
  const before = asked.length;
  await later(page, 10);
  await page.waitForTimeout(300);
  same('and nothing is asked', asked.length, before);
  await page.locator('#live-card .badge').click();
  await three(page);
  await page.evaluate(() => { window.__game.player.speed = 0; });
  await large('card while riding', page, asked, page.locator('#live-card .pair').first());
  await page.locator('#live-card header button').click();
  const small = async () => !(await page.locator('#live-card .card').isVisible()) && await page.locator('#live-card .badge').isVisible();
  check('closed: the badge stays', await small());
  const last = asked.length;
  await later(page, 10);
  await page.evaluate(() => { window.__game.ctx.mode = 'fly'; });
  await played(page, 0.5);
  same('back in the air it stays closed, and asks nothing', [await small(), asked.length], [true, last]);
  await page.locator('#live-card .badge').click();
  check('until someone opens it', await page.locator('#live-card .card').isVisible());
  for (const m of ['ride', 'fly']) { await page.evaluate((to) => { window.__game.ctx.mode = to; }, m); await played(page, 0.3); }
  check('then it comes back by itself again', await page.locator('#live-card .card').isVisible());
  await page.locator('#live-card header button').click();
  await page.evaluate(() => { localStorage.setItem('gothenburg3d.closedLive', '1'); }); // left by earlier versions, which closed it for good
  await load();
  await three(page);
  check('and is back at the next visit', await page.locator('#live-card .card').isVisible());
  same('no errors', errors, []);
  await page.context().close();
}

/** Off until somebody asks for them in the menu, and then as they were left. */
async function switched() {
  const { page, asked, errors, answers, load } = await visit({ news: false, only: 'roads,live-card,change-pins', saves: { ...copy, updates: [...copy.updates, { ...saved(6, 'T09', 'Statue', 25), pictures: [{ src: `${RAW}6.jpg`, place: 'Haga', detail: '', at: { x: 0, z: 0 } }] }] } });
  const word = page.locator('#news-toggle'), there = () => page.evaluate(() => ['#live-card', '#change-pins'].map((q) => !!document.querySelector(q)?.checkVisibility()));
  const nothing = async (when) => {
    await played(page, 3);
    same(`${when}: no card, no pins, and nothing is asked`, [await there(), await word.getAttribute('aria-pressed'), asked.splice(0)], [[false, false], 'false', []]);
  };
  await nothing('a first visit');
  check('but the way to all changes', await page.locator('#updates-link').isVisible());
  await page.evaluate(() => window.__game.land(0, 0));
  await nothing('riding');
  answers.lost = true;
  await word.click();
  await until(async () => await word.textContent() !== 'News');
  same('without the list the word says so', [await word.textContent(), await word.getAttribute('aria-pressed'), await there()], ['Try again', 'false', [false, false]]);
  answers.lost = false;
  await word.click();
  await page.waitForSelector('#live-card .badge', { state: 'visible' });
  same('a click brings the news, and gives the keys back', [await word.textContent(), await word.getAttribute('aria-pressed'), await page.evaluate(() => document.activeElement === document.body)], ['News', 'true', true]);
  await page.evaluate(() => { window.__game.ctx.mode = 'fly'; });
  await three(page);
  await page.waitForSelector('#change-pins .note', { state: 'visible' });
  same('from the air the card and the pins', await there(), [true, true]);
  await word.click();
  asked.length = 0;
  await later(page, 10);
  await nothing('switched off');
  await word.click();
  await until(async () => (await there()).every(Boolean));
  same('switched on again they are back', await there(), [true, true]);
  await load();
  await three(page);
  same('and at the next visit', [await word.getAttribute('aria-pressed'), await there()], ['true', [true, true]]);
  await word.click();
  asked.length = 0;
  await load();
  await nothing('the next visit after they were switched off');
  await page.setViewportSize({ width: 800, height: 700 }); // no room for the open card, which would ask by itself
  await word.click();
  await until(async () => asked.some((u) => u.includes('api.github.com')));
  check('the pins alone ask for what is new as soon as they are switched on', asked.some((u) => u.includes('api.github.com')) && !await page.locator('#live-card .card').isVisible(), asked.join(' '));
  same('no errors (switched)', errors, []);
  await page.context().close();
}

async function unpublished() {
  const { page, asked, errors } = await visit({ published: false });
  await played(page, 3);
  check('a build without a list: no card, no word for it, no questions, only "Made with AI"', !(await page.locator('#live-card, #news-toggle').count()) && !asked.length && await page.locator('#updates-link').isVisible(), asked.join(' '));
  same('no errors (unpublished)', errors, []);
  await page.context().close();
}

async function phone() {
  const { defaultBrowserType, deviceScaleFactor, ...device } = pw.devices['Pixel 7'];
  const { page, asked, errors, answers } = await visit({ ...device, reducedMotion: 'reduce', only: 'roads,live-card,touch-controls,sky,sky-controls,audio,minimap,histories,clue-hunt', status: 403, headers: { 'access-control-expose-headers': 'retry-after', 'retry-after': '600' } });
  await page.waitForSelector('#live-card .badge', { state: 'visible' });
  check('phone: a badge first, without pictures or questions', !(await page.locator('#live-card .card').isVisible()) && asked.join() === 'updates.json', asked.join(' '));
  const under = () => page.evaluate(() => {
    const b = document.querySelector('#live-card .badge').getBoundingClientRect();
    return [...document.querySelectorAll('#touch button, #touch .stick, #touch .hint, #touch .around, #hud-card, #hud-menu, #hud-travel, body > button, #sky-ui .sun i, #sky-ui .sun b, #sky-ui .more, #histories .note, #credits-link, #contact-link')].filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width && r.left < b.right && b.left < r.right && r.top < b.bottom && b.top < r.bottom;
    }).map((e) => e.id || e.className).join(' ');
  });
  check('phone: with all words of the menu, which take two lines', await page.locator('#hud-menu').evaluate((m) => m.offsetHeight > 60 && !!m.querySelector('[aria-pressed]')));
  same('the badge covers no control', await under(), '');
  check('and "Ride" and "Walk" stand clear of the menu below them', await page.evaluate(() => document.querySelector('#hud-travel').getBoundingClientRect().bottom <= document.querySelector('#hud-menu').getBoundingClientRect().top));
  await page.evaluate(() => { window.__game.ctx.pad = true; });
  await page.waitForSelector('#hud-prompt', { state: 'visible' });
  same('nor, with a gamepad, what its button does', await page.evaluate(() => {
    const [b, ...others] = ['#live-card .badge', '#hud-prompt', '#hud-travel', '#hud-menu'].map((q) => document.querySelector(q).getBoundingClientRect());
    return others.map((r) => r.width > 0 && !(r.left < b.right && b.left < r.right && r.top < b.bottom && b.top < r.bottom));
  }), [true, true, true]);
  await page.evaluate(() => { window.__game.ctx.pad = null; });
  await page.evaluate(() => window.__game.land(0, 0));
  await page.waitForSelector('#touch .sprint', { state: 'visible' });
  same('nor while riding', await under(), '');
  // On the narrowest phones, with a long number: the clock, and the first words of History.
  const size0 = page.viewportSize();
  await page.setViewportSize({ width: 360, height: 780 });
  await page.evaluate(() => { document.querySelector('#live-card .badge').style.minWidth = '199px'; window.__game.ctx.sky.setTime(23); });
  await played(page, 1);
  same('nor the clock on a narrow phone', await under(), '');
  await page.tap('#hud-menu button:text-is("History")');
  await page.waitForSelector('#histories .note', { state: 'visible' });
  same('nor the first words of History', await under(), '');
  check('and these lie below the clock', await page.evaluate(() => document.querySelector('#histories .note').getBoundingClientRect().top >= document.querySelector('#sky-ui .sun i').getBoundingClientRect().bottom));
  await page.tap('#hud-menu button:text-is("History")');
  await page.setViewportSize(size0);
  await page.tap('#live-card .badge');
  await three(page);
  same('GitHub refuses: the list of the build', await rows(page), [EVIL, 'Trees', 'More trees']);
  const { x, y, width, height } = await page.locator('#live-card .card').boundingBox(), size = page.viewportSize();
  check('the card fits', x >= 0 && y >= 0 && x + width <= size.width && y + height <= size.height, JSON.stringify([x, y, width, height]));
  same('no motion for who asked for none', await page.evaluate(() => document.getElementById('live-card').getAnimations({ subtree: true }).length), 0);
  await later(page, 4);
  await page.waitForTimeout(300);
  same('refused: not asked again at once', asked.filter((u) => u.startsWith(API)).length, 1);
  await page.screenshot({ path: `${out}/live-card-phone.png` });
  await large('card on a phone', page, asked, page.locator('#live-card .pair').first(), { touch: true });
  await page.evaluate(() => { window.__moved = 0; Element.prototype.animate = () => { window.__moved++; return { finished: Promise.resolve() }; }; });
  answers.status = 200;
  answers.closed = [pull(7, 'Second new', 1), pull(6, 'First new', 2), pull(5, EVIL, 30)];
  await later(page, 11);
  await page.waitForFunction(() => document.querySelector('#live-card li b').textContent === 'Second new');
  same('new ones do not slide for who asked for no motion', await page.evaluate(() => window.__moved), 0);
  same('no errors (phone)', errors, []);
  await page.context().close();
}

async function tablet() { // wide enough for the card, but its right side is for the thumb. And the pictures never come.
  const { page, answers } = await visit({ viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true, pictures: false });
  await page.waitForSelector('#live-card .badge', { state: 'visible' });
  await page.tap('#live-card .badge');
  await page.waitForSelector('#live-card li');
  check('without its picture a change is shown all the same', true);
  await page.locator('#live-card .pair').first().tap();
  const words = page.locator('#viewer .lost-words');
  await page.locator('#viewer').waitFor({ state: 'visible' });
  check('large: while it loads, no complaint', !(await words.isVisible()));
  answers.broken = true;
  for (const route of answers.held) await route.abort();
  await until(() => words.isVisible());
  check('and when it cannot be had, it says so', await words.isVisible());
  await page.screenshot({ path: `${out}/large-lost.png` });
  await page.context().close();
}

async function pins() {
  const placed = (id, title, age, x, z) => { const u = saved(id, 'T07', title, age); return { ...u, pictures: [{ ...u.pictures[0], ...(x === undefined ? {} : { at: { x, z } }) }] }; };
  const updates = [placed(18, 'Not here yet', 10, 130, 0), placed(17, EVIL, 40, 0, 0), placed(16, 'Doors', 90, 8, 5), placed(15, 'No place', 95), placed(14, 'Windows', 100, -200, 60), placed(13, 'Yesterday', 1500, -100, 200),
    ...Array.from({ length: 20 }, (_, i) => placed(i + 40, `Far ${i}`, 1 + i / 10, 3000 + 300 * i, 0))];
  const { page, asked, errors, answers, load } = await visit({ saves: { ...copy, updates, at: now }, closed: [], only: 'roads,change-pins,ride-there' });
  const onScreen = page.locator('#change-pins .pin:visible'), panel = page.locator('#change-pins .panel');
  await page.waitForSelector('#change-pins .pin', { state: 'visible' });
  await page.evaluate(() => { Object.assign(window.__game.ctx.fly, { dist: 650, yaw: 0, still: true }); });
  await played(page, 1);
  same('nothing is asked before the city can be played (pins)', await page.evaluate(() => [window.__early, window.__counted]), [0, 0]);
  same('one pin for each place that is known, near ones as one', await onScreen.evaluateAll((l) => l.map((b) => [b.title, b.textContent, b.classList.contains('next')])),
    [['Not here yet', '', true], [`2 improvements here, the latest: ${EVIL}`, '2', false], ['Windows', '', false]]);
  same('how many in the last hour, and what cannot be seen yet', await page.locator('#change-pins .note span').textContent(), '2 places here improved in the last hour, 1 of them in the next version');
  const off = await page.evaluate(() => {
    const { ctx } = window.__game, p = ctx.camera.position.clone().set(0, ctx.heightAt(0, 0) + 12, 0).project(ctx.camera);
    const r = [...document.querySelectorAll('#change-pins .pin')].find((b) => b.textContent === '2').getBoundingClientRect();
    return Math.hypot((p.x + 1) / 2 * innerWidth - r.left - r.width / 2, (1 - p.y) / 2 * innerHeight - r.top - r.height / 2);
  });
  check('a pin stands on its place', off < 2, off);

  await onScreen.nth(1).click();
  same('a click shows the change', await panel.locator('h2').textContent(), EVIL);
  check('without landing, and the city stands still', await mode(page) === 'fly' && await page.evaluate(() => window.__game.ctx.fly.still));
  const fits = await panel.boundingBox(), size = page.viewportSize();
  check('the panel fits', fits.x >= 0 && fits.y >= 0 && fits.x + fits.width <= size.width && fits.y + fits.height <= size.height, JSON.stringify(fits));
  await panel.getByRole('button', { name: 'Older improvement here' }).click();
  same('and the older one there', await panel.locator('h2').textContent(), 'Doors');
  await page.screenshot({ path: `${out}/change-pins.png` });
  await large('pin', page, asked, panel.locator('.pair'));
  await page.keyboard.press('Escape');
  check('Escape closes it after a click too', !(await panel.isVisible()));
  check('HTML in a title stays text (pins)', !(await page.evaluate(() => window.hacked)));

  await onScreen.first().focus();
  await page.keyboard.press('Enter');
  check('Enter opens a pin and does not land', await panel.isVisible() && await mode(page) === 'fly', await mode(page));
  check('what is not in this game has no "Ride there"', !(await panel.locator('.ride').count()) && /next version/.test(await panel.textContent()));
  await page.keyboard.press('Escape');
  check('Escape closes it and goes back to the pin', !(await panel.isVisible()) && await onScreen.first().evaluate((b) => b === document.activeElement));

  const inside = () => page.evaluate(() => document.activeElement.closest('#change-pins .panel') && document.activeElement.ariaLabel);
  await onScreen.nth(1).focus();
  await page.keyboard.press('Enter');
  same('a pin with a number: the keyboard goes into the panel', await inside(), 'Older improvement here');
  await page.keyboard.press('Enter');
  same('and stays there', await inside(), 'Newer improvement here');
  await panel.getByRole('button', { name: 'Newer improvement here' }).focus();
  await page.keyboard.press('Enter');
  same('back at the first one too', [await inside(), await mode(page)], ['Older improvement here', 'fly']);
  // News while a large picture is open waits: the panel it was opened from is still there.
  await panel.locator('.pair').focus();
  await page.keyboard.press('Enter');
  await page.locator('#viewer').waitFor({ state: 'visible' });
  answers.closed = [{ ...pull(20, 'Meanwhile', 1), body: `![Before and after: Haga](${RAW}20.jpg#at=-200,60)` }];
  const questions = asked.length, windows = () => page.locator('#change-pins .pin[title^="2 improvements here, the latest: Meanwhile"]').count();
  await later(page, 4);
  await until(() => asked.length > questions);
  await page.waitForTimeout(500);
  same('news waits behind a large picture', [asked.length > questions, await windows(), await page.locator('#viewer').isVisible()], [true, 0, true]);
  await page.keyboard.press('Escape');
  await until(async () => await windows() === 1);
  same('and comes when it is closed, with the panel still open', [await windows(), await panel.isVisible(), await mode(page)], [1, true, 'fly']);
  // News while someone reads: the panel goes on with its change.
  answers.closed = [{ ...pull(19, 'Just now', 0), body: `![Before and after: Haga](${RAW}19.jpg#at=30,0)` }];
  await later(page, 4);
  await page.waitForFunction(() => document.querySelector('#change-pins .pin.open')?.textContent === '3');
  same('news from GitHub joins the pin, and the panel keeps its change', [await panel.locator('h2').textContent(), await panel.locator('header span').first().textContent()], [EVIL, '2 of 3']);
  await page.keyboard.press('Escape');

  await page.evaluate(() => { window.__game.ctx.fly.dist = 2000; });
  await played(page, 1);
  same('from higher up, near ones join', await page.locator('#change-pins .pin[title^="4 improvements here"]').textContent(), '4');
  await page.evaluate(() => { window.__game.ctx.fly.dist = 100; });
  await played(page, 1);
  same('close by, each has its own', await page.locator('#change-pins .pin[title="Doors"]').count(), 1);
  await page.locator('#change-pins .pin[title="Doors"]').focus();
  await page.keyboard.press('Enter');
  same('one can ride there or walk', await panel.locator('.ride').allTextContents(), ['Ride there', 'Walk there']);
  await panel.locator('.ride', { hasText: 'Walk' }).click();
  check('"Walk there" goes on foot', await page.evaluate(() => window.__game.player.walking));
  await page.waitForFunction(() => window.__game.ctx.mode === 'ride' && !window.__game.ctx.loading.active, null, { timeout: 60_000 }); // it says ride while it still prepares the landing
  await page.evaluate(() => { window.__game.ctx.mode = 'fly'; });
  await played(page, 1);
  await page.locator('#change-pins .pin[title="Doors"]').focus();
  await page.keyboard.press('Enter');
  await panel.locator('.ride', { hasText: 'Ride' }).click();
  await page.waitForFunction(() => window.__game.ctx.mode !== 'fly');
  await played(page, 1);
  check('"Ride there" by bike, whatever was chosen before', await page.evaluate(() => !window.__game.player.walking));
  const far = await page.evaluate(() => Math.hypot(window.__game.player.position.x - 8, window.__game.player.position.z - 5));
  check('"Ride there" lands on a street close by', far < 120, far);
  // The same from updates.html, opened from this tab: it changes only the end of the address.
  const [sx, sz] = await page.evaluate(() => { window.__loaded = 1; const r = window.__game.ctx.nearestRoad(-1500, 2500, 800), at = [Math.round(r.x + 12), Math.round(r.z + 12)]; location.hash = `#ride=${at}`; return at; });
  await page.waitForFunction(([x, z]) => { const { ctx, player } = window.__game; return ctx.mode === 'ride' && !ctx.loading.active && Math.hypot(player.position.x - x, player.position.z - z) < 120; }, [sx, sz], { timeout: 60_000 });
  const turnedOff = await page.evaluate(([x, z]) => { const { player: p } = window.__game, dx = x - p.position.x, dz = z - p.position.z; return Math.hypot(dx, dz) < 4 ? 0 : Math.abs(Math.sin((p.heading + p.look.yaw - Math.atan2(dx, dz)) / 2)); }, [sx, sz]);
  check('from the page: on in this game, looking at the place', turnedOff < 0.02 && await page.evaluate(() => window.__loaded === 1 && !location.hash), turnedOff);
  const aside = await page.evaluate(() => Math.abs(window.__game.player.look.yaw));
  check('which lies ahead at an angle, not straight across the street', aside < 1.2, aside);
  // Asked for while another landing is still on its way, and on foot.
  await page.evaluate(([x, z]) => { const { ctx, player } = window.__game; player.walk(true); ctx.land(600, 300, true); location.hash = `#ride=${x},${z}`; }, [sx, sz]);
  await page.waitForFunction(([x, z]) => { const { ctx, player } = window.__game; return !ctx.loading.active && Math.hypot(player.position.x - x, player.position.z - z) < 120; }, [sx, sz], { timeout: 60_000 }).catch(() => {});
  same('asked for while another landing is on its way: there, by bike', await page.evaluate(([x, z]) => { const { player: p } = window.__game; return [Math.hypot(p.position.x - x, p.position.z - z) < 120, p.walking]; }, [sx, sz]), [true, false]);
  check('no pins while riding', !(await page.locator('#change-pins').isVisible()));
  const before = asked.length;
  await later(page, 10);
  await page.waitForTimeout(300);
  same('and nothing is asked then (pins)', asked.length, before);
  await page.evaluate(() => { Object.assign(window.__game.ctx.fly, { dist: 650 }); window.__game.ctx.mode = 'fly'; });
  await played(page, 1);
  check('back in the air: pins again', await page.locator('#change-pins .note').isVisible() && await onScreen.count() > 0);
  await page.locator('#change-pins .note button', { hasText: 'Hide' }).click();
  await page.evaluate(() => new Promise(requestAnimationFrame));
  same('and the names on the skyline may stand there again', await page.evaluate(() => window.__game.ctx.pinWords.length), 0);
  const back = page.locator('#change-pins .note button:visible'), hidden = async () => [await page.locator('#change-pins .pin').count(), await page.locator('#change-pins .note').innerText(), await back.count()];
  same('hidden: only a button is left', await hidden(), [0, 'Show improvements', 1]);
  const quietly = asked.length;
  await later(page, 14);
  await played(page, 1);
  same('and nothing is asked', [asked.length, ...await hidden()], [quietly, 0, 'Show improvements', 1]);
  await page.evaluate(() => { window.__game.ctx.mode = 'ride'; });
  await played(page, 0.3);
  check('riding: not even that', !(await back.count()));
  await page.evaluate(() => { window.__game.ctx.mode = 'fly'; });
  await played(page, 0.3);
  same('back in the air: still hidden', await hidden(), [0, 'Show improvements', 1]);
  await back.focus();
  await page.keyboard.press('Enter');
  await played(page, 1);
  same('Enter on it shows them again, and does not land', [await onScreen.count() > 0, await page.locator('#change-pins .note span').isVisible(), await mode(page), await page.evaluate(() => document.activeElement.textContent)], [true, true, 'fly', 'Hide']);
  await page.keyboard.press('Enter');
  same('and hides them', await hidden(), [0, 'Show improvements', 1]);
  await page.evaluate(() => { localStorage.setItem('gothenburg3d.hiddenPins', '1'); }); // left by earlier versions, which hid them for good
  await load();
  await page.waitForSelector('#change-pins .pin', { state: 'visible' });
  await page.context().close();
  const quiet = await visit({ saves: { ...copy, updates: [placed(16, 'Doors', 90, 8, 5)] }, closed: [], only: 'roads,change-pins', reducedMotion: 'reduce' });
  await quiet.page.waitForSelector('#change-pins .pin', { state: 'visible' });
  await played(quiet.page, 1);
  same('nothing in the last hour: not said', await quiet.page.locator('#change-pins .note span').textContent(), 'Improved in the last hours');
  await quiet.page.setViewportSize({ width: 390, height: 780 });
  await quiet.page.evaluate(() => { Object.assign(window.__game.ctx.fly, { yaw: 0, still: true }); });
  await played(quiet.page, 0.5);
  await quiet.page.locator('#change-pins .pin').click();
  const [a, b] = [await quiet.page.locator('#change-pins .pin').boundingBox(), await quiet.page.locator('#change-pins .panel').boundingBox()];
  check('on a narrow screen the panel leaves the pin free and fits', (b.y >= a.y + a.height || b.y + b.height <= a.y) && b.x >= 0 && b.x + b.width <= 390 && b.y + b.height <= 780, JSON.stringify([a, b]));
  same('no motion, no errors (pins)', [await quiet.page.evaluate(() => document.getElementById('change-pins').getAnimations({ subtree: true }).length), quiet.errors], [0, []]);
  await quiet.page.context().close();
  // One change with two places; from higher up, one of them shares its pin with a neighbour.
  const wide = placed(17, 'Two places', 80, 0, 0);
  wide.pictures.push({ src: `${RAW}17b.jpg`, place: 'Heden', detail: '', at: { x: 200, z: 0 } });
  const two = (await visit({ saves: { ...copy, updates: [wide, placed(16, 'Doors', 90, 260, 0)], at: now }, closed: [], only: 'roads,change-pins' })).page;
  const height = async (dist) => { await two.evaluate((d) => { Object.assign(window.__game.ctx.fly, { dist: d, yaw: 0, still: true }); }, dist); await played(two, 0.5); };
  await two.waitForSelector('#change-pins .pin', { state: 'visible' });
  await height(600);
  same('a change with two places has two pins', await two.locator('#change-pins .pin').evaluateAll((l) => l.map((b) => b.title)), ['Two places', 'Two places', 'Doors']);
  await two.locator('#change-pins .pin').nth(1).click();
  await height(900);
  same('regrouped, the panel stays with its place', [await two.locator('#change-pins .panel img').first().getAttribute('src'), await two.locator('#change-pins .pin.open').textContent()], [`${RAW}17b.jpg`, '2']);
  await two.keyboard.press('Escape');
  await two.locator('#change-pins .pin[title^="2 improvements"]').focus();
  await height(600);
  check('and a pin with the focus of the keyboard keeps it', await two.evaluate(() => document.activeElement.classList.contains('pin')));
  await two.context().close();
  // Together with the card: one list, asked for once. And a dozen pins at most, the newest of those in sight.
  const many = Array.from({ length: 16 }, (_, i) => placed(i + 40, `Place ${i}`, 70 + i, 150 * (i % 4) - 225, 120 * Math.floor(i / 4) - 180));
  const both = await visit({ saves: { ...copy, updates: many, at: now }, closed: [], only: 'roads,live-card,change-pins' });
  await both.page.waitForSelector('#change-pins .pin', { state: 'visible' });
  await three(both.page);
  await both.page.evaluate(() => { Object.assign(window.__game.ctx.fly, { dist: 800, pitch: 1.4, yaw: 0, still: true }); });
  await played(both.page, 1);
  same('a dozen at most', await both.page.locator('#change-pins .pin:visible').count(), 12);
  const words = await both.page.evaluate(() => { const all = window.__game.ctx.pinWords.map((b) => b.slice(0, 4)), wide = all.filter(([l, , r]) => r - l > 30);
    return { named: document.querySelectorAll('#change-pins .pin.named:not([hidden])').length, wide: wide.length, clash: wide.flatMap((a, i) => wide.slice(i + 1).filter((b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1])).length }; });
  check('some have room for their words, and no words lie on others', words.named >= 2 && words.wide === words.named && !words.clash, JSON.stringify(words));
  same('card and pins ask once', [both.asked.filter((u) => u === 'updates.json').length, both.asked.filter((u) => u.startsWith(API)).length], [1, 1]);
  await both.page.locator('#live-card header button').click();
  await later(both.page, 4);
  await until(() => both.asked.filter((u) => u.startsWith(API)).length > 1);
  same('and the pins go on without the card', both.asked.filter((u) => u.startsWith(API)).length, 2);
  await both.page.context().close();

  // The only pin lies behind the card: nobody can see it, so the line does not say "here", and its button leads there. The other one is in the next version: the button does not go there.
  for (const reducedMotion of ['no-preference', 'reduce']) {
    now = Date.now(); // counted anew for each visit: on a slow machine the older one would be older than an hour
    const { page: hid, errors: wrong } = await visit({ saves: { ...copy, updates: [placed(17, 'Behind', 40, 0, 0), placed(18, 'Far away', 10, 4000, 0)], at: now }, closed: [], only: 'roads,live-card,change-pins', reducedMotion });
    await hid.waitForSelector('#change-pins .note', { state: 'visible' });
    await hid.waitForSelector('#live-card li', { state: 'visible' });
    await hid.evaluate(() => { // seen from straight above, with the pin under the middle of the card
      const { fly, camera } = window.__game.ctx, r = document.querySelector('#live-card').getBoundingClientRect();
      const metres = 2 * 650 * Math.tan(camera.fov * Math.PI / 360) / innerHeight;
      Object.assign(fly, { dist: 650, yaw: 0, pitch: 1.55, still: true });
      fly.target.set((innerWidth / 2 - r.left - r.width / 2) * metres, 0, (innerHeight / 2 - r.top - r.height / 2) * metres);
    });
    await played(hid, 1);
    const line = () => hid.locator('#change-pins .note span').textContent(), onward = hid.locator('#change-pins .go'), pin = hid.locator('#change-pins .pin[title=Behind]');
    same('a pin behind the card is not "here"', [await line(), await onward.isVisible()], ['2 places improved in the last hour, 1 of them in the next version', true]);
    await onward.evaluate((b) => { b.addEventListener('click', () => { window.__game.ctx.fly.dist = 900; }, { once: true }); }); // other pins, perhaps: they are counted in the very next frame, that of a jump too
    await onward.focus();
    await hid.keyboard.press('Enter');
    if (reducedMotion === 'reduce') { await played(hid, 0.1); check('without motion at once', await hid.evaluate(() => Math.hypot(window.__game.ctx.fly.target.x, window.__game.ctx.fly.target.z) < 0.01)); }
    await played(hid, 3);
    const { x, y } = await pin.boundingBox();
    check('its button leads there, clear of the card', Math.hypot(x + 17 - 640, y + 17 - 360) < 40, JSON.stringify([x, y]));
    same('then it is here, the keyboard is on it, and nobody has landed', [await line(), await onward.isVisible(), await pin.evaluate((b) => b === document.activeElement), await mode(hid)], ['1 place here improved in the last hour', false, true, 'fly']);
    same('with before and after', await hid.locator('#change-pins .panel h2').textContent(), 'Behind');
    await hid.keyboard.press('Escape');
    await hid.evaluate(() => { window.__game.ctx.fly.dist = 650; });
    const x0 = () => hid.evaluate(() => window.__game.ctx.fly.target.x);
    if (reducedMotion !== 'reduce') {
      const press = (type, code) => hid.evaluate(([t, c]) => { dispatchEvent(new KeyboardEvent(t, { code: c })); }, [type, code]);
      for (const [code, stops] of [['KeyD', true], ['ShiftLeft', false]]) {
        await hid.evaluate(() => { window.__game.ctx.fly.target.set(900, 0, 0); });
        await played(hid, 1);
        await hid.evaluate((c) => { document.querySelector('#change-pins .go').click(); dispatchEvent(new KeyboardEvent('keydown', { code: c })); }, code);
        await played(hid, 0.3);
        await press('keyup', code);
        const then = await x0();
        await played(hid, 3);
        const later = await x0();
        check(stops ? 'whoever steers takes over' : 'another key does not stop it', stops ? then > 899 && Math.abs(later - then) < 1 : Math.abs(later) < 10, JSON.stringify([then, later]));
      }
    }
    await hid.evaluate(() => { // the card over the very middle, as on a phone held sideways
      Object.assign(document.querySelector('#live-card').style, { right: 'calc(50% - 178px)', bottom: 'calc(50% - 140px)' });
      window.__game.ctx.fly.target.set(0, 0, 0);
    });
    await played(hid, 1);
    same('no button that would do nothing', [await line(), await onward.isVisible()], ['2 places improved in the last hour, 1 of them in the next version', false]);
    await hid.evaluate(() => { document.querySelector('#live-card').removeAttribute('style'); });
    const under = await hid.evaluate(() => { // the HUD's own card lets clicks through
      Object.assign(document.querySelector('#hud-card').style, { minWidth: '200px', minHeight: '60px' }); // as with the name of a long district
      const { fly, camera } = window.__game.ctx, r = document.querySelector('#hud-card').getBoundingClientRect(), metres = 2 * 650 * Math.tan(camera.fov * Math.PI / 360) / innerHeight;
      fly.target.set((innerWidth / 2 - r.left - r.width / 2) * metres, 0, (innerHeight / 2 - r.top - r.height / 2) * metres);
      return r.width;
    });
    await played(hid, 1);
    same('nor is one behind the card of the place', [under > 50, await line(), await onward.isVisible()], [true, '2 places improved in the last hour, 1 of them in the next version', true]);
    same('no errors (behind the card)', wrong, []);
    await hid.context().close();
  }
  // Show, again and again: from the newest that can be seen in this version to the oldest of the last hour, and round.
  for (const [device, width, height] of [['desktop'], ['phone', 412, 915], ['phone held sideways', 667, 360], ['wide phone held sideways', 915, 412]]) {
    now = Date.now(); // and for each device
    const hour = [placed(30, 'Next version', 10, 60, 0), placed(29, 'Newest', 37, 0, 0), placed(28, 'Second', 38, 700, 0), placed(27, 'Third', 39, 710, 5), placed(26, 'Fourth', 40, -900, 300), placed(25, 'Too old', 90, -150, 100)];
    hour[2].pictures.push({ src: `${RAW}28b.jpg`, place: 'Heden', detail: '', at: { x: -400, z: 0 } }); // two places of one change
    const options = width ? { viewport: { width, height }, hasTouch: true, isMobile: true } : {};
    const { page: tour, asked: looked, answers: news, errors: wrong } = await visit({ saves: { ...copy, updates: hour, at: now }, closed: [], only: 'roads,live-card,change-pins,touch-controls', reducedMotion: 'reduce', ...options });
    const button = tour.locator('#change-pins .go'), panel = tour.locator('#change-pins .panel');
    await button.waitFor({ state: 'visible' });
    await tour.evaluate(() => { Object.assign(window.__game.ctx.fly, { dist: 650, yaw: 0, still: true }); });
    await played(tour, 1);
    const press = async () => { if (device !== 'desktop') await button.tap(); else { await button.focus(); await tour.keyboard.press('Enter'); } };
    const now1 = async () => [await panel.isVisible() && await panel.locator('h2').textContent(), await button.isVisible() && await button.textContent()];
    const step = async () => { await press(); await played(tour, 1); return now1(); };
    same(`${device}: at first`, await now1(), [false, 'Show']);
    same(`${device}: the newest in this version, with before and after`, await step(), ['Newest', 'Next (1 of 5)']);
    const box = await panel.boundingBox(), size = tour.viewportSize(), note = await tour.locator('#change-pins .note').boundingBox();
    check(`${device}: the panel fits, beside or below the line`, box.x >= 0 && box.x + box.width <= size.width && (box.y >= note.y + note.height || box.x >= note.x + note.width) && box.y + box.height <= size.height, JSON.stringify([box, note]));
    if (device !== 'desktop') check(`${device}: "Ride" and "Walk" lie free, between the menu and the badge`, await tour.evaluate(() => {
      const [travel, menu, badge] = ['#hud-travel', '#hud-menu', '#live-card .badge'].map((q) => document.querySelector(q).getBoundingClientRect());
      return travel.width > 0 && badge.width > 0 && travel.bottom <= menu.top && (badge.left >= travel.right || badge.bottom <= travel.top);
    }));
    await tour.screenshot({ path: `${out}/change-pins-${device.replaceAll(' ', '-')}.png` });
    const focus = () => tour.evaluate(() => [document.activeElement.className, document.activeElement.ariaLabel, window.__game.ctx.mode]);
    if (device === 'desktop') {
      same('the keyboard stays on the button, and nobody has landed', await focus(), ['go', 'Next (1 of 5)', 'fly']);
      await tour.keyboard.press('Escape'); // the pin lies under the panel
      await tour.locator('#change-pins .pin[title="Next version"]').click();
      same('a pin that is not on the way changes nothing', await now1(), ['Next version', 'Next (1 of 5)']);
    }
    same(`${device}: then the next older one`, await step(), ['Second', 'Next (2 of 5)']);
    news.closed = [{ ...pull(31, 'Came in', 36), body: `![Before and after: Haga](${RAW}31.jpg#at=300,0)` }];
    await later(tour, 4);
    await until(async () => await button.textContent() === 'Next (3 of 6)');
    same(`${device}: a new one comes in at the front: what is shown stays, and has another number`, await now1(), ['Second', 'Next (3 of 6)']);
    same(`${device}: the new one was not seen yet`, await step(), ['Came in', 'Next (1 of 6)']);
    same(`${device}: on to the second place of what is seen`, [...await step(), await panel.locator('img').first().getAttribute('src')], ['Second', 'Next (4 of 6)', `${RAW}28b.jpg`]);
    same(`${device}: on with one that shares a pin with what was seen`, await step(), ['Third', 'Next (5 of 6)']);
    same(`${device}: to the last`, await step(), ['Fourth', 'Next (6 of 6)']);
    same(`${device}: and from the beginning`, await step(), ['Came in', 'Next (1 of 6)']);
    await press();
    same(`${device}: pressed twice in a row, it goes on by two`, await step(), ['Second', 'Next (3 of 6)']);
    await tour.keyboard.press('Escape');
    await played(tour, 1);
    same(`${device}: closed, the button stays`, await now1(), [false, 'Next (3 of 6)']);
    if (device === 'desktop') {
      await step();
      await panel.locator('a').focus();
      await tour.keyboard.press('Escape');
      same('Escape in the panel: the keyboard is on the button again', await focus(), ['go', 'Next (4 of 6)', 'fly']);
      await tour.locator('#change-pins .pin:visible').first().focus();
      await tour.keyboard.press('Enter');
      same('on from a panel that a pin opened', [...await step(), ...await focus()], ['Third', 'Next (5 of 6)', 'go', 'Next (5 of 6)', 'fly']);
      for (const inPanel of [false, true]) {
        await tour.keyboard.press('Escape');
        await tour.locator('#change-pins .pin:visible').first().focus();
        if (inPanel) await tour.keyboard.press('Enter');
        await tour.evaluate(() => { window.__game.ctx.fly.target.x += 5000; });
        await played(tour, 0.3);
        same(`the pin leaves the screen ${inPanel ? 'with its panel' : ''}: the keyboard goes to the button`, (await focus())[0], 'go');
        await tour.evaluate(() => { window.__game.ctx.fly.target.x -= 5000; });
        await played(tour, 0.3);
      }
    }
    await tour.keyboard.press('Escape');
    if (device !== 'desktop') {
      await step();
      await large(`pin, ${device}`, tour, looked, panel.locator('.pair'), { touch: true, place: 'Heden' });
      const eye = tour.locator('#change-pins .note button').last();
      await eye.tap();
      await played(tour, 0.3);
      same(`${device}: hidden, a small button stays`, [await tour.locator('#change-pins .pin').count(), await panel.isVisible(), await eye.innerText(), await button.isVisible()], [0, false, 'Show improvements', false]);
      await tour.screenshot({ path: `${out}/pins-hidden-${device.replaceAll(' ', '-')}.png` });
      await eye.tap();
      await played(tour, 1);
      same(`${device}: which brings them back`, [await tour.locator('#change-pins .pin').count() > 0, await eye.innerText(), await button.isVisible()], [true, 'Hide', true]);
    }
    same(`${device}: no errors (step by step)`, wrong, []);
    await tour.context().close();
  }
  const { page: soon } = await visit({ saves: { ...copy, updates: [placed(30, 'A', 10, 60, 0), placed(29, 'B', 20, 900, 0)], at: now }, closed: [], only: 'roads,change-pins' });
  const ahead = async () => { await soon.locator('#change-pins .go').click(); await played(soon, 3); return [await soon.locator('#change-pins .panel h2').textContent(), await soon.locator('#change-pins .panel em').count(), await soon.locator('#change-pins .go').textContent()]; };
  await soon.waitForSelector('#change-pins .go', { state: 'visible' });
  await soon.evaluate(() => { window.__game.ctx.fly.target.set(3000, 0, 0); document.querySelector('#change-pins .go').click(); });
  await played(soon, 0.2);
  same('on the way it says where to', await soon.locator('#change-pins .go').textContent(), 'Next (1 of 2)');
  await soon.evaluate(() => document.querySelector('canvas').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); // the start of a drag
  await played(soon, 1);
  same('stopped on the way: nothing was shown yet', [await soon.locator('#change-pins .panel').isVisible(), await soon.locator('#change-pins .go').getAttribute('aria-label')], [false, 'Show the newest one']);
  same('all of them in the next version: through these, and each says so', [await ahead(), await ahead()], [['A', 1, 'Next (1 of 2)'], ['B', 1, 'Next (2 of 2)']]);
  await soon.context().close();
  const { page: seen } = await visit({ saves: { ...copy, updates: [placed(30, 'A', 10, 60, 0), placed(29, 'B', 20, 900, 0), placed(28, 'Old', 90, 900, 900)], at: now }, closed: [], only: 'roads,change-pins' });
  await seen.waitForSelector('#change-pins .go', { state: 'visible' });
  await seen.locator('#change-pins .go').click(); await played(seen, 3);
  same('an earlier one that can be seen comes before those in the next version', [await seen.locator('#change-pins .panel h2').textContent(), await seen.locator('#change-pins .panel em').count()], ['Old', 0]);
  await seen.context().close();
  // A phone held sideways: Show brings the pin to the middle, and the line at its longest must not lie there.
  const { page: low } = await visit({ saves: { ...copy, updates: [placed(18, 'Next', 10, 500, 0)], at: now }, closed: [], only: 'roads,live-card,change-pins,touch-controls', viewport: { width: 667, height: 360 }, hasTouch: true, isMobile: true });
  await low.waitForSelector('#change-pins .note', { state: 'visible' });
  await low.evaluate(() => { Object.assign(window.__game.ctx.fly, { yaw: 0, still: true, dist: 300 }); });
  await played(low, 1);
  await low.locator('#change-pins .go').tap();
  await played(low, 3);
  same('held sideways, the line leaves the middle free', await low.locator('#change-pins .note span').textContent(), '1 place here improved in the last hour, to be seen in the next version');
  await low.context().close();
  same('no errors (pins)', errors, []);
}

for (const r of await Promise.allSettled([desktop(), unpublished().finally(switched), phone(), tablet(), pins()])) if (r.status === 'rejected') { console.error(r.reason); failed++; }
await browser.close();
server.removeAllListeners('exit');
server.kill();
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
