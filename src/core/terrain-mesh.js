// The arithmetic of the ground: heights, the tiles of its mesh and the noise in its material.
// No three.js or ctx here: worker-terrain.js runs this too.
import { distSqToSegment } from './geo.js';
import { fineHeights, heightField, startOf, stepsOf } from './height-field.js';
import { Cutter } from './low-water.js';
import { pavedSlope } from './paved-slopes.js';

const TILE = 32;        // grid cells per mesh tile (~0.5 km), small enough to cull well
const MAX_MISS = 0.12;  // m the mesh may miss the true ground by before a cell is split
const STEEP = [0.17, 0.3]; // m of rise per m, see pavedAt
const TOWN = 0.9, STEEPER = 0.12; // from how paved on it is town, and how much steeper a short slope may be there: see bankAt
const AROUND = 12, LEVEL = [0.12, 0.17]; // m each way, and the slope across them up to which it is level ground: all of STEEPER, none of it
const WHOLE = 0.85, BANK = 0.4; // how paved a paved slope (paved-slopes.js) is at least: without tufts at its edges (terrain.js); and the slope from which it is none, whatever the list says
const LAID = [[-345, 266, -325, 286]]; // x0, z0, x1, z1: steep, and stone all the same. Between the houses beside the steps from Drottninggatan up to Ekelundsgatan
const APRON = 1600;     // m of extra ground beyond the grid, hidden in the fog
export const HILL = 35;  // m, height from which the grass has its hill colour
/**
 * Colour of the grass in the low districts, and from HILL m up. Parks and yards both lean on it, so that no seam shows between them.
 * Turf reflects little light (some 14% of the red, 18% of the green and 6% of the blue here, still on the light side) and is more olive than one remembers.
 */
export const LAWN = ['#6a7744', '#717946'];
export const NOISE_SIZE = 256; // pixels, both ways

/** How many tiles terrainTiles() makes. */
export const tileCount = ({ cols, rows }) => Math.ceil((rows + 1) / TILE) * Math.ceil((cols + 1) / TILE);

/**
 * Height grid with bilinear sampling. Heights outside the grid repeat its edge. `buf` = terrain.bin, inflated: each height as
 * its difference from (left + up - up left), zigzag, all low bytes before all high bytes, then the map of the paving.
 * fine = terrain-fine.bin, inflated: the beds of streets on hillsides, and the steps behind walls (height-field.js).
 */
export function terrainField({ cols, rows, cell, x0, z0, scale, paved }, buf, fine) {
  const bytes = cols * rows * 2 + paved.cols * paved.rows;
  if (buf.byteLength !== bytes) throw new Error(`terrain.bin: ${buf.byteLength} bytes, expected ${bytes}`);
  const n = cols * rows, low = new Uint8Array(buf, 0, n), high = new Uint8Array(buf, n, n), pave = new Uint8Array(buf, 2 * n);
  const h = new Float32Array(n), above = new Int32Array(cols); // the row above; 0 before the first
  for (let r = 0, i = 0; r < rows; r++) for (let c = 0, left = 0, corner = 0; c < cols; c++, i++) {
    const d = low[i] | high[i] << 8, up = above[c];
    left += up - corner + (d >> 1 ^ -(d & 1));
    corner = up;
    h[i] = (above[c] = left) * scale;
  }

  stoneQuays(pave, paved, cell, x0, z0);
  const field = heightField({ cols, rows, cell, x0, z0, h, pavedMap: { ...paved, map: pave.slice() }, fine: fine && fineHeights(fine, cols, rows) });
  // Each byte holds two maps: how paved (high 4 bits), and how far from any building (low 4 bits).
  const between = (get) => (x, z) => {
    const u = Math.min(Math.max((x - x0) / cell / paved.step, 0), paved.cols - 1), v = Math.min(Math.max((z - z0) / cell / paved.step, 0), paved.rows - 1);
    const c = Math.min(u | 0, paved.cols - 2), r = Math.min(v | 0, paved.rows - 2), fu = u - c, fv = v - r, i = r * paved.cols + c;
    const a = get(i) + (get(i + 1) - get(i)) * fu, b = get(i + paved.cols) + (get(i + paved.cols + 1) - get(i + paved.cols)) * fu;
    return (a + (b - a) * fv) / 15;
  };
  const mapped = between((i) => pave[i] >> 4), up = [0, 1, 0];
  /**
   * 1 = too steep here for paving, 0 = not at all: between the slopes STEEP. A short slope on level ground in town, where all is paved, may be somewhat
   * steeper: beside a street that was made level there is one that is not there in reality, and it left scraps of grass between the slabs.
   * And between a street and a house in the inner city the aerial photo has the last word (paved-slopes.js).
   */
  const bankAt = (x, z, slope) => {
    if (slope <= STEEP[0] || (slope < BANK && pavedSlope(x, z)) || LAID.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1)) return 0;
    const town = (mapped(x, z) - TOWN) / (1 - TOWN);
    if (town > 0) {
      const across = Math.hypot(field.heightAt(x + AROUND, z) - field.heightAt(x - AROUND, z), field.heightAt(x, z + AROUND) - field.heightAt(x, z - AROUND)) / (2 * AROUND);
      slope -= STEEPER * town * Math.min(Math.max((LEVEL[1] - across) / (LEVEL[1] - LEVEL[0]), 0), 1);
    }
    return Math.min(Math.max((slope - STEEP[0]) / (STEEP[1] - STEEP[0]), 0), 1);
  };
  /** How paved the ground is at x, z: 0 = grass, 1 = paved. Nobody paves a hillside: that turns to grass (and from a slope of 0.4 to rock, terrain.js). */
  const pavedAt = (x, z) => {
    const v = Math.max(mapped(x, z), pavedSlope(x, z) ? WHOLE : 0);
    if (!v) return 0;
    field.normalAt(x, z, up, 0);
    const t = bankAt(x, z, Math.hypot(up[0], up[2]) / up[1]);
    return v * (1 - t * t * (3 - 2 * t));
  };
  /** 0 = a yard among buildings, 1 = wide open. */
  const openAt = between((i) => pave[i] & 15);
  return { ...field, mappedAt: mapped, pavedAt, bankAt, openAt };
}

// The canal at Rosenlund, down its middle, then the town side of the moat, 12 m inland, and Kungstorget. The map of paved ground
// has cells of 32 m and takes the water for half a lawn, which spread over the quays; they are stone and asphalt (docs/reference/
// rosenlund-canal.md, moat-sides.md). The parks across the moat keep their lawns, which are drawn on top.
const STONE = [
  [38, [-780, 597, -715, 625, -645, 690, -600, 708, -490, 725]],
  [24, [-315, 712, -172, 672, -111, 647, -61, 543, -26, 509, 94, 517, 125, 533, 135, 489, 159, 409, 208, 373, 242, 343, 338, 336, 327, 239, 338, 191, 358, 145, 463, 73, 445, 58, 425, 14]],
  [30, [45, 485, 105, 480, 120, 440]],
]; // [how far to either side, x, z, ...], m
function stoneQuays(pave, { step, cols, rows }, cell, x0, z0) {
  const side = cell * step;
  for (let r = Math.max(0, Math.floor((0 - z0) / side)); r <= Math.min(rows - 1, (800 - z0) / side); r++) for (let c = Math.max(0, Math.floor((-850 - x0) / side)); c <= Math.min(cols - 1, (500 - x0) / side); c++) {
    const x = x0 + c * side, z = z0 + r * side;
    if (STONE.some(([reach, line]) => line.some((_, i) => i % 2 === 0 && i + 3 < line.length && distSqToSegment(x, z, ...line.slice(i, i + 4)) < reach * reach))) pave[r * cols + c] |= 0xf0;
  }
}

/**
 * Two flat triangles miss a twisted bilinear cell by up to a quarter of its twist: how fine cell i is split (n x n), and how far its corners sink.
 * twisted: which of these n x n are split once more, 2 x 2, one bit each; 0 = none.
 */
function cellFit(T, i) {
  const { h, cols, fine } = T;
  if (fine && fine.at[i]) return fineFit(T, i);
  const miss = Math.abs(h[i] + h[i + cols + 1] - h[i + 1] - h[i + cols]) / 4, n = Math.min(Math.max(Math.ceil(Math.sqrt(miss / MAX_MISS)), 1), 6);
  return { n, twisted: 0, down: 0.1 + miss / (n * n) };
}

/** The same for a cell with corrections: along their steps. If the worst square misses too much, every square that misses more than that one will once it is split, a quarter, is split too. */
function fineFit({ h, cols, fine }, i) {
  const { at, d } = fine, fits = fine.fits ??= [];
  const p = at[i] - 1, N = stepsOf(fine, p), start = startOf(fine, p);
  if (fits[p]) return fits[p];
  if (p >= fine.sharpFrom) return fits[p] = { n: N, twisted: 0, down: 0.1, sharp: true }; // steps of 1 m need no splitting, and the diagonals of its squares run along the lower side
  const whole = (h[i] + h[i + cols + 1] - h[i + 1] - h[i + cols]) / (N * N);
  const missAt = (j) => {
    const k = start + j + (j / N | 0);
    return Math.abs(whole + d[k] + d[k + N + 2] - d[k + 1] - d[k + N + 1]) / 4;
  };
  let miss = 0, twisted = 0;
  for (let j = 0; j < N * N; j++) miss = Math.max(miss, missAt(j));
  if (miss > MAX_MISS) {
    miss /= 4;
    for (let j = 0; j < N * N; j++) if (missAt(j) > miss) twisted |= 1 << j;
  }
  return fits[p] = { n: N, twisted, down: 0.1 + miss };
}

/** Returns (x, z): how far below heightAt() the bare ground is drawn there, m. */
export function groundSink(T) {
  const { cols, rows, cell, x0, z0, heightAt } = T;
  const corner = (r, c) => {
    let down = 0.1;
    for (const a of [r - 1, r]) for (const b of [c - 1, c]) if (a >= 0 && b >= 0 && a < rows - 1 && b < cols - 1) down = Math.max(down, cellFit(T, a * cols + b).down);
    return down;
  };
  const high = (r, c, fu, fv) => heightAt(x0 + (c + fu) * cell, z0 + (r + fv) * cell);
  return (x, z) => {
    const u = Math.min(Math.max((x - x0) / cell, 0), cols - 1), v = Math.min(Math.max((z - z0) / cell, 0), rows - 1);
    const c = Math.min(u | 0, cols - 2), r = Math.min(v | 0, rows - 2), fu = u - c, fv = v - r;
    const down = (corner(r, c) * (1 - fu) + corner(r, c + 1) * fu) * (1 - fv) + (corner(r + 1, c) * (1 - fu) + corner(r + 1, c + 1) * fu) * fv;
    // The triangle it lies in, cut as in terrainTiles().
    const { n: N, twisted, sharp } = cellFit(T, r * cols + c), square = Math.min(fv * N | 0, N - 1) * N + Math.min(fu * N | 0, N - 1);
    const n = twisted >> square & 1 ? 2 * N : N;
    const a = Math.min(fu * n | 0, n - 1), b = Math.min(fv * n | 0, n - 1), p = fu * n - a, q = fv * n - b;
    const at = (i, j) => high(r, c, (a + i) / n, (b + j) / n), one = at(1, 0), two = at(0, 1);
    const other = sharp && at(0, 0) + at(1, 1) < one + two; // cut the other way, as in terrainTiles()
    const flat = other ? (p > q ? at(0, 0) * (1 - p) + one * (p - q) + at(1, 1) * q : at(0, 0) * (1 - q) + two * (q - p) + at(1, 1) * p)
      : p + q < 1 ? at(0, 0) * (1 - p - q) + one * p + two * q : at(1, 1) * (p + q - 1) + one * (1 - q) + two * (1 - p);
    return high(r, c, fu, fv) - flat + down;
  };
}

/**
 * Vertex arrays and index of every tile. low, high: colours [r, g, b] of the lowlands and the hills.
 * water: outlines of the water that lies lower than the ground (low-water.js), where the ground is left out.
 */
export function terrainTiles(T, low, high, water = []) {
  const { cols, rows, cell, x0, z0, h } = T;
  // Two flat triangles miss a twisted bilinear cell by up to a quarter of its twist, so such cells
  // are split n x n, and the twisted squares of some once more. Then every point sinks by what error is left next to it (plus 10 cm), so the
  // ground never pokes through the parks and streets.
  const split = new Uint8Array(h.length).fill(1), twisted = new Uint32Array(h.length);
  const sink = new Float32Array(h.length).fill(0.1);
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
    const i = r * cols + c;
    const { n, twisted: t, down: e } = cellFit(T, i);
    split[i] = n;
    twisted[i] = t;
    if (e > sink[i]) sink[i] = e;
    if (e > sink[i + 1]) sink[i + 1] = e;
    if (e > sink[i + cols]) sink[i + cols] = e;
    if (e > sink[i + cols + 1]) sink[i + cols + 1] = e;
  }
  // Vertex rows/cols -1 and cols/rows are the apron around the grid.
  const px = (c) => (c < 0 ? x0 - APRON : c >= cols ? x0 + (cols - 1) * cell + APRON : x0 + c * cell);
  const pz = (r) => (r < 0 ? z0 - APRON : r >= rows ? z0 + (rows - 1) * cell + APRON : z0 + r * cell);
  const tiles = [];
  // Cells at a shore: what is left of them, as pieces of four corners. None: all water. No list: whole.
  // They reach 2 cm over their neighbours, or the sky would twinkle through the seam.
  const cut = new Cutter(water), shores = [], O = 0.02, spot = (r, c) => (r + 1) * (cols + 1) + c + 1;
  for (let r = -1; r < rows; r++) for (let c = -1; c < cols; c++) {
    const ax = px(c) - O, bx = px(c + 1) + O, az = pz(r) - O, bz = pz(r + 1) + O;
    if (!cut.look(ax, az, bx, bz)) continue;
    const pieces = [];
    cut.cut([ax, az, bx, az, bx, bz, ax, bz], (...p) => pieces.push(p));
    shores[spot(r, c)] = pieces;
  }

  /** A place in a piece p, s and t of the way across it: its x (j = 0) or z (1). */
  const inPiece = (p, j, s, t) => (p[j] * (1 - s) + p[2 + j] * s) * (1 - t) + (p[6 + j] * (1 - s) + p[4 + j] * s) * t;
  /** Would the middle of a triangle stand out by a hand, with piece p split n x n? Pieces do not follow the steps of the corrections: one can span a sharp edge of rock. */
  const standsOut = (p, n, down) => {
    const high = (a, b) => T.heightAt(inPiece(p, 0, a / n, b / n), inPiece(p, 1, a / n, b / n));
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) {
      const side = high(a + 1, b) + high(a, b + 1);
      if ((side + high(a, b)) / 3 - high(a + 1 / 3, b + 1 / 3) > down + 0.1 || (side + high(a + 1, b + 1)) / 3 - high(a + 2 / 3, b + 2 / 3) > down + 0.1) return true;
    }
    return false;
  };
  /** How often such a piece is split each way, for steps as short as those of a whole cell. */
  const parts = (p, r, c) => (p.parts ??= countParts(p, r, c));
  const countParts = (p, r, c) => {
    const n = r >= 0 && c >= 0 && r < rows - 1 && c < cols - 1 ? split[r * cols + c] * (twisted[r * cols + c] ? 2 : 1) : 1;
    if (n < 2) return 1;
    let m = Math.max(1, Math.ceil(n * Math.max(Math.abs(p[2] - p[0]), Math.abs(p[4] - p[6]), Math.abs(p[7] - p[1]), Math.abs(p[5] - p[3]), Math.abs(p[4] - p[2]), Math.abs(p[6] - p[0])) / cell - 0.1));
    if (T.fine?.at[r * cols + c]) while (m < 12 && standsOut(p, m, cellFit(T, r * cols + c).down)) m++;
    return m;
  };
  const clamp = (v, n) => Math.min(Math.max(v, 0), n - 1);
  /** Is square a, b of cell r, c split once more? One step outside the cell it is in the cell beside it. */
  const isTwisted = (r, c, a, b, n) => {
    if (a < 0) { c--; a += n; } else if (a >= n) { c++; a -= n; }
    if (b < 0) { r--; b += n; } else if (b >= n) { r++; b -= n; }
    const t = twisted[r * cols + c];
    return shores[spot(r, c)] && t ? 1 : t >> b * n + a & 1; // at a shore all are, as parts() does it
  };
  for (let r0 = -1; r0 < rows; r0 += TILE) for (let c0 = -1; c0 < cols; c0 += TILE) {
    const r1 = Math.min(r0 + TILE, rows), c1 = Math.min(c0 + TILE, cols);
    const w = c1 - c0 + 1;
    let verts = w * (r1 - r0 + 1), quads = (w - 1) * (r1 - r0);
    for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) { for (const p of shores[spot(r, c)] ?? []) { const n = parts(p, r, c); verts += (n + 1) ** 2; quads += n * n; } }
    for (let r = Math.max(r0, 0); r < Math.min(r1, rows - 1); r++) for (let c = Math.max(c0, 0); c < Math.min(c1, cols - 1); c++) {
      const n = split[r * cols + c];
      if (n > 1) { verts += (n + 1) ** 2; quads += n * n - 1; }
      for (let t = twisted[r * cols + c]; t; t &= t - 1) { verts += 5; quads += 3; }
    }
    const pos = new Float32Array(verts * 3), nor = new Float32Array(verts * 3), col = new Float32Array(verts * 3), pav = new Float32Array(verts * 2);
    const idx = new (verts > 65535 ? Uint32Array : Uint16Array)(quads * 6);
    let k = 0, q = 0;
    const vertex = (x, z, y, down) => {
      pos[k] = x; pos[k + 1] = y - down; pos[k + 2] = z;
      T.normalAt(x, z, nor, k);
      // Lawn between the houses, drier grass on the hills. Paving and bare rock come from groundSurface.
      const hill = Math.min(Math.max(y / HILL, 0), 1);
      for (let j = 0; j < 3; j++) col[k + j] = low[j] + (high[j] - low[j]) * hill;
      // Below 0: a steep bank of earth that was filled up for a street, where grass grows instead of rock.
      const fill = T.filledAt(x, z);
      pav[k / 3 * 2] = T.pavedAt(x, z) - (fill > 0 ? Math.min(fill / 0.4, 1) * T.bankAt(x, z, Math.sqrt(1 - nor[k + 1] ** 2) / nor[k + 1]) : 0);
      pav[k / 3 * 2 + 1] = T.openAt(x, z);
      k += 3;
    };
    /** Point m is halfway from a to b, and the square on the other side does not have it: it must look here as it does there, or the edge would show. */
    const between = (m, a, b) => {
      for (let j = 0; j < 3; j++) nor[m * 3 + j] = (nor[a * 3 + j] + nor[b * 3 + j]) / 2;
      for (let j = 0; j < 2; j++) pav[m * 2 + j] = (pav[a * 2 + j] + pav[b * 2 + j]) / 2;
    };
    /** Two triangles between four corners: top left and right, bottom left and right. */
    const four = (a, b, c, d) => {
      idx[q++] = a; idx[q++] = c; idx[q++] = b;
      idx[q++] = b; idx[q++] = c; idx[q++] = d;
    };
    const quad = (a, width) => four(a, a + 1, a + width, a + width + 1);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const i = clamp(r, rows) * cols + clamp(c, cols);
      vertex(px(c), pz(r), h[i], sink[i]);
    }
    for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) {
      const pieces = shores[spot(r, c)];
      if (pieces) {
        for (const p of pieces) {
          const first = k / 3, n = parts(p, r, c);
          for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) {
            const x = inPiece(p, 0, a / n, b / n), z = inPiece(p, 1, a / n, b / n);
            // sunk as much as the whole cells next to it
            const u = (x - px(c)) / (px(c + 1) - px(c)), v = (z - pz(r)) / (pz(r + 1) - pz(r)), at = (e, f) => sink[clamp(f, rows) * cols + clamp(e, cols)];
            vertex(x, z, T.heightAt(x, z), (at(c, r) * (1 - u) + at(c + 1, r) * u) * (1 - v) + (at(c, r + 1) * (1 - u) + at(c + 1, r + 1) * u) * v);
            if (a < n && b < n) quad(first + b * (n + 1) + a, n + 1);
          }
        }
        continue;
      }
      const inside = r >= 0 && c >= 0 && r < rows - 1 && c < cols - 1, i = r * cols + c, n = inside ? split[i] : 1;
      if (n === 1) { quad((r - r0) * w + c - c0, w); continue; }
      const first = k / 3;
      const point = (a, b) => {
        const u = a / n, v = b / n, x = px(c) + u * cell, z = pz(r) + v * cell;
        const down = (sink[i] * (1 - u) + sink[i + 1] * u) * (1 - v) + (sink[i + cols] * (1 - u) + sink[i + cols + 1] * u) * v;
        vertex(x, z, T.heightAt(x, z), down);
      };
      const { sharp } = cellFit(T, i), level = (a, b) => T.heightAt(px(c) + (a / n) * cell, pz(r) + (b / n) * cell);
      for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) {
        point(a, b);
        if (a === n || b === n) continue;
        const m = first + b * (n + 1) + a;
        // Where a wall's step may run across a square, it is folded along the diagonal that keeps it under the ground.
        if (sharp && level(a, b) + level(a + 1, b + 1) < level(a + 1, b) + level(a, b + 1)) four(m + n + 1, m, m + n + 2, m + 1);
        else if (!isTwisted(r, c, a, b, n)) quad(m, n + 1);
      }
      if (!twisted[i]) continue;
      for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) {
        if (!isTwisted(r, c, a, b, n)) continue;
        // Its corners are there already. New: the middles of its top and left side, its own middle, and the middles of its right side and bottom.
        const m = k / 3, tl = first + b * (n + 1) + a, bl = tl + n + 1;
        point(a + 0.5, b); point(a, b + 0.5); point(a + 0.5, b + 0.5); point(a + 1, b + 0.5); point(a + 0.5, b + 1);
        if (!isTwisted(r, c, a, b - 1, n)) between(m, tl, tl + 1);
        if (!isTwisted(r, c, a - 1, b, n)) between(m + 1, tl, bl);
        if (!isTwisted(r, c, a + 1, b, n)) between(m + 3, tl + 1, bl + 1);
        if (!isTwisted(r, c, a, b + 1, n)) between(m + 4, bl, bl + 1);
        four(tl, m, m + 1, m + 2); four(m, tl + 1, m + 2, m + 3); four(m + 1, m + 2, bl, m + 4); four(m + 2, m + 3, m + 4, bl + 1);
      }
    }
    tiles.push({ position: pos.slice(0, k), normal: nor.slice(0, k), color: col.slice(0, k), paved: Int16Array.from(pav.subarray(0, k / 3 * 2), (v) => Math.round(v * 32767)), index: idx.slice(0, q) });
  }
  return tiles;
}

/** Pixels of tiling noise: red = fine grain, green = soft blotches, blue = thin cracks. */
export function noisePixels() {
  const N = NOISE_SIZE, data = new Uint8Array(N * N * 4);
  let seed = 20261;
  const rnd = () => ((seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
  /** Sum of smooth value noises with `from`, 2 x from, ... knots across the tile, about -1..1. */
  const layers = (from, count) => {
    const out = new Float32Array(N * N);
    for (let l = 0, n = from, amp = 0.6; l < count; l++, n *= 2, amp *= 0.55) {
      const knots = Float32Array.from({ length: n * n }, () => rnd() * 2 - 1);
      for (let y = 0, i = 0; y < N; y++) {
        const v = (y / N) * n, r = v | 0, r2 = ((r + 1) % n) * n, fv = v - r, sv = fv * fv * (3 - 2 * fv);
        for (let x = 0; x < N; x++, i++) {
          const u = (x / N) * n, c = u | 0, c2 = (c + 1) % n, fu = u - c, su = fu * fu * (3 - 2 * fu);
          const a = knots[r * n + c], b = knots[r2 + c];
          const top = a + (knots[r * n + c2] - a) * su, bottom = b + (knots[r2 + c2] - b) * su;
          out[i] += (top + (bottom - top) * sv) * amp;
        }
      }
    }
    return out;
  };
  const grain = layers(64, 2), blotch = layers(4, 4), crack = layers(5, 5);
  for (let i = 0; i < N * N; i++) {
    data[i * 4] = Math.min(Math.max(127 + grain[i] * 150, 0), 255);
    data[i * 4 + 1] = Math.min(Math.max(127 + blotch[i] * 150, 0), 255);
    data[i * 4 + 2] = 255 * Math.max(0, 1 - Math.abs(crack[i]) * 22);
    data[i * 4 + 3] = 255;
  }
  return data;
}
