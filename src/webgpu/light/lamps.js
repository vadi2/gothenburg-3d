// The street lamps of the whole city for lamps.wgsl: a list, and a grid that says which of them reach a place.
import WGSL from './lamps.wgsl?raw';

const CELL = 16, MOST = 14, MOST_INSIDE = 10, REACH = 30; // m; lamps for one cell, those of the streets and those under ceilings (which must not take the place of the others); m
// Lit pavement under a lamp has a radiance of about 0.0002 (docs/webgpu/sky-and-film.md): albedo 0.25, 6 m below.
const POWER = 0.0002 / 0.25 * 36, COLOUR = [1.22, 0.96, 0.62]; // 3000 K, with a brightness of 1
const HEAD = 8; // numbers before the cells
/** So many lamps that move come first in the list, see vehicles.js. */
export const MOVING = 24;

export function createLamps(device) {
  const usage = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST, make = (data) => { const b = device.createBuffer({ label: 'lamps', size: Math.max(64, data.byteLength), usage }); device.queue.writeBuffer(b, 0, data); return b; };
  let grid = make(new Uint32Array(16)), list = make(new Float32Array(8 * MOVING)), of = null, version = 0, on = 0, cells = 0;

  /** heads: x, y, z of each; round: Set of those that shine to all sides; above(x, y, z): how far over the ground; from `inside` on they hang under ceilings. */
  function set({ heads, round, above, inside }) {
    const n = heads.length / 3, lamps = new Float32Array(8 * (MOVING + n)), xs = [Infinity, -Infinity], zs = [Infinity, -Infinity];
    for (let i = 0; i < n; i++) { const x = heads[3 * i], z = heads[3 * i + 2]; xs[0] = Math.min(xs[0], x); xs[1] = Math.max(xs[1], x); zs[0] = Math.min(zs[0], z); zs[1] = Math.max(zs[1], z); }
    const x0 = xs[0] - REACH, z0 = zs[0] - REACH, wide = Math.ceil((xs[1] - x0 + REACH) / CELL), high = Math.ceil((zs[1] - z0 + REACH) / CELL), near = Array.from({ length: wide * high });
    let entries = 0;
    for (let i = 0; i < n; i++) {
      const x = heads[3 * i], y = heads[3 * i + 1], z = heads[3 * i + 2], up = above(x, y, z), power = POWER * Math.min(1.6, Math.max(0.06, (up / 6) ** 2)), reach = i >= inside ? 9 : Math.min(REACH, Math.max(9, 5 * up)); // the higher it hangs, the stronger it is
      lamps.set([x, y - 0.1, z, reach, ...COLOUR.map((c) => c * power), round?.has(i) ? 0 : 1], 8 * (MOVING + i));
      for (let cz = Math.floor((z - reach - z0) / CELL); cz <= (z + reach - z0) / CELL; cz++) for (let cx = Math.floor((x - reach - x0) / CELL); cx <= (x + reach - x0) / CELL; cx++) {
        const dx = Math.max(0, x0 + cx * CELL - x, x - x0 - (cx + 1) * CELL), dz = Math.max(0, z0 + cz * CELL - z, z - z0 - (cz + 1) * CELL), d = dx * dx + dz * dz;
        if (d >= reach * reach) continue;
        (near[cz * wide + cx] ??= []).push(i, d); entries++;
      }
    }
    const all = new Uint32Array(HEAD + wide * high + entries), numbers = new Float32Array(all.buffer);
    numbers.set([on, CELL, x0, z0]); all[4] = wide; all[5] = high; cells = wide * high;
    let at = cells;
    near.forEach((own, c) => {
      if (!own) return;
      const found = []; for (let k = 0; k < own.length; k += 2) found.push([own[k], own[k + 1]]);
      const nearest = (some, most) => (some.length > most ? some.sort((a, b) => a[1] - b[1]).slice(0, most) : some);
      const pairs = [...nearest(found.filter(([i]) => i < inside), MOST), ...nearest(found.filter(([i]) => i >= inside), MOST_INSIDE)];
      all[HEAD + c] = (at << 6) | pairs.length;
      for (const [i] of pairs) all[HEAD + at++] = MOVING + i;
    });
    grid.destroy(); list.destroy();
    grid = make(all.subarray(0, HEAD + at)); list = make(lamps); version++;
  }
  return {
    /** Text for a shader, for the two buffers at these bindings. */
    wgsl: (group, binding) => `${WGSL}\n@group(${group}) @binding(${binding}) var<storage, read> lamps_u: Lamps;\n@group(${group}) @binding(${binding + 1}) var<storage, read> lamps_list: array<Lamp>;\n`,
    /** street: see set(), or nothing; now: 0..1, how bright they are (at dusk times sky_u.lamp); moving: { numbers, count }, see vehicles.js. */
    update(street, now, moving) {
      if (street && street.heads !== of) { of = street.heads; set(street); on = -1; }
      if (now !== on) device.queue.writeBuffer(grid, 0, new Float32Array([on = of ? now : 0]));
      if (!on) return;
      if (moving?.count) device.queue.writeBuffer(list, 0, moving.numbers);
      device.queue.writeBuffer(grid, 4 * 6, new Uint32Array([moving?.count ?? 0]));
    },
    get buffers() { return [grid, list]; },
    /** Changes when the buffers are new ones. */
    get version() { return version; },
    destroy() { grid.destroy(); list.destroy(); },
  };
}
