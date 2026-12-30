// Swedish for whoever prefers it, English for everybody else (public/language/): which language is chosen, that every English text has its Swedish,
// and that no English is left on the start screen, while riding and flying, in the list of keys, on the map, on updates.html and on credits.html.
// Loads only a few features of the city. Build first (npm run build).
// Usage: node tests/language.mjs [outDir]
// run-all: 85 s, 1.6 GB
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import sv from '../public/language/sv.js';
import { AGENTS } from '../public/updates/agents.js';
import { gameReady, startUndrawn } from './lib/frames.mjs';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const out = process.argv[2] || 'test-results';
mkdirSync(out, { recursive: true });
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${ok ? '' : detail}`); if (!ok) failed++; };
const same = (name, got, want) => check(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
const matches = (name, got, pattern) => check(name, pattern.test(got), got);

// ---------- The words themselves
const files = (dir, kind = /\.(js|html)$/) => readdirSync(dir, { recursive: true }).filter((f) => kind.test(f)).map((f) => join(dir, f));
const code = new Map([...files('src'), ...files('public/updates'), 'public/updates.html', 'dist/index.html'].map((f) => [f, readFileSync(f, 'utf8')]));
const wanted = new Map(Object.values(AGENTS).map((words) => [words, 'public/updates/agents.js'])), plainly = [];
const want = (english, file) => wanted.set(english.replaceAll("\\'", "'").replaceAll('&amp;', '&'), file);
const STRING = "'((?:[^'\\\\\\n]|\\\\.)*)'";
for (const [file, text] of code) {
  if (file.endsWith('i18n.js')) continue; // its comments hold examples
  for (const [, english] of text.matchAll(new RegExp(`(?<![\\w.$])t\\(${STRING}`, 'g'))) want(english, file);
  for (const [, one, more] of text.matchAll(new RegExp(`\\bplural\\([^']*${STRING}, ${STRING}\\)`, 'g'))) { want(one, file); want(more, file); }
  for (const [, english] of text.matchAll(/\b(?:progress|did)\('(\w+ [^']*)'/g)) want(english, file); // what the loading screen is told to say
  if (file.endsWith('.html')) {
    for (const [, inTag, english] of text.matchAll(/<([^<>]*\sdata-t(?=[\s>])[^<>]*)>([^<]*)/g)) {
      if (/[a-z]/.test(english)) want(english.trim().replace(/\s+/g, ' '), file);
      for (const [, words] of inTag.matchAll(/(?:title|aria-label|content)="([^"]*)"/g)) want(words, file);
    }
  } else for (const [line] of text.matchAll(/^.*(?:\b(?:title|aria-label|placeholder)="[A-Z]|(?:\.title|textContent|innerText) = ['"`][A-Z]|'aria-label', ['"`][A-Z]).*$/gm)) plainly.push(`${file}: ${line.trim().slice(0, 120)}`);
}
check('the test finds the texts', wanted.size > 200, String(wanted.size));
same('every text has its Swedish', [...wanted].filter(([english]) => !Object.hasOwn(sv, english)).map(([english, file]) => `${file}: ${english}`), []);
same('and no Swedish is left over from a text that is gone', Object.keys(sv).filter((english) => !wanted.has(english)), []);
same('no English is written past t()', plainly, []);
const styles = ['src', 'public/updates'].flatMap((dir) => files(dir, /\.css$/)).map((f) => readFileSync(f, 'utf8')).join('\n');
const inStyles = [...styles.matchAll(/^(.*)\{[^{}]*content: ?["'][^"']*[a-z]{2}/gim)].map(([, rule]) => rule.trim()), swedish = 'html:lang(sv) ';
same('nor in a style without its Swedish', inStyles.filter((rule) => !rule.startsWith(swedish) && !inStyles.includes(swedish + rule)), []);
const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
same('the same things go into both', Object.entries(sv).filter(([a, b]) => holes(a) !== holes(b)).map(([a]) => a), []);
same('nothing that breaks HTML', Object.values(sv).filter((s) => !s || /["<>&]/.test(s)), []);

// ---------- Pages
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const now = Date.now(), RAW = 'https://raw.githubusercontent.com/vadi2/gothenburg-3d/pr-photos/';
const PAIR = '<svg xmlns="http://www.w3.org/2000/svg" width="1928" height="540"><rect width="960" height="540" fill="#357"/><rect x="968" width="960" height="540" fill="#b63"/></svg>';
const change = (id, agent, title, age, pictures = 1) => ({ id, agent, title, at: now - age * 60_000, pictures: Array(pictures).fill({ src: `${RAW}${id}.jpg`, place: 'Haga', detail: '19:15, highest quality', at: { x: id * 9 - 300, z: 100 } }) });
const saved = { at: now, from: now - 3000 * 60_000, scanned: 100, open: [{ id: 9, title: 'The trams with doors', agent: 'T10' }],
  updates: [change(5, 'T07', 'The roofs of Haga', 5), change(4, 'T22', 'The tests are quicker', 40, 0), change(3, 'T02', 'More of the trees', 90), change(2, 'coordinator', 'Kerbs with the right height', 200)] };

/** `languages`: what the browser prefers, first one first. */
async function visit(path, { languages = ['sv-SE', 'en'], before, ...options } = {}) {
  const context = await browser.newContext({ locale: languages[0], viewport: { width: 1280, height: 720 }, ...options }), page = await context.newPage(), said = [];
  context.setDefaultTimeout(120_000); // a picture of a page that is busy loading took more than the usual 30 s on GitHub
  page.on('console', (m) => { if (m.text().includes('[language]')) said.push(m.text()); });
  page.on('pageerror', (e) => said.push(String(e)));
  await page.addInitScript((list) => Object.defineProperty(navigator, 'languages', { get: () => list }), languages);
  if (path.startsWith('?')) await startUndrawn(page); // words need no city behind them, and on a slow machine a frame of it takes seconds
  await context.route(/^https?:\/\/(?!localhost)/, (route) => (route.request().url().startsWith(RAW) ? route.fulfill({ contentType: 'image/svg+xml', body: PAIR }) : route.fulfill({ status: 403, headers: { 'access-control-allow-origin': '*' }, body: '{}' })));
  await context.route('**/updates.json', (route) => route.fulfill({ json: saved }));
  await context.route((url) => url.pathname === '/', async (route) => { // the mark scripts/updates-copy.mjs leaves
    const answer = await route.fetch();
    return route.fulfill({ response: answer, body: (await answer.text()).replace('</head>', `<meta name="updates" content="${new Date(now - 20 * 60_000).toISOString()}"></head>`) });
  });
  await context.addInitScript(() => localStorage.setItem('g3d-news', 'on')); // with all there is to read
  await before?.(context);
  await page.goto(`http://localhost:${PORT}/${path}`, { waitUntil: before ? 'commit' : 'load' });
  return { page, context, said };
}
const htmlLang = (page) => page.evaluate(() => document.documentElement.lang);
/** Every text on the page, also of what is hidden, with titles and labels. Not what says that it is in English. */
const words = (page) => page.evaluate(() => {
  const all = [document.title], walk = (el) => {
    if (el.lang === 'en' || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) || el.classList.contains('en')) return;
    for (const name of ['title', 'aria-label', 'aria-valuetext', 'alt', 'placeholder']) if (el.getAttribute(name)) all.push(el.getAttribute(name));
    for (const node of el.childNodes) if (node.nodeType === 3) all.push(node.textContent.trim().replace(/\s+/g, ' ')); else if (node.nodeType === 1) walk(node);
  };
  walk(document.body);
  return all.filter(Boolean);
});
const ENGLISH = /\b(the|and|of|to|is|in the|with|here|there|this|open|close|show|hide|click|map|sound|land|ride|street|city|time|today|ago|keys|changes?|now)\b/i;
const isEnglish = (s) => (Object.hasOwn(sv, s) && sv[s] !== s) || (ENGLISH.test(s) && !/^T\d\d, /.test(s) && !Object.values(sv).includes(s));
const noEnglish = async (name, page) => same(`no English ${name}`, (await words(page)).filter(isEnglish), []);

const press = (page, code, key) => page.evaluate(([c, k]) => { for (const type of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(type, { code: c, key: k, bubbles: true, cancelable: true })); }, [code, key]);
/** Nothing may stick out of the screen, or out of its own button. */
const fits = async (name, page) => same(`it fits, ${name}`, await page.evaluate(() => [...document.querySelectorAll('#hud-card, #hud-help, #sky-ui, #live-card, #change-pins .note, #quality-switch, .map-tip, #touch .hint, #touch .around, button:not(.sun), #sky-ui .sun b')]
  .filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).filter((e) => {
    const r = e.getBoundingClientRect();
    return !e.closest('#change-pins')?.contains(e.closest('.pin')) && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 1));
  }).map((e) => `${e.id || e.className}: ${e.textContent.slice(0, 40)}`)), []);

try {
  // ---------- Which language
  for (const [languages, query, want] of [
    [['sv-SE', 'en'], '', 'sv'], [['sv'], '', 'sv'], [['sv-FI', 'fi'], '', 'sv'], [['en-US'], '', 'en'], [['de-DE', 'sv', 'en'], '', 'en'], [[], '', 'en'],
    [['sv-SE'], '?lang=en', 'en'], [['en-US'], '?lang=sv', 'sv'], [['de-DE'], '?agent=T07&lang=sv', 'sv'], [['sv-SE'], '?lang=xx', 'sv'],
  ]) {
    const { page, context } = await visit(`credits.html${query}`, { languages, locale: languages[0] ?? 'en-US' });
    const heading = want === 'sv' ? 'Källor och tack' : 'Credits & data';
    same(`${languages.join(', ') || 'no language'} ${query} gets ${want}`, [await htmlLang(page), await page.locator('h1:visible').allTextContents(), (await page.title()).startsWith(want === 'sv' ? 'Källor' : 'Credits')], [want, [heading], true]);
    if (want === 'sv' && !query) await noEnglish('on credits.html', page);
    if (query === '?lang=sv') {
      await page.locator('a[href="updates.html"]:visible').click();
      await page.waitForURL('**/updates.html?lang=sv');
      same('the next page is in the chosen language too', [await htmlLang(page), await page.locator('h1').textContent()], ['sv', 'Så byggs staden']);
    }
    await context.close();
  }

  // ---------- The first thing painted: before the game's script has arrived, and when it never does
  for (const [languages, msg, title, broken] of [[['sv-SE'], 'Laddar', 'Cykla genom Göteborg i 3D', 'Staden gick inte att ladda.'], [['en-US'], 'Loading', 'Cykla genom Göteborg — ride a bike through Gothenburg', 'The city could not be loaded.']]) {
    let go;
    const arrives = new Promise((r) => { go = r; });
    const { page, context } = await visit('', { languages, before: (c) => c.route('**/assets/*.js', async (route) => { await arrives; await route.abort(); }) });
    await page.waitForSelector('#credits-link', { state: 'attached' });
    await page.waitForFunction(() => performance.getEntriesByName('first-paint').length);
    same(`the first picture, ${languages[0]}`, [await page.locator('#loading-msg').textContent(), await page.title()], [msg, title]);
    if (msg === 'Laddar') await noEnglish('on it', page);
    go();
    await page.waitForSelector('#loading.failed');
    same(`and without the script, ${languages[0]}`, await page.locator('#trouble-what').textContent(), broken);
    if (msg === 'Laddar') await noEnglish('there', page);
    await context.close();
  }

  // ---------- The game
  const { page, said, context } = await visit('?ride&x=0&z=0&t=19.25&only=roads,audio,minimap,live-card,change-pins,quality-control,touch-controls,buildings', { before: (c) => c.addInitScript(() => {
    window.__told = new Set(); window.__drawn = new Set();
    const { fillText } = CanvasRenderingContext2D.prototype;
    CanvasRenderingContext2D.prototype.fillText = function (s, ...rest) { window.__drawn.add(s); return fillText.call(this, s, ...rest); };
    addEventListener('DOMContentLoaded', () => new MutationObserver(() => { for (const id of ['loading-msg', 'loading-fact', 'loading-say']) window.__told.add(document.getElementById(id).textContent); })
      .observe(document.getElementById('loading'), { subtree: true, childList: true, characterData: true }));
  }) });
  await page.waitForFunction(() => window.__told?.size > 3, null, { timeout: 120_000 });
  await page.screenshot({ path: `${out}/language-start.png` });
  await gameReady(page);
  const told = await page.evaluate(() => [...window.__told]);
  same('the loading screen speaks Swedish', told.filter(isEnglish), []);
  check('and says what it does', told.includes('Asfalterar gatorna') && told.includes('Staden är klar'), told.join(' | '));
  const list = () => page.locator('#hud-help li').evaluateAll((all) => all.map((li) => `${[...li.querySelectorAll('kbd')].map((k) => k.textContent).join(' ')}: ${li.lastChild.textContent}`));
  await press(page, 'KeyH', 'h');
  await page.waitForFunction(() => document.querySelector('#live-card') && document.querySelector('#map-open'), null, { timeout: 60_000 });
  await page.waitForTimeout(500);
  const riding = await list();
  check('the keys while riding', ['M: Karta', 'V: Ljud', 'Skift: Spurta', 'F Esc: Flyg över staden'].every((k) => riding.includes(k)), riding.join(', '));
  await noEnglish('while riding', page);
  await fits('while riding', page);
  await page.screenshot({ path: `${out}/language-ride.png` });

  await press(page, 'KeyM', 'm');
  await page.mouse.move(640, 360);
  await page.waitForFunction(() => /^Cykla (på|här)/.test(document.querySelector('.map-tip').textContent), null, { timeout: 30_000 }).catch(() => {});
  matches('the map says where a click leads', await page.locator('.map-tip').textContent(), /^Cykla (på .+|här)$/);
  await noEnglish('on the map', page);
  await page.screenshot({ path: `${out}/language-map.png` });
  await press(page, 'Escape', 'Escape');

  await press(page, 'KeyF', 'f');
  await page.waitForFunction(() => document.querySelectorAll('#live-card.open li').length === 3 && document.querySelector('#change-pins .note:not([hidden]) span')?.textContent, null, { timeout: 60_000 });
  const flying = await list();
  check('the keys while flying', ['Scrolla + -: Zooma', 'F: Landa mitt i bilden'].every((k) => flying.includes(k)), flying.join(', '));
  same('titles of changes stay English and say so', await page.locator('#live-card li b').evaluateAll((all) => all.map((b) => [b.textContent, b.lang])), saved.updates.filter((u) => u.pictures.length).map((u) => [u.title, 'en']));
  matches('how long ago', await page.locator('#live-card time').first().textContent(), /^(för \d+ (min|timm(e|ar)) sedan|nyss)$/);
  await noEnglish('while flying', page);
  await fits('while flying', page);
  await page.screenshot({ path: `${out}/language-fly.png` });
  same('every text it asked for was there', said, []);
  await context.close();

  // ---------- On a phone
  {
    const { page, context } = await visit('?t=19.25&only=roads,audio,minimap,live-card,quality-control,touch-controls', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await page.waitForFunction(() => window.__game?.ready && document.querySelector('#live-card') && document.querySelector('#touch .hint')?.checkVisibility(), null, { timeout: 200_000 });
    await fits('flying on a phone', page);
    await page.screenshot({ path: `${out}/language-phone-fly.png` });
    await press(page, 'KeyM', 'm');
    await page.waitForTimeout(300);
    same('the map says nothing before a street is touched', await page.locator('.map-tip').textContent(), '');
    await fits('the map on a phone', page);
    await page.screenshot({ path: `${out}/language-phone-map.png` });
    await press(page, 'Escape', 'Escape');
    await page.evaluate(() => window.__game.land(0, 0));
    await press(page, 'KeyT', 't');
    await page.waitForFunction(() => document.querySelector('#touch .around').checkVisibility());
    await page.waitForTimeout(800);
    await noEnglish('on a phone', page);
    await fits('riding on a phone, with the clock open', page);
    await page.screenshot({ path: `${out}/language-phone-ride.png` });
    await context.close();
  }

  // ---------- The page about the changes: the words come late, English is painted without them, Swedish waits
  for (const [languages, early] of [[['en-US'], true], [['sv-SE'], false]]) {
    let go;
    const late = new Promise((r) => { go = r; });
    const { page, context } = await visit('updates.html', { languages, before: (c) => c.route('**/language/sv.js', async (route) => { await late; await route.continue(); }) });
    const painted = (timeout) => page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length, null, { timeout, polling: 50 }).then(() => true, () => false);
    same(`updates.html is painted before the Swedish words are there, ${languages[0]}`, await painted(early ? 20_000 : 1500), early);
    go();
    same(`and then has its heading, ${languages[0]}`, [await painted(20_000), await page.locator('h1').textContent()], [true, early ? 'How the city is built' : 'Så byggs staden']);
    await context.close();
  }
  const { page: news, said: complaints } = await visit('updates.html');
  await news.waitForSelector('#list article');
  await news.waitForFunction(() => document.querySelector('#note').textContent);
  matches('a day in Swedish', await news.locator('#list time').first().getAttribute('title'), /\b(jan|feb|mars|apr|maj|juni|juli|aug|sep|sept|okt|nov|dec)\b/);
  same('its titles are marked as English', await news.locator('#list h2[id]').evaluateAll((all) => all.map((h) => h.lang)), ['en', 'en', 'en']);
  await noEnglish('on updates.html', news);
  await news.locator('.pair').first().click();
  await noEnglish('with a picture open', news);
  same('and every text was there', complaints, []);
  await news.screenshot({ path: `${out}/language-updates.png` });
} catch (e) { check('test ran', false, e.stack); }
await browser.close();
server.kill();
console.log(failed ? `${failed} FAILED` : 'language ok');
process.exit(failed ? 1 : 0);
