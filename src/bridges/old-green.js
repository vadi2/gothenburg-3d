// The green iron bridges over Stora Hamnkanalen, from Tyska bron to Palacehuset: pale green girders and flat arches between pillars of granite, and a railing of crossed bars.
// Off the photos in the city's document on the canal walls, spring 2025, and the aerial photo of that year (docs/reference/water-and-quays.md). Their widths: pipeline/brunnsparken_bridges.py.
import { lowWater } from '../core/low-water.js';
import { overWater } from './bommen.js';
import { NAMES } from './old-green-place.js';
import { SINGLE_UP } from './stone.js';

export const GREEN = '#93aa9d', RAIL_GREEN = '#54705c';
const RAIL = 1.08, INSIDE = 0.14; // m above the deck; from the edge of the deck in to the railing
const PILLAR = 1.3, OUT = 0.4;    // m above the deck, and how far a pillar stands out over the water

/**
 * spans: 'girder' or 'arch' from pillar to pillar; at: where the inner pillars stand, a share of the length; deep: m of the girder; low: m from the deck to where an arch begins;
 * half: half a pillar's length along the bridge; rail: 'full' for crosses and diamonds from top to bottom, 'half' for those of 1990, above a rail in the middle; lamps: at which pillars.
 */
const LOOKS = {
  'Tyska Bron': { spans: ['girder', 'arch', 'girder'], at: [0.385, 0.665], deep: 0.95, low: 1.5, half: 1.05, panel: 1.75, rail: 'full', lamps: [0, 1, 2, 3] },
  'Fontänbron': { spans: ['arch'], at: [], deep: 0.32, low: 1.45, half: 0.55, panel: 1.6, rail: 'half', lamps: [0, 1] },
  'Brunnsparksbron': { spans: ['girder'], at: [], deep: 0.42, half: 0.3, panel: 1.6, rail: 'half', lamps: [0, 1] },
  'Fredsbron': { spans: ['girder'], at: [], deep: 0.45, half: 0.45, panel: 1.6, rail: 'full', lamps: [0, 1] },
  'Palacehusets personalbro': { spans: ['girder'], at: [], deep: 0.42, half: 0.3, panel: 1.6, rail: 'full', lamps: [0] }, // its look is a guess, but for the two lamps
};
export const isOldGreen = (d) => !d.land && !d.rail && !!d.wet && NAMES.has(d.s.n);

/** Beams of green steel from quay to quay between Fontänbron and Fredsbron, that keep the walls apart. Higher than the real ones: the canal's water lies lower there, and the tour boats pass below. A point of each over the water, m, and the way across. */
const STRUTS = [[111.6, 28, 0.255, 0.967], [142.9, 18.6, 0.235, 0.972]];

const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });

/** Draws them between the edges of their decks, [{ d, side, pts: [{ x, y, z }] }]. Returns their lamps, [{ x, y, z, rot, up }], and the rings of the pillars, for riders to run into. */
export function drawOldGreen(sides, structure, inWater) {
  const lamps = [], walls = [], water = lowWater(0.1);
  for (const name of NAMES) {
    const edges = sides.filter((e) => e.d.s.n === name && e.pts.length > 2);
    // Fontänbron is two strips with the streets between them: of all edges the two that lie furthest apart.
    let pair = null, far = 0;
    const middle = (e) => mix(e.pts[0], e.pts[e.pts.length - 1], 0.5);
    for (const a of edges) for (const b of edges) { const p = middle(a), q = middle(b), l = Math.hypot(p.x - q.x, p.z - q.z); if (l > far) { far = l; pair = [a, b]; } }
    if (pair) drawOne(LOOKS[name], pair, structure, inWater, water, lamps, walls);
  }
  for (const s of sides.some((e) => e.d.s.n === 'Brunnsparksbron') ? STRUTS : []) drawStrut(s, structure, inWater, water);
  return { lamps, walls };
}

function drawOne(look, pair, structure, inWater, water, lamps, walls) {
  const foot = water - 0.5, lines = pair.map((e) => overWater(e.pts, inWater));
  if ((lines[0].at(1).x - lines[0].at(0).x) * (lines[1].at(1).x - lines[1].at(0).x) + (lines[0].at(1).z - lines[0].at(0).z) * (lines[1].at(1).z - lines[1].at(0).z) < 0) lines[1] = turned(lines[1]);
  if (lines[0].at(0).z > lines[0].at(1).z) lines.forEach((l, k) => { lines[k] = turned(l); }); // from north to south
  const across = lines.map((line, k) => { // out over the water, square to the edge
    const a = line.at(0), b = line.at(1), o = lines[1 - k].at(0.5), l = Math.hypot(b.x - a.x, b.z - a.z), x = (b.z - a.z) / l, z = (a.x - b.x) / l, s = Math.sign((a.x - o.x) * x + (a.z - o.z) * z);
    return { x: x * s, z: z * s };
  });
  const ends = [0, ...look.at, 1];
  const under = look.spans.map((kind, i) => (u) => { // m from the deck to the lower edge of a span
    if (kind === 'girder') return look.deep;
    const t = (2 * (u - ends[i])) / (ends[i + 1] - ends[i]) - 1;
    return 0.42 + (look.low - 0.42) * t * t;
  });
  lines.forEach((line, k) => {
    const n = across[k], at = (p, o, y) => [p.x + n.x * o, p.y + y, p.z + n.z * o], L = line.length;
    const band = (a, b, o, ya, yb, o2, ya2, yb2, colour = 'old-green') => structure.quad(...at(a, o, ya), ...at(b, o, yb), ...at(b, o2, yb2), ...at(a, o2, ya2), colour);
    // The deck may begin a step before the water does: its edge is closed there too, behind the girder.
    pair[k].pts.slice(1).forEach((q, i) => { const p = pair[k].pts[i]; band(p, q, 0, -0.32, -0.32, 0, 0.02, 0.02, 'dressed'); });
    look.spans.forEach((kind, i) => {
      const from = ends[i] + look.half / L, to = ends[i + 1] - look.half / L, m = Math.max(2, Math.round(((to - from) * L) / look.panel)), deep = under[i];
      const step = kind === 'arch' ? 2 : 1;
      for (let j = 0; j < m * step; j++) {
        const u = from + ((to - from) * j) / (m * step), v = from + ((to - from) * (j + 1)) / (m * step), a = line.at(u), b = line.at(v);
        // The round moulding under the deck.
        const roll = [[0.02, 0.05], [0.1, 0.02], [0.14, -0.05], [0.1, -0.13], [0.04, -0.17]];
        for (let r = 1; r < roll.length; r++) band(a, b, roll[r - 1][0], roll[r - 1][1], roll[r - 1][1], roll[r][0], roll[r][1], roll[r][1]);
        band(a, b, 0.02, 0.05, 0.05, -0.32, 0.05, 0.05, 'dressed'); // the stone the railing stands on
        band(a, b, -0.32, 0.05, 0.05, -0.32, -0.05, -0.05, 'dressed');
        const da = -deep(u), db = -deep(v), web = kind === 'arch' ? -0.36 : da;
        band(a, b, 0.03, web, web, 0.03, -0.15, -0.15);
        const flange = (ya, yb, h) => { band(a, b, 0.12, ya, yb, 0.12, ya + h, yb + h); band(a, b, 0.12, ya + h, yb + h, 0.03, ya + h, yb + h); band(a, b, 0.12, ya, yb, -0.25, ya, yb); };
        flange(da, db, 0.05);
        if (kind === 'arch') { band(a, b, 0.05, da, db, 0.05, da + 0.24, db + 0.24); band(a, b, 0.05, da + 0.24, db + 0.24, -0.2, da + 0.24, db + 0.24); }
      }
      if (kind === 'arch') spandrels(line, n, from, to, deep, structure, at);
      railing(look, line, from, to, m, structure, at);
    });
    ends.forEach((u, i) => {
      walls.push(pillar(line.at(u), n, look, i > 0 && i < ends.length - 1, foot, structure));
      const p = line.at(u);
      if (look.lamps.includes(i)) lamps.push({ x: p.x, y: p.y + PILLAR, z: p.z, rot: Math.atan2(n.x, n.z), up: SINGLE_UP, single: true });
    });
  });
  // From one side to the other: the floor with its girders, and the piers.
  const [p, q] = lines.map((l) => l.at(0.5)), girders = Math.max(3, Math.round(Math.hypot(p.x - q.x, p.z - q.z) / 2));
  look.spans.forEach((kind, i) => {
    const N = 10, [from, to] = [ends[i], ends[i + 1]];
    for (let j = 0; j < N; j++) {
      const [u, v] = [j, j + 1].map((k) => from + ((to - from) * k) / N), [a, b, c, d] = [lines[0].at(u), lines[0].at(v), lines[1].at(v), lines[1].at(u)];
      structure.quad(...[a, b, c, d].flatMap((p) => [p.x, p.y - 0.3, p.z]), 'girder');
      for (let t = 1; t < girders; t++) {
        const e = mix(a, d, t / girders), f = mix(b, c, t / girders);
        structure.quad(e.x, e.y - under[i](u), e.z, f.x, f.y - under[i](v), f.z, f.x, f.y - 0.29, f.z, e.x, e.y - 0.29, e.z, 'girder');
      }
    }
  });
  for (const u of ends) for (const s of [-1, 1]) {
    const v = u + (s * look.half * 0.95) / lines[0].length, [a, b] = lines.map((l) => { const p = mix(l.at(0), l.at(1), v); return { ...p, y: l.at(u).y - 0.25 }; });
    structure.quad(a.x, foot, a.z, b.x, foot, b.z, b.x, b.y, b.z, a.x, a.y, a.z, 'granite');
  }
}

const turned = (line) => ({ length: line.length, at: (u) => line.at(1 - u) });

/** Crossed bars between an arch and the girder over it, as far as there is room for them. */
function spandrels(line, n, from, to, deep, structure, at) {
  const L = (to - from) * line.length, STEP = 0.5, top = 0.36, ROOM = 0.3; // m
  for (const end of [0, 1]) {
    const place = (s) => { const u = end ? to - s / line.length : from + s / line.length, p = line.at(u); return { p, low: -deep(u) + 0.24 }; };
    const bar = (s, y, t, z) => structure.beam(at(place(s).p, 0, y), at(place(t).p, 0, z), 0.035, 0.035, 'old-green');
    for (let s = 0; s + STEP < L / 2; s += STEP) {
      const a = place(s), b = place(s + STEP * 2), c = place(s + STEP);
      if (-top - c.low < ROOM) break;
      bar(s, a.low, s + STEP, -top);
      if (-top - b.low > 0) bar(s, -top, s + STEP * 2, b.low);
    }
  }
}

/** The railing between two pillars, m panels long. */
function railing(look, line, from, to, m, structure, at) {
  const post = (p) => { structure.beam(at(p, -INSIDE, 0.05), at(p, -INSIDE, RAIL), 0.035, 0.035, 'old-green'); structure.beam(at(p, -INSIDE, 0.05), at(p, -INSIDE, 0.17), 0.055, 0.045, 'old-green'); };
  const flat = (p, q, y, z, w) => structure.beam(at(p, -INSIDE, y), at(q, -INSIDE, z), w, w, 'old-green');
  for (let i = 0; i < m; i++) {
    const [a, b] = [i, i + 1].map((k) => line.at(from + ((to - from) * k) / m)), c = mix(a, b, 0.5), low = look.rail === 'full' ? 0.18 : 0.58, high = RAIL - 0.09, mid = (low + high) / 2;
    if (i) post(a);
    structure.beam(at(a, -INSIDE, RAIL), at(b, -INSIDE, RAIL), 0.045, 0.045, 'old-green-rail');
    flat(a, b, high, high, 0.015); flat(a, b, low, low, 0.018);
    const e = mix(a, b, 0.045), f = mix(a, b, 0.955), w = 0.014;
    if (look.rail === 'full') {
      flat(e, f, low, high, w); flat(e, f, high, low, w);                                                       // the cross
      flat(e, c, mid, high, w); flat(c, f, high, mid, w); flat(f, c, mid, low, w); flat(c, e, low, mid, w);     // and the diamond over it
      for (const p of [e, f]) flat(p, p, low, high, w);
    } else {
      const g = [0, 1, 2, 3].map((k) => mix(e, f, k / 3)); // three small crosses, and a low frame below them
      for (let k = 0; k < 3; k++) { flat(g[k], g[k + 1], low, high, w); flat(g[k], g[k + 1], high, low, w); }
      const [p, q] = [mix(a, b, 0.2), mix(a, b, 0.8)];
      flat(p, q, 0.24, 0.24, w); flat(p, p, 0.24, low, w); flat(q, q, 0.24, low, w);
    }
  }
}

/** A pillar of granite with its mouldings, on the quay or, inner, on the end of a pier. p: on the edge of the deck, n: out over the water. Returns its ring. */
function pillar(p, n, { half }, inner, foot, structure) {
  const small = half < 0.7, back = small ? 0.45 : 0.75; // m that it reaches in over the deck
  const ring = (h, o0, o1) => [[-h, o0], [h, o0], [h, o1], [-h, o1]].map(([s, o]) => [p.x - n.z * s + n.x * o, p.z + n.x * s + n.z * o]);
  const box = (h, o0, o1, y0, y1, colour) => {
    const c = ring(h, o0, o1);
    for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; structure.quad(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1], colour); }
    structure.quad(...c.flatMap(([x, z]) => [x, y1, z]), colour);
    structure.quad(...c.flatMap(([x, z]) => [x, y0, z]), colour);
  };
  const y = (h) => p.y + h;
  box(half, -0.3, OUT, foot, y(-0.22), 'granite');                   // down in the water
  if (inner) box(half * 0.8, OUT, OUT + 0.3, foot, y(-0.95), 'granite'); // the end of the pier
  box(half + 0.08, -0.3, OUT + 0.08, y(-0.22), y(-0.02), 'dressed'); // a band as high as the deck
  box(half - 0.06, -back + 0.06, OUT - 0.06, y(-0.02), y(PILLAR - 0.16), 'granite');
  box(half + 0.04, -back - 0.04, OUT + 0.04, y(PILLAR - 0.16), y(PILLAR), 'dressed');
  return Float64Array.from(ring(half, -back, OUT).flat());
}

/** A beam from quay to quay between two buttresses of steel. */
function drawStrut([x, z, dx, dz], structure, inWater, water) {
  const end = (s) => { let k = 0; while (k < 12 && inWater(x + dx * s * k, z + dz * s * k)) k += 0.1; return s * k; };
  const [a, b] = [end(-1), end(1)], TOP = 0.15, at = (k, y, o) => [x + dx * k - dz * o, y, z + dz * k + dx * o];
  const block = (k0, k1, w0, w1, y0, y1) => {
    const c = (y) => [at(k0, y, -w0), at(k1, y, -w1), at(k1, y, w1), at(k0, y, w0)], lo = c(y0), hi = c(y1);
    for (let i = 0; i < 4; i++) structure.quad(...lo[i], ...lo[(i + 1) % 4], ...hi[(i + 1) % 4], ...hi[i], 'old-green');
    structure.quad(...hi.flat(), 'old-green'); structure.quad(...lo.flat(), 'old-green');
  };
  block(a, b, 0.11, 0.11, TOP - 0.24, TOP);
  block(a - 0.1, a + 0.7, 0.75, 0.55, water - 0.5, TOP + 0.02); block(b + 0.1, b - 0.7, 0.75, 0.55, water - 0.5, TOP + 0.02);
}
