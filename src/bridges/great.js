// The two great river bridges above their decks, after photos (docs/reference/bridges-and-highways.md): Älvsborgsbron's
// concrete portals, truss and cables, and the four folded wedges between which Hisingsbron's middle span goes up.
// g: a bridge as groupMajors() in bridges.js makes it, with u along it and v across. structure: a Soup.
import { DROP } from '../core/low-water.js';

const LIFT_HALF = 18;          // m along Hisingsbron from the middle of its lifting span to its towers
const LIFT_AT = { x: 64.4, z: -857 }; // that middle, between the four towers on the aerial photo of 2025; the bridge's own middle lies 15 m further north
/** m along the bridge from there to a place at u; below 0: over the span. */
export const fromLift = (g, u) => Math.abs(u - g.uv(LIFT_AT)[0]) - LIFT_HALF;
const TOWER = 107 - DROP;      // m, top of Älvsborgsbron's towers
const BACK = 150;              // m from a tower to where its cables come down to the deck
const TRUSS = 5.6;             // m deep
const OUT = 2.1;               // m from the edge of the deck to the middle of a tower leg

/** Box between two heights, w0 x l0 at the foot and w1 x l1 at the top: half sizes across and along the bridge. */
function shaft(g, structure, u, v, h0, w0, l0, h1, w1, l1, colour) {
  const at = (h, w, l) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => { const [x, z] = g.at(u + p * l, v + q * w); return [x, h, z]; });
  const a = at(h0, w0, l0), b = at(h1, w1, l1);
  for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; structure.quad(...a[k], ...a[i], ...b[i], ...b[k], colour); }
  structure.quad(...b[0], ...b[1], ...b[2], ...b[3], colour);
}

/** Where the cables run: from the deck up to the towers at u0 and u1, and hanging between them. */
function cableOf(g, u0, u1) {
  const low = g.deckY((u0 + u1) / 2) + 3.5, y0 = g.deckY(u0 - BACK) + 0.4, y1 = g.deckY(u1 + BACK) + 0.4, top = TOWER + 0.3;
  return (u) => {
    if (u < u0) return top + ((y0 - top) * (u0 - u)) / BACK;
    if (u > u1) return top + ((y1 - top) * (u - u1)) / BACK;
    const t = (2 * (u - u0)) / (u1 - u0) - 1;
    return low + (top - low) * t * t;
  };
}

/** Älvsborgsbron between and above its towers at g.towers. Returns what is lit at night: the lines, as x, y, z, x, y, z, ..., and
 * the red lamps on the towers, as [x, y, z]. */
export function suspension(g, structure) {
  const [u0, u1] = g.towers, edges = [g.v0 - OUT, g.v1 + OUT], lit = [], red = [];
  const beam = (ua, va, ya, ub, vb, yb, w, colour) => {
    const [ax, az] = g.at(ua, va), [bx, bz] = g.at(ub, vb);
    structure.beam([ax, ya, az], [bx, yb, bz], w, w, colour);
  };
  for (const u of [u0, u1]) {
    const y = g.deckY(u), [va, vb] = edges, inner = 1.65, half = 1.45;
    for (const v of edges) {
      shaft(g, structure, u, v, -DROP - 1, 3.2, 3.6, 2.2, 3.2, 3.6, 'pylon');
      shaft(g, structure, u, v, 2.2, 2.05, 2.6, TOWER, 1.7, 2, 'pylon');
      shaft(g, structure, u, v, TOWER, 1.1, 1.5, TOWER + 0.9, 0.9, 1.2, 'girder'); // the saddle the cable lies in
      const [x, z] = g.at(u, v); red.push([x, TOWER + 1.3, z]);
    }
    // The beam at the top, whose underside runs into the legs in a curve; and one that carries the deck.
    for (const [top, deep, curve] of [[TOWER - 1.2, 4.4, 5], [y - TRUSS - 0.4, 3, 2]]) {
      const from = va + inner, to = vb - inner, N = 14, under = (v) => {
        const t = Math.min(1, Math.max(0, 1 - Math.min(v - from, to - v) / 7)); // rounding must not take it past 1
        return top - deep - curve * (1 - Math.sqrt(1 - t * t));
      };
      for (let i = 0; i < N; i++) {
        // Shorter pieces where it curves.
        const cut = (k) => from + (to - from) * (0.5 - 0.5 * Math.cos((Math.PI * k) / N)), v = cut(i), w = cut(i + 1);
        const p = [g.at(u - half, v), g.at(u - half, w), g.at(u + half, w), g.at(u + half, v)], a = under(v), b = under(w);
        structure.quad(p[0][0], a, p[0][1], p[1][0], b, p[1][1], p[1][0], top, p[1][1], p[0][0], top, p[0][1], 'pylon');
        structure.quad(p[2][0], b, p[2][1], p[3][0], a, p[3][1], p[3][0], top, p[3][1], p[2][0], top, p[2][1], 'pylon');
        structure.quad(p[0][0], a, p[0][1], p[1][0], b, p[1][1], p[2][0], b, p[2][1], p[3][0], a, p[3][1], 'pylon');
        structure.quad(p[0][0], top, p[0][1], p[1][0], top, p[1][1], p[2][0], top, p[2][1], p[3][0], top, p[3][1], 'pylon');
      }
    }
    // A thin lattice mast in the middle of the beam.
    const mid = (va + vb) / 2, foot = TOWER - 1.2, r = 0.45;
    { const [x, z] = g.at(u, mid); red.push([x, foot + 9.3, z]); }
    for (const [p, q] of [[-r, -r], [r, -r], [r, r], [-r, r]]) {
      beam(u + p, mid + q, foot, u + p, mid + q, foot + 9, 0.05, 'girder');
      for (let h = 0; h < 9; h += 1.5) beam(u + p, mid + q, foot + h, u - q, mid + p, foot + h + 1.5, 0.03, 'girder');
    }
  }

  const cable = cableOf(g, u0, u1), N = 36, step = (u1 - u0) / N;
  for (const v of edges) {
    const side = v < 0 ? 1 : -1, chord = v + side * (OUT - 0.4); // the truss lies under the edge of the deck
    for (let i = 0; i < N; i++) {
      const a = u0 + i * step, b = a + step, m = (a + b) / 2, ya = g.deckY(a) - 0.75, yb = g.deckY(b) - 0.75, ym = (ya + yb) / 2 - TRUSS;
      beam(a, v, cable(a), b, v, cable(b), 0.34, 'cable');
      beam(a, chord, ya, b, chord, yb, 0.36, 'truss');
      if (i) beam(a - step / 2, chord, (g.deckY(a - step) - 0.75 + ya) / 2 - TRUSS, m, chord, ym, 0.36, 'truss');
      beam(a, chord, ya, m, chord, ym, 0.2, 'truss'); beam(m, chord, ym, b, chord, yb, 0.2, 'truss');
      beam(m, chord, (ya + yb) / 2, m, chord, ym, 0.12, 'truss');
      if (i) { // a pair of hangers on a bracket
        for (const o of [-0.35, 0.35]) beam(a + o, v, ya, a + o, v, cable(a + o), 0.045, 'cable');
        beam(a, v, ya, a, chord, ya, 0.22, 'truss');
      }
    }
    for (const [u, dir] of [[u0, -1], [u1, 1]]) {
      const end = u + dir * BACK;
      beam(u, v, cable(u), end, v, cable(end), 0.34, 'cable');
      shaft(g, structure, end, v, g.deckY(end) - 2.4, 1.2, 3.2, g.deckY(end) + 1.1, 0.9, 2.4, 'pylon');
    }
    for (let i = -1; i <= N; i++) {
      const a = i < 0 ? u0 - BACK : u0 + i * step, b = i < 0 ? u0 : i === N ? u1 + BACK : a + step;
      for (const u of [a, b]) { const [x, z] = g.at(u, v); lit.push(x, cable(u) + 0.4, z); }
    }
  }
  // Cross beams with a bottom bar from truss to truss, seen from the quays below.
  const left = g.v0 + 0.4, right = g.v1 - 0.4;
  for (let i = 0; i < N; i++) {
    const m = u0 + (i + 0.5) * step, y = g.deckY(m) - 0.75;
    beam(m, left, y - TRUSS, m, right, y - TRUSS, 0.22, 'truss');
    beam(m, left, y - TRUSS, m, (left + right) / 2, y - 0.6, 0.14, 'truss'); beam(m, right, y - TRUSS, m, (left + right) / 2, y - 0.6, 0.14, 'truss');
    beam(u0 + i * step, left, y - 0.2, u0 + i * step, right, y - 0.2, 0.3, 'truss');
  }
  return { lit, red };
}

/** Hisingsbron: four wedges, upright towards the span that goes up, leaning on the other side, with a hood over the span. */
export function liftTowers(g, structure) {
  const mid = g.uv(LIFT_AT)[0], RISE = 31, THICK = 3.4;
  // Seen from the river: how wide it is at a height, and where across it the fold runs, from the span at the top to the far edge at the foot.
  for (const end of [-1, 1]) for (const side of [-1, 1]) {
    const u = mid + end * LIFT_HALF, deck = g.deckY(u), top = deck + RISE, hood = deck + RISE * 0.78, v = side < 0 ? g.v0 - 0.35 : g.v1 + 0.35;
    const levels = [[-DROP - 1, 3.7, 0.95, 0.8], [1.6, 4.6, 0.85, 0.9], [deck - 1, 7, 0.72, 1], [hood, 4.4, 0.24, 0.8], [top, 3.5, 0.08, 0.7]];
    const ring = ([h, w, fold, thick]) => [[0, 0], [w, 0], [w, 0.5 * thick], [w * fold, thick], [0, 0.72 * thick]].map(([p, q]) => {
      const [x, z] = g.at(u + end * p, v + side * q * THICK);
      return [x, h, z];
    });
    for (let i = 1; i < levels.length; i++) {
      const a = ring(levels[i - 1]), b = ring(levels[i]);
      for (let k = 0; k < 5; k++) { const n = (k + 1) % 5; structure.quad(...a[k], ...a[n], ...b[n], ...b[k], i === 1 ? 'pylon' : 'hull'); }
      if (i === levels.length - 1) { structure.quad(...b[0], ...b[1], ...b[2], ...b[3], 'hull'); structure.quad(...b[0], ...b[3], ...b[4], ...b[4], 'hull'); }
    }
    // The hood sticks out over the span; below it the dark slot with the ropes the span hangs on.
    const box = (p0, p1, q0, q1, h0, h1, slant, colour) => {
      const c = (p, q, h) => { const [x, z] = g.at(u - end * p, v + side * q); return [x, h, z]; };
      const a = [c(p0, q0, h0), c(p1, q0, h0 + slant), c(p1, q1, h0 + slant), c(p0, q1, h0)], b = [c(p0, q0, h1), c(p1, q0, h1), c(p1, q1, h1), c(p0, q1, h1)];
      for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; structure.quad(...a[k], ...a[n], ...b[n], ...b[k], colour); }
      structure.quad(...a.flat(), colour); structure.quad(...b.flat(), colour);
    };
    box(0, 1.7, 0, THICK * 0.62, hood, top, 1.1, 'hull');
    box(0, 0.03, 0.55, THICK * 0.5, deck - 1.5, hood, 0, 'girder');
    for (const q of [0.8, 1.1, 1.4]) {
      const [x, z] = g.at(u - end * 0.9, v + side * q);
      structure.beam([x, deck - 0.6, z], [x, hood + 0.8, z], 0.035, 0.035, 'girder');
    }
    // The arm of the span that the ropes hold.
    const [ax, az] = g.at(u - end * 0.9, v - side * 0.4), [bx, bz] = g.at(u - end * 0.9, v + side * 1.7);
    structure.beam([ax, deck - 0.8, az], [bx, deck - 0.8, bz], 0.4, 0.3, 'hull');
  }
}

/** How deep the band along the edge of a lift bridge's deck is at this place: deepest at the towers. */
export function bandDepth(g, p) {
  const u = fromLift(g, g.uv(p)[0]);
  return u < 0 ? 2.3 : 1.75 + 1.7 * Math.max(0, 1 - u / 34) ** 1.5;
}

/** A wall-like pier, narrow at the foot and opening towards the deck: b is a deck sample, half the width at the top. */
export function wedgePier(structure, b, y0, half) {
  const T = 0.65, foot = Math.min(half, 0.9 + 0.22 * half), top = b.y - 1.25, bend = Math.min(b.y - 2.4, y0 + (top - y0) * 0.55);
  const ring = (y, w) => [[-w, -T], [w, -T], [w, T], [-w, T]].map(([s, t]) => [b.x + b.nx * s - b.nz * t, y, b.z + b.nz * s + b.nx * t]);
  const rings = [ring(y0, foot), ring(bend, foot * 1.15), ring(top, half)];
  for (let i = 1; i < 3; i++) for (let k = 0; k < 4; k++) { const n = (k + 1) % 4, p = rings[i - 1], q = rings[i]; structure.quad(...p[k], ...p[n], ...q[n], ...q[k], 'concrete'); }
}

/** Hisingsbron and Älvsborgsbron are drawn with thin bright lines at night: one pixel wide however far away. */
export function nightLines(ctx, lit) {
  const { THREE } = ctx, geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lit), 3));
  const mat = new THREE.LineBasicMaterial({ color: '#fff1d6', transparent: true, opacity: 0, depthWrite: false, name: 'bridge-lights' });
  const m = new THREE.LineSegments(geo, mat);
  m.name = 'bridge-lights'; m.visible = false;
  ctx.onUpdate(() => { const night = ctx.sky?.night ?? 0; m.visible = night > 0.05; mat.opacity = 0.9 * night; });
  return m;
}
