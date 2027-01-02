// Makes thin things solid for the bike: tree trunks, lamps, benches, bollards, bins, signs, tram masts, bike racks.
// Features list what they have drawn with ctx.posts.push({ kind, items: [{ x, z, rot }], parts }), at any time.
//   parts: [[ax, az, bx, bz, r], ...] is the footprint in the model's own metres (front towards +z): bars of
//   half thickness r from a to b, or round posts where a = b. It may also be a function of the item.
//   away: (x, z) => true while the thing that stands there has been put away, like café tables at night.
//   foot: (ctx, x, z) => height of what the thing stands on, if that is not ctx.heightAt: see core/street-height.js.
//   onDeck: true for things on a viaduct: they stand at their own height, item.y, and the street below stays free.
// This file indexes the lists and registers ctx.postAt(x, z, r, dx, dz, y), which src/bike/bike.js asks every
// step: what does a disc of radius r at x,z touch while moving towards (dx, dz), at height y?
// Without dx and dz: does anything stand there, whichever way one moves? For those who look for a free spot.
// Posts are kept out of ctx.blockedAt on purpose: a lamp must not pull in the camera or count as a wall.
import { streetY } from '../core/street-height.js';

const CELL = 8;                           // hashed grid of 8 m cells
export const MARGIN = 0.8;                // m; the largest disc that may be asked about
const HEADROOM = 2.5;                     // m; a bike this far above or below passes, e.g. on a bridge
const SQUARES = 2 ** 24;                  // hashed square metres, one bit each (2 MB): does anything stand near?
const FIELDS = 2 ** 17;                   // hashed 8 m cells, 32 bits each (512 kB): which lists have anything there?
const SLICE = 8192;                       // bars per step
export const TRUNK = [0.24, 0.16, 0.2];          // m, per species, as drawn by trees.js; t.slim: this share of it

export default {
  name: 'posts',
  order: 1, // only registers an updater; the lists arrive after boot
  init(ctx) {
    const lists = [], ms = (ctx.stats.postsMs = {});
    const near = new Uint8Array(SQUARES / 8); // of all lists together, so that asking about an empty spot costs next to nothing
    const which = new Uint32Array(FIELDS); // bit n: list n, n + 32, ... has something near this cell
    let trees = false, docks = false, taken = 0, work = null, spent = 0;
    // False while postAt does not know all of them yet. Worked out when asked: a list may have come earlier in the same frame, and who starts then would build into it.
    Object.defineProperty(ctx, 'postsIndexed', { get: () => !work && taken === ctx.posts.length && trees === !!ctx.trees && docks === !!ctx.bikeShare });
    ctx.onUpdate(() => {
      if (!trees && ctx.trees) { trees = true; ctx.posts.push({ kind: 'tree', foot: streetY, items: ctx.trees.list, parts: (t) => t.crown ? [] : [[0, 0, 0, 0, TRUNK[t.sp] * t.s * (t.slim ?? 1)]] }); }
      if (!docks && ctx.bikeShare) { docks = true; ctx.posts.push(dockRows(ctx.bikeShare)); }
      if (ctx.postsIndexed) return;
      const { kind, items, parts, onDeck, away, foot } = ctx.posts[work ? taken - 1 : taken++]; // one list at a time
      work ??= index(kind, items, parts, near, which, 1 << (lists.length & 31));
      let step;
      const t0 = performance.now(), finished = ctx.spare(() => (step = work.next()).done);
      spent += performance.now() - t0;
      if (!finished) return;
      if (step.value) lists.push(Object.assign(step.value, { // none: it failed in an earlier turn. The others don't wait for it
        height: onDeck ? nearestHeight(items) : foot ? (x, z) => foot(ctx, x, z) : ctx.heightAt, away }));
      ms[kind] = Math.round(spent); // set only now: others wait for it
      work = null; spent = 0;
    });

    ctx.postAt = (x, z, r, dx, dz, y) => {
      const q = squareOf(Math.floor(x), Math.floor(z));
      if (!(near[q >> 3] & (1 << (q & 7)))) return null;
      const some = which[fieldOf(Math.floor(x / CELL), Math.floor(z / CELL))];
      for (let n = 0; n < lists.length; n++) {
        if (!(some & (1 << (n & 31)))) continue; // of some 60 lists, few have anything here
        const touching = lists[n], hit = touching(x, z, r, dx, dz, touching.away);
        if (hit && (y === undefined || Math.abs(touching.height(hit.x, hit.z) - y) < HEADROOM)) return hit;
      }
      return null;
    };
  },
};

// Blocks of 16 m stay together, 32 bytes each: whoever asks about one spot asks about the next one too.
const squareOf = (ix, iz) => ((Math.imul(ix >> 4, 73856093) ^ Math.imul(iz >> 4, 19349663)) & (SQUARES / 256 - 1)) << 8 | (ix & 15) << 4 | (iz & 15);
const fieldOf = (ix, iz) => (Math.imul(ix, 73856093) ^ Math.imul(iz, 19349663)) & (FIELDS - 1);

/** The height of whichever item stands nearest. For the few things that are not on the ground, and asked on touch only. */
const nearestHeight = (items) => (x, z) => {
  let best = Infinity, y = 0;
  for (const it of items) { const d = (it.x - x) ** 2 + (it.z - z) ** 2; if (d < best) { best = d; y = it.y; } }
  return y;
};

/** Bike-share stations: the docks with their bikes are one long block, front towards the street, with a sign at one end. */
export function dockRows({ stations, halfLen }) {
  const row = halfLen - 1.05;
  return {
    kind: 'dock',
    shade: stations.flatMap((s) => s.shade), // the block is too coarse for sky-contact.js
    items: stations.map((s) => ({ x: s.x, z: s.z, rot: s.facing, k: Math.sin(s.heading - s.facing) })), // k: ±1, which end has the sign
    parts: ({ k }) => [[(0.3 - row) * k, -0.4, (0.3 + row) * k, -0.4, 0.5], [(0.3 - row) * k, 0.4, (0.3 + row) * k, 0.4, 0.5], [(0.3 - halfLen) * k, -0.65, (0.3 - halfLen) * k, -0.35, 0.1]],
  };
}

/** Counting sort into flat arrays: 117,000 trees in about 40 ms, in slices, and without keeping an object each. */
function* index(kind, items, parts, near, which, bit) {
  const bars = []; // ax, az, bx, bz, r
  let turn = 0;
  for (const it of items) {
    if (++turn % SLICE === 0) yield;
    const s = Math.sin(it.rot || 0), c = Math.cos(it.rot || 0);
    for (const [ax, az, bx, bz, r] of typeof parts === 'function' ? parts(it) : parts) {
      bars.push(it.x + ax * c + az * s, it.z - ax * s + az * c, it.x + bx * c + bz * s, it.z - bx * s + bz * c, r);
    }
  }
  const n = bars.length / 5, size = 2 ** Math.ceil(Math.log2(Math.max(64, 2 * n))); // so that few places share a list with others far away
  const cellOf = (ix, iz) => (Math.imul(ix, 73856093) ^ Math.imul(iz, 19349663)) & (size - 1);
  const eachCell = (i, fn) => { // every cell from which a disc could touch bar i
    const [ax, az, bx, bz, r] = [bars[i], bars[i + 1], bars[i + 2], bars[i + 3], bars[i + 4] + MARGIN];
    const x1 = Math.floor((Math.max(ax, bx) + r) / CELL), z1 = Math.floor((Math.max(az, bz) + r) / CELL);
    for (let ix = Math.floor((Math.min(ax, bx) - r) / CELL); ix <= x1; ix++) {
      for (let iz = Math.floor((Math.min(az, bz) - r) / CELL); iz <= z1; iz++) fn(cellOf(ix, iz), ix, iz);
    }
  };
  for (let i = 0; i < 5 * n; i += 5) { // every square metre from which a disc could touch bar i
    if (i % (5 * SLICE) === 0) yield;
    const ax = bars[i], az = bars[i + 1], bx = bars[i + 2], bz = bars[i + 3], r = bars[i + 4] + MARGIN + 0.01; // the grid below holds rounded numbers
    const x1 = Math.floor(Math.max(ax, bx) + r), z1 = Math.floor(Math.max(az, bz) + r);
    for (let ix = Math.floor(Math.min(ax, bx) - r); ix <= x1; ix++) {
      for (let iz = Math.floor(Math.min(az, bz) - r); iz <= z1; iz++) { const q = squareOf(ix, iz); near[q >> 3] |= 1 << (q & 7); }
    }
  }
  const start = new Uint32Array(size + 1);
  for (let i = 0; i < 5 * n; i += 5) { if (i % (5 * SLICE) === 0) yield; eachCell(i, (c, ix, iz) => { start[c]++; which[fieldOf(ix, iz)] |= bit; }); }
  for (let c = 0, sum = 0; c <= size; c++) start[c] = sum += start[c]; // where each cell ends; filled from behind, so that it says in the end where the cell begins
  const flat = Float32Array.from(bars), list = new Uint32Array(start[size]); // each bar once, and per cell the places of its bars in there
  for (let i = 5 * (n - 1); i >= 0; i -= 5) { if (i % (5 * SLICE) === 0) yield; eachCell(i, (c) => { list[--start[c]] = i; }); }
  bars.length = 0; // or the function below would keep all of it

  return (x, z, r, dx, dz, away) => {
    const c = cellOf(Math.floor(x / CELL), Math.floor(z / CELL));
    for (let k = start[c]; k < start[c + 1]; k++) {
      const i = list[k], ax = flat[i], az = flat[i + 1], ux = flat[i + 2] - ax, uz = flat[i + 3] - az, reach = r + flat[i + 4];
      const t = ux || uz ? Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))) : 0;
      const px = ax + ux * t - x, pz = az + uz * t - z; // from the disc to the nearest point of the bar
      if (px * px + pz * pz < reach * reach && (dx === undefined || px * dx + pz * dz > 0) && !away?.(x + px, z + pz)) return { kind, x: x + px, z: z + pz, r: flat[i + 4] };
    }
    return null;
  };
}
