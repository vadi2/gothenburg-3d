// Long steps from a quay down to the water, in the quay's own granite: three treads along the whole length, a low block at
// each end where the raised edge begins again, and a row of low posts at the top (docs/reference/rosenlund-canal.md).
import { STEPS, atSteps, onGangway } from '../landmarks/rosenlund-canal.js';

export { atSteps };
const BLOCK = 0.32, POST = 2.6, LOW = 0.75; // m a block is wide, m between posts, their height as part of the canal's own

/**
 * One piece of quay from a to b ([x, z], on the edge), n = away from the water, g = the street, top = the raised edge beside the steps,
 * out = m the wall stands before the edge, foot = its foot, posts: flat [x, y, z, height, ...].
 */
export function drawSteps(structure, a, b, n, { g, top, out, foot }, posts) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const at = (s, o, y) => [a[0] + t[0] * s - n[0] * o, y, a[1] + t[1] * s - n[1] * o]; // s m along, o m out over the water
  const face = (...p) => structure.quad(...p.flat(), 'granite');
  const ends = [!atSteps(...pick(at(-1, 0, 0))), !atSteps(...pick(at(l + 1, 0, 0)))], s0 = ends[0] ? BLOCK : 0, s1 = l - (ends[1] ? BLOCK : 0);
  const { treads, deep, rise } = STEPS;
  for (let k = 0; k < treads; k++) {
    const o0 = out + k * deep, o1 = o0 + deep, y = g - (k + 1) * rise, low = k === treads - 1 ? foot : y - rise;
    face(at(s0, o1, y), at(s1, o1, y), at(s1, o0, y), at(s0, o0, y));
    face(at(s0, o1, low), at(s1, o1, low), at(s1, o1, y), at(s0, o1, y));
  }
  const o = out + treads * deep + 0.04, back = -0.5;
  for (const [end, p, q] of [[ends[0], 0, BLOCK], [ends[1], l - BLOCK, l]]) if (end) {
    face(at(p, o, top), at(q, o, top), at(q, back, top), at(p, back, top));
    face(at(p, o, foot), at(q, o, foot), at(q, o, top), at(p, o, top));
    face(at(q, back, foot), at(p, back, foot), at(p, back, top), at(q, back, top));
    face(at(p, back, foot), at(p, o, foot), at(p, o, top), at(p, back, top));
    face(at(q, o, foot), at(q, back, foot), at(q, back, top), at(q, o, top));
  }
  for (let i = 0, m = Math.round(l / POST); i < m; i++) {
    const [x, y, z] = at(((i + 0.5) * l) / m, -0.25, g + 0.03);
    if (!onGangway(x, z)) posts.push(x, y, z, LOW);
  }
}
const pick = ([x, , z]) => [x, z];
