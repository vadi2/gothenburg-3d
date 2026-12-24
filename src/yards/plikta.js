// Plikta in Slottsskogen: where everything on the playground stands. Its paths, trees and the outline of the whale are on the map; the rest is
// placed after photos that show what stands beside what (the houses south of the whale, the net mast north of it, the hut up the slope).
const AT = [-1226.1, 1961.3]; // the whale, head to the south
/** [sort, x, z, rot, luck] */
const THINGS = [
  ...['whale', 'whaleBelly', 'whaleJaws', 'whaleFins'].map((part) => [part, ...AT, 0.168]),
  ['roll', -1221.6, 1957.2, 0.3], ['roll', -1221.3, 1959.3, 1.2], ['roll', -1221.8, 1961.6, 0.2], ['roll', -1220.9, 1964, 0.8], ['roll', -1222.3, 1966.2, 1.7],
  ['kelp', -1232.8, 1964.2, 1.45],
  ['lodge', -1234.3, 1989, 1.45, 0.8], ['lodge', -1235, 1983.2, 1.75, 0.2], ['longSwing', -1223.2, 1985.6, 1.62], ['stones', -1230.2, 1980.6, 0.2, 0.3], ['stones', -1229.6, 1991.6, -0.1, 0.7],
  ['baskets', -1222.6, 1944.6, 0.3], ['poles', -1223.4, 1935.6, 0.7],
  ['lookout', -1264.9, 1974.6, 1.5],
  ['greenTable', -1243.6, 1986, 0.4], ['greenTable', -1235.2, 1933.4, 1.1], ['greenBench', -1216.2, 1954.6, 1.62], ['greenBench', -1238.6, 1977.2, 0.2],
];
/** Fences and walls, along lines. */
const LINES = [
  ['kerb', [[-1217.6, 1953.2], [-1217.2, 1957.6]]], ['kerb', [[-1217.2, 1962], [-1218, 1969.6]]],
  ['railing', [[-1216.9, 1962.2], [-1217.6, 1969.4]]],
  ['ropes', [[-1220.4, 1977.6], [-1229, 1977.2]]],
  ['paling', [[-1238.2, 1981], [-1238.6, 1991]]], ['paling', [[-1218.6, 1939.6], [-1217.4, 1949.4]]],
];
/** The edge of the ground of pale blue rubber, seen from the whale: the angle from south, in quarters over east, and metres. */
const EDGE = [9.8, 9.7, 9.9, 9.4, 8.9, 9.1, 9.6, 9.3, 9.2, 9.9, 11.2, 12, 12.6, 12.4, 11.6, 10.6];

export const isPlikta = (inside) => inside(...AT);
export function plikta(ctx) {
  const things = [], add = (sort, x, z, rot, luck = 0.5) => things.push({ sort, x, z, y: ctx.heightAt(x, z), rot, luck, paint: 0 });
  for (const t of THINGS) add(...t);
  let n = 0;
  for (const [sort, line] of LINES) for (let i = 0; i + 1 < line.length; i++) {
    const [[x0, z0], [x1, z1]] = [line[i], line[i + 1]], l = Math.hypot(x1 - x0, z1 - z0), many = Math.round(l / 2), rot = Math.atan2(-(z1 - z0), x1 - x0);
    for (let k = 0; k < many; k++) { const t = (k + 0.5) / many; add(sort, x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, rot, (n++ * 0.618) % 1); }
  }
  return { x: -1232, z: 1961, r: 42, things, edge: [], floor: rubber };
}

/** How far the blue ground reaches in a direction, m. */
function reach(a) { const n = EDGE.length, f = ((a / (2 * Math.PI)) * n + n) % n, i = Math.floor(f), t = f - i, s = t * t * (3 - 2 * t); return EDGE[i] * (1 - s) + EDGE[(i + 1) % n] * s; }
const wave = (x, z) => Math.sin(x * 0.42 + 1.7 * Math.sin(z * 0.23)) + 0.8 * Math.sin(z * 0.51 + 1.3 * Math.sin(x * 0.31 + 2));

/** The rubber ground: pale blue with swirls of grey-white, on the slope, around (x0, z0). */
function rubber(T, heightAt, x0, z0) {
  const around = 96, rings = 22, p = [], c = [], ix = [], blue = new T.Color('#7299b4'), deep = new T.Color('#5583a5'), pale = new T.Color('#8a9396'), rim = new T.Color('#8f8c86'), k = new T.Color(), y0 = heightAt(x0, z0);
  for (let i = 0; i <= rings; i++) for (let j = 0; j < around; j++) {
    const a = (j / around) * 2 * Math.PI, far = reach(a), r = i === rings ? far + 0.12 : (far * i) / (rings - 1), x = AT[0] + Math.sin(a) * r, z = AT[1] + Math.cos(a) * r, w = wave(x, z);
    p.push(x - x0, heightAt(x, z) - y0 + (i === rings ? -0.03 : 0.03), z - z0);
    k.copy(blue).lerp(w > 0 ? pale : deep, Math.min(1, Math.max(0, Math.abs(w) - 0.55) * 2.2)); if (i >= rings - 1) k.lerp(rim, 0.7);
    c.push(k.r, k.g, k.b);
    if (i) { const q = (j + 1) % around, u = (i - 1) * around, v = i * around; ix.push(u + j, v + j, u + q, u + q, v + j, v + q); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('grain', new T.Float32BufferAttribute(new Float32Array(p.length), 3)); g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
