// Flattens the city layers into typed arrays the map worker can take over without copying.
// Works in short slices so the ride never stutters while it runs.
import { inE6, inRealStreets } from '../../core/beyond-edge.js';
import { mappedLines, shown } from '../../core/land-beyond.js';
import { roadWidth } from '../../core/road-width.js';
import { KINDS } from './kinds.js';

const K = Object.fromEntries(KINDS.map((k, i) => [k, i]));

const GREEN = new Set(['grass', 'park', 'garden', 'recreation_ground', 'village_green', 'meadow', 'cemetery',
  'allotments', 'pitch', 'golf_course', 'fairway', 'green', 'tee', 'playground']);
const PLAZA = new Set(['plaza', 'pedestrian']); // and squares of asphalt, marked 8 by pipeline/gronsakstorget_square.py
const MAIN = new Set(['motorway', 'trunk', 'primary', 'secondary']);
const HIGHWAYS = 2, SMALL = 9, HEDGE = 11, BED = 12; // places in the `widths` of the land beyond: before the first the motorways, up to 4 the main streets, from SMALL on lanes and paths
const PATHS = new Set(['footway', 'path', 'steps', 'bridleway', 'track']);

/** Returns { xz, ringAt, shapeAt, kind, width, names, nameOf }: names[nameOf[i]] is shape i's street name (0 = none),
 * shape i owns rings shapeAt[i]..shapeAt[i+1], ring r owns xz[ringAt[r]..ringAt[r+1]].
 * woods: as in trees.json. Of what lies beyond the old edge, each may be missing: farHouses, tracks and ponds as in far-houses.json, beyond-rails.json and far-parks.json; land: see core/land-beyond.js.
 * lanes: the streets of that land one can ride to, as [x, z, x, z, ...] in m and their width.
 * reach: how far the map goes, see reachOf(). */
export async function packCity({ segments, water, landuse, buildings, woods = [], farHouses = [], tracks = [], ponds = [], land = null }) {
  let xz = new Float32Array(1 << 19), n = 0;
  const ringAt = [0], shapeAt = [0], kind = [], width = [], names = [''], nameOf = [];
  const nameIds = new Map();
  const idOf = (name) => {
    if (!name) return 0;
    let id = nameIds.get(name);
    if (!id) { id = names.push(name.normalize('NFC')) - 1; nameIds.set(name, id); }
    return id;
  };

  function ring(flat) {
    if (n + flat.length > xz.length) { const big = new Float32Array(Math.max(xz.length * 2, n + flat.length)); big.set(xz); xz = big; }
    for (let i = 0; i < flat.length; i += 2) { xz[n++] = flat[i] / 10; xz[n++] = -flat[i + 1] / 10; }
    ringAt.push(n);
  }
  function shape(k, rings, w = 0, name = null) {
    for (const r of rings) ring(r);
    shapeAt.push(ringAt.length - 1); kind.push(k); width.push(w); nameOf.push(idOf(name));
  }
  let t0 = performance.now(), slice = 4; // ms
  async function each(list, fn) {
    for (let i = 0; i < list.length; i++) {
      fn(list[i]);
      if ((i & 63) === 63 && performance.now() - t0 > slice) {
        const paused = performance.now();
        await new Promise((r) => setTimeout(r, 0));
        t0 = performance.now();
        slice = Math.min(40, Math.max(4, (t0 - paused) / 4)); // slow frames: take a similar share of each, or the map comes late
      }
    }
  }

  await each(woods, (w) => shape(K.green, w.r));
  await each(landuse, (l) => {
    if (GREEN.has(l.c)) shape(K.green, l.r); else if (PLAZA.has(l.c) || l.yard === 8) shape(K.plaza, l.r);
  });
  await each(water, (w) => {
    if (w.r) shape(K.water, w.r); else if (w.l?.length) shape(K.stream, [w.l], 2);
  });
  await each(ponds, ([, ...rings]) => shape(K.water, rings));
  await each(buildings, (b) => shape(K.building, b.r));
  await each(farHouses, (b) => shape(K.building, b.r));
  const lanes = [];
  // Outside the strips that have the real ones: a line of points in metres, without a name.
  if (land) await each([...mappedLines(land)], ([, place, line]) => {
    if (place === HEDGE || place === BED) return;
    const k = place < 4 ? K.main : place < SMALL ? K.road : K.path;
    for (const part of shown(dense(line), place < HIGHWAYS ? inE6 : inRealStreets)) {
      shape(k, [part.flatMap(([x, z]) => [x * 10, -z * 10])], land.widths[place]);
      if (place >= HIGHWAYS) lanes.push({ xz: Float32Array.from(part.flat()), width: land.widths[place] });
    }
  });
  await each(segments, (s) => {
    if (s.tu) return; // tunnels
    if (s.t === 'rail' && s.lv < 0) return; // Västlänken and other rail tunnels
    if (s.t === 'rail') return shape(K.rail, [s.p], 1.6);
    if (s.t !== 'road' || s.c === 'layby') return; // ferry lines; too small to see
    const k = s.c === 'cycleway' ? K.cycleway : PATHS.has(s.c) || s.c === 'service' ? K.path : MAIN.has(s.c) ? K.main : K.road;
    shape(k, [s.p], roadWidth(s), s.n);
  });
  await each(tracks, (r) => shape(K.rail, [r.p], 1.6));
  return {
    xz: xz.slice(0, n), ringAt: Uint32Array.from(ringAt), shapeAt: Uint32Array.from(shapeAt),
    kind: Uint8Array.from(kind), width: Float32Array.from(width), names, nameOf: Uint16Array.from(nameOf),
    lanes,
    ground: land && { x0: land.x0, z0: land.z0, pixel: land.pixel, width: land.width, height: land.height, ground: land.ground },
    reach: reachOf([...buildings, ...farHouses].map((b) => b.r[0]), segments.filter((s) => s.t === 'road').map((s) => s.p), land),
  };
}

const STEP = 40; // m
/** With a point every STEP m at least: whether a stretch lies in a strip is asked at its points. */
const dense = (line) => line.flatMap(([x, z], i) => {
  const [px, pz] = line[i - 1] ?? [x, z], n = Math.ceil(Math.hypot(x - px, z - pz) / STEP) || 1;
  return Array.from({ length: n }, (_, k) => [px + (x - px) * (k + 1) / n, pz + (z - pz) * (k + 1) / n]);
});

/** How many squares it is from here to the nearest real house or street. */
export function emptiness({ x0, z0, cell, cols, rows, far }, x, z) {
  const c = Math.floor((x - x0) / cell), r = Math.floor((z - z0) / cell);
  return c < 0 || r < 0 || c >= cols || r >= rows ? RIM : far[r * cols + c];
}

const CELL = 100, RIM = 8; // m; cells kept round the last house, which is also the largest distance noted
/** Where real houses and streets stand: { x0, z0, cell, cols, rows, far: for every square of `cell` m how many squares it is to the nearest one with a house or street, up to RIM }. */
function reachOf(houses, streets, land) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  const squares = new Set(), at = (v) => Math.floor(v / 10 / CELL);
  for (const flat of [...houses, ...streets]) for (let i = 0; i < flat.length; i += 2) {
    const c = at(flat[i]), r = at(-flat[i + 1]);
    squares.add((c + 4096) * 8192 + r + 4096);
    if (c < x0) x0 = c; if (c > x1) x1 = c;
    if (r < z0) z0 = r; if (r > z1) z1 = r;
  }
  if (!squares.size) return null;
  x0 -= RIM; z0 -= RIM;
  const cols = x1 - x0 + RIM + 1, rows = z1 - z0 + RIM + 1, far = new Float32Array(cols * rows).fill(RIM);
  for (const s of squares) far[((s % 8192) - 4096 - z0) * cols + Math.floor(s / 8192) - 4096 - x0] = 0;
  // Two sweeps, each square from the neighbours already done.
  const from = (i, j, by) => { if (far[j] + by < far[i]) far[i] = far[j] + by; };
  for (let r = 1; r < rows; r++) for (let c = 1; c < cols - 1; c++) {
    const i = r * cols + c;
    from(i, i - 1, 1); from(i, i - cols, 1); from(i, i - cols - 1, Math.SQRT2); from(i, i - cols + 1, Math.SQRT2);
  }
  for (let r = rows - 2; r >= 0; r--) for (let c = cols - 2; c > 0; c--) {
    const i = r * cols + c;
    from(i, i + 1, 1); from(i, i + cols, 1); from(i, i + cols + 1, Math.SQRT2); from(i, i + cols - 1, Math.SQRT2);
  }
  // Nor does it go on where the picture of the ground ends.
  if (land) for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
    const x = (x0 + c + 0.5) * CELL, z = (z0 + r + 0.5) * CELL, inside = Math.min(x - land.x0, z - land.z0, land.x0 + land.width * land.pixel - x, land.z0 + land.height * land.pixel - z) / CELL;
    far[i] = Math.max(far[i], RIM - 1 - 1.5 * inside);
  }
  return { x0: x0 * CELL, z0: z0 * CELL, cell: CELL, cols, rows, far };
}
