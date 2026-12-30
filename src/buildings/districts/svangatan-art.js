// What stands out from the north front of kvarteret Dromedaren on Svangatan in Olskroken, drawn with the pens of wall-art.js: docs/reference/margarine-works.md.

const WHITE = '#cfcabe', JOINT = '#aaa598', TRIM = '#ddd9ce', WORN = '#8f8778', GLASS = '#39434a', FRAME = '#e4e1d8', SHEET = '#a4543f';

/** Points [u, y] of an arch over `m`, `r` wide to each side, its foot at `y`. */
export const arch = (m, y, r, n = 10) => Array.from({ length: n + 1 }, (_, i) => [m + Math.cos((i / n) * Math.PI) * r, y + Math.sin((i / n) * Math.PI) * r]);
/** A flat shape seen from `m`, y: `line` counts against the clock. */
export const fan = (quad, m, y, line, out) => { for (let i = 0; i + 1 < line.length; i++) quad([[m, y], line[i], line[i + 1], line[i + 1]], out); };

/** What lies behind the outline `line` of a gable, right to left as seen from the street: a slope or a cheek for each of its edges, from `out` to `back`. `size`, the wall's length and eaves, for brick: its courses go on round the edge. */
export function behind({ t, at, ux, uy }, line, out, back, size) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), a = (q[1] - p[1]) / l, b = (p[0] - q[0]) / l;
    t.setNormal(ux * a, b, -uy * a);
    for (const [[u, y], o] of [[p, out], [p, back], [q, back], [q, out]]) at(u, y, o, ...(size ? [u + (out - o) * Math.abs(a), y + (out - o) * Math.abs(b), ...size] : []));
    t.quad();
  }
}

export const SVANGATAN = {
  /** Two flat pilasters over the wooden floors, `half` metres to each side of `m`, and a half-round window in the gable between them. */
  gablePilasters({ paint, flat, box, quad }, { m, half }, { eaves, floors }) {
    const g = eaves / floors;
    for (const u of [m - half, m + half]) {
      paint(WHITE); box(u - 0.32, u + 0.32, g + 0.1, eaves + 0.1, 0.1);
      paint(JOINT); for (const k of [-0.1, 0.1]) flat(u + k - 0.01, u + k + 0.01, g + 0.1, eaves - 0.1, 0.106);
      paint(TRIM); box(u - 0.4, u + 0.4, eaves - 0.1, eaves + 0.12, 0.17);
    }
    const y = eaves + 0.75;
    paint(FRAME); fan(quad, m, y, arch(m, y, 0.62), 0.07); box(m - 0.68, m + 0.68, y - 0.09, y, 0.12);
    paint(GLASS); fan(quad, m, y + 0.05, arch(m, y + 0.05, 0.48), 0.08);
    paint(FRAME); flat(m - 0.025, m + 0.025, y, y + 0.5, 0.09);
  },
  /** The narrow white bay over `m`: a window, a balcony under an arch and a window in its gable, which stands above the eaves under red sheet. */
  whiteBay(pens, { m, w, out }, { eaves, floors }) {
    const { paint, flat, box, quad, pane } = pens, g = eaves / floors, top = eaves + 1.3, h = w / 2, D = out + 0.01;
    paint(WHITE); box(m - h, m + h, g + 0.05, top, out, -2.2);
    const gable = [[m + h, top], [m + h * 0.62, top + 0.95], [m, top + 1.35], [m - h * 0.62, top + 0.95], [m - h, top]];
    fan(quad, m, top, gable, out);
    paint(JOINT); for (let u = m - h + 0.16; u < m + h - 0.05; u += 0.16) flat(u, u + 0.015, g + 0.05, top, D);
    paint(TRIM); box(m - h - 0.06, m + h + 0.06, g - 0.12, g + 0.06, out + 0.08); box(m - h - 0.08, m + h + 0.08, top - 0.1, top + 0.03, out + 0.1);
    const window = (half, y0, y1) => { paint(FRAME); box(m - half - 0.1, m + half + 0.1, y0 - 0.1, y1 + 0.1, D + 0.04, out); pane(m - half, m - 0.05, y0, y1, D + 0.05); pane(m + 0.05, m + half, y0, y1, D + 0.05); };
    window(0.62, g + 0.7, g + 2);
    window(0.45, 2 * g + 0.15, 2 * g + 1.95);
    paint(TRIM); const a = 2 * g + 2.05, outer = arch(m, a, 0.72), inner = arch(m, a, 0.58);
    for (let i = 0; i + 1 < outer.length; i++) quad([inner[i], outer[i], outer[i + 1], inner[i + 1]], D + 0.05);
    window(0.6, top - 1.1, top - 0.25);
    // the balcony, its boards bare
    const b = 1.15, y = 2 * g, front = out + 0.95;
    paint(TRIM); box(m - b, m + b, y - 0.16, y, front, out);
    paint(WORN); box(m - b, m + b, y, y + 1, front, front - 0.06);
    for (const e of [-1, 1]) box(m + e * (b - 0.03) - 0.03, m + e * (b - 0.03) + 0.03, y, y + 1, front - 0.06, out);
    paint(JOINT); for (let u = m - b + 0.14; u < m + b; u += 0.14) flat(u, u + 0.02, y, y + 0.94, front + 0.006);
    paint(TRIM); box(m - b - 0.04, m + b + 0.04, y + 0.98, y + 1.05, front + 0.03, front - 0.1);
    const roof = gable.map(([u, y]) => [m + (u - m) * 1.08, y + 0.05]);
    paint(SHEET); behind(pens, roof, out + 0.14, -4.5); behind(pens, roof.reverse(), out + 0.14, -4.5); // from above and from below
  },
  /** The shaped gable of brick above the eaves, `half` metres to each side of `m`, with a round window. It stands on the edge of the roof, `front` metres before the wall, clear of the eaves. */
  brickGable(pens, { m, half, hex, roof }, { L, eaves: e }) {
    const { t, at, nx, ny, brick, paint, quad } = pens, right = [[1, -0.3], [1, 1], [0.74, 1.12], [0.55, 1.45], [0.46, 1.95], [0.2, 2.1]].map(([k, y]) => [k * half, e + y]);
    const line = [...right.map(([u, y]) => [m + u, y]), [m, e + 2.25], ...right.reverse().map(([u, y]) => [m - u, y])], front = 0.55, thick = 0.2;
    brick(hex); fan(quad, m, e - 0.3, line, front);
    behind(pens, [...line, line[0]], front, thick, [L, e]);
    t.setNormal(-nx, 0, ny); for (let i = 0; i + 1 < line.length; i++) { for (const [u, y] of [[m, e - 0.3], line[i + 1], line[i], line[i]]) at(u, y, thick, u, y, L, e); t.quad(); }
    paint(roof); behind(pens, [[m + half, e], [m + half, e + 0.9], [m, e + 1.5], [m - half, e + 0.9], [m - half, e]], thick, -4);
    const y = e + 0.75, ring = (r) => [...arch(m, y, r), ...arch(m, y, -r).slice(1)];
    paint('#7a5540'); fan(quad, m, y, ring(0.62), front + 0.02);
    paint(GLASS); fan(quad, m, y, ring(0.52), front + 0.03);
    paint('#7a5540'); pens.flat(m - 0.03, m + 0.03, y - 0.52, y + 0.52, front + 0.04);
  },
};
