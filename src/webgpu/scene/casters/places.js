// Cuts a large standing mesh into pieces by place, not by the order of its list: a mesh of the game holds the houses of a whole district, and pieces that each reach across
// it would lie over one another, so that a ray had to look into dozens. (Counted at Avenyn: twice the steps.) Each piece also has a distance and a detail of its own.
const MOST = 4000, WIDE = 56, FEW = 24, SPELL = 8192; // triangles in a piece; m, and how few triangles may stay together though they reach further; triangles between two pauses

export const versionOf = ({ attributes: { position: p } }) => p.version ?? p.data.version;

/** { get(geometry, from, till): a generator (it takes its time) that returns { version: of the positions that were cut, pieces: [{ list: first corner of each triangle in the index or the positions, centre [x, y, z], radius }] } } */
export function createPlaces() {
  const known = new WeakMap(); // geometry -> Map(from.till -> { version, pieces })

  function* cut(g, from, till) {
    const p = g.attributes.position, index = g.index?.array, n = Math.floor((till - from) / 3), list = new Uint32Array(n), middle = new Float32Array(3 * n), pieces = [];
    const plain = !p.isInterleavedBufferAttribute && !p.normalized, data = plain ? p.array : p.data?.array, stride = plain ? p.itemSize : p.data?.stride, off = plain ? 0 : p.offset ?? 0, straight = data && !p.normalized;
    for (let t = 0; t < n; t++) {
      if (t % SPELL === SPELL - 1) yield;
      const at = from + 3 * t; list[t] = at;
      for (let k = 0; k < 3; k++) {
        const v = index ? index[at + k] : at + k;
        if (straight) { const o = off + v * stride; middle[3 * t] += data[o]; middle[3 * t + 1] += data[o + 1]; middle[3 * t + 2] += data[o + 2]; } else { middle[3 * t] += p.getX(v); middle[3 * t + 1] += p.getY(v); middle[3 * t + 2] += p.getZ(v); }
      }
      for (let k = 0; k < 3; k++) middle[3 * t + k] /= 3;
    }
    const open = [[0, n]], lo = [0, 0, 0], hi = [0, 0, 0];
    while (open.length) {
      const [a, b] = open.pop(); if (b <= a) continue;
      lo.fill(Infinity); hi.fill(-Infinity);
      for (let i = a; i < b; i++) {
        if ((i - a) % SPELL === SPELL - 1) yield;
        for (let k = 0; k < 3; k++) { const v = middle[3 * i + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
      }
      const w = hi.map((v, k) => v - lo[k]), axis = w[0] >= w[1] && w[0] >= w[2] ? 0 : w[2] >= w[1] ? 2 : 1;
      if (b - a > MOST || (b - a > FEW && w[axis] > WIDE)) {
        const half = lo[axis] + w[axis] / 2; let i = a, j = b - 1;
        for (let looked = 1; i <= j; looked++) {
          if (looked % SPELL === 0) yield;
          if (middle[3 * i + axis] < half) { i++; continue; }
          const l = list[i]; list[i] = list[j]; list[j] = l;
          for (let k = 0; k < 3; k++) { const m = middle[3 * i + k]; middle[3 * i + k] = middle[3 * j + k]; middle[3 * j + k] = m; }
          j--;
        }
        if (i === a || i === b) i = (a + b) >> 1; // all in one place
        open.push([i, b], [a, i]);
        continue;
      }
      pieces.push(piece(p, index, list.slice(a, b).sort()));
      if (!(pieces.length & 7)) yield;
    }
    return pieces;
  }
  /** With the ball round all of its corners. */
  function piece(p, index, list) {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const at of list) for (let k = 0; k < 3; k++) {
      const v = index ? index[at + k] : at + k, x = p.getX(v), y = p.getY(v), z = p.getZ(v);
      if (x < lo[0]) lo[0] = x; if (x > hi[0]) hi[0] = x; if (y < lo[1]) lo[1] = y; if (y > hi[1]) hi[1] = y; if (z < lo[2]) lo[2] = z; if (z > hi[2]) hi[2] = z;
    }
    return { list, centre: lo.map((v, k) => (v + hi[k]) / 2), radius: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 };
  }

  return {
    * get(g, from, till) {
      let own = known.get(g); if (!own) known.set(g, own = new Map());
      const key = `${from}.${till}`, version = versionOf(g);
      let got = own.get(key);
      if (got?.version !== version) own.set(key, got = { version, pieces: yield* cut(g, from, till) });
      return got;
    },
  };
}
