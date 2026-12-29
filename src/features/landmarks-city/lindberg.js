// Charles Felix Lindberg, the donor of so much of the city's art, in bronze on the slab path between the hedges of the square that bears his name, walking towards John Ericsson
// across the avenue. His place: on the axis of Ericsson's monument (a photograph), where the city's aerial photos of 2019 to 2025 show a man's shadow. Size, base and
// ring of setts: the city's art map (docs/reference/centre-artworks.md). The figure is our own, not Jan Steen's of 1989: pipeline/statues/donor.mjs.
import { KIND, paint } from '../../core/landmark-kit.js';
import { hash } from '../../landmarks/falling-water.js';
import { PATH_Y } from '../roads.js';

const LINDBERG = { x: 355.2, z: 543.2, rot: Math.atan2(-0.79, 0.61) }, TOP = 0.07;
const BRONZE = paint('#72857a', KIND.bronze + 32), EDGE = paint('#5b6b62', KIND.bronze + 32), PLATE = paint('#83958a', KIND.bronze + 32), LINE = paint('#a3b0a3', KIND.bronze + 32);
const SETTS = ['#77736e', '#827b74', '#8b837a', '#6d6a68', '#85786f', '#918b84'], JOINT = '#5b5750', N = 28;
export const DONOR = ['donor', [{ x: 0, z: 0, y: TOP - 0.004, k: 1.03, yaw: 0 }]];

/** The outline of the base, `out` metres larger: a rounded slab, not quite even. */
const around = (t, out) => {
  const a = t * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), r = 1 / (Math.abs(c) ** 3.2 + Math.abs(s) ** 3.2) ** (1 / 3.2) + 0.02 * Math.sin(3 * a + 1);
  return [0.04 + c * r * (0.42 + out), 0.05 + s * r * (0.62 + out)];
};

function buildBase(p) {
  const wall = (o0, y0, o1, y1, hex) => { for (let i = 0; i < N; i++) { const [a, b, c, d] = [around(i / N, o0), around((i + 1) / N, o0), around((i + 1) / N, o1), around(i / N, o1)]; p.tris([a[0], y0, a[1], d[0], y1, d[1], c[0], y1, c[1], a[0], y0, a[1], c[0], y1, c[1], b[0], y0, b[1]], hex); } };
  wall(0.01, -0.05, 0, TOP - 0.015, EDGE); wall(0, TOP - 0.015, -0.03, TOP, BRONZE); wall(-0.03, TOP, -0.42, TOP, BRONZE);
  p.block(-0.16, 0.2, TOP, TOP + 0.012, -0.47, -0.27, PLATE); // the plate at his heels
  for (let i = 0; i < 5; i++) p.block(-0.13 + 0.02 * (i % 2), 0.17 - 0.02 * (i % 3), TOP + 0.012, TOP + 0.0145, -0.445 + i * 0.034, -0.43 + i * 0.034, LINE);
  wall(0.34, 0.004, 0, 0.004, JOINT);
  for (let row = 0; row < 3; row++) { // three rounds of small setts
    const o0 = 0.02 + row * 0.108, n = 30 + row * 5;
    for (let i = 0; i < n; i++) {
      const y = 0.016 - 0.007 * hash(i, row), q = [[i + 0.07, o0], [i + 0.93, o0], [i + 0.93, o0 + 0.095], [i + 0.07, o0 + 0.095]].map(([t, o]) => around((t + 0.4 * row) / n, o)), hex = SETTS[Math.floor(hash(i + 5, row) * SETTS.length)];
      const [a, b, c, d] = q;
      p.tris([a[0], y, a[1], b[0], y, b[1], c[0], y, c[1], a[0], y, a[1], c[0], y, c[1], d[0], y, d[1]], hex);
    }
  }
}

/** `sites`: what createSites() returned, without floodlights. */
export function addLindberg(ctx, { site, solid }) {
  const { x, z, rot } = LINDBERG, ring = solid(x, z, 0.5, 12);
  const group = site('Charles Felix Lindberg', x, z, rot, ring, buildBase, (mean, max) => max + PATH_Y);
  ctx.posts.push({ kind: 'statue', items: [], parts: [], shade: [{ x, z, top: group.position.y + TOP, w: 0.17, l: 0.26, turn: rot, dark: 0.85 }] });
  return group;
}
