// Bushes and hedges in places that have no feature of their own (T59, T48); yards.js draws them: on the dry strip by the railway in Mölndal, in the tubs of the precinct and on two knolls in Norra Biskopsgården, in the courts of Eriksberg, on the round lookout above Sannegården, in Lundby, at the foot of Skansberget, in Liseberg, in Trädgårdsföreningen and on the square south of Vasagatan.
import { LOOKOUT, lookoutPlants } from '../landmarks/lookout-court.js';
import { KNOLL_BUSHES } from '../yards/biskop-knolls.js';
import { TUB, TUBS } from '../yards/biskop-tubs.js';
import { COURT_HEDGES } from '../yards/eriksberg-hedges.js';
import { FJARDINGS_BUSHES } from '../yards/fjardings-play.js';
import { CREEK_PLAY_HEDGES } from '../yards/kvillebacken-play.js';
import { WALK_HEDGES } from '../yards/liseberg-beds.js';
import { RED_SHRUBS } from '../yards/lundby-wild.js';
import { FOOT_HEDGE } from '../yards/skansberget-foot.js';
import { roseGardenHedges } from '../yards/rose-garden.js';
import { SCRUB_BUSHES } from '../yards/river-scrub.js';
import { SQUARE_HEDGES } from '../yards/vasagatan-square.js';
import { thicketBushes } from '../yards/thickets.js';
import { bankShrubs, isRapids } from '../bridges/rapids-plan.js';
import { flatToXZArray } from '../core/geo.js';

export default {
  name: 'loose-bushes',
  order: 44, // after the ground, before yards.js
  async init(ctx) {
    const rapids = (await ctx.load('water')).water.find((w) => w.r && isRapids(w));
    if (rapids) (ctx.gardenHedges ??= []).push(...bankShrubs(rapids.r.map(flatToXZArray), (x, z, m) => dry(ctx, x, z, m)).map((b, i) => ({ ...b, rot: i, len: 0, kind: 'bush', under: true })));
    const clipped = [...roseGardenHedges(), ...SQUARE_HEDGES];
    ctx.posts.push({ kind: 'planting', items: clipped, shade: [], parts: ({ len, wide }) => { const r = wide / 2 - 0.1, a = Math.max(0, len / 2 - r); return [[0, -a, 0, a, r]]; } });
    (ctx.gardenHedges ??= []).push(...clipped, ...SCRUB_BUSHES, ...FOOT_HEDGE, ...WALK_HEDGES, ...COURT_HEDGES, ...CREEK_PLAY_HEDGES, ...FJARDINGS_BUSHES, ...KNOLL_BUSHES, ...RED_SHRUBS, ...thicketBushes(ctx), ...lookoutPlants(ctx.heightAt(LOOKOUT.e, -LOOKOUT.n)), ...TUBS.map(([x, z], i) => ({ x, z, rot: 0.17, len: 1.3, kind: 'shrubs', luck: (i * 0.382) % 1, h: 0.6 + 0.3 * ((i * 0.618) % 1), wide: 1.2, top: ctx.heightAt(x, z) + TUB - 0.1 })));
  },
};

/** Nothing stands, flows or leads past within m of x, z. */
function dry(ctx, x, z, m) {
  const road = ctx.nearestRoad(x, z, 8);
  return !(road && road.dist < road.seg.width / 2 + m + 0.3) && ![[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].some(([i, j]) => ctx.blockedAt(x + i, z + j) || ctx.terrain?.pavedAt(x + i, z + j) > 0.3);
}
