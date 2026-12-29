// The fronts of the shops and offices round Vårväderstorget in Biskopsgården (T66), drawn with the pens of wall-art.js after a photo from the square, see
// docs/reference/biskopsgarden.md: a pale green ground floor with level grooves, shop windows under a long canopy of sheet, above it one band of dark windows
// under a high edge of sheet, and a house on five round arches. The shops have no names: the real ones are not ours to use.
import { hash01 } from '../../core/geo.js';

const WALL = '#b3beab', GROOVE = '#8f9a88', SHEET = '#a0a4a1', SEAM = '#81868a', LINTEL = '#b2b5b0', CANOPY = '#c2c6c3', FASCIA = '#a9a9a6', FRAME = '#2b2c2e', POST = '#a9ada6', STONE = '#b3aca2', STEEL = '#8b9092', UNDER = '#8c8d89';
const BLINDS = ['#1f5f57', '#6d2438', '#36506b', '#2f4a34'];
const DEEP = 2.4, EDGE = 2.95, LIP = 0.42; // of the canopy: how far out, how high its edge, how deep that hangs
const WIDE = 1.5, SLIM = 0.55, GAP = 0.14; // of the windows above: a wide pane, a narrow one, the post between them

/** The pens of a wall and those that look away from it, along it and up. */
function pens(tools) {
  const { t, at, ux, uy, nx, ny, box } = tools;
  /** Four corners [along, up, out], seen from the side that `n` points to: [along, up, out]. */
  const face = (n, ...p) => { t.setNormal(ux * n[0] + nx * n[2], n[1], -(uy * n[0] + ny * n[2])); for (const [u, y, o] of p) at(u, y, o); t.quad(); };
  const back = (a, b, y0, y1, out) => face([0, 0, -1], [b, y0, out], [a, y0, out], [a, y1, out], [b, y1, out]);
  /** Across the wall, from `o0` to `o1` before it, looking along it (`way` 1) or back. */
  const across = (u, o0, o1, y0, y1, way) => (way > 0 ? face([1, 0, 0], [u, y0, o1], [u, y0, o0], [u, y1, o0], [u, y1, o1]) : face([-1, 0, 0], [u, y0, o0], [u, y0, o1], [u, y1, o1], [u, y1, o0]));
  const post = (u, out, r, y0, y1) => { box(u - r, u + r, y0, y1, out + r, out - r); back(u - r, u + r, y0, y1, out - r); };
  return { ...tools, face, back, across, post };
}

/** Level grooves in the render from `y0` up to `y1`. */
function grooves({ paint, flat }, a, b, y0, y1) {
  paint(GROOVE);
  for (let y = y1 - 0.5; y > y0; y -= 0.5) flat(a, b, y, y + 0.035, 0.012);
}

/** What the ways through the house leave of the wall between `a` and `b`, [[from, to], …] in metres. */
function besideGates({ gates, L }, a, b) {
  const out = [];
  for (const [s0, s1] of gates) { if (s0 * L > a) out.push([a, Math.min(b, s0 * L)]); a = Math.max(a, s1 * L); }
  if (a < b) out.push([a, b]);
  return out;
}

/** The high edge of the roof in sheet with standing seams, on a smooth strip. */
function edge({ paint, box, flat }, a, b, eaves) {
  paint(LINTEL); box(a, b, eaves - 1.15, eaves - 0.72, 0.1);
  paint(SHEET); box(a, b, eaves - 0.72, eaves, 0.16);
  paint(SEAM); for (let i = 1, n = Math.round((b - a) / 0.62); i < n; i++) { const u = a + ((b - a) * i) / n; flat(u - 0.02, u + 0.02, eaves - 0.72, eaves, 0.175); }
}

/** The band of windows between `y0` and `y1`: a wide pane, two small ones over it, a narrow one, and so on, with pale posts between. */
function windows({ paint, flat, pane, box }, a, b, y0, y1, out = 0) {
  const n = Math.max(1, Math.round((b - a) / (WIDE + SLIM + 2 * GAP))), w = (b - a) / n, k = w / (WIDE + SLIM + 2 * GAP), high = y1 - (y1 - y0) * 0.33;
  paint(FRAME); flat(a, b, y0, y1, out + 0.02);
  for (let i = 0; i < n; i++) {
    const u0 = a + i * w + GAP * k, u1 = u0 + WIDE * k, v0 = u1 + GAP * k, v1 = v0 + SLIM * k, m = (u0 + u1) / 2;
    for (const [p, q, r, s] of [[u0, u1, y0, high], [u0, m, high, y1], [m, u1, high, y1], [v0, v1, y0, high], [v0, v1, high, y1]]) pane(p + 0.05, q - 0.05, r + 0.05, s - 0.05, out + 0.03);
    paint(POST); for (const u of [u0 - GAP * k, u1]) flat(u, u + GAP * k, y0, y1, out + 0.06);
  }
  paint(LINTEL); box(a, b, y0 - 0.12, y0, out + 0.1, out);
}

/** A roof of sheet before the shops from `a` to `b`, on pairs of steel columns; `turns`: at its start and at its end it goes on round the corner. */
function canopy(p, a, b, top, turns, ground, gates) {
  const { paint, face, flat, back, post, box } = p, A = a - (turns[0] ? DEEP : 0), B = b + (turns[1] ? DEEP : 0), low = EDGE - LIP, up = [0, 0.97, 0.25];
  paint(CANOPY); face(up, [A, EDGE, DEEP], [B, EDGE, DEEP], [b, top, 0], [a, top, 0]);
  paint(SEAM); for (let i = 1, n = Math.round((b - a) / 0.6); i < n; i++) { const u = a + ((b - a) * i) / n; face(up, [u - 0.018, EDGE + 0.012, DEEP], [u + 0.018, EDGE + 0.012, DEEP], [u + 0.018, top + 0.012, 0], [u - 0.018, top + 0.012, 0]); }
  paint(UNDER); face([0, -1, 0], [B, EDGE - 0.1, DEEP], [A, EDGE - 0.1, DEEP], [a, EDGE - 0.1, 0], [b, EDGE - 0.1, 0]);
  paint(FASCIA); flat(A, B, low, EDGE, DEEP); back(A, B, low, EDGE, DEEP - 0.06); face([0, -1, 0], [B, low, DEEP], [A, low, DEEP], [A, low, DEEP - 0.06], [B, low, DEEP - 0.06]);
  paint(SHEET);
  if (!turns[0]) face([-1, 0, 0], [a, EDGE - 0.1, 0], [a, EDGE - 0.1, DEEP], [a, EDGE, DEEP], [a, top, 0]);
  if (!turns[1]) face([1, 0, 0], [b, EDGE - 0.1, DEEP], [b, EDGE - 0.1, 0], [b, top, 0], [b, EDGE, DEEP]);
  paint(STEEL);
  for (let i = 0, n = Math.max(1, Math.round((b - a) / 6)); i <= n; i++) {
    const m = Math.min(b - 0.6, Math.max(a + 0.6, a + ((b - a) * i) / n)), o = DEEP - 0.22;
    if (gates.some(([from, to]) => m > from - 0.5 && m < to + 0.5)) continue; // people walk through here
    for (const u of [m - 0.26, m + 0.26]) { post(u, o, 0.055, ground(u, o) - 0.1, low + 0.1); post(u, o, 0.11, low - 0.16, low); }
    box(m - 0.26, m + 0.26, low - 0.42, low - 0.36, o + 0.03, o - 0.03);
  }
}

/** Shop windows between piers from `a` to `b`, up to `top`: on a green sill, some with their shutter down, a door in every other bay. */
function shops({ paint, plaster, flat, pane, box }, a, b, top, ground, seed) {
  const n = Math.max(1, Math.round((b - a) / 4.6)), w = (b - a) / n, H = (k) => hash01(seed + k * 7.3);
  paint('#3a3c3a'); flat(a, b, 2.62, top, 0.03);
  for (let i = 0; i < n; i++) {
    const u0 = a + i * w + 0.35, u1 = a + (i + 1) * w - 0.35, g = Math.max(ground(u0, 0.4), ground((u0 + u1) / 2, 0.4), ground(u1, 0.4)), foot = Math.min(ground(u0, 0), ground(u1, 0)) - 0.4;
    const open = i % 2 === 0, d0 = H(i) < 0.5 ? u0 : u1 - 1.3, sill = g + 0.45;
    plaster(WALL); flat(u0, u1, foot, sill, 0.05);
    paint(FRAME); flat(u0, u1, sill, 2.62, 0.04);
    const [p, q] = open ? (d0 === u0 ? [u0 + 1.3, u1] : [u0, u1 - 1.3]) : [u0, u1]; // beside the door
    paint(GROOVE); box(p, q, sill - 0.07, sill, 0.11);
    const m = Math.max(1, Math.round((q - p) / 1.6)), shut = !open && H(i + 40) < 0.3;
    if (shut) { paint('#a8a9a5'); flat(p + 0.12, q - 0.12, sill + 0.08, 2.5, 0.06); paint('#8d8f8b'); for (let y = sill + 0.2; y < 2.45; y += 0.14) flat(p + 0.12, q - 0.12, y, y + 0.02, 0.065); }
    else for (let j = 0; j < m; j++) pane(p + ((q - p) * j) / m + 0.06, p + ((q - p) * (j + 1)) / m - 0.06, sill + 0.08, 2.5, 0.06);
    if (open) {
      const y = ground(d0 + 0.65, 0.3);
      paint(FRAME); flat(d0, d0 + 1.3, foot, 2.62, 0.07); pane(d0 + 0.12, d0 + 1.18, y + 0.12, y + 2.1, 0.09); pane(d0 + 0.12, d0 + 1.18, y + 2.2, Math.max(y + 2.3, 2.5), 0.09);
      paint('#b9bcbc'); box(d0 + 1, d0 + 1.04, y + 0.75, y + 1.4, 0.15, 0.09);
    }
    if (H(i + 20) < 0.45 && g < 0.3) { paint(BLINDS[Math.floor(H(i + 60) * 4)]); box(u0, u1, 2.2 + Math.max(0, g), 2.6, 0.22); }
  }
  plaster(WALL);
  for (let i = 0; i <= n; i++) { const u = a + i * w, p = Math.max(a, u - 0.35), q = Math.min(b, u + 0.35); box(p, q, Math.min(ground(p, 0.2), ground(q, 0.2)) - 0.4, top, 0.24); }
}

const groundOf = ({ L, before }) => (u, out) => before(Math.min(1, Math.max(0, u / L)), out);

export const VARVADER = {
  /** The side towards the square. `turns`: the canopy goes on round the corner at the start and at the end of the wall; `from`: metres from its start where the shops begin, `upto`: where they end; `up`: how much further up the bare wall beyond `upto` has its grooves. */
  varShops(tools, { turns = [0, 0], from = 0, upto, up = 0 }, w) {
    const p = pens(tools), { L, eaves } = w, ground = groundOf(w), end = upto ?? L, top = 3.62;
    if (end < L) grooves(p, end, L, 0.2, 3.7 + up);
    for (const [a, b] of besideGates(w, from, end)) {
      if (b - a > 2) shops(p, a, b, 3.1, ground, w.ax + w.ay);
      else if (b - a > 0.1) { p.plaster(WALL); p.flat(a, b, w.foot, 3.1, 0.24); }
    }
    p.plaster(WALL); p.flat(0, L, top - 0.05, eaves - 2.65, 0.02);
    canopy(p, from, end, top, turns, ground, w.gates.map(([a, b]) => [a * L, b * L]));
    windows(p, from + 0.35, L - 0.35, eaves - 2.6, eaves - 1.15);
    edge(p, 0, L, eaves);
  },
  /** An end: grooves in the render, no window. */
  varEnd(tools, _, { L, eaves, foot }) {
    grooves(tools, 0, L, foot, eaves - 1.15);
    edge(tools, 0, L, eaves);
  },
  /** The side of the car parks, with the band of windows, doors of steel and small windows for the stores. No photo shows it from the street. */
  varBack(tools, _, w) {
    const { paint, flat, pane, box } = tools, { L, eaves, foot } = w, ground = groundOf(w), n = Math.max(1, Math.round(L / 6)), bw = L / n;
    for (const [a, b] of besideGates(w, 0, L)) grooves(tools, a, b, foot, eaves - 2.75);
    windows(tools, 0.35, L - 0.35, eaves - 2.3, eaves - 1.15);
    edge(tools, 0, L, eaves);
    for (let i = 0; i < n; i++) {
      const u = i * bw, h = hash01(w.ax + i * 3.1), inGate = w.gates.some(([a, b]) => a * L < u + bw && b * L > u), wide = h < 0.3 ? 2.6 : h < 0.6 ? 1 : 0, y = wide && ground(u + 1.2 + wide / 2, 0.3);
      if (inGate) continue;
      if (wide) {
        paint('#6f7774'); flat(u + 1.1, u + 1.3 + wide, y - 0.3, y + (wide > 2 ? 2.7 : 2.15), 0.03);
        paint(wide > 2 ? '#b4b8b5' : '#4f5a57'); flat(u + 1.2, u + 1.2 + wide, y - 0.3, y + (wide > 2 ? 2.6 : 2.05), 0.045);
        if (wide > 2) { paint('#979c99'); for (let k = 1; k < 5; k++) flat(u + 1.2, u + 3.8, y + k * 0.52, y + k * 0.52 + 0.025, 0.05); }
        paint(SHEET); box(u + 0.9, u + 1.5 + wide, y + 2.75, y + 2.85, 0.8);
      }
      for (const m of wide > 2 ? [4.9] : [3.2, 4.7]) { const a = Math.min(u + m, L - 1.1) - 0.5, s = 1.55; paint(FRAME); flat(a, a + 1.2, s, s + 0.9, 0.03); pane(a + 0.08, a + 1.12, s + 0.08, s + 0.82, 0.045); }
    }
  },
  /** The first `long` metres of the front stand `out` metres forward on five round arches of pale stone, with a band of windows on three sides and a lid of pale sheet. */
  varArcade(tools, { long, out }, w) {
    const p = pens(tools), { paint, plaster, quad, flat, pane, face, back, across, post, box } = p, { eaves } = w, ground = groundOf(w);
    const n = 5, bw = long / n, r = bw / 2 - 0.13, spring = 2.6, head = spring + r + 0.22, N = 12, stone = head + 0.34, sill = eaves - 2.6, lintel = eaves - 1.15, door = long - 2.6;
    const arc = (m, i, q) => [m - Math.cos((Math.PI * i) / N) * q, spring + Math.sin((Math.PI * i) / N) * q];
    for (let k = 0; k < n; k++) {
      const m = (k + 0.5) * bw;
      for (let i = 0; i < N; i++) {
        const a = arc(m, i, r), b = arc(m, i + 1, r), c = arc(m, i, r + 0.17), d = arc(m, i + 1, r + 0.17), s = (Math.PI * (i + 0.5)) / N;
        plaster(WALL); quad([a, b, [b[0], head], [a[0], head]], out);
        paint(STONE); quad([a, b, [Math.min(d[0], m + bw / 2), d[1]], [Math.max(c[0], m - bw / 2), c[1]]], out + 0.05);
        face([0, 0, -1], [b[0], b[1], out - 0.25], [a[0], a[1], out - 0.25], [a[0], head, out - 0.25], [b[0], head, out - 0.25]);
        face([Math.cos(s), -Math.sin(s), 0], [b[0], b[1], out + 0.05], [a[0], a[1], out + 0.05], [a[0], a[1], out - 0.25], [b[0], b[1], out - 0.25]);
      }
    }
    for (let k = 0; k <= n; k++) {
      const u = k * bw, c = Math.min(long - 0.13, Math.max(0.13, u));
      paint(STONE); box(Math.max(0, u - 0.13), Math.min(long, u + 0.13), spring, head, out + 0.02, out - 0.25); back(c - 0.13, c + 0.13, spring, head, out - 0.25);
      post(c, out - 0.12, 0.085, ground(c, out) - 0.2, spring - 0.2); post(c, out - 0.12, 0.15, spring - 0.2, spring); post(c, out - 0.12, 0.13, ground(c, out) - 0.2, ground(c, out) + 0.18);
    }
    // Under it the wall of the house: grooves, the way in, two boards for notices.
    grooves(p, 0, door, 0.3, head); grooves(p, door + 1.9, long, 0.3, head);
    const y = ground(door + 0.95, 0.3);
    paint(FRAME); flat(door, door + 1.9, y - 0.3, y + 2.5, 0.05); for (const u of [door + 0.1, door + 1]) { pane(u, u + 0.8, y + 0.12, y + 2.05, 0.07); pane(u, u + 0.8, y + 2.12, y + 2.42, 0.07); }
    for (const u of [2.2, 5.2]) { const f = ground(u + 1, 0.3) + 0.9; paint(SHEET); box(u, u + 2, f, f + 1.3, 0.07); for (const [a, hex] of [[0.1, '#d7d5cc'], [0.72, '#b9c7c9'], [1.34, '#d9c9a4']]) { paint(hex); flat(u + a, u + a + 0.55, f + 0.2, f + 1.05, 0.08); } }
    paint(UNDER); face([0, -1, 0], [long, head - 0.02, out - 0.25], [0, head - 0.02, out - 0.25], [0, head - 0.02, 0], [long, head - 0.02, 0]);
    paint(STONE); box(-0.08, long + 0.08, head, stone - 0.1, out + 0.08); box(-0.14, long + 0.14, stone - 0.1, stone, out + 0.14);
    plaster(WALL); box(0, long, stone, sill, out);
    plaster(WALL); for (const way of [-1, 1]) across(way > 0 ? long : 0, 0, out - 0.25, 2.75, head, way); // closed over the way through
    paint(LINTEL); box(0, long, lintel, eaves - 0.72, out + 0.1);
    paint(SHEET); box(0, long, eaves - 0.72, eaves + 0.05, out + 0.16);
    paint(CANOPY); face([0, 1, 0], [0, eaves + 0.06, out + 0.16], [long, eaves + 0.06, out + 0.16], [long, eaves + 0.06, -1], [0, eaves + 0.06, -1]);
    paint(SEAM); for (let i = 1; i < 19; i++) flat((long * i) / 19 - 0.02, (long * i) / 19 + 0.02, eaves - 0.72, eaves, out + 0.175);
    windows(p, 0.3, long - 0.3, sill, lintel, out - 0.02);
    paint(POST); for (const [a, b] of [[0, 0.3], [long - 0.3, long]]) flat(a, b, sill, lintel, out + 0.01);
    // Its two short sides: three windows, the middle one wide.
    for (const way of [-1, 1]) {
      const u = way > 0 ? long : 0, f = u + way * 0.01, g = u + way * 0.02;
      paint(POST); across(u, 0, out, sill, lintel, way);
      for (const [a, b] of [[0.35, 1.1], [1.35, 3.6], [3.85, 4.6]]) { paint(FRAME); across(f, a, b, sill, lintel, way); paint('#3c4447'); across(g, a + 0.07, b - 0.07, sill + 0.07, sill + 0.95, way); across(g, a + 0.07, b - 0.07, sill + 1.02, lintel - 0.07, way); }
    }
  },
};
