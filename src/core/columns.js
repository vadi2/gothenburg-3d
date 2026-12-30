// Long lists of things for a small file (baked.js): a column for every property instead of its name in every line, numbers to the millimetre, and of a column of
// whole numbers only the step from one to the next. The city's 330,000 hedges, fences and beds: 74 MB as they are, about a tenth of it like this.

import { lightRows } from './light-rows.js';

const STEP = { rot: 1e4 }, INNER = 1e4, LONG = 20; // parts of a metre or a radian that are kept: of a thing's own numbers a thousandth, of those in lists (colours, matrices) and turns a tenth of that
const plain = (v) => v !== null && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype, listed = (v) => Array.isArray(v) && v.length > LONG && v.every(plain);
function cut(v, parts) {
  if (!Number.isFinite(v)) throw new Error(`${v} cannot be kept in a file`);
  return Math.round(v * parts) / parts + 0; // + 0: no -0, which JSON does not know
}

/** v with its numbers cut to what the file keeps, what does not count left out, and nothing shared with another list. */
function inner(v) {
  if (typeof v === 'number') return cut(v, INNER);
  if (Array.isArray(v)) return v.map((w) => { if (w === undefined) throw new Error('a list with a gap cannot be kept in a file'); return inner(w); });
  if (plain(v)) return Object.fromEntries(Object.entries(v).filter(([, w]) => w !== undefined).map(([k, w]) => [k, inner(w)]));
  if (v === null || ['string', 'boolean', 'undefined'].includes(typeof v)) return v;
  throw new Error(`${v.constructor?.name ?? typeof v} cannot be kept in a file, only plain objects and lists`);
}

/** Makes a result what it would be if it came from the file: whoever works it out must get the same city. Changes the things in its lists, and fails on what a file cannot hold. */
export function* rounded(result) {
  for (const key in result) {
    const v = result[key];
    if (!listed(v)) { result[key] = plain(v) ? yield* rounded(v) : inner(v); continue; }
    for (let i = 0; i < v.length; i++) {
      for (const k in v[i]) { const w = v[i][k]; v[i][k] = typeof w === 'number' ? cut(w, STEP[k] ?? 1e3) : inner(w); }
      if (i % 20000 === 19999) yield;
    }
    yield;
  }
  return result;
}

/** What rounded() returned, as something small for JSON. */
export function pack(result) {
  if (!plain(result)) return result;
  return Object.fromEntries(Object.entries(result).map(([key, v]) => [key, listed(v) ? { list: v.length, columns: columnsOf(v) } : pack(v)]));
}

function columnsOf(list) {
  return [...new Set(list.flatMap((o) => Object.keys(o)))].map((key) => {
    const runs = [], values = []; // runs: so many without it, so many with it, so many without ...
    let has = false, run = 0;
    for (const o of list) {
      if ((o[key] !== undefined) !== has) { runs.push(run); run = 0; has = !has; }
      run++;
      if (has) values.push(o[key]);
    }
    if (has) runs.push(run);
    if (!values.every((v) => typeof v === 'number')) return { key, runs, values };
    const parts = STEP[key] ?? 1e3;
    let last = 0;
    return { key, runs, parts, steps: values.map((v) => { const n = Math.round(v * parts), d = n - last; if (Math.abs(n) >= 2 ** 31) throw new Error(`${key} ${v} is too large for a file`); last = n; return d; }) };
  });
}

/** The other way round. The things in its lists are light rows. */
export function* unpack(data) {
  if (!plain(data)) throw new Error('not what bake.mjs wrote');
  if (!data.columns) { for (const key in data) if (plain(data[key])) data[key] = yield* unpack(data[key]); return data; }
  return yield* lightRows(data.list, data.columns.map(({ key, runs, parts, steps, values }) => {
    let run = 0, left = runs[0], n = 0, last = 0;
    return {
      key, parts, many: runs.reduce((sum, r, i) => sum + (i % 2 && r), 0),
      has() { while (!left) left = runs[++run] ?? Infinity; left--; return run % 2 > 0 && run < runs.length; }, // behind the last run nothing has it
      next: () => (steps ? (last += steps[n++]) : values[n++]),
    };
  }));
}
