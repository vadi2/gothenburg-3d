// Kungsportsbron, 1901: two flat arches of reddish granite on a pier in the middle of the moat, ringed by rough wedge stones; a balustrade of turned balusters between closed blocks,
// and lamps of cast iron with three lanterns on its pedestals. Off a photo of July 2025 from the east (docs/reference/moat-bridge-and-vasaplatsen.md); the west side is drawn alike.
// The real deck is level with the streets, 1.8 m higher than the quays; here the banks lie as low as the quays, so it rises to its middle. The other bridges in town: features/bridges.js.
import { announce } from '../features/sky-hung-lamps.js';
import { shining } from '../features/furniture-fine.js';
import { box, model } from '../features/street-models.js';
import { lowWater } from '../core/low-water.js';
import { hash01 } from '../core/geo.js';

const KUNGSPORT = { x: 212, z: 404, r: 14 }; // m
const PIER = 0.85, TRUNK = 1.1, SPRING = 0.5, CROWN = 0.72; // m: half its width; that of an abutment; from the water to where the arches begin; from their top to the deck
const RING = 0.5, COURSE = 0.42, LONG = 0.95, CORNICE = 0.32, JOINT = 0.02, GAP = 0.014; // m: how deep the wedge stones are, how high and long those of the wall; a joint's depth and width
const PLINTH = 0.26, RAIL = 0.92, TOP = 1.12, HALF = 0.2; // m above the deck, half the balustrade's thickness
const PITCH = 0.3, PEDESTAL = 0.4, FLANK = 0.42, CLOSED = 0.9; // m between balusters, half a pedestal, the block beside one, the blocks between two fields
const STEPS = 14, WEDGES = 21; // pieces of a vault, stones in a ring
const STONES = ['redstone', 'redstone', 'red-pale', 'red-dark']; // colours of features/bridges.js
const POST = 3.05;  // m from a pedestal to the middle of its upper lantern
const SINGLE = 0.86; // how high the lamps with one lantern are, a share
export const SINGLE_UP = SINGLE * POST;

/** Is this deck part of the stone bridge? */
export function isStone(d) {
  if (d.land || d.rail || !d.wet) return false;
  const m = d.pts[d.pts.length >> 1];
  return Math.hypot(m.x - KUNGSPORT.x, m.z - KUNGSPORT.z) < KUNGSPORT.r;
}

/** A line of points {x, y, z} that can be asked for the place at a share u of its length. */
export function lineOf(pts) {
  const s = [0];
  for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
  const length = s[s.length - 1];
  return { length, at(u) {
    const d = u * length;
    let i = 1;
    while (i < s.length - 1 && s[i] < d) i++;
    const a = pts[i - 1], b = pts[i], l = s[i] - s[i - 1] || 1, t = (d - s[i - 1]) / l;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
  } };
}

/**
 * Draws it. sides: the outer edges, [{ d, side, pts: [{ x, y, z }] }]. Stone goes into the Soup, every one by itself with an open joint round it; returns where balusters
 * and lamps stand, flat [x, y, z, 1, ...] and [{ x, y, z, rot }].
 */
export function drawStone(sides, structure) {
  const balusters = [], lamps = [];
  if (sides.length !== 2) return { balusters, lamps };
  const [p, q] = sides.map((e) => e.pts);
  // Both the same way round, so that the vaults run straight across.
  if ((p[p.length - 1].x - p[0].x) * (q[q.length - 1].x - q[0].x) + (p[p.length - 1].z - p[0].z) * (q[q.length - 1].z - q[0].z) < 0) q.reverse();
  const water = lowWater(0.1), foot = water - 0.5, spring = water + SPRING;
  const across = { x: q[0].x - p[0].x, z: q[0].z - p[0].z }, w = Math.hypot(across.x, across.z);
  let stone = 0;
  const tint = () => STONES[Math.floor(hash01(++stone * 7) * STONES.length)];
  const quad = (a, b, c, d, colour) => structure.quad(...a, ...b, ...c, ...d, colour);
  const vaults = [p, q].map(lineOf).map((line, k) => {
    const n = { x: (across.x / w) * (k ? 1 : -1), z: (across.z / w) * (k ? 1 : -1) }, L = line.length; // out over the water
    const deck = (s) => line.at(s / L).y, at = (s, y, o) => { const c = line.at(s / L); return [c.x + n.x * o, y, c.z + n.z * o]; };
    const under = (s) => deck(s) - CORNICE;
    /** A stone from its four corners [s, y], its face o proud of the wall; rough: how far its middle stands out more. */
    const block = (corners, o, rough = 0) => {
      const colour = tint(), face = corners.map(([s, y]) => at(s, y, o));
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(at(...corners[i], -JOINT), at(...corners[j], -JOINT), face[j], face[i], colour); }
      if (!rough) { quad(...face, colour); return; }
      const mean = (c, m) => c.reduce((t, v) => t + v[m], 0) / c.length, dice = (m) => hash01(stone * 5 + m) - 0.5;
      const middle = at(mean(corners, 0) + 0.12 * dice(1), mean(corners, 1) + 0.1 * dice(2), o + rough * (1 + dice(3)));
      const half = corners.map(([s, y], i) => { const [t, z] = corners[(i + 1) % 4]; return at((s + t) / 2, (y + z) / 2, o + rough * 0.5 * (0.5 + dice(4 + i))); });
      for (let i = 0; i < 4; i++) quad(face[i], half[i], middle, half[(i + 3) % 4], colour);
    };
    const arches = [[TRUNK, L / 2 - PIER], [L / 2 + PIER, L - TRUNK]].map(([from, to]) => {
      const m = (from + to) / 2, crown = deck(m) - CROWN, rise = crown - spring, chord = (to - from) / 2, R = (chord * chord + rise * rise) / (2 * rise), y = crown - R;
      return { from, to, m, y, R, lean: Math.asin(chord / R), top: (s, r) => (Math.abs(s - m) < r ? y + Math.sqrt(r * r - (s - m) ** 2) : -Infinity) };
    });
    // The bed of the joints, then the courses: along the cornice, down to the ring.
    const over = (s) => Math.max(spring, ...arches.map((a) => (Math.abs(s - a.m) < (a.R + RING) * Math.sin(a.lean) ? a.top(s, a.R + RING) : -Infinity)));
    for (let i = 0, N = 48; i < N; i++) { const a = (i / N) * L, b = ((i + 1) / N) * L, low = (s) => Math.max(foot, over(s) - RING * 0.8); quad(at(a, low(a), -JOINT), at(b, low(b), -JOINT), at(b, under(b), -JOINT), at(a, under(a), -JOINT), 'red-joint'); }
    for (let row = 0; under(L / 2) - row * COURSE > spring; row++) {
      for (let s = -(row % 2) * LONG * 0.5; s < L; s += LONG) {
        const a = Math.max(0, s + GAP), b = Math.min(L, s + LONG), colour = tint();
        for (let i = 0; i < 4 && b > a; i++) {
          const u = a + ((b - a) * i) / 4, v = a + ((b - a) * (i + 1)) / 4, [u1, v1] = [u, v].map((t) => under(t) - row * COURSE), [u0, v0] = [u, v].map((t) => Math.max(under(t) - (row + 1) * COURSE + GAP, over(t) + GAP));
          if (u1 - u0 > 0.02 || v1 - v0 > 0.02) quad(at(u, Math.min(u0, u1), 0), at(v, Math.min(v0, v1), 0), at(v, v1, 0), at(u, u1, 0), colour);
        }
      }
    }
    // The rings: rough wedge stones.
    for (const a of arches) for (let i = 0; i < WEDGES; i++) {
      const [from, to] = [i, i + 1].map((k) => a.lean * ((2 * k) / WEDGES - 1)), g = GAP / 2 / a.R, on = (t, r) => { const s = a.m + Math.sin(t) * r; return [s, Math.min(a.y + Math.cos(t) * r, under(s))]; }; // cut off below the cornice
      block([on(from + g, a.R), on(to - g, a.R), on(to - g, a.R + RING), on(from + g, a.R + RING)], 0.06, 0.07);
    }
    // Pier and abutments: a smooth trunk in the water, over it rough blocks up to the cornice.
    for (const [from, to] of [[0, TRUNK], [L / 2 - PIER, L / 2 + PIER], [L - TRUNK, L]]) {
      quad(at(from, foot, -JOINT), at(to, foot, -JOINT), at(to, spring + GAP, -JOINT), at(from, spring + GAP, -JOINT), 'red-joint');
      const mid = (foot + spring) / 2 + 0.25, m = (from + to) / 2, rows = Math.max(1, Math.round((under(m) - spring) / COURSE)), h = (Math.min(under(from), under(to), under(m)) - spring) / rows;
      for (const [lo, hi, o] of [[foot, mid, 0.24], [mid + GAP, spring - 0.1, 0.2], [spring - 0.09, spring, 0.27]]) {
        block([[from, lo], [to, lo], [to, hi], [from, hi]], o);
      }
      for (let i = 0; i < rows; i++) {
        // The lowest fits between the rings, that lean over it; the one but highest is the wide one.
        const [low, high] = i ? Array(2).fill(i === rows - 2 ? 0.02 : 0.22) : [GAP, RING * Math.sin(arches[0].lean) + GAP], a = (d) => (from ? from + d : 0), b = (d) => (to < L ? to - d : L);
        block([[a(low), spring + i * h + GAP], [b(low), spring + i * h + GAP], [b(high), spring + (i + 1) * h], [a(high), spring + (i + 1) * h]], 0.08, 0.09);
      }
    }
    // Cornice, plinth and rail: [height over the deck, how far out], in stones of 1.7 m, each in two pieces to follow the deck. The rail ends inside the pedestals.
    const N = 28, IN = -2 * HALF;
    let colour;
    for (let i = 0; i < N; i++) {
      if (i % 2 === 0) colour = tint();
      for (const row of [[[-CORNICE, 0], [-CORNICE, 0.08], [-0.22, 0.1], [-0.15, 0.2], [0.02, 0.24], [0.07, 0.19], [0.07, 0], [PLINTH, 0], [PLINTH, IN], [-0.05, IN]],
        [[RAIL, IN - 0.03], [RAIL, 0.03], [RAIL + 0.03, 0.08], [TOP - 0.06, 0.09], [TOP, 0.04], [TOP, IN - 0.04], [TOP - 0.06, IN - 0.09], [RAIL + 0.03, IN - 0.08], [RAIL, IN - 0.03]]]) {
        const [a, b] = [i, i + 1].map((k) => (row[0][0] === RAIL ? Math.max(0.2, Math.min(L - 0.2, (k / N) * L)) : (k / N) * L)), ya = deck(a), yb = deck(b);
        for (let k = 1; k < row.length; k++) { const [y, o] = row[k - 1], [z, r] = row[k]; quad(at(a, ya + y, o), at(b, yb + y, o), at(b, yb + z, r), at(a, ya + z, r), colour); }
      }
    }
    // Between plinth and rail: pedestals with lamps at the ends and over the pier, closed blocks, and three short fields of balusters to an arch.
    const solid = (a, b) => {
      const colour = tint(), y = (s, h) => deck(s) + h, wall = (s, t, o, lo, hi) => quad(at(s, y(s, lo), o), at(t, y(t, lo), o), at(t, y(t, hi), o), at(s, y(s, hi), o), colour);
      for (const o of [-0.03, IN + 0.03]) wall(a, b, o, PLINTH, RAIL);
      for (const o of [-0.012, IN + 0.012]) wall(a + 0.1, b - 0.1, o, PLINTH + 0.08, RAIL - 0.08); // its panel
      for (const s of [a, b]) quad(at(s, y(s, PLINTH), -0.03), at(s, y(s, PLINTH), IN + 0.03), at(s, y(s, RAIL), IN + 0.03), at(s, y(s, RAIL), -0.03), colour);
    };
    const field = (L / 2 - 3 * PEDESTAL - 2 * FLANK - 2 * CLOSED) / 3;
    const INTO = 0.12; // m that a block reaches into the pedestal beside it, which tapers
    for (const turned of [false, true]) {
      const span = (a, b) => (turned ? [L - b, L - a] : [a, b]);
      let s = 2 * PEDESTAL;
      solid(...span(s - INTO, s += FLANK));
      for (let i = 0; i < 3; i++) {
        const count = Math.round(field / PITCH);
        for (let j = 0; j < count; j++) { const u = s + ((j + 0.5) / count) * field, t = turned ? L - u : u; balusters.push(...at(t, deck(t) + PLINTH, -HALF), 1); }
        s += field;
        solid(...span(s, i < 2 ? s + CLOSED : s + FLANK + INTO));
        s += CLOSED;
      }
    }
    for (const s of [PEDESTAL, L / 2, L - PEDESTAL]) {
      const c = line.at(s / L), [x, , z] = at(s, 0, -HALF), colour = tint();
      for (const [lo, hi, r, to] of [[-0.1, 0.3, 0.4, 0.38], [0.3, 1.2, 0.35, 0.31], [1.2, 1.27, 0.33, 0.39], [1.27, 1.36, 0.39, 0.36]]) shaft(structure, x, c.y + lo, z, n, hi - lo, r, to, colour);
      lamps.push({ x, y: c.y + 1.36, z, rot: Math.atan2(n.x, n.z), up: POST });
    }
    return arches.map((a) => Array.from({ length: STEPS + 1 }, (_, i) => { const t = a.lean * ((2 * i) / STEPS - 1), s = a.m + Math.sin(t) * a.R; return at(s, a.y + Math.cos(t) * a.R, 0); }));
  });
  // The vaults, and the pier and abutments below them, from one side to the other.
  const [f, g] = vaults, down = ([x, , z]) => [x, foot, z];
  f.forEach((arch, k) => {
    for (let i = 0; i < STEPS; i++) quad(arch[i], arch[i + 1], g[k][i + 1], g[k][i], 'redstone');
    for (const i of [0, STEPS]) quad(down(arch[i]), down(g[k][i]), g[k][i], arch[i], 'redstone');
  });
  return { balusters, lamps };
}

/** The end of a pier that parts the current: at m, pointing along n, 2 * half wide, with a cap that rises by `cap`. */
export function pierNose(structure, m, n, half, foot, top, cap) {
  const nose = [[-half, 0], [-half, 0.35], [-half * 0.53, 0.85], [0, 1.05], [half * 0.53, 0.85], [half, 0.35], [half, 0]];
  const at = ([s, o]) => [m.x - n.z * s + n.x * o, m.z + n.x * s + n.z * o];
  for (let i = 0; i < nose.length - 1; i++) {
    const [ax, az] = at(nose[i]), [bx, bz] = at(nose[i + 1]);
    structure.quad(ax, foot, az, bx, foot, bz, bx, top, bz, ax, top, az, 'granite');
    structure.quad(ax, top, az, bx, top, bz, m.x, top + cap, m.z, m.x, top + cap, m.z, 'dressed');
  }
}

/** A square stone h high, its side 2r at the bottom and 2 * to at the top. n: which way it faces. */
function shaft(structure, x, y, z, n, h, r, to, colour) {
  const ring = (up, k) => [[-k, -k], [k, -k], [k, k], [-k, k]].map(([s, t]) => [x + n.x * s - n.z * t, y + up, z + n.z * s + n.x * t]), a = ring(0, r), b = ring(h, to);
  for (let i = 0; i < 4; i++) structure.quad(...a[i], ...a[(i + 1) % 4], ...b[(i + 1) % 4], ...b[i], colour);
  structure.quad(...b[0], ...b[1], ...b[2], ...b[3], colour);
  structure.quad(...a[0], ...a[1], ...a[2], ...a[3], colour);
}

/** A baluster between plinth and rail: a foot, a heavy belly low down, a slim neck. */
export const balusterGeometry = (THREE) => {
  const turned = [[0.1, 0], [0.1, 0.07], [0.06, 0.1], [0.07, 0.13], [0.115, 0.23], [0.105, 0.32], [0.06, 0.45], [0.055, 0.5], [0.08, 0.53], [0.1, 0.56], [0.1, RAIL - PLINTH]];
  return new THREE.LatheGeometry(turned.map(([r, y]) => new THREE.Vector2(r, y)), 8);
};

/** Takes the mapped lamps off the bridge, which its own replace. */
export function clearLamps(lamps, own) {
  let out = 0;
  for (let i = 0; i < (lamps?.length ?? 0); i += 2) {
    if (own.some((l) => Math.hypot(l.x - lamps[i] / 10, l.z + lamps[i + 1] / 10) < 5)) continue;
    lamps[out++] = lamps[i]; lamps[out++] = lamps[i + 1];
  }
  if (lamps) lamps.length = out;
}

/** The lamps, 3.6 m high: a stout cast-iron foot with scrolls, two arms and three tapered lanterns with green caps. single: with one lantern, a little lower, on the green bridges. */
export function addLamps(ctx, group, lamps) {
  addKind(ctx, group, lamps.filter((l) => !l.single), false); addKind(ctx, group, lamps.filter((l) => l.single), true);
  if (!lamps.length) return;
  let told = false; // their glow, once furniture.js has listed the others
  ctx.onUpdate(() => { if (!told && ctx.lampHeads) { told = true; announce(ctx, lamps); } });
}

function addKind(ctx, group, lamps, single) {
  if (!lamps.length) return;
  const { THREE } = ctx, IRON = '#5d6d65', CAP = '#33705a', GLASS = '#efeee8', parts = [];
  const lathe = (pts, n) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
  parts.push([box(THREE, 0.62, 0.1, 0.62, 0, 0.05, 0), IRON]);
  parts.push([lathe([[0.27, 0.1], [0.28, 0.2], [0.23, 0.26], [0.26, 0.5], [0.25, 0.7], [0.2, 0.92], [0.24, 0.98], [0.24, 1.05], [0.15, 1.12], [0.13, 1.3], [0.17, 1.36], [0.16, 1.5], [0.11, 1.62], [0.13, 1.7], [0.13, 1.8], [0.08, 1.9], [0.075, 2.2],
    [0.12, 2.26], [0.12, 2.32], [0.06, 2.4], [0.055, 2.68], [0.13, 2.76]], 12), IRON]);
  for (let i = 0; i < 4; i++) { // the scrolls on its corners
    const a = Math.PI / 4 + (i * Math.PI) / 2, turn = (g) => g.rotateY(-a);
    parts.push([turn(new THREE.TorusGeometry(0.1, 0.035, 5, 10).translate(0.27, 0.24, 0)), IRON], [turn(new THREE.TorusGeometry(0.07, 0.03, 5, 10).translate(0.24, 0.88, 0)), IRON]);
  }
  const lantern = (x, y) => {
    parts.push([lathe([[0, 0], [0.09, 0], [0.13, 0.05]], 8).translate(x, y, 0), IRON], [lathe([[0.115, 0.05], [0.17, 0.42]], 8).translate(x, y, 0), GLASS]);
    parts.push([lathe([[0.17, 0.42], [0.21, 0.44], [0.2, 0.5], [0.13, 0.58], [0.06, 0.62], [0.045, 0.68], [0.02, 0.72], [0, 0.78]], 8).translate(x, y, 0), CAP]);
  };
  lantern(0, 2.76);
  for (const s of single ? [] : [-1, 1]) {
    const arm = new THREE.CatmullRomCurve3([[0.08, 1.75], [0.35, 1.6], [0.62, 1.68], [0.72, 1.92], [0.72, 2.08]].map(([x, y]) => new THREE.Vector3(s * x, y, 0)));
    parts.push([new THREE.TubeGeometry(arm, 12, 0.04, 6), IRON], [new THREE.TorusGeometry(0.13, 0.022, 5, 14, 5).translate(s * 0.34, 1.78, 0), IRON]);
    lantern(s * 0.72, 2.06);
  }
  const geo = model(THREE, parts);
  if (single) geo.scale(SINGLE, SINGLE, SINGLE);
  const c = geo.attributes.color.array;
  for (let i = 0; i < c.length; i++) if (c[i - (i % 3)] > 0.5) c[i] *= 4; // what shines at night: see shining()
  // (red is scaled first, so the test above still holds for green and blue)
  const cinematic = ctx.quality === 'cinematic';
  const mat = shining(cinematic ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.2, name: 'bridge-lamps' }) : new THREE.MeshLambertMaterial({ vertexColors: true, name: 'bridge-lamps' }), ctx.sky?.uniforms?.lamps ?? { value: 0 });
  const im = new THREE.InstancedMesh(geo, mat, lamps.length), m = new THREE.Matrix4();
  lamps.forEach((l, i) => im.setMatrixAt(i, m.makeRotationY(l.rot + Math.PI / 2).setPosition(l.x, l.y, l.z)));
  im.name = 'bridge-lamps'; im.castShadow = true;
  group.add(im);
}
