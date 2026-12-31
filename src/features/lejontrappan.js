// Lejontrappan at Brunnsparken: what the wheels, the ground and the map have to know of the stair and the low quay. They are drawn by landmarks-river.js (src/landmarks/lion-steps.js),
// the lions by landmarks-city.js; low-water.js cuts the ground open, bridges.js leaves out the walls along the shore.
import { BINS, BOLLARDS, WALLS, depthAt, lampOffRailing, world } from '../landmarks/lion-steps.js';

export default {
  name: 'lejontrappan',
  order: 9.5, // before the streets and what stands on them
  async init(ctx) {
    const { points } = await ctx.load('furniture');
    if (points.waste_basket) points.waste_basket = off(points.waste_basket); // drawn down on the quay
    lampOffRailing(points.street_lamp);
    ctx.addPassRule((x, z, c) => c.kind === 'water' && depthAt(x, z) !== null); // the quay reaches out over the water of the map
    ctx.posts.push({ kind: 'fence', items: WALLS.map(([ax, az, bx, bz]) => ({ x: (ax + bx) / 2, z: (az + bz) / 2, half: [(bx - ax) / 2, (bz - az) / 2] })), shade: [], parts: ({ half: [x, z] }) => [[-x, -z, x, z, 0.12]] });
    for (const [kind, spots, r] of [['bin', BINS, 0.25], ['bollard', BOLLARDS, 0.14]]) ctx.posts.push({ kind, items: spots.map(([u, v]) => { const [x, z] = world(u, v); return { x, z, rot: 0 }; }), shade: [], parts: [[0, 0, 0, 0, r]] });
    let lowered = false; // from the first frame on, when all has been laid on the ground of the map
    ctx.onUpdate(() => {
      if (lowered) return;
      lowered = true;
      ctx.raiseGround((x, z, h) => h - (depthAt(x, z) ?? 0), { minx: 40, minz: 46, maxx: 66, maxz: 84 });
      const sunk = ctx.sunkAt; // how far a square lies below the ground of the map, which is cut open here
      if (sunk) ctx.sunkAt = (x, z) => (depthAt(x, z) === null ? sunk(x, z) : 0);
    });
  },
};

/** Points [east, north, ...] in decimetres, without those in the sunk place. */
function off(flat) {
  const out = [];
  for (let i = 0; i + 1 < flat.length; i += 2) if (depthAt(flat[i] / 10, -flat[i + 1] / 10) === null) out.push(flat[i], flat[i + 1]);
  return out;
}
