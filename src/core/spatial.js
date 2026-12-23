// Uniform grid spatial index used for collision, nearest-road lookup, etc.
export class Grid {
  constructor(cell = 40) {
    this.cell = cell;
    this.map = new Map();
  }
  key(ix, iz) { return ix * 16384 + iz; } // every cell its own small integer, up to 8192 cells from the middle
  insert(item, minx, minz, maxx, maxz) {
    const c = this.cell;
    for (let ix = Math.floor(minx / c); ix <= Math.floor(maxx / c); ix++)
      for (let iz = Math.floor(minz / c); iz <= Math.floor(maxz / c); iz++) {
        const k = this.key(ix, iz);
        let arr = this.map.get(k);
        if (!arr) this.map.set(k, (arr = []));
        arr.push(item);
      }
  }
  /** Items whose bounds overlap the cell containing (x, z). */
  at(x, z) {
    return this.map.get(this.key(Math.floor(x / this.cell), Math.floor(z / this.cell))) || EMPTY;
  }
  /** Items in all cells overlapping a square of radius r around (x, z), to read only. May contain duplicates. */
  near(x, z, r) {
    const c = this.cell, x1 = Math.floor((x + r) / c), z1 = Math.floor((z + r) / c);
    let out = EMPTY, own = false; // most squares touch one cell with something in it: hand out its list
    for (let ix = Math.floor((x - r) / c); ix <= x1; ix++)
      for (let iz = Math.floor((z - r) / c); iz <= z1; iz++) {
        const arr = this.map.get(this.key(ix, iz));
        if (!arr) continue;
        if (out === EMPTY) { out = arr; continue; }
        if (!own) { out = out.slice(); own = true; }
        for (let i = 0; i < arr.length; i++) out.push(arr[i]);
      }
    return out;
  }
}
const EMPTY = [];
