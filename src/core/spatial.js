// Uniform grid spatial index used for collision, nearest-road lookup, etc.
const EMPTY = [], SHORT = 16;
/** A copy of a typed list with room for twice as much. */
export const doubled = (list) => { const more = new list.constructor(list.length * 2); more.set(list); return more; };
/** A copy of a list with one thing more, and no room beyond it. Both push() and [...list, thing] make room for 17 at once: 105 bytes for a list of two, this takes 37. For the many short lists that stay. */
export function longer(list, thing) {
  const n = list.length, more = new Array(n + 1);
  for (let i = 0; i < n; i++) more[i] = list[i];
  more[n] = thing;
  return more;
}

export class Grid {
  constructor(cell = 40) {
    this.cell = cell;
    this.map = new Map();
    this.lastKey = NaN; this.last = EMPTY; // what at() found: the next one mostly asks about the same cell
  }
  key(ix, iz) { return ix * 16384 + iz; } // every cell its own small integer, up to 8192 cells from the middle
  insert(item, minx, minz, maxx, maxz) {
    const c = this.cell;
    for (let ix = Math.floor(minx / c); ix <= Math.floor(maxx / c); ix++)
      for (let iz = Math.floor(minz / c); iz <= Math.floor(maxz / c); iz++) {
        const k = this.key(ix, iz);
        const arr = this.map.get(k);
        // Most lists stay shorter than 5, and there are a million.
        if (arr?.length >= SHORT) arr.push(item);
        else { this.map.set(k, arr ? longer(arr, item) : [item]); this.lastKey = NaN; } // at() may still hold the shorter list
      }
  }
  /**
   * For something large with an outline, like the river, whose bounds hold half the city: only into the cells that it touches.
   * ring: [x, z, ...]; inside(x, z): is that in the ring? Cells in the box of an edge always count; any other is all in or all out, so its middle tells.
   */
  insertRing(item, ring, inside) {
    const c = this.cell, cell = (v) => Math.floor(v / c), edge = new Set();
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
      const ax = cell(Math.min(ring[i], ring[j])), az = cell(Math.min(ring[i + 1], ring[j + 1])), bx = cell(Math.max(ring[i], ring[j])), bz = cell(Math.max(ring[i + 1], ring[j + 1]));
      for (let ix = ax; ix <= bx; ix++) for (let iz = az; iz <= bz; iz++) edge.add(this.key(ix, iz));
      x0 = Math.min(x0, ax); z0 = Math.min(z0, az); x1 = Math.max(x1, bx); z1 = Math.max(z1, bz);
    }
    for (let ix = x0; ix <= x1; ix++) for (let iz = z0; iz <= z1; iz++) {
      const x = (ix + 0.5) * c, z = (iz + 0.5) * c;
      if (edge.has(this.key(ix, iz)) || inside(x, z)) this.insert(item, x, z, x, z);
    }
  }
  /** Items whose bounds overlap the cell containing (x, z). */
  at(x, z) {
    const k = this.key(Math.floor(x / this.cell), Math.floor(z / this.cell));
    if (k !== this.lastKey) { this.last = this.map.get(k) || EMPTY; this.lastKey = k; }
    return this.last;
  }
  /** Items in all cells overlapping a square of radius r around (x, z), to read only. May contain duplicates. */
  near(x, z, r) {
    const c = this.cell, x0 = Math.floor((x - r) / c), z0 = Math.floor((z - r) / c), x1 = Math.floor((x + r) / c), z1 = Math.floor((z + r) / c);
    if (x0 === x1 && z0 === z1) return this.at(x, z);
    let out = EMPTY, own = false; // most squares touch one cell with something in it: hand out its list
    for (let ix = x0; ix <= x1; ix++)
      for (let iz = z0; iz <= z1; iz++) {
        const arr = this.map.get(this.key(ix, iz));
        if (!arr) continue;
        if (out === EMPTY) { out = arr; continue; }
        if (!own) { out = out.slice(); own = true; }
        for (let i = 0; i < arr.length; i++) out.push(arr[i]);
      }
    return out;
  }
}

/**
 * A Grid for very many small things, each only a few numbers of which the first two are x and z. All are in one long list, `data`: an object for each
 * takes several times the memory, and the browser looks at every one of them whenever it clears up, which stops the picture. at() and near() give the
 * places in `data` where the things begin.
 * Nor has a cell a list: `map` holds the last thing in it, and `next` for each thing the one after it, for the last one the first.
 */
export class Table extends Grid {
  constructor(cell, width, List = Float64Array) { super(cell); this.width = width; this.data = new List(width * 256); this.next = new Int32Array(256); this.end = 0; }
  add(...numbers) {
    const [x, z] = numbers;
    if (this.end + this.width > this.data.length) this.data = doubled(this.data);
    const n = this.end / this.width, k = this.key(Math.floor(x / this.cell), Math.floor(z / this.cell)), before = this.map.get(k) ?? n; // the first in its cell comes after itself
    if (n === this.next.length) this.next = doubled(this.next);
    this.data.set(numbers, this.end);
    this.next[n] = this.next[before]; this.next[before] = n;
    this.map.set(k, n);
    if (k === this.lastKey) this.lastKey = NaN;
    this.end += this.width;
  }
  /** Everything is in: gives back the room for more. add() still works. */
  trim() { if (this.end) { this.data = this.data.slice(0, this.end); this.next = this.next.slice(0, this.end / this.width); } }
  at(x, z) {
    const ix = Math.floor(x / this.cell), iz = Math.floor(z / this.cell), k = this.key(ix, iz);
    if (k !== this.lastKey) { this.last = this.map.has(k) ? this.collect(ix, iz, ix, iz) : EMPTY; this.lastKey = k; }
    return this.last;
  }
  near(x, z, r) {
    const c = this.cell, x0 = Math.floor((x - r) / c), z0 = Math.floor((z - r) / c), x1 = Math.floor((x + r) / c), z1 = Math.floor((z + r) / c);
    return x0 === x1 && z0 === z1 ? this.at(x, z) : this.collect(x0, z0, x1, z1);
  }
  collect(x0, z0, x1, z1) {
    const out = [];
    for (let ix = x0; ix <= x1; ix++) for (let iz = z0; iz <= z1; iz++) {
      const last = this.map.get(this.key(ix, iz));
      if (last === undefined) continue;
      let n = last;
      do { n = this.next[n]; out.push(n * this.width); } while (n !== last);
    }
    return out;
  }
}
