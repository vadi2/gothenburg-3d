// Where Gnistängstunneln begins, north and south of its hill: for features/gnistang.js, which builds the mouths, and for the motorway in features/outskirts.js, which ends there.
// The same fronts are in pipeline/far_cuttings.py. x east, z south, in metres; off the city's photo from above of 2025.
// left, right: the ends of the front for who drives in. mouths: [from, to], m from its left end. top: its height.
// cover: the two edges of the roof before it, from the front outwards.
export const FRONTS = [
  { left: [-4270.4, 3579.3], right: [-4238, 3584.3], top: 40.5, mouths: [[6.4, 18.2], [19.4, 30.4]], colour: '#464845', rib: '#6a6c67',
    cover: [[[-4263.2, 3580], [-4258.6, 3538.6], [-4255.4, 3510], [-4253.3, 3488]], [[-4253.1, 3581.5], [-4247.8, 3538.6], [-4244.3, 3510], [-4241.1, 3488]]] },
  { left: [-4525.9, 4234.7], right: [-4557.3, 4216.9], top: 40, mouths: [[8, 19], [20.2, 30.6]], colour: '#7f867b', rib: '#a3a99c',
    cover: [[[-4533.9, 4230.9], [-4553.7, 4280], [-4563.6, 4309.3]], [[-4543.5, 4225.5], [-4566.6, 4280], [-4574.3, 4305.7]]] },
];

/** A front's own measure: s m from its left end, d m into the hill. */
export function measure({ left: [ax, az], right: [bx, bz] }) {
  const l = Math.hypot(bx - ax, bz - az), x = (bx - ax) / l, z = (bz - az) / l;
  return { wide: l, at: (s, d) => [ax + x * s - z * d, az + z * s + x * d] };
}

const IN = 3, FAR = 70, BEFORE = 3; // m behind a front: there the road is out of sight, and the lines of the map are all in the tunnel; m before it, where no tree stands either
export const BACK = 13; // m from a front to where the rock has closed over the tunnel
const behind = (from, to) => (x, z) => FRONTS.some((front) => {
  const { wide, at } = measure(front), [x0, z0] = front.left, [sx, sz] = at(1, 0), [dx, dz] = at(0, 1);
  const s = (x - x0) * (sx - x0) + (z - z0) * (sz - z0), d = (x - x0) * (dx - x0) + (z - z0) * (dz - z0);
  return s > 0 && s < wide && d > from && d < to;
});
/** Is this place in the hill behind a front? The map's motorway goes on there for a little, up over the rock. */
export const inHill = behind(IN, FAR);
/** ... or where the concrete stands? The city's list has trees there, which grow on the rock above. */
export const atFront = behind(-BEFORE, BACK);
