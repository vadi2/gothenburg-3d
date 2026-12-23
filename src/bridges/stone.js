// Kungsportsbron, 1901: two flat arches of granite on a pier in the middle of the moat, a balustrade with turned balusters
// and lamps of cast iron on its pedestals. The other bridges in town are drawn in features/bridges.js.
import { announce } from '../features/sky-hung-lamps.js';
import { shining } from '../features/furniture-fine.js';
import { box, model } from '../features/street-models.js';
import { lowWater } from '../core/low-water.js';

const KUNGSPORT = { x: 212, z: 404, r: 14 }; // m
const PIER = 0.85, SPRING = 0.5, CROWN = 0.42; // m: half its width; from the water to where the arches begin; from their top to the deck
const PLINTH = 0.32, RAIL = 0.94, TOP = 1.12, HALF = 0.2; // m above the deck, half the balustrade's thickness
const PITCH = 0.31, PEDESTAL = 0.34, STEPS = 12;  // m between balusters, half a pedestal, pieces per arch
const POST = 3.9;   // m from a pedestal to the middle of its lamps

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
 * Draws it. sides: the outer edges, [{ d, side, pts: [{ x, y, z }] }]. Stone goes into the Soup; returns where balusters
 * and lamps stand, flat [x, y, z, 1, ...] and [{ x, y, z, rot }].
 */
export function drawStone(sides, structure) {
  const balusters = [], lamps = [];
  if (sides.length !== 2) return { balusters, lamps };
  const [p, q] = sides.map((e) => e.pts);
  // Both the same way round, so that the vaults run straight across.
  if ((p[p.length - 1].x - p[0].x) * (q[q.length - 1].x - q[0].x) + (p[p.length - 1].z - p[0].z) * (q[q.length - 1].z - q[0].z) < 0) q.reverse();
  const lines = [p, q].map(lineOf), water = lowWater(0.1), spring = water + SPRING;
  const across = { x: q[0].x - p[0].x, z: q[0].z - p[0].z }, w = Math.hypot(across.x, across.z);
  const sections = lines.map((line, k) => {
    const n = { x: (across.x / w) * (k ? 1 : -1), z: (across.z / w) * (k ? 1 : -1) }; // out over the water
    const half = PIER / line.length, end = 0.5 / line.length;
    // Shares of the length where the wall is cut into pieces, and how high its lower edge is there.
    const cuts = [];
    for (const [from, to] of [[end, 0.5 - half], [0.5 + half, 1 - end]]) {
      const crown = line.at((from + to) / 2).y - CROWN, rise = crown - spring, chord = ((to - from) * line.length) / 2, R = (chord * chord + rise * rise) / (2 * rise);
      for (let i = 0; i <= STEPS; i++) {
        const t = (i / STEPS) * 2 - 1;
        cuts.push({ u: from + ((to - from) * i) / STEPS, y: crown - R + Math.sqrt(R * R - (t * chord) ** 2), arch: i < STEPS });
      }
    }
    return { line, n, cuts };
  });
  const out = ({ x, z }, n, o) => [x + n.x * o, z + n.z * o];
  const face = (a, b, n, o, la, lb, ha, hb, colour) => {
    const [ax, az] = out(a, n, o), [bx, bz] = out(b, n, o);
    structure.quad(ax, la, az, bx, lb, bz, bx, hb, bz, ax, ha, az, colour);
  };
  for (const { line, n, cuts } of sections) {
    const all = [{ u: 0, y: water - 0.5 }, { u: cuts[0].u, y: water - 0.5 }, ...cuts, { u: cuts[cuts.length - 1].u, y: water - 0.5 }, { u: 1, y: water - 0.5 }];
    for (let i = 0; i < all.length - 1; i++) {
      const c = all[i], e = all[i + 1], pier = c === cuts[STEPS], a = line.at(c.u), b = line.at(e.u);
      if (e.u - c.u < 1e-6) continue;
      face(a, b, n, 0, pier ? water - 0.5 : c.y, pier ? water - 0.5 : e.y, a.y, b.y, 'granite');
      if (c.arch) { // the ring of wedge-shaped stones, a hand's breadth proud of the wall
        const [ax, az] = out(a, n, 0.07), [bx, bz] = out(b, n, 0.07);
        const ta = Math.min(c.y + 0.34, a.y - 0.04), tb = Math.min(e.y + 0.34, b.y - 0.04);
        structure.quad(ax, c.y, az, bx, e.y, bz, bx, tb, bz, ax, ta, az, 'dressed');
        structure.quad(ax, c.y, az, bx, e.y, bz, b.x, e.y, b.z, a.x, c.y, a.z, 'dressed');
        structure.quad(ax, ta, az, bx, tb, bz, b.x, tb, b.z, a.x, ta, a.z, 'dressed');
      }
    }
    // Cornice, plinth, and the rail on top, in stones as long as the deck's pieces.
    const N = 12, half = PEDESTAL / line.length;
    for (let i = 0; i < N; i++) {
      const a = line.at(i / N), b = line.at((i + 1) / N);
      for (const [lo, hi, r, R] of [[-0.12, 0.1, -HALF - 0.1, 0.16], [0.1, PLINTH, -2 * HALF, 0], [RAIL, TOP, -2 * HALF - 0.04, 0.04]]) {
        face(a, b, n, R, a.y + lo, b.y + lo, a.y + hi, b.y + hi, 'dressed');
        if (lo > 0) face(a, b, n, r, a.y + lo, b.y + lo, a.y + hi, b.y + hi, 'dressed');
        for (const [y, on] of [[hi, true], [lo, lo !== 0.1]]) if (on) {
          const [ax, az] = out(a, n, R), [bx, bz] = out(b, n, R), [cx, cz] = out(b, n, r), [dx, dz] = out(a, n, r);
          structure.quad(ax, a.y + y, az, bx, b.y + y, bz, cx, b.y + y, cz, dx, a.y + y, dz, 'dressed');
        }
      }
    }
    // Pedestals at both ends, over the pier and between them; the balusters fill the bays.
    const stands = [half, 0.25, 0.5, 0.75, 1 - half];
    stands.forEach((u, i) => {
      const c = line.at(u), lamp = i % 2 === 0, [x, z] = out(c, n, -HALF), h = lamp ? 1.32 : 1.2, k = lamp ? 1 : 0.8;
      block(structure, x, c.y - 0.05, z, n, PEDESTAL * k, h - 0.12, 0);
      block(structure, x, c.y + h - 0.17, z, n, PEDESTAL * k + 0.06, 0.15, 0.03);
      if (lamp) lamps.push({ x, y: c.y + h - 0.02, z, rot: Math.atan2(n.x, n.z), up: POST, mid: u === 0.5 });
      if (!i) return;
      const from = stands[i - 1] * line.length + PEDESTAL, to = u * line.length - PEDESTAL, count = Math.floor((to - from) / PITCH);
      for (let j = 0; j < count; j++) {
        const b = line.at((from + ((j + 0.5) * (to - from)) / count) / line.length), [bx, bz] = out(b, n, -HALF);
        balusters.push(bx, b.y + PLINTH, bz, 1);
      }
    });
    // The pier's nose, which parts the current, with a sloping cap.
    pierNose(structure, line.at(0.5), n, PIER, water - 0.5, spring + 0.45, 0.5);
  }
  // The vaults, and the pier and abutments below them, from one side to the other.
  const [f, g] = sections;
  for (let i = 0; i < f.cuts.length; i++) {
    const a = f.line.at(f.cuts[i].u), c = g.line.at(g.cuts[i].u);
    if (f.cuts[i].arch) {
      const b = f.line.at(f.cuts[i + 1].u), d = g.line.at(g.cuts[i + 1].u);
      structure.quad(a.x, f.cuts[i].y, a.z, b.x, f.cuts[i + 1].y, b.z, d.x, g.cuts[i + 1].y, d.z, c.x, g.cuts[i].y, c.z, 'granite');
    }
    if (i % (STEPS + 1) === 0 || !f.cuts[i].arch) structure.quad(a.x, water - 0.5, a.z, c.x, water - 0.5, c.z, c.x, g.cuts[i].y, c.z, a.x, f.cuts[i].y, a.z, 'granite');
  }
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

/** A square stone with side 2r, its top drawn in by `bevel`. n: which way it faces. */
function block(structure, x, y, z, n, r, h, bevel) {
  const ring = (up, k) => [[-k, -k], [k, -k], [k, k], [-k, k]].map(([s, t]) => [x + n.x * s - n.z * t, y + up, z + n.z * s + n.x * t]);
  const a = ring(0, r), b = ring(h - bevel, r), c = ring(h, r - bevel);
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    structure.quad(...a[i], ...a[k], ...b[k], ...b[i], 'dressed');
    if (bevel) structure.quad(...b[i], ...b[k], ...c[k], ...c[i], 'dressed');
  }
  structure.quad(...c[0], ...c[1], ...c[2], ...c[3], 'dressed');
  structure.quad(...a[0], ...a[1], ...a[2], ...a[3], 'dressed');
}

/** A baluster between plinth and rail: a foot, a belly low down, a slim neck. */
export const balusterGeometry = (THREE) => {
  const h = RAIL - PLINTH, turned = [[0.085, 0], [0.085, 0.07], [0.05, 0.1], [0.055, 0.13], [0.088, 0.24], [0.08, 0.33], [0.045, 0.47], [0.042, 0.51], [0.065, 0.54], [0.085, 0.55], [0.085, h]];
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

/** The lamps: a cast-iron post with a turned foot, two arms with a globe each and a third globe on top. */
export function addLamps(ctx, group, lamps) {
  if (!lamps.length) return;
  const { THREE } = ctx, IRON = '#2b3632', GLASS = '#efeee8', parts = [];
  const lathe = (pts, n) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
  parts.push([box(THREE, 0.42, 0.1, 0.42, 0, 0.05, 0), IRON]);
  parts.push([lathe([[0.2, 0.1], [0.2, 0.16], [0.15, 0.22], [0.17, 0.42], [0.12, 0.62], [0.085, 0.7], [0.11, 0.76], [0.075, 0.84], [0.06, 1.5], [0.085, 1.55], [0.055, 1.62], [0.045, 2.9], [0.1, 2.98], [0.1, 3.06], [0.045, 3.14], [0.04, 3.62], [0.1, 3.7], [0.11, 3.76], [0, 3.76]], 12), IRON]);
  const globe = (x, y) => {
    const ball = new THREE.SphereGeometry(0.19, 14, 10).translate(x, y, 0);
    parts.push([ball, GLASS], [lathe([[0.04, 0], [0.05, 0.05], [0.015, 0.1], [0, 0.16]], 8).translate(x, y + 0.17, 0), IRON]);
  };
  globe(0, 3.94);
  for (const s of [-1, 1]) {
    const arm = new THREE.CatmullRomCurve3([[0, 3.02], [0.2, 2.9], [0.42, 2.98], [0.52, 3.2]].map(([x, y]) => new THREE.Vector3(s * x, y, 0)));
    parts.push([new THREE.TubeGeometry(arm, 10, 0.024, 6), IRON]);
    const scroll = new THREE.TorusGeometry(0.1, 0.016, 5, 14, 5).translate(s * 0.2, 3.1, 0);
    parts.push([scroll, IRON], [lathe([[0.03, 0], [0.1, 0.05], [0.1, 0.08], [0, 0.08]], 10).translate(s * 0.52, 3.18, 0), IRON]);
    globe(s * 0.52, 3.43);
  }
  const geo = model(THREE, parts), c = geo.attributes.color.array;
  for (let i = 0; i < c.length; i++) if (c[i - (i % 3)] > 0.5) c[i] *= 4; // what shines at night: see shining()
  // (red is scaled first, so the test above still holds for green and blue)
  const cinematic = ctx.quality === 'cinematic';
  const mat = shining(cinematic ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.2, name: 'bridge-lamps' }) : new THREE.MeshLambertMaterial({ vertexColors: true, name: 'bridge-lamps' }), ctx.sky?.uniforms?.lamps ?? { value: 0 });
  const im = new THREE.InstancedMesh(geo, mat, lamps.length), m = new THREE.Matrix4();
  lamps.forEach((l, i) => im.setMatrixAt(i, m.makeRotationY(l.rot + Math.PI / 2).setPosition(l.x, l.y, l.z)));
  im.name = 'bridge-lamps'; im.castShadow = true;
  group.add(im);
  let told = false; // their glow, once furniture.js has listed the others
  ctx.onUpdate(() => { if (!told && ctx.lampHeads) { 
    told = true;
    const first = ctx.lampHeads.length / 3;
    announce(ctx, lamps);
    // The pool of light of those over the pier would lie on the air beside the bridge.
    ctx.lampsNoPool = new Set([...(ctx.lampsNoPool ?? []), ...lamps.map((l, i) => (l.mid ? first + i : -1)).filter((i) => i >= 0)]);
  } });
}
