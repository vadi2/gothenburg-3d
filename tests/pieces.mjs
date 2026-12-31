// src/core/pieces.js: finished shapes come back from their file as they were. Usage: node tests/pieces.mjs. No browser and no build.
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { buffersOf, decode, encode } from '../src/core/pieces.js';

let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const many = (Type, n, f) => Type.from({ length: n }, f), ok = (what) => console.log(`ok   ${what}`);
const house = {
  attributes: {
    position: { array: many(Float32Array, 9000, (_, i) => Math.round(i / 40) * 0.3 + rnd() * 0.01 - 30), itemSize: 3, normalized: false, stride: 3 },
    normal: { array: many(Int16Array, 12000, () => rnd() * 65535 - 32768), itemSize: 3, normalized: true, stride: 4 },
    color: { array: many(Uint32Array, 3000, () => rnd() * 2 ** 32), itemSize: 3, normalized: true, stride: 1 },
    aKind: { array: many(Uint8Array, 3000, (_, i) => (i >> 5) % 9), itemSize: 1, normalized: false, stride: 1 },
    odd: { array: many(Float32Array, 3000, () => rnd() * 1e9), itemSize: 1, normalized: false, stride: 1 },
  },
  index: many(Uint16Array, 6000, (_, i) => (i * 7) % 3000), sphere: [1.5, -2, 3, 44.25], ground: 12.345, name: 'Å', none: null, colliders: [Float64Array.of(1 / 3, -1e-300, 7), []],
};
const kept = structuredClone(house), bytes = encode(house), back = decode(bytes);
assert.deepEqual(house, kept); ok('what is encoded stays as it is');
const { position } = back.attributes, from = house.attributes.position.array;
assert.ok(position.array instanceof Float32Array && position.array.every((v, i) => Math.abs(v - from[i]) <= 1 / 16384 + 1e-6)); ok('corners come back within 0.07 mm');
assert.deepEqual(decode(encode(back)), back); ok('and not a bit more when kept again');
position.array = from;
assert.deepEqual(back, house); ok('everything else comes back bit for bit');
assert.equal(buffersOf(back).length, 7); ok('every array can be handed over');
const wide = { attributes: { position: { array: Float32Array.of(5000.123, 0, 1), itemSize: 3, normalized: false, stride: 3 } } };
assert.deepEqual(decode(encode(wide)), wide); ok('a shape too wide to be counted stays as it is');
const shifted = new Uint8Array(bytes.length + 3); shifted.set(bytes, 3);
assert.deepEqual(decode(shifted.subarray(3)), decode(bytes)); ok('bytes from the middle of others');
for (const cut of [2, 30, bytes.length - 1]) assert.throws(() => decode(bytes.slice(0, cut)));
ok('a file cut short is refused');
assert.throws(() => encode({ far: Infinity })); assert.throws(() => encode({ a: new BigInt64Array(1) })); ok('what cannot be kept is refused');
const corners = many(Float32Array, 900, () => rnd() * 60 - 30), shared = (steps) => ({ attributes: { position: { array: many(Float32Array, 9000, (_, i) => corners[(((i / 3) | 0) * 7 % 300) * 3 + i % 3]), itemSize: 3, normalized: false, stride: 3, ...(steps && { steps }) } } });
for (const [steps, name] of [[0, 'corners that triangles share'], [64, 'and those of a far version']]) {
  const all = shared(steps), at = decode(encode(all)).attributes.position.array;
  assert.ok(at.every((v, i) => Math.abs(v - all.attributes.position.array[i]) <= 0.5 / (steps || 8192) + 1e-6));
  assert.ok(encode(all).length < 9000 * 4 / 2); ok(name);
}
const plain = { index: many(Uint32Array, 30000, (_, i) => i - (i % 6 > 2 ? 3 : 0)) };
assert.ok(gzipSync(encode(plain)).length < gzipSync(new Uint8Array(plain.index.buffer)).length / 10); ok('and it is small');
