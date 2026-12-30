// Triangles of a three.js geometry as the rays take them: loose corners, one sRGB colour each, only those asked for.
const NONE = [0, 0, 0], PLAIN = [[1, 1, 1]];
export function createSoups(THREE) {
  const TO_BYTE = new Uint8Array(4097);
  for (let i = 0; i <= 4096; i++) TO_BYTE[i] = Math.round(255 * new THREE.Color(i / 4096, 0, 0).convertLinearToSRGB().r);
  const byte = (v) => TO_BYTE[v >= 1 ? 4096 : v > 0 ? (v * 4096) | 0 : 0];
  /** A colour in linear light and the share of light that passes, as the rays' word. Never 1 of 255: that is a shell (docs/webgpu/rays.md). */
  const word = (r, g, b, clear = 0) => (byte(r) | byte(g) << 8 | byte(b) << 16 | (clear < 0.006 ? 0 : Math.round(clear * 255)) << 24) >>> 0;

  const means = new WeakMap(), white = [1, 1, 1, 1];
  let paper = null;
  /** The colour of a texture as a whole, linear, and how much of it is there. */
  function mean(t) {
    let c = means.get(t); if (c) return c;
    const { image } = t;
    if (!image || image.data || !image.width) return white; // not here yet, or made of numbers
    c = white;
    try {
      paper ??= new OffscreenCanvas(8, 8).getContext('2d', { willReadFrequently: true });
      paper.clearRect(0, 0, 8, 8); paper.drawImage(image, 0, 0, 8, 8);
      const d = paper.getImageData(0, 0, 8, 8).data, s = [0, 0, 0]; let a = 0;
      for (let i = 0; i < d.length; i += 4) { a += d[i + 3]; for (let k = 0; k < 3; k++) s[k] += d[i + k] * d[i + 3]; }
      if (a) { const l = new THREE.Color().setRGB(s[0] / a / 255, s[1] / a / 255, s[2] / a / 255, THREE.SRGBColorSpace); c = [l.r, l.g, l.b, a / 255 / 64]; }
    } catch { /* not ours to read */ }
    means.set(t, c);
    return c;
  }

  /**
   * Triangles of the geometry: list = the place of the first corner of each (in its index, if it has one), or [from, till] for all in between. keep(a, b, c, up): which triangles, by their corners and how far they face up.
   * lift(v): a corner's height, where the shader makes it. dye: [times, add], what it makes of the colour, or a function that has that of each triangle. clear: the share of light that passes, if it is not that of the picture's holes. Returns { positions, colours, sum (mean colour, linear), count } or null.
   */
  function soup(g, m, list, keep, lift, dye = PLAIN, clear = null) {
    const p = g.attributes.position, a = m.vertexColors ? g.attributes.color : null, index = g.index?.array;
    const all = Array.isArray(list), most = all ? Math.floor((list[1] - list[0]) / 3) : list.length, positions = new Float32Array(most * 9), colours = new Uint32Array(most), sum = [0, 0, 0];
    const base = m.color ?? { r: 1, g: 1, b: 1 }, map = m.map ? mean(m.map) : white;
    const br = base.r * map[0], bg = base.g * map[1], bb = base.b * map[2];
    clear ??= m.alphaTest > 0 ? 1 - map[3] : 0;
    const own = typeof dye === 'function', each = own && dye(g); let [times, add = NONE] = own ? PLAIN : dye;
    let n = 0;
    for (let t = 0; t < most; t++) {
      const first = all ? list[0] + 3 * t : list[t], i = index ? index[first] : first, j = index ? index[first + 1] : first + 1, k = index ? index[first + 2] : first + 2, at = 9 * n;
      positions[at] = p.getX(i); positions[at + 1] = lift ? lift(i) : p.getY(i); positions[at + 2] = p.getZ(i);
      positions[at + 3] = p.getX(j); positions[at + 4] = lift ? lift(j) : p.getY(j); positions[at + 5] = p.getZ(j);
      positions[at + 6] = p.getX(k); positions[at + 7] = lift ? lift(k) : p.getY(k); positions[at + 8] = p.getZ(k);
      if (keep) {
        const ux = positions[at + 3] - positions[at], uy = positions[at + 4] - positions[at + 1], uz = positions[at + 5] - positions[at + 2];
        const vx = positions[at + 6] - positions[at], vy = positions[at + 7] - positions[at + 1], vz = positions[at + 8] - positions[at + 2];
        const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
        if (!keep(i, j, k, Math.abs(y) / (Math.hypot(x, y, z) || 1))) continue;
      }
      let r = br, gr = bg, b = bb;
      if (a) { r *= (a.getX(i) + a.getX(j) + a.getX(k)) / 3; gr *= (a.getY(i) + a.getY(j) + a.getY(k)) / 3; b *= (a.getZ(i) + a.getZ(j) + a.getZ(k)) / 3; }
      if (each) [times, add = NONE] = each(i, j, k) ?? PLAIN; // of the ground
      r = r * times[0] + add[0]; gr = gr * times[1] + add[1]; b = b * times[2] + add[2];
      colours[n] = word(r, gr, b, clear); sum[0] += r; sum[1] += gr; sum[2] += b;
      n++;
    }
    if (!n) return null;
    return { positions: n < most ? positions.slice(0, 9 * n) : positions, colours: n < most ? colours.slice(0, n) : colours, sum: sum.map((v) => Math.min(1, v / n)), count: n };
  }
  /**
   * A soup for far away: all corners within a cell of `cell` m become one of them (that of the largest triangle there, so walls stay where they are),
   * what is left without area is dropped. As core/far-shapes.js, which the game's own far houses come from.
   */
  function coarse(made, cell) {
    const p = made.positions, n = made.count, cells = new Map(), at = new Int32Array(3 * n), best = [], weight = [];
    for (let t = 0; t < n; t++) {
      const o = 9 * t, ux = p[o + 3] - p[o], uy = p[o + 4] - p[o + 1], uz = p[o + 5] - p[o + 2], vx = p[o + 6] - p[o], vy = p[o + 7] - p[o + 1], vz = p[o + 8] - p[o + 2];
      const area = (uy * vz - uz * vy) ** 2 + (uz * vx - ux * vz) ** 2 + (ux * vy - uy * vx) ** 2;
      for (let c = 0; c < 3; c++) {
        const i = o + 3 * c, key = (Math.floor(p[i] / cell) * 8192 + Math.floor(p[i + 2] / cell)) * 1024 + Math.floor(p[i + 1] / cell);
        let id = cells.get(key);
        if (id === undefined) { cells.set(key, id = best.length); best.push(i); weight.push(area); } else if (area > weight[id]) { best[id] = i; weight[id] = area; }
        at[3 * t + c] = id;
      }
    }
    const positions = new Float32Array(9 * n), colours = new Uint32Array(n);
    let k = 0;
    for (let t = 0; t < n; t++) {
      const a = at[3 * t], b = at[3 * t + 1], c = at[3 * t + 2];
      if (a === b || b === c || c === a) continue;
      [a, b, c].forEach((id, j) => { const i = best[id], o = 9 * k + 3 * j; positions[o] = p[i]; positions[o + 1] = p[i + 1]; positions[o + 2] = p[i + 2]; });
      colours[k++] = made.colours[t];
    }
    return k ? { positions: positions.slice(0, 9 * k), colours: colours.slice(0, k), sum: made.sum, count: k } : null;
  }
  return { soup, coarse, word, mean };
}
