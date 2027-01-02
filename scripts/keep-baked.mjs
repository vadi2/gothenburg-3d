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

/** The same for finished houses (src/core/near-pieces.js). houses: [{ group, file, about }], as core/worker-landmarks.js and keepTiles() pack them. Writes one file for each house, and for each group
 * one about all of it, named in <meta name="pieces"> besides those that are there. Returns { group: { files, near, always } }: how many files, their bytes, and those of the one that everybody fetches. */
export function keepPieces(dir, quality, houses) {
  const page = `${dir}/index.html`, html = readFileSync(page, 'utf8'), had = /<meta name="pieces" content="([^"]*)" \/>\n\s*/.exec(html);
  const names = had ? had[1].split(' ') : [], sizes = {};
  for (const [group, own] of Map.groupBy(houses, (h) => h.group)) {
    const size = sizes[group] = { files: 0, near: 0, always: 0 };
    mkdirSync(`${dir}/baked/${group}`, { recursive: true });
    const all = gzipSync(encode({ houses: own.map(({ file, about }) => {
      const name = file && `${group}/${numberOf(file)}`;
      if (file) { writeFileSync(`${dir}/baked/${name}.bin`, file); size.files++; size.near += file.length; }
      return { ...decode(gunzipSync(about)), file: name };
    }) }), { level: 9 }), name = `${group}.${quality}.${numberOf(all)}`;
    writeFileSync(`${dir}/baked/${name}.bin`, all); names.push(name);
    size.always = all.length;
  }
  writeFileSync(page, html.replace(had?.[0] ?? '', '').replace('<meta name="viewport"', `<meta name="pieces" content="${names.join(' ')}" />\n  <meta name="viewport"`));
  return sizes;
}

/** Before the game opens in `page` (Playwright): it shall keep its finished houses. Once it is ready keptHouses() gives them, for keepPieces(), and ground and streets (src/core/stock.js) with them:
 * all, or those with one of these marks. */
export const keepHouses = (page) => page.addInitScript(() => { const houses = window.__houses = []; window.__keepHouse = (house) => houses.push(house); });
export async function keptHouses(page, marks) {
  await page.evaluate(async (marks) => { // without them ground and streets stay in memory, and the houses are kept all the same
    try { await window.__keepStock?.(marks); } catch (err) { window.__houses = window.__houses.filter((h) => h.group !== 'stock'); return err.message; }
  }, marks).then((fault) => { if (fault) console.error(`no files of ground and streets: ${fault}`); });
  const count = await page.evaluate(() => window.__houses?.length ?? 0), houses = [];
  while (houses.length < count) { // some at a time: all of them are 50 MB
    const some = await page.evaluate(async (from) => {
      const text = (bytes) => bytes && new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(r.result.slice(r.result.indexOf(',') + 1)); r.readAsDataURL(new Blob([bytes])); });
      return Promise.all(window.__houses.slice(from, from + 50).map(async ({ group, file, about }) => ({ group, file: await text(file), about: await text(about) })));
    }, houses.length);
    houses.push(...some.map(({ group, file, about }) => ({ group, file: file && Buffer.from(file, 'base64'), about: Buffer.from(about, 'base64') })));
  }
  return houses;
}
