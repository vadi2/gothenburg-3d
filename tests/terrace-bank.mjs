// The terraces that stand above the hill (src/landmarks/bank.js): one rides where one sees turf, slabs and steps. No browser.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inflate } from '../src/core/unpack.js';
import { pointInRing } from '../src/core/geo.js';
import { terrainField } from '../src/core/terrain-mesh.js';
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

// A terrace without a bank: over its steps and its ramp one comes up without a jump, beside them the ground is what it was.
{
  const deck = { ring: square, y: 1, flight: { from: [10, 5], to: [12, 5], half: [[2, 1]], line: [[0, 0], [2, -1]] }, ramps: [{ from: [5, 10], to: [5, 18], half: [[8, 1]], line: [[0, 0], [8, -1]] }] }, at = (x, z) => deckHeight(deck, x, z, 0);
  assert.deepEqual([at(9, 5), at(11, 5), at(11, 7), at(5, 14), at(8, 14)], [1, 0.5, 0, 0.5, 0], 'steps and ramp lead down from it');
  deck.ramps.push({ from: [10, 5], to: [14, 5], half: [[4, 1]], line: [[0, 0], [4, -1]] });
  assert.equal(at(12, 5), 0.5, 'where two ways cross, the higher one counts');
}

// Björngårdsvillan on the real hill: its turf meets the ground, and its steps are level from side to side.
const [villa] = (await import('../src/features/landmarks/bjorngardsvillan.js')).default, [x0, z0] = villa.origin, world = (a, c) => [x0 + c, z0 - a]; // it looks east
assert.equal(villa.heading, 90);
const data = new URL('../public/data/', import.meta.url), packed = (name) => { const b = readFileSync(new URL(name, data)); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const real = terrainField(JSON.parse(readFileSync(new URL('terrain.json', data))), await packed('terrain.bin'), await packed('terrain-fine.bin')).heightAt;
const { ring: edge, y, bank, flight: steps } = villa.deck, level = real(...world(...villa.door));
const deck = { ring: edge.flatMap((v) => world(...v)), y: level + y, bank, flight: { ...steps, from: world(...steps.from), to: world(...steps.to) }, walks: (villa.deck.walks ?? []).map((w) => ({ ...w, from: world(...w.from), to: world(...w.to) })) };
const { position, index } = bankMesh(deck, real);
let worst = 0;
for (const i of new Set(index)) { const [x, h, z] = position.slice(3 * i, 3 * i + 3); if (reach(x, z, deck.ring) > bank.reach - 1) worst = Math.max(worst, h - real(x, z)); }
assert.ok(worst < 0.1, `the turf ends ${worst.toFixed(2)} m above the hill`);
for (let d = 0.1; d < steps.to[1] - steps.from[1]; d += 0.2) { const h = steps.half.find(([to]) => d <= to)[1] - 0.05, at = (u) => deckHeight(deck, ...world(steps.from[0] + u, steps.from[1] + d), -99) - deck.y; assert.ok(Math.abs(at(h) - at(-h)) < 1e-6 && Math.abs(at(h) - at(0)) < 1e-6, `the steps are level across at ${d}`); }

// Every street and path of the map that runs into the turf goes on over it, on steps or on a walk.
const under = [], { segments } = JSON.parse(readFileSync(new URL('roads.json', data)));
for (const s of segments) if (s.t === 'road' && !s.tu && !s.br) for (let i = 2; i < s.p.length; i += 2) {
  const [ax, az, bx, bz] = [s.p[i - 2] / 10, -s.p[i - 1] / 10, s.p[i] / 10, -s.p[i + 1] / 10], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5);
  if (Math.min(ax, bx) > x0 + 60 || Math.max(ax, bx) < x0 - 40 || Math.min(az, bz) > z0 + 60 || Math.max(az, bz) < z0 - 60) continue;
  for (let k = 0; k <= n; k++) {
    const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n;
    if (pointInRing(x, z, deck.ring) || [deck.flight, ...deck.walks].some((w) => onFlight(w, x, z) >= 0)) continue;
    if (deckHeight(deck, x, z, real(x, z)) > real(x, z) + 0.15) under.push(`${s.c} at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  }
}
assert.deepEqual(under, [], 'no path ends under the turf');
console.log('terrace-bank: ground and turf agree');
