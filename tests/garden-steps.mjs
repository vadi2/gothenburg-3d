// Stairs in gardens (src/yards/garden-steps.js): every one of them climbs, step by step, and stands on the ground.
// Usage: node tests/garden-steps.mjs. No browser, after a build: the real stairs on made-up hills, a second.
import { readFileSync } from 'node:fs';
import { DOWN, placeSteps } from '../src/yards/garden-steps.js';

const data = JSON.parse(readFileSync('dist/data/garden-steps.json', 'utf8')), all = Object.values(data).flat();
let bad = 0;
const check = (what, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `: ${more}`}`); };
const place = (heightAt, blockedAt = () => false) => {
  const run = placeSteps({ heightAt, blockedAt, roadsNearby: () => () => null }, data, { doors: { near: () => [] }, occupy() {}, onTrack: () => false, post: () => false, edges: [] });
  let r; do r = run.next(); while (!r.done);
  return r.value;
};

check('stairs in the data', all.length > 200 && all.every((s) => s.length && s.length % 7 === 0), `${all.length}`);
for (const [name, height] of [['level ground', () => 10], ['a hill', (x, z) => 10 + 0.3 * x + 0.2 * z]]) {
  const { rows, count } = place(height), at = (r) => Object.values(Object.groupBy(r.pieces, (p) => `${p.x},${p.z}`)), tops = rows.map((r) => at(r).map((s) => s[0].place[13]));
  check(`${name}: placed or left out`, count.stairs + count.left === all.length && count.stairs > all.length / 4, JSON.stringify(count));
  check(`${name}: no step lower than the one before`, tops.every((t) => t.every((y, i) => !i || y >= t[i - 1] - 1e-4)));
  const steps = rows.flatMap(at), deep = steps.filter(([p]) => p.place[13] < height(p.x, p.z) + 0.04).flat();
  const hanging = steps.map((s) => s.at(-1)).filter(({ place: p }) => [-0.5, 0.5].some((v) => p[13] - DOWN > height(p[12] + p[8] * v, p[14] + p[10] * v) + 0.01));
  check(`${name}: every step goes down to the ground`, !hanging.length, `${hanging.length} do not, one at ${hanging[0]?.x}, ${hanging[0]?.z}`);
  check(`${name}: every step shows over the ground`, !deep.length, `${deep.length} do not, one at ${deep[0]?.x}, ${deep[0]?.z}`);
}
check('nothing where something stands', place(() => 10, () => true).rows.length === 0);
if (bad) process.exit(1);
