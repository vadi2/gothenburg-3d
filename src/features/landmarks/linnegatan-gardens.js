// The front gardens of Linnégatan 40 to 46, for the models of the houses. No. 40: rough granite with a coping, an iron fence on it, pillars of yellow brick under grey pyramids at the two gates. Nos. 42 to 46: low walls of
// dark brick under a course of orange bricks on edge, their pillars under steep little roofs of grey sheet. Read off photographs from the street of April 2025: heights by the people and
// cyclists beside them, the pillar in the middle of the longest wall by the camera's place. Where the walls run: yards/linnegatan-east-gardens.js. Guess: that the gates stand open. Hedges, lawns and low railings come from the city's survey.
import { paint } from '../../core/landmark-kit.js';
import { at, wall } from './facade.js';
import { edge, off } from './linne-row.js';
import { rod } from './on-wall.js';

const HALF = 0.16, DEEP = 0.5, FENCE = 0.62, PITCH = 0.15; // m: half a wall, how far it goes into the ground, the fence over its coping, between two bars
const IRON = paint('#232527', 0), RUBBLE = paint('#85807a', 'rubble'), GRANITE = paint('#9a958c', 'granite'), YELLOW = paint('#b89a63', 'brick'), DARK = paint('#6b4f47', 'brick'), ORANGE = paint('#a5664e', 'brick'), SHEET = paint('#7d858a', 'copper');
/** Walls of no. 40 and of nos. 42 to 46: height without the coping, thickness of that, colours; half width, height and foot of the pillars, how far their caps stand out and how high they rise. */
export const STONES = { high: 0.68, cope: 0.1, wall: RUBBLE, coping: GRANITE, post: { half: 0.29, high: 1.55, hex: YELLOW, foot: 0.35, over: 0.09, rise: 0.24 } };
export const BRICKS = { high: 0.62, cope: 0.11, wall: DARK, coping: ORANGE, post: { half: 0.28, high: 1.15, hex: DARK, foot: 0, over: 0.08, rise: 0.45, ridge: true } };

const local = (list, [ox, oz]) => list.map((w) => ({ ...w, line: w.line.map(([x, z]) => [x - ox, z - oz]) }));
const edgesOf = (line) => line.slice(1).map((b, i) => edge(line[i], b));
/** The line moved `d` to the side of the pavement, its corners kept square. */
const beside = (line, d) => {
  const E = edgesOf(line);
  return line.map((v, i) => { const m = E[Math.max(0, i - 1)].n, n = E[Math.min(E.length - 1, i)].n, k = d / (1 + m[0] * n[0] + m[1] * n[1]); return [v[0] + (m[0] + n[0]) * k, v[1] + (m[1] + n[1]) * k]; });
};
/** Rings that stop the bike: every piece of the walls, the pillars with it. */
export const wallRings = (walls, origin) => local(walls, origin).flatMap(({ line }) => edgesOf(line).map(({ a, b, n }) => [off(a, n, HALF), off(b, n, HALF), off(b, n, -HALF), off(a, n, -HALF)]));

export function frontGardens(p, f, walls, origin, look) {
  const g = f.fine ?? f, up = (h) => (x, z) => p.ground(x, z) + h, V = ([x, z], h) => [x, p.ground(x, z) + h, z];
  for (const { line, post, iron } of local(walls, origin)) {
    const top = look.high + look.cope, faces = (d, y0, y1, hex) => { const [L, R] = [beside(line, d), beside(line, -d).reverse()]; for (const e of [...edgesOf(L), edge(L.at(-1), R[0]), ...edgesOf(R), edge(R.at(-1), L[0])]) wall(f, e, up(y0), up(y1), hex); return [L, R.reverse()]; };
    faces(HALF, -DEEP, look.high, look.wall); const [L, R] = faces(HALF + 0.05, look.high, top, look.coping);
    for (let i = 0; i + 1 < L.length; i++) { f.quad(look.coping, V(L[i], top), V(L[i + 1], top), V(R[i + 1], top), V(R[i], top), [0, 1, 0]); }
    const E = edgesOf(line); for (const i of post) pillar(p, f, line[i], along(E, i), look.post);
    if (iron) for (let i = iron[0]; i < iron[1]; i++) {
      const e = E[i], from = post.includes(i) ? look.post.half : 0, to = e.len - (post.includes(i + 1) ? look.post.half : 0), n = Math.max(1, Math.round((to - from) / PITCH)), P = (t, h) => V(at(e, t), h);
      for (const h of [0.1, FENCE - 0.12]) rod(g, P(from, top + h), P(to, top + h), 0.016, IRON);
      for (let k = 0; k <= n; k++) { const t = from + ((to - from) * k) / n, main = k % 8 === 0; rod(g, P(t, top), P(t, top + FENCE + (main ? 0.12 : 0)), main ? 0.02 : 0.009, IRON); }
    }
  }
}
/** The direction of the street at a corner: the piece of the wall that runs along the pavement, the longer one. */
const along = (E, i) => { const [a, b] = [E[i - 1], E[i]]; return !a || (b && b.len > a.len) ? b : a; };

/** Pillar round the point c, square to the wall e: under a pyramid of stone, or (`ridge`) under a little roof whose ridge runs along the wall. */
function pillar(p, f, c, e, { half, high, hex, foot, over, rise, ridge }) {
  const u = [e.n[1], -e.n[0]], y = p.ground(...c), Q = (s, d) => [c[0] + u[0] * s + e.n[0] * d, c[1] + u[1] * s + e.n[1] * d], ring = (r) => [Q(-r, r), Q(r, r), Q(r, -r), Q(-r, -r)];
  const cap = ridge ? SHEET : GRANITE, lip = half + over, y0 = y + high, y1 = y0 + (ridge ? 0.03 : 0.07), at3 = ([x, z], h) => [x, h, z], R = ring(lip);
  if (foot) { const r = ring(half + 0.04); f.walls(r, y - DEEP, y + foot, GRANITE); f.quad(GRANITE, ...r.map((q) => at3(q, y + foot)), [0, 1, 0]); }
  f.walls(ring(half), y - DEEP, y0, hex);
  f.walls(R, y0, y1, cap); f.quad(cap, ...R.map((q) => at3(q, y0)), [0, -1, 0]);
  const tip = ridge ? [Q(-lip, 0), Q(lip, 0)] : [c, c], T = tip.map((q) => at3(q, y1 + rise)), N = [[e.n[0], e.n[1]], u, e.n.map((v) => -v), u.map((v) => -v)];
  const [A, B, C, D] = R.map((q) => at3(q, y1)), up = (n) => [n[0], 0.7, n[1]];
  if (ridge) { f.quad(cap, A, B, T[1], T[0], up(N[0])); f.quad(cap, C, D, T[0], T[1], up(N[2])); f.tri(hex, B, C, T[1], [u[0], 0, u[1]]); f.tri(hex, D, A, T[0], [-u[0], 0, -u[1]]); } else [[A, B], [B, C], [C, D], [D, A]].forEach(([a, b], i) => f.tri(cap, a, b, T[0], up(N[i])));
}

/** The two leaves of an iron gate between two pillars, standing open into the garden. */
export function openGate(p, f, [a, b], [ox, oz], { post: { half } }) {
  const g = f.fine ?? f, e = edge([a[0] - ox, a[1] - oz], [b[0] - ox, b[1] - oz]), wide = e.len / 2 - half, n = Math.max(3, Math.round(wide / 0.13));
  for (const t of [half + 0.04, e.len - half - 0.04]) {
    const P = (d, h) => { const [x, z] = off(at(e, t), e.n, half - 0.1 - d); return [x, p.ground(...at(e, t)) + h, z]; };
    for (const h of [0.12, 0.5, 1.2]) rod(g, P(0, h), P(wide, h), 0.018, IRON);
    for (let k = 0; k <= n; k++) rod(g, P((wide * k) / n, 0.08), P((wide * k) / n, k % n ? 1.32 : 1.45), k % n ? 0.01 : 0.022, IRON);
  }
}
