import { pointInRing } from '../core/geo.js';

/** dm above the ground: covers the map's footways and lanes, which lie 8 to 10 cm up. For BESIDE in features/pitches.js. */
export const OVER_PATH = 1.6;

/** `places` of playPlaces(), with what stands on `ground` (as in BESIDE, laid at OVER_PATH) as high as that. */
export const standOn = (ground, places) => places.map((place) => ({
  ...place, things: place.things.map((t) => (ground.some(([, ring]) => pointInRing(t.x, t.z, ring.flat())) ? { ...t, y: t.y + OVER_PATH / 10 } : t)),
}));

/** One outline round a surface with holes in it: at the corner nearest to each hole it goes in, round the hole and back out on its own line. */
export const withHoles = (outline, holes) => {
  const area = (ring) => ring.reduce((sum, [x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; return sum + x * v - u * z; }, 0);
  return holes.reduce((ring, hole) => {
    const round = area(ring) * area(hole) > 0 ? hole.toReversed() : hole;
    let near = { d: Infinity };
    ring.forEach(([x, z], i) => round.forEach(([u, v], j) => { const d = Math.hypot(u - x, v - z); if (d < near.d) near = { d, i, j }; }));
    return [...ring.slice(0, near.i + 1), ...round.slice(near.j), ...round.slice(0, near.j + 1), ...ring.slice(near.i)];
  }, outline);
};

/** Painted lines side by side: from a to b, each so many metres beside that (at), wide m wide. Outlines for BESIDE. */
export const linesAlong = ([ax, az], [bx, bz], at, wide) => {
  const long = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / long, nz = (bx - ax) / long;
  return at.map((d) => [[ax, az, -1], [bx, bz, -1], [bx, bz, 1], [ax, az, 1]].map(([x, z, side]) => [x + nx * (d + side * wide / 2), z + nz * (d + side * wide / 2)]));
};
