// What was worked out when the site was published (src/core/baked.js, scripts/bake.mjs) is the same city as what the browser works out itself, and a file that does not come stops nothing.
// Usage: node tests/baked.mjs. No browser and no build.
// run-all: 1 s
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const run = (work) => { let step; do step = work.next(); while (!step.done); return step.value; };
const wait = async (work) => { for (let i = 0; i < 1000; i++) { const step = work.next(); if (step.done) return step.value; await new Promise(setImmediate); } throw new Error('it never ends'); };
let bad = 0;
const check = async (what, fn) => { try { await fn(); console.log(`ok   ${what}`); } catch (err) { bad++; console.log(`FAIL ${what}\n     ${err.message}`); } };

/** As place.js returns it: long lists of things that do not all have the same properties, short lists, counts. */
function* work() {
  const tint = [0.14, 1 / 3, 0.095], rows = Array.from({ length: 50_000 }, (_, i) => ({
    x: Math.sin(i) * 4000, z: i / 7 - 3000, rot: Math.cos(i) * 3, len: 1 + (i % 9) / 3, kind: i % 3 ? 'wall' : 'hedge', y: -0.0001, line: undefined,
    ...(i % 5 > 2 && { h: i / 1000, planks: i % 2 > 0, rough: null }), ...(i === 49_998 && { tint }), ...(i > 100 && i < 300 && { pieces: [{ x: 1 / 3, place: [1, 1 / 7] }] }),
  }));
  yield;
  return { rows, count: { wall: 3, bed: { deep: 2 } }, rocks: [{ x: 1.23456, sort: 'a' }], none: [], words: ['a', 'b'], one: 0.5 };
}

let page = '', answers = {}, kept = {};
globalThis.document = { querySelector: () => ({ content: page }) };
globalThis.location = { search: '' };
globalThis.fetch = async (url) => (url in answers ? { ok: true, json: async () => JSON.parse(answers[url]) } : { ok: false, status: 404 });
globalThis.__bake = (file, text) => { kept[file] = text; };
/** baked.js reads the page once: every round needs one of its own. */
const game = (round) => import(`../src/core/baked.js?${round}`);
const ctx = { quality: 'standard' };

let live;
await check('without files it is worked out here, and offered to bake.mjs', async () => {
  const { fetchBaked, baked } = await game(1);
  fetchBaked('standard');
  live = run(baked(ctx, 'yards', work));
  assert.equal(live.fresh, true);
  assert.deepEqual(Object.keys(kept), ['yards.standard']);
});
await check('numbers stay as they were, to a millimetre', () => {
  const plain = run(work()).rows;
  live.result.rows.forEach((r, i) => { for (const k of ['x', 'z', 'rot', 'len']) assert.ok(Math.abs(r[k] - plain[i][k]) <= 0.000501, `${k} of ${i}: ${r[k]}, not ${plain[i][k]}`); });
});
await check('from the file comes exactly the same', async () => {
  page = 'yards.standard.12345678 yards.cinematic.12345678'; answers = { '/baked/yards.standard.12345678.json': kept['yards.standard'] };
  const { fetchBaked, baked } = await game(2);
  fetchBaked('standard');
  const file = await wait(baked(ctx, 'yards', () => { throw new Error('worked out here'); }));
  assert.equal(file.fresh, false);
  const clean = (v) => JSON.parse(JSON.stringify(v)); // a property that is undefined and one that is missing are the same
  assert.deepEqual(clean(file.result), clean(live.result));
  assert.equal(file.result.rows[4].rough, null);
  assert.equal(file.result.rows[0].h, undefined);
});
await check('the file is small', () => assert.ok(kept['yards.standard'].length < JSON.stringify(live.result).length / 2));
await check('a file that does not come is worked out here', async () => {
  answers = {};
  const { fetchBaked, baked } = await game(3), warn = console.warn;
  let said = '';
  console.warn = (...a) => { said = a.join(' '); };
  fetchBaked('standard');
  const { fresh } = await wait(baked(ctx, 'yards', work)).finally(() => { console.warn = warn; });
  assert.equal(fresh, true);
  assert.match(said, /yards\.standard.*404/);
});
await check('nor does one that is broken', async () => {
  const { warn } = console;
  console.warn = () => {};
  for (const [i, text] of ['null', '[]', '<!doctype html>', '{"rows":{"list":3,"columns":[{"key":"x"}]}}', '{"rows":{"list":3,"columns":7}}'].entries()) {
    answers = { '/baked/yards.standard.12345678.json': text };
    const { fetchBaked, baked } = await game(`broken${i}`);
    fetchBaked('standard');
    assert.equal((await wait(baked(ctx, 'yards', work))).fresh, true, text);
  }
  console.warn = warn;
});
await check('a visitor whose browser gets a wrong number keeps the hedges, and it is reported', async () => {
  const { __bake } = globalThis, said = [];
  delete globalThis.__bake;
  globalThis.reportError = (err) => said.push(err.message);
  const { baked } = await game('own'), { result } = run(baked(ctx, 'yards', function* () { return { rows: Array.from({ length: 30 }, (_, i) => ({ x: i === 7 ? NaN : i })) }; }));
  globalThis.__bake = __bake;
  assert.equal(result.rows.length, 30);
  assert.match(said.join(), /^NaN cannot be kept/);
});
for (const [what, wrong] of Object.entries({ 'packed numbers': Float32Array.of(1), 'a list with a gap': [1, undefined], 'no number': NaN, 'a map': new Map() })) {
  await check(`${what} are refused: the file would lose them`, async () => {
    const { baked } = await game(4);
    for (const result of [{ odd: wrong }, { rows: Array.from({ length: 30 }, () => ({ odd: wrong })) }]) assert.throws(() => run(baked(ctx, 'yards', function* () { return result; })), /cannot be kept/);
  });
}
await check('worked out on two machines, the site is the same as on one; half of the files are refused', async () => {
  const { keepBaked } = await import('../scripts/keep-baked.mjs'), root = mkdtempSync(join(tmpdir(), 'baked-')), html = '<head>\n  <meta name="viewport" />\n</head>';
  const files = (level) => ({ [`yards.${level}`]: `["${level}"]`, [`graves.${level}`]: '["the same in both"]' }), build = (name, ...levels) => {
    mkdirSync(join(root, name)); writeFileSync(join(root, name, 'index.html'), html);
    for (const level of levels) keepBaked(join(root, name), files(level));
    return join(root, name);
  };
  const all = (dir) => ['index.html', ...readdirSync(join(dir, 'baked')).sort().map((f) => `baked/${f}`)].map((f) => [f, readFileSync(join(dir, f), 'utf8')]);
  const one = build('one', 'standard', 'cinematic'), two = build('two', 'standard'), other = build('other', 'cinematic');
  const add = (dir) => spawnSync(process.execPath, [fileURLToPath(new URL('../scripts/add-baked.mjs', import.meta.url)), dir, other], { encoding: 'utf8' });
  const done = add(two);
  assert.equal(done.status, 0, done.stderr);
  assert.deepEqual(all(two), all(one));
  rmSync(join(other, 'baked', readdirSync(join(other, 'baked'))[0]));
  assert.notEqual(add(build('three', 'standard')).status, 0);
  rmSync(root, { recursive: true });
});
process.exit(bad ? 1 : 0);
