// A front whose windows and balconies stand where a photo shows them, not one in every bay: the kind `front` of wall-art.js, for the towers of Norra Guldheden.
import { LAMELLA, MODERN, F_BRICK, isWorn, wornSeed } from '../styles.js';

const CLOSED = LAMELLA | (15 << 4), CLEAR = 0.6, DOOR = 1, BAY = 2.6; // CLEAR: metres between the ground and the floor of the lowest balcony; DOOR: how far its door reaches; BAY: the narrowest wall on which the shader draws a window

/**
 * The whole wall anew, in its own colour and `brick` if it has that. All places are parts of its length; with `inner` they are counted from the corner where it meets another
 * part of the house. `panes`: [[from, to], …], a row of windows up each; `stacks`: the same for balconies, `out` metres deep behind a closed front in `rail` (a list: another colour on every floor), between side walls in `side`.
 * `back`: the wall behind the balconies in this colour and smooth, instead of the house's own in shade.
 * `only`: the wall keeps the windows and the entrance it has, and gets the balconies alone, each from the edge of one of its bays to another.
 */
export function front({ t, at, paint, flat, pane, box, nx, ny }, { panes = [], stacks = [], out, rail, side, brick, inner, only, back }, { L, eaves, floors, bays, gates, base, col, cap, seed, ground, deep, turns, sober }) {
  const fh = eaves / floors, shade = cap.copy(col).multiplyScalar(0.55).getHex(), turn = inner && turns[1];
  const place = ([a, b]) => (only ? [Math.round(a * bays) * (L / bays), Math.max(Math.round(a * bays) + 1, Math.round(b * bays)) * (L / bays)] : turn ? [(1 - b) * L, (1 - a) * L] : [a * L, b * L]);
  /** From `a` to `b` in the material of the wall, with one row of windows up its middle or none; a gateway in it stays open. */
  const strip = (a, b, windows, n = 0, from = 0, bare = brick) => {
    if (b - a < 0.01) return;
    const off = 0.02, y0 = Math.max(from, ...gates.filter((o) => o[1] * L > a && o[0] * L < b).map((o) => o[3] - base));
    t.setFac(windows ? LAMELLA : CLOSED, only ? seed : wornSeed((seed + n * 37) & 255, isWorn(seed)), floors + sober, bare ? F_BRICK : 0); t.setNormal(nx, 0, -ny);
    const W = windows ? Math.max(b - a, BAY) : L, u0 = windows ? (W - (b - a)) / 2 : a, u1 = u0 + b - a, top = eaves;
    deep(a / L); at(a, y0, off, u0, y0, W, top); deep(b / L); at(b, y0, off, u1, y0, W, top); at(b, eaves, off, u1, eaves, W, top); deep(a / L); at(a, eaves, off, u0, eaves, W, top);
    t.quad();
  };
  /** The floor of the lowest balcony between `a` and `b`: clear of the ground and of a gateway. */
  const lowest = (a, b) => {
    let low = Math.max(1, Math.ceil((Math.max(ground(a / L), ground(b / L)) + CLEAR) / fh));
    while (gates.some((o) => o[1] * L > a && o[0] * L < b && o[3] - base > low * fh)) low++;
    return low;
  };
  const parts = [...panes.map((p) => [...place(p), false]), ...stacks.map((p) => [...place(p), true])].sort((p, q) => p[0] - q[0]);
  let u = 0;
  t.setColor(col);
  for (const [n, [a, b, balconies]] of parts.entries()) {
    if (!only) strip(u, a, false);
    u = b;
    if (!balconies) { strip(a, b, true, n + 1); continue; }
    // In the shade behind the balconies: a door on the left, the window beside it.
    const from = only ? lowest(a, b) * fh : 0;
    if (from >= eaves) continue;
    const bare = brick && !back;
    t.setColor(cap.set(back ?? shade)); strip(a, a + DOOR, false, 0, from, bare); strip(a + DOOR, b, true, n + 1, from, bare); t.setColor(col);
  }
  if (!only) strip(u, L, false);
  for (const [n, [a, b, balconies]] of parts.entries()) {
    if (!balconies) continue;
    const low = lowest(a, b);
    if (low >= floors) continue;
    t.setDepth(0);
    for (let k = low; k < floors; k++) {
      const y = k * fh;
      paint('#d9d6cd'); flat(a + 0.18, a + DOOR - 0.02, y, y + 2.12, 0.03); pane(a + 0.26, a + DOOR - 0.1, y + 0.1, y + 2.04, 0.04);
      paint(Array.isArray(rail) ? rail[(n + k * 2 + (k >> 2)) % rail.length] : rail); box(a, b, y - 0.16, y + 1.02, out);
      paint(shade); t.setNormal(0, 1, 0); at(a, y, out - 0.08); at(b, y, out - 0.08); at(b, y, 0.02); at(a, y, 0.02); t.quad();
    }
    if (side) { paint(side); for (const s of [a, b - 0.08]) box(s, s + 0.08, low * fh, eaves - 0.1, out - 0.02); }
  }
}

/** A ground floor that is an open walk: pillars in the colour of the wall and a beam over them, in the shade behind them a glazed door of wood in every bay. The game cannot hollow out a wall, so the pillars stand `OUT` before it. */
export function loggia({ paint, flat, pane, box }, { shade, wood }, { L, eaves, floors, bays, ground, gates, col, base, foot }) {
  const OUT = 0.35, HALF = 0.24, bw = L / bays, top = eaves / floors - 0.45, wall = col.getHex(), open = (u) => !gates.some((o) => Math.abs((o[0] + o[1]) / 2 * L - u) < bw / 2 && o[3] > base);
  paint(shade); flat(0, L, foot, top, 0.06); // before the foot of the house too
  for (let i = 0; i < bays; i++) {
    const m = (i + 0.5) * bw, y = Math.max(foot, Math.min(ground((m - 0.95) / L), ground((m + 0.95) / L)) + 0.03);
    if (!open(m) || top - y < 2.1) continue;
    const door = Math.min(top - 0.15, y + 2.5), panes = [[y + 0.55, door - 0.12]];
    if (top - 0.15 - door > 0.35) panes.push([door + 0.02, top - 0.27]); // a window over the door where the street lies lower
    paint(wood); flat(m - 0.95, m + 0.95, y, panes.length > 1 ? top - 0.15 : door, 0.07);
    for (const [y0, y1] of panes) for (const [a, b] of [[-0.83, -0.06], [0.06, 0.83]]) pane(m + a, m + b, y0, y1, 0.08);
  }
  paint(wall); box(0, L, top, top + 0.45, OUT);
  for (let i = 0; i <= bays; i++) { const u = Math.min(L - HALF, Math.max(HALF, i * bw)); box(u - HALF, u + HALF, foot, top, OUT); }
}

/** Every floor above the shops anew: the wall without its own windows, and in every bay a French window with a railing. */
export function french({ t, at, paint, flat, pane, box, nx, ny }, { frame, rail }, { L, eaves, floors, bays, col, seed, deep, sober }) {
  const HALF = 0.92, bw = L / bays, fh = eaves / floors, high = Math.min(2.4, fh - 0.4), top = eaves;
  t.setColor(col); t.setFac(CLOSED, seed, floors + sober, 0); t.setNormal(nx, 0, -ny); // from half a metre lower: a stair has windows there
  for (const [u, y] of [[0, fh - 0.5], [L, fh - 0.5], [L, eaves], [0, eaves]]) { deep(u / L); at(u, y, 0.02, u, y, L, top); }
  t.quad(); t.setDepth(0);
  for (let k = 1; k < floors; k++) for (let i = 0; i < bays; i++) {
    const m = (i + 0.5) * bw, y = k * fh + 0.12;
    paint(frame); flat(m - HALF, m + HALF, y, y + high, 0.03);
    for (const [a, b] of [[-HALF + 0.1, -0.05], [0.05, HALF - 0.1]]) pane(m + a, m + b, y + 0.1, y + high - 0.1, 0.045);
    paint(rail);
    for (const h of [0.08, 0.92]) box(m - HALF, m + HALF, y + h, y + h + 0.05, 0.16, 0.11);
    for (let u = m - HALF; u < m + HALF; u += 0.15) flat(u, u + 0.025, y + 0.08, y + 0.92, 0.14);
  }
}

/** A bay bowed all the way up, `w` metres wide and `out` before the wall it stands on, which lies `back` metres behind this one: on every floor a band of glass between fronts in `hex`, a flat half-moon of `lid` on top. */
export function glassbow({ t, at, paint, ux, uy, nx, ny }, { hex, glass = '#3a464d', frame = '#e4e3de', lid, w, out, back }, { L, eaves, floors, foot }) {
  const N = 8, fh = eaves / floors, P = (i, k = 1) => [L / 2 - Math.cos((Math.PI * i) / N) * (w / 2) * k, Math.sin((Math.PI * i) / N) * out * k - back];
  const side = (i, y0, y1, a = 0, b = 1, k = 1, clear) => {
    const p = P(i, k), q = P(i + 1, k), l = Math.hypot(q[0] - p[0], q[1] - p[1]), gu = (p[1] - q[1]) / l, go = (q[0] - p[0]) / l, X = (s) => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
    t.setNormal(ux * gu + nx * go, 0, -(uy * gu + ny * go));
    for (const [s, y, tu, tv] of [[a, y0, 0.3, 0.6], [b, y0, 2.7, 0.6], [b, y1, 2.7, 2.4], [a, y1, 0.3, 2.4]]) { const [u, o] = X(s); if (clear) at(u, y, o, tu, tv, 3, 3); else at(u, y, o); } t.quad();
  };
  const all = (...a) => { for (let i = 0; i < N; i++) side(i, ...a); };
  for (let f = 0; f < floors; f++) {
    const sill = f * fh + 0.85, head = (f + 1) * fh - 0.4;
    paint(hex); all(f ? f * fh - 0.4 : foot, sill);
    paint(frame); all(sill, head); paint(glass); t.setFac(MODERN, 200, 1, 0); all(sill + 0.07, head - 0.07, 0.05, 0.95, 1.012, true);
  }
  paint(hex); all(floors * fh - 0.4, eaves);
  paint(lid); all(eaves, eaves + 0.22, 0, 1, 1.07);
  for (const [y, up] of [[eaves + 0.22, 1], [eaves, -1]]) {
    t.setNormal(0, up, 0);
    for (let i = 0; i < N; i++) { const p = [[L / 2, -back], P(i, 1.07), P(i + 1, 1.07), P(i + 1, 1.07)]; for (const [u, o] of up > 0 ? p : p.reverse()) at(u, y, o); t.quad(); }
  }
}
