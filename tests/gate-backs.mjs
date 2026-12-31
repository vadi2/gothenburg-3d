// The back of the wall beside and above a gateway (gateBacks in src/buildings/openings.js): seen from the passage, on the wall's own line, never across an opening or beyond the wall.
import assert from 'node:assert/strict';
import { gateBacks } from '../src/buildings/openings.js';

/** The quads drawn for a wall from (ax, ay) along (dx, dy), as [from, to, low, high] along it, after a look at which way they face. */
function backs(gates, { ax = 10, ay = 20, dx = 0.6, dy = 0.8, L = 12, foot = -0.5, roof = 9 } = {}) {
  const quads = [];
  let corners = [], normal;
  const t = { setFac() {}, setDepth() {}, setNormal: (...n) => { normal = n; }, vert: (x, y, z) => corners.push([x, y, z]), quad() { quads.push(corners); corners = []; } };
  gateBacks(t, 1, gates, ax, ay, dx, dy, L, foot, roof);
  const outward = [dy, 0, dx]; // as extrude.js sets it for the wall itself
  assert(normal.every((v, i) => Math.abs(v + outward[i]) < 1e-9), 'faces into the house');
  return quads.map((q) => {
    const [a, b, c] = q, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]);
    const faces = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    assert(faces.reduce((s, v, i) => s + v * normal[i], 0) > 0, 'its corners go round as seen from the house');
    const along = q.map(([x, , z]) => { const [e, n] = [x - ax, -z - ay]; assert(Math.abs(e * dy - n * dx) < 1e-9, 'on the line of the wall'); return e * dx + n * dy; });
    return [Math.min(...along), Math.max(...along), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[1]))].map((v) => Math.round(v * 1e6) / 1e6);
  });
}

assert.deepEqual(backs([[0.25, 0.5, 4, 3]]), [[2.4, 3, -0.5, 4.8], [6, 6.6, -0.5, 4.8], [3, 6, 3, 4.8]], 'both sides and above');
assert.deepEqual(backs([[0, 1, 4, 3]]), [[0, 12, 3, 4.8]], 'no wall left beside the opening: only above it');
assert.deepEqual(backs([[0.25, 0.5, 4, 3]], { roof: 3.2 }).map((q) => q[3]), [3.2, 3.2, 3.2], 'not above the roof');
const two = backs([[0.1, 0.4, 4, 3], [0.42, 0.8, 4, 3.5]]);
assert(!two.some(([a, b, low]) => low < 3 && (b > 1.2 + 1e-6 && a < 4.8 - 1e-6 || b > 5.04 + 1e-6 && a < 9.6 - 1e-6)), 'across no other opening');
console.log('ok   the back of the wall round gateways');
