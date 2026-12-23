// The light that streets get from the sky and from sunlit walls (src/core/street-light.js), for places where the answer is known.
// Usage: node tests/street-light.mjs
import { REACH, SCALE, solve } from '../src/core/street-light.js';

let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };
const n = 20, grid = { nx: n, nz: n, ny: 6, cell: 2, high: 2, base: 0 }, size = n * 2 + 2 * REACH;
const NOON = { x: 0, y: 0.8, z: 0.6 }; // the sun in the south: z = south

/** The light for a city whose height at x, z (metres, 0 in the middle) is `h`. */
function city(h, sun = NOON) {
  const heights = new Float32Array(size * size), ground = new Float32Array(size * size);
  for (let z = 0, q = 0; z < size; z++) for (let x = 0; x < size; x++, q++) heights[q] = h(x + 0.5 - size / 2, z + 0.5 - size / 2);
  const out = solve({ heights, ground, width: size, depth: size, grid, sun });
  return (part, x, y, z, [a, b, c]) => {
    const o = (Math.floor(y / 2) * n * n + Math.floor((z + n) / 2) * n + Math.floor((x + n) / 2)) * 4, v = out[part].subarray(o, o + 4);
    return (v[0] / 255 + ((v[1] / 255 - 0.5) * a + (v[2] / 255 - 0.5) * b + (v[3] / 255 - 0.5) * c) * 2) / SCALE[part];
  };
}
const UP = [0, 1, 0], EAST = [1, 0, 0], WEST = [-1, 0, 0], NORTH = [0, 0, -1], SOUTH = [0, 0, 1];
const near = (a, b, by) => Math.abs(a - b) <= by;

const field = city(() => 0);
const open = field('sky', 1, 1, 1, UP), sides = [EAST, WEST, NORTH, SOUTH].map((d) => field('sky', 1, 1, 1, d));
check('open ground sees the whole sky', near(open, 1, 0.1), open.toFixed(2));
check('a wall in the open sees half of it, and some light from the ground', sides.every((v) => v > 0.45 && v < 0.65), sides.map((v) => v.toFixed(2)).join(' '));
check('and the same on every side', Math.max(...sides) - Math.min(...sides) < 0.03);

// A street from west to east, 10 m wide, between houses of 15 m.
const street = (x, z) => (Math.abs(z) > 5 ? 15 : 0), lane = city(street);
const foot = lane('sky', 1, 1, 1, UP), high = lane('sky', 1, 11, 1, UP);
const true_ = 5 / Math.hypot(5, 15); // the sky seen from the middle of an endless street
check('the ground between houses sees little sky', foot > true_ && foot < true_ + 0.25, `${foot.toFixed(2)}, sky alone ${true_.toFixed(2)}`);
check('higher up it is more', high > foot + 0.2, high.toFixed(2));
// The sun in the south lights the houses on the north side: those opposite get it back.
const warm = lane('sun', 1, 11, 1, NORTH), away = lane('sun', 1, 11, 1, SOUTH);
check('a wall in the shade gets light from the sunny one opposite', warm > 0.03 && warm > 2 * Math.max(0, away), `${warm.toFixed(3)} against ${away.toFixed(3)}`);
const night = city(street, { x: 0, y: -0.2, z: 0.98 });
check('without sun nothing comes back', night('sun', 1, 11, 1, NORTH) < 0.01);
check('it repeats itself', city(street)('sky', 1, 1, 1, UP) === foot);
process.exit(failed ? 1 : 0);
