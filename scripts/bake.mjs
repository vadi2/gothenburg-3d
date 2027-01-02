// node scripts/bake.mjs <folder of a finished build> [quality]
// Works out once what every visitor's browser would otherwise work out while it loads (src/core/baked.js): opens the game, keeps the results in <folder>/baked/
// and names them in its index.html. Then it opens the game again and counts: as much must stand in the city as before, or it ends with 1, and then the folder is not to be used: give it a copy.
// BASE_PATH as for the build. Takes about as long as the city takes to load, twice. Once for each quality: what the folder has for another one stays.
import { execSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gunzipSync, gzipSync } from 'node:zlib';
import { preview } from 'vite';
import { keepBaked, keepHouses, keepPieces, keptHouses } from './keep-baked.mjs';
import { decode } from '../src/core/pieces.js';

let pw;
try { pw = await import('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }

const [dir, quality = 'standard'] = process.argv.slice(2), had = /<meta name="baked" content="([^"]*)"/.exec(readFileSync(`${dir}/index.html`, 'utf8'));
if (had?.[1].includes(`.${quality}.`)) throw new Error(`${dir} has ${quality} already`);
const server = await preview({ build: { outDir: dir }, preview: { port: 0 }, logLevel: 'error' }), url = server.resolvedUrls.local[0];
const HOUSES_MS = 240_000; // for taking the finished houses, ground and streets out of the page: less than a minute here, once it has stopped drawing
const STAYS = 'Ground and streets stay in memory';
let without = false; // the houses could not be had: everything else is kept all the same

function warn(title, err) {
  const start = process.env.GITHUB_ACTIONS ? `::warning title=${title.replaceAll(',', '%2C')}::` : `${title}: `;
  console.error(start + err.message.replaceAll('\n', ' '));
}

/** What is not the same in two counts, in words. Only that: GitHub cuts a message off after 4096 characters. */
function differences(was, is, name = '') {
  if (JSON.stringify(was) === JSON.stringify(is)) return [];
  if (Array.isArray(was) && Array.isArray(is)) return [`${name}: ${was.filter((v) => !is.includes(v))} became ${is.filter((v) => !was.includes(v))}`];
  if (!was || !is || typeof was !== 'object' || typeof is !== 'object') return [`${name}: ${JSON.stringify(was)} became ${JSON.stringify(is)}`];
  return [...new Set([...Object.keys(was), ...Object.keys(is)])].flatMap((key) => differences(was[key], is[key], `${name} ${key}`.trim()));
}

const inTime = (work) => Promise.race([work, new Promise((_, reject) => { setTimeout(reject, HOUSES_MS, new Error(`no answer in ${HOUSES_MS / 1000} s`)).unref(); })]);

/** Opens the game and waits until the city is there. Returns what was worked out in it, as text, and what one can count. marks: those of ground and streets of the time before. */
async function city(marks) {
  const browser = await pw.chromium.launch(); // one each: closing it ends a page that no longer answers
  try { return await open(browser, marks); } finally { await browser.close(); }
}
async function open(browser, marks) {
  const page = await browser.newPage({ viewport: { width: 640, height: 400 } }), t = Date.now(), faults = [];
  page.on('pageerror', (err) => faults.push(err.message)); // of a feature that broke while the city was built
  // What was missing would be missing for everybody: the game goes on without a file that does not come, and only says so in the console.
  page.on('console', (m) => { if (m.type() === 'warning' && /^\[(data|loading|later|baked)/.test(m.text())) faults.push(m.text()); });
  page.on('requestfailed', (r) => { if (r.url().startsWith(url)) faults.push(`${r.url()}: ${r.failure()?.errorText}`); });
  await page.addInitScript(() => { const kept = window.__kept = {}; window.__bake = (file, text) => { kept[file] = text; }; });
  if (quality === 'standard' && !without) await keepHouses(page); // Cinematic models them itself: there memory does not matter
  await page.goto(`${url}?t=14&quality=${quality}`, { waitUntil: 'commit' });
  // Then no more frames: without a graphics card each of the whole city takes seconds, and whatever is asked of the page waits for them. On GitHub's machine that took more than the 20 minutes of the step.
  await page.waitForFunction(() => {
    if (!window.__game?.ready) return false;
    window.requestAnimationFrame = () => 0;
    return true;
  }, null, { timeout: 570_000, polling: 500 }).catch((err) => { throw new Error([err.message, ...faults].join('; ')); });
  const found = await page.evaluate(async () => {
    const { ctx, errors } = window.__game, { yards, gardens, yardRocks, graves, landmarkBuildings, landmarkBuildingsTriangles, landmarkBuildingsFetched, easternEstates, easternEstatesFetched, buildings, doorsteps, balconies, houseKit, litFacades, cityFetched, farYards, farYardsFetched } = ctx.stats;
    // Also what the work might do besides returning something, which a file would not do: things to bump into, and new properties of ctx.
    const solid = ctx.yardRocks.filter(({ x, z }) => ctx.blockedAt(x, z)).length, posts = ctx.posts.map(({ kind, items }) => `${kind} ${items.length}`).sort();
    return { kept: window.__kept, errors, fetched: { houses: landmarkBuildingsFetched, estates: easternEstatesFetched, city: cityFetched, 'far-yards': farYardsFetched }, counts: JSON.stringify({ yards, gardens, yardRocks, graves, landmarkBuildings, easternEstates, buildings, doorsteps, balconies, houseKit, litFacades, farYards, farContainers: ctx.farContainers?.length, doors: (await ctx.farEntrances)?.length, landmarkBuildingsTriangles: Math.round(landmarkBuildingsTriangles), solid, posts, ctx: Object.keys(ctx).sort() }) };
  });
  console.log(`${quality}: ready after ${((Date.now() - t) / 1000).toFixed(0)} s, ${Object.keys(found.kept).length} worked out in the browser`);
  // Ground and streets (src/core/stock.js) the second time: only what came out the same both times will in other browsers. The first time houses and yards without files of their own would be among them.
  const again = !!marks;
  found.houses = await inTime(keptHouses(page, marks ?? [])).catch((err) => {
    if (again) { warn(STAYS, err); return null; }
    without = true;
    warn('Finished houses missing, every browser models them itself', err);
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'houses=failure\n'); // ci.yml writes it down
    return [];
  });
  if (!again && !without) found.marks = await inTime(page.evaluate(() => window.__stockMarks?.() ?? [])).catch((err) => { warn(STAYS, err); return []; });
  if (faults.push(...found.errors)) throw new Error(`the game reports: ${faults.join('; ')}`);
  return found;
}

/** What the browser fetches only when somebody is near. */
function keepNear(houses) {
  for (const [group, { files, near, always }] of Object.entries(keepPieces(dir, quality, houses))) console.log(`${group}, ${files} files: ${(near / 1e6).toFixed(1)} MB to download in all, each when somebody is near, and ${(always / 1e6).toFixed(1)} MB for everybody`);
}

try {
  const before = await city();
  if (!Object.keys(before.kept).length) throw new Error('nothing was worked out');
  keepBaked(dir, before.kept);
  for (const [file, text] of Object.entries(before.kept)) console.log(`${file}: ${(text.length / 1e6).toFixed(1)} MB, ${(gzipSync(text).length / 1e6).toFixed(2)} MB to download`);
  if (before.houses.length) keepNear(before.houses);
  const after = await city(before.marks);
  if (Object.keys(after.kept).length) throw new Error(`worked out only the second time, or not read from the file: ${Object.keys(after.kept)}`);
  for (const [group, used] of Object.entries(after.fetched)) {
    const finished = before.houses.filter((h) => h.group === group && (group === 'houses' || h.file)).length; // what is common to all squares has no file of its own
    if (finished && used !== finished) throw new Error(`${finished} ${group} are finished, and the game used ${used}`);
  }
  if (after.counts !== before.counts) throw new Error(`another city came out: ${differences(JSON.parse(before.counts), JSON.parse(after.counts)).join('; ')}`);
  const stock = after.houses?.filter((h) => h.group === 'stock');
  if (stock?.length) keepNear(stock);
  if (stock && before.marks?.length) {
    const same = stock.reduce((n, { about }) => n + decode(gunzipSync(about)).shapes.length, 0), said = `${same} of ${before.marks.length} shapes have a file now; houses and yards have their own`;
    if (same < before.marks.length / 5) warn(STAYS, new Error(said)); else console.log(said);
  }
} catch (err) {
  warn('Not baked, the city takes longer to load', err);
  process.exitCode = 1;
}
await server.close();
process.exit();
