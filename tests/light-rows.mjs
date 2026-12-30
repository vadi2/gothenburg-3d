// The light rows of src/core/light-rows.js, which stand in for 500,000 plain objects, read and write as those do.
// Usage: node tests/light-rows.mjs. No browser and no build.
// run-all: 1 s
import assert from 'node:assert/strict';
import { lightClass, lighten } from '../src/core/light-rows.js';

const run = (work) => { let step; do step = work.next(); while (!step.done); return step.value; };
let bad = 0;
const check = (what, fn) => { try { fn(); console.log(`ok   ${what}`); } catch (err) { bad++; console.log(`FAIL ${what}\n     ${err.message}`); } };
const make = () => Array.from({ length: 12_000 }, (_, i) => ({
  x: Math.sin(i) * 4000, sp: i % 3, street: i % 4 === 0, next: {}, gone: undefined, ...(i % 2 && { high: i / 7 }), ...(i % 50 === 0 && { crown: true, slim: 0.55 }),
}));
const plain = make(), rows = run(lighten(make(), ['next']));

check('every property reads as it did, to the last digit, also where some have it and few', () => {
  assert.equal(rows.length, plain.length);
  plain.forEach((p, i) => { for (const k of ['x', 'sp', 'street', 'high', 'crown', 'slim', 'gone']) assert.equal(rows[i][k], p[k], `${k} of ${i}`); });
});
check('what nobody needs is gone', () => assert.equal(rows[0].next, undefined));
check('taken apart, what is missing gets its default', () => {
  const { x, high = -1, slim = 1 } = rows[2];
  assert.deepEqual([x, high, slim], [plain[2].x, -1, 1]);
});
check('what is written to one is its own', () => {
  rows[5].x = 7; rows[5].x += 1; rows[5].wet = 0.5; rows[5].high = undefined;
  assert.deepEqual([rows[5].x, rows[5].wet, rows[5].high, rows[4].x, rows[6].x, rows[6].wet, rows[7].high], [8, 0.5, undefined, plain[4].x, plain[6].x, undefined, 1]);
});
check('toJSON() gives a plain object like it', () => assert.deepEqual(rows[50].toJSON(), { x: plain[50].x, sp: 2, street: false, crown: true, slim: 0.55 }));
check('a list of none', () => assert.deepEqual(run(lighten([])), []));
check('made one at a time, they keep their numbers while the column grows', () => {
  const Piece = lightClass('x', 'len'), Other = lightClass('x'), pieces = plain.map((p, i) => Object.assign(new Piece(p.x, i / 3), { kind: i })), other = new Other(0.25);
  pieces.forEach((p, i) => assert.deepEqual([p.x, p.len, p.kind], [plain[i].x, i / 3, i]));
  pieces[1].x = 9;
  assert.deepEqual([pieces[0].x, pieces[1].x, pieces[1].len, pieces[2].x, other.x], [plain[0].x, 9, 1 / 3, plain[2].x, 0.25]);
});
process.exit(bad ? 1 : 0);
