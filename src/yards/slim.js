// The same picture from less memory (#2003): what our features build once and never change. Call it last, on the finished mesh or group:
//
//   await add(slim(group));
//
// Equal corners are kept once (a box has 24 of them, not 36), and normals, colours and whole numbers go into one or two bytes each instead of four.
// What spreads over the whole city comes back as one mesh for each square of 400 m, all of the same name: perf.js would cut it up anyway, and keeps the list of
// triangles twice then. Positions stay as they are. Not for what is merged with other shapes or repainted afterwards, and
// nobody may still need the arrays that it was built from: their memory is given back at once (let-go.js).
import { BufferAttribute, BufferGeometry, Group } from 'three';
import { letGo } from '../core/let-go.js';
import { splitTiles } from '../core/tile-split.js';

const SLIP = 0.01;      // m. landmark-kit.js lays its bricks out along the normal, from the middle of the model: they may not slip by more
const TONE = 0.5 / 255; // on the screen: a colour that would change by more keeps two bytes. Colours are linear here, so the dark ones do
const WIDE = 800, MANY = 15000; // m, corners: what is wider and has more is cut into squares, as in perf.js
const SMALL = 50;               // m. perf.js does not hide so small a mesh in the fog, only one that says how far it is seen
const done = new WeakSet();

/** Every mesh in it, each geometry once. Returns the object, or a group with its squares if it is itself a mesh that spreads far. cut: into squares also what is small. */
export function slim(object, cut = false) {
  const meshes = [];
  object.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !done.has(o.geometry)) meshes.push(o); });
  for (const mesh of meshes) {
    done.add(slimGeometry(mesh.geometry));
    const pieces = squares(mesh, cut);
    if (!pieces) continue;
    if (!meshes.some((m) => m !== mesh && m.geometry === mesh.geometry)) letGo(mesh.geometry);
    if (mesh !== object) { mesh.parent.add(...pieces); mesh.removeFromParent(); continue; }
    object = new Group();
    object.name = mesh.name;
    object.add(...pieces);
  }
  return object;
}

function squares(mesh, cut) {
  const g = mesh.geometry, { position: { array: p, count } } = g.attributes;
  if ((count < MANY && !cut) || mesh.children.length || mesh.userData.noTile || g.groups.length) return null;
  g.computeBoundingBox();
  if (!cut && Math.max(g.boundingBox.max.x - g.boundingBox.min.x, g.boundingBox.max.z - g.boundingBox.min.z) < WIDE) return null;
  const place = new Int32Array(count).fill(-1);
  const pieces = splitTiles(p, 3, g.index?.array).lists.map((list) => {
    const corners = [], piece = mesh.clone(false);
    const index = list.map((v) => { if (place[v] < 0) { place[v] = corners.length; corners.push(v); } return place[v]; });
    for (const v of corners) place[v] = -1;
    piece.geometry = new BufferGeometry();
    for (const [name, a] of Object.entries(g.attributes)) piece.geometry.setAttribute(name, only(a, corners));
    piece.geometry.setIndex(shortest(index, corners.length));
    letGo(list);
    piece.geometry.computeBoundingSphere();
    if (piece.geometry.boundingSphere.radius <= SMALL) piece.userData.maxDist ??= 1e6;
    done.add(piece.geometry);
    return piece;
  });
  letGo(place);
  return pieces;
}

/** The numbers of so many corners, in two bytes each if that will do. Uses up the array. */
function shortest(index, corners) {
  if (corners > 65535 || index instanceof Uint16Array) return new BufferAttribute(index, 1);
  const short = new Uint16Array(index);
  letGo(index);
  return new BufferAttribute(short, 1);
}

const words = (a) => new Int32Array(a.buffer, a.byteOffset, a.byteLength / 4);

/** The attribute of those corners alone. */
function only({ array, itemSize: m, normalized }, corners, n = corners.length) {
  const to = new array.constructor(n * m), bytes = m * array.BYTES_PER_ELEMENT;
  const [from, into, w] = (bytes | array.byteOffset) % 4 ? [array, to, m] : [words(array), words(to), bytes / 4]; // four bytes at a time, whatever they are: twice as fast
  for (let i = 0; i < n; i++) for (let k = 0, a = i * w, b = corners[i] * w; k < w; k++) into[a + k] = from[b + k];
  return new BufferAttribute(to, m, normalized);
}

export function slimGeometry(g) {
  const { attributes, index } = g, names = Object.keys(attributes);
  if (names.some((name) => attributes[name].isInstancedBufferAttribute || attributes[name].isInterleavedBufferAttribute)) return g;
  for (const name of names) {
    const a = attributes[name];
    if (name === 'position' || !(a.array instanceof Float32Array)) continue;
    const less = whole(a) ?? (name === 'normal' ? normals(a, attributes) : name === 'color' ? colours(a) : null);
    if (!less) continue;
    g.setAttribute(name, less);
    letGo(a.array);
  }
  if (!index) weld(g);
  else g.setIndex(shortest(index.array, attributes.position.count));
  return g;
}

/** Whole numbers from 0 to 255, such as the kind of a surface. */
function whole({ array, itemSize }) {
  for (let i = 0; i < array.length; i++) if (array[i] !== (array[i] & 255)) return null;
  return new BufferAttribute(new Uint8Array(array), itemSize);
}

function normals({ array, itemSize }, { aKind, position: { array: p } }) {
  if (itemSize !== 3) return null;
  let Type = Int8Array, full = 127;
  if (aKind) {
    let reach = 0;
    for (let i = 0; i < p.length; i++) reach = Math.max(reach, Math.abs(p[i]));
    if (reach / 65534 > SLIP) return null;
    Type = Int16Array; full = 32767;
  }
  const to = new Type((array.length / 3) * 4); // four to a corner: graphics cards want them so
  for (let i = 0, o = 0; i < array.length; o++) for (let k = 0; k < 3; k++) {
    if (!(Math.abs(array[i]) <= 1.0001)) return null;
    to[o++] = Math.round(Math.max(-1, Math.min(1, array[i++])) * full);
  }
  return new BufferAttribute(to, 4, true);
}

const screen = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
function colours({ array, itemSize }) {
  if (itemSize !== 3) return null;
  let bytes = true;
  const asked = new Set(); // few colours, many corners
  for (let i = 0; i < array.length; i++) {
    const c = array[i];
    if (!(c >= 0 && c <= 1.000001)) return null; // brighter than white
    if (!bytes || asked.has(c)) continue;
    asked.add(c);
    bytes = Math.abs(screen(c) - screen(Math.round(c * 255) / 255)) <= TONE;
  }
  const to = new (bytes ? Uint8Array : Uint16Array)(array.length), full = bytes ? 255 : 65535;
  for (let i = 0; i < array.length; i++) to[i] = Math.round(Math.min(array[i], 1) * full);
  return new BufferAttribute(to, 3, true);
}

/** Corners that are equal in everything become one. The triangles stay in their order. */
function weld(g) {
  const { attributes } = g, list = Object.values(attributes), n = attributes.position.count;
  // every corner as whole numbers: a float as its four bytes
  const views = list.map(({ array: a, itemSize }) => [a instanceof Float32Array ? new Int32Array(a.buffer, a.byteOffset, a.length) : a, itemSize]);
  let size = 16;
  while (size < 2 * n) size *= 2;
  const table = new Int32Array(size).fill(-1), first = new Uint32Array(n), index = new Uint32Array(n);
  let kept = 0;
  for (let v = 0; v < n; v++) {
    let hash = 0;
    for (const [a, m] of views) for (let k = v * m; k < v * m + m; k++) hash = Math.imul(hash ^ a[k], 0x9e3779b1) ^ (hash >>> 15);
    let at = (hash ^ (hash >>> 13)) & (size - 1);
    while (table[at] >= 0 && !same(views, first[table[at]], v)) at = (at + 1) & (size - 1);
    if (table[at] < 0) { table[at] = kept; first[kept++] = v; }
    index[v] = table[at];
  }
  letGo(table);
  const wide = kept > 65535 ? 4 : 2, each = list.reduce((sum, a) => sum + a.array.BYTES_PER_ELEMENT * a.itemSize, 0);
  if (kept * each + n * wide >= n * each) { letGo(index, first); return; } // nothing to gain
  for (const [name, a] of Object.entries(attributes)) {
    g.setAttribute(name, only(a, first, kept));
    letGo(a.array);
  }
  g.setIndex(shortest(index, kept));
  letGo(first);
}

function same(views, i, j) {
  for (const [a, m] of views) for (let k = 0; k < m; k++) if (a[i * m + k] !== a[j * m + k]) return false;
  return true;
}
