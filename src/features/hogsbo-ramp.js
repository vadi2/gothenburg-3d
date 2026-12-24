// The ramp up to the parking deck of Högsbohöjd: src/features/landmarks/hogsbo.js draws it, here the ground rises with it, so that bikes and people do too.
const A = [-3279.2, 3854.6], B = [-3273.2, 3855.7], LONG = 3; // the edge of the deck where the way in is, and how far out the ramp begins; m

export default {
  name: 'hogsbo-ramp',
  order: 10, // after landmarks-buildings, which raises the deck itself in the first frame
  init(ctx) {
    if (!ctx.terraceAt) return;
    const w = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / w, dz = (B[1] - A[1]) / w; // the deck lies to the right of the way from A to B
    ctx.onUpdate(function raise() {
      if (raise.done) return;
      raise.done = true;
      const x = (A[0] + B[0]) / 2, z = (A[1] + B[1]) / 2;
      if (!ctx.terraceAt(x - dz * 0.2, z + dx * 0.2)) return; // the deck was not built: the data changed
      const top = ctx.heightAt(x - dz * 0.2, z + dx * 0.2);
      const out = (px, pz) => (px - A[0]) * dz - (pz - A[1]) * dx, along = (px, pz) => (px - A[0]) * dx + (pz - A[1]) * dz;
      ctx.raiseGround((px, pz, h) => {
        const o = out(px, pz), t = along(px, pz);
        return o < 0 || o > LONG || t < 0 || t > w ? h : Math.max(h, top + ((h - top) * o) / LONG);
      }, { minx: A[0] - 1, maxx: B[0] + 1, minz: A[1] - LONG - 1, maxz: B[1] + 1 });
    });
  },
};
