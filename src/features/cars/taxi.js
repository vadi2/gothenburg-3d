// A taxi: the large estate with a sign on its roof, its firm's name on the front doors, a label with the price in the rear side
// window and yellow number plates. Swedish plates for taxis are yellow; since April 2017 without the small T at the end.
// The firms are invented, see liveries.js.
import { PART as P } from '../../traffic/models.js';
import { COLOR as C } from './body.js';
import { DOOR, ROOF } from './liveries.js';

const WHITE = 0xffffff, SHELL = [0xe8e3d2, P.GLOSSY], LABEL = [0xf1e3a0, P.FIXED];
const SIGN = { z: -0.34, w: 0.3, top: 0.265, h: 0.125, l: 0.075, tip: 0.035 }; // half widths and lengths, below and at the top

export const taxi = (car) => ({
  ...car, taxi: true, H: car.H + 0.137, // with the sign
  details(k) {
    car.details(k);
    const { m, o, near, plain, strip, patch } = k, [from, to] = car.doors, { z, w, top, h, l, tip } = SIGN, y = k.roofAt(0, z) + 0.012;
    strip(o.z(from - 0.17), o.z(to + 0.17), 0.36, 0.82, [WHITE, P.SIGNED, DOOR], { n: near ? 16 : 5, k: near ? 10 : 3, out: near ? 0.003 : 0.016 });
    if (near) patch(5.18, 5.4, 0.2, 0.52, LABEL, { n: 1, k: 1, out: 0.012 });
    // The sign: two faces that lean together, closed at the ends and above, on a dark foot.
    const X = (i, j) => (i ? 1 : -1) * (j ? top : w), Z = (j) => (j ? tip : l), Y = (j) => y + j * h;
    for (const s of [1, -1]) m.grid(1, 1, (i, j) => [s * X(i, j), Y(j), z + s * Z(j)], [WHITE, P.SIGNED, ROOF]);
    m.grid(1, 1, (i, j) => [j ? top : w, Y(j), z + (i ? -1 : 1) * Z(j)], SHELL, { mirror: true });
    m.grid(1, 1, (i, j) => [X(i, 1), Y(1), z + (j ? -1 : 1) * tip], SHELL);
    if (!plain) m.box(0, y - 0.012, z, 2 * w - 0.06, 0.05, 2 * l - 0.02, C.BLACK);
  },
});
