// Outdoor stairs (src/core/stair-steps.js): no step higher than a leg lifts, none too short for a foot, nothing below the ground,
// no gaps, landings at corners. Needs no browser. Usage: node tests/stairs.mjs
import { levelsOf, wayOf } from '../src/core/stair-steps.js';

let failed = 0;
const check = (ok, what) => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const HALF = 1, HILLS = { 'gentle hill': 0.12, 'hill': 0.3, 'steep hill': 0.5 };

for (const [name, slope] of Object.entries(HILLS)) for (const [sort, line] of [['straight', [0, 0, 30, 0]], ['with a corner', [0, 0, 15, 0, 25, 8]], ['down', [30, 0, 0, 0]]]) {
  const way = wayOf(line), ground = (x) => slope * x, levels = levelsOf(way, HALF, ground), rises = levels.slice(1).map((l, i) => Math.abs(l.y - levels[i].y));
  const covered = levels[0].s0 === 0 && Math.abs(levels.at(-1).s1 - way.length) < 1e-6 && levels.every((l, i) => !i || Math.abs(l.s0 - levels[i - 1].s1) < 1e-6);
  const above = levels.every((l) => [l.s0, l.s1].every((s) => ground(way.at(s)[0]) <= l.y + 0.08));
  const lead = Math.max(...levels.flatMap((l) => [l.s0, l.s1].map((s) => l.y - ground(way.at(s)[0]))));
  check(covered, `${name}, ${sort}: steps from one end to the other`);
  check(rises.length > 5 && Math.max(...rises) < 0.32, `${name}, ${sort}: no step too high (${Math.max(...rises).toFixed(2)} m)`);
  check(levels.slice(1, -1).every((l) => l.s1 - l.s0 > 0.2), `${name}, ${sort}: no tread too short`);
  check(above, `${name}, ${sort}: no tread in the ground`);
  check(lead < 1.3, `${name}, ${sort}: never far above the ground (${lead.toFixed(2)} m)`);
}
check(levelsOf(wayOf([0, 0, 8, 0]), HALF, () => 3).length === 1, 'flat ground: no steps');
process.exit(failed ? 1 : 0);
