// The ramps up to the parking decks of Högsbohöjd, on Riksdalersgatan and on Marklandsgatan: src/features/landmarks/ draws the decks, here the ground rises at the way in, so that bikes and people get up too.
import { OUT, WAY_IN } from './landmarks/marklands-deck.js';
import { LONG, RAMP } from './landmarks/riksdaler-deck.js';

// Each: the edge of the deck where the way in is, [a, b] with the deck on the right going from a to b, and how far out the ramp begins; m.
const RAMPS = [
  { a: [-3279.2, 3854.6], b: [-3273.2, 3855.7], long: 3 },
  { a: RAMP[0], b: RAMP[1], long: LONG },
  { a: WAY_IN[0], b: WAY_IN[1], long: OUT },
];

export default {
  name: 'hogsbo-ramp',
  order: 10, // after landmarks-buildings, which raises the decks themselves in the first frame
  init(ctx) {
    if (!ctx.terraceAt) return;
    ctx.onUpdate(function raise() {
      if (raise.done) return;
      raise.done = true;
      for (const { a: A, b: B, long } of RAMPS) {
        const w = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / w, dz = (B[1] - A[1]) / w;
        const x = (A[0] + B[0]) / 2 - dz * 0.2, z = (A[1] + B[1]) / 2 + dx * 0.2;
        if (!ctx.terraceAt(x, z)) continue; // the deck was not built: the data changed
        const top = ctx.heightAt(x, z);
        const xs = [A, B].flatMap(([px]) => [px, px + dz * long]), zs = [A, B].flatMap(([, pz]) => [pz, pz - dx * long]);
        ctx.raiseGround((px, pz, h) => {
          const o = (px - A[0]) * dz - (pz - A[1]) * dx, t = (px - A[0]) * dx + (pz - A[1]) * dz;
          return o < 0 || o > long || t < 0 || t > w ? h : Math.max(h, top + ((h - top) * o) / long);
        }, { minx: Math.min(...xs), maxx: Math.max(...xs), minz: Math.min(...zs), maxz: Math.max(...zs) });
      }
    });
  },
};
