// Builds the hierarchies that rays go through: eight children per node, their boxes in 8 bits per plane, 80 bytes (after Ylitie, Karras & Laine, "Efficient Incoherent
// Ray Traversal on GPUs Through Compressed Wide BVHs", 2017; the form of renderer/src/bvh.cpp). Plain typed arrays and no allocation per node: it runs in workers and,
// for the few things that move, on the page. No imports, so that Node tests it as it is.
//
// A node, 20 words: 0-2 the corner its boxes count from (f32); 3 the exponents of the step per axis (three int8) and in the top byte which slots are nodes;
// 4 the first child node; 5 the first primitive; 6-7 one byte per slot (node: 0x20 | 24 + slot; leaf: count as 1, 11 or 111 in the top three bits, offset below; 0: nothing);
// 8-19 lo x, lo y, lo z, hi x, hi y, hi z of the eight slots, one byte each. Child and primitive numbers count from the tree's own start.
export const NODE_WORDS = 20;
/** A triangle, 11 words: corner, edge to the second, edge to the third (f32, in the mesh's own centred space), colour, its number in the mesh as given. */
export const TRI_WORDS = 11;
/** An instance, 16 words: three rows of city -> mesh, each with one coordinate of the mesh's centre in the city in the fourth place; mesh slot, tint, flags, number. */
export const INSTANCE_WORDS = 16;

const REFITS = 15, GROWN = 1.3;
const FEW = 8; // so many instances fit into one node: how they are halved hardly matters, and working it out took most of the time
const BINS = 16, DEEP = 40; // deeper than this, halves by count: the stack in the shader is finite
const binLo = new Float32Array(3 * BINS * 3), binHi = new Float32Array(3 * BINS * 3), binN = new Int32Array(3 * BINS), rightCost = new Float64Array(BINS);
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);

const area = (x, y, z) => x * y + y * z + z * x;

/** A tree over `n` boxes (6 floats each: lo, hi). -> { nodes: Uint32Array, order: Int32Array, the primitives in the order of the leaves } */
export function buildTree(boxes, n, leafMax) {
  const order = new Int32Array(n), mid = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { order[i] = i; for (let k = 0; k < 3; k++) mid[i * 3 + k] = 0.5 * (boxes[i * 6 + k] + boxes[i * 6 + 3 + k]); }
  if (!n) return { nodes: new Uint32Array(NODE_WORDS), order };
  // A binary tree first, by the surface area heuristic in bins.
  const room = Math.max(1, 2 * n), box = new Float32Array(room * 6), left = new Int32Array(room), from = new Int32Array(room), count = new Int32Array(room), depth = new Uint8Array(room);
  let made = 1; count[0] = n;
  const stack = [0];
  while (stack.length) {
    const node = stack.pop(), first = from[node], num = count[node], b = node * 6;
    let lx = Infinity, ly = Infinity, lz = Infinity, hx = -Infinity, hy = -Infinity, hz = -Infinity, cx0 = Infinity, cy0 = Infinity, cz0 = Infinity, cx1 = -Infinity, cy1 = -Infinity, cz1 = -Infinity;
    for (let i = first; i < first + num; i++) {
      const p = order[i] * 6, m = order[i] * 3;
      if (boxes[p] < lx) lx = boxes[p]; if (boxes[p + 1] < ly) ly = boxes[p + 1]; if (boxes[p + 2] < lz) lz = boxes[p + 2];
      if (boxes[p + 3] > hx) hx = boxes[p + 3]; if (boxes[p + 4] > hy) hy = boxes[p + 4]; if (boxes[p + 5] > hz) hz = boxes[p + 5];
      const x = mid[m], y = mid[m + 1], z = mid[m + 2];
      if (x < cx0) cx0 = x; if (x > cx1) cx1 = x; if (y < cy0) cy0 = y; if (y > cy1) cy1 = y; if (z < cz0) cz0 = z; if (z > cz1) cz1 = z;
    }
    box[b] = lx; box[b + 1] = ly; box[b + 2] = lz; box[b + 3] = hx; box[b + 4] = hy; box[b + 5] = hz;
    if (num <= leafMax) continue;
    let split = -1;
    const wx = cx1 - cx0, wy = cy1 - cy0, wz = cz1 - cz0;
    if (leafMax === 1 && num <= FEW && (wx > 0 || wy > 0 || wz > 0)) {
      const axis = wx >= wy && wx >= wz ? 0 : wy >= wz ? 1 : 2, middle = 0.5 * (axis === 0 ? cx0 + cx1 : axis === 1 ? cy0 + cy1 : cz0 + cz1);
      let i = first, j = first + num - 1;
      while (i <= j) { if (mid[order[i] * 3 + axis] < middle) i++; else { const t = order[i]; order[i] = order[j]; order[j--] = t; } }
      split = i;
    } else if (depth[node] < DEEP && (wx > 0 || wy > 0 || wz > 0)) {
      binN.fill(0); binLo.fill(Infinity); binHi.fill(-Infinity);
      const sx = wx > 0 ? BINS * 0.9999 / wx : 0, sy = wy > 0 ? BINS * 0.9999 / wy : 0, sz = wz > 0 ? BINS * 0.9999 / wz : 0;
      for (let i = first; i < first + num; i++) {
        const p = order[i] * 6, m = order[i] * 3;
        for (let k = 0; k < 3; k++) {
          const q = k * BINS + (k === 0 ? ((mid[m] - cx0) * sx) | 0 : k === 1 ? ((mid[m + 1] - cy0) * sy) | 0 : ((mid[m + 2] - cz0) * sz) | 0), o = q * 3;
          binN[q]++;
          if (boxes[p] < binLo[o]) binLo[o] = boxes[p]; if (boxes[p + 1] < binLo[o + 1]) binLo[o + 1] = boxes[p + 1]; if (boxes[p + 2] < binLo[o + 2]) binLo[o + 2] = boxes[p + 2];
          if (boxes[p + 3] > binHi[o]) binHi[o] = boxes[p + 3]; if (boxes[p + 4] > binHi[o + 1]) binHi[o + 1] = boxes[p + 4]; if (boxes[p + 5] > binHi[o + 2]) binHi[o + 2] = boxes[p + 5];
        }
      }
      let best = Infinity, axis = -1, at = 0;
      for (let k = 0; k < 3; k++) {
        if (!(k === 0 ? wx : k === 1 ? wy : wz)) continue;
        let ax = Infinity, ay = Infinity, az = Infinity, bx = -Infinity, by = -Infinity, bz = -Infinity, rn = 0;
        for (let q = BINS - 1; q > 0; q--) {
          const j = k * BINS + q, o = j * 3;
          if (binN[j]) { rn += binN[j]; ax = Math.min(ax, binLo[o]); ay = Math.min(ay, binLo[o + 1]); az = Math.min(az, binLo[o + 2]); bx = Math.max(bx, binHi[o]); by = Math.max(by, binHi[o + 1]); bz = Math.max(bz, binHi[o + 2]); }
          rightCost[q] = rn ? area(bx - ax, by - ay, bz - az) * rn : Infinity;
        }
        ax = ay = az = Infinity; bx = by = bz = -Infinity;
        let ln = 0;
        for (let q = 1; q < BINS; q++) {
          const j = k * BINS + q - 1, o = j * 3;
          if (binN[j]) { ln += binN[j]; ax = Math.min(ax, binLo[o]); ay = Math.min(ay, binLo[o + 1]); az = Math.min(az, binLo[o + 2]); bx = Math.max(bx, binHi[o]); by = Math.max(by, binHi[o + 1]); bz = Math.max(bz, binHi[o + 2]); }
          if (!ln || ln === num) continue;
          const cost = area(bx - ax, by - ay, bz - az) * ln + rightCost[q];
          if (cost < best) { best = cost; axis = k; at = q; }
        }
      }
      if (axis >= 0) {
        const c0 = axis === 0 ? cx0 : axis === 1 ? cy0 : cz0, s = axis === 0 ? sx : axis === 1 ? sy : sz;
        let i = first, j = first + num - 1;
        while (i <= j) { if ((((mid[order[i] * 3 + axis] - c0) * s) | 0) < at) i++; else { const t = order[i]; order[i] = order[j]; order[j--] = t; } }
        split = i;
      }
    }
    if (split <= first || split >= first + num) split = first + (num >> 1); // all in one place, or too deep
    const l = made; made += 2;
    left[node] = l; count[node] = 0;
    from[l] = first; count[l] = split - first; from[l + 1] = split; count[l + 1] = first + num - split; depth[l] = depth[l + 1] = depth[node] + 1;
    stack.push(l, l + 1);
  }
  return widen(order, box, left, from, count);
}

// Eight children per node: open the child with the largest surface until there are eight.
const kids = new Int32Array(8), slotOf = new Int32Array(8), taken = new Int32Array(8), kidBox = new Float32Array(48), cost = new Float64Array(64);
function widen(order, box, left, from, count) {
  const n = order.length, out = new Int32Array(n);
  let words = new Uint32Array(NODE_WORDS * Math.max(16, (n >> 2) + 8)), made = 1, prims = 0;
  const queue = [0];
  for (let q = 0; q < queue.length; q++) {
    const src = queue[q];
    let k = 0;
    if (count[src]) kids[k++] = src; else { kids[k++] = left[src]; kids[k++] = left[src] + 1; }
    while (k < 8) {
      let pick = -1, big = -1;
      for (let i = 0; i < k; i++) {
        const c = kids[i]; if (count[c]) continue;
        const b = c * 6, a = area(box[b + 3] - box[b], box[b + 4] - box[b + 1], box[b + 5] - box[b + 2]);
        if (a > big) { big = a; pick = i; }
      }
      if (pick < 0) break;
      const l = left[kids[pick]]; kids[pick] = l; kids[k++] = l + 1;
    }
    // A child in slot s should be the first one met by rays that go towards octant s.
    const b = src * 6;
    for (let i = 0; i < k; i++) {
      const c = kids[i] * 6, dx = box[c] + box[c + 3] - box[b] - box[b + 3], dy = box[c + 1] + box[c + 4] - box[b + 1] - box[b + 4], dz = box[c + 2] + box[c + 5] - box[b + 2] - box[b + 5];
      for (let s = 0; s < 8; s++) cost[i * 8 + s] = (s & 1 ? -dx : dx) + (s & 2 ? -dy : dy) + (s & 4 ? -dz : dz);
    }
    slotOf.fill(-1, 0, 8); taken.fill(-1);
    for (let round = 0; round < k; round++) {
      let best = Infinity, bi = 0, bs = 0;
      for (let i = 0; i < k; i++) if (slotOf[i] < 0) for (let s = 0; s < 8; s++) if (taken[s] < 0 && cost[i * 8 + s] < best) { best = cost[i * 8 + s]; bi = i; bs = s; }
      slotOf[bi] = bs; taken[bs] = bi;
    }
    if ((made + 8) * NODE_WORDS > words.length) { const more = new Uint32Array(words.length * 2); more.set(words); words = more; }
    const w = q * NODE_WORDS, childBase = made, primBase = prims;
    let used = 0, imask = 0, primAt = 0, metaLo = 0, metaHi = 0;
    for (let s = 0; s < 8; s++) {
      if (taken[s] < 0) continue;
      const c = kids[taken[s]];
      used |= 1 << s;
      for (let j = 0; j < 6; j++) kidBox[s * 6 + j] = box[c * 6 + j];
      let meta;
      if (count[c]) {
        meta = ((1 << count[c]) - 1) << 5 | primAt;
        for (let i = 0; i < count[c]; i++) out[prims++] = order[from[c] + i];
        primAt += count[c];
      } else { imask |= 1 << s; meta = 1 << 5 | (24 + s); queue[made++] = c; }
      if (s < 4) metaLo |= meta << (s * 8); else metaHi |= meta << ((s - 4) * 8);
    }
    fitNode(words, w, box.subarray(b, b + 6), kidBox, used);
    words[w + 3] = (words[w + 3] | imask << 24) >>> 0;
    words[w + 4] = childBase; words[w + 5] = primBase; words[w + 6] = metaLo >>> 0; words[w + 7] = metaHi >>> 0;
  }
  return { nodes: words.slice(0, made * NODE_WORDS), order: out };
}

/** Writes the corner, the steps and the eight boxes of a node, rounded outwards; the rest of the node stays. */
export function fitNode(words, at, all, kid, used) {
  let exps = 0;
  words.fill(0, at + 8, at + 20);
  for (let k = 0; k < 3; k++) {
    const lo = all[k], w = Math.max(all[3 + k] - lo, 1e-6);
    let e = Math.ceil(Math.log2(w / 255)); while (255 * 2 ** e < w) e++;
    const sc = 2 ** e;
    for (let s = 0; s < 8; s++) {
      if (!(used >> s & 1)) continue;
      const a = Math.max(0, Math.min(255, Math.floor((kid[s * 6 + k] - lo) / sc))), z = Math.max(0, Math.min(255, Math.ceil((kid[s * 6 + 3 + k] - lo) / sc)));
      words[at + 8 + k * 2 + (s >> 2)] |= a << ((s & 3) * 8);
      words[at + 14 + k * 2 + (s >> 2)] |= z << ((s & 3) * 8);
    }
    f32[0] = lo; words[at + k] = u32[0];
    exps |= (e & 255) << (k * 8);
  }
  words[at + 3] = ((words[at + 3] & 0xff000000) | exps) >>> 0;
}

/** How much a box is widened for rounding: of positions of this size. */
const slack = (v) => 2e-5 + 4e-7 * v;

/**
 * Triangles of one mesh -> what the shader reads. soup: 9 floats per triangle; colours: one per triangle. Both are only read.
 * -> { nodes, tris (Uint32Array), count, centre, half: of the mesh's box in the space it was given in, order: which triangle each record is }
 */
export function buildMesh(soup, colours) {
  const n = soup.length / 9, keep = new Int32Array(n);
  let kept = 0, lx = Infinity, ly = Infinity, lz = Infinity, hx = -Infinity, hy = -Infinity, hz = -Infinity;
  for (let t = 0; t < n; t++) {
    const o = t * 9;
    const ux = soup[o + 3] - soup[o], uy = soup[o + 4] - soup[o + 1], uz = soup[o + 5] - soup[o + 2], vx = soup[o + 6] - soup[o], vy = soup[o + 7] - soup[o + 1], vz = soup[o + 8] - soup[o + 2];
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
    if (!(cx * cx + cy * cy + cz * cz > 0)) continue; // no area, or not a number
    let finite = 0; for (let k = 0; k < 9; k++) finite += soup[o + k];
    if (!Number.isFinite(finite)) continue;
    keep[kept++] = t;
    for (let k = 0; k < 9; k += 3) {
      const x = soup[o + k], y = soup[o + k + 1], z = soup[o + k + 2];
      if (x < lx) lx = x; if (x > hx) hx = x; if (y < ly) ly = y; if (y > hy) hy = y; if (z < lz) lz = z; if (z > hz) hz = z;
    }
  }
  if (!kept) return { nodes: new Uint32Array(NODE_WORDS), tris: new Uint32Array(0), count: 0, centre: [0, 0, 0], half: [0, 0, 0] };
  const centre = [Math.fround((lx + hx) / 2), Math.fround((ly + hy) / 2), Math.fround((lz + hz) / 2)];
  const boxes = new Float32Array(kept * 6);
  for (let i = 0; i < kept; i++) triBox(boxes, i * 6, soup, keep[i] * 9, centre);
  const { nodes, order } = buildTree(boxes, kept, 3);
  const tris = new Uint32Array(kept * TRI_WORDS), floats = new Float32Array(tris.buffer);
  for (let i = 0; i < kept; i++) {
    const t = keep[order[i]];
    writeTri(floats, i * TRI_WORDS, soup, t * 9, centre);
    tris[i * TRI_WORDS + 9] = colours[t]; tris[i * TRI_WORDS + 10] = t;
  }
  return { nodes, tris, count: kept, centre, half: [(hx - lx) / 2, (hy - ly) / 2, (hz - lz) / 2] };
}

function triBox(boxes, at, soup, o, centre) {
  for (let k = 0; k < 3; k++) {
    const a = soup[o + k], b = soup[o + 3 + k], c = soup[o + 6 + k];
    let lo = Math.min(a, b, c) - centre[k], hi = Math.max(a, b, c) - centre[k];
    const pad = slack(Math.max(Math.abs(lo), Math.abs(hi)));
    boxes[at + k] = lo - pad; boxes[at + 3 + k] = hi + pad;
  }
}
function writeTri(floats, at, soup, o, centre) {
  for (let k = 0; k < 3; k++) {
    const a = Math.fround(soup[o + k] - centre[k]);
    floats[at + k] = a; floats[at + 3 + k] = soup[o + 3 + k] - centre[k] - a; floats[at + 6 + k] = soup[o + 6 + k] - centre[k] - a;
  }
}

/**
 * The same tree around triangles that have moved: rewrites `tris` and the boxes in `nodes` from a new soup (same triangles, same numbers). The centre stays.
 * -> the new half sizes around that centre.
 */
export function refitMesh(mesh, soup) {
  const { nodes, tris, centre } = mesh, count = tris.length / TRI_WORDS, floats = new Float32Array(tris.buffer, tris.byteOffset, tris.length);
  const boxes = new Float32Array(count * 6), half = [0, 0, 0];
  for (let i = 0; i < count; i++) {
    const t = tris[i * TRI_WORDS + 10];
    writeTri(floats, i * TRI_WORDS, soup, t * 9, centre);
    triBox(boxes, i * 6, soup, t * 9, centre);
    for (let k = 0; k < 3; k++) half[k] = Math.max(half[k], -boxes[i * 6 + k], boxes[i * 6 + 3 + k]);
  }
  refit(nodes, boxes);
  return half;
}

/** The boxes in `nodes` once more, round primitives that have moved: `boxes` in the order of the leaves. -> the surface of all nodes, a measure of what a ray costs. */
function refit(nodes, boxes) {
  const n = nodes.length / NODE_WORDS, own = new Float32Array(n * 6), kid = new Float32Array(48), all = new Float32Array(6);
  let surface = 0;
  for (let i = n - 1; i >= 0; i--) { // children have higher numbers than their parents
    const w = i * NODE_WORDS, imask = nodes[w + 3] >>> 24;
    let used = 0, child = nodes[w + 4];
    all.set([Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]);
    for (let s = 0; s < 8; s++) {
      const meta = nodes[w + 6 + (s >> 2)] >>> ((s & 3) * 8) & 255;
      if (!meta) continue;
      used |= 1 << s;
      if (imask >> s & 1) { for (let j = 0; j < 6; j++) kid[s * 6 + j] = own[child * 6 + j]; child++; }
      else {
        kid.set([Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], s * 6);
        for (let j = 0, c = meta >> 5; c; c >>= 1, j++) {
          const p = (nodes[w + 5] + (meta & 31) + j) * 6;
          for (let k = 0; k < 3; k++) { kid[s * 6 + k] = Math.min(kid[s * 6 + k], boxes[p + k]); kid[s * 6 + 3 + k] = Math.max(kid[s * 6 + 3 + k], boxes[p + 3 + k]); }
        }
      }
      for (let k = 0; k < 3; k++) { all[k] = Math.min(all[k], kid[s * 6 + k]); all[3 + k] = Math.max(all[3 + k], kid[s * 6 + 3 + k]); }
    }
    own.set(all, i * 6);
    if (used) { fitNode(nodes, w, all, kid, used); surface += area(all[3] - all[0], all[4] - all[1], all[5] - all[2]); }
  }
  return surface;
}

/**
 * The tree over instances, and their records in the order of its leaves. transforms: 12 per instance (rows of mesh -> city); slot: the mesh's number or -1 to leave out;
 * meshBox: 6 per slot (centre, half); word: what a record says for each slot; tints, flags, number: per instance. `list`, if given, says which instances, `n` how many.
 * before: the answer of the last time, for what moves only a little from one picture to the next: its tree is kept (its `nodes` are written anew) and only fitted, REFITS times in a row,
 * unless it grows by more than GROWN: then as many things have come as have gone, or something has jumped, and it is made anew at once.
 * -> { nodes, records (Uint32Array), count, and for the next time order, age, first; surface: of all its nodes }
 */
export function buildTop({ transforms, slot, meshBox, word, tints, flags, number, list, n, before }) {
  const boxes = new Float32Array(n * 6), made = new Uint32Array(n * INSTANCE_WORDS), mf = new Float32Array(made.buffer);
  let count = 0;
  for (let j = 0; j < n; j++) {
    const i = list ? list[j] : j, s = slot[i];
    if (s < 0) continue;
    const o = i * 12, a = transforms[o], b = transforms[o + 1], c = transforms[o + 2], d = transforms[o + 4], e = transforms[o + 5], f = transforms[o + 6], g = transforms[o + 8], h = transforms[o + 9], k = transforms[o + 10];
    const A = e * k - f * h, B = f * g - d * k, C = d * h - e * g, det = a * A + b * B + c * C;
    if (!(Math.abs(det) > 0) || !Number.isFinite(det)) continue; // scaled to nothing: how instances are hidden
    const r = 1 / det, mx = meshBox[s * 6], my = meshBox[s * 6 + 1], mz = meshBox[s * 6 + 2], ex = meshBox[s * 6 + 3], ey = meshBox[s * 6 + 4], ez = meshBox[s * 6 + 5];
    const cx = a * mx + b * my + c * mz + transforms[o + 3], cy = d * mx + e * my + f * mz + transforms[o + 7], cz = g * mx + h * my + k * mz + transforms[o + 11];
    if (!Number.isFinite(cx + cy + cz)) continue; // nowhere: it would take every box above it along
    const hx = Math.abs(a) * ex + Math.abs(b) * ey + Math.abs(c) * ez, hy = Math.abs(d) * ex + Math.abs(e) * ey + Math.abs(f) * ez, hz = Math.abs(g) * ex + Math.abs(h) * ey + Math.abs(k) * ez;
    const px = 0.001 + 4e-7 * (Math.abs(cx) + hx), py = 0.001 + 4e-7 * (Math.abs(cy) + hy), pz = 0.001 + 4e-7 * (Math.abs(cz) + hz), at = count * 6, w = count * INSTANCE_WORDS;
    boxes[at] = cx - hx - px; boxes[at + 1] = cy - hy - py; boxes[at + 2] = cz - hz - pz; boxes[at + 3] = cx + hx + px; boxes[at + 4] = cy + hy + py; boxes[at + 5] = cz + hz + pz;
    mf[w] = A * r; mf[w + 1] = (c * h - b * k) * r; mf[w + 2] = (b * f - c * e) * r; mf[w + 3] = cx;
    mf[w + 4] = B * r; mf[w + 5] = (a * k - c * g) * r; mf[w + 6] = (c * d - a * f) * r; mf[w + 7] = cy;
    mf[w + 8] = C * r; mf[w + 9] = (b * g - a * h) * r; mf[w + 10] = (a * e - b * d) * r; mf[w + 11] = cz;
    made[w + 12] = word[s]; made[w + 13] = tints ? tints[i] : 0xffffff; made[w + 14] = flags ? flags[i] : 0; made[w + 15] = number ? number[i] : i;
    count++;
  }
  const sorted = new Float32Array(count * 6), fit = ({ nodes, order }) => {
    for (let i = 0; i < count; i++) for (let k = 0; k < 6; k++) sorted[i * 6 + k] = boxes[order[i] * 6 + k];
    return count ? refit(nodes, sorted) : 0;
  };
  let tree = count > 0 && before?.count === count && before.age < REFITS ? before : null, surface = 0, age = 0, first = 0; // of as many things any tree is right, only not as good
  if (tree) { surface = fit(tree); age = tree.age + 1; first = tree.first; if (surface > GROWN * first) tree = null; }
  if (!tree) { tree = buildTree(boxes, count, 1); first = surface = fit(tree); age = 0; }
  const { nodes, order } = tree, records = new Uint32Array(count * INSTANCE_WORDS);
  for (let i = 0; i < count; i++) { const from = order[i] * INSTANCE_WORDS; for (let k = 0; k < INSTANCE_WORDS; k++) records[i * INSTANCE_WORDS + k] = made[from + k]; }
  return { nodes, records, count, order, first, surface, age };
}

/** What a worker does; also without one. -> [answer, buffers to hand over] */
export function runJob(job) {
  const t0 = performance.now();
  if (job.type === 'mesh') { const out = buildMesh(job.soup, job.colours); out.ms = performance.now() - t0; return [out, [out.nodes.buffer, out.tris.buffer]]; }
  const out = buildTop(job); out.ms = performance.now() - t0;
  return [out, [out.nodes.buffer, out.records.buffer]];
}
