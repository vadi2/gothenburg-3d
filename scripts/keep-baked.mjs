// For bake.mjs, and tests/run-all.mjs: what the browser worked out while the game loaded (src/core/baked.js) goes into a finished build, for whoever loads it next.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

/** kept: { 'yards.standard': text }. Writes <dir>/baked/ and names the files in index.html, besides those that are there. Returns the names. */
export function keepBaked(dir, kept) {
  const page = `${dir}/index.html`, html = readFileSync(page, 'utf8'), had = /<meta name="baked" content="([^"]*)" \/>\n\s*/.exec(html), files = [];
  mkdirSync(`${dir}/baked`, { recursive: true });
  for (const [file, text] of Object.entries(kept)) {
    const name = `${file}.${createHash('sha256').update(text).digest('hex').slice(0, 8)}`;
    writeFileSync(`${dir}/baked/${name}.json`, text); files.push(name);
  }
  writeFileSync(page, html.replace(had?.[0] ?? '', '').replace('<meta name="viewport"', `<meta name="baked" content="${[...(had ? had[1].split(' ') : []), ...files].join(' ')}" />\n  <meta name="viewport"`));
  return files;
}
