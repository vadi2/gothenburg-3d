// node scripts/keep-old-stock.mjs <folder of the finished site> <address of the live one>
// Who rides while a new site goes out still asks for files of the one they opened: ground and streets that come back when they get near (src/core/stock.js). Most are in the new one too, as they are named after their content.
// The others are carried over from the live site, for DAYS after they were last in use; <folder>/baked/stock-kept.json says until when, for the next time.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { decode } from '../src/core/pieces.js';

const DAYS = 3, MOST = 200e6; // bytes of them in all: GitHub Pages takes 1 GB, and the site has 550 MB
const [dir, live] = process.argv.slice(2), base = live.endsWith('/') ? live : `${live}/`, LIST = 'baked/stock-kept.json';

/** What is there on the live site, or null if it has no such file. */
async function read(path) {
  const answer = await fetch(base + path, { signal: AbortSignal.timeout(30_000) });
  if (answer.status === 404) return null;
  if (!answer.ok) throw new Error(`${path}: ${answer.status}`);
  return Buffer.from(await answer.arrayBuffer());
}
const stockOf = (html) => /<meta name="pieces" content="(?:[^"]* )?(stock\.standard\.[^" ]*)/.exec(html)?.[1];

const until = JSON.parse(await read(LIST) ?? '{}'), now = Date.now(), name = stockOf(String(await read('')));
if (name) for (const { file } of decode(gunzipSync(await read(`baked/${name}.bin`))).houses) until[file] = now + DAYS * 864e5;
const missing = Object.entries(until).filter(([file, end]) => end > now && !existsSync(`${dir}/baked/${file}.bin`)).sort((a, b) => b[1] - a[1]), kept = {}, failed = [];
let size = 0;
mkdirSync(`${dir}/baked`, { recursive: true });
await Promise.all(Array.from({ length: 16 }, async () => {
  while (missing.length && size < MOST) {
    const [file, end] = missing.shift(), bytes = await read(`baked/${file}.bin`).catch(() => read(`baked/${file}.bin`)).catch((err) => { failed.push(err.message); }), path = `${dir}/baked/${file}.bin`;
    if (!bytes) continue;
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, bytes);
    kept[file] = end; size += bytes.length;
  }
}));
writeFileSync(`${dir}/${LIST}`, JSON.stringify(kept));
console.log(`${Object.keys(kept).length} files of the sites before kept, ${(size / 1e6).toFixed(1)} MB${missing.length ? `, ${missing.length} left out as they are too many` : ''}`);
if (failed.length) console.log(`::warning title=Files of the live site not kept::${failed.length}, such as ${failed[0]}. Games that are open may miss some ground`);
