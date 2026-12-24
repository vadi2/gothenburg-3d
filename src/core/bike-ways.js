// Is something in the way of bikes? For everything that puts a post, mast or sign into the city.
const isWay = (s) => s.cls === 'cycleway' || s.cls === 'path';

/** Is x,z on a cycle path, or less than `by` metres beside it? A lamp or sign right at the edge would catch a handlebar. */
export function onBikeWay(ctx, x, z, by = 0.35) {
  const r = ctx.nearestRoad(x, z, 5, isWay);
  return !!r && r.dist < r.seg.width / 2 + by;
}
