// node scripts/bake.mjs <folder of a finished build> [quality]
// Works out once what every visitor's browser would otherwise work out while it loads (src/core/baked.js): opens the game, keeps the results in <folder>/baked/
// and names them in its index.html. Then it opens the game again and counts: as much must stand in the city as before, or it ends with 1, and then the folder is not to be used: give it a copy.
// BASE_PATH as for the build. Takes about as long as the city takes to load, twice. Once for each quality: what the folder has for another one stays.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { preview } from 'vite';
import { keepBaked, keepPieces } from './keep-baked.mjs';

let pw;
try { pw = await import('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }

const [dir, quality = 'standard'] = process.argv.slice(2), had = /<meta name="baked" content="([^"]*)"/.exec(readFileSync(`${dir}/index.html`, 'utf8'));
if (had?.[1].includes(`.${quality}.`)) throw new Error(`${dir} has ${quality} already`);
const server = await preview({ build: { outDir: dir }, preview: { port: 0 }, logLevel: 'error' }), url = server.resolvedUrls.local[0];
const browser = await pw.chromium.launch();

/** Opens the game and waits until the city is there. Returns what was worked out in it, as text, and what one can count. */
async function city() {
  const page = await browser.newPage({ viewport: { width: 640, height: 400 } }), t = Date.now(), faults = [];
  page.on('pageerror', (err) => faults.push(err.message)); // of a feature that broke while the city was built
  // What was missing would be missing for everybody: the game goes on without a file that does not come, and only says so in the console.
  page.on('console', (m) => { if (m.type() === 'warning' && /^\[(data|loading|later|baked)/.test(m.text())) faults.push(m.text()); });
  page.on('requestfailed', (r) => { if (r.url().startsWith(url)) faults.push(`${r.url()}: ${r.failure()?.errorText}`); });
  await page.addInitScript(() => { const kept = window.__kept = {}; window.__bake = (file, text) => { kept[file] = text; }; });
  if (quality === 'standard') await page.addInitScript(() => { const houses = window.__houses = []; window.__keepHouse = (house) => houses.push(house); }); // Cinematic models them itself: there memory does not matter
  await page.goto(`${url}?t=14&quality=${quality}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 570_000, polling: 500 }).catch((err) => { throw new Error([err.message, ...faults].join('; ')); });
  const found = await page.evaluate(() => {
    const { ctx, errors } = window.__game, { yards, gardens, yardRocks, graves, landmarkBuildings, landmarkBuildingsTriangles, landmarkBuildingsFetched } = ctx.stats;
    // Also what the work might do besides returning something, which a file would not do: things to bump into, and new properties of ctx.
    const solid = ctx.yardRocks.filter(({ x, z }) => ctx.blockedAt(x, z)).length, posts = ctx.posts.map(({ kind, items }) => `${kind} ${items.length}`).sort();
    return { kept: window.__kept, errors, fetched: landmarkBuildingsFetched, houses: window.__houses?.length ?? 0, counts: JSON.stringify({ yards, gardens, yardRocks, graves, landmarkBuildings, landmarkBuildingsTriangles: Math.round(landmarkBuildingsTriangles), solid, posts, ctx: Object.keys(ctx).sort() }) };
  });
  // Some at a time: all of them are 50 MB.
  const count = found.houses;
  found.houses = [];
  while (found.houses.length < count) {
    const some = await page.evaluate(async (from) => {
      const text = (bytes) => bytes && new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(r.result.slice(r.result.indexOf(',') + 1)); r.readAsDataURL(new Blob([bytes])); });
      return Promise.all(window.__houses.slice(from, from + 50).map(async ({ file, about }) => ({ file: await text(file), about: await text(about) })));
    }, found.houses.length);
    found.houses.push(...some.map(({ file, about }) => ({ file: file && Buffer.from(file, 'base64'), about: Buffer.from(about, 'base64') })));
  }
  await page.close();
  if (faults.push(...found.errors)) throw new Error(`the game reports: ${faults.join('; ')}`);
  console.log(`${quality}: ready after ${((Date.now() - t) / 1000).toFixed(0)} s, ${Object.keys(found.kept).length} worked out in the browser`);
  return found;
}

try {
  const before = await city();
  if (!Object.keys(before.kept).length) throw new Error('nothing was worked out');
  keepBaked(dir, before.kept);
  for (const [file, text] of Object.entries(before.kept)) console.log(`${file}: ${(text.length / 1e6).toFixed(1)} MB, ${(gzipSync(text).length / 1e6).toFixed(2)} MB to download`);
  if (before.houses.length) {
    const { near, always } = keepPieces(dir, quality, before.houses);
    console.log(`${before.houses.length} houses: ${(near / 1e6).toFixed(1)} MB to download in all, each when somebody is near, and ${(always / 1e6).toFixed(1)} MB for everybody`);
  }
  const after = await city();
  if (Object.keys(after.kept).length) throw new Error(`worked out only the second time, or not read from the file: ${Object.keys(after.kept)}`);
  if (after.fetched !== before.houses.length) throw new Error(`${before.houses.length} houses are finished, and the game used ${after.fetched}`);
  if (after.counts !== before.counts) throw new Error(`another city came out:\n${before.counts}\n${after.counts}`);
} catch (err) {
  console.error(`${process.env.GITHUB_ACTIONS ? '::warning title=Not baked, the city takes longer to load::' : 'Not baked: '}${err.message.replaceAll('\n', ' ')}`);
  process.exitCode = 1;
}
await browser.close();
await server.close();
process.exit();
