// Flat ribbons (roads, rails, paths) along polylines. No three.js or ctx here: worker-drape.js runs this too.
const TIP = 6; // triangles in a rounded end

export const WIDEST = 9.5, PER_METRE = 0.003; // the width in the colour of a footpath: at most, m, and blue per metre. Together below the 0.03 between two kinds
export const LAID = 'landuse'; // the squares: which way they are laid, one of 360 directions, is in their blue (squareBlue in geo.js). Two bytes a number are enough for that, 10 bits are not
export const CODED = new Set(['roads', 'paths']); // the meshes with such colours: perf.js keeps all their digits. In two bytes a number a path 3 km out lay up to 2.3 m off, and pieces of it were not drawn
let COS, SIN; // of the 4096 directions that a piece of footpath can have
/**
 * One piece of a footpath, a to b: its direction, centre line and width go into its colour, which stays close to that of
 * paving stone. street-surfaces.js reads them back, so that a path has two edges. kind: 0 gravel, 1 slabs, 2 steps, 3 asphalt,
 * 4 the fine rolled gravel of Trädgårdsföreningen, 5 a bed of flat granite that shows on both sides of 6, pale crushed stone,
 * 7 the grey crushed stone beside a highway, 8 reddish asphalt, 9 asphalt on ground that is paved too: no grass at its sides.
 */
export function footpathColor(ax, az, bx, bz, width, kind) {
  const a = Math.atan2(bz - az, bx - ax) / Math.PI, k = Math.round((a - Math.floor(a)) * 4096) % 4096, t = k / 4096;
  if (!COS) { COS = new Float64Array(4096); SIN = new Float64Array(4096); for (let i = 0; i < 4096; i++) { COS[i] = Math.cos(i / 4096 * Math.PI); SIN[i] = Math.sin(i / 4096 * Math.PI); } }
  const off = ((bz + az) * COS[k] - (bx + ax) * SIN[k]) / 128; // of the middle, in units of 64 m
  return { r: 0.36 + 0.04 * (off - Math.floor(off)), g: 0.33 + 0.03 * t, b: 0.2 + 0.03 * kind + PER_METRE * Math.min(width, WIDEST) };
}

/** Is that the colour of a flight of steps, kind 2 of footpathColor()? */
export const isStair = (r, g, b) => r >= 0.359 && r <= 0.401 && g >= 0.329 && g <= 0.361 && b >= 0.26 && b < 0.2895;

/** Offsets of a street's edge from its centreline at point i, as buildRibbons mitres them (for a half width of 1). */
export function miter(p, i) {
  const n = p.length / 2;
  let nx = 0, nz = 0, m = 1, fx = 0, fz = 0;
  if (i > 0) { const dx = p[2 * i] - p[2 * i - 2], dz = p[2 * i + 1] - p[2 * i - 1], l = Math.hypot(dx, dz) || 1; fx = -dz / l; fz = dx / l; nx += fx; nz += fz; }
  if (i < n - 1) { const dx = p[2 * i + 2] - p[2 * i], dz = p[2 * i + 3] - p[2 * i + 1], l = Math.hypot(dx, dz) || 1; nx += -dz / l; nz += dx / l; }
  const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
  if (i > 0 && i < n - 1) m = Math.min(1 / Math.max(Math.abs(fx * nx + fz * nz), 0.3), 2.5);
  return [nx * m, nz * m];
}

/**
 * items: [{ xz: Float64Array, width, color: { r, g, b }, y, colors: a colour per piece, instead of color, tips: 1 to round off
 *   the first end, 2 the last, 3 both, halves: half the width at every point, instead of width,
 *   lifts: m that the left and right edge lie higher at every point,
 *   slants: m that every point's section runs ahead for each metre to the left, where it is not square to the line }]
 * Returns them as a few plain arrays, which are quick to hand to a worker.
 */
export function packRibbons(items) {
  let points = 0, count = 0, tips = 0;
  for (const { xz, tips: t } of items) if (xz.length >= 4) { points += xz.length / 2; count++; if (t) tips += (t & 1) + (t >> 1); }
  const xz = new Float64Array(2 * points), ends = new Uint32Array(count), shape = new Float64Array(2 * count), round = new Uint8Array(count);
  const colors = new Float32Array(3 * (points - count)), halves = {}, lifts = {}, slants = {}; // few have any: by number
  let o = 0, c = 0, k = 0;
  for (const it of items) {
    if (it.xz.length < 4) continue;
    xz.set(it.xz, o);
    ends[k] = (o += it.xz.length) / 2;
    shape[2 * k] = it.width / 2; shape[2 * k + 1] = it.y ?? 0.05;
    if (it.halves) halves[k] = it.halves;
    if (it.lifts) lifts[k] = it.lifts;
    if (it.slants) slants[k] = it.slants;
    round[k++] = it.tips ?? 0;
    for (let i = 0, n = it.xz.length / 2 - 1; i < n; i++) { const q = it.colors?.[i] ?? it.color; colors[c++] = q.r; colors[c++] = q.g; colors[c++] = q.b; }
  }
  return { xz, ends, shape, round, colors, halves, lifts, slants, triangles: 2 * (points - count) + tips * TIP };
}

const STEP = 0.002, STEPS = 6, CLEAR = 0.0009; // m from one height to the next below it, how many there are, and the least that two may differ
/**
 * The heights of packed ribbons, where those that lie on each other at one height, each with stones or wear of its own, would flicker through each other as one rides past:
 * the later one goes down by a step or a few, to a height that none of them has. What was higher stays higher.
 */
export function layApart({ xz: p, ends, shape, round, colors, halves = {} }) {
  const n = ends.length, y = new Float64Array(n), cells = new Map(), size = p.length / 2 - n;
  const first = (k) => (k ? ends[k - 1] : 0); // point of ribbon k; its piece i, from there on, has the number i - k
  for (let k = 0; k < n; k++) y[k] = shape[2 * k + 1];
  // Every piece as a box: its middle, its direction, half its length and half its width.
  const box = new Float64Array(6 * size), owner = new Int32Array(size);
  for (let k = 0; k < n; k++) for (let i = first(k); i < ends[k] - 1; i++) {
    let ax = p[2 * i], az = p[2 * i + 1], bx = p[2 * i + 2], bz = p[2 * i + 3];
    const l = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / l, uz = (bz - az) / l, half = halves[k] ? Math.max(halves[k][i - first(k)], halves[k][i - first(k) + 1]) : shape[2 * k];
    if (i === first(k) && round[k] & 1) { ax -= ux * half * 0.8; az -= uz * half * 0.8; } // rounded ends
    if (i === ends[k] - 2 && round[k] & 2) { bx += ux * half * 0.8; bz += uz * half * 0.8; }
    owner[i - k] = k;
    box.set([(ax + bx) / 2, (az + bz) / 2, ux, uz, Math.hypot(bx - ax, bz - az) / 2, half], 6 * (i - k));
  }
  const order = Uint32Array.from({ length: n }, (_, k) => k).sort((a, b) => shape[2 * b + 1] - shape[2 * a + 1] || a - b); // from the top down
  for (const k of order) {
    const near = new Set(), own = shape[2 * k + 1], pieces = [];
    for (let q = first(k) - k; q < ends[k] - 1 - k; q++) {
      const x = box[6 * q], z = box[6 * q + 1], ux = Math.abs(box[6 * q + 2]), uz = Math.abs(box[6 * q + 3]), l = box[6 * q + 4], w = box[6 * q + 5], rx = ux * l + uz * w, rz = uz * l + ux * w;
      for (let i = Math.floor((x - rx) / CELL); i <= Math.floor((x + rx) / CELL); i++) for (let j = Math.floor((z - rz) / CELL); j <= Math.floor((z + rz) / CELL); j++) {
        const key = i * 65536 + j, there = cells.get(key);
        pieces.push(key, q);
        if (there) for (const o of there) if (!near.has(owner[o]) && shape[2 * owner[o] + 1] - own < STEP * STEPS && !sameColour(colors, o, q) && overlap(box, 6 * o, 6 * q)) near.add(owner[o]);
      }
    }
    if (near.size) {
      let best = Infinity;
      for (let s = 0; s <= STEPS && best; s++) {
        const at = own - s * STEP;
        let clash = 0;
        for (const o of near) if (shape[2 * o + 1] - own > CLEAR ? y[o] - at < CLEAR : Math.abs(y[o] - at) < CLEAR) clash++;
        if (clash < best) { best = clash; y[k] = at; }
      }
    }
    for (let i = 0; i < pieces.length; i += 2) { const there = cells.get(pieces[i]); if (there) there.push(pieces[i + 1]); else cells.set(pieces[i], [pieces[i + 1]]); }
  }
  return y;
}
const CELL = 16; // m
const sameColour = (c, a, b) => c[3 * a] === c[3 * b] && c[3 * a + 1] === c[3 * b + 1] && c[3 * a + 2] === c[3 * b + 2];
/** Do boxes a and b of layApart lie on each other, by more than 5 cm? */
function overlap(box, a, b) {
  const dx = box[b] - box[a], dz = box[b + 1] - box[a + 1], cos = Math.abs(box[a + 2] * box[b + 2] + box[a + 3] * box[b + 3]), sin = Math.abs(box[a + 2] * box[b + 3] - box[a + 3] * box[b + 2]);
  const [la, wa, lb, wb] = [box[a + 4], box[a + 5], box[b + 4], box[b + 5]], far = (ux, uz) => Math.abs(dx * ux + dz * uz) + 0.05;
  return far(box[a + 2], box[a + 3]) < la + lb * cos + wb * sin && far(-box[a + 3], box[a + 2]) < wa + lb * sin + wb * cos
    && far(box[b + 2], box[b + 3]) < lb + la * cos + wa * sin && far(-box[b + 3], box[b + 2]) < wb + la * sin + wa * cos;
}

/** Packed ribbons a, then b, as one, with what layApart needs of them. */
function joined(a, b) {
  const both = (name) => { const all = new a[name].constructor(a[name].length + b[name].length); all.set(a[name]); all.set(b[name], a[name].length); return all; };
  const ends = both('ends'), halves = { ...a.halves };
  for (let k = a.ends.length; k < ends.length; k++) ends[k] += a.xz.length / 2;
  for (const k in b.halves) halves[a.ends.length + +k] = b.halves[k];
  return { xz: both('xz'), ends, shape: both('shape'), round: both('round'), colors: both('colors'), halves };
}

/**
 * The triangles of packed ribbons: { position, color }, three corners each. heightAt: of the ground, or none for a flat city.
 * over, under: packed ribbons of another mesh, drawn by itself, that lie on these or under them. Each of the two has to name the other, one as over and one as under, or they don't agree on the heights.
 */
export function ribbonMesh(ribbons, heightAt = () => 0) {
  const { xz: p, ends, shape, round, colors, halves = {}, lifts = {}, slants = {}, triangles, over, under } = ribbons;
  const pos = new Float32Array(triangles * 9), col = new Float32Array(triangles * 9), side = new Int8Array(triangles * 3); // side: 1 at the left edge, -1 at the right, 0 in a rounded end
  const heights = over ? layApart(joined(over, ribbons)).subarray(over.ends.length) : layApart(under ? joined(ribbons, under) : ribbons);
  let o = 0, r = 0, g = 0, b = 0;
  const put = (x, y, z, s = 0) => { side[o / 3] = s; pos[o] = x; col[o++] = r; pos[o] = y; col[o++] = g; pos[o] = z; col[o++] = b; };
  for (let k = 0, first = 0, c = 0; k < ends.length; first = ends[k++]) {
    const last = ends[k] - 1, along = halves[k], up = lifts[k], turn = slants[k], yo = heights[k], c0 = c;
    let hw = shape[2 * k];
    let ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0; // the left and right edge at the point before
    for (let i = first; i <= last; i++) {
      const x = p[2 * i], z = p[2 * i + 1];
      let nx = 0, nz = 0, px = 0, pz = 0;
      if (i > first) { const dx = x - p[2 * i - 2], dz = z - p[2 * i - 1]; const l = Math.sqrt(dx * dx + dz * dz) || 1; px = -dz / l; pz = dx / l; nx += px; nz += pz; }
      if (i < last) { const dx = p[2 * i + 2] - x, dz = p[2 * i + 3] - z; const l = Math.sqrt(dx * dx + dz * dz) || 1; nx += -dz / l; nz += dx / l; }
      const nl = Math.sqrt(nx * nx + nz * nz) || 1; nx /= nl; nz /= nl;
      if (along) hw = along[i - first];
      // Miter, clamped so sharp corners don't spike.
      let m = 1;
      if (i > first && i < last) m = Math.min(1 / Math.max(Math.abs(px * nx + pz * nz), 0.3), 2.5);
      const ahead = turn ? turn[i - first] * hw : 0, ox = nx * hw * m + nz * ahead, oz = nz * hw * m - nx * ahead; // to the left edge
      const lx = x + ox, lz = z + oz, rx = x - ox, rz = z - oz;
      const ly = heightAt(lx, lz) + yo + (up ? up[2 * (i - first)] : 0), ry = heightAt(rx, rz) + yo + (up ? up[2 * (i - first) + 1] : 0);
      if (i > first) {
        r = colors[c++]; g = colors[c++]; b = colors[c++];
        // Two triangles, CCW from above.
        put(ax, ay, az, 1); put(lx, ly, lz, 1); put(bx, by, bz, -1); put(bx, by, bz, -1); put(lx, ly, lz, 1); put(rx, ry, rz, -1);
      }
      ax = lx; ay = ly; az = lz; bx = rx; by = ry; bz = rz;
    }
    for (let end = 1; end <= 2; end++) if (round[k] & end) {
      // A fan from the middle around the end, a little flatter than half a circle.
      const i = end === 1 ? first : last, j = end === 1 ? first + 1 : last - 1, x = p[2 * i], z = p[2 * i + 1], l = Math.hypot(x - p[2 * j], z - p[2 * j + 1]) || 1;
      const ux = (x - p[2 * j]) / l * hw, uz = (z - p[2 * j + 1]) / l * hw, q = end === 1 ? c0 : c - 3;
      r = colors[q]; g = colors[q + 1]; b = colors[q + 2];
      const at = (n) => { const a = (Math.PI * n) / TIP, s = Math.sin(a) * 0.8, t = Math.cos(a), px = x + ux * s - uz * t, pz = z + uz * s + ux * t; return [px, heightAt(px, pz) + yo, pz]; };
      const middle = [x, heightAt(x, z) + yo, z], half = Math.min(hw, WIDEST / 2), worn = r > 0.3 && r < 0.42, kind = Math.floor((b - 0.2) / 0.03 + 0.01);
      for (let n = 1, u = at(0); n <= TIP; n++) {
        const v = at(n);
        if (worn) { // as if a path ran along this part of the outline: the end wears off like the sides do
          const dx = v[0] - u[0], dz = v[2] - u[2], d = half / (Math.hypot(dx, dz) || 1), ix = dz * d, iz = -dx * d;
          const s = ix * ux + iz * uz > 0 ? -1 : 1, q = footpathColor(u[0] + s * ix, u[2] + s * iz, v[0] + s * ix, v[2] + s * iz, 2 * half, kind);
          r = q.r; g = q.g; b = q.b;
        }
        put(...middle); put(...u); put(...v);
        u = v;
      }
    }
  }
  return { position: pos, color: col, side };
}
