// Some of what the city needs takes a minute to work out and is the same for every visitor: where hedges, beds and gravestones stand. scripts/bake.mjs works it out once,
// when the site is published: it opens the finished game, keeps what the generators below return, and names the files in index.html, <meta name="baked">.
// The visitor's browser then only reads it. Without the files (a build at home, the tests, ?only=) everything is worked out here as before.
import { pack, rounded, unpack } from './columns.js';
import { waiting } from './spare-time.js';

const known = typeof document === 'undefined' || new URLSearchParams(location.search).has('only') ? '' : document.querySelector('meta[name="baked"]')?.content ?? '';
const files = new Map();

/** Fetches what there is for this quality, with the first layers of the city. In the names: the work, the quality, and a number that changes with the content, so that no browser keeps an old one. */
export function fetchBaked(quality) {
  for (const file of known.split(' ')) {
    const [name, level] = file.split('.');
    if (level !== quality) continue;
    const answer = fetch(`${import.meta.env?.BASE_URL ?? '/'}baked/${file}.json`).then((a) => { if (!a.ok) throw new Error(`${a.status}`); return a.json(); });
    answer.catch(() => {}); // baked() says so
    files.set(`${name}.${level}`, answer);
  }
}

/** For a generator: result = yield* baked(ctx, name, () => work(ctx)). The result must be plain data (columns.js). Whatever else the work does to the city has to be done from the result: `fresh` tells whether it was worked out here. */
export function* baked(ctx, name, work) {
  const file = `${name}.${ctx.quality}`;
  if (files.has(file)) {
    let data = null, lost = null;
    files.get(file).then((d) => { data = d; }, (err) => { lost = err; });
    files.delete(file);
    while (!data && !lost) { waiting(); yield; }
    if (data) return { result: yield* unpack(data), fresh: false };
    console.warn(`[baked] working out ${file} here:`, lost.message);
  }
  const result = yield* rounded(yield* work());
  globalThis.__bake?.(file, JSON.stringify(pack(result)));
  return { result, fresh: true };
}
