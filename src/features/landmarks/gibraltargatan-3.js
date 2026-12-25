// Gibraltargatan 3 at the corner of Kemivägen, built as an electricity station: white render with frames of grey stone, a heavy cornice on brackets, and a roof of slate that sweeps outwards,
// with a copper-green railing between posts round its flat middle. Tall windows over two storeys in the south, small square ones towards the street, where a round gable stands on the eaves.
// Outline and height: the city's survey. South and east walls: the university's own photo from the crossing. Roof and posts: the aerial photo of 2025.
// Guesses: the north and west walls (drawn like the street's), and the door in the north, which only the canopy in the aerial photo shows. See docs/reference/johanneberg.md.
import { paint } from '../../core/landmark-kit.js';
import { at, edges } from './facade.js';

const RENDER = paint('#d6d5cf', 'plaster'), STONE = paint('#8d9196', 'step'), SLATE = paint('#4d5356', 'slate'), COPPER = paint('#7fa593', 0), LINE = paint('#3f5a50', 0), GRANITE = paint('#a49c90', 'granite'), SASH = paint('#3a3431', 0), FELT = paint('#5f676d', 'roofing'), OAK = paint('#5b4433', 'wood'), SAND = paint('#b3ab99', 'step');
const AT = [649.3, 1737.6], RING = [[667, 1740.5], [641, 1753.6], [631.5, 1734.7], [657.5, 1721.6]].map(([x, z]) => [x - AT[0], z - AT[1]]); // south, west, north, east
const FLOOR = 1.2, HIGH = 12.1; // the ground floor and the top of the cornice above the lowest ground at the walls

export default [{ name: 'Gibraltargatan 3', at: AT, origin: AT, heading: 0, door: [-9.6, -9.5], build }];

function build(p, f, drop) {
  const all = edges(RING), low = Math.min(...RING.map((v) => p.ground(...v))), top = low + HIGH, foot = -drop - 0.5, face = top - 0.95; // `face`: where the wall ends under the cornice
  p.bare(...RING); f.walls(RING, foot, top, RENDER); f.band(RING, foot, low + 0.55, 0.06, GRANITE);
  f.band(RING, face - 0.12, face + 0.05, 0.12, STONE); f.band(RING, top - 0.42, top - 0.12, 0.62, STONE); f.band(RING, top - 0.12, top + 0.1, 0.8, COPPER);
  const lip = p.grow(RING, 0.8), knee = p.grow(RING, -0.55), rim = p.grow(RING, -2.3), roof = top + 3.1;
  f.slope(lip, knee, top + 0.1, top + 0.85, SLATE); f.slope(knee, rim, top + 0.85, roof, SLATE); f.band(rim, roof - 0.1, roof + 0.22, 0.14, COPPER);
  { // the flat middle: low hips of felt
    const [a, b, c, d] = rim, mid = (u, v, s) => [(u[0] + v[0]) / 2 + s[0], (u[1] + v[1]) / 2 + s[1]], along = all[0], k = 7.5, u = [(along.b[0] - along.a[0]) / along.len * k, (along.b[1] - along.a[1]) / along.len * k];
    const E = mid(a, d, u), W = mid(b, c, [-u[0], -u[1]]); f.slope(rim, [E, W, W, E], roof + 0.05, roof + 0.75, FELT);
  }
  /** A flat strip seen from both sides, for the railing. */
  const strip = (e, t0, y0, t1, y1) => {
    const l = Math.hypot(t1 - t0, y1 - y0), i = ((y0 - y1) / l) * 0.035, j = ((t1 - t0) / l) * 0.035, P = (t, y) => { const [x, z] = at(e, t, -0.15); return [x, y, z]; };
    for (const s of [1, -1]) f.quad(LINE, P(t0 + i, y0 + j), P(t1 + i, y1 + j), P(t1 - i, y1 - j), P(t0 - i, y0 - j), [e.n[0] * s, 0, e.n[1] * s]);
  };
  edges(rim).forEach((e, i) => {
    const parts = i % 2 ? 2 : 3, long = e.len / parts, y = roof + 0.22;
    for (let k = 0; k < parts; k++) {
      const [x, z] = at(e, k * long, -0.15), [nx, nz] = e.n, box = [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]].map(([u, v]) => [x + nz * u + nx * v, z - nx * u + nz * v]);
      p.prism(box, y, y + 1.3, COPPER, COPPER); f.band(box, y + 1.18, y + 1.34, 0.09, COPPER); f.band(box, y, y + 0.14, 0.07, COPPER);
      const from = k * long + 0.45, n = Math.round((long - 0.9) / 1.15), w = (long - 0.9) / n;
      strip(e, from, y + 1.12, from + n * w, y + 1.12); strip(e, from, y + 0.1, from + n * w, y + 0.1);
      for (let j = 0; j < n; j++) { // links like a chain: a long eight-sided ring, tied to the next one
        const c = from + (j + 0.5) * w, ring = [[-0.36, 0.42], [-0.24, 0.26], [0.24, 0.26], [0.36, 0.42], [0.36, 0.8], [0.24, 0.96], [-0.24, 0.96], [-0.36, 0.8]];
        ring.forEach(([a, b], q) => { const [m, o] = ring[(q + 1) % 8]; strip(e, c + a, y + b, c + m, y + o); });
        strip(e, c + 0.36, y + 0.61, c + w - 0.36 - (j === n - 1 ? w / 2 - 0.36 : 0), y + 0.61); strip(e, c, y + 0.1, c, y + 0.26); strip(e, c, y + 0.96, c, y + 1.12);
      }
    }
  });
  const stone = { frame: STONE, fw: 0.3, out: 0.06, bars: [1, 1], bar: SASH, depth: 0.32, lit: 0.25 };
  all.forEach((e, i) => {
    for (let t = 0.35, n = Math.round((e.len - 0.7) / 0.72), k = 0; k <= n; k++) f.block(...at(e, t + ((e.len - 0.7) * k) / n), ...e.n, 0.3, face + 0.05, top - 0.42, 0.5, STONE); // brackets
    for (const s of [0, 1]) for (let y = low + 0.55, k = 0; y < face - 0.4; y += 0.75, k++) { const w = k % 2 ? 0.5 : 0.75; f.block(...at(e, s ? e.len - w / 2 : w / 2), ...e.n, w, y, Math.min(face - 0.12, y + 0.75), 0.05, STONE); } // corner stones
    const south = i === 0, bays = i % 2 ? 5 : 7, gap = (e.len - 1.6) / bays;
    for (let k = 0; k < bays; k++) {
      const t = 0.8 + (k + 0.5) * gap, put = (y, w, h, o) => f.window(...at(e, t), ...e.n, y, w, h, { ...stone, ...o }), door = i === 2 && k === 4;
      put(face - 3.1, 1.1, 1.5);
      if (south) { put(face - 9.2, 1.15, 4.8, { bars: [1, 5] }); f.block(...at(e, t), ...e.n, 2.1, face - 9.72, face - 9.5, 0.34, STONE); for (const s of [-0.75, 0.75]) f.block(...at(e, t + s), ...e.n, 0.25, face - 10.05, face - 9.72, 0.24, STONE); }
      else { put(face - 6.05, 1.1, 1.3); if (!door) put(face - 9.35, 1.1, 1.3); }
      if (door) { // under its canopy
        f.window(...at(e, t), ...e.n, low + FLOOR, 1.7, 2.5, { frame: STONE, fw: 0.25, bars: [1, 1], glass: OAK, door: true, panes: true }); p.steps(...at(e, t), ...e.n, 2.6, low + FLOOR, 1.3); f.block(...at(e, t), ...e.n, 3.2, low + FLOOR + 2.9, low + FLOOR + 3.1, 1.6, COPPER);
      } else if (low + 0.95 > p.ground(...at(e, t, 0.4)) + 0.3) f.window(...at(e, t), ...e.n, Math.max(low + 0.2, p.ground(...at(e, t, 0.4)) + 0.12), 1.1, 0.55, { frame: GRANITE, fw: 0.2, out: 0.09, bars: [2, 0], bar: SASH, lit: 0 });
    }
  });
  { // the round gable above the street, with its copper back
    const e = all[3], m = e.len / 2, y = top + 0.1, r = 2.3, N = 12, P = (a, k, d) => { const [x, z] = at(e, m + Math.cos(a) * r * k, d); return [x, y + 0.45 + Math.sin(a) * r * k * 0.86, z]; };
    f.block(...at(e, m, -0.2), ...e.n, 2 * r + 0.3, y, y + 0.45, 0.62, SAND);
    for (let i = 0; i < N; i++) {
      const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N, up = [Math.cos((a + b) / 2) * (e.b[0] - e.a[0]) / e.len, Math.sin((a + b) / 2), Math.cos((a + b) / 2) * (e.b[1] - e.a[1]) / e.len], n = [e.n[0], 0, e.n[1]], C = P(0, 0, 0.12);
      f.tri(SAND, C, P(a, 0.86, 0.12), P(b, 0.86, 0.12), n); f.quad(STONE, P(a, 0.86, 0.32), P(b, 0.86, 0.32), P(b, 1, 0.32), P(a, 1, 0.32), n);
      f.quad(STONE, P(a, 0.86, 0.12), P(b, 0.86, 0.12), P(b, 0.86, 0.32), P(a, 0.86, 0.32), up.map((v) => -v)); f.quad(COPPER, P(a, 1, 0.34), P(b, 1, 0.34), P(b, 1, -2.4), P(a, 1, -2.4), up);
    }
  }
  for (const [e, t] of [[all[0], 0.95], [all[3], all[3].len - 0.95], [all[1], 0.95], [all[2], 0.95]]) f.drain(e, t, p.ground(...at(e, t, 0.3)), face, { out: 0.12, hex: LINE });
}
