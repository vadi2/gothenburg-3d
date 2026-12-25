// The terraces that stand above the hill (src/landmarks/bank.js): one rides where one sees turf, slabs and steps. No browser.
import assert from 'node:assert/strict';
import { bankMesh, deckHeight, onFlight, reach } from '../src/landmarks/bank.js';

const hill = (x) => -0.2 * x, square = [0, 0, 10, 0, 10, 10, 0, 10]; // falls to the east; the terrace is level at 1 m
const flight = { from: [10, 5], to: [18, 5], half: [[4, 1], [8, 2]], line: [[0, 0], [3, -1.5], [5, -1.5], [8, -3.6]] };
for (const ring of [square, [0, 0, 0, 10, 10, 10, 10, 0]]) { // both ways round
  const deck = { ring, y: 1, bank: { shelf: 1, slope: 0.5, reach: 12 }, flight }, at = (x, z) => deckHeight(deck, x, z, hill(x));
  assert.equal(at(5, 5), 1, 'level on the slabs');
  assert.equal(at(10.9, 1), 1, 'the shelf is as high as the slabs');
  assert.ok(Math.abs(at(13, 1) - 0) < 1e-9, 'the turf falls by its slope');
  assert.equal(at(40, 1), hill(40), 'far away the hill is what it was');
  assert.equal(at(-20, 5), hill(-20), 'a hill above the terrace stays');
  assert.equal(at(14, 5), -0.5, 'the landing is level');
  assert.ok(Math.abs(at(11.5, 5) - 0.25) < 1e-9, 'half way down the first flight');
  assert.equal(onFlight(flight, 12, 6.5), -1, 'beside the narrow upper flight');
  assert.ok(onFlight(flight, 17, 6.5) > 6, 'on the wide lower one');

  const { position, normals, index } = bankMesh(deck, hill);
  assert.ok(index.length > 300 && normals.length === position.length, 'there is turf');
  const corner = (i) => position.slice(3 * i, 3 * i + 3);
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => corner(index[i + k])), m = [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3);
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    assert.ok(up > -1e-9, `turf looks up at ${m}`);
    assert.ok(onFlight(flight, m[0], m[2]) < 0, `no turf on the steps at ${m}`);
    assert.ok(reach(m[0], m[2], ring) < 13, 'no further than its reach');
    if (m[1] > hill(m[0]) + 0.05) assert.ok(Math.abs(at(m[0], m[2]) - m[1]) < 0.12, `one stands on the turf at ${m}: ${at(m[0], m[2])}`);
  }
}
console.log('terrace-bank: ground and turf agree');
