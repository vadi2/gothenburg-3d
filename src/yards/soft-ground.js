// Sand or wood chips under swings, towers and rockers that stand on a lawn, inside an edge of timber. Children fall there: the city wants sharp sand,
// or another soft ground, under all of them (docs/reference/suburbs.md). On the playgrounds of the map the whole ground is trodden sand already.
const CELL = 0.5;  // m
const STEP = 3;    // cells: the edge jumps by no less, as whoever lays the timbers wants
const CLOSE = 3;   // cells: narrower strips of lawn between two pieces, or a piece and itself, are filled in
const LOG = 2.4;   // m, one timber
/** m of soft ground around the middle of each thing: to both sides, behind and in front. */
const NEEDS = { swings: [2.4, 3.4, 3.4], nest: [2.1, 3.2, 3.2], tower: [2, 2.6, 4], pyramid: [3.5, 3.5, 3.5], rocker: [1.4, 1.5, 1.5] };
export const SOFT = new Set(Object.keys(NEEDS));
/** In linear light. Sand; darker and trodden; chips; old chips. */
const SAND = [[0.42, 0.33, 0.215], [0.3, 0.235, 0.155]], CHIPS = [[0.3, 0.19, 0.105], [0.17, 0.115, 0.07]];

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Generator. free(x, z): may it lie here? turn: the way the edges run. Returns { cells: [[x, z] of the four corners], edge: [[x0, z0, x1, z1]], chips } or null. */
export function* softGround(things, turn, free) {
  const need = things.filter((t) => NEEDS[t.sort]);
  if (!need.length) return null;
  const s = Math.sin(turn), c = Math.cos(turn), { x: ox, z: oz } = need[0];
  const local = (x, z) => [((x - ox) * c - (z - oz) * s) / CELL, ((x - ox) * s + (z - oz) * c) / CELL], world = (u, v) => [ox + (u * c + v * s) * CELL, oz + (-u * s + v * c) * CELL];
  const on = new Set(), key = (u, v) => (u + 2048) * 4096 + v + 2048, has = (u, v) => on.has(key(u, v)), all = [];
  for (const t of need) {
    const [side, back, front] = NEEDS[t.sort], [u, v] = local(t.x, t.z), q = ((Math.round((t.rot - turn) / (Math.PI / 2)) % 4) + 4) % 4; // things stand along the edges, or nearly
    const [u0, u1, v0, v1] = [[-side, side, -back, front], [-back, front, -side, side], [-side, side, -front, back], [-front, back, -side, side]][q].map((m) => m / CELL), fit = (m) => Math.round(m / STEP) * STEP;
    for (let i = fit(u + u0); i < fit(u + u1); i++) for (let j = fit(v + v0); j < fit(v + v1); j++) if (!has(i, j)) { on.add(key(i, j)); all.push([i, j]); }
    yield;
  }
  for (const [di, dj] of [[1, 0], [0, 1], [1, 0]]) for (const [i, j] of [...all]) { // narrow strips between
    if (has(i + di, j + dj)) continue;
    for (let k = 2; k <= CLOSE + 1; k++) if (has(i + di * k, j + dj * k)) { for (let m = 1; m < k; m++) { on.add(key(i + di * m, j + dj * m)); all.push([i + di * m, j + dj * m]); } break; }
  }
  yield;
  const lies = [], corners = new Map();
  const corner = (i, j) => { const k = key(i, j); let is = corners.get(k); if (is === undefined) corners.set(k, (is = free(...world(i, j)))); return is; }; // four cells share it
  for (const [n, [i, j]] of all.entries()) {
    if (n % 60 === 59) yield;
    if (free(...world(i + 0.5, j + 0.5)) && corner(i, j) && corner(i + 1, j + 1) && corner(i, j + 1) && corner(i + 1, j)) lies.push([i, j]);
    else on.delete(key(i, j));
  }
  if (lies.length < 12) return null;
  // The edge: sides without a neighbour, joined to long timbers.
  const edge = [];
  for (const across of [0, 1]) for (const far of [0, 1]) {
    const lines = new Map();
    for (const [i, j] of lies) if (across ? !has(i, j + (far ? 1 : -1)) : !has(i + (far ? 1 : -1), j)) { const line = across ? j + far : i + far; (lines.get(line) ?? lines.set(line, []).get(line)).push(across ? i : j); }
    for (const [line, list] of lines) {
      list.sort((a, b) => a - b);
      for (let a = 0, b = 0; a < list.length; a = b) {
        for (b = a + 1; b < list.length && list[b] === list[b - 1] + 1;) b++;
        const from = list[a], l = b - a, many = Math.max(1, Math.round((l * CELL) / LOG));
        for (let k = 0; k < many; k++) { const e = [from + (l * k) / many, from + (l * (k + 1)) / many].map((m) => (across ? world(m, line) : world(line, m))); edge.push([...e[0], ...e[1]]); }
      }
    }
    yield;
  }
  return { cells: lies.map(([i, j]) => [world(i, j), world(i, j + 1), world(i + 1, j + 1), world(i + 1, j)]), edge, chips: hash(Math.round(ox), Math.round(oz), 9) < 0.25, things: need };
}

/** Its surface around (x0, z0), h(x, z) - y0 high: a little uneven, trodden dark where feet land. */
export function softShape(T, { cells, chips, things }, h, x0, z0, y0) {
  const p = new Float32Array(cells.length * 12), c = new Float32Array(cells.length * 12), ix = [], [pale, dark] = chips ? CHIPS : SAND;
  const feet = things.flatMap((t) => (t.sort === 'swings' ? [-0.85, 0.85] : [0]).map((a) => [t.x + a * Math.cos(t.rot), t.z - a * Math.sin(t.rot), t.sort === 'swings' ? 1.1 : 2.2])); // where they land
  cells.forEach((cell, n) => {
    cell.forEach(([x, z], k) => {
      const i = 12 * n + 3 * k, wave = Math.sin(x * 1.9 + 1.3 * Math.sin(z * 1.1)) * Math.sin(z * 1.7 + 1.1 * Math.sin(x * 0.9)), trodden = feet.reduce((m, [fx, fz, r]) => Math.max(m, 1 - Math.hypot(fx - x, fz - z) / r), 0), f = Math.min(1, Math.max(0, 0.25 + 0.3 * wave + trodden));
      p[i] = x - x0; p[i + 1] = h(x, z) - y0 + 0.012 * wave - 0.02 * trodden; p[i + 2] = z - z0;
      for (let q = 0; q < 3; q++) c[i + q] = pale[q] + (dark[q] - pale[q]) * f;
    });
    const a = 4 * n;
    ix.push(a, a + 1, a + 2, a, a + 2, a + 3);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
