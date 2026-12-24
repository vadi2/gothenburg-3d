// The card "Being built right now" (src/ui/live-card.js), with saved answers instead of GitHub and only the streets of the city. Build first (npm run build).
// Usage: node tests/live-card.mjs [outDir]
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { paceFrames, startUndrawn } from './lib/frames.mjs';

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

const RAW = 'https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/', API = 'https://api.github.com/';
const now = Date.now(), at = (minutes) => now - minutes * 60_000;
const PAIR = '<svg xmlns="http://www.w3.org/2000/svg" width="1928" height="540"><rect width="960" height="540" fill="#357"/><rect x="968" width="960" height="540" fill="#b63"/></svg>';
const saved = (id, agent, title, age, pictures = 1) => ({ id, agent, title, at: at(age), pictures: Array(pictures).fill({ src: `${RAW}${id}.jpg`, place: 'Haga', detail: '' }) });
const pull = (number, title, age) => ({ number, title, body: `Secret words ![Before and after: Haga](${RAW}${number}.jpg)`, draft: false, merged_at: new Date(at(age)).toISOString(), updated_at: new Date(at(age)).toISOString(),
  user: { login: 'secret-login' }, head: { ref: 'claude/t10-x', repo: { full_name: 'vadi2/gothenburg-3d' } } });
const EVIL = 'Roofs <img src=x onerror="window.hacked=1">';
const copy = { at: at(20), built: at(35), from: at(3000), scanned: 100, open: [], updates: [saved(5, 'T07', EVIL, 30), saved(4, 'T22', 'No picture', 40, 0), saved(3, 'T02', 'Trees', 50), saved(2, 'T02', 'More trees', 60), saved(1, 'T16', 'Kerbs', 70)] };

async function visit({ published = true, closed = [pull(5, EVIL, 30)], status = 200, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...options });
  const page = await context.newPage(), asked = [], errors = [], answers = { closed };
  page.on('pageerror', (e) => errors.push(String(e)));
  await context.route(/^https?:\/\/(?!localhost)/, (route) => {
    const url = route.request().url();
    asked.push(url);
    if (url.startsWith(RAW)) return route.fulfill({ contentType: 'image/svg+xml', body: PAIR });
    return url.startsWith(API) ? route.fulfill({ status, headers: { 'access-control-allow-origin': '*' }, json: answers.closed }) : route.abort();
  });
  await context.route('**/updates.json', (route) => { asked.push('updates.json'); return route.fulfill({ json: copy }); });
  if (published) {
    await context.route((url) => url.pathname === '/', async (route) => { // the mark scripts/updates-copy.mjs leaves
      const answer = await route.fetch();
      return route.fulfill({ response: answer, body: (await answer.text()).replace('</head>', '<meta name="updates" content="x"></head>') });
    });
  }
  await paceFrames(page);
  await startUndrawn(page);
  await page.addInitScript(() => { // what was asked for before the city could be played
    window.__early = 0;
    const { open } = XMLHttpRequest.prototype;
    XMLHttpRequest.prototype.open = function (...a) { if (!window.__game?.ready) window.__early++; return open.apply(this, a); };
  });
  const load = async () => { await page.goto(`http://localhost:${PORT}/?t=19.25&only=roads,live-card`); await page.waitForFunction(() => window.__game?.ready, null, { timeout: 200_000 }); };
  await load();
  return { page, asked, errors, answers, load };
}
const rows = (page) => page.locator('#live-card li b').allTextContents();
const three = (page) => page.waitForFunction(() => document.querySelectorAll('#live-card li').length === 3);
const mode = (page) => page.evaluate(() => window.__game.ctx.mode);
/** Some minutes later: the card looks at the clock when the tab comes back into view. */
const later = (page, minutes) => page.evaluate((ms) => { const { now: real } = Date; Date.now = () => real() + ms; document.dispatchEvent(new Event('visibilitychange')); }, minutes * 60_000);

async function desktop() {
  const { page, asked, errors, answers, load } = await visit();
  await three(page);
  same('newest with pictures, newest first', await rows(page), [EVIL, 'Trees', 'More trees']);
  check('HTML in a title stays text', !(await page.evaluate(() => window.hacked)));
  same('nothing is asked before the city can be played', await page.evaluate(() => window.__early), 0);
  const count = await page.locator('#live-card .count').textContent(), midnight = new Date().setHours(0, 0, 0, 0), mine = copy.updates.filter((u) => u.at >= midnight);
  if (mine.length > 1) check('real numbers', count.startsWith(`${mine.length} changes today by `), count);
  same('what is not in this game yet says so', await page.locator('#live-card li').evaluateAll((l) => l.map((li) => !!li.querySelector('em'))), [true, false, false]);
  same('each leads to its place on the page', await page.locator('#live-card li a').evaluateAll((l) => l.map((a) => a.getAttribute('href'))), ['/updates.html#u5', '/updates.html#u3', '/updates.html#u2']);
  same('each half shows its own side', await page.locator('#live-card li:first-child img').evaluateAll((l) => l.map((img) => {
    const frame = img.parentElement.getBoundingClientRect(), r = img.getBoundingClientRect(), middle = (frame.left + frame.width / 2 - r.left) / r.width;
    return middle > 0 && middle < 0.49 ? 'before' : middle > 0.51 && middle < 1 ? 'after' : middle;
  })), ['before', 'after']);
  check('the plain link gives way', !(await page.locator('#updates-link').isVisible()));
  await page.screenshot({ path: `${out}/live-card.png` });

  answers.closed = [pull(7, 'Second new', 1), pull(6, 'First new', 2), pull(5, EVIL, 30)];
  await page.evaluate(() => { window.__moved = 0; const { animate } = Element.prototype; Element.prototype.animate = function (...a) { window.__moved++; return animate.apply(this, a); }; });
  await later(page, 4);
  await page.waitForFunction(() => document.querySelector('#live-card li b').textContent === 'Second new' && document.querySelectorAll('#live-card li').length === 3);
  same('new ones come in at the top', await rows(page), ['Second new', 'First new', EVIL]);
  check('and slide', await page.evaluate(() => window.__moved) >= 2);
  check('nothing else of the text is on the page', !/Secret words|secret-login/.test(await page.content()));

  // The keys and the wheel belong to the card while they are on it.
  const dist = await page.evaluate(() => window.__game.ctx.fly.dist);
  await page.locator('#live-card .count').hover();
  await page.mouse.wheel(0, 400);
  same('the wheel on the card does not zoom', await page.evaluate(() => window.__game.ctx.fly.dist), dist);
  await page.locator('#live-card header button').first().focus();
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
  await page.locator('#live-card header button').last().click();
  check('closed: the plain link is back', !(await page.locator('#live-card').count()) && await page.locator('#updates-link').isVisible());
  await load();
  asked.length = 0;
  await page.waitForTimeout(2500);
  check('and stays closed', !(await page.locator('#live-card').count()) && !asked.length, asked.join(' '));
  same('no errors', errors, []);
  await page.context().close();
}

async function unpublished() {
  const { page, asked, errors } = await visit({ published: false });
  await page.waitForTimeout(2500);
  check('a build without a list: no card, no questions, the plain link', !(await page.locator('#live-card').count()) && !asked.length && await page.locator('#updates-link').isVisible(), asked.join(' '));
  same('no errors (unpublished)', errors, []);
  await page.context().close();
}

async function phone() {
  const { defaultBrowserType, deviceScaleFactor, ...device } = pw.devices['Pixel 7'];
  const { page, asked, errors } = await visit({ ...device, reducedMotion: 'reduce', status: 403 });
  await page.waitForSelector('#live-card .badge', { state: 'visible' });
  check('phone: a badge first, without pictures or questions', !(await page.locator('#live-card .card').isVisible()) && asked.join() === 'updates.json', asked.join(' '));
  await page.tap('#live-card .badge');
  await three(page);
  same('GitHub refuses: the list of the build', await rows(page), [EVIL, 'Trees', 'More trees']);
  const { x, y, width, height } = await page.locator('#live-card .card').boundingBox(), size = page.viewportSize();
  check('the card fits', x >= 0 && y >= 0 && x + width <= size.width && y + height <= size.height, JSON.stringify([x, y, width, height]));
  same('no motion for who asked for none', await page.evaluate(() => document.getElementById('live-card').getAnimations({ subtree: true }).length), 0);
  await later(page, 0.5);
  await page.waitForTimeout(300);
  same('refused: not asked again at once', asked.filter((u) => u.startsWith(API)).length, 1);
  await page.screenshot({ path: `${out}/live-card-phone.png` });
  same('no errors (phone)', errors, []);
  await page.context().close();
}

for (const r of await Promise.allSettled([desktop(), unpublished(), phone()])) if (r.status === 'rejected') { console.error(r.reason); failed++; }
await browser.close();
server.removeAllListeners('exit');
server.kill();
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
