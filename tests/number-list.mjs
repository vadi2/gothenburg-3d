// Shapes built while riding collect their numbers in lists that use the same memory again (src/core/number-list.js): the numbers must be those of a plain array, and no list may see those of another.
// Usage: node tests/number-list.mjs
// run-all: 1 s, 0.2 GB
import { NumberList } from '../src/core/number-list.js';

let failed = 0;
const check = (what, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} (${more})`); if (!ok) failed++; };
const equal = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

const lists = Array.from({ length: 5 }, () => new NumberList()), plain = lists.map(() => []);
for (let i = 0; i < 60000; i++) {
  const k = (i * 7) % 5, some = Array.from({ length: 1 + (i % 4) }, (_, j) => Math.fround(Math.sin(i * 4 + j)));
  lists[k].push(...some); plain[k].push(...some);
}
check('five lists that grow side by side hold what plain arrays do', lists.every((l, k) => l.length === plain[k].length), `${lists.map((l) => l.length)} numbers`);
const first = lists.map((l) => l.done());
check('and give it out', first.every((a, k) => equal(a, Float32Array.from(plain[k]))), 'each as an array of its own');
check('a list that was given out is empty', lists.every((l) => l.length === 0 && l.done().length === 0), 'and can be used again');

// Finished lists leave their memory to the next ones: that must not touch what was given out, nor show through.
const allocated = [], Real = globalThis.Float32Array;
globalThis.Float32Array = class extends Real { constructor(...a) { super(...a); if (typeof a[0] === 'number') allocated.push(a[0]); } static get [Symbol.species]() { return Real; } };
lists.forEach((l, k) => { for (let i = 0; i < 9000; i++) l.push(k, -i); });
const second = lists.map((l) => l.done());
globalThis.Float32Array = Real;
check('the next lists make no new memory', allocated.length === 0, `${allocated.length} new pieces for 90,000 numbers`);
check('and leave those before them as they were', first.every((a, k) => equal(a, Real.from(plain[k]))) && second.every((a, k) => a.length === 18000 && a[0] === k && a[17999] === -8999), 'both read again');
const dropped = new NumberList();
dropped.push(1, 2, 3); dropped.drop();
check('a list whose numbers are not wanted is empty', dropped.length === 0 && dropped.done().length === 0, 'dropped');
if (failed) { console.error(`${failed} checks failed`); process.exit(1); }
