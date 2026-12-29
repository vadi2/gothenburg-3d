// Where Gnistängstunneln begins, north and south of its hill: for features/gnistang.js, which builds the mouths, and for the trees of features/outskirts.js.
// The same fronts are in pipeline/far_cuttings.py. x east, z south, in metres; off the city's photo from above of 2025.
// left, right: the ends of the front, seen from inside the hill. mouths: [from, to], m from its left end. top: its height.
// cover: the two edges of the roof before it, from the front outwards.
export const FRONTS = [
  { left: [-4270.4, 3579.3], right: [-4238, 3584.3], top: 40.5, mouths: [[6.4, 18.2], [19.4, 30.4]], colour: '#464845', rib: '#6a6c67',
    cover: [[[-4263.2, 3580], [-4258.6, 3538.6], [-4255.4, 3510], [-4253.3, 3488]], [[-4253.1, 3581.5], [-4247.8, 3538.6], [-4244.3, 3510], [-4241.1, 3488]]] },
  { left: [-4525.9, 4234.7], right: [-4557.3, 4216.9], top: 40, mouths: [[8, 19], [20.2, 30.6]], colour: '#7f867b', rib: '#a3a99c',
    cover: [[[-4533.9, 4230.9], [-4553.7, 4280], [-4563.6, 4309.3]], [[-4543.5, 4225.5], [-4566.6, 4280], [-4574.3, 4305.7]]] },
];

/** A front's own measure: s m from its left end, d m into the hill: at(s, d) is that place in the world, of(x, z) the other way round. */
export function measure({ left: [ax, az], right: [bx, bz] }) {
  const l = Math.hypot(bx - ax, bz - az), x = (bx - ax) / l, z = (bz - az) / l;
  return { wide: l, at: (s, d) => [ax + x * s - z * d, az + z * s + x * d], of: (px, pz) => [(px - ax) * x + (pz - az) * z, (pz - az) * x - (px - ax) * z] };
}

export const BACK = 13; // m from a front to where the rock has closed over the tunnel
const BEFORE = 3;       // m before it, where no tree stands either
/** Does the concrete of a front stand here, or its roof lie here? The city's list has trees there, which grow on the rock above. */
export const atFront = (x, z) => FRONTS.some((front) => { const { wide, of } = measure(front), [s, d] = of(x, z); return s > 0 && s < wide && d > -BEFORE && d < BACK; });
