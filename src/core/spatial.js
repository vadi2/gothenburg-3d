// Uniform grid spatial index used for collision, nearest-road lookup, etc.
export class Grid {
  constructor(cell = 40) {
    this.cell = cell;
    this.map = new Map();
  }
  key(ix, iz) { return ix * 73856093 ^ iz * 19349663; }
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
  /** Items in all cells overlapping a square of radius r around (x, z). May contain duplicates. */
  *near(x, z, r) {
    const c = this.cell;
    for (let ix = Math.floor((x - r) / c); ix <= Math.floor((x + r) / c); ix++)
      for (let iz = Math.floor((z - r) / c); iz <= Math.floor((z + r) / c); iz++) {
        const arr = this.map.get(this.key(ix, iz));
        if (arr) yield* arr;
      }
  }
}
const EMPTY = [];
