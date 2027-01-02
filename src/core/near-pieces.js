// Fine shapes of houses that are in memory only while the rider is near. scripts/bake.mjs makes them when the site is published: one file for each house, and one for all of them with
// what is always there: where it stands, what stops the bike, and its far version (far-models.js). perf.js says when a house comes near, and shows the far version until the fine one is there.
// The houses beyond the map (features/eastern-estates.js) are kept by the square of 400 m (keepTiles()). A square has no far version: it is fetched well before it comes out of the haze, and what stands beyond that is sky-far-city.js.
// The same for yards out there (features/far-yards.js), all that lies in a square in one file.
// Without the files (a build at home, most tests, ?only= without the terrain, Cinematic, WebGPU, ?perf=off) the browser models all houses itself, as features/landmarks-buildings.js, features/eastern-estates.js and features/far-yards.js do.
import * as THREE from 'three';
import { loading } from './loading.js';
import { toAttribute } from './pack-geometry.js';
import { zipped } from './pieces.js';

const AHEAD = 200;          // m before a fine shape is to be seen: it is fetched
const AHEAD_BARE = 500;     // the same for one without a far version: should it come late all the same, sky-far-city.js shows its boxes until then (`late`)
export const LINGER = 400;  // m further away than that it is let go of. The browser still has the file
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

/** Takes the nearest out of a list of { far() }: it, and how far away it is. */
function nearest(list) {
  const away = list.map((one) => one.far()), i = away.indexOf(Math.min(...away));
  return [list.splice(i, 1)[0], away[i]];
}

let failing = 0; // since when nothing comes any more, or 0
/** ms for which every file has failed. 0: they come, or nobody asked. */
export const unanswered = () => failing && performance.now() - failing;

let busy = 0;
const queue = []; // { far: how far away the house is now, goes(): from where on nobody wants it any more, start }
/** read() for a house, when it is its turn: the nearest comes first, also of those that are asked for in the same frame. null: the rider has gone elsewhere meanwhile. */
async function readInTurn(file, { far, goes }) {
  if (!await new Promise((start) => { queue.push({ far, goes, start }); queueMicrotask(next); })) return null;
  try {
    const found = await read(file);
    failing = 0;
    return found;
  } catch (err) { failing ||= performance.now(); throw err; } finally { busy--; next(); }
}
function next() {
  while (busy < AT_ONCE && queue.length) {
    const [{ goes, start }, away] = nearest(queue), wanted = away <= goes();
    if (wanted) busy++;
    start(wanted);
  }
}

let making = Promise.resolve();
/** One after another, with a frame between two of them: on the main thread each takes as long as several frames. */
const inTurn = (make) => (making = making.catch(() => {}).then(() => new Promise((r) => { setTimeout(r, 30); })).then(make));

/** Houses without a far version that would be in sight by now and have not come yet. */
export const late = new Set();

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
/** Does the page name files for it? Ask before piecesOf(), which takes them. */
export const hasPieces = (group) => groups.has(group);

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
 * `one` if it has none though it is not always there: its stub(). For stock.js: `geometry`, if it exists already, and `slot`, which one of the file it is.
 * remake(): promise of the same as in the file, made here, should it not come. null: nobody can, so it is asked for until it does.
 * geometries: one for each part. sphere: round all of them, if its maker says so, when they are several without a far version; else the first decides how far away it is. far: its far versions, or null. here: are the fine shapes in the geometries?
 * want(where), drop(forget): fetch them, let go of them; where: { far(), goes() } of readInTurn(), and skipped(), called if it was not fetched after all; forget: of one-copy.js.
 */
export function createPiece(group, file, parts, remake) {
  const far = parts.map((p) => (p.far ? geometryOf({ ...p.far, sphere: p.sphere }) : null));
  const stubs = parts.map((p) => p.one ?? (p.far ? stub(p.far) : null));
  const bare = parts.some((p) => p.one);
  let coming = false;
  const put = (shapes) => stubs.forEach((s, k) => { if (s) fill(piece.geometries[k], shapes[k]); });
  const later = (ask) => new Promise((r) => { setTimeout(r, AGAIN); }).then(ask);
  const piece = {
    far, here: false, shapes: null, bare, ahead: bare ? AHEAD_BARE : AHEAD, // bare: without a far version; ahead: m before it is to be seen
    geometries: parts.map((p, k) => p.geometry ?? geometryOf({ ...(stubs[k] ?? p.whole), sphere: p.sphere })),
    want(where = { far: () => 0, goes: () => Infinity }) {
      if (piece.here || coming) return;
      coming = true;
      const ask = () => readInTurn(file, where), again = () => later(ask).catch(again);
      const got = ask().catch(() => later(ask))
        .catch((err) => { if (!remake) { console.warn(`[baked] still asking for ${file}: ${err.message}`); return again(); } console.warn(`[baked] modelling a house here (${group}): ${err.message}`); return inTurn(remake); })
        .then((shapes) => {
          if (shapes) { piece.shapes = shapes; arrived.push({ piece, far: where.far }); return; }
          coming = false; // the rider has gone elsewhere: it may be asked for again
          where.skipped?.();
        }, (err) => console.warn(`[baked] a house stays coarse (${group}): ${err.message}`)); // and `coming`: nobody asks again
      loading.wait(group, got);
    },
    drop(forget) {
      late.delete(piece);
      if (!piece.here) return;
      piece.here = false;
      stubs.forEach((s, k) => { if (s) forget(piece.geometries[k]); });
      put(stubs);
    },
    /** Puts what has arrived into the geometries. */
    arrive() {
      put(parts.map(({ slot }, k) => piece.shapes[slot ?? k]));
      piece.shapes = null; piece.here = true; coming = false;
      late.delete(piece);
    },
  };
  return piece;
}
/**
 * For bake.mjs: hands on squares of finished houses as they are drawn. shapes: of each what shapeOf() says, or a list of them if it is several meshes; keys: by which the feature finds them again; common: whatever else the feature needs to go without building them, plain data.
 * Places are kept to a millimetre: as fine as the numbers themselves are 8 km from the middle of the city.
 */
export async function keepTiles(group, shapes, keys, common) {
  for (const [i, square] of shapes.entries()) {
    loading.stir(); // hundreds of them: it goes on
    const meshes = [square].flat(), parts = meshes.map(({ attributes, index }) => ({ attributes: { ...attributes, position: { ...attributes.position, steps: 1024 } }, index }));
    globalThis.__keepHouse({ group, file: await zipped(parts), about: await zipped({ i, key: keys[i], parts: parts.map((shape, k) => ({ one: stub(shape), sphere: meshes[k].sphere })) }) });
  }
  globalThis.__keepHouse({ group, file: null, about: await zipped({ i: 'common', ...common }) });
}
/** The nearest that has come and waits for its arrive(), or undefined. */
export const nextArrived = () => nearest(arrived)[0]?.piece;
export const someArrived = () => arrived.length > 0;
