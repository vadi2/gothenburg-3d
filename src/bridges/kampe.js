// Kämpebron over Stora Hamnkanalen, 1925: one flat arch of granite between two solid abutments with lions' heads, and a green
// balustrade of cast iron between granite pedestals. In its middle a warrior's head in a wreath, held by two sea horses
// (docs/reference/water-and-quays.md).
import { lowWater } from '../core/low-water.js';
import { model } from '../features/street-models.js';
import { lineOf } from './stone.js';

const KAMPE = { x: -232, z: 143, r: 16 };    // m
const CHORD = 7, CROWN = 0.5, STEPS = 16;    // m: half the arch's width, from its top to the deck; pieces of the arch
const PROUD = 0.24, RING = 0.42;             // m: how far the abutments stand out, the width of the ring of stones
const PLINTH = 0.16, FOOT = 0.27, RAIL = 1.02, TOP = 1.13, SET = 0.2; // m above the deck: stone, the lower and the upper rail; from the edge of the deck
const PITCH = 0.25, HALF = 0.42, PANEL = 1.36, LIFT = 0.24; // m: between two balusters, half a pedestal, half the panel in the middle and how much higher its top is
const GREEN = '#5b7353', STONE = '#a8978a';

/** Is this deck part of the bridge? Two lanes and two pavements in the map. */
export function isKampe(d) {
  if (d.land || d.rail || !d.wet) return false;
  const m = d.pts[d.pts.length >> 1];
  return Math.hypot(m.x - KAMPE.x, m.z - KAMPE.z) < KAMPE.r;
}

/** Draws it between its outer edges, [{ d, side, pts }]. Returns where balusters stand, [x, y, z, 1, ...], and the places of the reliefs. */
export function drawKampe(sides, structure) {
  const out = { balusters: [], places: [] };
  sides = sides.filter((e) => e.pts.length > 6); // not the corners at the quays
  if (sides.length !== 2) return out;
  const [p, q] = sides.map((e) => e.pts), end = (l) => l[l.length - 1];
  if ((end(p).x - p[0].x) * (end(q).x - q[0].x) + (end(p).z - p[0].z) * (end(q).z - q[0].z) < 0) q.reverse();
  const lines = [p, q].map(lineOf), water = lowWater(0.1), foot = water - 0.5;
  const arches = lines.map((line, k) => {
    const L = line.length, c = L / 2, other = lines[1 - k].at(0.5), at = (m) => line.at(Math.min(1, Math.max(0, m / L)));
    // Out over the water, square to the edge at m metres along it.
    const out2 = (m) => {
      const a = at(m - 0.4), b = at(m + 0.4), l = Math.hypot(b.x - a.x, b.z - a.z), n = { x: -(b.z - a.z) / l, z: (b.x - a.x) / l }, s = at(c);
      return (s.x - other.x) * n.x + (s.z - other.z) * n.z < 0 ? { x: -n.x, z: -n.z } : n;
    };
    const pt = (m, o, y) => { const s = at(m), n = out2(m); return [s.x + n.x * o, s.y + y, s.z + n.z * o]; };
    const flat = (m, o, y) => { const v = pt(m, o, 0); return [v[0], y, v[2]]; }; // y: over the sea, not over the deck
    const quad = (a, b, d, e, colour) => structure.quad(...a, ...b, ...d, ...e, colour);
    // A beam along the edge from a to b, with its section [o0, o1, y0, y1].
    const beam = (a, b, [o0, o1, y0, y1], colour, ends) => {
      const n = Math.max(1, Math.round((b - a) / 1.2));
      for (let i = 0; i < n; i++) {
        const u = a + ((b - a) * i) / n, v = a + ((b - a) * (i + 1)) / n;
        for (const [oa, ya, ob, yb] of [[o1, y0, o1, y1], [o1, y1, o0, y1], [o0, y1, o0, y0], [o0, y0, o1, y0]]) quad(pt(u, oa, ya), pt(v, oa, ya), pt(v, ob, yb), pt(u, ob, yb), colour);
      }
      if (ends) for (const m of [a, b]) quad(pt(m, o0, y0), pt(m, o1, y0), pt(m, o1, y1), pt(m, o0, y1), colour);
    };
    // The arch: part of a circle that springs just over the water.
    const spring = water + 0.12, crown = at(c).y - CROWN, rise = crown - spring, R = (CHORD * CHORD + rise * rise) / (2 * rise);
    const arch = Array.from({ length: STEPS + 1 }, (_, i) => { const t = (i / STEPS) * 2 - 1; return { m: c + t * CHORD, y: crown - R + Math.sqrt(R * R - (t * CHORD) ** 2) }; });
    for (let i = 0; i < STEPS; i++) {
      const a = arch[i], b = arch[i + 1];
      quad(flat(a.m, 0, a.y), flat(b.m, 0, b.y), pt(b.m, 0, 0), pt(a.m, 0, 0), 'granite');
      // The ring: two mouldings, the inner one further out.
      const up = ({ m, y }, w) => { const s = (m - c) / R, h = Math.sqrt(1 - s * s); return [m + s * w, Math.min(y + h * w, at(m).y - 0.02)]; };
      let [m0, y0, m1, y1] = [a.m, a.y, b.m, b.y];
      for (const [w, o] of [[RING * 0.55, 0.13], [RING, 0.07]]) {
        const [ma, ya] = up(a, w), [mb, yb] = up(b, w);
        quad(flat(m0, o, y0), flat(m1, o, y1), flat(mb, o, yb), flat(ma, o, ya), 'dressed');
        quad(flat(ma, o, ya), flat(mb, o, yb), flat(mb, 0, yb), flat(ma, 0, ya), 'dressed');
        [m0, y0, m1, y1] = [ma, ya, mb, yb];
      }
      quad(flat(a.m, 0.13, a.y), flat(b.m, 0.13, b.y), flat(b.m, -0.2, b.y), flat(a.m, -0.2, a.y), 'dressed');
    }
    // The keystone.
    const key = [[-0.17, crown - 0.16], [0.17, crown - 0.16], [0.25, at(c).y + 0.02], [-0.25, at(c).y + 0.02]];
    quad(...key.map(([m, y]) => flat(c + m, 0.24, y)), 'dressed');
    for (let i = 0; i < 4; i++) { const [m0, y0] = key[i], [m1, y1] = key[(i + 1) % 4]; quad(flat(c + m0, 0.24, y0), flat(c + m1, 0.24, y1), flat(c + m1, 0, y1), flat(c + m0, 0, y0), 'dressed'); }
    // The abutments, from beside the arch to the quay.
    for (const s of [-1, 1]) {
      const a = s < 0 ? 0 : c + CHORD + 0.05, b = s < 0 ? c - CHORD - 0.05 : L, n = 6;
      for (let i = 0; i < n; i++) {
        const u = a + ((b - a) * i) / n, v = a + ((b - a) * (i + 1)) / n;
        quad(flat(u, PROUD, foot), flat(v, PROUD, foot), pt(v, PROUD, 0), pt(u, PROUD, 0), 'granite');
        quad(flat(u, PROUD + 0.14, foot), flat(v, PROUD + 0.14, foot), flat(v, PROUD + 0.14, water + 0.3), flat(u, PROUD + 0.14, water + 0.3), 'granite');
        quad(flat(u, PROUD + 0.14, water + 0.3), flat(v, PROUD + 0.14, water + 0.3), flat(v, PROUD, water + 0.36), flat(u, PROUD, water + 0.36), 'dressed');
      }
      for (const m of [a, b]) quad(flat(m, PROUD, foot), pt(m, PROUD, 0), pt(m, -0.3, 0), flat(m, -0.3, foot), 'granite');
      const mid = (s < 0 ? c - CHORD - 1.6 : c + CHORD + 1.6) + s * 1.3, here = at(mid);
      const n2 = out2(mid);
      out.places.push({ what: 'lion', x: here.x + n2.x * PROUD, y: (here.y + water) / 2 + 0.02, z: here.z + n2.z * PROUD, n: n2 });
      beam(a, b, [-0.5, PROUD + 0.1, -0.16, PLINTH], 'dressed', true);
    }
    beam(c - CHORD - 0.05, c + CHORD + 0.05, [-0.5, 0.12, -0.12, PLINTH], 'dressed');
    // Pedestals beside the arch and at the ends; balusters fill the bays, the panel the middle.
    const inner = CHORD + 0.05 + HALF, stands = [HALF + 0.05, c - inner, c + inner, L - HALF - 0.05];
    stands.forEach((m, i) => {
      const o = -SET + (PROUD / 2), k = HALF;
      const ring = (h, y) => [[-h, -h], [h, -h], [h, h], [-h, h]].map(([t, e]) => { const b = pt(m, o, y), n = out2(m); return [b[0] + n.z * t + n.x * e, b[1], b[2] - n.x * t + n.z * e]; });
      for (const [h, lo, hi] of [[k, PLINTH - 0.02, TOP + 0.02], [k + 0.05, TOP + 0.02, TOP + 0.16]]) {
        const a = ring(h, lo), b = ring(h, hi);
        for (let j = 0; j < 4; j++) quad(a[j], a[(j + 1) % 4], b[(j + 1) % 4], b[j], 'dressed');
        quad(...b, 'dressed'); quad(...a, 'dressed');
      }
      const n = out2(m), [x, y, z] = pt(m, o + k, (TOP + PLINTH) / 2 + 0.04);
      if (i === 1 || i === 2) out.places.push({ what: 'star', x, y, z, n });
      if (!i) return;
      const fill = (from, to) => {
        const l = to - from, count = Math.floor(l / PITCH);
        if (l < 0.3) return;
        beam(from, to, [-SET - 0.07, -SET + 0.07, PLINTH, FOOT], 'moss');
        beam(from, to, [-SET - 0.05, -SET + 0.05, RAIL - 0.05, RAIL], 'moss');
        beam(from, to, [-SET - 0.1, -SET + 0.1, RAIL, TOP], 'moss');
        for (let j = 0; j < count; j++) out.balusters.push(...pt(from + ((j + 0.5) * l) / count, -SET, 0), 1);
      };
      if (i === 2) { fill(stands[1] + HALF, c - PANEL); fill(c + PANEL, stands[2] - HALF); } else fill(stands[i - 1] + HALF, m - HALF);
    });
    // Around the panel: the rails go on, and step up over the wreath.
    const UP = 0.6;
    beam(c - PANEL, c + PANEL, [-SET - 0.09, -SET + 0.09, PLINTH, FOOT], 'moss');
    for (const s of [-1, 1]) {
      beam(Math.min(c + s * UP, c + s * PANEL), Math.max(c + s * UP, c + s * PANEL), [-SET - 0.1, -SET + 0.1, RAIL, TOP], 'moss', true);
      for (const [m, w, y0, y1] of [[PANEL - 0.05, 0.06, FOOT, RAIL], [PANEL + 0.12, 0.06, FOOT, RAIL], [UP, 0.05, RAIL, TOP + LIFT]]) beam(c + s * m - w, c + s * m + w, [-SET - 0.08, -SET + 0.08, y0, y1], 'moss', true);
    }
    beam(c - UP - 0.05, c + UP + 0.05, [-SET - 0.11, -SET + 0.11, TOP + LIFT - 0.09, TOP + LIFT], 'moss', true);
    const m = pt(c, -SET, 0);
    out.places.push({ what: 'warrior', x: m[0], y: m[1], z: m[2], n: out2(c) });
    return arch.map(({ m, y }) => flat(m, 0, y));
  });
  // The vault, and the walls it stands on, from one side to the other.
  const [f, g] = arches;
  for (let i = 0; i < STEPS; i++) structure.quad(...f[i], ...f[i + 1], ...g[i + 1], ...g[i], 'granite');
  for (const i of [0, STEPS]) structure.quad(f[i][0], foot, f[i][2], g[i][0], foot, g[i][2], ...g[i], ...f[i], 'granite');
  return out;
}

/** One baluster: square, with a foot and a capital. */
export function kampeBaluster(THREE, turn) {
  const part = (w, y0, y1) => [new THREE.BoxGeometry(w, y1 - y0, w).translate(0, (y0 + y1) / 2, 0), GREEN];
  return model(THREE, [part(0.1, FOOT, FOOT + 0.06), part(0.056, FOOT + 0.06, RAIL - 0.2), part(0.085, RAIL - 0.22, RAIL - 0.19), part(0.07, RAIL - 0.19, RAIL - 0.09), part(0.11, RAIL - 0.09, RAIL - 0.04)]).rotateY(turn);
}

/** The reliefs: warriors between sea horses in the balustrade, stars on the pedestals, lions on the abutments. */
export function addKampe(ctx, group, places) {
  if (!places.length) return;
  const { THREE } = ctx, V = (v) => new THREE.Vector3(v[0], v[1], v[2] ?? 0);
  const ball = (x, y, z, rx, ry = rx, rz = rx, n = 10) => new THREE.SphereGeometry(1, n, Math.ceil(n * 0.7)).scale(rx, ry, rz).translate(x, y, z);
  // A limb: a tube through the points, as thick as the radii say.
  const limb = (pts, radii, n = 14) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(V)), g = new THREE.TubeGeometry(curve, n, 1, 7), a = g.attributes.position;
    for (let i = 0; i <= n; i++) {
      const c = curve.getPointAt(i / n), t = (i / n) * (radii.length - 1), k = Math.min(radii.length - 2, Math.floor(t)), r = radii[k] + (radii[k + 1] - radii[k]) * (t - k);
      for (let j = 0; j <= 7; j++) { const o = i * 8 + j; a.setXYZ(o, c.x + (a.getX(o) - c.x) * r, c.y + (a.getY(o) - c.y) * r, c.z + (a.getZ(o) - c.z) * r); }
    }
    return g;
  };
  const ringOf = (rx, ry, r, y, z = 0) => new THREE.TorusGeometry(1, 0.1, 7, 28).scale(1, 1, 1).applyMatrix4(new THREE.Matrix4().makeScale(rx, ry, r * 10)).translate(0, y, z);
  const warrior = () => {
    const y = 0.8, g = [ringOf(0.37, 0.48, 0.075, y)];
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; g.push(ball(0.39 * Math.cos(a), y + 0.5 * Math.sin(a), 0, 0.05, 0.05, 0.075, 6)); } // the leaves of the wreath
    // The head looks along the bridge: neck, jaw with a beard, nose, brow; the helmet with its comb.
    g.push(limb([[0.1, y - 0.44], [0.08, y - 0.3], [0.06, y - 0.12]], [0.17, 0.095, 0.105], 6)); // neck
    g.push(ball(0.03, y + 0.02, 0, 0.15, 0.18, 0.115, 14), ball(-0.055, y - 0.03, 0, 0.1, 0.15, 0.085, 12), ball(0.13, y - 0.05, 0, 0.075, 0.14, 0.1, 9)); // skull, face, hair in the neck
    g.push(ball(-0.075, y - 0.165, 0, 0.085, 0.075, 0.075), ball(-0.125, y - 0.2, 0, 0.05, 0.06, 0.05, 8)); // the beard
    g.push(limb([[-0.13, y + 0.075], [-0.172, y - 0.005], [-0.2, y - 0.045], [-0.145, y - 0.06]], [0.022, 0.026, 0.034, 0.018], 7), ball(-0.125, y + 0.075, 0, 0.045, 0.022, 0.085, 8)); // nose and brow
    g.push(ball(-0.15, y - 0.1, 0, 0.026, 0.014, 0.045, 6), ball(-0.147, y - 0.128, 0, 0.024, 0.014, 0.038, 6)); // lips
    g.push(new THREE.SphereGeometry(1, 16, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.2, 0.25, 0.155).translate(0.01, y + 0.09, 0), new THREE.CylinderGeometry(1, 1, 0.045, 18).scale(0.215, 1, 0.17).translate(0, y + 0.1, 0));
    for (const s of [-1, 1]) g.push(ball(0.05, y - 0.015, s * 0.118, 0.026, 0.042, 0.02, 6), ball(-0.105, y + 0.035, s * 0.062, 0.026, 0.014, 0.024, 6), ball(-0.085, y - 0.045, s * 0.058, 0.042, 0.034, 0.03, 7));
    for (let i = 0; i < 12; i++) { const a = 0.25 + (i / 11) * 2.45; g.push(ball(0.01 + 0.215 * Math.cos(a), y + 0.1 + 0.265 * Math.sin(a), 0, 0.034, 0.034, 0.03, 6)); }
    for (const s of [-1, 1]) {
      const X = (pts) => pts.map(([a, b, c = 0]) => [s * a, b + 0.24, c]);
      const L = (pts, r, n) => limb(X(pts), r, n), B = (x, h, z, ...r) => ball(s * x, h + 0.24, z, ...r);
      // The horse in front: neck, head, mane and forelegs. The fish behind: a body that coils up and ends in a fin.
      g.push(L([[0.98, 0.3], [1.03, 0.46], [0.97, 0.62], [1.0, 0.74]], [0.125, 0.105, 0.075, 0.062]), L([[0.99, 0.73], [1.09, 0.69], [1.2, 0.54]], [0.066, 0.06, 0.036], 7), B(1.2, 0.53, 0, 0.042, 0.036, 0.034, 7));
      for (const z of [-0.03, 0.03]) g.push(new THREE.ConeGeometry(0.018, 0.075, 4).translate(s * 0.975, 1.05, z));
      for (let i = 0; i < 7; i++) g.push(B(0.915 - 0.012 * Math.sin(i), 0.46 + i * 0.042, 0, 0.034, 0.024, 0.018, 5));
      for (const [z, f] of [[-0.06, 0], [0.06, 0.05]]) g.push(L([[1.0, 0.27, z], [1.14, 0.24 + f, z], [1.2, 0.13 + f, z], [1.17, 0.03, z]], [0.055, 0.04, 0.026, 0.03], 9), B(1.18, 0.045, z, 0.045, 0.028, 0.032, 6));
      g.push(L([[1.0, 0.36], [0.86, 0.31], [0.72, 0.33], [0.57, 0.26], [0.53, 0.12], [0.65, 0.06], [0.74, 0.14], [0.66, 0.2]], [0.125, 0.12, 0.105, 0.085, 0.068, 0.05, 0.036, 0.02], 26));
      for (const a of [-0.5, 0, 0.5]) g.push(ball(0, 0, 0, 0.085, 0.02, 0.012, 6).rotateZ(a).translate(s * 0.47, 0.31 + a * 0.06, 0), ball(0, 0, 0, 0.07, 0.018, 0.03, 6).rotateZ(s * (a - 0.9)).translate(s * (0.86 + a * 0.06), 0.33, 0));
      // The child that rides it.
      g.push(L([[0.74, 0.42], [0.73, 0.52], [0.72, 0.6]], [0.058, 0.055, 0.045], 5), B(0.72, 0.7, 0, 0.052, 0.06, 0.05, 9));
      for (const z of [-0.055, 0.055]) g.push(L([[0.72, 0.6, z], [0.8, 0.54, z], [0.87, 0.58, z]], [0.024, 0.02, 0.018], 5), L([[0.74, 0.42, z], [0.83, 0.42, z * 1.7], [0.84, 0.3, z * 2]], [0.036, 0.03, 0.02], 6));
    }
    return g;
  };
  const star = () => {
    const g = [ringOf(0.2, 0.2, 0.03, 0)];
    for (let i = 0; i < 6; i++) g.push(ball(0, 0.085, 0, 0.034, 0.085, 0.03, 6).rotateZ((i * Math.PI) / 3));
    return g;
  };
  const lion = () => {
    const g = [new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24).rotateX(Math.PI / 2), ringOf(0.44, 0.44, 0.075, 0, 0.04)];
    for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; g.push(ball(0, 0, 0, 0.1, 0.05, 0.075, 6).rotateZ(a).translate(0.29 * Math.cos(a), 0.29 * Math.sin(a), 0.09)); } // the mane
    g.push(ball(0, 0.02, 0.09, 0.22, 0.24, 0.15, 12), ball(0, -0.1, 0.22, 0.1, 0.085, 0.09), ball(0, 0.01, 0.23, 0.042, 0.13, 0.05, 8), ball(0, -0.045, 0.3, 0.05, 0.03, 0.03, 7), ball(0, -0.2, 0.17, 0.075, 0.045, 0.06, 7));
    for (const s of [-1, 1]) g.push(ball(s * 0.095, 0.07, 0.215, 0.032, 0.022, 0.025, 6), ball(s * 0.09, 0.115, 0.21, 0.065, 0.025, 0.035, 7), ball(s * 0.18, 0.19, 0.12, 0.055, 0.055, 0.045, 7), ball(s * 0.06, -0.105, 0.27, 0.06, 0.045, 0.045, 7));
    return g;
  };
  const Y = new THREE.Vector3(0, 1, 0), m = new THREE.Matrix4(), cinematic = ctx.quality === 'cinematic';
  for (const [name, kinds, colour, dist, rough] of [['kampe-warriors', { warrior }, GREEN, 160, 0.5], ['kampe-stones', { star, lion }, STONE, 160, 0.9]]) {
    const parts = [];
    for (const { what, x, y, z, n } of places) {
      if (!kinds[what]) continue;
      const Z = new THREE.Vector3(n.x, 0, n.z);
      m.makeBasis(new THREE.Vector3().crossVectors(Y, Z), Y, Z).setPosition(x, y, z);
      for (const g of kinds[what]()) parts.push([g.applyMatrix4(m), colour]);
    }
    const geo = model(THREE, parts), mesh = new THREE.Mesh(geo, cinematic ? new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: rough, name }) : new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, name }));
    mesh.name = name; mesh.castShadow = mesh.receiveShadow = cinematic; mesh.userData.maxDist = dist;
    group.add(mesh);
  }
}
