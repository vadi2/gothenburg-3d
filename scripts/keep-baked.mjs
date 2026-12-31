// For bake.mjs, and tests/run-all.mjs: what the browser worked out while the game loaded (src/core/baked.js) goes into a finished build, for whoever loads it next.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { decode, encode } from '../src/core/pieces.js';

const numberOf = (content) => createHash('sha256').update(content).digest('hex').slice(0, 8);

/** kept: { 'yards.standard': text }. Writes <dir>/baked/ and names the files in index.html, besides those that are there. Returns the names. */
export function keepBaked(dir, kept) {
  const page = `${dir}/index.html`, html = readFileSync(page, 'utf8'), had = /<meta name="baked" content="([^"]*)" \/>\n\s*/.exec(html), files = [];
  mkdirSync(`${dir}/baked`, { recursive: true });
  for (const [file, text] of Object.entries(kept)) {
    const name = `${file}.${numberOf(text)}`;
    writeFileSync(`${dir}/baked/${name}.json`, text); files.push(name);
  }
  writeFileSync(page, html.replace(had?.[0] ?? '', '').replace('<meta name="viewport"', `<meta name="baked" content="${[...(had ? had[1].split(' ') : []), ...files].join(' ')}" />\n  <meta name="viewport"`));
  return files;
}

/** The same for finished houses (src/core/near-pieces.js). houses: [{ file, about }], as core/worker-landmarks.js packs them. Writes one file for each house and one about all, named in <meta name="pieces">.
 * Returns { near, always }: bytes of all the files for each house, and of the one that everybody fetches. */
export function keepPieces(dir, quality, houses) {
  const page = `${dir}/index.html`, html = readFileSync(page, 'utf8');
  let near = 0;
  mkdirSync(`${dir}/baked/houses`, { recursive: true });
  const all = gzipSync(encode({ houses: houses.map(({ file, about }) => {
    const name = file && `houses/${numberOf(file)}`;
    if (file) { writeFileSync(`${dir}/baked/${name}.bin`, file); near += file.length; }
    return { ...decode(gunzipSync(about)), file: name };
  }) }), { level: 9 }), name = `houses.${quality}.${numberOf(all)}`;
  writeFileSync(`${dir}/baked/${name}.bin`, all);
  writeFileSync(page, html.replace('<meta name="viewport"', `<meta name="pieces" content="${name}" />\n  <meta name="viewport"`));
  return { near, always: all.length };
}

/** Before the game opens in `page` (Playwright): it shall keep its finished houses. Once it is ready keptHouses() gives them, for keepPieces(). */
export const keepHouses = (page) => page.addInitScript(() => { const houses = window.__houses = []; window.__keepHouse = (house) => houses.push(house); });
export async function keptHouses(page) {
  const count = await page.evaluate(() => window.__houses?.length ?? 0), houses = [];
  while (houses.length < count) { // some at a time: all of them are 50 MB
    const some = await page.evaluate(async (from) => {
      const text = (bytes) => bytes && new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(r.result.slice(r.result.indexOf(',') + 1)); r.readAsDataURL(new Blob([bytes])); });
      return Promise.all(window.__houses.slice(from, from + 50).map(async ({ file, about }) => ({ file: await text(file), about: await text(about) })));
    }, houses.length);
    houses.push(...some.map(({ file, about }) => ({ file: file && Buffer.from(file, 'base64'), about: Buffer.from(about, 'base64') })));
  }
  return houses;
}
