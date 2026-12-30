// The page updates.html (public/updates/), with saved answers instead of GitHub: titles, agents, pictures, and text that tries to be HTML.
// Build first (npm run build).
// Usage: node tests/updates-page.mjs [outDir]
// run-all: 15 s
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { AGENTS } from '../public/updates/agents.js';
import { agentOf, caption, pictureUrl, picturesOf, plainTitle } from '../public/updates/parse.js';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${ok ? '' : detail}`); if (!ok) failed++; };
const same = (name, got, want) => check(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

// --- Reading
for (const [title, want] of [
  ['Domkyrkan: lilacs (T02 round 24)', 'Domkyrkan: lilacs'], ['T04 round 2: racks on slabs', 'Racks on slabs'], ['T19 rounds 3-7: full map', 'Full map'],
  ['Gym (the big one) in Haga (T13)', 'Gym (the big one) in Haga'], ['Trams: new doors', 'Trams: new doors'], ['(T07)', '(T07)'], ['Pines (T102 round 1)', 'Pines'],
]) same(`title "${title}"`, plainTitle(title), want);
for (const [branch, want] of [['claude/t07-roofs', 'T07'], ['t27-film', 'T27'], ['mdlt/quirky-galileo-7uhm01', 'coordinator'], ['fix-t07', 'other'], ['claude/t123-x', 'T123'], ['claude/t1234-x', 'other']]) same(`agent of ${branch}`, agentOf(branch), want);
same('caption', caption('Before and after: Haga, Cinematic, rain, 13:00'), { place: 'Haga, rain', detail: '13:00, highest quality' });
same('caption without the usual parts', caption('Packhuskajen'), { place: 'Packhuskajen', detail: '' });
const RAW = 'https://raw.githubusercontent.com/vadi2/gothenburg-3d/';
for (const bad of [`${RAW}../../someone/else/a.jpg`, 'https://example.com/a.jpg', 'http://raw.githubusercontent.com/vadi2/gothenburg-3d/a.jpg', 'https://raw.githubusercontent.com/vadi2/gothenburg-3d-copy/a.jpg', 'javascript:alert(1)']) same(`not a picture of ours: ${bad}`, pictureUrl(bad), null);

for (const [end, want] of [['#at=545,-800', { x: 545, z: -800 }], ['', undefined], ['#at=5', undefined], ['#at=1,2,3', undefined], ['#at=1e3,x', undefined]]) {
  const [picture] = picturesOf(`![Before and after: Haga](${RAW}pr-photos/a.jpg${end})`);
  same(`picture with "${end}"`, [picture.src, picture.at], [`${RAW}pr-photos/a.jpg`, want]);
}

// --- The page
const now = Date.now(), minutes = (n) => new Date(now - n * 60_000).toISOString();
const pull = (number, ref, title, age, body = '', extra = {}) => ({ number, title, body, draft: false, merged_at: minutes(age), updated_at: minutes(age), user: { login: 'secret-login' }, head: { ref, repo: { full_name: 'vadi2/gothenburg-3d' } }, ...extra });
const picture = (name, alt = `Before and after: ${name}, Standard, 14:00`) => `![${alt}](${RAW}pr-photos/${name}.jpg)`;
const EVIL = 'Roofs <img src=x onerror="window.hacked=1"><script>window.hacked=1</script> & walls (T07 round 3)';
const closed = [
  pull(20, 'claude/t07-roofs', EVIL, 5, `Secret words, someone@example.com https://claude.ai/code/session_1\n${picture('haga')}\n${picture('avenyn')}\n![x](https://example.com/spy.jpg)`),
  pull(19, 'claude/t22-ci', 'CI: quicker (T22)', 60),
  pull(18, 'claude/t98-new', 'Something new (T98)', 90, picture('new', '<b>bold</b>')),
  pull(17, 'mdlt/quirky-galileo-1', 'Rules: shorter', 100),
  pull(16, 'claude/t07-fork', 'From a stranger', 110, picture('stranger'), { head: { ref: 'claude/t07-fork', repo: { full_name: 'stranger/gothenburg-3d' } } }),
  pull(15, 'claude/t07-gone', 'Given up', 120, picture('gone'), { merged_at: null }),
];
const open = [pull(21, 'claude/t10-tram', 'Trams with doors (T10)', 1), pull(22, 'x', 'A stranger again', 1, '', { head: { ref: 'x', repo: null } })];
const PAIR = '<svg xmlns="http://www.w3.org/2000/svg" width="1928" height="540"><rect width="960" height="540" fill="#357"/><rect x="968" width="960" height="540" fill="#b63"/></svg>';

const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch();
/** `list`: what GitHub says of what is closed; null: nothing. `github`: 'answers' (after `slow` ms), 'refuses' or 'silent'; `copy`: what updates.json holds, if there is one. */
async function visit({ github = 'answers', copy = null, query = '', width = 1280, height = 800, colorScheme = 'light', list = () => closed, slow = 0 } = {}) {
  const page = await (await browser.newContext({ viewport: { width, height }, colorScheme })).newPage();
  const asked = [], errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route(/^https?:\/\/(?!localhost)/, async (route) => {
    const url = route.request().url();
    asked.push(url);
    if (url.startsWith(RAW)) return route.fulfill({ contentType: 'image/svg+xml', body: PAIR });
    if (!url.startsWith('https://api.github.com/') || github === 'silent') return route.abort();
    if (slow) await new Promise((r) => setTimeout(r, slow));
    if (github === 'refuses') return route.fulfill({ status: 403, headers: { 'access-control-allow-origin': '*' }, body: '{}' });
    const json = url.includes('state=open') ? open : list(url);
    return json ? route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json }) : route.abort();
  });
  await page.route('**/updates.json', (route) => (copy ? route.fulfill({ json: copy }) : route.fulfill({ status: 404 })));
  await page.goto(`http://localhost:${PORT}/updates.html${query}`);
  return { page, asked, errors };
}
const titles = (page) => page.locator('#list article h2').allTextContents();

{
  const { page, asked, errors } = await visit();
  await page.waitForSelector('#list article');
  same('titles, newest first', await titles(page), [plainTitle(EVIL), 'Something new']);
  check('HTML in a title stays text', !(await page.evaluate(() => window.hacked)) && !(await page.locator('#list script, #list h2 img, #list b:not(.tag)').count()));
  same('agents', await page.locator('#list article .agent').allTextContents(), [`T07, ${AGENTS.T07}`, 'T98']);
  same('pictures', await page.locator('.half.before img').evaluateAll((a) => a.map((i) => i.src.split('/').pop())), ['haga.jpg', 'avenyn.jpg', 'new.jpg']);
  same('places', await page.locator('.place').allTextContents(), ['haga14:00', 'avenyn14:00', '<b>bold</b>']);
  same('without pictures', await page.locator('.small li > span').allTextContents(), ['CI: quicker', 'Rules: shorter']);
  same('being tested', await page.locator('#testing li > span').allTextContents(), ['Trams with doors']);
  const all = await page.content();
  check('nothing else of the text is on the page', !/Secret words|someone@|session_1|secret-login|stranger/i.test(all));
  check('nothing is fetched from elsewhere', asked.every((u) => u.startsWith(RAW) || u.startsWith('https://api.github.com/repos/vadi2/gothenburg-3d/')), asked.join(' '));
  await page.screenshot({ path: `${out}/updates-page.png` });

  await page.locator('.pair').first().click();
  await page.waitForSelector('.stage.ready');
  await page.keyboard.press('Home');
  const colour = async () => { // the middle of the picture, a little beside the handle
    const r = await page.locator('.stage').boundingBox(), shot = await page.screenshot({ clip: { x: r.x + r.width * 0.75, y: r.y + r.height / 3, width: 1, height: 1 } });
    return page.evaluate(async (b64) => { const i = new Image(); const c = document.createElement('canvas').getContext('2d'); const bytes = Uint8Array.from(atob(b64), (x) => x.charCodeAt(0)); c.drawImage(await createImageBitmap(new Blob([bytes])), 0, 0); return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)]; }, shot.toString('base64'));
  };
  same('pulled to the left it is all after', await colour(), [187, 102, 51]);
  await page.keyboard.press('End');
  same('pulled to the right it is all before', await colour(), [51, 85, 119]);
  const r = await page.locator('.stage').boundingBox();
  await page.mouse.click(r.x + r.width / 4, r.y + 20);
  same('a click on the picture moves the line', Math.round(await page.locator('#wipe').inputValue() / 5) * 5, 25);
  await page.screenshot({ path: `${out}/updates-page-large.png` });
  await page.getByRole('button', { name: 'Next' }).click();
  same('next picture', await page.locator('#viewer-place').textContent(), 'avenyn, 14:00');
  await page.keyboard.press('Escape');
  check('Escape closes it', !(await page.locator('#viewer').isVisible()));
  await page.waitForFunction(() => !history.state?.viewer); // the step back in the history has arrived: Back below is a step of its own

  await page.locator('.pair').first().click();
  await page.goBack();
  check('so does the back button, and the page stays', !(await page.locator('#viewer').isVisible()) && page.url().endsWith('/updates.html'));

  await page.selectOption('#agent', 'T07');
  same('one agent only', await titles(page), [plainTitle(EVIL)]);
  check('and in the address', page.url().endsWith('?agent=T07'));
  same('no errors', errors, []);
  await page.context().close();
}

{
  const { page } = await visit({ query: '#u18', height: 500 });
  await page.waitForSelector('#list article');
  await page.waitForFunction(() => scrollY > 0);
  const box = await page.locator('#u18').boundingBox();
  check('a link from the game leads to that change', box.y > 0 && box.y < 500, JSON.stringify(box));
  // All pages in this browser share what GitHub answers in an hour.
  const other = await page.context().newPage(), questions = [];
  await other.route('https://api.github.com/**', (route) => { questions.push(1); return route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: [] }); });
  await other.route('**/updates.json', (route) => route.fulfill({ status: 404 }));
  await page.evaluate(() => localStorage.setItem('updates-asked', JSON.stringify(Array(50).fill(Date.now() - 1000))));
  await other.goto(`http://localhost:${PORT}/updates.html`);
  await other.waitForFunction(() => /cannot be fetched/.test(document.querySelector('#summary').textContent));
  same('asked often enough: not asked again', questions.length, 0);
  await page.context().close();
}

{ // The way into the game: only to a place that is known, and only once the change is in the published game.
  const at = (n) => [{ src: `${RAW}pr-photos/${n}.jpg`, place: n, detail: '14:00', at: { x: 545, z: -800 } }, { src: `${RAW}pr-photos/${n}-b.jpg`, place: 'No place', detail: '' }];
  const updates = [{ id: 9, title: 'Next', agent: 'T02', at: now - 10 * 60_000, pictures: at('next') }, { id: 8, title: 'There', agent: 'T02', at: now - 60 * 60_000, pictures: at('there') }];
  const ways = (page) => page.locator('.visit').evaluateAll((a) => a.map((e) => [e.textContent, e.getAttribute('href')]));
  const { page, errors } = await visit({ github: 'refuses', copy: { at: now, built: now - 30 * 60_000, from: 0, scanned: 2, open: [], updates }, height: 500 });
  await page.waitForSelector('.visit');
  same('ways into the game', await ways(page), [['Finished, and in the next version of the game', null], ['Ride there', './?ride&x=545&z=-800&face']]);
  await page.route((url) => url.pathname === '/', (route) => route.fulfill({ contentType: 'text/html', body: 'the game' }));
  await page.click('a.visit');
  await page.waitForURL(/\/\?ride&x=545&z=-800&face$/);
  await page.goBack();
  await page.waitForFunction(() => scrollY > 0);
  const box = await page.locator('#u8').boundingBox();
  check('and back to the same change', page.url().endsWith('/updates.html#u8') && box.y >= 0 && box.y < 500, `${page.url()} ${JSON.stringify(box)}`);
  same('no errors (ways)', errors, []);
  await page.context().close();
  const old = await visit({ github: 'refuses', copy: { at: now, from: 0, scanned: 2, open: [], updates } });
  await old.page.waitForSelector('#list article');
  same('none if the copy does not say how old the game is', await ways(old.page), []);
  await old.page.context().close();
}

{ // A link to a change far down the list: the list begins there. One that is too old for the list: it says so.
  const many = { at: now, built: now, from: now - 100 * 60_000, scanned: 60, open: [], updates: Array.from({ length: 60 }, (_, i) => ({ id: 100 - i, title: `Change ${100 - i}`, agent: 'T02', at: now - (i + 1) * 60_000, pictures: [{ src: `${RAW}pr-photos/${i}.jpg`, place: 'Haga', detail: '' }] })) };
  const { page } = await visit({ github: 'refuses', copy: many, query: '#u55', height: 500 });
  await page.waitForFunction(() => scrollY > 0);
  same('a link far down the list: it begins there', (await titles(page)).slice(0, 2), ['Change 55', 'Change 54']);
  check('and few are drawn', (await titles(page)).length <= 10);
  same('and says how many are newer', await page.locator('#fresh').textContent(), 'Show 45 new improvements');
  await page.click('#fresh');
  same('which it shows', (await titles(page))[0], 'Change 100');
  await page.context().close();
  const old = await visit({ copy: many, query: '#u5', list: () => [] });
  await old.page.waitForFunction(() => /too old/.test(document.querySelector('#note').textContent));
  same('a link to one that is too old says so, above the newest', (await titles(old.page))[0], 'Change 100');
  await old.page.context().close();
  // GitHub answers the first question, and then no more: nobody knows how old it is.
  let asks = 0;
  const cut = await visit({ copy: many, query: '#u5', list: (url) => { if (Number(new URL(url).searchParams.get('per_page')) === 50) { asks++; return null; } return Array.from({ length: 30 }, (_, i) => pull(100 - i, 'claude/t02-x', `Change ${100 - i}`, i + 1, picture(`c${i}`))); } });
  await cut.page.waitForFunction(() => document.querySelector('#list article'));
  for (let i = 0; i < 100 && !asks; i++) await cut.page.waitForTimeout(100);
  await cut.page.waitForTimeout(500);
  same('but not when GitHub stops answering, and it is not asked on and on', [await cut.page.locator('#note').textContent(), asks], ['', 1]);
  await cut.page.context().close();
}

{ // From the game and back: into the tab that is still open, and nothing is loaded again.
  const updates = [8, 7].map((id) => ({ id, title: `Change ${id}`, agent: 'T02', at: now - (20 - id) * 60_000, pictures: [{ src: `${RAW}pr-photos/${id}.jpg`, place: 'Haga', detail: '', at: { x: id, z: -800 } }] }));
  const context = await browser.newContext(), game = await context.newPage();
  await context.route(/^https?:\/\/(?!localhost)/, (route) => (route.request().url().startsWith(RAW) ? route.fulfill({ contentType: 'image/svg+xml', body: PAIR }) : route.abort()));
  await context.route('**/updates.json', (route) => route.fulfill({ json: { at: now, built: now, from: 0, scanned: 2, open: [], updates } }));
  let loaded = 0;
  await context.route((url) => url.pathname === '/', (route) => { loaded++; return route.fulfill({ contentType: 'text/html', body: `<meta name="updates" content="${new Date(now - 12.5 * 60_000).toISOString()}"><a href="updates.html" target="_blank" rel="opener">See more</a><script>sessionStorage.setItem('gothenburg3d.running', 'this tab')</script>` }); });
  await game.goto(`http://localhost:${PORT}/?quality=standard`);
  await game.evaluate(() => { window.__game = { ready: true }; window.same = 1; });
  const [page] = await Promise.all([context.waitForEvent('page'), game.click('a')]);
  await page.locator('a.visit').last().waitFor();
  same('the mark of a running game stays with the game (index.html)', [await game.evaluate(() => sessionStorage.getItem('gothenburg3d.running')), await page.evaluate(() => sessionStorage.getItem('gothenburg3d.running'))], ['this tab', null]);
  await page.locator('a.visit').last().click();
  await game.waitForFunction(() => location.hash);
  same('"Ride there" goes on in the game it came from', [await game.evaluate(() => [location.search + location.hash, window.same]), loaded], [['?quality=standard#ride=7,-800', 1], 1]);
  check('and the page stays as it is', page.url().endsWith('/updates.html#u7'), page.url());
  await Promise.all([page.waitForURL(/\/\?ride&x=8&z=-800&face$/), page.locator('a.visit').first().click()]);
  check('but not for a change that game does not have yet', loaded === 2);
  // This tab is a game now too, beside the first: a page opened from it leads back to it, not to the other.
  await page.evaluate(() => { window.__game = { ready: true }; document.querySelector('meta[name=updates]').content = new Date().toISOString(); });
  const [third] = await Promise.all([context.waitForEvent('page'), page.click('a')]);
  await third.locator('a.visit').first().click();
  await page.waitForFunction(() => /#ride=8,-800/.test(location.hash));
  same('two games: each has a name of its own', [new Set([await game.evaluate(() => window.name), await page.evaluate(() => window.name)]).size, loaded], [2, 2]);
  await third.close();
  await page.goBack(); // from the end of the address
  await page.goBack();
  await game.close();
  await Promise.all([page.waitForURL(/\/\?ride&x=7&z=-800&face$/), page.locator('a.visit').last().click()]);
  check('nor once that tab is closed', loaded === 3);
  await context.close();
}

const copy = { at: now - 30 * 60_000, from: 0, scanned: 200, open: [], updates: [{ id: 3, title: 'From the copy', agent: 'T02', at: now - 40 * 60_000, pictures: [{ src: `${RAW}pr-photos/tree.jpg`, place: 'Allén', detail: '' }] }] };
await Promise.all(['refuses', 'silent'].map(async (github) => {
  const { page } = await visit({ github, copy });
  await page.waitForFunction(() => document.querySelector('#note').textContent);
  same(`GitHub ${github}: the copy`, await titles(page), ['From the copy']);
  await page.context().close();
  const { page: bare } = await visit({ github });
  await bare.waitForFunction(() => /cannot be fetched/.test(document.querySelector('#summary').textContent));
  check(`GitHub ${github}, no copy: says so`, true);
  await bare.context().close();
}));

{ // A long history: more than one answer, with nothing twice, nothing missing and nothing out of order.
  const many = Array.from({ length: 120 }, (_, i) => pull(500 - i, 'claude/t02-x', `Tree ${500 - i}`, 10 + i * 10, picture(`t${i}`)));
  const list = (url) => { const q = new URL(url).searchParams, per = Number(q.get('per_page')), page = Number(q.get('page')); return many.slice((page - 1) * per, page * per); };
  const { page } = await visit({ list, width: 390, height: 800, colorScheme: 'dark' });
  await page.waitForSelector('#list article');
  same('ten at first', (await titles(page)).length, 10);
  check('fits a phone', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.screenshot({ path: `${out}/updates-page-phone.png` });
  for (let i = 0; i < 20 && await page.locator('#more').isVisible(); i++) { await page.locator('#more:enabled').click(); await page.waitForTimeout(100); }
  same('all of them in the end', await titles(page), many.map((p) => p.title));
  await page.context().close();

  // From the game to one of them: below the first ten, and also when it is older than all that came at first (30).
  many[25].body = ''; // without pictures: one line in a list of such
  for (const [id, where] of [[475, 'further down, without pictures'], [470, 'further down'], [420, 'not there yet']]) {
    const { page } = await visit({ list, query: `#u${id}` });
    const seen = await page.waitForFunction((i) => { const r = document.getElementById(`u${i}`)?.getBoundingClientRect(); return r && r.top >= 0 && r.top < innerHeight / 3; }, id, { timeout: 15_000 }).then(() => true, () => false);
    check(`a link from the game leads to one that is ${where}`, seen, `${await page.evaluate(() => scrollY)} px down, ${(await titles(page)).length} shown`);
    await page.context().close();
  }
}

{ // The copy is old: 70 updates since then, more than GitHub gives in one answer. None may be missing between the two.
  const many = Array.from({ length: 70 }, (_, i) => pull(500 - i, 'claude/t02-x', `Tree ${500 - i}`, 10 + i, picture(`t${i}`)));
  many.push(...Array.from({ length: 80 }, (_, i) => pull(400 - i, 'claude/t02-x', `Old ${400 - i}`, 200 + i, picture(`o${i}`))));
  const list = (url) => { const q = new URL(url).searchParams, per = Number(q.get('per_page')), page = Number(q.get('page')); return many.slice((page - 1) * per, page * per); };
  const old = { ...copy, at: now - 100 * 60_000, updates: [{ ...copy.updates[0], id: 400, title: 'Old 400', at: now - 200 * 60_000 }] };
  const { page } = await visit({ list, copy: old });
  await page.waitForFunction(() => document.querySelector('#list h2')?.textContent === 'Tree 500');
  for (let i = 0; i < 20 && (await titles(page)).length < 71; i++) { await page.locator('#more:enabled').click(); await page.waitForTimeout(50); }
  same('nothing missing after an old copy', (await titles(page)).slice(0, 71), many.slice(0, 71).map((p) => p.title));
  await page.context().close();

  // Someone reads the copy already when the answer comes: it stays where it is.
  const { page: reader } = await visit({ list, copy: old, slow: 1500 });
  await reader.waitForSelector('#list article');
  await reader.keyboard.press('ArrowDown');
  await reader.waitForSelector('#fresh:not([hidden])');
  same('what is being read stays', (await titles(reader))[0], 'Old 400');
  same('the new ones wait', await reader.locator('#fresh').textContent(), 'Show 70 new improvements');
  await reader.locator('#fresh').click();
  same('and come on a click', (await titles(reader))[0], 'Tree 500');
  await reader.context().close();
}
await browser.close();
server.kill();
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
