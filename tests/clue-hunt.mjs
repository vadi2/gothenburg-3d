// The clue hunt (src/features/clue-hunt.js). Its clues against the real histories: they exist, in both languages, and give neither name nor a year away that is not
// in the text. Then the game: a wrong try, hints, a find, the album, also after loading again and where the browser stores nothing; and that nothing is left of
// it when it is off. A steered browser begins without the game, so the visits here ask with ?hunt, or say that nobody steers them. Build first (npm run build).
// Usage: node tests/clue-hunt.mjs [outDir]
// run-all: 90 s, 4 GB
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { choose, closer, createAlbum, HINTS, north, progress, roughly, startsOn, stops, towards } from '../src/ui/clue-hunt-state.js';
import { GRADES, isDrawn, METAL, stamp, yearOn } from '../src/ui/clue-hunt-stamps.js';
import { gameReady, paceFrames, screenshot, startUndrawn, drawOnce } from './lib/frames.mjs';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${ok ? '' : detail}`); if (!ok) failed++; };
const same = (name, got, want) => check(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

// ---------- The clues
const { clues } = JSON.parse(readFileSync('public/data/clues.json', 'utf8')), { histories } = JSON.parse(readFileSync('public/data/histories.json', 'utf8'));
const album = readFileSync('src/ui/clue-hunt-album.js', 'utf8'), story = new Map(histories.map((h) => [h.id, h]));
const COMMON = new Set(['kyrkan', 'kyrka', 'gamla', 'nya', 'stora', 'huset', 'hus', 'skolan', 'göteborgs', 'gothenburg', 'svenska', 'och', 'the', 'old', 'church']); // words that name nothing by themselves
const words = (text) => text.toLowerCase().match(/[\p{L}\d]+/gu) ?? [], faults = [];
for (const { id, area, theme, ...clue } of clues) {
  const h = story.get(id), bad = (why) => faults.push(`${id}: ${why}`);
  if (!h) { bad('no such history'); continue; }
  if (!isDrawn(id)) bad('no picture for its stamp');
  else try { if (/NaN|undefined/.test(stamp({ id, theme }, h.years.en ?? h.years, 'gold'))) bad('a fault in its stamp'); } catch (err) { bad(`its stamp: ${err.message}`); }
  for (const group of [area, theme]) if (!album.includes(`['${group}', `)) bad(`no "${group}" in the album`);
  const known = new Set(`${JSON.stringify(h.years)} ${h.en} ${h.sv}`.match(/\d+/g)), names = words(h.name).filter((w) => w.length > 2 && !COMMON.has(w));
  for (const lang of ['en', 'sv']) {
    if (clue[lang]?.length !== HINTS || clue[lang].some((text) => !text?.trim())) { bad(`${lang}: not ${HINTS} texts`); continue; }
    const text = clue[lang].join(' ');
    if (text.toLowerCase().includes(h.name.toLowerCase())) bad(`${lang}: says its name`);
    for (const w of names) if (words(text).includes(w)) bad(`${lang}: says "${w}" of its name`);
    for (const n of text.match(/\d{3,}/g) ?? []) if (!known.has(n) && !(n.endsWith('00') && [...known].some((k) => k.length === 4 && k.startsWith(n.slice(0, 2))))) bad(`${lang}: ${n} is not in its history`);
  }
}
same(`${clues.length} clues`, faults, []);
same('each only once', clues.length, new Set(clues.map(({ id }) => id)).size);

// ---------- Its rules
const memory = (kept = {}) => ({ kept, get: (k) => kept[k] ?? null, set: (k, v) => { kept[k] = v; } });
const starts = (search, automatic, saved) => startsOn(search, automatic, memory(saved ? { 'g3d-hunt': saved } : {}));
same('on for a visitor, also after it was switched on', [starts('', false), starts('', false, 'on')], [true, true]);
same('off once it was switched off, in a test, and with ?explore', [starts('', false, 'off'), starts('', true), starts('?explore', false, 'on')], [false, false, false]);
same('?hunt wins', starts('?hunt', true, 'off'), true);
{
  const store = memory(), one = createAlbum(store), two = createAlbum(store);
  one.see('a', 2); one.add('a', '2026-01-02'); two.add('b', '2026-01-03');
  const again = createAlbum(store);
  same('two tabs fill one album', [again.find('a'), again.find('b')], [{ hints: 2, day: '2026-01-02' }, { hints: 1, day: '2026-01-03' }]);
  again.see('c', 3); again.see('c', 2);
  same('a hint once seen stays seen', createAlbum(store).hints('c'), 3);
  createAlbum(store).now = 'd'; one.now = 'e';
  same('also when another tab writes', createAlbum(store).hints('c'), 3);
  for (const broken of ['{', '7', 'null', '{"found":{"a":[9,"x"],"b":4},"hints":{"c":"d"},"now":3}']) {
    const a = createAlbum(memory({ 'g3d-hunt-album': broken }));
    same(`an album that is ${broken}`, [a.has('a'), a.has('b'), a.hints('c'), a.now], [false, false, 1, null]);
  }
  const list = [{ id: 'near' }, { id: 'easy', easy: true }, { id: 'far' }], far = ({ id }) => ({ near: 300, easy: 900, far: 5000 })[id], fresh = createAlbum(memory());
  same('the first is an easy one', choose(list, fresh, far).clue.id, 'easy');
  same('but not from the other end of the city', choose([{ id: 'near' }, { id: 'easy', easy: true }], fresh, ({ id }) => ({ near: 300, easy: 4000 })[id]).clue.id, 'near');
  same('nor a long ride away, with a house right here', choose([{ id: 'here' }, { id: 'easy', easy: true }], fresh, ({ id }) => ({ here: 20, easy: 1800 })[id]).clue.id, 'here');
  fresh.add('easy', '');
  same('then the nearest', choose(list, fresh, far).clue.id, 'near');
  same('not the one put aside', choose(list, fresh, far, new Set(['near'])).clue.id, 'far');
  same('progress', progress(list, fresh), [1, 3]);
  const near = (rest) => choose([{ id: 'easy' }, { id: 'beside' }, { id: 'rest' }], fresh, ({ id }) => (id === 'beside' ? 100 : rest)).clue.id;
  same('one right here waits for one a little farther on, not for one far off', [near(500), near(2000)], ['rest', 'beside']);
  fresh.add('near', ''); fresh.add('far', '');
  same('none left', choose(list, fresh, far), null);
}
same('north of the river is Hisingen', clues.filter((c) => north(...story.get(c.id).at[0]) !== (c.area === 'hisingen')).map((c) => c.id), []);
same('the banks by the bridges', [[-3640, 2330], [-3970, 1490], [7, -350], [-200, -1300], [2500, 1000]].map(([x, z]) => north(x, z)), [false, true, false, true, false]);
// "Take me closer": 300 m off, on the side one comes from if there is a street, never over the river.
const anywhere = (x, z) => ({ x, z }), spot = ({ x, z }) => [Math.round(x), Math.round(z)];
same('closer, from the south', spot(closer({ x: 500, z: 500 }, { x: 500, z: 3000 }, anywhere)), [500, 800]);
same('closer, where no street is in the south', spot(closer({ x: 500, z: 500 }, { x: 500, z: 3000 }, (x, z) => (z > 510 ? null : { x, z }))), [800, 500]);
same('closer, over the river', north(...spot(closer({ x: -200, z: -800 }, { x: 0, z: 2000 }, anywhere))), true);
same('closer, where the nearest street is farther off', spot(closer({ x: 500, z: 500 }, { x: 500, z: 3000 }, (x, z) => (Math.hypot(x - 500, z - 500) < 350 ? null : { x, z }))), [500, 900]);
same('closer, without a street', closer({ x: 0, z: 0 }, { x: 0, z: 900 }, () => null), null);
same('round distances', [3, 74, 330, 2480].map(roughly), [10, 70, 350, 2500]);
same('directions', [towards(0, -5), towards(5, 5), towards(-5, 0)], ['north', 'south-east', 'west']);
same('the year on a stamp', ['1844–1849', '1906 and about 1946', '1906 och omkring 1946', '1810–1950s', '1810–1950-talet', '1880-talet och 1910-talet', 'probably 1350–1400', '2015, 2024', 'around 1730', '1700s or 1806', '1700-talet eller 1806'].map(yearOn), ['1849', '1906', '1906', '1810', '1810', '', '', '2015', '', '', '']);
check('three different stamps', new Set(GRADES.map((g) => stamp(clues[0], '1874', g))).size === 3);

// ---------- In the game
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

const SOFTWARE = 'gothenburg3d.software';

/** A browser of its own. `person`: it says that nobody steers it. `met`: it has read what the game is. `storage`: what is remembered; null: it refuses to store. */
async function visitor({ person = false, storage = {}, met = true, news = false, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...options }), page = await context.newPage(), errors = [], asked = [];
  page.setDefaultNavigationTimeout(900_000); page.setDefaultTimeout(300_000); // a slow machine is no fault
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('request', (r) => { if (/clues\.json|histories\.json/.test(r.url())) asked.push(new URL(r.url()).pathname.split('/').pop()); });
  if (person) await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
  if (storage === null) await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('no', 'SecurityError'); } }));
  if (news) { // the published game. true: somebody switched the news on, the longest line of a busy day; 'off': as it comes, and the list is lost
    const now = Date.now(), updates = Array.from({ length: 288 }, (_, i) => ({ id: i + 1, agent: 'T07', title: 'Roofs', at: now - i, pictures: [] }));
    await context.route('**/updates.json', (route) => (news === 'off' ? route.abort() : route.fulfill({ json: { at: now, from: now - 9e8, scanned: 100, open: [], updates } })));
    await context.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
    await context.route((url) => url.pathname === '/', async (route) => {
      const answer = await route.fetch();
      return route.fulfill({ response: answer, body: (await answer.text()).replace('</head>', `<meta name="updates" content="${new Date(now).toISOString()}"></head>`) });
    });
    if (news === true) storage = { ...storage, 'g3d-news': 'on' };
  }
  await paceFrames(page);
  await startUndrawn(page);
  const open = async (query = '', houses = true, at = 'x=0&z=0') => { // most of it needs no houses, and is there sooner without
    const only = `${houses ? 'roads,buildings,' : ''}histories,clue-hunt,touch-controls,look-around,map-gestures,minimap,audio,sky,skyline${news ? ',sky-controls,live-card,quality-control' : ''}`;
    await page.goto(`http://localhost:${PORT}/?ride&${at}&t=14&only=${only}${query}${query.includes('lang=') ? '' : '&lang=en'}`, { waitUntil: 'commit' });
    await gameReady(page);
    await page.evaluate(() => new Promise((r) => { let n = 0; window.__game.ctx.onUpdate(() => { if (++n === 3) r(); }); })); // the game is made in the first frame
  };
  if (storage) { // once, not at each load
    await context.route('**/seed', (route) => route.fulfill({ contentType: 'text/html', body: '' }));
    await page.goto(`http://localhost:${PORT}/seed`);
    await page.evaluate((all) => { for (const [k, v] of Object.entries(all)) localStorage.setItem(k, v); }, { ...met && { 'g3d-hunt-met': 'yes' }, ...storage });
  }
  return { page, context, open, errors, asked };
}
const card = (page) => page.evaluate(() => { const c = document.getElementById('clue-hunt'); return c?.checkVisibility() ? c.innerText : null; });
const say = (page) => page.evaluate(() => document.querySelector('#clue-hunt .say').textContent);
const saved = (page, key) => page.evaluate((k) => localStorage.getItem(k), key);
const placeOf = (page) => page.evaluate(() => window.__game.ctx.hunt.clue);
/** Stands at a place, looking at another, and says "this is it"; all in one go, so that no frame moves the camera meanwhile. */
const guess = (page, [x, z], [tx, tz], speed = 0) => page.evaluate(([x, z, tx, tz, speed]) => {
  const { ctx } = window.__game, { player, camera } = ctx, y = ctx.heightAt(x, z) + 1.6;
  player.position.set(x, y - 1.6, z);
  player.speed = speed;
  camera.position.set(x, y, z);
  camera.lookAt(tx, y, tz);
  camera.updateMatrixWorld();
  ctx.hunt.guess();
  player.speed = 0;
}, [x, z, tx, tz, speed]);
/** Goes round the building of the clue until one sees it, and finds it. */
async function find(page) {
  const [x, z] = story.get(await placeOf(page)).at[0];
  for (const r of [25, 40, 55, 70]) for (let a = 0; a < 16; a++) {
    const from = [x + r * Math.sin(a * Math.PI / 8), z + r * Math.cos(a * Math.PI / 8)];
    if (await page.evaluate(([px, pz]) => !!window.__game.ctx.blockedAt(px, pz), from)) continue;
    await guess(page, from, [x, z]);
    if (!await placeOf(page)) return true;
  }
  return false;
}
const click = (page, text) => page.evaluate((t) => { [...document.querySelectorAll('#clue-hunt button, #clue-album button')].find((b) => b.checkVisibility() && b.textContent.startsWith(t)).click(); }, text);
/** The game back on, from the menu. Its card is there a frame later. */
const switchOn = async (page) => {
  await page.click('#clue-hunt-toggle');
  await page.waitForFunction(() => document.getElementById('clue-hunt')?.checkVisibility());
};
const album_ = (page) => page.evaluate(() => { const d = document.querySelector('#clue-album[open]'); return d && { sum: d.querySelector('.sum').textContent, stamps: d.querySelectorAll('.stamp').length, empty: d.querySelectorAll('.empty').length }; });

async function game() { // The whole game, once
  const { page, context, open, errors, asked } = await visitor({ storage: { 'g3d-hunt-album': JSON.stringify({ found: {}, hints: {}, now: 'tyska-kyrkan' }) } }), all = clues.length;
  await open('', false);
  same('a steered browser does not see it', [await card(page), asked.length, await page.evaluate(() => document.getElementById('explore-link').checkVisibility())], [null, 0, false]);
  await open('&hunt');
  const tyska = clues.find(({ id }) => id === 'tyska-kyrkan');
  check('the clue one was at', (await card(page))?.includes(tyska.en[0]), await card(page));
  same('its texts are fetched once', asked.sort(), ['clues.json', 'histories.json']);
  await guess(page, [0, 30], [10, -60]);
  check('a wrong building is named, and how far it is', /^That’s Börsen\. Not the one\. It’s about \d+ m from here\.$/.test(await say(page)), await say(page));
  await guess(page, [-90, 340], [-88, 297]);
  check('colder', /And you’re getting colder\.$/.test(await say(page)), await say(page));
  await guess(page, [0, 30], [10, -60]);
  check('warmer', /But you’re getting warmer\.$/.test(await say(page)), await say(page));
  same('an answer does not move the clue, and goes after a while', await page.evaluate(() => {
    const { hunt } = window.__game.ctx, top = () => ['.texts', '.acts'].map((q) => Math.round(document.querySelector(`#clue-hunt ${q}`).getBoundingClientRect().top)), seen = () => document.querySelector('#clue-hunt .say').checkVisibility(), before = [seen(), ...top()];
    for (let i = 0; i < 40; i++) hunt.update(0.25);
    return [before[0], seen(), JSON.stringify(top()) === JSON.stringify(before.slice(1))];
  }), [true, false, true]);
  await page.evaluate(() => { const { ctx } = window.__game; ctx.player.position.set(-104, 0, 88); ctx.player.speed = 9; ctx.hunt.update(0.3); });
  same('riding past finds nothing by itself', await placeOf(page), 'tyska-kyrkan');
  await page.keyboard.press('KeyI');
  check('a hint, and how far from here', (await card(page)).includes(tyska.en[1]) && /From here: about \d+ m to the /.test(await card(page)) && !(await card(page)).includes(tyska.en[2]), await card(page));
  // As if the signs were on, and that of the church in the left half of the picture: its card would open where the stamp is.
  await page.evaluate(async () => { const { histories } = window.__game.ctx, signs = histories.make(await histories.fetch()); Object.assign(signs.place('tyska-kyrkan'), { on: true, left: 100 }); });
  await page.evaluate(() => { const { audio } = window.__game.ctx, { stamp } = audio; window.__stamps = []; audio.stamp = (marked) => { stamp(marked); window.__stamps.push(marked); }; }); // the sound itself: tests/audio.mjs
  await guess(page, [-104, 88], [-104, 52]);
  same('its sound is asked for once, without a postmark', await page.evaluate(() => [window.__stamps, document.querySelectorAll('#clue-hunt .mark').length]), [[false], 0]);
  check('found', /Found[^]*Tyska kyrkan[^]*Just one hint: a silver stamp\.\s+Nordstaden: 1 of \d/.test(await card(page)), await card(page));
  same('its story is open', await page.evaluate(() => document.querySelector('#histories .card:not([hidden]) h2')?.textContent), 'Tyska kyrkan');
  check('so there is no button for it', !(await card(page)).includes('Its story'), await card(page));
  await drawOnce(page);
  await screenshot(page, { path: `${out}/clue-hunt-found.png` });
  await page.keyboard.press('KeyJ');
  same('the album', await album_(page), { sum: `1 of ${all}`, stamps: 1, empty: all - 1 });
  await page.evaluate(() => { document.querySelector('#clue-album').scrollTop = 900; });
  await click(page, 'By theme');
  same('the other tab begins at its top', await page.evaluate(() => document.querySelector('#clue-album').scrollTop), 0);
  same('by theme, too', await album_(page), { sum: `1 of ${all}`, stamps: 1, empty: all - 1 });
  await screenshot(page, { path: `${out}/clue-hunt-album.png` });
  await page.keyboard.press('Escape');
  same('Escape closes the album and nothing else', [await album_(page), await page.evaluate(() => window.__game.ctx.mode)], [null, 'ride']);
  same('the nearest district comes first', await page.evaluate(() => {
    const { ctx } = window.__game, at = ctx.player.position.clone(), first = [];
    for (const [x, z] of [[-3400, 1720], [2300, -900]]) { // by the river, Hisingen opposite; Gamlestaden
      ctx.hunt.page.close(); ctx.player.position.set(x, 0, z); ctx.hunt.page.open();
      document.querySelector('#clue-album .tabs button').click();
      first.push(document.querySelector('#clue-album h3').firstChild.data);
    }
    ctx.player.position.copy(at); ctx.hunt.page.close(); return first;
  }), ['Masthugget and Majorna', 'East of the centre']);
  // The list of keys, where the story lies, waits until it is closed.
  const keysShown = () => page.evaluate(() => { const list = document.querySelector('#hud-help'); return [list.classList.contains('shown'), getComputedStyle(list).visibility]; });
  const keys = () => page.evaluate(() => document.querySelector('#help-toggle').click()); // opened by hand it stays
  await keys();
  same('no list of keys under the story', await keysShown(), [true, 'hidden']);
  // Another building's story, from its sign or the album: the button leads back.
  await page.evaluate(async () => { const { histories } = window.__game.ctx, tales = histories.make(await histories.fetch()); tales.tell(tales.place('borsen')); });
  await page.waitForFunction(() => [...document.querySelectorAll('#clue-hunt .acts button')].some((b) => b.textContent === 'Its story' && b.checkVisibility()), null, { timeout: 300_000 });
  await click(page, 'Its story');
  same('beside the story of another building the button is back, and opens its own', await page.evaluate(() => document.querySelector('#histories .card:not([hidden]) h2')?.textContent), 'Tyska kyrkan');
  await click(page, 'Next clue');
  const second = await placeOf(page);
  check('the next clue', !!second && second !== 'tyska-kyrkan' && (await card(page)).includes(clues.find(({ id }) => id === second).en[0]), second);
  same('and the story is closed', await page.evaluate(() => document.querySelector('#histories .card:not([hidden])')), null);
  await page.waitForFunction(() => getComputedStyle(document.querySelector('#hud-help')).visibility === 'visible', null, { timeout: 300_000 }); // the keys are back, after their fade
  await keys();
  await click(page, 'Another clue');
  check('another one', ![null, second, 'tyska-kyrkan'].includes(await placeOf(page)), await placeOf(page));
  // Standing before it for a while, without a key; stepped here, so that it takes no time.
  await page.evaluate(() => { window.__game.ctx.hunt.page.open(); document.querySelector('#clue-album .empty').click(); });
  await page.waitForFunction(() => !document.querySelector('#clue-album[open]'));
  const third = await placeOf(page);
  check('a clue taken in the album', !!third, third);
  check('and found', await find(page), third);
  check('without a hint: gold', (await card(page)).includes('a gold stamp.'), await card(page));
  await click(page, 'Next clue');
  // "This is it" while riding by at full speed, looking down the road: before it, beside it and just past it; not long after, nor at a house farther away.
  same('riding by at full speed, "this is it" is enough', await page.evaluate(async (at) => {
    const { ctx } = window.__game, { player, camera, hunt } = ctx, got = [], ride = 12;
    for (const when of ['before', 'beside', 'behind', 'long behind', 'farther away', 'then a jump']) {
      if (!hunt.clue) { [...document.querySelectorAll('#clue-hunt .main')].find((b) => b.textContent.startsWith('Next clue')).click(); }
      const [x, z] = at[hunt.clue], aside = when === 'farther away' ? 160 : 45, stop = { before: -30, beside: 0, behind: 75, 'long behind': 190, 'farther away': 0, 'then a jump': 0 }[when];
      player.speed = ride;
      for (let along = -150; along <= stop; along += ride * 0.25) {
        player.position.set(x + along, 0, z + aside);
        camera.position.set(x + along, 2, z + aside); camera.lookAt(x + along + 50, 2, z + aside); camera.updateMatrixWorld();
        hunt.update(0.25);
      }
      if (when === 'then a jump') player.position.x += 3000;
      hunt.guess();
      got.push([when, !hunt.clue]);
    }
    player.speed = 0;
    return got;
  }, Object.fromEntries(clues.map(({ id }) => [id, story.get(id).at[0]]))), [['before', true], ['beside', true], ['behind', true], ['long behind', false], ['farther away', false], ['then a jump', false]]);
  const [x, z] = story.get(await placeOf(page)).at[0], lingered = await page.evaluate(({ x, z }) => {
    const { ctx } = window.__game, { player, camera } = ctx, step = (dt) => ctx.hunt.update(dt);
    player.speed = 6; step(0.3); // however long it stood here until now
    for (let r = 8; r < 70; r += 6) for (let a = 0; a < 6.28; a += 0.2) {
      const px = x + r * Math.sin(a), pz = z + r * Math.cos(a), y = ctx.heightAt(px, pz) + 1.6;
      if (ctx.blockedAt(px, pz)) continue;
      player.position.set(px, y - 1.6, pz); player.speed = 0;
      camera.position.set(px, y, pz); camera.lookAt(x, y, z); camera.updateMatrixWorld();
      step(1);
      if (!ctx.hunt.clue) return 'too soon';
      step(1.5);
      if (!ctx.hunt.clue) return 'found';
      player.speed = 6; step(0.3); // on to the next place
    }
    return 'never';
  }, { x, z });
  same('standing before it for two seconds is enough', lingered, 'found');
  await open('&hunt', false);
  same('the album is still there after loading again', await page.evaluate(() => { window.__game.ctx.hunt.page.open(); return document.querySelector('#clue-album .sum').textContent; }), `6 of ${all}`);
  await page.keyboard.press('Escape');
  same('no errors', [errors, await page.evaluate(() => window.__game.errors)], [[], []]);
  await context.close();
}

async function without() { // Somebody who does not want it
  const { page, context, open, errors, asked } = await visitor({ person: true, storage: { [SOFTWARE]: 'yes' } }); // it has read that there is no graphics card: src/core/graphics-card.js
  await page.addInitScript(() => addEventListener('DOMContentLoaded', () => { window.link = document.getElementById('explore-link'); }));
  await open('&explore', false);
  same('?explore: no card, nothing fetched, nothing remembered', [await card(page), asked.length, await saved(page, 'g3d-hunt')], [null, 0, null]);
  await open('', false);
  check('on by itself for a person', (await card(page))?.startsWith('Clue'), await card(page));
  same('a word how to get it back', await page.evaluate(() => { // in one go: it stays for some seconds
    [...document.querySelectorAll('#clue-hunt button')].find((b) => b.textContent === 'Just explore').click();
    return [document.getElementById('clue-hunt').innerText, localStorage.getItem('g3d-hunt')];
  }), ['The clues are off. “Clues” in the menu brings them back.', 'off']);
  await page.waitForFunction(() => document.getElementById('clue-hunt').hidden);
  asked.length = 0;
  await open('', false);
  same('off is remembered', [await card(page), asked.length, await page.evaluate(() => document.getElementById('clue-hunt'))], [null, 0, null]);
  await page.keyboard.press('KeyX'); await page.keyboard.press('KeyJ');
  same('and its keys do nothing', [await card(page), await album_(page)], [null, null]);
  await switchOn(page);
  same('the menu brings it back', [await saved(page, 'g3d-hunt'), await page.getAttribute('#clue-hunt-toggle', 'aria-pressed')], ['on', 'true']);
  await page.click('#clue-hunt-toggle');
  same('and takes it away again, with nothing left', [await card(page), await saved(page, 'g3d-hunt')], [null, 'off']);
  // The way out on the start screen, pressed when the game is already prepared.
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('g3d-hunt-met', 'yes'); });
  await page.evaluate((k) => localStorage.setItem(k, 'yes'), SOFTWARE);
  await open('', false);
  same('the way out on the start screen', await page.evaluate(() => {
    window.link.click();
    return [window.__game.ctx.clues, document.getElementById('clue-hunt-toggle').getAttribute('aria-pressed'), document.getElementById('clue-hunt').checkVisibility(), location.search.endsWith('&explore'), localStorage.getItem('g3d-hunt')];
  }), [false, 'false', false, true, null]);
  // Texts that do not come.
  let status = 500;
  await context.route('**/clues.json', (route) => (status === 200 ? route.continue() : route.fulfill({ status })));
  await open('', false);
  const word = () => page.evaluate(() => { const b = document.getElementById('clue-hunt-toggle'); return [b.textContent, b.getAttribute('aria-pressed')]; });
  same('without its texts the city opens, and the menu says so', [await word(), await card(page), await saved(page, 'g3d-hunt')], [['No clues, try again', 'false'], null, null]);
  status = 200;
  await switchOn(page);
  same('trying again helps', await word(), ['Clues', 'true']);
  // The story of the very building, read before it is found.
  same('a sign that tells it costs the hints', await page.evaluate(async () => {
    const { ctx } = window.__game, { histories, hunt } = ctx, signs = histories.make(await histories.fetch());
    signs.tell(signs.place(hunt.clue)); signs.close();
    return [document.querySelector('#clue-hunt .say').textContent, document.querySelectorAll('#clue-hunt .hint').length];
  }), ['Well, that sign gives it away: this is the one.', 2]);
  // The names on the horizon, all of them in sight without houses: every one but the answer.
  await page.evaluate(() => localStorage.setItem('g3d-hunt-album', JSON.stringify({ found: {}, hints: {}, now: 'domkyrkan' })));
  await open('', false);
  const named = () => page.evaluate(async () => {
    const { ctx } = window.__game, p = ctx.player, names = new Set(), frames = (n) => new Promise((r) => { ctx.onUpdate(() => { if (--n === 0) r(); }); });
    for (let i = 0; i < 4; i++) {
      p.spawn(0, 0, Math.atan2(-88, 297) + (i - 1.5) * 0.3);
      p.speed = 0;
      await frames(60);
      for (const b of document.querySelectorAll('#skyline .on b')) names.add(b.textContent);
    }
    return [ctx.hunt.clue, names.has('Domkyrkan'), names.size > 1];
  });
  same('no name on the horizon tells the answer', await named(), ['domkyrkan', false, true]);
  await page.click('#clue-hunt-toggle');
  same('without the game it is there', await named(), ['domkyrkan', true, true]);
  await switchOn(page);
  // Far from everything, and nothing left to find.
  await page.evaluate(() => { const { ctx } = window.__game; ctx.player.position.x += 9000; [...document.querySelectorAll('#clue-hunt button')].find((b) => b.textContent === 'Another clue').click(); });
  check('a clue far away is only offered', /^Clue[^]*The next clue is \d+(\.\d)? km away, to the north-west\./.test(await card(page)) && await placeOf(page) === null, await card(page));
  // Nobody chose that one: riding back, a clue that is near takes its place.
  await page.evaluate(() => { const { ctx } = window.__game; ctx.player.position.x -= 9000; ctx.hunt.update(0.3); });
  check('riding to where clues are, one comes', await placeOf(page) !== null, await card(page));
  const fill = (list) => page.evaluate((found) => localStorage.setItem('g3d-hunt-album', JSON.stringify({ found })), Object.fromEntries(list.map(({ id }) => [id, [1, '2026-01-02']])));
  const filled = clues.filter(({ area, id }) => area !== 'hisingen' || id === 'karlatornet');
  await fill(filled);
  await open('', false);
  check('a clue over the river is only offered', (await card(page)).includes('That is across the river.') && await placeOf(page) === null, await card(page));
  await page.keyboard.press('KeyJ');
  same('full districts are the last in the album', await page.evaluate(() => [...document.querySelectorAll('#clue-album section')].map((s) => s.classList.contains('full'))), [false, ...Array(new Set(clues.map((c) => c.area)).size - 1).fill(true)]);
  same('the places to find come after the found ones, the nearest first', await page.evaluate(() => {
    const far = [...document.querySelectorAll('#clue-album section:not(.full) .empty span')].map((e) => parseFloat(e.textContent) * (/km/.test(e.textContent) ? 1000 : 1)).filter((m) => m);
    return far.length > 5 && !!document.querySelector('#clue-album li:has(.stamp) + li:has(.empty)') && far.every((m, i) => !i || m >= far[i - 1]) && !document.querySelector('#clue-album li:has(.empty) ~ li:has(.stamp)');
  }), true);
  same('a full district has its postmark, with the day of its last find', await page.evaluate(() => {
    const all = [...document.querySelectorAll('#clue-album section')], one = all.find((s) => s.querySelector('h3').textContent.startsWith('Haga'));
    return [all.filter((s) => !!s.querySelector('.mark') !== s.classList.contains('full')).length, [...one.querySelectorAll('.mark text')].map((e) => e.textContent.trim())];
  }), [0, ['HAGA', '2 JAN 2026', `All ${clues.filter(({ area }) => area === 'haga').length}`]]);
  await click(page, 'By theme');
  const full = await page.evaluate(() => [...document.querySelectorAll('#clue-album section')].map((s) => s.classList.contains('full')));
  check('and full themes', full.includes(true) && full.includes(false) && full.lastIndexOf(false) < full.indexOf(true), String(full));
  await page.keyboard.press('Escape');
  /** What the game draws on the big map: [stamps, circles], and in `stamps` the colour and place of each. */
  let stamps = [];
  const onMap = async () => {
    const drawn = await page.evaluate(() => {
      const all = { stamps: [], circles: 0 }, g = { beginPath() {}, fill() {}, stroke() {}, strokeRect() {}, arc() { all.circles++; }, fillRect(x, y) { all.stamps.push([this.fillStyle, x, y]); } };
      for (const mark of window.__game.ctx.mapMarks) mark(g, { x: 100, z: -50, px: 2 });
      return all;
    });
    stamps = drawn.stamps;
    return [stamps.length, drawn.circles];
  };
  same('every find is on the map', await onMap(), [filled.length, 0]);
  await page.click('#clue-hunt-toggle');
  same('without the game none is', await onMap(), [0, 0]);
  await switchOn(page);
  await page.evaluate(() => localStorage.setItem('g3d-hunt-album', JSON.stringify({ now: 'karlatornet', found: { borsen: [3, '2026-01-02'] } })));
  await open(); // with streets
  await onMap();
  const [bx, bz] = story.get('borsen').at[0];
  same('its stamp stands above it, in bronze', [stamps.length, stamps[0]?.[0], ...stamps[0].slice(1).map(Math.round)], [1, METAL.bronze, Math.round((bx - 100) * 2 - 5), Math.round((bz + 50) * 2 - 22)]);
  // There is a street to be put down on near every building: in the city, or on the map of the land beyond, which comes a little later.
  await page.waitForFunction(() => window.__game.ctx.minimap.engine.reach, null, { timeout: 200000 });
  const spots = [], to = (id) => { const [x, z] = story.get(id).at[0]; return { x, z }; }, streets = new Map();
  for (const { id } of clues) closer(to(id), { x: 0, z: 0 }, (x, z, r) => { spots.push([x, z, r]); return null; });
  (await page.evaluate(([all, ok]) => { const may = (0, eval)(ok); return all.map(([x, z, r]) => { const s = window.__game.ctx.nearestRoad(x, z, r, may) ?? window.__game.ctx.minimap.engine.nearestFar(x, z, r); return s && { x: s.x, z: s.z }; }); }, [spots, `(${stops})`])).forEach((s, i) => streets.set(String(spots[i].slice(0, 2)), s));
  same('a street near every building', clues.filter(({ id }) => !closer(to(id), { x: 0, z: 0 }, (x, z) => streets.get(String([x, z])))).map(({ id }) => id), []);
  const offered = async () => [await placeOf(page), await page.evaluate(() => JSON.parse(localStorage.getItem('g3d-hunt-album')).now), /The next clue is .*Take me closer/s.test(await card(page))];
  same('but one that somebody chose is kept, and offered', await offered(), [null, 'karlatornet', true]);
  await page.evaluate(() => { const { loading } = window.__game.ctx; loading.active = true; document.querySelector('#clue-hunt .main').click(); loading.active = false; });
  same('nobody is moved while another place is being prepared', await offered(), [null, 'karlatornet', true]);
  // Closer, with the key: at once on the same bank, a few minutes away.
  await page.keyboard.press('KeyI');
  await page.waitForFunction(() => window.__game.ctx.hunt.clue && window.__game.ctx.mode === 'ride' && !window.__game.ctx.loading.active);
  const tower = histories.find(({ id }) => id === 'karlatornet').at[0], here = await page.evaluate(() => { const { x, z } = window.__game.ctx.player.position; return [x, z]; }), off = Math.hypot(here[0] - tower[0], here[1] - tower[1]);
  check('“Take me closer” does', await placeOf(page) === 'karlatornet' && off > 200 && off < 400 && north(...here), `${Math.round(off)} m, ${here}`);
  await page.keyboard.press('KeyI'); await page.keyboard.press('KeyI');
  same('with all hints a circle is on the map', await onMap(), [1, 1]);
  // One from the album that is far away says so first; and one can go there by oneself.
  await page.evaluate(() => window.__game.land(1200, 1200));
  await page.keyboard.press('KeyJ');
  await page.evaluate(() => document.querySelector('#clue-album .groups').lastElementChild.querySelector('.empty').click());
  check('one far away from the album is offered', /The next clue is .*I’ll ride there/s.test(await card(page)) && await placeOf(page) === null, await card(page));
  const chosen = (await offered())[1];
  await page.evaluate(() => window.__game.ctx.hunt.update(0.3));
  same('and nothing nearer takes its place', await offered(), [null, chosen, true]);
  await click(page, 'I’ll ride there');
  check('and its clue comes without a jump', await placeOf(page) !== null && await page.evaluate(() => Math.hypot(window.__game.ctx.player.position.x - 1200, window.__game.ctx.player.position.z - 1200) < 100), await card(page));
  await page.keyboard.press('KeyJ');
  await page.evaluate(() => [...document.querySelectorAll('#clue-album .empty')].find((b) => b.textContent.includes('Your clue now')).click());
  same('taken again it is on offer again', await offered(), [null, chosen, true]);
  await click(page, 'Another clue');
  const instead = await placeOf(page);
  check('one on offer can be put aside, too', instead !== null && instead !== chosen, instead);
  await page.keyboard.press('KeyJ');
  await page.evaluate(() => document.querySelector('#clue-album .groups').lastElementChild.querySelector('.empty').click());
  same('and be taken from the album after all', await offered(), [null, chosen, true]);
  await page.evaluate(([x, z]) => { const { ctx } = window.__game; ctx.player.position.set(x, 0, z); ctx.hunt.update(0.3); }, [story.get(chosen).at[0][0], story.get(chosen).at[0][1] - 500]);
  same('and whoever rides there gets it', await placeOf(page), chosen);
  // One far away, taken from the album in the air; then the game off and on.
  await page.evaluate(() => localStorage.removeItem('g3d-hunt-album'));
  await page.goto(page.url().replace('?ride&', '?'), { waitUntil: 'commit' });
  await gameReady(page);
  await page.waitForFunction(() => window.__game.ctx.hunt);
  await page.keyboard.press('KeyJ');
  await page.evaluate(() => { document.querySelector('#clue-album .groups').lastElementChild.querySelector('.empty').click(); window.__game.land(0, 0); });
  await page.waitForFunction(() => document.getElementById('clue-hunt').checkVisibility());
  await page.click('#clue-hunt-toggle');
  await switchOn(page);
  check('off and on again, the card says where it is', /The next clue is/.test(await card(page)), await card(page));
  same('taken in the air, one near comes only on the ground', await page.evaluate(() => {
    const { ctx } = window.__game, { hunt } = ctx;
    ctx.mode = 'fly';
    hunt.page.open();
    document.querySelector('#clue-album .empty').click();
    const above = !!hunt.clue;
    ctx.mode = 'ride';
    hunt.update(0.3);
    return [above, !!hunt.clue];
  }), [false, true]);
  await page.evaluate(() => localStorage.removeItem('g3d-hunt-album'));
  await open('', false, 'x=-1950&z=100');
  const swapped = [];
  for (let i = 0; i < 5; i++) { swapped.push(await placeOf(page)); await click(page, 'Another clue'); }
  same('on Hisingen its own clues come, round and round', swapped.map((id) => clues.find((c) => c.id === id)?.area), Array(5).fill('hisingen'));
  // Out where only the map knows the streets.
  await fill(clues.filter(({ id }) => id !== 'utby-kyrka'));
  await open();
  await page.waitForFunction(() => window.__game.ctx.minimap.engine.reach, null, { timeout: 200000 });
  const where = () => page.evaluate(() => { const { x, z } = window.__game.ctx.player.position; return [x, z]; }), before = await where();
  await page.evaluate(() => { const { engine } = window.__game.ctx.minimap, { nearestFar } = engine; engine.nearestFar = () => null; window.__game.ctx.hunt.hint(); engine.nearestFar = nearestFar; });
  check('without a street there it says so and stays on offer', /isn’t ready yet/.test(await say(page)) && /Take me closer/.test(await card(page)) && await placeOf(page) === null, await card(page));
  same('and nobody is moved', await where(), before);
  await click(page, 'Take me closer');
  await page.waitForFunction(() => window.__game.ctx.hunt.clue && window.__game.ctx.mode === 'ride' && !window.__game.ctx.loading.active, null, { timeout: 200000 });
  const utby = to('utby-kyrka'), [ux, uz] = await where(), left = Math.hypot(ux - utby.x, uz - utby.z);
  check('into the land beyond, too', await placeOf(page) === 'utby-kyrka' && left > 200 && left < 400, `${Math.round(left)} m`);
  await page.waitForFunction(() => document.getElementById('hud-street').textContent === 'Utby', null, { timeout: 200000 }); // the district has its name there, too
  // The last one of its district and of its theme.
  await fill(clues.filter(({ id }) => id !== 'tyska-kyrkan'));
  await open();
  check('the last one has no other', !(await card(page)).includes('Another clue') && !!await placeOf(page), await card(page));
  await guess(page, [-104, 88], [-104, 52]);
  check('a district and a theme are complete', /Nordstaden: all \d+ found\s+Houses of prayer: all \d+ found/.test(await card(page)), await card(page));
  same('a postmark on the stamp says so, too', await page.evaluate(() => [...document.querySelectorAll('#clue-hunt .stamp .mark textPath')].map((e) => e.textContent)), ['NORDSTADEN', new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase()]);
  const moving = () => page.evaluate(() => ['.stamp', '.mark'].map((q) => getComputedStyle(document.querySelector(`#clue-hunt ${q}`)).animationName));
  same('both come down', await moving(), ['stamped', 'marked']);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  same('and simply are there for who wants no motion', await moving(), ['none', 'none']);
  await page.emulateMedia({ reducedMotion: null });
  check('after the last one there is no next', !(await card(page)).includes('Next clue'), await card(page));
  await click(page, 'Look at the album');
  same('the day of a find is in the album', await page.evaluate(() => [...document.querySelectorAll('#clue-album li')].find((li) => li.textContent.includes('Feskekôrka')).querySelector('small').textContent), '2 Jan 2026');
  await page.keyboard.press('Escape');
  await fill(clues);
  await open('', false);
  check('all found', (await card(page)).includes(`You have found all ${clues.length} buildings.`), await card(page));
  await page.setViewportSize({ width: 360, height: 640 });
  await page.keyboard.press('KeyJ');
  same('on a phone no name in the album touches the next', await page.evaluate(() => {
    const names = [...document.querySelectorAll('#clue-album .stamp span')].map((e) => { const r = document.createRange(); r.selectNodeContents(e.firstChild); return [e.firstChild.textContent, r.getBoundingClientRect()]; });
    return !document.querySelector('#clue-album').open || names.length < 100 ? 'no album' : names.slice(1).filter(([, b], i) => { const [, a] = names[i]; return a.top < b.bottom && b.top < a.bottom && b.left - a.right < 3; }).map(([name]) => name);
  }), []);
  same('no errors', errors, []);
  await context.close();
}

async function first() { // Somebody who has never seen it
  const { page, context, open, errors } = await visitor({ met: false });
  await open('&hunt', false);
  check('first a word about what it is, and no clue yet', /How well do you know Gothenburg\?[^]*Press “This is it”\.[^]*Give me a clue[^]*Just explore/.test(await card(page)) && await placeOf(page) === null && await saved(page, 'g3d-hunt-met') === null, await card(page));
  await page.keyboard.press('KeyX');
  same('its key does nothing yet', await placeOf(page), null);
  const at = () => page.evaluate(() => document.activeElement.innerText.split('\n')[0]);
  same('with a mouse its first line is a title, not a button', await page.evaluate(() => { const line = document.querySelector('#clue-hunt .fold'); line.focus(); return document.activeElement === line; }), false);
  await page.focus('#clue-hunt .acts button');
  await page.keyboard.press('Enter');
  same('who presses its button with the keyboard stays on the card', await at(), 'This is it');
  const aloud = () => page.textContent('#clue-hunt-aloud'), hints = () => page.evaluate(() => [...document.querySelectorAll('#clue-hunt .texts p:not(.where)')].map((e) => e.textContent));
  same('and hears the clue', await aloud(), (await hints())[0]);
  await page.focus('#clue-hunt .acts button:nth-child(2)');
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  same('Enter held down asks for one hint, not for all, and the focus stays on that button', [(await hints()).length, await at()], [2, 'Hint']);
  await page.keyboard.up('Enter');
  same('of the clue only the new hint is read out', await aloud(), (await hints())[1]);
  await page.evaluate(() => { const { hunt } = window.__game.ctx; hunt.show(false, true); });
  check('switched off, that is read out', (await aloud()).startsWith('The clues are off.'), await aloud());
  await page.evaluate(() => { const { hunt } = window.__game.ctx; hunt.show(true); });
  same('and on again, all of the clue', await aloud(), (await hints()).join(' '));
  await page.evaluate(() => { window.heard = 0; new MutationObserver(() => { heard++; }).observe(document.getElementById('clue-hunt-aloud'), { childList: true, characterData: true, subtree: true }); const { ctx } = window.__game, line = document.querySelector('#clue-hunt .where').textContent; ctx.player.position.x += 400; ctx._update(0.3); window.moved = document.querySelector('#clue-hunt .where').textContent !== line; });
  same('how far it is changes on the way without being read out', await page.evaluate(() => [moved, heard, !!document.querySelector('#clue-hunt [aria-live]')]), [true, 0, false]);
  same('its count is read out, too', await page.getAttribute('#clue-hunt .count', 'aria-label'), `0 of ${clues.length}. Open the album (J)`);
  check('then the first clue', !!await placeOf(page) && (await card(page)).includes('This is it') && !(await card(page)).includes('How well'), await card(page));
  await open('&hunt', false);
  check('only once', !!await placeOf(page), await card(page));
  await page.keyboard.press('KeyJ');
  check('and it can be read again in the album', await page.evaluate(() => { const d = document.querySelector('#clue-album details'); d.open = true; return d.innerText.includes('Think you’re there?'); }));
  await page.keyboard.press('Escape');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('g3d-hunt-album', JSON.stringify({ found: { domkyrkan: [1, '2026-01-02'] } })); });
  await open('&hunt', false);
  check('not for who has found something', !!await placeOf(page), await card(page));
  same('no errors', errors, []);
  await context.close();
}

/** In the page: what lies on what, sticks out or is cut, in the window as it is now. */
async function measure(name) {
  const { ctx } = window.__game, c = document.getElementById('clue-hunt');
  await new Promise((r) => { let n = 0; ctx.onUpdate(() => { if (++n === 3) r(); }); });
  for (let i = 0; i < 6; i++) { document.documentElement.style.setProperty('--menu', `${document.getElementById('hud-menu').offsetHeight}px`); ctx._update(0.3); }
  dispatchEvent(new Event('resize'));
  const boxes = [...document.querySelectorAll('#clue-hunt, #hud-menu button, #sky-ui .sun i, #sky-ui .sun b, #touch button, #touch .stick, #live-card, #hud-street, #hud-speed, #hud-district, #credits-link, #updates-link, #contact-link, #hud-travel button')]
    .filter((e) => e.checkVisibility({ visibilityProperty: true })).map((e) => [e.id || e.className || e.textContent, e.getBoundingClientRect()]).filter(([, r]) => r.width && r.height), bad = [];
  boxes.forEach(([a, p], i) => boxes.slice(i + 1).forEach(([b, q]) => { if (p.left < q.right - 1 && p.right > q.left + 1 && p.top < q.bottom - 1 && p.bottom > q.top + 1) bad.push(`${a} on ${b}`); }));
  const k = document.getElementById('hud-help'), h = k.getBoundingClientRect(), r = c.getBoundingClientRect();
  if (k.classList.contains('shown') && r.width && r.left < h.right && r.right > h.left && r.top < h.bottom && r.bottom > h.top) bad.push('it lies on the list of keys');
  if (document.querySelector('#live-card .badge')?.checkVisibility({ visibilityProperty: true })) (window.__beside ??= new Set()).add(`${name} at ${innerWidth}`);
  const texts = c.querySelector('.texts'), touch = document.documentElement.classList.contains('touch'), needs = c.classList.contains('found') ? Math.max(...[...texts.children].map((e) => e.offsetHeight)) : touch ? texts.scrollHeight : 0; // with a mouse a clue may be scrolled
  if (c.checkVisibility() && needs - texts.clientHeight > 2) bad.push('its text is cut');
  if (r.left < 0 || r.right > innerWidth || r.bottom > innerHeight || [...c.querySelectorAll('button')].filter((b) => b.checkVisibility()).map((b) => b.getBoundingClientRect()).some((b) => b.bottom > r.bottom + 1 || b.right > r.right + 1)) bad.push('sticks out');
  return bad.map((b) => `${innerWidth} x ${innerHeight}, ${name}: ${b}`);
}

/** In the page, with a find on the card: whether it would hold the names of all the others, too, in the window as it is now, each with the longest lines
 *  below it. Which house was found is chance, and most districts have a shorter name (31 December). */
function names([all, below]) {
  const texts = document.querySelector('#clue-hunt.found .texts'), line = texts?.querySelector('strong'), own = line?.textContent;
  if (!line) return ['no find to put the names in'];
  const old = [...texts.querySelectorAll('p')];
  old.forEach((p) => p.remove());
  line.after(...below.map((text, i) => { const p = document.createElement('p'); p.className = i ? 'district full' : ''; p.textContent = text; return p; }));
  const cut = all.filter((name) => {
    line.textContent = name;
    dispatchEvent(new Event('resize')); // the card makes room
    return Math.max(...[...texts.children].map((e) => e.offsetHeight)) - texts.clientHeight > 2;
  });
  line.textContent = own;
  texts.querySelectorAll('p').forEach((p) => p.remove());
  line.after(...old);
  dispatchEvent(new Event('resize'));
  return cut.map((name) => `${innerWidth} x ${innerHeight}: a find called ${name} is cut`);
}
const NAMES = clues.map(({ id }) => story.get(id).name.replace(/ \(.*\)$/, ''));
/** The longest of each line below a name: how many hints, and the district and the theme that are complete with this find. */
const BELOW = {
  en: ['With all the hints: a bronze stamp.', 'Masthugget and Majorna: all 28 found', 'Museums and learning: all 28 found'],
  sv: ['Inte ett enda tips: ett märke i guld.', 'Masthugget och Majorna: alla 28 hittade', 'Kronan och försvaret: alla 28 hittade'],
};

/** On every size of phone, in both languages, with the longest clue, the news on and off: nothing over anything, and all of it readable. */
async function sizes() {
  for (const [lang, news] of [['en', true], ['sv', 'off'], ['sv', true]]) {
    const { page, context, open, errors } = await visitor({ met: false, news, viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });
    await open(`&hunt&lang=${lang}`, false);
    same('in its language', await page.evaluate(() => document.documentElement.lang), lang);
    const id = clues.toSorted((a, b) => b[lang].join('').length - a[lang].join('').length)[0].id, faults = [], how = `${lang}, ${news === 'off' ? 'news off' : 'with the news'}`;
    if (news === true) await page.waitForSelector('#live-card:not([hidden])', { state: 'attached' }); // a long clue lies over its line
    const look = async (what, answer = false) => {
      for (const [width, height] of [[360, 640], [412, 780], [480, 800], [780, 360], [667, 375], [844, 390]]) {
        await page.setViewportSize({ width, height });
        if (answer) faults.push(...await page.evaluate(async () => { // an answer comes in the place of the last line: what is above stays where it is
          const { ctx } = window.__game, frames = () => new Promise((r) => { let n = 0; ctx.onUpdate(() => { if (++n === 4) r(); }); });
          const top = () => ['.texts', '.acts'].map((q) => Math.round(document.querySelector(`#clue-hunt ${q}`).getBoundingClientRect().top));
          ctx.hunt.update(10); // the answer before this one is gone
          await frames();
          const before = top(), old = document.querySelector('#clue-hunt .say').checkVisibility();
          ctx.hunt.guess();
          await frames();
          const said = document.querySelector('#clue-hunt .say').checkVisibility(), after = top();
          return [old && 'the old answer still stands', !said && 'no answer', String(before) !== String(after) && `the answer moves the clue from ${before} to ${after}`].filter(Boolean).map((b) => `${innerWidth} px: ${b}`);
        }));
        faults.push(...await page.evaluate(measure, what));
      }
    };
    await look('the first words');
    await page.evaluate((want) => {
      const { ctx } = window.__game, { hunt } = ctx;
      ctx.boats ??= { berths: [{ x: 0, z: 0, stage: 'Lindholmspiren' }] }; // the longest name; only with the river there is one
      for (let i = 0; i < 300 && JSON.parse(localStorage.getItem('g3d-hunt-album'))?.now !== want; i++) { hunt.page.open(); const all = document.querySelectorAll('#clue-album .empty'); all[i % all.length].click(); }
    }, id);
    same(`the longest clue is far away, ${lang}`, await placeOf(page), null);
    await look('one far away');
    const fold = () => page.evaluate(() => document.querySelector('#clue-hunt .fold').click());
    await fold();
    await look('one far away, folded');
    same('folded it still says how far', await page.evaluate(() => [...document.querySelectorAll('#clue-hunt :is(.far, .link)')].map((e) => e.checkVisibility())), [true, false, false]);
    await fold();
    await page.evaluate(() => document.querySelector('#clue-hunt .acts button:not(.main)').click());
    same(`the longest clue, ${lang}`, await placeOf(page), id);
    await look('a clue');
    await fold();
    await look('folded');
    await fold();
    await page.evaluate(() => { const { hunt } = window.__game.ctx; hunt.hint(); hunt.hint(); });
    await look('all hints');
    for (const [width, height] of [[360, 640], [780, 360]]) { // and the texts of all the others: the longest does not always take the most lines
      await page.setViewportSize({ width, height });
      faults.push(...await page.evaluate(async (all) => {
        const { ctx } = window.__game, texts = document.querySelector('#clue-hunt .texts'), lines = [...texts.querySelectorAll('p:not(.where)')], own = lines.map((p) => p.textContent), bad = [];
        const frames = () => new Promise((r) => { let n = 0; ctx.onUpdate(() => { if (++n === 2) r(); }); });
        for (const [id, words] of [...all, ['', own]]) {
          lines.forEach((p, i) => { p.textContent = words[i]; });
          dispatchEvent(new Event('resize'));
          await frames();
          if (texts.scrollHeight - texts.clientHeight > 2) bad.push(`${innerWidth} px: ${id} is cut`);
        }
        return lines.length === 3 ? bad : ['not all hints are there'];
      }, clues.map((c) => [c.id, c[lang]])));
    }
    await look('a wrong answer', true);
    await page.evaluate(([x, z]) => { const { ctx } = window.__game; ctx.player.position.set(x + 5, 0, z); ctx.hunt.guess(); }, story.get(id).at[0]);
    same(`and found, ${lang}`, await placeOf(page), null);
    await look('a find');
    for (const [width, height] of [[360, 640], [412, 780], [780, 360], [667, 375]]) {
      await page.setViewportSize({ width, height });
      faults.push(...await page.evaluate(names, [NAMES, BELOW[lang]]));
    }
    await page.setViewportSize({ width: 360, height: 640 });
    await page.evaluate(() => document.querySelector('#clue-hunt .main').click());
    await page.evaluate(() => { const { hunt } = window.__game.ctx; hunt.hint(); hunt.hint(); });
    const deep = () => page.evaluate(async () => {
      const { ctx } = window.__game;
      await new Promise((r) => { let n = 0; ctx.onUpdate(() => { if (++n === 4) r(); }); });
      return [document.querySelector('#clue-hunt').classList.contains('deep'), document.querySelector('#touch .small').checkVisibility({ visibilityProperty: true })];
    });
    same('all hints: the card goes down over the buttons', await deep(), [true, false]);
    await page.evaluate(async () => { const { histories } = window.__game.ctx, tales = histories.make(await histories.fetch()); tales.tell(tales.place('borsen')); dispatchEvent(new Event('resize')); });
    same('a story lies over it', await page.evaluate(() => document.querySelector('#clue-hunt').checkVisibility()), false);
    await page.keyboard.press('Escape');
    same('also after a story lay over it', await deep(), [true, false]);
    await page.evaluate(() => [...document.querySelectorAll('#clue-hunt .link')].at(-1).click());
    same('"Just explore" gives the buttons back at once', await deep(), [false, true]);
    if (news === 'off') { // the word at its longest
      await page.evaluate(() => document.getElementById('news-toggle').click());
      await page.waitForFunction(() => document.getElementById('news-toggle').textContent === 'Försök igen');
      await look('riding, the news did not come');
    }
    await page.evaluate(() => { window.__game.ctx.mode = 'fly'; });
    await page.waitForSelector('html.flying', { state: 'attached' });
    same('the note that the clues are off does not fly along', await page.evaluate(() => { const c = document.getElementById('clue-hunt'); c.hidden = false; return c.checkVisibility(); }), false); // its 7 s may be over by now
    await look('from the air');
    same(`nothing lies on anything, and nothing is cut, ${how}`, faults, []);
    const beside = await page.evaluate(() => [...window.__beside ?? []]);
    if (news === 'off') same('the news were not there', beside, []);
    else for (const want of ['folded at 360', 'folded at 780', 'folded at 667', 'from the air at 360']) check(`the news were there too, ${lang}: ${want}`, beside.includes(want), beside.join(', '));
    same('no errors', errors, []);
    await context.close();
  }
}

/** With a mouse, in small windows (or with the page made larger): the clock, the menu and the street stay free, and a find is seen whole. */
async function windows() {
  for (const lang of ['en', 'sv']) {
    const { page, context, open, errors } = await visitor({ news: 'off' }), faults = [], sizes = [[640, 360], [683, 384], [780, 360], [844, 390], [932, 430], [640, 700], [800, 600], [1024, 600]];
    await open(`&hunt&lang=${lang}`, false);
    const name = async () => {
      await page.evaluate(() => { const { ctx } = window.__game, { x, z } = ctx.player.position; ctx.addRoad({ xz: [x - 40, z, x + 40, z], name: 'Kungsportsavenyen', cls: 'residential', width: 6, drawn: [] }); }); // no roads are loaded here
      await page.waitForFunction(() => document.getElementById('hud-district').textContent);
    };
    await name();
    const look = async (what) => {
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        for (const keys of [true, false]) { // the list of keys is there for a few seconds after a landing; the card may wait for it
          await page.evaluate((on) => document.getElementById('hud-help').classList.toggle('shown', on), keys);
          faults.push(...await page.evaluate(measure, keys ? `${what} and the keys` : what));
        }
        const there = await page.evaluate(() => ['#clue-hunt', '#hud-menu button', '#sky-ui .sun i', '#sky-ui .sun b', '#hud-speed', '#hud-street', '#hud-district'].filter((q) => !document.querySelector(q)?.checkVisibility({ visibilityProperty: true })));
        faults.push(...there.map((q) => `${width} x ${height}, ${what}: ${q} is not there`));
      }
    };
    await look('a clue');
    await page.evaluate(([x, z]) => { const { ctx } = window.__game; ctx.player.position.set(x + 5, 0, z); ctx.hunt.guess(); }, story.get(await placeOf(page)).at[0]);
    same(`found in a small window, ${lang}`, await placeOf(page), null);
    await page.evaluate(() => document.querySelector('#histories .card:not([hidden]) .close, #histories .card:not([hidden]) button')?.click()); // its story lies in the same place
    await name();
    await look('a find');
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      faults.push(...await page.evaluate(names, [NAMES, BELOW[lang]]));
    }
    same(`nothing under the card in small windows, ${lang}`, faults, []);
    same('no errors', errors, []);
    await context.close();
  }
}

async function phone() { // On a phone, where nothing can be stored
  const { page, context, open, errors } = await visitor({ storage: null, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await open('&hunt');
  await page.evaluate((at) => { window.__at = at; }, Object.fromEntries(clues.map(({ id }) => [id, story.get(id).at[0]])));
  await click(page, 'Give me a clue'); // it cannot remember that somebody has read this
  check('a clue without storage', (await card(page))?.startsWith('Clue'), await card(page));
  await click(page, 'Hint'); await click(page, 'Hint');
  const fits = () => page.evaluate(() => {
    const box = (q) => document.querySelector(q)?.getBoundingClientRect(), a = box('#clue-hunt'), inside = [...document.querySelectorAll('#clue-hunt button')].filter((b) => b.checkVisibility()).every((b) => { const r = b.getBoundingClientRect(); return r.top >= a.top && r.bottom <= a.bottom + 1 && r.right <= a.right + 1; });
    const others = [...document.querySelectorAll('#hud-menu button, #sky-ui button, #touch button, #hud-street, #hud-speed')].filter((e) => e.checkVisibility({ visibilityProperty: true })).map((e) => e.getBoundingClientRect()).filter((b) => b.width && b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top).length;
    return [inside, others, a.left >= 0 && a.right <= innerWidth && a.bottom <= innerHeight];
  });
  same('all of its buttons can be seen with all hints, and nothing lies under it', await fits(), [true, 0, true]);
  same('while riding only its first line, until one stands', await page.evaluate(() => {
    const { ctx } = window.__game, c = document.getElementById('clue-hunt'), at = (speed) => { ctx.player.speed = speed; for (let i = 0; i < 5; i++) ctx.hunt.update(0.4); return c.classList.contains('folded'); }, seen = [at(5), at(0)];
    ctx.player.speed = 0;
    return seen;
  }), [true, false]);
  same('a tap on its first line folds it while standing, too, and another opens it', await page.evaluate(() => {
    const { ctx } = window.__game, c = document.getElementById('clue-hunt'), line = c.querySelector('.fold'), tap = () => { line.click(); ctx.hunt.update(0.4); return [c.classList.contains('folded'), line.ariaExpanded]; };
    return [tap(), tap()];
  }), [[true, 'false'], [false, 'true']]);
  await page.evaluate(() => { document.querySelector('#clue-hunt .fold').click(); window.__game.ctx.hunt.update(0.4); });
  check('found', await find(page));
  same('a find opens the folded card; riding on folds it, and a tap opens it again', await page.evaluate(() => {
    const { ctx } = window.__game, c = document.getElementById('clue-hunt'), line = c.querySelector('.fold'), at = (speed) => { ctx.player.speed = speed; for (let i = 0; i < 5; i++) ctx.hunt.update(0.4); return c.classList.contains('folded'); };
    const seen = [at(0), at(5)], { left, top, width, height } = line.getBoundingClientRect();
    document.elementFromPoint(left + width / 2, top + height / 2)?.closest('button')?.click(); // what a finger would meet
    seen.push(at(5));
    ctx.player.speed = 0;
    return seen;
  }), [false, true, false]);
  await page.evaluate(() => window.__game.ctx.hunt.page.open());
  same('in the album of this visit', (await album_(page)).stamps, 1);
  await page.evaluate(() => document.querySelector('#clue-album .shut').click());
  await page.setViewportSize({ width: 844, height: 390 });
  await click(page, 'Next clue');
  same('who rides on from a find has the next clue folded', await page.evaluate(() => {
    const { ctx } = window.__game, { player, hunt } = ctx, c = document.getElementById('clue-hunt'), old = hunt.clue, [x, z] = window.__at[old];
    player.position.set(x, 0, z); player.speed = 5; hunt.update(0.4); hunt.guess(); hunt.update(0.4);
    const seen = [!hunt.clue && !c.classList.contains('folded')];
    player.position.x += 100;
    for (let i = 0; i < 3; i++) hunt.update(0.4);
    seen.push(!!hunt.clue && hunt.clue !== old && c.classList.contains('folded'));
    player.speed = 0;
    for (let i = 0; i < 5; i++) hunt.update(0.4);
    return seen;
  }), [true, true]);
  await click(page, 'Hint');
  same('on its side the buttons are in one line', await page.evaluate(() => new Set([...document.querySelectorAll('#clue-hunt .acts button')].map((b) => b.getBoundingClientRect().top)).size), 1);
  same('and fit beside the rest', await fits(), [true, 0, true]);
  await page.evaluate(() => { document.getElementById('hud').dataset.pad = 'xbox'; });
  same('also with the names of a gamepad\'s buttons', await fits(), [true, 0, true]);
  await page.evaluate(() => { delete document.getElementById('hud').dataset.pad; });
  await click(page, 'Hint');
  await drawOnce(page);
  await screenshot(page, { path: `${out}/clue-hunt-side.png` });
  same('and it fits on its side', await fits(), [true, 0, true]);
  same('no errors', errors, []);
  await context.close();
}

await Promise.all([game(), without(), phone(), first().then(sizes).then(windows)]);
await browser.close();
server.kill();
console.log(failed ? `${failed} FAILED` : 'clue hunt ok');
process.exit(failed ? 1 : 0);
