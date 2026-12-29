// node scripts/bake.mjs <folder of a finished build> [quality ...]
// Works out once what every visitor's browser would otherwise work out while it loads (src/core/baked.js): opens the game, keeps the results in <folder>/baked/
// and names them in its index.html. Then it opens the game again and compares: the city must come out the same, or the folder is left as it was.
// BASE_PATH as for the build. Takes about as long as the city takes to load, twice for each quality.
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { preview } from 'vite';

let pw;
try { pw = await import('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }

const [dir, ...wanted] = process.argv.slice(2), levels = wanted.length ? wanted : ['standard'], page0 = `${dir}/index.html`, plain = readFileSync(page0, 'utf8');
if (plain.includes('name="baked"')) throw new Error(`${dir} is baked already`);
const server = await preview({ build: { outDir: dir }, preview: { port: 0 }, logLevel: 'error' }), url = server.resolvedUrls.local[0];
const browser = await pw.chromium.launch();

/** Opens the game and waits until the city is there. Returns what was worked out in it, as text, and what one can count. */
async function city(quality) {
  const page = await browser.newPage({ viewport: { width: 640, height: 400 } }), t = Date.now(), faults = [];
  page.on('pageerror', (err) => faults.push(err.message)); // of a feature that broke while the city was built
  await page.addInitScript(() => { const kept = window.__kept = {}; window.__bake = (file, text) => { kept[file] = text; }; });
  await page.goto(`${url}?t=14&quality=${quality}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 900_000, polling: 500 });
  const found = await page.evaluate(() => {
    const { ctx, errors } = window.__game, { yards, gardens, yardRocks, graves } = ctx.stats;
    return { kept: window.__kept, errors, counts: JSON.stringify({ yards, gardens, yardRocks, graves }) };
  });
  await page.close();
  if (faults.push(...found.errors)) throw new Error(`the game reports: ${faults.join('; ')}`);
  console.log(`${quality}: ready after ${((Date.now() - t) / 1000).toFixed(0)} s, ${Object.keys(found.kept).length} worked out in the browser`);
  return found;
}

try {
  mkdirSync(`${dir}/baked`, { recursive: true });
  const files = [], before = {};
  for (const quality of levels) {
    before[quality] = await city(quality);
    for (const [file, text] of Object.entries(before[quality].kept)) {
      writeFileSync(`${dir}/baked/${file}.json`, text); files.push(file);
      console.log(`${file}: ${(text.length / 1e6).toFixed(1)} MB, ${(gzipSync(text).length / 1e6).toFixed(2)} MB to download`);
    }
  }
  if (!files.length) throw new Error('nothing was worked out');
  writeFileSync(page0, plain.replace('<meta name="viewport"', `<meta name="baked" content="${files.join(' ')}" />\n  <meta name="viewport"`));
  for (const quality of levels) {
    const after = await city(quality);
    if (Object.keys(after.kept).length) throw new Error(`the game did not use ${Object.keys(after.kept)}`);
    if (after.counts !== before[quality].counts) throw new Error(`another city came out:\n${before[quality].counts}\n${after.counts}`);
  }
} catch (err) {
  writeFileSync(page0, plain);
  rmSync(`${dir}/baked`, { recursive: true, force: true });
  console.error(`Not baked: ${err.message}`);
  process.exitCode = 1;
}
await browser.close();
await server.close();
process.exit();
