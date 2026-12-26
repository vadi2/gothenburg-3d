// Where two stretches of a wall meet in a bend, their outer edges meet: no wedge stays open. No browser or build needed: node tests/wall-corners.mjs
import { cornersOf } from '../src/yards/wall-corners.js';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const HALF = 0.13, plain = () => 'plain', wall = (ax, az, bx, bz) => ({ kind: 'wall', x: (ax + bx) / 2, z: (az + bz) / 2, len: Math.hypot(bx - ax, bz - az), rot: Math.atan2(bx - ax, bz - az) });
/** Where the outer edge of a wall ends, on the side away from the bend. */
const outer = (r, s, more, side) => { const d = s * (r.len / 2 + more), dx = Math.sin(r.rot), dz = Math.cos(r.rot); return [r.x + dx * d + dz * HALF * side, r.z + dz * d - dx * HALF * side]; };

let worst = 0;
for (const deg of [5, 30, 60, 90, 120, -45, -90]) {
  const a = (deg * Math.PI) / 180, one = wall(0, 0, 0, 4), two = wall(0, 4, 3 * Math.sin(a), 4 + 3 * Math.cos(a)), side = deg > 0 ? -1 : 1;
  const [p, q] = [outer(one, 1, cornersOf(one, [one, two], plain)[1], side), outer(two, -1, cornersOf(two, [one, two], plain)[0], side)];
  worst = Math.max(worst, Math.hypot(p[0] - q[0], p[1] - q[1]));
}
check('Outer edges meet in every bend', worst < 0.001, `at most ${(worst * 1000).toFixed(1)} mm apart`);
const backwards = [wall(0, 4, 0, 0), wall(3, 4, 0, 4)], same = backwards.map((r) => cornersOf(r, backwards, plain));
check('It does not matter which way a wall was drawn', Math.abs(same[0][0] - HALF) < 1e-6 && same[0][1] === 0 && Math.abs(same[1][1] - HALF) < 1e-6 && same[1][0] === 0, JSON.stringify(same));
const zero = (r, others, shape = plain) => cornersOf(r, others, shape).every((m) => m === 0), it = wall(0, 0, 0, 4);
check('A straight wall, a gap and one that comes back stay as they are', zero(it, [wall(0, 4, 0, 8)]) && zero(it, [wall(0.5, 4, 4, 4)]) && zero(it, [wall(0.1, 4, 0.1, 0)]), 'three walls');
check('Fences stay as they are', zero(it, [wall(0, 4, 3, 4)], () => 'fence') && zero(it, [wall(0, 4, 3, 4)], (r) => (r === it ? 'plain' : 'fence')), 'two fences');
process.exit(failed ? 1 : 0);
