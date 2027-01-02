// Shapes of any feature that are in memory only while the rider is near: ground, streets, kerbs, rails, works. Nobody has to do anything for it. When the site is published, scripts/bake.mjs has the shapes that
// perf.js watches and that could go, see shapes(), written down by the square, each under its mark, a number for its content. The browser builds the city as ever, and what has the same mark it need not keep: it lets go of that, in the tab and on the
// graphics card, and fetches it back when the rider comes near (near-pieces.js). What has no file, or another mark because this browser calculates differently, stays as it is.
// Places come back to half a millimetre, everything else bit for bit.
import * as THREE from 'three';
import { createPiece, stub } from './near-pieces.js';
import { fromAttribute } from './pack-geometry.js';
import { zipped } from './pieces.js';

const GROUP = 'stock';
const SQUARE = 400;      // m
const WIDE = 600;        // m: a shape of this radius is always near
const STEPS = 1024;      // in a metre, to which places are rounded: as fine as the numbers themselves are 8 km from the middle of the city
const LITTLE = 32768;    // bytes: a shape with less stays
const CLOSE = 800;       // m: what is not seen from further away has files of its own, or the ground round it would bring it along
export const GAP = 500;         // m: a landing waits for what is missing nearer than this
const AHEAD = 600;       // m before it is to be seen it is fetched: as much as haze clears up when it stops raining, or when one leaves the bike and looks from above

/** A number for what is in an array: 64 bits, as text. Of nine thousand shapes two different ones with the same are not to be expected. */
export function signOf({ buffer, byteOffset, byteLength }) {
  const whole = byteLength >> 2, words = byteOffset % 4 ? new Uint32Array(buffer.slice(byteOffset, byteOffset + 4 * whole)) : new Uint32Array(buffer, byteOffset, whole);
  let a = 0x811c9dc5 ^ byteLength, b = 0x1234567;
  const add = (v) => {
    a = Math.imul(a ^ v, 0x01000193); a ^= a >>> 15;
    b = Math.imul(b + v, 0x85ebca6b); b ^= b >>> 13;
  };
  for (let i = 0; i < whole; i++) add(words[i]);
  for (const v of new Uint8Array(buffer, byteOffset + 4 * whole, byteLength % 4)) add(v);
  return `${(a >>> 0).toString(36)}.${(b >>> 0).toString(36)}`;
}

const own = (a) => a.data ?? a;
const partsOf = ({ attributes, index }) => [...Object.entries(attributes), ...(index ? [['index', index]] : [])];

/** What perf.js watches (`culled`) and could go, one a step: { entry, mark }, or nothing in between. sign(attribute): { number, bytes } of its array, or null if it may change.
 * seen: WeakSet of those that were looked at before, and need not be again. */
function* shapes(scene, culled, sign, seen = new WeakSet()) {
  const users = new Map(); // geometry -> its mesh, list of numbers -> its geometry; or null if there are several
  const use = (what, by) => { users.set(what, users.has(what) && users.get(what) !== by ? null : by); };
  scene.traverse((o) => {
    if (!o.geometry || o.name === 'depth-first') return; // that is the same wall once more (depth-first.js)
    use(o.geometry, o);
    for (const [, a] of partsOf(o.geometry)) use(own(a), o.geometry);
  });
  const unmoved = new THREE.Matrix4();
  for (const entry of [...culled]) {
    const { object, sphere, piece, minDist } = entry, { geometry, userData } = object;
    yield;
    if (seen.has(entry)) continue;
    seen.add(entry);
    if (piece || minDist !== undefined || !object.isMesh || object.isInstancedMesh || !(sphere.radius < WIDE) || !object.matrixWorld.equals(unmoved)) continue;
    if (userData.farVersion || userData.read || users.get(geometry) !== object || geometry.isInstancedBufferGeometry || Object.keys(geometry.morphAttributes).length) continue;
    const parts = partsOf(geometry).map(([name, a]) => [name, a, users.get(own(a)) === geometry && !a.offset ? sign(own(a)) : null]);
    if (!parts.every(([, , signed]) => signed) || parts.reduce((sum, [, , { bytes }]) => sum + bytes, 0) < LITTLE) continue;
    yield { entry, mark: parts.map(([name, a, { number }]) => `${name} ${a.itemSize}${a.normalized ? 'n' : ''} ${number}`).join() };
  }
}

/** For bake.mjs: the marks of all of them. */
export const stockMarks = (scene, culled, sign) => [...shapes(scene, culled, sign)].flatMap((found) => found?.mark ?? []);

/** For bake.mjs: hands them on as files, each with the shapes of a square. marks: only those. */
export async function keepStock(scene, culled, sign, marks) {
  const wanted = marks && new Set(marks), found = [...shapes(scene, culled, sign)].filter((one) => one && (!wanted || wanted.has(one.mark)));
  const squares = Map.groupBy(found, ({ entry: { sphere: { center: { x, z } }, maxDist } }) => `${Math.floor(x / SQUARE)},${Math.floor(z / SQUARE)}${maxDist < CLOSE ? ' close' : ''}`);
  for (const [key, list] of squares) {
    const plain = list.map(({ entry: { object: { geometry: { attributes, index } } } }) => ({
      attributes: Object.fromEntries(Object.entries(attributes).map(([name, a]) => [name, { ...fromAttribute(a), steps: STEPS }])), index: index?.array ?? null,
    }));
    globalThis.__keepHouse({ group: GROUP, file: await zipped(plain), about: await zipped({ i: key, shapes: plain.map((shape, k) => ({ mark: list[k].mark, one: stub(shape) })) }) });
  }
}

/** In the browser, once the city stands: what has a file becomes a piece that perf.js has fetched and lets go of. A step at a time; onPiece(piece) for each. seen: see shapes(). */
export function* takeStock(scene, culled, sign, files, seen, onPiece) {
  const known = new Map(), squares = new Map(); // mark -> [its square, which one of it]
  for (const square of files.values()) square.shapes.forEach(({ mark }, slot) => known.set(mark, [square, slot]));
  for (const found of shapes(scene, culled, sign, seen)) {
    const [square, slot] = known.get(found?.mark) ?? [];
    if (square) {
      if (!squares.has(square)) squares.set(square, []);
      squares.get(square).push({ entry: found.entry, slot });
    }
    yield;
  }
  for (const [{ file, shapes: all }, list] of squares) {
    // The one that is seen from furthest away says when all are fetched.
    list.sort((a, b) => !!b.entry.tall - !!a.entry.tall || b.entry.maxDist - a.entry.maxDist);
    const piece = createPiece(GROUP, file, list.map(({ entry, slot }) => ({ geometry: entry.object.geometry, one: all[slot].one, slot })), null);
    Object.assign(piece, { stock: true, here: true, bare: false, ahead: AHEAD, entries: list.map(({ entry }) => entry) });
    piece.sphere = list.reduce((round, { entry }) => round.union(entry.sphere), new THREE.Sphere());
    list.forEach(({ entry }, k) => Object.assign(entry, { piece, leads: !k, until: 0 }));
    onPiece(piece);
    yield;
  }
}
