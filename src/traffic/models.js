// The shape of the bus in features/traffic.js, and what all vehicles share: triangles, wheels, seats and people. The cars are in
// everyday.js and features/cars. No real make: the proportions are typical, the rest is invented.
//
// A body is a hull: a rounded outline seen from above (half of it, front centre → side → rear centre, then mirrored),
// a wall going up from the sill or wheel arch, a rounded shoulder and a lid. The cabin is a second hull on top, leaning
// in from the belt line to the roof. Lamps, trim and door gaps are strips laid on the wall, so they follow its curves.
// Models face +z, stand on y = 0, and have x = left, metres. `near` models have an interior, a driver and separate
// see-through glass; the others are the same shape with fewer triangles and dark panes. `plain` ones, for far away, also
// leave out what is a pixel or two there: wheel housings, trim, plates, mirrors, rims.

import { lensPlace, tailPlace } from '../features/cars/lamps.js';

/** What a vertex belongs to; the shader in features/traffic.js treats these differently. FIXED keeps its own colour. */
export const PART = {
  FIXED: 0, PAINTED: 1, BRAKE_LIGHT: 2, WHEEL: 3, BLINK_RIGHT: 4, BLINK_LEFT: 5, HEADLIGHT: 6, LIT: 7, STEERED_WHEEL: 8,
  GLOSSY: 9, SKIN: 10, HAIR: 11, SHIRT: 12, CABIN: 13, LIT_CABIN: 14, SIGNED: 15, // look [colour, SIGNED, kind]: see cars/liveries.js
  STEERED: 16, // turns with the front wheels, but does not roll: the brake caliper
  CLOTH: 17, // in the colour of the paint, but it doesn't shine: the curtains of a trailer
};
/** Red plastic that never lights up; the shader knows it by this colour, see cars/lamps.js. */
export const REFLECTOR = 0x7c1210;
const P = PART, TAIL = new Set([P.BRAKE_LIGHT, P.BLINK_RIGHT, P.BLINK_LEFT]);
const PANE = 0x12181d, RUBBER = 0x17171a, PLASTIC = 0x1b1d1f, GAP = 0x0a0b0c, ALLOY = 0x8f9499, DISC = 0x55585c, LENS = 0xf4f3ea, HOUSING = 0x2a2e33;
const RUST = 0x5a4334, CALIPER = 0x505254, BOLT = 0xb4b8bb; // DISC and RUST: the shader draws them as brake discs, see cars/rubber.js
const RED = 0xa80f0c, AMBER = 0xff8a10, PLATE = 0xeeeeea, SEAT = 0x2b2d31, DASH = 0x1d1f22, LINER = 0x8b8a85;

/**
 * L, W, H: size. nose/cowl/tail: height of the body at the front, below the windscreen and at the back. square: how boxy
 * the outline is. cabin: [front, rear] of the cabin at the belt line, roof: the same at the roof, lean: how far the side
 * windows lean in. upright: where a pillar stands straight up; those before and behind it follow the slope of the screens. panes: side windows as [front, rear] z. axles, tyre: wheel positions and radius.
 */
export const SPECS = {
  bus: {
    L: 12, W: 2.55, H: 3.02, sill: 0.3, nose: 0.98, cowl: 1.06, tail: 1.12, square: 10, cabin: [5.96, -5.96], roof: [5.6, -5.88], lean: 0.08, upright: 0,
    panes: [[5.35, 4.62], [4.52, 3.06], [2.96, 1.5], [1.4, -0.06], [-0.16, -1.62], [-1.72, -3.18], [-3.28, -5.3]], doors: [], rearPane: true,
    axles: [3.3, -3.1], tyre: 0.48, seat: 4.75, eyes: 1.9, bus: true, tall: true,
  },
};

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const range = (n, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));

/** Triangles with smooth normals. Every shape is a grid of points, so curved surfaces shade as curved. */
export class Mesher {
  pos = []; nor = []; col = []; part = []; hub = []; index = []; centre = [0, 0, 0];

  /**
   * at(i, j) → point; look(i, j) → [colour, part] of that cell, or null for a hole. mirror: also the other side of the car.
   * The outside is where i × j points. seam: the first/last i lie on the centre line, so the shading must not crease there.
   * place(i, j, u, v): for the corner u, v of cell i, j what goes into `hub`, instead of the centre.
   * normal(i, j): the direction of the true surface (either way out), where the mean of the cells round a point is too rough.
   */
  grid(ni, nj, at, look, { mirror = false, seam = false, inside = false, normal = null, place = null } = {}) {
    const pts = [], nrm = [], id = (i, j) => i * (nj + 1) + j;
    for (let i = 0; i <= ni; i++) for (let j = 0; j <= nj; j++) { pts.push(at(i, j)); nrm.push([0, 0, 0]); }
    const face = (a, b, c) => {
      const [p, q, r] = [pts[a], pts[b], pts[c]], u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      for (const k of [a, b, c]) for (let d = 0; d < 3; d++) nrm[k][d] += n[d];
    };
    for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) {
      const a = id(i, j), b = id(i + 1, j), c = id(i + 1, j + 1), d = id(i, j + 1);
      face(a, b, c); face(a, c, d);
    }
    nrm.forEach((n, k) => {
      const fine = normal?.(Math.floor(k / (nj + 1)), k % (nj + 1));
      if (fine) { const out = Math.sign(fine[0] * n[0] + fine[1] * n[1] + fine[2] * n[2]); for (let d = 0; d < 3; d++) n[d] = fine[d] * out; }
      if (seam && Math.abs(pts[k][0]) < 1e-4) n[0] = 0;
      const l = (Math.hypot(...n) || 1) * (inside ? -1 : 1);
      n[0] /= l; n[1] /= l; n[2] /= l;
    });
    let onLens = null; // on a lens: where in it, see cars/lamps.js
    for (const s of mirror ? [1, -1] : [1]) for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) {
      const l = typeof look === 'function' ? look(i, j, s) : look;
      if (!l) continue;
      const first = this.pos.length / 3, turn = (s < 0) !== inside;
      const lens = l[1] === P.HEADLIGHT ? (onLens ??= lensPlace(pts, ni, nj)) : TAIL.has(l[1]) || l[0] === REFLECTOR ? (onLens ??= tailPlace(pts, ni, nj)) : l[1] === P.SIGNED && ((u, v) => [s < 0 ? 1 - u / ni : u / ni, v / nj, l[2]]), was = this.centre;
      for (const [u, v] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]) {
        const k = id(u, v);
        if (lens) this.centre = lens(u, v); else if (place) this.centre = place(i, j, u, v);
        this.vertex([s * pts[k][0], pts[k][1], pts[k][2]], [s * nrm[k][0], nrm[k][1], nrm[k][2]], l);
      }
      this.centre = was;
      const same = (a, b) => pts[a][0] === pts[b][0] && pts[a][1] === pts[b][1] && pts[a][2] === pts[b][2], c = id(i + 1, j + 1);
      if (!same(id(i + 1, j), c)) this.index.push(...(turn ? [0, 2, 1] : [0, 1, 2]).map((k) => first + k));
      if (!same(c, id(i, j + 1))) this.index.push(...(turn ? [0, 3, 2] : [0, 2, 3]).map((k) => first + k)); // where the grid runs into a point one of the two has no area
    }
    return this;
  }

  vertex(p, n, [hex, part]) {
    this.pos.push(...p); this.nor.push(...n); this.col.push(hex); this.part.push(part); this.hub.push(...this.centre);
  }

  /** A box round (x, y, z), optionally narrower/shorter at the top. */
  box(x, y, z, w, h, l, look, { top = 1, tilt = 0 } = {}) {
    const c = [];
    for (const [sy, k] of [[-1, 1], [1, top]]) for (const [sx, sz] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) c.push([x + sx * k * w / 2, y + sy * h / 2, z + sz * k * l / 2 + sy * tilt]);
    for (const [a, b, d, e] of [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]])
      this.grid(1, 1, (i, j) => c[[[a, e], [b, d]][i][j]], look);
    return this;
  }

  /** An ellipsoid round (x, y, z). from/to: part of its height, 0 = bottom, 1 = top. square < 1: boxier. */
  blob(x, y, z, rx, ry, rz, look, n = 8, from = 0, to = 1, square = 1) {
    const pow = (v) => Math.sign(v) * Math.abs(v) ** square;
    const m = Math.max(2, Math.round(n * 0.6 * (to - from)));
    return this.grid(n, m, (i, j) => {
      const a = (i / n) * 2 * Math.PI, b = (lerp(from, to, j / m) - 0.5) * Math.PI;
      return [x + pow(Math.sin(a)) * pow(Math.cos(b)) * rx, y + pow(Math.sin(b)) * ry, z + pow(Math.cos(a)) * pow(Math.cos(b)) * rz];
    }, look);
  }

  /** A round bar from a to b. */
  bar(a, b, r, look, n = 6) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), k = Math.abs(d[1]) > 0.9 * l ? [1, 0, 0] : [0, 1, 0];
    const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const u = cross(k, d), ul = Math.hypot(...u), v = cross(d, u), vl = Math.hypot(...v);
    return this.grid(n, 1, (i, j) => {
      const t = (i / n) * 2 * Math.PI, c = (Math.cos(t) * r) / ul, s = (Math.sin(t) * r) / vl, o = j ? b : a;
      return [o[0] + u[0] * c + v[0] * s, o[1] + u[1] * c + v[1] * s, o[2] + u[2] * c + v[2] * s];
    }, look);
  }

  geometry(THREE) {
    const g = new THREE.BufferGeometry(), c = new THREE.Color(), seen = new Map(), rgb = new Float32Array(this.pos.length);
    this.col.forEach((h, i) => {
      if (!seen.has(h)) { c.setHex(h); seen.set(h, [c.r, c.g, c.b]); }
      rgb.set(seen.get(h), 3 * i);
    });
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(rgb, 3));
    g.setAttribute('part', new THREE.Float32BufferAttribute(this.part, 1));
    g.setAttribute('hub', new THREE.Float32BufferAttribute(this.hub, 3));
    g.setIndex(this.index);
    return g;
  }
}

/** Half an outline |x/a|^n + |z/b|^n = 1, front centre to rear centre, addressed by z on the side or x at the ends. */
function outline(a, zf, zr, n) {
  const mid = (zf + zr) / 2, b = (zf - zr) / 2;
  const at = (t) => { // t: 0 front centre … 1 rear centre
    const s = t > 1 - 1e-9 ? 0 : Math.sin(t * Math.PI), c = Math.cos(t * Math.PI);
    return [a * s ** (2 / n), mid + b * Math.sign(c) * Math.abs(c) ** (2 / n)];
  };
  return {
    at,
    z: (z) => { const c = (z - mid) / b; return Math.acos(Math.sign(c) * Math.min(1, Math.abs(c)) ** (n / 2)) / Math.PI; },
    front: (x) => Math.asin(Math.min(1, x / a) ** (n / 2)) / Math.PI,
    rear: (x) => 1 - Math.asin(Math.min(1, x / a) ** (n / 2)) / Math.PI,
  };
}

/** Sorted, without near-duplicates. */
function stations(list) {
  const s = [...list].sort((p, q) => p - q);
  return s.filter((t, i) => i === 0 || t - s[i - 1] > 1e-5);
}

/** Returns { body, glass }; glass is null for far models. Yields now and then, so a frame can come in between. */
export function* buildVehicle(THREE, spec, near, plain = false) {
  const m = new Mesher(), glass = near ? new Mesher() : null;
  const { L, W, H, sill, tyre } = spec, f = L / 2, a = W / 2, arch = tyre + 0.07, [cabinF, cabinR] = spec.cabin;
  const o = outline(a, f, -f, spec.square);

  const n2 = spec.square * 0.85, ab = a - (spec.bus ? 0.02 : 0.075), base = outline(ab, cabinF, cabinR, n2); // where the cabin meets the body
  const tuck = spec.bus ? 0.02 : 0.13; // how far the lid goes in under the cabin

  // ---- lower body
  const top = (z) => (z > cabinF ? lerp(spec.nose, spec.cowl, Math.sin(clamp((f - z) / (f - cabinF)) * Math.PI / 2)) : lerp(spec.cowl, spec.tail, (cabinF - z) / (cabinF + f)));
  const inset = (y) => (spec.bus ? 0.025 : 0.07) * clamp(1 - (y - sill) / 0.22) ** 2 + (spec.bus ? 0 : 0.05 * clamp((y - 0.62) / 0.5) ** 1.5); // the glass of a bus is flush with its side
  const bottom = (z) => {
    for (const w of spec.axles) if (Math.abs(z - w) < arch) return Math.max(sill, tyre + Math.sqrt(arch * arch - (z - w) ** 2));
    return sill;
  };
  const wall = (t, y, out = 0) => { const [x, z] = o.at(t), d = inset(y) - out; return [x * (1 - d / a), y, z * (1 - d / f)]; };
  const R = spec.bus ? 0.015 : 0.07, crown = spec.bus ? 0 : 0.045, nw = near ? 6 : spec.bus && !plain ? 2 : 1, ns = near ? 3 : plain ? 0 : 1, nt = near ? 3 : 1;
  const ts = [...range(near ? 6 : 1, 0, o.front(a * 0.7)), ...range(near ? 8 : plain ? 1 : 2, o.front(a * 0.7), o.z(f * 0.8)), ...range(near ? 6 : plain ? 1 : 2, o.z(-f * 0.8), o.rear(a * 0.7)), ...range(near ? 5 : 1, o.rear(a * 0.7), 1),
    ...range(near ? 10 : 1, o.z(f * 0.8), o.z(-f * 0.8)), o.z(cabinF), o.z(Math.max(cabinR, -f * 0.98))];
  for (const w of spec.axles) for (const k of range(near ? 14 : plain ? 2 : 4, 0, Math.PI)) ts.push(o.z(w + Math.cos(k) * arch * 0.9999));
  if (spec.bus && !plain) for (const w of spec.axles) ts.push(o.z(w + arch * 1.03), o.z(w - arch * 1.03)); // the lower edge drops straight down beside the wheel
  if (near) for (const k of [...range(8, 0, base.front(ab * 0.97)), ...range(6, base.front(ab * 0.97), base.z(cabinF - 0.6))]) ts.push(o.z(base.at(k)[1] - tuck)); // follow the rounded foot of the windscreen
  const us = stations(ts), nj = nw + ns + nt;
  // The lid goes in to the centre line, or beside the cabin to just under its edge; in front a bit further, as the screen leans back.
  const lidEnd = (x, z) => (plain || z >= cabinF - tuck - 1e-4 || z <= cabinR ? 1 : 1 - Math.min(1, Math.max(0, base.at(base.z(z + tuck))[0] - 0.02) / x));
  const skirt = spec.bus && !plain ? sill + 0.13 : 0; // the unpainted lower edge of the bus is the first row of the wall itself
  const edge = plain ? 0 : R; // plain: a sharp shoulder, so the wall itself has to reach the lid
  m.grid(us.length - 1, nj, (i, j) => {
    const t = us[i], z = o.at(t)[1], yt = top(z);
    if (j && j <= nw && skirt) return wall(t, lerp(Math.max(bottom(z), skirt), yt - edge, (j - 1) / (nw - 1)));
    if (j <= nw) return wall(t, lerp(bottom(z), yt - edge, j / nw));
    const k = (ns ? Math.min(1, (j - nw) / ns) : 1) * Math.PI / 2, p = wall(t, yt - edge), r = edge * (1 - Math.cos(k));
    p[0] *= 1 - r / a; p[2] *= 1 - r / f; p[1] = yt - edge + edge * Math.sin(k);
    if (j > nw + ns) { const w = (j - nw - ns) / nt * lidEnd(p[0] || 1, z); p[0] *= 1 - w; p[1] += crown * smooth((f - Math.abs(p[2])) / 0.5) * (1 - (1 - w) ** 2); }
    return p;
  }, (i, j) => (skirt && (!j || j >= nw) ? [j ? GAP : PLASTIC, P.FIXED] : [0xffffff, P.PAINTED]), { mirror: true, seam: true }); // on the bus the ledge below the glass is its rubber seal
  yield;
  // Wheel housings and floor.
  if (!plain) for (const w of spec.axles) m.grid(near ? 10 : 4, 1, (i, j) => {
    const k = (i / (near ? 10 : 4)) * Math.PI, z = w + Math.cos(k) * arch, y = Math.max(sill, tyre + Math.sin(k) * arch);
    return [j ? wall(o.z(z), y)[0] : a - 0.45, y, z];
  }, [GAP, P.CABIN], { mirror: true });
  if (!plain) for (const w of spec.axles) m.grid(near ? 10 : 4, 1, (i, j) => { // closes the housing behind the wheel
    const k = (i / (near ? 10 : 4)) * Math.PI;
    return [a - 0.45, j ? Math.max(sill, tyre + Math.sin(k) * arch) : sill, w + Math.cos(k) * arch];
  }, [GAP, P.CABIN], { mirror: true });
  const wheelAt = (z) => spec.axles.some((w) => Math.abs(z - w) < arch * 0.99);
  if (!plain) m.grid(us.length - 1, 1, (i, j) => { const p = wall(us[i], sill); return [j ? 0 : wheelAt(p[2]) ? a - 0.45 : p[0], sill, p[2]]; }, [GAP, P.CABIN], { mirror: true });

  /** A strip on the wall from t0 to t1, between heights lo and hi (numbers or functions of 0..1 along it). */
  const strip = (t0, t1, lo, hi, look, { n = 6, k = 1, out = 0.006 } = {}) => {
    if (plain && ![P.HEADLIGHT, P.BRAKE_LIGHT, P.BLINK_LEFT].includes(typeof look === 'function' ? look(0, 0, 1)[1] : look[1])) return; // lamps only
    if (!near) n = Math.max(1, Math.ceil(n / (plain ? 6 : 3)));
    if (plain) k = 1;
    const h = (v, s) => (typeof v === 'function' ? v(s) : v);
    m.grid(n, k, (i, j) => wall(lerp(t0, t1, i / n), lerp(h(lo, i / n), h(hi, i / n), j / k), out), look, { mirror: true, seam: true });
  };
  const F = spec.axles[0] + arch + 0.015, B = spec.axles[1] - arch - 0.015, low = sill + 0.13, lamp = spec.nose - R;
  // Unpainted lower edge all the way round, between the wheel arches.
  if (!spec.bus) {
    strip(0, o.z(F), sill, low, [PLASTIC, P.FIXED], { n: 14, k: 2 });
    strip(o.z(spec.axles[0] - arch - 0.015), o.z(spec.axles[1] + arch + 0.015), sill, low, [PLASTIC, P.FIXED], { n: 5, k: 2 });
    strip(o.z(B), 1, sill, low + 0.05, [PLASTIC, P.FIXED], { n: 14, k: 2 });
  }
  if (spec.bus) busLamps(m, spec, { o, wall, strip, near, plain });
  // Front: air intake, slim grille, lamps wrapping round the corner.
  strip(0, o.front(a * 0.56), low + 0.02, low + 0.13, [GAP, P.FIXED], { n: 5, out: 0.009 });
  if (!spec.bus) strip(0, o.front(a * 0.44), lamp - 0.13, lamp - 0.02, [GAP, P.GLOSSY], { n: 4, out: 0.009 });
  if (!spec.bus) {
    const h = spec.bus || !spec.rearPane ? 0.2 : 0.14, l0 = o.front(a * 0.5), l1 = o.z(f - (spec.bus ? 0.12 : 0.42)), rise = spec.bus ? 0 : 0.05;
    strip(l0, l1, (s) => lamp - h + rise * s * 0.6, (s) => lamp - 0.01 + rise * s, [HOUSING, P.GLOSSY], { n: 10, k: 2, out: 0.008 });
    strip(lerp(l0, l1, 0.07), lerp(l0, l1, 0.62), lamp - h * 0.78, lamp - h * 0.26, [LENS, P.HEADLIGHT], { n: 6, out: 0.013 });
    const side = (left, right) => (i, j, s) => [AMBER, s > 0 ? left : right], blink = side(P.BLINK_LEFT, P.BLINK_RIGHT);
    strip(lerp(l0, l1, 0.7), lerp(l0, l1, 0.92), lamp - h * 0.5, lamp - h * 0.24, blink, { n: 3, out: 0.013 });
    // Rear lamps.
    const rl = spec.tail - (spec.bus ? 0.35 : 0.13), rh = spec.bus ? 0.3 : spec.rearPane ? 0.2 : 0.34, r0 = o.z(-f + (spec.bus ? 0.08 : 0.3)), r1 = o.rear(a * (spec.rearPane && !spec.bus ? 0.5 : 0.76));
    strip(r0, r1, rl - rh, (s) => rl - 0.03 * s, [RED, P.BRAKE_LIGHT], { n: 9, k: 2, out: 0.012 });
    strip(lerp(r0, r1, 0.45), lerp(r0, r1, 0.8), rl - rh * 0.62, rl - rh * 0.38, blink, { n: 3, out: 0.017 });
  }
  // Number plates.
  const plate = (sz, y) => {
    m.centre = [1, y, sz]; // the shader writes on it, see cars/plates.js
    m.box(0, y, sz * (f + 0.008), 0.52, 0.115, 0.02, [PLATE, P.FIXED]);
    m.centre = [0, 0, 0];
  };
  if (!plain) plate(1, low + 0.2); if (!plain) plate(-1, spec.bus ? 0.56 : spec.rearPane ? 0.7 : 0.62);

  yield;
  // ---- cabin
  const roof = outline(ab - spec.lean, spec.roof[0], spec.roof[1], n2);
  const pane = 0.87, yr = H - 0.075;
  const shell = (t, s, out = 0) => {
    const [x0, z0] = base.at(t), x1 = roof.at(t)[0], y0 = Math.min(top(z0), top(0)) - 0.02, bulge = (spec.bus ? 0.01 : 0.03) * Math.sin(Math.PI * s) + out;
    const u = spec.upright, z1 = z0 > u ? lerp(u, spec.roof[0], (z0 - u) / (cabinF - u)) : lerp(u, spec.roof[1], (u - z0) / (u - cabinR));
    const x = lerp(x0, x1, s), z = lerp(z0, z1, s), mid = (cabinF + cabinR) / 2;
    return [x * (1 + bulge / a), lerp(y0, yr, s), mid + (z - mid) * (1 + bulge / f)];
  };
  const windows = [[0, base.front(ab * 0.86)], ...spec.panes.map(([p, q]) => [base.z(p), base.z(q)])];
  if (spec.rearPane) windows.push([base.rear(ab * (spec.bus ? 0.8 : 0.82)), 1]);
  const vs = stations([0, 1, ...windows.flat(), ...windows.flatMap(([p, q]) => range(near ? 5 : 1, p, q)), ...range(near ? 6 : plain ? 1 : 2, windows[0][1], windows[1][0]), ...(near ? range(8, windows.at(spec.rearPane ? -2 : -1)[1], spec.rearPane ? windows.at(-1)[0] : 1) : (plain ? [base.z(cabinR + 0.25), base.rear(a * 0.7), 1] : range(2, windows.at(spec.rearPane ? -2 : -1)[1], 1)))]);
  const isPane = (i) => { const t = (vs[i] + vs[i + 1]) / 2; return windows.findIndex(([p, q]) => t > p && t < q); };
  const heights = [0, 0.07, ...(near ? [0.27, 0.47, 0.67] : []), pane, 1], nh = heights.length - 1, curve = near ? 3 : plain ? 0 : 1, roofN = near ? 4 : 1;
  const cabin = (i, j) => {
    if (j <= nh) return shell(vs[i], heights[j]);
    const p = shell(vs[i], 1), k = (curve ? Math.min(1, (j - nh) / curve) : 1) * Math.PI / 2, r = 0.07 * (1 - Math.cos(k)), mid = (spec.roof[0] + spec.roof[1]) / 2;
    p[0] *= 1 - r / a; p[2] = mid + (p[2] - mid) * (1 - r / f); p[1] = yr + 0.05 * Math.sin(k);
    if (j > nh + curve) { const w = (j - nh - curve) / roofN; p[0] *= 1 - w; p[1] += 0.025 * (1 - (1 - w) ** 2); }
    return p;
  };
  const pillar = (i) => { const t = (vs[i] + vs[i + 1]) / 2; return spec.rearPane && t > windows[spec.bus ? 0 : 1][spec.bus ? 1 : 0] && t < windows.at(-2)[1]; }; // black between the side windows, on the bus from the windscreen on
  const nc = nh + curve + roofN, open = (i, j) => j > 0 && j < nh - 1 && isPane(i) >= 0;
  if (!near && !spec.bus) m.centre = [spec.seat, spec.eyes, (spec.bulkhead ? -1 : 1) * (spec.cowl - 0.03)]; // what is behind the panes, see THROUGH_WINDOW in cars/surroundings.js
  m.grid(vs.length - 1, nc, cabin, (i, j) => {
    if (open(i, j)) return near ? null : [PANE, spec.bus ? P.LIT : P.GLOSSY];
    return (j > 0 && j < nh - 1 && pillar(i)) || (spec.bus && isPane(i) === 0 && (!j || j === nh - 1)) ? [GAP, P.GLOSSY] : [0xffffff, P.PAINTED];
  }, { mirror: true, seam: true });
  m.centre = [0, 0, 0];

  yield;
  for (const s of [-1, 1]) for (const w of spec.axles) wheel(m, s, a - 0.02, w, tyre, near, plain, spec.axles.indexOf(w) === 0);
  yield;
  if (!plain) mirrors(m, spec, shell, windows, near);
  if (spec.bus) busDetails(m, spec, near, plain, { o, wall, shell, base });
  if (!near) return { body: m.geometry(THREE), glass: null };

  // ---- up close only
  glass.grid(vs.length - 1, nc, cabin, (i, j) => (open(i, j) ? [PANE, P.GLOSSY] : null), { mirror: true, seam: true });
  // The cabin seen from inside, through the windows.
  const inner = spec.bus ? P.LIT_CABIN : P.CABIN;
  m.grid(vs.length - 1, nc, (i, j) => { const p = cabin(i, j); return [p[0] * 0.985, p[1] - 0.012, p[2] * 0.995]; }, (i, j) => (open(i, j) ? null : [j < nh - 1 ? DASH : LINER, inner]), { mirror: true, inside: true });
  const back = spec.bulkhead ?? cabinR + 0.12, tubW = W - 0.2, tubL = cabinF - back - 0.02, tubZ = (cabinF + back) / 2, floor = spec.bus ? 1.06 : sill + 0.14; // the bus floor is only seen from above, so it can stay clear of the wheels
  const tub = (x, z) => [x * (spec.bus || (z < 0 && !spec.bulkhead) ? tubW - (spec.bus ? 0.36 : 0.5) : tubW) / 2, 0, tubZ + z * tubL / 2];
  const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1], [-1, 1]];
  m.grid(4, 1, (i, j) => { const p = tub(...corners[i]); p[1] = j ? spec.cowl - 0.03 : floor; return p; }, [DASH, inner], { inside: true });
  m.box(0, floor - 0.01, tubZ, tubW - 0.5, 0.02, tubL, [DASH, inner]);
  if (spec.bulkhead) m.box(0, 1.22, spec.bulkhead, W - 0.24, 1.7, 0.03, [LINER, P.CABIN], { top: 0.86 });
  yield;
  interior(m, spec, floor, inner);
  yield;
  shutLines(m, spec, { wall, top, bottom, o, strip });
  if (!spec.bus) for (const [x0, x1] of [[0.05, 0.5], [-0.5, -0.05]]) { // wipers, resting on the lower edge of the windscreen
    const rest = (x, s) => { const q = shell(base.front(Math.abs(x)), s, 0.02); return [Math.sign(x) * q[0], q[1], q[2]]; };
    m.bar(rest(x0, 0.17), rest(x1, 0.24), 0.008, [GAP, P.FIXED], 4);
  }
  if (spec.rails) for (const s of [-1, 1]) m.bar([s * (a - 0.33), H + 0.035, spec.roof[0] - 0.35], [s * (a - 0.33), H + 0.035, spec.roof[1] + 0.3], 0.016, [PLASTIC, P.GLOSSY]);
  if (!spec.bus && spec.rearPane) m.box(0, H + 0.03, spec.roof[1] + 0.22, 0.035, 0.05, 0.15, [PLASTIC, P.GLOSSY], { top: 0.4, tilt: -0.03 }); // aerial
  yield;
  return { body: m.geometry(THREE), glass: glass.geometry(THREE) };
}

/**
 * Wheels of today, up close. n: spokes, or pairs of them; pair: half the angle between the two at the rim, hub: the same at
 * the middle; w: half the width of a spoke at the middle and at the rim, in radii; face, side: colours, dish: metres the
 * middle lies deeper than the rim. cover: a plastic trim on a steel wheel, so nothing shows between the spokes but black.
 */
const DARK_ALLOY = 0x2b2e31, SPOKES = [
  { n: 5, pair: 0.16, hub: 0.16, w: [0.045, 0.055], face: ALLOY, side: 0x6d7175, dish: 0.012 }, // five double spokes
  { n: 10, w: [0.052, 0.062], face: ALLOY, side: 0x6d7175, dish: 0.022 }, // ten slim ones
  { n: 5, w: [0.14, 0.2], face: ALLOY, side: DARK_ALLOY, dish: 0.004 }, // five broad blades, bright in front and dark at the sides
  { n: 5, pair: 0.23, hub: 0.02, w: [0.06, 0.07], face: ALLOY, side: DARK_ALLOY, dish: 0.016 }, // five that fork into a Y
  { n: 7, w: [0.075, 0.13], face: 0x9a9ea2, side: 0x6d7175, dish: 0.008, cover: true }, // seven petals of a wheel trim
];
/** The callers only say how large a wheel is and how far out, so that picks the design: one model always gets the same. The two factors were
 * searched for, so that the hatchback and the van get the wheel trim, the four commonest cars differ, and all five are in use. */
const design = (r, outer) => SPOKES[Math.round(r * 310 + outer * 600) % SPOKES.length];

/** Turned profile: tyre, rim and, up close, spokes with the brake disc behind them. */
export function wheel(m, s, outer, z, r, near, plain, steered) {
  const part = steered ? P.STEERED_WHEEL : P.WHEEL, n = near ? 32 : plain ? 6 : 15, rim = r * (near ? 0.71 : 0.68), w = r > 0.4 ? 0.28 : 0.21;
  m.centre = [s * (outer - w / 2), r, z];
  const turn = (profile, look, around = n) => m.grid(around, profile.length - 1, (i, j) => {
    const k = (i / around) * 2 * Math.PI * -s, [q, x] = profile[j];
    return [s * (outer - x), r + Math.sin(k) * q, z + Math.cos(k) * q];
  }, look, { inside: false });
  if (plain) {
    turn([[r, 0.14], [r, 0]], [RUBBER, part]);
    turn([[r, 0], [rim, 0], [0.001, 0]], (i, j) => [j ? ALLOY : RUBBER, part]);
  } else if (!near) {
    turn([[r, 0.14], [r, 0.02], [rim, 0]], [RUBBER, part]);
    turn([[rim, 0], [0.001, 0.02]], (i) => [i % 3 ? ALLOY : HOUSING, part]);
  } else if (r > 0.4) {
    busWheel(turn, m, s, outer, z, r, steered, part);
  } else {
    const d = design(r, outer), deep = d.cover ? 0.05 : 0.17;
    turn([[r, w - 0.02], [r, 0.035], [r * 0.975, 0.012], [r * 0.88, 0], [rim, 0.014]], [RUBBER, part]);
    turn([[rim * 1.005, 0.01], [rim * 0.965, 0.009]], [d.face, part]);
    turn([[rim * 0.965, 0.009], ...(d.cover ? [] : [[rim * 0.91, 0.05]]), [rim * 0.88, deep]], [d.cover ? GAP : ALLOY, part]); // the barrel, bright between the spokes
    turn([[rim * 0.88, deep], [0, deep]], [GAP, part]);
    if (!d.cover) { // the brake: a disc on its hat, and the caliper over it, behind the axle in front and before it at the back
      turn([[rim * 0.74, 0.1], [rim * 0.4, 0.1]], [DISC, part], 24);
      turn([[rim * 0.4, 0.1], [rim * 0.37, 0.075], [0, 0.075]], [RUST, part], 12);
      const from = steered ? 2.62 : -0.52, ring = [[0.8, 0.13], [0.83, 0.09], [0.79, 0.072], [0.54, 0.072], [0.5, 0.13]], hub = m.centre;
      if (!steered) m.centre = [0, 0, 0]; // a fixed part with a hub is a number plate, see cars/plates.js
      m.grid(3, 4, (i, j) => {
        const t = from + 0.35 * i, [q, x] = ring[s > 0 ? 4 - j : j];
        return [s * (outer - x), r + Math.sin(t) * q * rim, z + Math.cos(t) * q * rim];
      }, [CALIPER, steered ? P.STEERED : P.FIXED]);
      m.centre = hub;
    }
    // Along a spoke, from the middle out: it hangs down into the dish, and widens where it runs into the rim.
    const along = [[0.12, 0, 0.012], [0.3, 0.25, 0], [0.8, 0.84, 0], [0.965, 1, 0.018]];
    for (let k = 0; k < d.n; k++) for (const h of d.pair ? [-1, 1] : [0]) {
      const c = ((k + 0.5) / d.n) * 2 * Math.PI;
      const point = (i, v, x) => {
        const [q0, u, wider] = along[i], q = q0 * rim, e = v * (lerp(d.w[0], d.w[1], u) + wider) * r, t = c + (d.pair ? h * lerp(d.hub, d.pair, u) : 0);
        return [s * (outer - 0.014 - d.dish * (1 - u) ** 1.6 - x), r + Math.sin(t) * q + Math.cos(t) * e, z + Math.cos(t) * q - Math.sin(t) * e];
      };
      // The face with its edges broken, flat but shaded as if crowned; then its sides, which reach back and grow narrower.
      const over = (j) => [-1, -0.86, 0.86, 1][s > 0 ? 3 - j : j], crown = (i, j) => { const v = over(j), lean = v ** 9 + 0.18 * Math.sign(v); return [s, Math.cos(c) * lean, -Math.sin(c) * lean]; };
      m.grid(3, 3, (i, j) => point(i, over(j), Math.abs(over(j)) === 1 ? 0.006 : 0), (i, j) => [j === 1 ? d.face : d.side, part], { normal: crown });
      for (const e of [-1, 1]) m.grid(3, 1, (i, j) => (e * s > 0 === !!j ? point(i, e, 0.006) : point(i, e * 0.8, d.cover ? 0.035 : 0.042)), [d.side, part]);
    }
    const cap = 0.014 + d.dish;
    turn([[rim * 0.29, cap + 0.02], [rim * 0.26, cap - 0.002], [rim * 0.15, cap - 0.003]], [d.face, part], 16);
    turn([[rim * 0.15, cap - 0.003], [rim * 0.135, cap - 0.009], [0, cap - 0.01]], [HOUSING, part], 12);
    if (!d.cover) for (let k = 0; k < 5; k++) { // each bolt sits in a dark hole
      const t = (k / 5) * 2 * Math.PI, y = r + Math.sin(t) * rim * 0.2, q = z + Math.cos(t) * rim * 0.2;
      for (const [size, out, look] of [[0.036, 0.0036, GAP], [0.021, 0.0046, BOLT]]) m.grid(6, 1, (i, j) => {
        const b = (i / 6) * 2 * Math.PI * -s, e = j ? 0 : rim * size; return [s * (outer - cap + out), y + Math.sin(b) * e, q + Math.cos(b) * e];
      }, [look, part]);
    }
  }
  m.centre = [0, 0, 0];
}

/** A steel wheel of 22.5 inches: in front the disc bulges out, behind, where two wheels stand side by side, it lies deep inside. */
function busWheel(turn, m, s, outer, z, r, steered, part) {
  const rim = r * 0.61, STEEL = 0x9a9d9f, SHADE = 0x6b6e71, deep = steered ? 0.035 : 0.15, hub = steered ? -0.02 : 0.03;
  turn([[r * 0.97, 0.28], [r, 0.25], [r, 0.035], [r * 0.975, 0.012], [r * 0.86, 0], [rim * 1.04, 0.012], [rim, 0.02]], [RUBBER, part]);
  turn([[rim, 0.02], [rim * 0.95, 0.016], [rim * 0.91, 0.04], [rim * 0.88, deep + 0.035]], (i, j) => [j < 2 ? STEEL : SHADE, part]);
  turn([[rim * 0.88, deep + 0.035], [rim * 0.74, deep + 0.012], [rim * 0.6, deep], [rim * 0.36, deep]], [STEEL, part]);
  turn([[rim * 0.36, deep], [rim * 0.33, hub + 0.02], [rim * 0.27, hub], [0.001, hub - 0.004]], (i, j) => [j ? STEEL : SHADE, part], 20);
  const spot = (k, n, q, e, x, look) => { // a small round thing on the disc
    const t = (k / n) * 2 * Math.PI, y0 = r + Math.sin(t) * q, z0 = z + Math.cos(t) * q;
    m.grid(8, 1, (i, j) => { const c = (i / 8) * 2 * Math.PI * -s; return [s * (outer - x), y0 + (j ? 0 : Math.sin(c) * e), z0 + (j ? 0 : Math.cos(c) * e)]; }, look);
  };
  for (let k = 0; k < 8; k++) spot(k + 0.5, 8, rim * 0.75, rim * 0.085, deep + 0.004, [GAP, part]); // hand holes
  for (let k = 0; k < 10; k++) { // nuts
    const t = (k / 10) * 2 * Math.PI, y0 = r + Math.sin(t) * rim * 0.48, z0 = z + Math.cos(t) * rim * 0.48;
    m.bar([s * (outer - deep - 0.004), y0, z0], [s * (outer - deep + 0.026), y0, z0], 0.015, [SHADE, part], 6);
    spot(k, 10, rim * 0.48, 0.015, deep - 0.026, [STEEL, part]);
  }
}

function mirrors(m, spec, shell, windows, near) {
  const [x, y, z] = shell(windows[1][0], 0.12);
  for (const s of [-1, 1]) {
    if (spec.bus) { // hanging from the front corners of the roof
      const Z = spec.L / 2 + 0.02, X = s * (spec.W / 2 + 0.1);
      if (!near) { m.box(X, 2.16, Z, 0.2, 0.44, 0.12, [PLASTIC, P.FIXED]); continue; }
      m.blob(X, 2.16, Z, 0.105, 0.24, 0.075, [PLASTIC, P.GLOSSY], 14, 0, 1, 0.5);
      m.grid(1, 1, (i, j) => [X + (i ? -1 : 1) * 0.082, 2.16 + (j ? 1 : -1) * 0.19, Z - 0.078], [HOUSING, P.GLOSSY]);
      m.bar([s * (spec.W / 2 - 0.16), 2.86, spec.L / 2 - 0.42], [s * (spec.W / 2 + 0.06), 2.74, spec.L / 2 - 0.08], 0.03, [PLASTIC, P.FIXED], 8);
      m.bar([s * (spec.W / 2 + 0.06), 2.74, spec.L / 2 - 0.08], [X, 2.36, Z], 0.03, [PLASTIC, P.FIXED], 8);
      continue;
    }
    const tall = spec.rearPane ? 0.075 : 0.14, X = s * (x + 0.13), Y = y + tall * 0.7;
    if (!near) { m.box(X, Y, z - 0.02, 0.2, tall * 1.8, 0.1, [0xffffff, P.PAINTED]); continue; }
    m.blob(X, Y, z - 0.02, 0.115, tall, 0.07, [0xffffff, P.PAINTED], 14, 0, 1, 0.55);
    m.grid(1, 1, (i, j) => [X + (i ? -1 : 1) * 0.088, Y + (j ? 1 : -1) * tall * 0.68, z - 0.085], [HOUSING, P.GLOSSY]);
    m.bar([s * (x - 0.03), y - 0.01, z + 0.01], [X, Y - tall * 0.5, z], 0.022, [PLASTIC, P.FIXED]);
  }
}

/** Gaps round doors, bonnet and tailgate, door handles, side moulding. */
function shutLines(m, spec, { wall, top, bottom, o, strip }) {
  const gap = 0.006;
  const upright = (z, y0, y1) => {
    const t0 = o.z(z + gap), t1 = o.z(z - gap);
    m.grid(1, 6, (i, j) => wall(i ? t1 : t0, lerp(y0, y1, j / 6), 0.003), [GAP, P.FIXED], { mirror: true });
  };
  for (const z of spec.doors) upright(z, bottom(z) + 0.1, top(z) - 0.06);
  if (spec.doors.length) {
    for (const z of spec.doors.slice(1)) { // handles, near the rear edge of each door
      const h = top(z) - 0.17;
      strip(o.z(z + 0.24), o.z(z + 0.07), h, h + 0.028, [0xffffff, P.PAINTED], { n: 3, out: 0.028 });
      strip(o.z(z + 0.24), o.z(z + 0.07), h - 0.03, h, [GAP, P.FIXED], { n: 3, out: 0.004 });
    }
    // Rear bumper joint, and the lower edge of the tailgate.
    strip(o.z(-spec.L / 2 + 0.3), 1, 0.55, 0.562, [GAP, P.FIXED], { n: 14, out: 0.003 });
    strip(0, o.z(spec.L / 2 - 0.42), spec.nose - 0.075, spec.nose - 0.065, [GAP, P.FIXED], { n: 12, out: 0.004 }); // front edge of the bonnet
  }
}

/** Seats, dashboard and people. Sweden: the driver sits on the left (+x). */
export function interior(m, spec, floor, look) {
  const seat = [SEAT, look], x0 = spec.bus ? 0.72 : spec.W * 0.2, z0 = spec.seat, hip = spec.eyes - 0.68;
  const chair = (x, z, y, w = 0.48) => {
    m.box(x, y - 0.08, z + 0.05, w, 0.16, 0.5, seat);
    m.box(x, y + 0.27, z - 0.24, w, 0.62, 0.13, seat, { top: 0.9, tilt: -0.05 });
    if (!spec.bus) m.box(x, y + 0.68, z - 0.31, w * 0.55, 0.17, 0.09, seat, { top: 0.9 });
  };
  const person = (x, z, y, driver) => {
    m.centre = [x, 0, z]; // tells the shader who is who
    m.blob(x, y + 0.27, z - 0.08, 0.2, 0.34, 0.13, [0xffffff, P.SHIRT], 8);
    m.bar([x, y + 0.5, z - 0.09], [x, y + 0.64, z - 0.07], 0.05, [0xffffff, P.SKIN], 6);
    m.blob(x, y + 0.71, z - 0.05, 0.075, 0.115, 0.095, [0xffffff, P.SKIN], 10);
    m.blob(x, y + 0.735, z - 0.068, 0.084, 0.115, 0.098, [0xffffff, P.HAIR], 10, 0.42, 1);
    if (driver) for (const s of [-1, 1]) {
      const elbow = [x + s * 0.27, y + 0.2, z + 0.12];
      m.bar([x + s * 0.18, y + 0.46, z - 0.08], elbow, 0.05, [0xffffff, P.SHIRT], 6);
      m.bar(elbow, [x + s * 0.15, y + 0.34, z + 0.4], 0.037, [0xffffff, P.SKIN], 6);
      m.blob(x + s * 0.15, y + 0.345, z + 0.43, 0.045, 0.05, 0.05, [0xffffff, P.SKIN], 7);
    }
    m.centre = [0, 0, 0];
  };
  if (spec.bus) {
    for (let z = 3.6, k = 0; z > -5.4; z -= 0.82, k++) for (const s of [-1, 1]) {
      if (s < 0 && Math.abs(z) < 0.8) continue; // room at the middle door
      for (const x of [0.42, 0.88]) { chair(s * x, z, 1.22, 0.42); if ((k * 7 + s * 3 + Math.round(x * 10)) % 5 === 0) person(s * x, z, 1.24, false); }
    }
    for (const z of [2.4, 0.4, -1.8, -4]) for (const s of [-1, 1]) m.bar([s * 0.2, floor, z], [s * 0.2, 2.85, z], 0.018, [0xe0b020, look]);
  } else chair(-x0, z0, hip);
  chair(x0, z0, hip);
  person(x0, z0, hip, true);
  if (!spec.bus && !spec.bulkhead) { m.box(0, hip - 0.1, z0 - 0.88, spec.W - 0.5, 0.18, 0.5, seat); m.box(0, hip + 0.25, z0 - 1.16, spec.W - 0.55, 0.62, 0.14, seat, { top: 0.95 }); }
  // Dashboard and steering wheel.
  const dz = spec.bus ? 5.4 : z0 + 0.78, dy = hip + 0.3;
  if (!spec.bus) m.box(0, dy - 0.12, dz + 0.1, spec.W - 0.24, 0.34, 0.4, [DASH, look], { top: 0.9 });
  else m.box(x0 - 0.15, dy - 0.1, dz, 0.9, 0.4, 0.4, [DASH, look], { top: 0.9 });
  const wz = z0 + 0.46, n = 14, tilt = 0.4, ring = spec.bus ? 0.23 : 0.18;
  m.grid(n, 4, (i, j) => {
    const k = (i / n) * 2 * Math.PI, q = (j / 4) * 2 * Math.PI, rr = ring + 0.015 * Math.cos(q), y = Math.sin(k) * rr;
    return [x0 + Math.cos(k) * rr, dy + 0.04 + y * Math.cos(tilt) + 0.015 * Math.sin(q) * Math.sin(tilt), wz + y * Math.sin(tilt) - 0.015 * Math.sin(q) * Math.cos(tilt)];
  }, [GAP, look]);
}

/** Lamps of the bus: in front a slim dark housing round each corner with a line of light over two small lenses, behind an upright bar. */
function busLamps(m, spec, { o, strip, near }) {
  const f = spec.L / 2, a = spec.W / 2, blink = (i, j, s) => [AMBER, s > 0 ? P.BLINK_LEFT : P.BLINK_RIGHT];
  // Front: the black round the windscreen goes on below it, down to the lamps.
  strip(0, o.z(f - 0.16), 0.84, spec.nose - 0.002, [GAP, P.GLOSSY], { n: 14, out: 0.007 });
  const l0 = o.front(a * 0.46), l1 = o.z(f - 0.42), at = (s) => lerp(l0, l1, s), rise = (y) => (s) => y + 0.07 * s;
  strip(l0, l1, rise(0.64), rise(0.845), [HOUSING, P.GLOSSY], { n: 16, k: 2, out: 0.008 });
  strip(at(0.05), at(0.8), (s) => 0.8 + 0.055 * s, (s) => 0.826 + 0.055 * s, [LENS, P.HEADLIGHT], { n: 12, out: 0.014 });
  for (const s of near ? [0.12, 0.33] : [0.12]) strip(at(s), at(near ? s + 0.17 : 0.5), 0.685 + 0.07 * s, 0.775 + 0.07 * s, [LENS, P.HEADLIGHT], { n: 4, out: 0.014 });
  strip(at(0.84), at(0.97), 0.735, 0.88, blink, { n: 4, out: 0.014 });
  // Behind.
  const b0 = o.rear(a * 0.92), b1 = o.rear(a * 0.8);
  strip(b0, b1, 0.72, 1.09, [HOUSING, P.GLOSSY], { n: 3, k: 2, out: 0.008 });
  strip(lerp(b0, b1, 0.12), lerp(b0, b1, 0.88), 0.93, 1.07, [RED, P.BRAKE_LIGHT], { n: 3, out: 0.014 });
  strip(lerp(b0, b1, 0.12), lerp(b0, b1, 0.88), 0.83, 0.91, blink, { n: 3, out: 0.014 });
  if (near) strip(lerp(b0, b1, 0.12), lerp(b0, b1, 0.88), 0.74, 0.81, [LENS, P.FIXED], { n: 3, out: 0.012 }); // reversing lamp
}

function busDetails(m, spec, near, plain, { o, wall, shell, base }) {
  const a = spec.W / 2, f = spec.L / 2;
  // Batteries and cooling on the roof under one long cover: 3.3 m high in all.
  const lid = outline(a - 0.2, f - 0.75, -f + 0.3, 7), ni = near ? 40 : plain ? 8 : 16, up = [[1.02, 2.94], [1, 3.08], [0.985, 3.2], [0.94, 3.28], [0, 3.3]];
  const steps = plain ? [up[0], up[3], up[4]] : up, around = stations(Array.from({ length: ni + 1 }, (_, i) => (i / ni < 0.5 ? smooth(i / ni) : 1 - smooth(1 - i / ni))));
  m.grid(around.length - 1, steps.length - 1, (i, j) => { const [x, z] = lid.at(around[i]), [k, y] = steps[j]; return [x * k, y, j === steps.length - 1 ? z * 0.9 : z * (1 - (1 - k) * 0.4)]; }, [0xffffff, P.PAINTED], { mirror: true, seam: true });
  // Destination sign in the black band over the windscreen; no text, so no invented line numbers to read.
  const sign = (at, x0, x1, look, mirror = true) => m.grid(near ? 6 : 1, 1, (i, j) => shell(at(lerp(x0, x1, i / (near ? 6 : 1))), j ? 0.975 : 0.895, 0.012), look, { mirror });
  sign(base.front, 0, 0.78, [0xffa21f, P.LIT]);
  // Doors on the kerb side (right, -x): glass nearly to the step, in black frames.
  for (const z of [4.7, 0.0]) {
    if (!near) { m.box(-a + 0.02, 1.45, z, 0.05, 2.05, 1.24, [PANE, P.GLOSSY]); continue; }
    m.box(-a + 0.02, 0.8, z, 0.05, 0.86, 1.24, [GAP, P.FIXED]);
    for (const d of [-0.31, 0.31]) m.grid(1, 1, (i, j) => [-a - 0.007, j ? 1.2 : 0.5, z + d + (i ? 0.25 : -0.25)], [0x27323a, P.GLOSSY]);
    for (const d of [-0.61, -0.02, 0.02, 0.61]) m.box(-a - 0.004, 1.58, z + d, 0.03, 2.34, 0.035, [GAP, P.FIXED]);
    m.box(-a + 0.02, 2.72, z, 0.07, 0.07, 1.24, [GAP, P.FIXED]);
  }
  if (!near) return;
  // Joints between the panels of the side, a hatch for the filler, and the engine lid with its louvres.
  const line = (t0, t1, y0, y1, mirror = true) => m.grid(1, 6, (i, j) => wall(i ? t1 : t0, lerp(y0, y1, j / 6), 0.003), [GAP, P.FIXED], { mirror });
  for (const z of [2.6, 1.6, 0.8, -0.8, -2.2, -4.0, -5.0]) line(o.z(z + 0.004), o.z(z - 0.004), 0.44, 1.05);
  const across = (at, x0, x1, y, h, look, out = 0.004) => m.grid(4, 1, (i, j) => wall(at(lerp(x0, x1, i / 4)), y + (j ? h : 0), out), look, { mirror: true });
  line(o.rear(0.934), o.rear(0.926), 0.48, 1.1);
  across(o.rear, 0.93, 0, 0.475, 0.008, [GAP, P.FIXED]);
  for (let k = 0; k < 3; k++) across(o.rear, 0.55, 0, 0.98 + k * 0.035, 0.018, [GAP, P.FIXED], 0.005);
  m.box(0, 2.98, -f + 0.1, 0.6, 0.03, 0.04, [RED, P.BRAKE_LIGHT]);
  // Wipers, parked on the black below the windscreen and reaching up into it.
  const on = (x, s) => { const q = shell(base.front(Math.abs(x)), s, 0.03); return [Math.sign(x) * q[0], q[1], q[2]]; };
  for (const s of [-1, 1]) {
    m.bar(on(s * 0.62, 0.0), on(s * 0.4, 0.2), 0.014, [GAP, P.FIXED], 5);
    m.bar(on(s * 0.86, 0.13), on(s * 0.05, 0.2), 0.011, [GAP, P.FIXED], 4);
  }
}
