// The footbridge that takes the path on the hill over the log flume, where its upper lift begins: the city's survey has a gap in the lift there. In reality the flume runs through a cut
// and the bridge lies level; the game's ground has no cut, so the bridge has a ramp at either end. Guesses: its height, the timber and the railing.
import { paint } from '../../core/landmark-kit.js';

const PLANK = paint('#a88f6d', 0), GAP = paint('#7d6a50', 0), TIMBER = paint('#6f5d47', 0), RAIL = paint('#8c7657', 0);
const FROM = [1528.7, 1461.2], TO = [1529.4, 1441.4]; // x, z: where the ramps begin, on the path
const HALF = 1.4, OVER = 1.5, REACH = 1.9; // m: half its width; from the water to the deck; how far the level part goes to either side of the middle of the flume
const START = 2; // m: where the railing begins, past the path that comes in from the side
const LONG = Math.hypot(TO[0] - FROM[0], TO[1] - FROM[1]), WAY = [(TO[0] - FROM[0]) / LONG, (TO[1] - FROM[1]) / LONG];
const place = (t, o) => [FROM[0] + WAY[0] * t - WAY[1] * o, FROM[1] + WAY[1] * t + WAY[0] * o]; // t m along it and o m to the right

/** `track`: the flume's; `here`: what its at() writes into. Gives back the height of the bridge at x, z, undefined beside it. */
export function addFlumeBridge(ctx, p, track, here) {
  let middle = 0, water = -Infinity;
  for (let s = 0, n = 0; s < track.length; s += 0.2) {
    const { x, y, z } = track.at(s, here).pos, u = x - FROM[0], v = z - FROM[1], t = u * WAY[0] + v * WAY[1];
    if (t < 0 || t > LONG || Math.abs(v * WAY[0] - u * WAY[1]) > HALF) continue;
    middle += (t - middle) / ++n; water = Math.max(water, y);
  }
  const deck = water + OVER, ends = [ctx.heightAt(...FROM), ctx.heightAt(...TO)], a = middle - REACH, b = middle + REACH;
  const levelAt = (t) => (t < a ? ends[0] + ((deck - ends[0]) * t) / a : t > b ? ends[1] + ((deck - ends[1]) * (LONG - t)) / (LONG - b) : deck);
  const at = (t, o, up) => { const [x, z] = place(t, o); return [x, levelAt(t) + up, z]; };
  const slab = (t0, t1, o0, o1, low, high, hex) => { // a board that follows the ramp
    const [A, B, C, D, E, F, G, H] = [[t0, o0, high], [t0, o1, high], [t1, o1, high], [t1, o0, high], [t0, o0, low], [t0, o1, low], [t1, o1, low], [t1, o0, low]].map((v) => at(...v));
    for (const [i, j, k, l] of [[A, B, C, D], [H, G, F, E], [E, F, B, A], [F, G, C, B], [G, H, D, C], [H, E, A, D]]) p.tris([...i, ...j, ...k, ...i, ...k, ...l], hex);
  };
  const parts = [[0, a], [a, b], [b, LONG]];
  for (const [t0, t1] of parts) {
    slab(t0, t1, -HALF + 0.04, HALF - 0.04, -0.09, -0.03, GAP); // seen between the planks
    for (const s of [-1, 1]) slab(t0, t1, s * HALF - 0.06, s * HALF + 0.06, -0.14, 0.05, TIMBER);
  }
  const planks = Math.round(LONG / 0.19);
  for (let i = 0; i < planks; i++) slab((i * LONG) / planks + 0.01, ((i + 1) * LONG) / planks - 0.01, -HALF, HALF, -0.05, 0, PLANK);
  const stands = [START, a / 2 + 0.5, a, b, (b + LONG - 1) / 2, LONG - 1];
  for (const s of [-1, 1]) {
    for (const t of stands) { const [x, y, z] = at(t, s * HALF, 1.1); p.limb([x, Math.min(y - 1.2, ctx.heightAt(x, z) - 0.4), z], [x, y, z], 0.07, 0.07, TIMBER, 4); }
    stands.slice(1).forEach((t, i) => { for (const up of [0.4, 0.75, 1.1]) p.limb(at(stands[i], s * HALF, up), at(t, s * HALF, up), 0.045, 0.045, RAIL, 4); });
    ctx.addCollider(Float64Array.from([[START, HALF - 0.05], [LONG - 1, HALF - 0.05], [LONG - 1, HALF + 0.1], [START, HALF + 0.1]].flatMap(([t, o]) => place(t, s * o))), 'landmark');
  }
  const over = (x, z) => { const u = x - FROM[0], v = z - FROM[1], t = u * WAY[0] + v * WAY[1]; return t < 0 || t > LONG || Math.abs(v * WAY[0] - u * WAY[1]) > HALF ? undefined : levelAt(t); };
  ctx.onUpdate(function raise() { // the path itself is laid on the ground first
    if (raise.done) return;
    raise.done = true;
    const [xs, zs] = [0, 1].map((k) => [FROM[k], TO[k]]);
    ctx.raiseGround((x, z, h) => Math.max(h, over(x, z) ?? h), { minx: Math.min(...xs) - HALF, maxx: Math.max(...xs) + HALF, minz: Math.min(...zs) - HALF, maxz: Math.max(...zs) + HALF });
  });
  return over;
}
