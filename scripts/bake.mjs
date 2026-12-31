// node scripts/bake.mjs <folder of a finished build> [quality]
// Works out once what every visitor's browser would otherwise work out while it loads (src/core/baked.js): opens the game, keeps the results in <folder>/baked/
// and names them in its index.html. Then it opens the game again and counts: as much must stand in the city as before, or it ends with 1, and then the folder is not to be used: give it a copy.
// BASE_PATH as for the build. Takes about as long as the city takes to load, twice. Once for each quality: what the folder has for another one stays.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { preview } from 'vite';
import { keepBaked, keepHouses, keepPieces, keptHouses } from './keep-baked.mjs';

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
  if (quality === 'standard') await keepHouses(page); // Cinematic models them itself: there memory does not matter
  await page.goto(`${url}?t=14&quality=${quality}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 570_000, polling: 500 }).catch((err) => { throw new Error([err.message, ...faults].join('; ')); });
  const found = await page.evaluate(async () => {
    const { ctx, errors } = window.__game, { yards, gardens, yardRocks, graves, landmarkBuildings, landmarkBuildingsTriangles, landmarkBuildingsFetched, easternEstates, easternEstatesFetched } = ctx.stats;
    // Also what the work might do besides returning something, which a file would not do: things to bump into, and new properties of ctx.
    const solid = ctx.yardRocks.filter(({ x, z }) => ctx.blockedAt(x, z)).length, posts = ctx.posts.map(({ kind, items }) => `${kind} ${items.length}`).sort();
    return { kept: window.__kept, errors, fetched: { houses: landmarkBuildingsFetched, estates: easternEstatesFetched }, counts: JSON.stringify({ yards, gardens, yardRocks, graves, landmarkBuildings, easternEstates, doors: (await ctx.farEntrances)?.length, landmarkBuildingsTriangles: Math.round(landmarkBuildingsTriangles), solid, posts, ctx: Object.keys(ctx).sort() }) };
  });
  found.houses = await keptHouses(page);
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
    for (const [group, { files, near, always }] of Object.entries(keepPieces(dir, quality, before.houses))) console.log(`${group}, ${files} files: ${(near / 1e6).toFixed(1)} MB to download in all, each when somebody is near, and ${(always / 1e6).toFixed(1)} MB for everybody`);
  }
  const after = await city();
  if (Object.keys(after.kept).length) throw new Error(`worked out only the second time, or not read from the file: ${Object.keys(after.kept)}`);
  for (const [group, own] of Map.groupBy(before.houses.filter((h) => h.group !== 'estates' || h.file), (h) => h.group)) if (after.fetched[group] !== own.length) throw new Error(`${own.length} ${group} are finished, and the game used ${after.fetched[group]}`);
  if (after.counts !== before.counts) throw new Error(`another city came out:\n${before.counts}\n${after.counts}`);
} catch (err) {
  console.error(`${process.env.GITHUB_ACTIONS ? '::warning title=Not baked, the city takes longer to load::' : 'Not baked: '}${err.message.replaceAll('\n', ' ')}`);
  process.exitCode = 1;
}
await browser.close();
await server.close();
process.exit();
