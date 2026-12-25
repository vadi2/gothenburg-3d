// Flattens the city layers into typed arrays the map worker can take over without copying.
// Works in short slices so the ride never stutters while it runs.
import { roadWidth } from '../../core/road-width.js';
import { KINDS } from './kinds.js';

const K = Object.fromEntries(KINDS.map((k, i) => [k, i]));

const GREEN = new Set(['grass', 'park', 'garden', 'recreation_ground', 'village_green', 'meadow', 'cemetery',
  'allotments', 'pitch', 'golf_course', 'fairway', 'green', 'tee', 'playground']);
const PLAZA = new Set(['plaza', 'pedestrian']); // and squares of asphalt, marked 8 by pipeline/gronsakstorget_square.py
const MAIN = new Set(['motorway', 'trunk', 'primary', 'secondary']);
const PATHS = new Set(['footway', 'path', 'steps', 'bridleway', 'track']);

/** Returns { xz, ringAt, shapeAt, kind, width, names, nameOf }: names[nameOf[i]] is shape i's street name (0 = none),
 * shape i owns rings shapeAt[i]..shapeAt[i+1], ring r owns xz[ringAt[r]..ringAt[r+1]]. */
export async function packCity({ segments, water, landuse, buildings }) {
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

  await each(landuse, (l) => {
    if (GREEN.has(l.c)) shape(K.green, l.r); else if (PLAZA.has(l.c) || l.yard === 8) shape(K.plaza, l.r);
  });
  await each(water, (w) => {
    if (w.r) shape(K.water, w.r); else if (w.l?.length) shape(K.stream, [w.l], 2);
  });
  await each(buildings, (b) => shape(K.building, b.r));
  await each(segments, (s) => {
    if (s.tu) return; // tunnels
    if (s.t === 'rail' && s.lv < 0) return; // Västlänken and other rail tunnels
    if (s.t === 'rail') return shape(K.rail, [s.p], 1.6);
    if (s.t !== 'road' || s.c === 'layby') return; // ferry lines; too small to see
    const k = s.c === 'cycleway' ? K.cycleway : PATHS.has(s.c) || s.c === 'service' ? K.path : MAIN.has(s.c) ? K.main : K.road;
    shape(k, [s.p], roadWidth(s), s.n);
  });
  return {
    xz: xz.slice(0, n), ringAt: Uint32Array.from(ringAt), shapeAt: Uint32Array.from(shapeAt),
    kind: Uint8Array.from(kind), width: Float32Array.from(width), names, nameOf: Uint16Array.from(nameOf),
  };
}
