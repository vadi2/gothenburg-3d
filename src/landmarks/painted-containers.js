// The wall of painted containers between the long hall and crane 10, with a gateway under a red container and a hoarding of plywood up to the fence.
// From a photo of May 2026, see docs/reference/shipyard-cranes.md. What is painted on them there is other people's art and a name: the fields of colour and simple signs here are invented.
import { hash01 } from '../core/geo.js';

const TEAL = '#46868a', NIGHT = '#34495a', RED = '#98423a', CREAM = '#c4bda9', YELLOW = '#bf9c42', PINK = '#b48589', GREEN = '#5d7a52', ORANGE = '#b8693a', BLACK = '#2a2b2e', RUST = '#8c3a30', PLY = '#b08d5e', STEEL = '#55504b', DARK = '#1f2123';
const FIELDS = [TEAL, RED, CREAM, NIGHT, YELLOW, PINK, GREEN, ORANGE], FROM = [-837, 177.4], TO = [-819.6, 179.2];
const LONG = 6.06, WIDE = 2.44, TALL = 2.59, GATE = [12.45, 15.35]; // m along the wall
const ANGLE = Math.atan2(TO[1] - FROM[1], TO[0] - FROM[0]), END = Math.hypot(TO[0] - FROM[0], TO[1] - FROM[1]);
const box = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
const CONTAINERS = [0.1, 6.25].map((u) => box(u, u + LONG, -WIDE, 0)), HOARDING = box(GATE[1] + 0.1, END, -0.2, -0.1), PLANKS = box(-0.8, 0.1, -0.2, -0.1);

function build(s, _ring, ground) {
  const cos = Math.cos(ANGLE), sin = Math.sin(ANGLE), world = ([u, v]) => [FROM[0] + u * cos - v * sin, FROM[1] + u * sin + v * cos];
  s.finish([...FIELDS, BLACK, RUST], 0.65); s.finish([PLY, STEEL, DARK], 0.85);
  s.at(...FROM, ANGLE);
  const floor = Math.max(...[0, END / 2, END].map((u) => ground(...world([u, 0]))));
  /** One container: ribs on every wall but the painted front. */
  const container = (r, y, k, painted) => {
    s.prism(r, y - (painted ? 0.3 : 0), y + TALL, k, k, k);
    s.windows(r, y + 0.16, y + TALL - 0.16, k, { step: 0.28, gap: 0.12, out: 0.035, filter: (a) => !painted || a !== r[2] });
  };
  /** A flat shape on the front, which looks north: [u, height] points, `o` m proud of it. */
  const paint = (points, o, k) => { for (let i = 1; i + 1 < points.length; i++) { const [a, b, c] = [points[0], points[i], points[i + 1]].map(([u, y]) => [u, o, floor + y]); s.tri(a, b, c, k, true); } };
  const round = (u, y, r, n = 14) => Array.from({ length: n }, (_, i) => [u + r * Math.cos((i / n) * Math.PI * 2), y + r * Math.sin((i / n) * Math.PI * 2)]);
  const patch = (u0, u1, y0, y1) => [[u0, y0], [u1, y0], [u1, y1], [u0, y1]];
  const pick = (i) => FIELDS[Math.floor(hash01(i) * FIELDS.length)];
  CONTAINERS.forEach((r, n) => {
    container(r, floor, n ? NIGHT : TEAL, true);
    // Fields of different widths, side by side, none like the one next to it.
    for (let a = r[0][0] + 0.05, i = 100 * n, before = null; a < r[1][0] - 0.3; i++) {
      const w = Math.min(0.6 + 1.1 * hash01(i + 0.5), r[1][0] - 0.05 - a), end = r[1][0] - 0.05 - a - w < 0.5 ? r[1][0] - 0.05 : a + w, W = end - a, m = a + W / 2;
      const k = [0, 1, 2, 3].map((t) => pick(i + 31 * t)).find((c) => c !== before) ?? CREAM, others = FIELDS.filter((c) => c !== k), other = others[Math.floor(hash01(i + 7) * others.length)], third = others[Math.floor(hash01(i + 9) * others.length)];
      paint(patch(a, end, 0.1, 2.52), 0.01, k);
      const sort = Math.floor(hash01(i + 3) * 5), R = W * 0.36;
      if (sort === 0) for (let y = 0.1, c = i; y < 2.4; c++) { const top = Math.min(2.52, y + 0.35 + 0.5 * hash01(c + 11)), mid = a + W * (0.3 + 0.4 * hash01(c + 13)); paint(patch(a, mid, y, top), 0.02, pick(c + 17)); if (c % 2) paint(patch(mid, end, y, top), 0.02, pick(c + 19)); y = top; }
      else if (sort === 1) { paint(round(m, 1.7, R), 0.02, other); paint(round(m + R * 0.2, 1.7 + R * 0.15, R * 0.6), 0.03, third); paint(patch(a + 0.1, end - 0.1, 0.25, 0.75), 0.02, BLACK); }
      else if (sort === 2) for (let y = 0.25; y < 2; y += 0.55) paint([[a, y], [m, y + 0.25], [end, y - 0.08], [end, y + 0.16], [m, y + 0.5], [a, y + 0.24]], 0.02, y < 1 ? third : other);
      else if (sort === 3) { paint([[a, 0.1], [end, 0.1], [end, 0.9], [m, 1.25], [a, 0.7]], 0.02, other); paint(round(m - W * 0.1, 1.9, R * 0.8, 9), 0.02, third); }
      else { paint(patch(a, end, 1.6, 2.52), 0.02, other); for (const y of [0.35, 0.75, 1.15]) paint(patch(a + 0.1, end - 0.1 - 0.4 * W * hash01(i + y), y, y + 0.22), 0.02, BLACK); }
      before = k; a = end;
    }
  });
  // The red container over the gateway stands on the second one and on a frame of steel.
  const [g0, g1] = GATE, top = box(g1 + 0.15 - LONG, g1 + 0.15, -WIDE, 0), legs = [[g1, -0.12], [g1, 0.12 - WIDE]];
  container(top, floor + TALL + 0.03, RUST);
  for (const [u, v] of legs) s.box(u - 0.1, u + 0.1, v - 0.1, v + 0.1, floor - 0.3, floor + TALL + 0.03, STEEL);
  for (const r of [HOARDING, PLANKS]) s.prism(r, floor - 0.3, floor + 2.1, PLY, PLY);
  s.windows(HOARDING, floor + 0.02, floor + 2.08, PLY, { step: 1.22, gap: 0.03, out: 0.015 });
  // A string of lamps from the red container to the far end of the wall.
  const from = [g0 - 2, -0.2, floor + 2 * TALL + 1.3], to = [1, -1, floor + TALL + 2.4];
  for (const p of [from, to]) s.beam([p[0], p[1], p[2] - 2.6], p, 0.04, 0.04, STEEL, 5);
  let last = from;
  for (let i = 1; i <= 16; i++) {
    const t = i / 16, p = from.map((x, k) => x + (to[k] - x) * t - (k === 2 ? 3.2 * t * (1 - t) : 0));
    s.rope(last, p); s.beam([p[0], p[1], p[2] - 0.14], p, 0.05, 0.03, CREAM, 5); last = p;
  }
  return [...CONTAINERS, HOARDING, PLANKS, ...legs.map(([u, v]) => box(u - 0.1, u + 0.1, v - 0.1, v + 0.1))].map((r) => r.map(world));
}

export const PAINTED_CONTAINERS = { name: 'Hugo Hammars kaj, painted containers', e: -828, n: 177, build };
