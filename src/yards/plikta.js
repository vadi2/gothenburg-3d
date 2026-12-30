// Plikta in Slottsskogen: where everything on the playground stands. Its paths, trees and the outline of the whale are on the map; the rest is
// placed after photos that show what stands beside what (the houses south of the whale, the net mast north of it, the hut up the slope).
const AT = [-1226.1, 1961.3]; // the whale, head to the south
/** [sort, x, z, rot, luck] */
const THINGS = [
  ...['whale', 'whaleBelly', 'whaleJaws', 'whaleFins'].map((part) => [part, ...AT, 0.168]),
  ['roll', -1221.2, 1966, 0.3], ['roll', -1219.6, 1967, 1.2], ['roll', -1220.9, 1968.3, 0.8], ['roll', -1219.6, 1970.1, 1.7],
  ['kelp', -1236, 1961, 0.1], ['kelp', -1231.8, 1961.6, 0.3],
  ['lodge', -1237.6, 1975.8, 1.45, 0.2], ['lodge', -1233.6, 1982.6, 1.75, 0.8], ['longSwing', -1223.2, 1985.6, 1.62], ['stones', -1229.9, 1978.4, 1.45, 0.3],
  // Boulders where the channel begins and where it ends.
  ['boulders', -1244.6, 1959.5, 0.1, 0.7], ['boulders', -1244.7, 1961, -0.1, 0.2], ['boulders', -1183.6, 1959.8, 0.1, 0.4], ['boulders', -1183.7, 1961.2, -0.1, 0.9], ['boulders', -1183.1, 1962.7, 0.1, 0.6],
  ['baskets', -1222.6, 1944.6, 0.3], ['poles', -1223.4, 1935.6, 0.7],
  ['lookout', -1264.9, 1974.6, 1.5],
  ['greenTable', -1243.6, 1986, 0.4], ['greenTable', -1235.2, 1933.4, 1.1], ['greenBench', -1216.2, 1954.6, 1.62], ['greenBench', -1234.2, 1976, 1.5],
];
const PIECE = 2; // m, as in plikta-models.js
/** Fences and walls, along lines. */
const LINES = [
  ['kerb', [[-1217.6, 1953.2], [-1217.2, 1957.6]]], ['kerb', [[-1217.2, 1962], [-1218, 1969.6]]],
  ['railing', [[-1216.9, 1962.2], [-1217.6, 1969.4]]], ['railing', [[-1237.8, 1963.4], [-1233.3, 1967.7], [-1229.7, 1969.9], [-1225.1, 1971.5], [-1220.4, 1972.1]]], // the second along the bow of asphalt
  ['ropes', [[-1220.4, 1977.6], [-1229, 1977.2]]],
  ['paling', [[-1249.7, 1943], [-1249.9, 1955]]], // towards the way past Plikta, between the steps; south of them stands a surveyed wall (plot-edges.json)
  ['paling', [[-1246.2, 1948.9], [-1243, 1949.8], [-1241.4, 1951.9]]], ['paling', [[-1241.4, 1952.1], [-1244.4, 1955.3]]], // round the pit
  ['paling', [[-1218.6, 1939.6], [-1217.4, 1949.4]]],
];
/** The edge of the ground of pale blue rubber, from the city's aerial photo of 2025 (CC0): from the round place in the north past both sides of the whale. Seen from the whale, no part hides another. */
const EDGE = [[-1217, 1972], [-1220, 1971.9], [-1223.6, 1971.4], [-1225.6, 1969.8], [-1227.6, 1966], [-1228.6, 1962.6], [-1229.2, 1959.6], [-1231.4, 1957.8], [-1232.6, 1955.2], [-1231.2, 1953.2], [-1228.4, 1952.9], [-1226.2, 1950], [-1226.4, 1946],
  [-1224.4, 1945.6], [-1222.2, 1949.2], [-1220, 1953], [-1218.4, 1957], [-1217.5, 1961], [-1217.2, 1966]];

export const isPlikta = (inside) => inside(...AT);
export function plikta(ctx) {
  const things = [], add = (sort, x, z, rot, luck = 0.5) => things.push({ sort, x, z, y: ctx.heightAt(x, z), rot, luck, paint: 0 });
  for (const t of THINGS) add(...t);
  let n = 0;
  // Pieces of 2 m that meet end to end, also round a bow.
  for (const [sort, line] of LINES) {
    let [x, z] = line[0];
    for (let i = 1; i < line.length;) {
      const [bx, bz] = line[i], [ax, az] = line[i - 1], ex = bx - ax, ez = bz - az, l = Math.hypot(ex, ez), t = ((x - ax) * ex + (z - az) * ez) / l, off = Math.hypot(x - ax - (ex * t) / l, z - az - (ez * t) / l), to = t + Math.sqrt(Math.max(0, PIECE * PIECE - off * off));
      if (to > l + (i === line.length - 1 ? PIECE / 2 : 0)) { i++; continue; }
      const x1 = ax + (ex * to) / l, z1 = az + (ez * to) / l;
      add(sort, (x + x1) / 2, (z + z1) / 2, Math.atan2(-(z1 - z), x1 - x), (n++ * 0.618) % 1);
      [x, z] = [x1, z1];
    }
  }
  return { x: -1232, z: 1961, r: 42, things, edge: [], floor: rubber };
}

/** How far the blue ground reaches in a direction, m. */
function reach(a) {
  const dx = Math.sin(a), dz = Math.cos(a);
  let far = 0;
  EDGE.forEach(([x0, z0], i) => {
    const [x1, z1] = EDGE[(i + 1) % EDGE.length], ex = x1 - x0, ez = z1 - z0, px = x0 - AT[0], pz = z0 - AT[1], d = dx * ez - dz * ex;
    if (Math.abs(d) < 1e-9) return;
    const t = (px * ez - pz * ex) / d, u = (px * dz - pz * dx) / d;
    if (t > 0 && u >= 0 && u <= 1) far = Math.max(far, t);
  });
  return far;
}
const wave = (x, z) => Math.sin(x * 0.95 + 1.5 * Math.sin(z * 0.27)) + 0.8 * Math.sin(z * 0.34 + 1.3 * Math.sin(x * 0.4 + 2)); // streaks along the whale

/** The rubber ground: pale grey-blue with streaks of blue and lilac, on the slope, around (x0, z0). */
function rubber(T, heightAt, x0, z0, y0) {
  const around = 144, rings = 22, p = [], c = [], ix = [], blue = new T.Color('#848f96'), deep = new T.Color('#7891a0'), pale = new T.Color('#878a99'), rim = new T.Color('#8f8c86'), k = new T.Color();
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
