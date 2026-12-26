// The streets near the eye as short straight pieces in a grid, for snow.wgsl: where wheels and feet have gone over the snow. Each pixel of the ground
// works out how far it is from the middle of the streets that pass it, so the ruts are sharp however near one stands. Made anew every 64 m.
import { roadWidth } from '../../core/road-width.js';

const SPAN = 512, CELL = 8, WIDE = SPAN / CELL, AGAIN = 64, BUCKET = 128; // m; cells each way; m the eye moves before it is made anew; m, for finding what is near
const PIECES = 12000, ENTRIES = 90000, MOST = 63 /* the most that snow.wgsl can read, `cell & 63` */, LONGEST = 10, BESIDE = 4; // m of pavement beside a street that are trodden
const HEAD = 4;
/** 1: wheels, 2: feet, 3: bikes, 4: tram rails. 0: nothing of its own. */
const kindOf = (s) => (s.t === 'rail' ? (s.c === 'tram' ? 4 : 0) : s.c === 'footway' || s.c === 'path' || s.c === 'pedestrian' || s.c === 'steps' ? 2 : s.c === 'cycleway' ? 3 : 1);

export function createTracks(device) {
  const usage = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST;
  const cells = device.createBuffer({ label: 'snow cells', size: 4 * (HEAD + WIDE * WIDE + ENTRIES), usage }), pieces = device.createBuffer({ label: 'snow pieces', size: 32 * PIECES, usage });
  const numbers = new Float32Array(8 * PIECES), all = new Uint32Array(HEAD + WIDE * WIDE + ENTRIES), head = new Float32Array(all.buffer, 0, HEAD);
  const first = new Int32Array(WIDE * WIDE), next = new Int32Array(ENTRIES), item = new Int32Array(ENTRIES), many = new Uint8Array(WIDE * WIDE);
  let of = null, buckets = null, met = null, question = 0, x0 = Infinity, z0 = Infinity;
  device.queue.writeBuffer(cells, 0, new Float32Array([1e9, 1e9, CELL, 0]));

  /** Once for the city: which streets pass each square of 128 m. */
  function sort(segments) {
    buckets = new Map(); met = new Int32Array(segments.length);
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i], p = s.p;
      if (s.tu || !kindOf(s)) continue;
      let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
      for (let k = 0; k < p.length; k += 2) { const x = p[k] / 10, z = -p[k + 1] / 10; a = Math.min(a, x); b = Math.min(b, z); c = Math.max(c, x); d = Math.max(d, z); }
      for (let u = Math.floor(a / BUCKET); u <= Math.floor(c / BUCKET); u++) for (let v = Math.floor(b / BUCKET); v <= Math.floor(d / BUCKET); v++) {
        const key = u * 4096 + v; let list = buckets.get(key); if (!list) buckets.set(key, list = []); list.push(i);
      }
    }
  }

  function build({ segments, heightAt }) {
    question++;
    let n = 0, entries = 0, street = 0;
    first.fill(0); many.fill(0);
    // wheels first, then tram rails, feet and bikes: a full cell keeps what matters most
    for (const wanted of [1, 4, 2, 3]) {
      for (let u = Math.floor(x0 / BUCKET); u <= Math.floor((x0 + SPAN) / BUCKET); u++) for (let v = Math.floor(z0 / BUCKET); v <= Math.floor((z0 + SPAN) / BUCKET); v++) {
        for (const i of buckets.get(u * 4096 + v) ?? []) {
          const s = segments[i], kind = kindOf(s), p = s.p;
          if (kind !== wanted || met[i] === question) continue;
          met[i] = question; street++;
          const half = kind === 4 ? 1.4 : roadWidth(s) / 2, reach = half + (kind === 1 ? BESIDE : 0.6), y = s.br ? 1e4 : undefined;
          for (let k = 0; k + 3 < p.length && n < PIECES; k += 2) {
            const ax = p[k] / 10, az = -p[k + 1] / 10, bx = p[k + 2] / 10, bz = -p[k + 3] / 10;
            if (Math.max(ax, bx) < x0 - reach || Math.min(ax, bx) > x0 + SPAN + reach || Math.max(az, bz) < z0 - reach || Math.min(az, bz) > z0 + SPAN + reach) continue;
            const parts = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / LONGEST));
            for (let j = 0; j < parts && n < PIECES; j++) {
              const cx = ax + ((bx - ax) * j) / parts, cz = az + ((bz - az) * j) / parts, dx = ax + ((bx - ax) * (j + 1)) / parts, dz = az + ((bz - az) * (j + 1)) / parts;
              const u0 = Math.max(0, Math.floor((Math.min(cx, dx) - reach - x0) / CELL)), u1 = Math.min(WIDE - 1, Math.floor((Math.max(cx, dx) + reach - x0) / CELL));
              const v0 = Math.max(0, Math.floor((Math.min(cz, dz) - reach - z0) / CELL)), v1 = Math.min(WIDE - 1, Math.floor((Math.max(cz, dz) + reach - z0) / CELL));
              if (u0 > u1 || v0 > v1) continue;
              const end = (k === 0 && j === 0 ? 8 : 0) + (k + 4 === p.length && j === parts - 1 ? 16 : 0); // where the street begins or ends
              numbers.set([cx, cz, dx, dz, heightAt(cx, cz, y), heightAt(dx, dz, y), half, kind + end + 32 * street], 8 * n);
              const ex = dx - cx, ez = dz - cz, l2 = ex * ex + ez * ez || 1, far = reach + CELL * 0.71;
              for (let w = v0; w <= v1; w++) for (let q = u0; q <= u1; q++) {
                const c = w * WIDE + q, mx = x0 + (q + 0.5) * CELL - cx, mz = z0 + (w + 0.5) * CELL - cz, t = Math.max(0, Math.min(1, (mx * ex + mz * ez) / l2));
                if (many[c] >= MOST || entries >= ENTRIES || (mx - t * ex) ** 2 + (mz - t * ez) ** 2 > far * far) continue;
                item[entries] = n; next[entries] = first[c]; first[c] = ++entries; many[c]++;
              }
              n++;
            }
          }
        }
      }
    }
    let at = WIDE * WIDE;
    for (let c = 0; c < WIDE * WIDE; c++) {
      all[HEAD + c] = (at << 6) | many[c];
      for (let e = first[c]; e; e = next[e - 1]) all[HEAD + at++] = item[e - 1];
    }
    head.set([x0, z0, CELL, WIDE]);
    device.queue.writeBuffer(cells, 0, all, 0, HEAD + at);
    if (n) device.queue.writeBuffer(pieces, 0, numbers, 0, 8 * n);
    return n;
  }

  return {
    buffers: [cells, pieces],
    /** ground: { segments, heightAt } of state.js, or null. */
    update(ground, camera) {
      if (!ground) return;
      if (of !== ground.segments) { of = ground.segments; sort(of); x0 = Infinity; }
      // round what is looked at: from high up that is far from the eye
      const at = camera.position, e = camera.matrixWorld.elements, ahead = Math.min(220, Math.max(0, at.y - ground.heightAt(at.x, at.z)) * 1.5) / (Math.hypot(e[8], e[10]) || 1);
      const x = at.x - e[8] * ahead, z = at.z - e[10] * ahead;
      if (Math.abs(x - x0 - SPAN / 2) < AGAIN && Math.abs(z - z0 - SPAN / 2) < AGAIN) return;
      x0 = Math.round(x / AGAIN) * AGAIN - SPAN / 2; z0 = Math.round(z / AGAIN) * AGAIN - SPAN / 2;
      const t = performance.now();
      this.count = build(ground); this.took = performance.now() - t;
    },
    count: 0, took: 0,
    destroy() { cells.destroy(); pieces.destroy(); },
  };
}
