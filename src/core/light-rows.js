// Long lists of small things (300,000 hedges, 200,000 trees) that stay as long as the city does. In a plain object every number with a fraction is an object of its own to the browser, which looks at
// all of them whenever it clears up its memory, and that stops the picture. Here each thing is one tiny object, and its numbers are in columns shared by the whole list, which it need not look at.
// They are read as before: row.x, const { x, z } = row. What is written to a row is its own from then on. Only a copy, { ...row }, has just what was written: use row.toJSON().

const SELDOM = 8, SOME = 5000; // a property that fewer than one in so many have is their own; so many rows at a time
const EMPTY = -(2 ** 31);
const own = (row, key, value) => Object.defineProperty(row, key, { value, writable: true, enumerable: true, configurable: true });

/** Generator, pauses often. columns: { key, parts?, has(i), next(i) }: next is called once, in order, for each row that has(i). With `parts` the numbers are whole ones, and the row's is a `parts`th of it. many: how many rows have it. */
export function* lightRows(n, columns) {
  class Row { constructor(i) { this._row = i; } }
  const rows = new Array(n), keys = columns.map((c) => c.key);
  for (let i = 0; i < n; i++) { rows[i] = new Row(i); if (i % SOME === SOME - 1) yield; }
  for (const { key, parts, number, many, has, next } of columns) {
    if (many * SELDOM < n) {
      for (let i = 0; i < n; i++) { if (has(i)) rows[i][key] = parts ? next(i) / parts : next(i); if (i % SOME === SOME - 1) yield; }
      continue;
    }
    const all = parts ? new Int32Array(n).fill(EMPTY) : number ? new Float64Array(n).fill(NaN) : new Array(n).fill(undefined);
    for (let i = 0; i < n; i++) { if (has(i)) all[i] = next(i); if (i % SOME === SOME - 1) yield; }
    Object.defineProperty(Row.prototype, key, {
      get: parts ? function () { const v = all[this._row]; return v === EMPTY ? undefined : v / parts; } : number ? function () { const v = all[this._row]; return v === v ? v : undefined; } : function () { return all[this._row]; },
      set(value) { own(this, key, value); },
    });
  }
  /** A plain object like it. */
  Object.defineProperty(Row.prototype, 'toJSON', { value() { const o = { ...this }; delete o._row; for (const k of keys) if (this[k] !== undefined) o[k] = this[k]; return o; } });
  return rows;
}

/** A class of light rows that are made one at a time: const Piece = lightClass('x', 'z'), p = new Piece(1.5, 2). These numbers are in the shared column, whatever else is written to p is its own. */
export function lightClass(...keys) {
  const wide = keys.length;
  let all = new Float64Array(1024 * wide), n = 0;
  class Row {
    constructor(...numbers) {
      if (n + wide > all.length) { const more = new Float64Array(2 * all.length); more.set(all); all = more; }
      all.set(numbers, n);
      this._row = n; n += wide;
    }
  }
  keys.forEach((key, k) => Object.defineProperty(Row.prototype, key, {
    get() { return all[this._row + k]; },
    set(value) { own(this, key, value); },
  }));
  return Row;
}

/** Generator: the same list as light rows. without: names of properties nobody needs any more. */
export function* lighten(list, without = []) {
  const columns = new Map();
  for (let i = 0; i < list.length; i++) {
    for (const key in list[i]) {
      const v = list[i][key];
      if (v === undefined || without.includes(key)) continue;
      let c = columns.get(key);
      if (!c) columns.set(key, (c = { key, number: true, many: 0, has: (k) => list[k][key] !== undefined, next: (k) => list[k][key] }));
      c.many++; c.number &&= typeof v === 'number';
    }
    if (i % SOME === SOME - 1) yield;
  }
  return yield* lightRows(list.length, [...columns.values()]);
}
