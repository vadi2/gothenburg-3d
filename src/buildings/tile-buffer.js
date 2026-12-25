// Vertices of one map tile, in the attributes that facade-shader.js reads.

import { atStreet } from './openings.js';
import { BARE, bayIn, BAY_BIAS, CELLAR, DOOR_SHIFT, ENTRANCES, FLOOR, FRESH, LAMELLA, LANDSHOVDING, MODERN } from './styles.js';

const LIMITS = [CELLAR, BARE, BARE + FLOOR]; // no wall's ground is given as lying deeper than 6.35 m
const CLOSE = 0.01; // m. The shader works out the depth at each bay anew for every pixel, and so near a limit it says now this, now that: speckled windows
/** Does the ground at one of the bays of this stretch of wall, from (u0, d0) to (u1, d1), lie that close to a limit? d is the depth, u in metres along a wall with bays of bw metres. */
export function onLimit(u0, d0, u1, d1, bw) {
  const slope = (d1 - d0) / (u1 - u0);
  for (let b = Math.floor(Math.min(u0, u1) / bw + 0.02); b < Math.max(u0, u1) / bw - 0.02; b++) {
    const d = d0 + slope * ((b + 0.5) * bw - u0) - Math.abs(slope) * bw * 0.5; // `shallow` in facade-shader.js
    for (const l of LIMITS) if (Math.abs(d - l) < CLOSE) return true;
  }
  return false;
}

/** Would one of the entrances of a long block, every so many bays from `door`, come to the street or no longer with the ground `by` metres deeper? The builder has put steps before them. */
function movesDoor(u0, d0, u1, d1, bw, by, door) {
  for (let b = Math.floor(Math.min(u0, u1) / bw + 0.02); b < Math.max(u0, u1) / bw - 0.02; b++) {
    const d = d0 + ((d1 - d0) / (u1 - u0)) * ((b + 0.5) * bw - u0);
    if ((b - door) % ENTRANCES === 0 && atStreet(d) !== atStreet(d + by)) return true;
  }
  return false;
}

/** Typed scratch arrays reused for every tile; arrays() copies out exactly what the tile used. */
export class TileBuffer {
  constructor(cap = 65536) {
    this.cap = cap; this.icap = this.cap * 2; this.nv = this.ni = 0; this.first = this.last = 1; this.sink = 0;
    this.pos = new Float32Array(this.cap * 3); this.wall = new Int16Array(this.cap * 4);
    this.nrm = new Uint32Array(this.cap); this.col = new Uint32Array(this.cap); this.fac = new Uint32Array(this.cap);
    this.idx = new Uint32Array(this.icap);
  }
  reset() { this.nv = this.ni = 0; }
  // Normal, colour and facade data are packed four bytes to a word (little-endian, as on every WebGL device).
  setNormal(x, y, z) { this.n = (Math.round(x * 127) & 255) | ((Math.round(y * 127) & 255) << 8) | ((Math.round(z * 127) & 255) << 16); }
  setColor(c) { this.c = (Math.round(c.r * 255) | (Math.round(c.g * 255) << 8) | (Math.round(c.b * 255) << 16) | (127 << 24)) >>> 0; }
  /** How far below the street door the ground lies here (negative: above it), for walls on a slope. Colour's fourth byte, 127 = level. */
  setDepth(m) { this.c = ((this.c & 0xffffff) | (127 - Math.max(-127, Math.min(127, Math.round(m * 20)))) << 24) >>> 0; }
  /** Whether the wall starts and ends in an outside corner, which the shader rounds off. Until the next call. */
  setCorners(first, last) { this.first = first ? -1 : 1; this.last = last ? -1 : 1; }
  /** Metres that the ground floor of a stretch of wall lies below that of its house, for an entrance down at the ground. Until the next call. */
  setSink(m) { this.sink = m; }
  setFac(style, seed, floors, flags) { this.f = (style | (seed << 8) | (Math.min(floors, 255) << 16) | (flags << 24)) >>> 0; }
  vert(x, y, z, u, v, L, H) {
    if (this.nv === this.cap) this.grow();
    const i = this.nv++, p = i * 3, w = i * 4;
    this.pos[p] = x; this.pos[p + 1] = y; this.pos[p + 2] = z;
    // Metres in 2 cm steps, see aWall in the vertex shader.
    this.wall[w] = Math.round(u * 50); this.wall[w + 1] = Math.round((v + this.sink) * 50); this.wall[w + 2] = Math.round(L * 50) * this.first; this.wall[w + 3] = Math.round((H + this.sink) * 50) * this.last;
    this.nrm[i] = this.n; this.col[i] = this.c; this.fac[i] = this.f;
  }
  grow() {
    this.cap *= 2;
    for (const k of ['pos', 'wall', 'nrm', 'col', 'fac']) { const a = new this[k].constructor(this[k].length * 2); a.set(this[k]); this[k] = a; }
  }
  tri(a, b, c) {
    if (this.ni + 3 > this.icap) { this.icap *= 2; const a2 = new Uint32Array(this.icap); a2.set(this.idx); this.idx = a2; }
    this.idx[this.ni++] = a; this.idx[this.ni++] = b; this.idx[this.ni++] = c;
  }
  /** The last four vertices form a quad. */
  quad() { const i = this.nv - 4; if (this.wall[i * 4 + 1] < 0 && this.wall[i * 4 + 5] < 0) this.offLimits(i); this.tri(i, i + 1, i + 2); this.tri(i, i + 2, i + 3); }
  /** Moves the ground before a stretch of wall by a step or two of 5 cm where it lies right on a limit. */
  offLimits(i) {
    const { wall, col } = this, f = this.fac[i], style = f & 15, depth = (k) => (127 - (col[k] >>> 24)) / 20;
    if (style < LANDSHOVDING || (style > MODERN && style !== FRESH) || (f >>> 4) & 15) return; // no cellar is drawn there
    const u0 = wall[i * 4] / 50, u1 = wall[i * 4 + 4] / 50, d0 = depth(i), d1 = depth(i + 1), L = Math.abs(wall[i * 4 + 2]) / 50;
    if (Math.max(d0, d1) < CELLAR - CLOSE || Math.abs(u1 - u0) < 0.1) return;
    const bw = L / Math.max(1, Math.floor(L / bayIn(style, (f >>> 8) & 255, (f >>> 16) & 255) + BAY_BIAS));
    if (!onLimit(u0, d0, u1, d1, bw)) return;
    const door = style === LAMELLA || style === FRESH ? (f >>> (24 + DOOR_SHIFT)) - 1 : -1;
    const step = [1, -1, 2, -2].find((s) => !onLimit(u0, d0 + s / 20, u1, d1 + s / 20, bw) && !(door >= 0 && movesDoor(u0, d0, u1, d1, bw, s / 20, door)));
    if (step) for (let k = i; k < i + 4; k++) col[k] = ((col[k] & 0xffffff) | (Math.min(254, Math.max(0, (col[k] >>> 24) - step)) << 24)) >>> 0;
  }
  /** Upward-facing triangles whose indices are relative to `start`. */
  faces(start, tris, below = false) {
    const p = this.pos;
    for (const [a, b, c] of tris) {
      const i = start + a, k = start + b, l = start + c;
      const up = (p[k * 3 + 2] - p[i * 3 + 2]) * (p[l * 3] - p[i * 3]) - (p[k * 3] - p[i * 3]) * (p[l * 3 + 2] - p[i * 3 + 2]);
      if (up >= 0 !== below) this.tri(i, k, l); else this.tri(i, l, k);
    }
  }
  arrays() {
    const n = this.nv, bytes = (a, T) => new T(a.buffer.slice(0, n * 4));
    return {
      position: this.pos.slice(0, n * 3), normal: bytes(this.nrm, Int8Array), color: bytes(this.col, Uint8Array),
      aWall: this.wall.slice(0, n * 4), aFac: bytes(this.fac, Uint8Array),
      index: new (n > 65535 ? Uint32Array : Uint16Array)(this.idx.subarray(0, this.ni)),
    };
  }
}

export function toGeometry(THREE, { position, normal, color, aWall, aFac, index }) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normal, 4, true));
  g.setAttribute('color', new THREE.BufferAttribute(color, 4, true));
  g.setAttribute('aWall', new THREE.BufferAttribute(aWall, 4));
  g.setAttribute('aFac', new THREE.BufferAttribute(aFac, 4));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.computeBoundingSphere();
  return g;
}
