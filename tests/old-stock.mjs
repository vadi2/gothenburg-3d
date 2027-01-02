// scripts/keep-old-stock.mjs: files that open games still ask for are carried over from the live site to the next. Without a browser. Usage: node tests/old-stock.mjs
// run-all: 5 s, 1 GB
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { gzipSync } from 'node:zlib';
import { encode } from '../src/core/pieces.js';

let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };
const root = mkdtempSync(join(tmpdir(), 'old-stock-')), live = join(root, 'live'), LIST = 'baked/stock-kept.json', broken = new Set();
const server = createServer((q, r) => {
  const file = join(live, q.url === '/' ? 'index.html' : q.url);
  if (broken.has(q.url)) r.writeHead(503).end(); else if (existsSync(file)) r.end(readFileSync(file)); else r.writeHead(404).end();
});
await new Promise((r) => { server.listen(0, r); });
mkdirSync(join(live, 'baked/stock'), { recursive: true });
writeFileSync(join(live, 'index.html'), '<meta name="pieces" content="houses.standard.1 stock.standard.abc" />');
writeFileSync(join(live, 'baked/stock.standard.abc.bin'), gzipSync(encode({ houses: [{ i: 1, file: 'stock/a' }, { i: 2, file: 'stock/b' }, { i: 3, file: 'stock/e' }] })));
for (const f of 'abcde') writeFileSync(join(live, `baked/stock/${f}.bin`), f);

/** A new site that has `a` already: what it has after the script, its list and what was said. */
async function publish(name) {
  const dir = join(root, name);
  mkdirSync(join(dir, 'baked/stock'), { recursive: true });
  writeFileSync(join(dir, 'baked/stock/a.bin'), 'new');
  const { stdout } = await promisify(execFile)('node', ['scripts/keep-old-stock.mjs', dir, `http://localhost:${server.address().port}`]);
  return { files: readdirSync(join(dir, 'baked/stock')).sort().join(' '), list: JSON.parse(readFileSync(join(dir, LIST), 'utf8')), stdout, a: readFileSync(join(dir, 'baked/stock/a.bin'), 'utf8') };
}
const one = await publish('one');
check('the first time, the files of the live site are carried over', one.files === 'a.bin b.bin e.bin' && one.a === 'new' && one.list['stock/b'] > Date.now(), one.files);
writeFileSync(join(live, LIST), JSON.stringify({ 'stock/c': Date.now() + 1e6, 'stock/d': 1, 'stock/gone': Date.now() + 1e6 }));
const two = await publish('two');
check('so are those of the sites before, until their time is over', two.files === 'a.bin b.bin c.bin e.bin' && !('stock/d' in two.list) && !('stock/gone' in two.list), two.files);
broken.add('/baked/stock/b.bin');
const three = await publish('three');
check('one that does not come costs none of the others, and is told', three.files === 'a.bin c.bin e.bin' && three.stdout.includes('::warning'), three.stdout);
server.close();
rmSync(root, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
