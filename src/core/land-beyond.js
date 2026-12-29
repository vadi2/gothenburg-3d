// The land round the city, data/outskirts.bin: asked for once, for what is drawn of it (features/outskirts.js) and for the map (ui/map/).
import { roundBends } from './far-streets.js';
import { inflate } from './unpack.js';

let asked = null;
/** Promises what read() gives. Nobody may change it. */
export function landBeyond() {
  return (asked ??= (async () => {
    const res = await fetch(`${import.meta.env.BASE_URL}data/outskirts.bin`, { priority: 'low' });
    if (!res.ok) throw new Error(`data/outskirts.bin: ${res.status}`);
    return read(await inflate(await res.arrayBuffer()));
  })());
}

/** outskirts.bin, inflated: see pipeline/build_outskirts.py. */
export function read(buf) {
  const bytes = new Uint8Array(buf);
  let at = bytes.indexOf(10) + 1;
  const head = JSON.parse(new TextDecoder().decode(bytes.subarray(0, at)));
  const take = (n) => bytes.subarray(at, at += n);
  const wide = (n) => { const low = take(n), high = take(n); return Uint16Array.from(low, (v, i) => v | high[i] << 8); };
  const { cols, rows } = head, d = wide(cols * rows), h = new Float32Array(cols * rows), above = new Int32Array(cols);
  for (let r = 0, i = 0; r < rows; r++) for (let c = 0, left = 0, corner = 0; c < cols; c++, i++) {
    const up = above[c];
    left += up - corner + (d[i] >> 1 ^ -(d[i] & 1));
    corner = up;
    h[i] = (above[c] = left) * head.scale;
  }
  const ground = take(head.width * head.height), n = head.houses, x = wide(n), z = wide(n);
  for (let i = 1; i < n; i++) z[i] += z[i - 1]; // wraps around at 65536, as intended
  const boxes = { w: take(n), d: take(n), angle: take(n), tall: take(n), kind: take(n) }, m = head.points;
  const way = { kind: take(head.streets), count: take(head.streets), x: wide(m), z: wide(m) };
  for (const p of [way.x, way.z]) for (let i = 0, v = 0; i < m; i++) p[i] = v += p[i] >> 1 ^ -(p[i] & 1);
  return { ...head, h, ground, x, z, ...boxes, way };
}

const LARGE = 5; // the last place in STREETS of the pipeline of those with round bends, the ramps. The smaller ones lie close to houses and gardens
const rounded = new WeakMap(); // for each land: the lines of its large streets, by number

/** Every street, path, hedge and bed: [its number, its kind, its points]. Nobody may change them. */
export function* mappedLines(land) {
  if (!rounded.has(land)) {
    const large = [...asMapped(land)].filter(([, kind, line]) => kind <= LARGE && line.length > 1), bends = roundBends(large.map(([, , line]) => line));
    rounded.set(land, new Map(large.map(([s], i) => [s, bends[i]])));
  }
  const large = rounded.get(land);
  for (const [s, kind, line] of asMapped(land)) yield [s, kind, large.get(s) ?? line];
}
function* asMapped({ way, streets, unit, x0, z0 }) {
  for (let s = 0, first = 0; s < streets; first += way.count[s++]) yield [s, way.kind[s] & 15, Array.from({ length: way.count[s] }, (_, i) => [x0 + way.x[first + i] * unit, z0 + way.z[first + i] * unit])];
}

/** The parts of a line, whose points are close together, where hidden(x, z) is false. */
export function shown(line, hidden) {
  const parts = [[]];
  line.forEach((p, i) => {
    const q = line[i - 1], gone = hidden(...p);
    if (q && gone !== hidden(...q)) {
      let a = q, b = p; // halve the step until it is known where the line crosses the rim
      for (let k = 0; k < 8; k++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (hidden(...m) === gone) b = m; else a = m; }
      if (!gone) parts.push([]);
      parts.at(-1).push(gone ? a : b);
    }
    if (!gone) parts.at(-1).push(p);
  });
  return parts.filter((part) => part.length > 1);
}

/** Points on a line, no more than `step` m apart. */
export function dense(line, step) {
  return line.flatMap(([x, z], i) => {
    const [px, pz] = line[i - 1] ?? [x, z], n = Math.ceil(Math.hypot(x - px, z - pz) / step) || 1;
    return Array.from({ length: n }, (_, k) => [px + (x - px) * (k + 1) / n, pz + (z - pz) * (k + 1) / n]);
  });
}
