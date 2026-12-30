// Paving that lies over other paving has a height of its own (src/core/paving-steps.js), without a browser.
import assert from 'node:assert/strict';
import { letDown, overlay, STEP, STEPS } from '../src/core/paving-steps.js';

const piece = (ax, az, bx, bz, hw = 3) => { const len = Math.hypot(bx - ax, bz - az); return { ax, az, bx, bz, hw, len, ux: (bx - ax) / len, uz: (bz - az) / len }; };
const lay = (pieces) => { const streets = { kerbedNear: () => pieces }; return pieces.map((p) => letDown(p, streets)); };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-3, `${a} is not ${b}`);

// How much lies over each other, whichever way the pieces are drawn.
const east = piece(0, 0, 20, 0), on = piece(20, 0, 40, 0), north = piece(20, 0, 20, -20), back = piece(20, 0, 2, 4);
for (const turn of [(p) => p, (p) => piece(p.bx, p.bz, p.ax, p.az)]) {
  assert.ok(overlay(east, turn(on)) < 0, 'straight on: better at the same height');
  near(overlay(east, turn(north)), 0.97);
  assert.ok(overlay(east, turn(back)) > 1.3, 'a sharp angle counts most');
  near(overlay(east, turn(piece(0, 7, 20, 7))), 0.5);
  near(overlay(east, turn(piece(0, 30, 20, 30))), 0);
}
// Avenyn's pavements are wider.
const across = piece(0, 20, 20, 20);
assert.ok(overlay(east, across) === 0 && overlay({ ...east, wide: true }, across) > 0);

// A straight street stays level, however short its pieces.
for (const l of [20, 9, 3]) assert.deepEqual(lay([0, 1, 2, 3, 4, 5, 6].map((i) => piece(i * l, 0, i * l + l, 0))), new Array(7).fill(0), `pieces of ${l} m`);
// Up to STEPS streets that meet in one place each have their own step, a multiple of STEP.
const star = lay(Array.from({ length: STEPS }, (_, i) => piece(0, 0, 20 * Math.cos(i * 1.1), 20 * Math.sin(i * 1.1))));
assert.equal(new Set(star).size, STEPS);
for (const d of star) near(d / STEP, Math.round(d / STEP));
// Around a bend in short pieces, neighbours differ.
const at = (i) => [15 * Math.cos(i / 4), 15 * Math.sin(i / 4)], bend = lay(Array.from({ length: 12 }, (_, i) => piece(...at(i), ...at(i + 1))));
for (let i = 1; i < bend.length; i++) assert.notEqual(bend[i], bend[i - 1], `pieces ${i - 1} and ${i} of the bend`);
// Once chosen, it stays: tiles are built again and again.
const p = { ...piece(0, 0, 9, 0), down: 3 * STEP };
assert.equal(letDown(p, { kerbedNear: () => assert.fail('asked again') }), 3 * STEP);
console.log('ok   paving that lies over other paving has a height of its own');
