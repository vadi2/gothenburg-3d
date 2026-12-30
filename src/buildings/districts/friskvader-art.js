// Pieces of front for Friskväderstorget and Sjumilaskolan in Norra Biskopsgården (T59), drawn with the pens of wall-art.js: bands of windows between concrete panels, flat bays with balconies beside them over
// a row of shops, gables with a strip of windows, the school's porches under copper, its red pillars and a painted gable. What each was read off: docs/reference/biskopsgarden-photos.md. The painting is our own.
import { hash01 } from '../../core/geo.js';
import { closed } from './lorensbergsgatan-art.js';
import { tools } from './wall-art.js';

const GLASS = ['#3a4144', '#3a4144', '#4a5254', '#7f8785', '#a4a8a2']; // the paler ones have curtains or a blind
const WHITE = '#e3e4df', DARK = '#2f2a28', CONCRETE = '#a2a29b';
const luck = (seed, k) => hash01(seed * 31.7 + k * 1.37);

/** One row of windows from `a` to `b`, `h` high round `y`: groups of `n` panes `w` metres wide with `gap` between them; `fill`: colour of the boards in the gaps, `rib`: of two grooves in them; `sash`: round the panes. Left out where `free(from, to, foot)` is false. */
function row({ paint, flat, pane }, { a, b, y, h, group: [n, w, gap], fill, rib, sash, out = 0.04 }, seed, free) {
  const cells = Math.max(1, Math.round((b - a) / (n * w + gap))), wide = (b - a) / cells, k = wide / (n * w + gap), pw = w * k, y0 = y - h / 2, y1 = y + h / 2;
  for (let i = 0; i < cells; i++) {
    const u = a + i * wide, p = u + (gap * k) / 2, q = p + n * pw;
    if (!free(u, u + wide, y0)) continue;
    if (fill) { paint(fill); flat(u, u + wide, y0 - 0.06, y1 + 0.06, out); }
    if (rib) { paint(rib); for (const e of [0.12, 0.28]) flat(q + e * k, q + (e + 0.05) * k, y0, y1, out + 0.01); }
    paint(sash); flat(p - 0.05, q + 0.05, y0 - 0.05, y1 + 0.05, out + 0.01);
    for (let j = 0; j < n; j++) pane(p + j * pw + 0.05, p + (j + 1) * pw - 0.05, y0 + 0.05, y1 - 0.05, out + 0.022, GLASS[Math.floor(luck(seed, i * 7.3 + j + y * 13) * GLASS.length)]);
  }
}
/** The pens for a side of what stands `out` metres before a wall at `u`: the right one, or the left one. */
const side = (t, { ax, ay, ux, uy, base, cap, eaves }, u, out, right) => {
  const nx = uy, ny = -ux, o = right ? out : 0, s = right ? -1 : 1;
  return tools(t, { ax: ax + ux * u + nx * o, ay: ay + uy * u + ny * o, ux: nx * s, uy: ny * s, base, cap, L: out, eaves });
};
/** A slope before the wall, from `y0` at `o0` metres before it down to `y1` at `o1`, seen from above and from below, with a gutter in `edge`. */
function lean({ t, at, nx, ny, paint, box }, a, b, y0, o0, y1, o1, hex, under, edge) {
  const l = Math.hypot(o1 - o0, y0 - y1), v = (o1 - o0) / l, c = (y0 - y1) / l;
  paint(hex); t.setNormal(nx * c, v, -ny * c); at(a, y1, o1); at(b, y1, o1); at(b, y0, o0); at(a, y0, o0); t.quad();
  paint(under); t.setNormal(-nx * c, -v, ny * c); at(b, y1 - 0.06, o1); at(a, y1 - 0.06, o1); at(a, y0 - 0.06, o0); at(b, y0 - 0.06, o0); t.quad();
  paint(edge); box(a, b, y1 - 0.13, y1 + 0.03, o1 + 0.05, o1 - 0.05);
}
/** A round post of eight sides, its middle `out` metres before the wall. */
function post({ t, at, ux, uy, nx, ny, paint }, u, out, r, y0, y1, hex) {
  paint(hex);
  for (let i = 0; i < 8; i++) {
    const g = (i * Math.PI) / 4, m = g + Math.PI / 8, P = (q) => [u + Math.cos(q) * r, out - Math.sin(q) * r], [a, b] = [P(g), P(g + Math.PI / 4)], c = Math.cos(m), s = -Math.sin(m);
    t.setNormal(ux * c + nx * s, 0, -(uy * c + ny * s)); at(a[0], y0, a[1]); at(b[0], y0, b[1]); at(b[0], y1, b[1]); at(a[0], y1, a[1]); t.quad();
  }
}

export const FRISKVADER = {
  /** A wall in `wall` with level rows of windows, see row(); `rows`: how high the middle of each is, or with `under` how far below the eaves, or [that, height of the windows]; `foot`: [colour, up to this height]; `joints`: colour of the joints between panels of
   * `every` metres; `pipes`: metres between the downpipes; `skip`: stretches [from, to, row] without windows, in all rows if none is named;
   * `doors`: where a door stands on the ground, without windows over it on that floor. */
  bands(pens, { wall, rows, under, h = 1.35, a = 0.3, b = 0.3, foot, joints, every = 5.5, pipes, skip = [], doors = [], ...look }, { L, eaves, foot: low, ground, seed }) {
    const { paint, plaster, flat, box } = pens, soil = (u) => ground(Math.min(1, Math.max(0, u / L)));
    plaster(wall); flat(0, L, low, eaves, 0.02);
    if (foot) { plaster(foot[0]); flat(0, L, low, foot[1], 0.03); }
    const mids = rows.map((r) => [].concat(r)).map(([y, own = h]) => [under ? eaves - y : y, own]);
    if (joints) { paint(joints); const n = Math.round(L / every); for (let i = 1; i < n; i++) flat((i * L) / n - 0.02, (i * L) / n + 0.02, Math.max(low, foot?.[1] ?? low), eaves, 0.03); }
    mids.forEach(([y, own], i) => row(pens, { ...look, a, b: L - b, y, h: own }, seed, (u, v, y0) => Math.max(soil(u), soil(v)) < y0 - 0.12
      && !skip.some(([p, q, only = i]) => only === i && u > p - 0.6 && v < q + 0.6) && !doors.some((m) => u < m + 0.75 && v > m - 0.75 && y0 < soil(m) + 2.3)));
    for (const m of doors) { const g = soil(m); paint(WHITE); flat(m - 0.62, m + 0.62, g, g + 2.22, 0.07); paint('#84524d'); flat(m - 0.52, m + 0.52, g + 0.04, g + 2.12, 0.08); pens.pane(m - 0.3, m + 0.3, g + 1.1, g + 1.95, 0.09); }
    if (pipes) { paint('#d5d6d1'); for (let u = 0.25; u < L; u += pipes) box(u - 0.06, u + 0.06, Math.max(low, soil(u)), eaves, 0.16); }
  },
  /** Flat bays `w` metres wide round each place in `at`, from `y0` up to the eaves, `out` metres before the wall, with windows round the corner too; to the left of each a stack of balconies `bw` metres wide with closed fronts in `rail`.
   * `door`: the bay goes down to the ground, with the way in under a small roof. */
  staircases(pens, { at, w = 5.2, out = 1, bw = 2.5, y0, rows, h = 1.35, wall, rail = WHITE, door, ...look }, on) {
    const { t, paint, plaster, flat, pane, box } = pens, bar = closed(pens), ys = rows.map((y) => (y < 0 ? on.eaves + y : y));
    for (const m of at) {
      const a = m - w / 2, b = m + w / 2, g = door ? on.ground(m / on.L) : -Infinity;
      plaster(wall); box(a, b, door ? Math.min(on.ground(a / on.L), on.ground(b / on.L)) - 0.3 : y0, on.eaves + 0.05, out);
      const sides = [side(t, on, a, out, 0), side(t, on, b, out, 1)];
      for (const y of ys) {
        if (y - h / 2 > g + 2.75) row(pens, { ...look, a: a + 0.05, b: b - 0.05, y, h, group: [2, 0.72, 0.3], out: out + 0.01 }, on.seed + m, () => true);
        paint(look.fill); sides[1].flat(0, out, y - h / 2 - 0.06, y + h / 2 + 0.06, 0.02);
        sides[1].pane(0.12, out - 0.12, y - h / 2, y + h / 2, 0.035);
        const floor = y - h / 2 - 0.92; // of the balcony, with its door
        paint(look.fill); flat(a - bw, a, floor, y + h / 2 + 0.06, 0.09); pane(a - 0.95, a - 0.15, floor + 0.12, y + h / 2, 0.1); pane(a - bw + 0.15, a - 1.1, y - h / 2 + 0.05, y + h / 2, 0.1);
        paint('#8d8f8a'); box(a - bw, a, floor - 0.16, floor, out + 0.08);
        paint(rail); bar(a - bw, a, floor - 0.1, floor + 0.98, out + 0.14, out + 0.08); bar(a - bw, a - bw + 0.06, floor - 0.1, floor + 0.98, out + 0.08, 0.1);
        paint('#6d706e'); bar(a - bw, a, floor + 1.06, floor + 1.1, out + 0.13, out + 0.09);
      }
      if (!door) continue;
      paint(WHITE); flat(m - 1.3, m + 1.3, g, g + 2.4, out + 0.02); box(m - 1.6, m + 1.6, g + 2.48, g + 2.62, out + 1.1, out);
      for (const s of [-1.2, 0.05]) pane(m + s, m + s + 1.15, g + 0.12, g + 2.3, out + 0.035);
    }
  },
  /** Shops under a canopy on thin white posts, where the ground lies no lower than `least` metres under the floor: dark frames on a white foot, here and there a shutter; at each place in `at` a glazed entrance under a roof of glass. Where it is lower: concrete, and the
   * entrance down at the ground. `roof`: colour of the canopy, none without it. `clear`: no door where the ground leaves it less height than this. */
  shoprow(pens, { at = [], w = 5.2, bay = 1, least = -0.9, roof, top = 3.3, deep = 2.4, step = 3.66, clear = 0 }, { L, foot: low, ground, seed }) {
    const { paint, plaster, flat, pane, box } = pens, bar = closed(pens), soil = (u) => ground(Math.min(1, Math.max(0, u / L)));
    let from = 0; while (from < L && soil(from) < least) from += 1;
    plaster(CONCRETE); if (from) flat(0, from, low, top, 0.035);
    paint(WHITE); flat(from, L, low, top, 0.035);
    const doors = at.map((m) => [m - w / 2, m + w / 2]), stops = [from, ...doors.flat().filter((u) => u > from), L];
    for (let i = 0; i < stops.length - 1; i += 1) {
      const [a, b] = [stops[i], stops[i + 1]];
      if (b - a < 1.5 || doors.some(([p]) => Math.abs(p - a) < 0.1)) continue;
      const n = Math.max(1, Math.round((b - a) / step)), k = (b - a) / n;
      for (let j = 0; j < n; j++) {
        const u = a + j * k, v = u + k, kind = luck(seed, i * 9.1 + j), g = Math.max(0, soil((u + v) / 2));
        if (kind < 0.16) { paint('#b9bab5'); flat(u + 0.12, v - 0.12, g, 2.75, 0.05); paint('#a3a49f'); for (let y = g + 0.2; y < 2.7; y += 0.24) flat(u + 0.12, v - 0.12, y, y + 0.03, 0.056); continue; } // a shutter
        paint(DARK); flat(u + 0.08, v - 0.08, g + 0.42, 2.75, 0.05);
        const door = kind > 0.62 && 2.75 - g >= clear, c = door ? v - 1.15 : v - 0.14, m = Math.round((c - u) / 1.1);
        for (let q = 0; q < m; q++) pane(u + 0.14 + ((c - u - 0.14) * q) / m, u + 0.08 + ((c - u - 0.14) * (q + 1)) / m, g + 0.5, 2.68, 0.065, '#4b5250');
        if (door) { paint(DARK); flat(c, v - 0.08, g, 2.75, 0.055); pane(c + 0.1, v - 0.2, g + 0.15, 2.2, 0.07, '#4b5250'); }
      }
    }
    for (const [a, b] of doors) { // a glazed entrance in white frames
      const g = soil((a + b) / 2), y1 = g < least ? g + 2.5 : 2.75;
      paint(WHITE); flat(a + 0.2, b - 0.2, g, y1, 0.06);
      for (const [p, q] of [[0.3, 1.1], [1.25, 2.15], [2.25, 3.15], [3.3, w - 0.3]]) { pane(a + p, a + q, g + 0.75, y1 - 0.45, 0.075); pane(a + p, a + q, y1 - 0.36, y1 - 0.08, 0.075); }
      if (g < least) { paint(WHITE); box(a, b, y1 + 0.02, y1 + 0.2, 1.5); }
    }
    if (!roof) return;
    const posts = [], under = '#c9c9c3';
    for (let i = 0, a = from; i <= doors.length; i++) { // the canopy between two entrances, then the glass one of the next
      while (doors[i] && doors[i][0] < from) i++;
      const end = doors[i]?.[0] ?? L;
      if (end - a > 0.5) { lean(pens, a, end, top, 0, 2.78, deep, roof, under, WHITE); const n = Math.max(1, Math.round((end - a) / step)); for (let j = 0; j <= n; j++) posts.push(Math.min(end - 0.1, Math.max(a + 0.1, a + ((end - a) * j) / n))); }
      if (!doors[i]) break;
      const b = doors[i][1];
      paint('#7fae98'); box(end, b, top + 0.12, top + 0.34, bay + 0.06, bay - 0.01); lean(pens, end - 0.3, b + 0.3, top + 0.2, bay, 2.98, deep + 0.5, '#b4c3c0', '#c3cecb', WHITE); lean(pens, end, b, top, 0, top - 0.02, bay, under, under, under);
      a = b;
    }
    paint('#dcddd8'); for (const u of posts) bar(u - 0.05, u + 0.05, soil(u) - 0.2, 2.76, deep - 0.08, deep - 0.18);
  },
  /** A gable of tall concrete panels, `col`, with a joint at every floor, and up it a strip of windows: `strip`: [from, to, panes] of each column, ribs of concrete beside them, panels in `wall` between the floors; `corner`: [colour, from, up to], a foot that is higher from there on; `cells`: fields of solar cells, [from, to, low, high]. */
  gablestrip(pens, { col, wall, strip, rows, h = 1.35, fill, sash, y0, foot, corner, cells = [], floor = 2.79 }, { L, eaves, foot: low, ground, seed }) {
    const { paint, plaster, flat, pane, box } = pens, ys = rows.map((y) => (y < 0 ? eaves + y : y)), a = strip[0][0], b = strip.at(-1)[1], soil = Math.max(ground(a / L), ground(b / L));
    plaster(col); flat(0, L, low, eaves, 0.02); plaster(wall); flat(a, b, low, eaves, 0.03);
    if (foot) { plaster(foot[0]); flat(0, L, low, foot[1], 0.035); }
    if (corner) { plaster(corner[0]); flat(corner[1], L, low, corner[2], 0.036); }
    paint('#8f908a'); for (const y of ys) for (const [p, q] of [[0, a], [b, L]]) flat(p, q, y - floor / 2, y - floor / 2 + 0.05, 0.03);
    ys.forEach((y, i) => {
      if (soil > y - h / 2 - 0.12) return;
      for (const [p, q, n] of strip) {
        paint(fill); flat(p, q, y - h / 2 - 0.06, y + h / 2 + 0.06, 0.05); paint(sash); flat(p + 0.08, q - 0.08, y - h / 2, y + h / 2, 0.06);
        for (let j = 0; j < n; j++) { const w = (q - p - 0.24) / n; pane(p + 0.12 + j * w + 0.04, p + 0.12 + (j + 1) * w - 0.04, y - h / 2 + 0.06, y + h / 2 - 0.06, 0.07, GLASS[Math.floor(luck(seed, i * 5.1 + j + p) * GLASS.length)]); }
      }
    });
    paint(CONCRETE); for (const u of [a - 0.12, ...strip.slice(0, -1).map(([, q], i) => (q + strip[i + 1][0]) / 2), b + 0.12]) box(u - 0.1, u + 0.1, Math.max(low, y0 ?? low), eaves, 0.16);
    for (const [p, q, c, d] of cells) {
      const n = Math.round(q - p), m = Math.round((d - c) / 1.7);
      paint('#222d47'); box(p, q, c, d, 0.14); paint('#56637e');
      for (let i = 0; i <= n; i++) { const u = p + ((q - p) * i) / n; flat(Math.max(p, u - 0.015), Math.min(q, u + 0.015), c, d, 0.147); }
      for (let i = 0; i <= m; i++) { const y = c + ((d - c) * i) / m; flat(p, q, Math.max(c, y - 0.015), Math.min(d, y + 0.015), 0.147); }
    }
  },
  /** The shop: brick on a pale foot, a thin row of windows high up behind bars, a white board without a name, a broad edge of concrete; `doors`: [from, to] of its glazed way in. */
  market({ paint, brick, plaster, flat, pane, box }, { col, doors }, { L, eaves, foot: low, seed }) {
    const e = eaves, y1 = e - 1.02, y0 = y1 - 0.62;
    brick(col); flat(0, L, low, y0 - 0.08, 0.03); paint('#c4c1b6'); box(0, L, low, 0.28, 0.07);
    paint('#33302e'); flat(0, L, y0 - 0.08, y1, 0.03);
    for (let u = 0.5, i = 0; u < L - 1; i++) { // panes of two lengths with a post now and then
      const w = Math.min([2.3, 0.9, 2.3, 1.6][Math.floor(luck(seed, i) * 4)], L - 0.5 - u);
      paint('#23201f'); flat(u - 0.05, u + w + 0.05, y0 - 0.05, y1 - 0.03, 0.045); paint('#8d625b'); flat(u, u + w, y0, y1 - 0.08, 0.055);
      paint('#b0aaa3'); for (let q = u + 0.12; q < u + w; q += 0.24) flat(q - 0.012, q + 0.012, y0, y1 - 0.08, 0.062); // bars
      u += w + 0.35;
    }
    paint('#dfdfda'); box(0, L, y1, y1 + 0.44, 0.42); plaster('#8f8d86'); box(-0.5, L + 0.5, y1 + 0.44, e, 0.6);
    if (doors) { const [a, b] = doors, n = Math.round((b - a) / 1.1); paint('#33302e'); flat(a, b, -0.05, y1, 0.08); for (let i = 0; i < n; i++) { const w = (b - a - 0.1) / n; pane(a + 0.1 + i * w, a + (i + 1) * w, 0.08, y1 - 0.12, 0.095, '#4b5250'); } }
  },
  /** The school's small porches, `l` metres long to the right of each place in `at`: a room of plaster with a dark red door, the way in beside it, and over both a roof of green copper, bent like a cigar. */
  cigars(pens, { at, l = 7.6, out = 2.2, wall, copper = '#86b19b', door = '#84524d' }, { L, foot: low, ground }) {
    const { t, at: put, nx, ny, paint, plaster, flat, pane, box } = pens, bar = closed(pens), N = 10;
    for (const a of at) {
      const g = Math.min(ground(a / L), ground((a + l) / L)), h = Math.max(ground(a / L), ground((a + l) / L)) + 2.35, body = a + l * 0.58, o = out + 0.35, Y = (i) => h + 0.12 + 0.62 * (1 - ((2 * i) / N - 1) ** 2), U = (i) => a - 0.45 + ((l + 0.9) * i) / N;
      plaster(wall); box(a, body, Math.max(low, g - 0.3), h, out); paint(door); flat(a + 2.6, a + 3.6, g, g + 2.05, out + 0.02); paint(DARK); flat(a + 0.7, a + 1.05, g + 1.2, g + 1.75, out + 0.02);
      paint(door); flat(body + 0.3, a + l - 0.3, g, g + 2.2, 0.06); for (const p of [0.42, 1.55]) pane(body + p, body + p + 0.95, g + 0.9, g + 2.05, 0.075);
      paint('#8d8f8a'); bar(a + l - 0.35, a + l - 0.25, g - 0.2, h + 0.3, out, out - 0.1);
      for (let i = 0; i < N; i++) {
        const u = U(i), v = U(i + 1), y = Y(i), z = Y(i + 1), d = Math.hypot(v - u, z - y), s = (z - y) / d, c = (v - u) / d;
        paint(copper); t.setNormal(-s * pens.ux, c, s * pens.uy); put(u, y, o); put(v, z, o); put(v, z + 0.18, 0); put(u, y + 0.18, 0); t.quad(); // the sheet
        t.setNormal(nx, 0, -ny); put(u, y - 0.2, o); put(v, z - 0.2, o); put(v, z, o); put(u, y, o); t.quad(); // its edge
        paint('#55685f'); put(u, y - 0.2, o + 0.012); put(u + 0.045, y - 0.2, o + 0.012); put(u + 0.045, y, o + 0.012); put(u, y, o + 0.012); t.quad();
        paint('#b9ad8c'); t.setNormal(s * pens.ux, -c, -s * pens.uy); put(v, z - 0.2, o); put(u, y - 0.2, o); put(u, y - 0.2, 0); put(v, z - 0.2, 0); t.quad(); // from below
        if (v <= body + 0.5) { plaster(wall); pens.quad([[Math.max(a, u), h], [Math.min(body, v), h], [Math.min(body, v), z - 0.2], [Math.max(a, u), y - 0.2]], out); }
      }
    }
  },
  /** What is seen from below of a part that hangs in the air, `deep` metres in from this wall: the walls of extrude.js have no floor under them. */
  underside({ t, at, paint }, { hex, deep }, { L }) {
    paint(hex); t.setNormal(0, -1, 0); at(L, 0.01, 0); at(0, 0.01, 0); at(0, 0.01, -deep); at(L, 0.01, -deep); t.quad();
  },
  /** Round pillars in `hex` before the wall, `out` metres from it, one every `step` metres up to `top`. */
  pillars(pens, { hex, out, r = 0.17, step, top }, { L, ground }) {
    const n = Math.round(L / step); for (let i = 0; i <= n; i++) { const u = 0.3 + ((L - 0.6) * i) / n; post(pens, u, out, r, ground(u / L) - 0.4, top, hex); }
  },
  /** The gable of a sports hall under a round roof that rises `rise` metres: a white ground floor with red doors behind posts, and before it, from `y0` up into the arch, a painting of our own: a wood with a sun, leaves and two at play. */
  mural(pens, { y0, rise, out = 0.4, doors, turn = 0 }, { L, eaves, ground, foot: low }) {
    const { paint, plaster, flat, box, quad } = pens, hw = L / 2, s = rise / hw, top = (u) => { const d = Math.min(u, L - u); return eaves + Math.min(2.2 * s * d, 0.35 * rise + 0.9 * s * d, 0.75 * rise + 0.25 * s * d) - 0.05; };
    const g = Math.min(ground(0.1), ground(0.9));
    plaster('#e2e2dc'); flat(0, L, low, y0, 0.03);
    for (const u of doors) { paint('#a5302c'); flat(u - 0.5, u + 0.5, g, g + 2.05, 0.05); }
    paint('#c9cac5'); for (let u = 0.3; u < L; u += 2.1) box(u - 0.06, u + 0.06, g - 0.3, y0, 0.16, 0.05);
    paint('#d9dad4'); box(0, L, y0 - 0.12, y0 + 0.02, out);
    const knees = [0, 0.27, 0.62, 1, 1.38, 1.73, 2].map((k) => k * hw), GREENS = ['#4c7f3d', '#38663c', '#7ea33f'];
    paint('#567f3c'); box(0, L, y0, eaves, out); for (let i = 0; i < 6; i++) quad([[knees[i], eaves], [knees[i + 1], eaves], [knees[i + 1], top(knees[i + 1])], [knees[i], top(knees[i])]], out);
    const disc = (m, y, r, hex, o, k = 1) => { paint(hex); const P = (i) => [m + Math.cos((i * Math.PI) / 6) * r, y + Math.sin((i * Math.PI) / 6) * r * k]; for (let i = 0; i < 3; i++) for (const e of [0, 6]) quad(e ? [P(i), P(i + 1), P(-i - 1), P(-i)] : [P(6 - i - 1), P(6 - i), P(6 + i), P(7 + i)], o); };
    const stroke = (p, w, hex, o) => { paint(hex); for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], l = Math.hypot(c - a, d - b), x = (-(d - b) / l) * w, y = ((c - a) / l) * w; quad([[a - x, b - y], [c - x, d - y], [c + x, d + y], [a + x, b + y]], o); } };
    const H = eaves - y0, X = (k) => (turn ? 1 - k : k) * L, Y = (k) => y0 + k * H, tall = (k, f) => y0 + f * (top(X(k)) - y0), o = out;
    for (let i = 0; i < 9; i++) { const k = (i + 0.5) / 9, w = L / 13; paint(['#263f34', '#345a3a', '#2f4c46'][i % 3]); quad([[X(k) - w, Y(0.02)], [X(k) + w, Y(0.02)], [X(k) + w * 0.5, tall(k, 0.62 + 0.3 * luck(3 + turn, i))], [X(k) - w * 0.4, tall(k, 0.6 + 0.3 * luck(5 + turn, i))]], o + 0.01); }
    disc(X(0.76), Y(0.72), H * 0.23, '#e0892f', o + 0.02); disc(X(0.76), Y(0.72), H * 0.15, '#efb64a', o + 0.028);
    for (let i = 0; i < 34; i++) { // leaves
      const u = X(0.06 + 0.88 * luck(11 + turn, i)), y = tall(0.06 + 0.88 * luck(11 + turn, i), 0.08 + 0.8 * luck(17 + turn, i)), a = luck(23, i) * 6.28, r = 0.35 + 0.5 * luck(29, i), c = Math.cos(a) * r, e = Math.sin(a) * r;
      paint([...GREENS, '#c96a2b', '#d9c04a', '#8c3b2c'][i % 6]); const q = [[u - c, y - e], [u + e * 0.4, y - c * 0.4], [u + c, y + e], [u - e * 0.4, y + c * 0.4]];
      if (q.every(([p, v]) => p > 0.1 && p < L - 0.1 && v > y0 + 0.05 && v < top(p))) quad(q, o + 0.034 + i * 0.0004);
    }
    for (const [k, y, m] of [[0.27, 0.5, 1], [0.55, 0.38, -1]]) { // two at play: head, shirt, arms and legs
      const u = X(k), v = Y(y), r = H * 0.13, line = '#efe6cf', z = o + 0.05, hip = v - H * 0.1;
      disc(u + 0.08 * m, v + H * 0.27, r * 0.85, line, z);
      stroke([[u - 0.1, hip], [u - 0.42 * m, v - H * 0.24], [u - 0.75 * m, v - H * 0.38]], 0.13, line, z); stroke([[u + 0.1, hip], [u + 0.5 * m, v - H * 0.2], [u + 0.42 * m, v - H * 0.4]], 0.13, line, z);
      stroke([[u - 0.95 * m, v + H * 0.02], [u - 0.5 * m, v - H * 0.02], [u, v + H * 0.12], [u + 0.55 * m, v + H * 0.13], [u + 0.95 * m, v + H * 0.3]], 0.09, line, z);
      paint(m > 0 ? '#d98a4a' : '#6f9fc0'); quad([[u - 0.27, hip - 0.12], [u + 0.27, hip - 0.12], [u + 0.36, v + H * 0.16], [u - 0.36, v + H * 0.16]], z + 0.006);
    }
    disc(X(0.42), Y(0.86), 0.28, '#efefe8', o + 0.055);
  },
};
