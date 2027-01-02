// The roof over the skating oval in Ruddalen (T60): it slopes up from all sides, over a band of panes the middle stands higher, with a strip of light along its ridge.
// Places off the city's aerial photo of 2025 (CC0); the heights are a guess, from the shadow the band throws. ../features/ruddalen-hall.js draws it and what is under it.
import { pointInRing } from '../core/geo.js';

/** `ring`: the foot of the band, `ridge`: the strip of light, from north to south; [x, z]. m: `up` from the edge to the foot of the band, `band`, `over` from there to the ridge; `half` the width of the strip. */
const CROWNS = [{ ring: [[-3465.4, 4929.6], [-3461.3, 4918.5], [-3449.6, 4908.3], [-3437.1, 4908.3], [-3425.4, 4920.0], [-3422.2, 4932.5], [-3426.6, 5048.6], [-3431.8, 5060.8], [-3441.2, 5067.2], [-3456.9, 5066.7], [-3466.0, 5058.5], [-3469.8, 5046.2]],
  ridge: [[-3444.1, 4930.2], [-3448.2, 5048.6]], up: 2.4, band: 1.8, over: 2.2, half: 1.2 }];

/** Twice the area inside [x, y, z] corners, below 0 the other way round. */
const area = (ring) => ring.reduce((sum, [x, , z], i) => { const [p, , q] = ring[(i + 1) % ring.length]; return sum + x * q - p * z; }, 0);

/** The one on the open roof with this outline [x, z, x, z, ...], if any. */
export const crownOf = (o) => CROWNS.find(({ ridge: [[x, z]] }) => pointInRing(x, z, o));

/** Every face of it, for a roof whose edge is at y: tri(corners, normal, 'sheet' | 'band' | 'light'). */
export function crownFaces(THREE, { ring, ridge, up, band, over, half }, o, y, tri) {
  const edge = Array.from({ length: o.length / 2 }, (_, i) => [o[2 * i], y, o[2 * i + 1]]), foot = ring.map(([x, z]) => [x, y + up, z]);
  if (area(edge) * area(foot) < 0) edge.reverse();
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  /** Of a face that looks up. */
  const face = (p, q, r, what) => {
    const n = a.fromArray(q).sub(b.fromArray(p)).cross(b.fromArray(r).sub(new THREE.Vector3(...p))).normalize();
    tri([p, q, r], (n.y < 0 ? n.negate() : n).toArray(), what);
  };
  // The slope outside the band: round both outlines at once, always over the shorter of the two next lines, so that no fold runs across it
  const far = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2]), from = edge.reduce((best, p, i) => (far(p, foot[0]) < far(edge[best], foot[0]) ? i : best), 0);
  const outer = (i) => edge[(from + i) % edge.length], inner = (i) => foot[i % foot.length];
  for (let i = 0, k = 0; i < edge.length || k < foot.length;) {
    const ahead = area([outer(i), outer(i + 1), inner(k)]) * area(edge) > 0;   // not where the edge has a notch
    if (k === foot.length || (i < edge.length && ahead && far(outer(i + 1), inner(k)) < far(outer(i), inner(k + 1)))) face(outer(i), outer(++i), inner(k), 'sheet');
    else face(outer(i), inner(k + 1), inner(k++), 'sheet');
  }

  const top = y + up + band, ends = ridge.map(([x, z]) => [x, top + over, z]), middle = (ends[0][2] + ends[1][2]) / 2;
  const side = (p, d) => [p[0] + d, p[1], p[2]], near = ([x, z]) => { const k = z < middle ? 0 : 1, e = ends[k]; return [k, x < e[0] ? -half : half]; }; // the end and the side of the strip that a corner of the ring looks at
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], [[x0, z0], [x1, z1]] = [a, b], long = Math.hypot(x1 - x0, z1 - z0), out = [(z1 - z0) / long, 0, (x0 - x1) / long];
    const p = [x0, top, z0], q = [x1, top, z1], [[k, d], [l, e]] = [near(a), near(b)];
    tri([[x0, y + up, z0], [x1, y + up, z1], q], out, 'band'); tri([[x0, y + up, z0], q, p], out, 'band');
    face(p, q, side(ends[k], d), 'sheet');
    if (k !== l || d !== e) face(q, side(ends[l], e), side(ends[k], d), 'sheet');
  });
  // The strip of light, with no sheet under it: two panes that lean on each other
  const [n, s] = ends, lift = (p) => [p[0], p[1] + 0.7, p[2]];
  for (const d of [-half, half]) { face(side(n, d), side(s, d), lift(s), 'light'); face(side(n, d), lift(s), lift(n), 'light'); }
  tri([side(n, -half), side(n, half), lift(n)], [0, 0, -1], 'light'); tri([side(s, -half), side(s, half), lift(s)], [0, 0, 1], 'light');
}
