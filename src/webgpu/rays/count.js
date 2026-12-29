// For the speed test only (&bench&count): how many steps through the trees the rays of each picture take, how many triangles they are tried against, how many rays there are and how far the
// longest walk goes. Whether a slow picture had more to do, or the same and did it slower. Without it the programs stay as they are, letter for letter.
export const PASSES = ['sun', 'allRound', 'mirrors'];
const SLOTS = 64, WHAT = 4, SIZE = 4 * PASSES.length * SLOTS * WHAT; // many places for each sum: all at one would wait for each other

export function createCount(device) {
  const U = GPUBufferUsage, buffer = device.createBuffer({ label: 'rays counted', size: SIZE, usage: U.STORAGE | U.COPY_SRC | U.COPY_DST }), idle = [];
  return {
    buffer,
    /** The program of rays.wgsl with its counters, at this place. `RAYS_PASS` says which of PASSES a pipeline is. */
    wgsl(code, group, binding) {
      const put = (text, find, now) => { if (text.split(find).length !== 2) throw new Error(`rays counted: "${find}" is not there once`); return text.replace(find, () => now); };
      code = put(code, 'fn rays_walk(', 'fn rays_walked(');
      code = put(code, '  while (tg.y != 0u) {', '  rays_steps++;\n    while (tg.y != 0u) {');
      code = put(code, 'let k = triBase + at;', 'rays_tried++; let k = triBase + at;');
      return `${code}
override RAYS_PASS: u32 = 0u;
@group(${group}) @binding(${binding}) var<storage, read_write> rays_counts: array<atomic<u32>, ${SIZE / 4}>;
var<private> rays_steps: u32; var<private> rays_tried: u32;
fn rays_walk(origin: vec3f, direction: vec3f, most: f32, seed: f32, any_: bool) -> RaysFound {
  rays_steps = 0u; rays_tried = 0u; let found = rays_walked(origin, direction, most, seed, any_);
  let h = bitcast<u32>(seed); let at = ${WHAT}u * (RAYS_PASS * ${SLOTS}u + ((h ^ (h >> 7u)) % ${SLOTS}u));
  atomicAdd(&rays_counts[at], rays_steps); atomicAdd(&rays_counts[at + 1u], rays_tried); atomicAdd(&rays_counts[at + 2u], 1u); atomicMax(&rays_counts[at + 3u], rays_steps);
  return found;
}
`;
    },
    /** What has been counted since the last time: { sun: [steps, triangles, rays, longest], allRound: ..., mirrors: ... }. Call it when the picture has been sent. */
    async take() {
      const to = idle.pop() ?? device.createBuffer({ size: SIZE, usage: U.COPY_DST | U.MAP_READ }), encoder = device.createCommandEncoder();
      encoder.copyBufferToBuffer(buffer, 0, to, 0, SIZE); encoder.clearBuffer(buffer); device.queue.submit([encoder.finish()]);
      await to.mapAsync(GPUMapMode.READ);
      const all = new Uint32Array(to.getMappedRange()), sums = Object.fromEntries(PASSES.map((name, p) => {
        const sum = [0, 0, 0, 0];
        for (let s = 0; s < SLOTS; s++) { const at = WHAT * (p * SLOTS + s); for (let k = 0; k < 3; k++) sum[k] += all[at + k]; sum[3] = Math.max(sum[3], all[at + 3]); }
        return [name, sum];
      }));
      to.unmap(); idle.push(to); return sums;
    },
    destroy() { buffer.destroy(); for (const b of idle) b.destroy(); },
  };
}
