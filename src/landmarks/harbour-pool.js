// The harbour pool in Frihamnen (Jubileumsbadet), after a photo of June 2023 (docs/reference/landmarks-compared.md): pale boards on low
// pontoons, a round pool with a walkway on pale green posts above it, two white bridges from the shore, steps to sit on with
// a wall of grey sheet, and an old concrete dolphin with a tall lamp mast. Outlines from the map, levels in bridges/harbour-pool.js.
// Drawn with the sculptor of landmarks-river.js in metres east and north; heights count from the ground of the harbour.
import { BASIN, DECKS, DOLPHIN, HIGH, LANES, LOW, ROUND, STAND, STEPS, WATER, WAYS } from '../bridges/harbour-pool.js';

const BOARDS = ['#a39882', '#998e7a', '#ab9f8a', '#928774', '#9f947f', '#b1a691'], GAP = '#6d6456', EDGE = '#8f8676';
const CONCRETE = '#b9b8b1', FLOAT = '#d0d0ca', WET = '#6f7159', OLD = '#8a8781', DAMP = '#6a6863';
const GREEN = '#a9c9b6', WHITE = '#e6e9e6', RAIL = '#4c4a47', STEEL = '#c3c7c8', SHEET = '#a4a9ab', RIBS = '#969b9e', MAST = '#55595b', LAMP = { hex: '#f3efe2', g: 0.05, lit: 1.2 };
const CLOTH = ['#d9747c', '#9dbbd8', '#f3efe6', '#a9d0c8', '#ecb4bb', '#7f9cc4', '#f3efe6'], POOL = '#7fc4bf', BUOY = '#d2603a';
const chance = (k) => Math.abs(Math.sin(k * 127.1) * 43758.5453) % 1;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (a) => Math.hypot(a[0], a[1]);
const mix = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);

/** The part of a convex polygon where fn(point) >= 0. */
function cut(p, fn) {
  const out = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], x = fn(a), y = fn(b);
    if (x >= 0) out.push(a);
    if ((x >= 0) !== (y >= 0)) out.push(mix(a, b, x / (x - y)));
  });
  return out;
}

const BOARD = 0.29; // m: two boards drawn as one
/** Boards across the longest side of a convex ring, in bays as long as the planks. */
function boards(s, ring, y, seed) {
  let best = 0, d = [1, 0];
  ring.forEach((a, i) => { const e = sub(ring[(i + 1) % ring.length], a), l = len(e); if (l > best) { best = l; d = [e[0] / l, e[1] / l]; } });
  const along = (p) => p[0] * d[0] + p[1] * d[1], across = (p) => p[1] * d[0] - p[0] * d[1], us = ring.map(along), vs = ring.map(across);
  const u0 = Math.min(...us), n = Math.ceil((Math.max(...us) - u0) / BOARD), v0 = Math.min(...vs), v1 = Math.max(...vs), bays = Math.max(1, Math.round((v1 - v0) / 3.6)), bay = (v1 - v0) / bays;
  s.poly(ring.map((p) => [...p, y - 0.02]), GAP);
  for (let b = 0; b < bays; b++) {
    const strip = cut(cut(ring, (p) => across(p) - v0 - b * bay - (b ? 0.01 : 0)), (p) => v0 + (b + 1) * bay - across(p));
    for (let i = 0; i < n && strip.length > 2; i++) {
      const p = cut(cut(strip, (q) => along(q) - u0 - i * BOARD), (q) => u0 + (i + 1) * BOARD - 0.012 - along(q));
      if (p.length > 2) s.poly(p.map((q) => [...q, y]), BOARDS[Math.floor(chance(i * 3.1 + b * 17.3 + seed * 41.7) * BOARDS.length)]);
    }
  }
}

/** Side of a pontoon from a to b, water to the right of it: a timber edge over the float, dark and green at the waterline. */
function side(s, a, b, float = EDGE) {
  const face = (y0, y1, k) => s.quad([...a, y0], [...b, y0], [...b, y1], [...a, y1], k);
  face(LOW - 0.24, LOW, EDGE); face(WATER + 0.16, LOW - 0.24, float); face(WATER - 0.6, WATER + 0.16, WET);
}

/** Handrail with thin wires along points [e, n, y] at its foot. */
function rail(s, line, step = 1.9) {
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], up = (p, h) => [p[0], p[1], p[2] + h], n = Math.max(1, Math.round(len(sub(b, a)) / step));
    s.beam(up(a, 1.08), up(b, 1.08), 0.024, 0.024, RAIL, 4);
    for (let j = i > 1 ? 1 : 0; j <= n; j++) { const p = mix(a, b, j / n); s.beam(up(p, -0.15), up(p, 1.08), 0.022, 0.022, RAIL, 4); }
    for (const h of [0.28, 0.55, 0.82]) s.rope(up(a, h), up(b, h));
  }
}

/** The line `out` metres to the left of points [e, n, y] (negative: right). */
function beside(line, out) {
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], d = sub(b, a), l = len(d);
    return [p[0] - (d[1] / l) * out, p[1] + (d[0] / l) * out, p[2]];
  });
}

/** Boards laid across a way, with the beams that carry it. */
function way(s, line, half, thick, k, seed) {
  const L = beside(line, half), R = beside(line, -half);
  for (let i = 1; i < line.length; i++) {
    const n = Math.max(1, Math.round(len(sub(line[i], line[i - 1])) / BOARD));
    for (let j = 0; j < n; j++) {
      const at = (e, t) => mix(e[i - 1], e[i], t);
      const end = (j + 0.94) / n;
      s.quad(at(R, j / n), at(R, end), at(L, end), at(L, j / n), BOARDS[Math.floor(chance(j * 5.3 + i * 11.9 + seed) * BOARDS.length)]);
    }
    const low = (p) => [p[0], p[1], p[2] - thick], gap = (p) => [p[0], p[1], p[2] - 0.02];
    s.quad(gap(R[i - 1]), gap(R[i]), gap(L[i]), gap(L[i - 1]), GAP);
    s.quad(low(R[i - 1]), low(R[i]), R[i], R[i - 1], k); s.quad(low(L[i]), low(L[i - 1]), L[i - 1], L[i], k);
    s.quad(low(L[i - 1]), low(L[i]), low(R[i]), low(R[i - 1]), GAP);
  }
}

/** A white truss to each side of the way from a to b, as high as a handrail and a bit. */
function truss(s, a, b, half) {
  const l = len(sub(b, a)), n = Math.round(l / 1.45), H = 1.25;
  for (const o of [half + 0.06, -half - 0.06]) {
    const [p, q] = beside([a, b], o), at = (t, h) => { const m = mix(p, q, t); m[2] += h; return m; };
    s.beam(at(0, H), at(1, H), 0.075, 0.075, WHITE, 4); s.beam(at(0, -0.12), at(1, -0.12), 0.09, 0.09, WHITE, 4);
    for (let i = 0; i <= n; i++) {
      s.beam(at(i / n, -0.1), at(i / n, H), 0.04, 0.04, WHITE, 4);
      if (i < n) s.beam(at((i + (i % 2 ? 1 : 0)) / n, -0.1), at((i + (i % 2 ? 0 : 1)) / n, H), 0.032, 0.032, WHITE, 4);
    }
  }
}

/** Two bent tubes over the edge with rungs down into the water; (de, dn) points to the water. */
function ladder(s, e, n, de, dn) {
  const at = (o, w, y) => [e + de * o - dn * w, n + dn * o + de * w, y];
  for (const w of [-0.25, 0.25]) {
    const line = [at(-0.55, w, LOW), at(-0.5, w, LOW + 0.75), at(-0.3, w, LOW + 0.95), at(-0.05, w, LOW + 0.85), at(0.1, w, LOW + 0.5), at(0.12, w, WATER - 0.7)];
    for (let i = 1; i < line.length; i++) s.beam(line[i - 1], line[i], 0.024, 0.024, STEEL, 6, true);
  }
  for (const y of [LOW - 0.1, LOW - 0.38, LOW - 0.66]) s.beam(at(0.12, -0.25, y), at(0.12, 0.25, y), 0.02, 0.02, STEEL, 4);
}

/** Lamp on a thin pole: an arm with a small bell. */
function lampPost(s, e, n, y, de, dn) {
  s.beam([e, n, y], [e, n, y + 3.4], 0.035, 0.03, RAIL, 6, true);
  s.beam([e, n, y + 3.4], [e + de * 0.5, n + dn * 0.5, y + 3.55], 0.025, 0.025, RAIL, 4);
  s.beam([e + de * 0.5, n + dn * 0.5, y + 3.22], [e + de * 0.5, n + dn * 0.5, y + 3.55], 0.16, 0.05, RAIL, 8, true);
  s.lamp(e + de * 0.5, n + dn * 0.5, y + 3.15, de, dn, true);
}

export function harbourPool(s) {
  s.detailsFirst = true;
  s.finish([GREEN, WHITE], 0.5); s.finish([RAIL, MAST], 0.6); s.finish([STEEL], 0.35); s.finish([SHEET, RIBS], 0.45);
  s.photo([CONCRETE, FLOAT, OLD, DAMP], 'concrete');
  s.at(0, 0, 0);

  // ---------- The low level.
  DECKS.forEach(({ ring }, i) => boards(s, ring, LOW, i + 1));
  // Outer sides, in order round the water: only where no other deck goes on.
  const inside = ([e, n], r) => r.every((a, i) => { const b = r[(i + 1) % r.length]; return (b[0] - a[0]) * (n - a[1]) - (b[1] - a[1]) * (e - a[0]) > -1e-6; });
  const wet = (p) => !DECKS.some((d) => inside(p, d.ring)) && !ringed(p);
  const ringed = ([e, n]) => { const r = Math.hypot(e - ROUND.e, n - ROUND.n); return r > ROUND.inner && r < ROUND.outer; };
  for (const { ring } of DECKS) ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], d = sub(b, a), l = len(d), n = Math.max(1, Math.ceil(l / 0.5)), o = [(d[1] / l) * 0.12, (-d[0] / l) * 0.12];
    let from = null;
    for (let k = 0; k <= n; k++) {
      const m = mix(a, b, (k + 0.5) / n), open = k < n && wet([m[0] + o[0], m[1] + o[1]]);
      if (open && from === null) from = k;
      if (!open && from !== null) { side(s, mix(a, b, from / n), mix(a, b, k / n)); from = null; }
    }
  });
  // Beams that close the long pool and the basin at their far ends.
  const beam = (a, b, w, k) => {
    const d = sub(b, a), l = len(d), n = [-(d[1] / l) * w, (d[0] / l) * w], r = [a, b, [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]];
    s.poly(r.map((p) => [...p, LOW - 0.08]), k); r.forEach((p, i) => { const q = r[(i + 1) % 4]; s.quad([...p, WATER + 0.12], [...q, WATER + 0.12], [...q, LOW - 0.08], [...p, LOW - 0.08], k); s.quad([...p, WATER - 0.6], [...q, WATER - 0.6], [...q, WATER + 0.12], [...p, WATER + 0.12], WET); });
  };
  beam(LANES[0], LANES[1], 0.55, EDGE); beam(BASIN[0], BASIN[1], -0.6, EDGE);
  BASIN.forEach((a, i) => { const b = BASIN[(i + 1) % 4], d = sub(b, a), l = len(d), o = [(-d[1] / l) * 0.03, (d[0] / l) * 0.03]; s.quad([b[0] - o[0], b[1] - o[1], LOW - 0.3], [a[0] - o[0], a[1] - o[1], LOW - 0.3], [a[0] - o[0], a[1] - o[1], LOW - 0.02], [b[0] - o[0], b[1] - o[1], LOW - 0.02], POOL, true); });

  // The round pool: a float of white concrete with a rim of boards on the inside.
  const N = 48, on = (r, i, y) => { const a = (i / N) * 2 * Math.PI, p = [ROUND.e + r * Math.cos(a), ROUND.n + r * Math.sin(a)]; return y === undefined ? p : [...p, y]; };
  const { inner, outer } = ROUND, RIM = inner + 1;
  for (let i = 0; i < N; i++) {
    const j = i + 1, m = (i + 0.5);
    s.quad(on(RIM, i, LOW + 0.012), on(outer, i, LOW + 0.012), on(outer, j, LOW + 0.012), on(RIM, j, LOW + 0.012), CONCRETE);
    s.quad(on(inner, i, LOW), on(RIM, i, LOW), on(RIM, j, LOW), on(inner, j, LOW), GAP);
    for (let k = 0; k < 3; k++) { const t0 = i + k / 3, t1 = i + (k + 0.96) / 3; s.quad(on(inner, t0, LOW + 0.02), on(RIM, t0, LOW + 0.02), on(RIM, t1, LOW + 0.02), on(inner, t1, LOW + 0.02), BOARDS[Math.floor(chance(i * 3 + k) * 6)]); }
    for (const [y0, y1, k] of [[WATER - 0.6, WATER + 0.14, WET], [WATER + 0.14, LOW + 0.012, FLOAT]]) s.quad(on(outer, i, y0), on(outer, j, y0), on(outer, j, y1), on(outer, i, y1), k);
    for (const [y0, y1, k] of [[WATER - 0.6, WATER + 0.14, WET], [WATER + 0.14, LOW + 0.02, EDGE]]) s.quad(on(inner, j, y0), on(inner, i, y0), on(inner, i, y1), on(inner, j, y1), k);
    if (i % 8 === 4) { const p = on(outer + 0.12, m, WATER + 0.12); s.beam([p[0], p[1], WATER - 0.05], [p[0], p[1], WATER + 0.3], 0.16, 0.1, WHITE, 8, true); } // small floats hang on the outside
  }

  // ---------- The walkway: along the shore's line to the round pool, and round it.
  const [bridge, walk, landing, stair, west] = WAYS, circle = Array.from({ length: N + 1 }, (_, i) => on(ROUND.walk, i, HIGH)), W = walk.half;
  way(s, bridge.line, W, 0.22, WHITE, 1); truss(s, ...bridge.line, W);
  way(s, west.line.slice(1), W, 0.22, WHITE, 2); truss(s, west.line[1], west.line[2], W);
  way(s, walk.line, W, 0.26, GREEN, 3); way(s, circle, W, 0.26, GREEN, 4); way(s, landing.line, landing.half, 0.22, GREEN, 5);
  const posts = (p, d) => {
    for (const o of [W - 0.12, 0.12 - W]) s.beam([p[0] - d[1] * o, p[1] + d[0] * o, LOW], [p[0] - d[1] * o, p[1] + d[0] * o, HIGH - 0.25], 0.075, 0.075, GREEN, 4);
    s.beam([p[0] - d[1] * W, p[1] + d[0] * W, HIGH - 0.33], [p[0] + d[1] * W, p[1] - d[0] * W, HIGH - 0.33], 0.09, 0.09, GREEN, 4);
  };
  for (let i = 0; i < N; i += 4) { const a = (i / N) * 2 * Math.PI; posts(on(ROUND.walk, i), [-Math.sin(a), Math.cos(a)]); }
  for (let i = 1; i < walk.line.length; i++) { const a = walk.line[i - 1], b = walk.line[i], d = sub(b, a), l = len(d); for (let t = 0.3; t < l - 0.5; t += 3.4) if (l > 2) posts(mix(a, b, t / l), [d[0] / l, d[1] / l]); }
  // Handrails, open where the stair leaves and where the walkway meets the circle.
  const clear = (line, gone) => { const out = [[]]; for (const p of line) if (gone(p)) { if (out.at(-1).length) out.push([]); } else out.at(-1).push(p); return out.filter((r) => r.length > 1); };
  const fine = (line, step) => line.flatMap((p, i) => { if (!i) return [p]; const a = line[i - 1], n = Math.max(1, Math.round(len(sub(p, a)) / step)); return Array.from({ length: n }, (_, k) => mix(a, p, (k + 1) / n)); });
  const far = (p, line, half) => line.every((b, i) => { if (!i) return true; const a = line[i - 1], d = sub(b, a), l2 = d[0] ** 2 + d[1] ** 2, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / l2)); return Math.hypot(p[0] - a[0] - t * d[0], p[1] - a[1] - t * d[1]) > half; });
  const thin = (line) => line.filter((p, i) => !(i % 4) || i === line.length - 1), ways = [];
  for (const o of [W - 0.05, 0.05 - W]) {
    for (const run of clear(fine(beside(walk.line, o), 0.4), (p) => !far(p, landing.line, landing.half + 0.12) || Math.hypot(p[0] - ROUND.e, p[1] - ROUND.n) < ROUND.walk + W)) ways.push(thin(run));
    for (const run of clear(fine(circle.map((p, i) => on(ROUND.walk + o, i, HIGH)), 0.35), (p) => !far(p, walk.line, W - 0.02))) ways.push(thin(run));
  }
  ways.forEach((line) => rail(s, line));
  { const [a, b] = beside(landing.line, 0.05 - landing.half), [c] = beside(landing.line, landing.half - 0.2); rail(s, [c, a, b]); for (const p of [mix(a, b, 0.04), b]) s.beam([p[0], p[1], LOW], [p[0], p[1], HIGH - 0.2], 0.07, 0.07, GREEN, 4); }
  // Pennants on a cord that hangs from post to post along the circle.
  for (let i = 0; i < 3 * N; i++) {
    const r = ROUND.walk + W, sag = (t) => HIGH + 1.02 - 0.5 * ((t * 3) % 6 / 6) * (1 - (t * 3) % 6 / 6), t0 = i / 3, p = on(r, t0), q = on(r, t0 + 0.26), y = sag(t0 + 1e-6), y1 = sag(t0 + 0.26);
    if (!far(p, walk.line, W + 0.3)) continue;
    const k = CLOTH[Math.floor(chance(i * 2.7) * CLOTH.length)], out = r + 0.03 + 0.09 * chance(i * 9.1);
    if (chance(i * 5.9) < 0.4) s.quad([...p, y], [...q, y1], [...on(out, t0 + 0.25), y1 - 0.27], [...on(out, t0 + 0.01), y - 0.27], k, true);
    else for (const [c, d] of [[[...p, y], [...q, y1]], [[...q, y1], [...p, y]]]) s.poly([c, d, [...on(out, t0 + 0.13), y - 0.33]], k);
    s.rope([...p, y], [...on(r, t0 + 1 / 3), sag(t0 + 0.3333)]);
  }
  // Two boards to jump from: one over the harbour, one over the pool.
  for (const [i, from, to] of [[41, ROUND.walk + W - 0.3, ROUND.walk + W + 1.5], [3, ROUND.walk - W + 0.3, ROUND.walk - W - 1.7]]) {
    const w = 0.9, a = on(from, i), b = on(to, i), way1 = [[...a, HIGH + 0.05], [...b, HIGH + 0.05]];
    way(s, way1, w / 2, 0.12, WHITE, i);
  }

  // The stair, open steps between green strings.
  const [top, foot] = stair.line, steps = 16;
  for (let i = 0; i < steps; i++) {
    const a = mix(top, foot, i / steps), b = mix(top, foot, (i + 1) / steps), y = a[2] - 0.02, [l0, l1] = beside([a, b], 0.75), [r0, r1] = beside([a, b], -0.75), at = (p, h) => [p[0], p[1], h];
    s.poly([at(r0, y), at(r1, y), at(l1, y), at(l0, y)], BOARDS[i % 6]); s.quad(at(r1, y - 0.05), at(l1, y - 0.05), at(l1, y), at(r1, y), EDGE);
  }
  for (const o of [0.8, -0.8]) {
    const [a, b] = beside(stair.line, o), dn = (p, h) => [p[0], p[1], p[2] + h];
    s.quad(dn(a, -0.28), dn(b, -0.28), dn(b, 0.04), dn(a, 0.04), GREEN, true); rail(s, [a, b], 1.5);
  }

  // ---------- Steps to sit on, their walls of upright grey sheet.
  const [sw, se, ne, nw] = STAND, ROWS = STEPS.n, topY = STEPS.top, first = STEPS.first;
  for (let i = 0; i < ROWS; i++) {
    const a = mix(sw, nw, i / ROWS), b = mix(se, ne, i / ROWS), c = mix(se, ne, (i + 1) / ROWS), d = mix(sw, nw, (i + 1) / ROWS), y = first + (i * (topY - first)) / (ROWS - 1), y0 = i ? y - (topY - first) / (ROWS - 1) : LOW;
    boards(s, [a, b, c, d], y, 60 + i); s.quad([...a, y0], [...b, y0], [...b, y], [...a, y], BOARDS[3]);
    s.quad([...b, LOW], [...c, LOW], [...c, y], [...b, y], SHEET); s.quad([...d, LOW], [...a, LOW], [...a, y], [...d, y], SHEET);
    if (i < ROWS - 1) { // half steps for the feet, beside the rail
      const u = mix(b, a, 0.04), v = mix(b, a, 0.26), w = (p, q) => mix(p, q, 0.5), h = y + (topY - first) / (ROWS - 1) / 2, c1 = mix(c, d, 0.04), d1 = mix(c, d, 0.26), u1 = w(u, c1), v1 = w(v, d1);
      s.poly([[...v1, h], [...u1, h], [...c1, h], [...d1, h]], CONCRETE); s.quad([...v1, y], [...u1, y], [...u1, h], [...v1, h], CONCRETE); s.quad([...u1, y], [...c1, y], [...c1, h], [...u1, h], CONCRETE); s.quad([...d1, y], [...v1, y], [...v1, h], [...d1, h], CONCRETE);
    }
  }
  s.quad([...ne, LOW], [...nw, LOW], [...nw, topY], [...ne, topY], SHEET);
  const yAt = (t) => first + Math.floor(Math.min(0.999, t) * ROWS) * (topY - first) / (ROWS - 1);
  for (const [a, b, h] of [[se, ne, yAt], [ne, nw, () => topY], [nw, sw, (t) => yAt(1 - t)]]) { // ribs of the sheet
    const d = sub(b, a), l = len(d), o = [(d[1] / l) * 0.035, (-d[0] / l) * 0.035], n = Math.round(l / 0.3);
    for (let i = 0; i < n; i++) { const p = mix(a, b, (i + 0.25) / n), q = mix(a, b, (i + 0.75) / n), y = h((i + 0.5) / n); s.quad([p[0] + o[0], p[1] + o[1], LOW], [q[0] + o[0], q[1] + o[1], LOW], [q[0] + o[0], q[1] + o[1], y], [p[0] + o[0], p[1] + o[1], y], RIBS); }
  }
  { const d = sub(ne, se), l = len(d), o = [(d[1] / l) * 0.06, (-d[0] / l) * 0.06], P = (t, y) => [se[0] + d[0] * t + o[0], se[1] + d[1] * t + o[1], y]; s.quad(P(0.6, LOW + 0.95), P(0.68, LOW + 0.95), P(0.68, LOW + 1.6), P(0.6, LOW + 1.6), RAIL); } // hatch
  const slope = (a, b) => rail(s, [[...mix(a, b, 0.02), first], [...mix(a, b, 0.98), topY]], 1.2);
  slope(mix(se, sw, 0.03), mix(ne, nw, 0.03)); slope(mix(sw, se, 0.03), mix(nw, ne, 0.03));
  rail(s, [[...mix(ne, nw, 0.03), topY], [...mix(nw, ne, 0.03), topY]]);

  // ---------- The dolphin with its mast.
  s.prism(DOLPHIN, -0.5, 0.75, OLD, OLD); s.prism(s.offset(DOLPHIN, -0.35), -2.4, -0.5, DAMP, DAMP, DAMP); s.prism(s.offset(DOLPHIN, 0.12), 0.45, 0.75, OLD, OLD, OLD);
  const [me, mn] = mix(DOLPHIN[3], DOLPHIN[1], 0.38), TOP = 28;
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    s.beam([me + i * 0.55, mn + j * 0.55, 0.75], [me + i * 0.28, mn + j * 0.28, TOP], 0.05, 0.04, MAST, 4);
    for (let y = 0.75, k = 0; y < TOP - 1; y += 1.4, k++) {
      const w = (h) => 0.55 - (0.27 * (h - 0.75)) / (TOP - 0.75), a = w(y), b = w(y + 1.4), [p, q] = k % 2 ? [[i, j], [-j, i]] : [[-j, i], [i, j]];
      s.beam([me + p[0] * a, mn + p[1] * a, y], [me + q[0] * b, mn + q[1] * b, y + 1.4], 0.022, 0.022, MAST, 4);
    }
  }
  s.box(me - 1.6, me + 1.6, mn - 0.35, mn + 0.35, TOP, TOP + 0.1, MAST); s.railing([[me - 1.6, mn - 0.35], [me + 1.6, mn - 0.35], [me + 1.6, mn + 0.35], [me - 1.6, mn + 0.35]], TOP + 0.1, 0.8, MAST, 1.6);
  for (const u of [-1.9, -0.7, 0.7, 1.9]) { s.box(me + u - 0.35, me + u + 0.35, mn - 0.75, mn - 0.4, TOP + 0.05, TOP + 0.4, MAST, MAST, LAMP); }
  s.beam([me - 2.2, mn - 0.55, TOP + 0.02], [me + 2.2, mn - 0.55, TOP + 0.02], 0.05, 0.05, MAST, 4);
  s.lamp(me, mn - 0.6, TOP - 0.1, 0, -1, true);
  for (let y = 1.1; y < 2; y += 0.3) s.beam([DOLPHIN[0][0] + 1, DOLPHIN[0][1] - 0.25, y - 2.6], [DOLPHIN[0][0] + 1.5, DOLPHIN[0][1] - 0.33, y - 2.6], 0.02, 0.02, STEEL, 4);

  // ---------- Ladders, lamps, a rail along the outside of the plaza.
  const on1 = (a, b, t, turn = 1) => { const d = sub(b, a), l = len(d), p = mix(a, b, t); ladder(s, p[0], p[1], (turn * d[1]) / l, (-turn * d[0]) / l); };
  on1(LANES[0], LANES[3], 0.14, 1); on1(LANES[0], LANES[3], 0.86, 1); on1(LANES[1], LANES[2], 0.12, -1); on1(LANES[1], LANES[2], 0.62, -1);
  on1(BASIN[1], BASIN[2], 0.5, -1); on1(BASIN[3], BASIN[0], 0.55, -1); on1(DECKS[1].ring[1], DECKS[1].ring[2], 0.7, 1);
  for (const i of [14, 33]) { const a = (i / N) * 2 * Math.PI, p = on(inner, i); ladder(s, p[0], p[1], -Math.cos(a), -Math.sin(a)); }
  const at = (d, i, t) => { const r = DECKS[d].ring; return [...mix(r[i], r[(i + 1) % r.length], t), LOW]; };
  rail(s, [at(6, 1, 0.52), at(6, 1, 0.985)]); rail(s, [at(9, 1, 0.05), at(9, 1, 0.97)]); rail(s, [at(7, 3, 0.03), at(7, 3, 0.95)]);
  for (const [t, d] of [[0.3, 1], [0.62, 1]]) { const p = at(1, 5, t); lampPost(s, p[0] + 0.25, p[1] - 0.1, LOW, 0.92 * d, -0.38 * d); }
  lampPost(s, ...at(7, 3, 0.5).slice(0, 2), LOW, 0.94, -0.33);
  { const p = on(ROUND.walk + W, 37); s.beam([...p, HIGH + 0.45], [...on(ROUND.walk + W + 0.08, 37), HIGH + 0.45], 0.36, 0.36, BUOY, 16, true); } // life ring
  return [STAND.map((p) => [...p])];
}
