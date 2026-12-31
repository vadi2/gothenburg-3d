// What stands only on the playground in Trädgårdsföreningen (T46): baskets on red bent posts, swings round a hexagon, a sandpit like a flower and a dish of the same shape to stand at. After a photo and the drawings of its
// designer in J. Jacobsson's thesis (SLU 2017, looked at only); the hexagon only after its shadow on the city's aerial photo of 2021. Front towards +z, origin on the ground.
import { cyl } from '../features/street-models.js';

const DEEP = 0.5, RED = '#b8392f', BLACK = '#26292b', IRON = '#2c3a35', CONCRETE = '#a9a59b', SAND = '#b9a57c', CHAIN = '#6f777c';

const tube = (T, points, r, n = 12, round = 8) => new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))), n, r, round);
const bar = (T, a, b, r, round = 6) => new T.TubeGeometry(new T.LineCurve3(new T.Vector3(...a), new T.Vector3(...b)), 1, r, round);
const around = (n, make) => Array.from({ length: n }, (_, i) => make((i / n) * 2 * Math.PI, i));

/** One post, bent over like a cane, and a basket hung from its end by four ropes. */
function cane(T) {
  const reach = 1.55, high = 3.1, seat = 0.62, r = 0.52;
  return [
    [tube(T, [[0, -DEEP, -reach], [0, 1, -reach], [0, 1.9, -reach + 0.12], [0, 2.7, -reach + 0.62], [0, high, -reach + 1.25], [0, high, 0.08]], 0.085, 22, 10), RED],
    [new T.TorusGeometry(r, 0.07, 8, 22).rotateX(Math.PI / 2).translate(0, seat, 0), RED],
    [new T.SphereGeometry(r, 16, 6, 0, 2 * Math.PI, Math.PI / 2, Math.PI / 2).scale(1, 0.55, 1).translate(0, seat, 0), BLACK],
    [new T.CircleGeometry(r, 18).rotateX(-Math.PI / 2).translate(0, seat - 0.12, 0), BLACK],
    [bar(T, [0, high, 0], [0, high - 0.35, 0], 0.03), CHAIN],
    ...around(4, (a) => [bar(T, [0, high - 0.35, 0], [r * Math.cos(a + 0.785), seat, r * Math.sin(a + 0.785)], 0.02), BLACK]),
  ];
}

const HEX = 2.5; // m from its middle to a post
/** Six posts, six bars between them, and a seat under each. */
function hexagon(T, _, luck) {
  const high = 2.35, post = (i) => { const a = (i * Math.PI) / 3; return [HEX * Math.cos(a), HEX * Math.sin(a)]; };
  return around(6, (_a, i) => {
    const [ax, az] = post(i), [bx, bz] = post(i + 1), x = (ax + bx) / 2, z = (az + bz) / 2, l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, sway = 0.12 * Math.sin(i * 2.4 + luck * 6), y = 0.48;
    const seat = [x + (x / HEX) * sway, z + (z / HEX) * sway];
    return [
      [bar(T, [ax, -DEEP, az], [ax, high + 0.05, az], 0.055, 8), IRON], [bar(T, [ax, high, az], [bx, high, bz], 0.045, 8), IRON],
      ...[-0.22, 0.22].map((s) => [bar(T, [x + ux * s, high, z + uz * s], [seat[0] + ux * s, y, seat[1] + uz * s], 0.01, 4), CHAIN]),
      [bar(T, [seat[0] - ux * 0.24, y, seat[1] - uz * 0.24], [seat[0] + ux * 0.24, y, seat[1] + uz * 0.24], 0.055, 6), BLACK],
    ];
  }).flat();
}

/** The outline of a flower with six petals, r from its middle to where two of them meet. */
const petals = (T, r, deep) => { const s = new T.Shape(); for (let i = 0; i <= 72; i++) { const a = (i / 72) * 2 * Math.PI, d = r + deep * Math.abs(Math.sin(3 * a)); s[i ? 'lineTo' : 'moveTo'](d * Math.cos(a), d * Math.sin(a)); } return s; };
/** A rim of that shape, thick outwards, from y to y + high. */
const rim = (T, r, deep, thick, y, high) => { const s = petals(T, r + thick, deep); s.holes.push(petals(T, r, deep)); return new T.ExtrudeGeometry(s, { depth: high, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y, 0); };
const filled = (T, r, deep, y) => new T.ShapeGeometry(petals(T, r, deep)).rotateX(-Math.PI / 2).translate(0, y, 0);

const flower = (T) => [[rim(T, 0.75, 0.4, 0.14, -DEEP, 0.3 + DEEP), CONCRETE], [filled(T, 0.78, 0.4, 0.2), SAND]];
const dish = (T, _, luck) => { const y = luck > 0.5 ? 0.75 : 0.55; return [[cyl(T, 0.25, 0.25, y + DEEP, 14, 0, (y - DEEP) / 2, 0), IRON], [filled(T, 0.4, 0.26, y - 0.02).rotateX(Math.PI).translate(0, 2 * y - 0.04, 0), IRON], [rim(T, 0.4, 0.26, 0.03, y - 0.02, 0.12), IRON], [filled(T, 0.41, 0.26, y + 0.05), SAND]]; };

/** Added to SORTS in play-models.js. */
export const GARDEN_SORTS = {
  cane: { make: cane, bars: [[0, -1.6, 0, -1.5, 0.12], [0, 0, 0, 0, 0.6]] },
  hexagon: { make: hexagon, bars: Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3, x = HEX * Math.cos(a), z = HEX * Math.sin(a); return [x, z, x, z, 0.09]; }) },
  flower: { make: flower, bars: [[0, 0, 0, 0, 1.2]] },
  dish: { make: dish, bars: [[0, 0, 0, 0, 0.5]] },
};
