// Fine shapes of houses that are in memory only while the rider is near. scripts/bake.mjs makes them when the site is published: one file for each house, and one for all of them with
// what is always there: where it stands, what stops the bike, and its far version (far-models.js). perf.js says when a house comes near, and shows the far version until the fine one is there.
// Ordinary houses are kept by the square of 400 m (keepTiles()). A square has no far version: it is fetched well before it comes out of the haze, and what stands beyond that is sky-far-city.js.
// Without the files (a build at home, most tests, ?only= without the terrain, Cinematic, WebGPU, ?perf=off) the browser models all houses itself, as features/landmarks-buildings.js does.
import * as THREE from 'three';
import { loading } from './loading.js';
import { toAttribute } from './pack-geometry.js';
import { zipped } from './pieces.js';

const AHEAD = 200;          // m before a fine shape is to be seen: it is fetched
export const LINGER = 400;         // m further away than that it is let go of. The browser still has the file
const AHEAD_BARE = 500;    // the same for one without a far version: one that comes late is missing until then
const AGAIN = 3000;         // ms until a file that did not come is asked for once more
const AT_ONCE = 12;         // houses that are fetched at a time: a landing wants over a hundred in the same frame

let worker = null, ids = 0;
const groups = new Map(); // 'houses', 'estates' -> promise of the file about all of them
const asked = new Map(), arrived = [];

/** Promise of what is in baked/<file>.bin. The page fetches it, not the worker: then loading.js gives up a download that has gone silent, and sees that one goes on. */
async function read(file) {
  const answer = await fetch(`${import.meta.env.BASE_URL}baked/${file}.bin`);
  if (!answer.ok) throw new Error(`${file}: ${answer.status}`);
  const bytes = await answer.arrayBuffer();
  if (!worker) {
    worker = new Worker(new URL('./worker-pieces.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data: { id, data, error } }) => {
      const { file, resolve, reject } = asked.get(id);
      asked.delete(id);
      if (error) reject(new Error(`${file}: ${error}`)); else resolve(data);
    };
    worker.onerror = (err) => { worker = null; for (const { reject } of asked.values()) reject(new Error(err.message || 'the worker did not start')); asked.clear(); }; // the next one tries again
  }
  return new Promise((resolve, reject) => { asked.set(++ids, { file, resolve, reject }); worker.postMessage({ id: ids, bytes }, [bytes]); });
}

let busy = 0;
const queue = []; // starts of those that wait for their turn
/** read() for a house, when it is its turn. */
async function readInTurn(file) {
  if (busy < AT_ONCE) busy++; else await new Promise((start) => { queue.push(start); }); // who ends hands on the place
  try { return await read(file); } finally { if (queue.length) queue.shift()(); else busy--; }
}

/** Starts to fetch the files about all houses, if there are some for this quality. */
export function fetchPieces(quality, renderer) {
  const query = new URLSearchParams(location.search), flat = query.has('only') && !query.get('only').split(',').includes('terrain'); // then the houses stand elsewhere
  const names = flat || query.get('perf') === 'off' ? '' : document.querySelector('meta[name="pieces"]')?.content ?? '';
  if (renderer.isWebGLRenderer) for (const file of names.split(' ')) {
    const [group, level] = file.split('.');
    if (level === quality) groups.set(group, read(file).catch((err) => { console.warn(`[baked] modelling the ${group} here:`, err.message); return null; }));
  }
}
/** What is in it: for each of the group its `file` and what was said about it, by its number `i`; or none. */
export async function piecesOf(group) {
  const found = await groups.get(group);
  groups.delete(group); // or its numbers stay in memory
  return new Map(found?.houses.map((h) => [h.i, h]));
}

/** { attributes, index, sphere } -> geometry */
export function geometryOf({ attributes, index, sphere: [x, y, z, r] }) {
  const geometry = new THREE.BufferGeometry();
  fill(geometry, { attributes, index });
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, y, z), r);
  return geometry;
}
function fill(geometry, { attributes, index }) {
  geometry.dispose(); // what the graphics card has, while the attributes can still tell
  for (const name in geometry.attributes) geometry.deleteAttribute(name);
  for (const name in attributes) geometry.setAttribute(name, toAttribute(THREE, attributes[name]));
  geometry.setIndex(index ? new THREE.BufferAttribute(index, 1) : null);
}
/** The other way round, of one without gaps in its arrays. */
export function shapeOf({ attributes, index, boundingSphere: { center, radius } }) {
  return {
    attributes: Object.fromEntries(Object.entries(attributes).map(([name, { array, itemSize, normalized }]) => [name, { array, itemSize, normalized }])),
    index: index.array, sphere: [...center, radius],
  };
}
/** One corner in the same form, so that the shaders prepared for it are those of the fine shape. Nobody sees it. */
export const stub = ({ attributes }) => ({ attributes: Object.fromEntries(Object.entries(attributes).map(([name, a]) => [name, { ...a, array: new a.array.constructor(a.stride ?? a.itemSize) }])), index: new Uint16Array(3) });

/**
 * A house, or a square of them. group: its feature. file: its fine shapes; parts: of the file for all: { far, whole, one, sphere, ... }, `whole` if it is too simple for a far version and always there as it is,
 * `one` if it has none though it is not always there: its stub().
 * remake(): promise of the same as in the file, made here, should it not come.
 * geometries: one for each part. far: its far versions, or null. here: are the fine shapes in the geometries? want(), drop(forget): fetch them, let go of them; forget: of one-copy.js.
 */
export function createPiece(group, file, parts, remake) {
  const far = parts.map((p) => (p.far ? geometryOf({ ...p.far, sphere: p.sphere }) : null));
  const stubs = parts.map((p) => p.one ?? (p.far ? stub(p.far) : null));
  let coming = false;
  const put = (shapes) => stubs.forEach((s, k) => { if (s) fill(piece.geometries[k], shapes[k]); });
  const piece = {
    far, here: false, shapes: null, ahead: parts.some((p) => p.one) ? AHEAD_BARE : AHEAD, // m before it is to be seen
    geometries: parts.map((p, k) => geometryOf({ ...(stubs[k] ?? p.whole), sphere: p.sphere })),
    want() {
      if (piece.here || coming) return;
      coming = true;
      const got = readInTurn(file).catch(() => new Promise((r) => { setTimeout(r, AGAIN); }).then(() => readInTurn(file)))
        .catch((err) => { console.warn(`[baked] modelling a house here (${group}): ${err.message}`); return remake(); })
        .then((shapes) => { piece.shapes = shapes; arrived.push(piece); },
          (err) => console.warn(`[baked] a house stays coarse (${group}): ${err.message}`)); // and `coming`: nobody asks again
      loading.wait(group, got);
    },
    drop(forget) {
      if (!piece.here) return;
      piece.here = false;
      stubs.forEach((s, k) => { if (s) forget(piece.geometries[k]); });
      put(stubs);
    },
    /** Puts what has arrived into the geometries. */
    arrive() {
      put(piece.shapes);
      piece.shapes = null; piece.here = true; coming = false;
    },
  };
  return piece;
}
/**
 * For bake.mjs: hands on squares of finished houses as they are drawn. shapes: of each what shapeOf() says; keys: by which the feature finds them again; common: whatever else the feature needs to go without building them, plain data.
 * Places are kept to a millimetre: as fine as the numbers themselves are 8 km from the middle of the city.
 */
export async function keepTiles(group, shapes, common, keys) {
  for (const [i, { attributes, index, sphere }] of shapes.entries()) {
    const position = { ...attributes.position, steps: 1024 }, shape = { attributes: { ...attributes, position }, index };
    globalThis.__keepHouse({ group, file: await zipped([shape]), about: await zipped({ i, key: keys[i], parts: [{ one: stub(shape), sphere }] }) });
  }
  globalThis.__keepHouse({ group, file: null, about: await zipped({ i: 'common', ...common }) });
}
/** The next one that has come and waits for its arrive(), or undefined. */
export const nextArrived = () => arrived.shift();
export const someArrived = () => arrived.length > 0;
