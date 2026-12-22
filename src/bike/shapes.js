// Small modelling kit for the bike and rider: lofts, tubes and rounded boxes, collected per named material.
import * as THREE from 'three';

const TAU = Math.PI * 2;
export const vec = (a) => (a.isVector3 ? a : new THREE.Vector3(...a));

/**
 * Skin over a row of rings. ring: {c: centre, u, v: axes (unit), ru, rv: radii, n: roundness (2 = ellipse, more = boxier)}.
 * bump(angle, t) adds metres outwards; t runs 0..1 along the rings. Ends are closed. Angle 0 points along u, a quarter turn along v.
 */
export function loft(rings, sides, bump = null, capped = true) {
  const pos = [], idx = [], row = sides + 1, p = new THREE.Vector3();
  rings.forEach((r, i) => {
    const n = 2 / (r.n ?? 2);
    for (let k = 0; k <= sides; k++) {
      const a = (k / sides) * TAU, ca = Math.cos(a), sa = Math.sin(a), b = bump ? bump(k === sides ? 0 : a, i / (rings.length - 1)) : 0;
      p.copy(r.c).addScaledVector(r.u, Math.sign(ca) * Math.abs(ca) ** n * r.ru + ca * b).addScaledVector(r.v, Math.sign(sa) * Math.abs(sa) ** n * r.rv + sa * b);
      pos.push(p.x, p.y, p.z);
    }
  });
  const flip = new THREE.Vector3().crossVectors(rings[0].u, rings[0].v).dot(p.copy(rings[rings.length - 1].c).sub(rings[0].c)) < 0;
  const tri = (a, b, c) => (flip ? idx.push(a, c, b) : idx.push(a, b, c));
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < sides; k++) {
    const a = i * row + k, b = a + row;
    tri(a, a + 1, b + 1); tri(a, b + 1, b);
  }
  if (capped) for (const end of [0, rings.length - 1]) {
    const c = pos.length / 3;
    pos.push(rings[end].c.x, rings[end].c.y, rings[end].c.z);
    for (let k = 0; k < sides; k++) if (end) tri(c, end * row + k, end * row + k + 1); else tri(c, k + 1, k);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // The seam has two vertices per ring: give both the same normal.
  const nor = g.attributes.normal, q = new THREE.Vector3();
  for (let i = 0; i < rings.length; i++) {
    const a = i * row, b = a + sides;
    p.fromBufferAttribute(nor, a).add(q.fromBufferAttribute(nor, b)).normalize();
    nor.setXYZ(a, p.x, p.y, p.z); nor.setXYZ(b, p.x, p.y, p.z);
  }
  return g;
}

const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
/** Loft along y from a table of [y, half width, half depth, z offset, roundness], smoothed to `steps` rings. */
export function stack(table, sides, steps, bump = null, x = 0) {
  return loft(resample(table, steps).map(([y, rx, rz, z = 0, n = 2]) => ({ c: new THREE.Vector3(x, y, z), u: Z, v: X, ru: rz, rv: rx, n })), sides, bump);
}
/** Loft along z from a table of [z, half width, bottom, top, roundness]. */
export function hull(table, sides, steps, bump = null, x = 0) {
  return loft(resample(table, steps).map(([z, rx, lo, hi, n = 2.3]) => ({ c: new THREE.Vector3(x, (lo + hi) / 2, z), u: X, v: Y, ru: rx, rv: (hi - lo) / 2, n })), sides, bump);
}
/** Catmull-Rom through table rows, evenly in the first column. */
export function resample(table, steps) {
  if (!steps) return table;
  const out = [], w = Math.max(...table.map((r) => r.length)), from = table[0][0], to = table[table.length - 1][0];
  for (let s = 0; s <= steps; s++) out.push(rowAt(table, from + ((to - from) * s) / steps, w));
  return out;
}
export function rowAt(table, at, w = table[0].length) {
  const up = table[table.length - 1][0] > table[0][0];
  let i = 0;
  while (i < table.length - 2 && (up ? at > table[i + 1][0] : at < table[i + 1][0])) i++;
  const a = table[Math.max(0, i - 1)], b = table[i], c = table[i + 1], d = table[Math.min(table.length - 1, i + 2)];
  const t = Math.min(1, Math.max(0, (at - b[0]) / (c[0] - b[0]))), row = [at];
  for (let k = 1; k < w; k++) {
    const def = k === 4 ? 2 : 0, [pa, pb, pc, pd] = [a, b, c, d].map((r) => r[k] ?? def);
    row.push(pb + 0.5 * t * (pc - pa + t * (2 * pa - 5 * pb + 4 * pc - pd + t * (3 * (pb - pc) + pd - pa))));
  }
  return row;
}

/** Smooth tube through points. r: radius, or (t) => radius. */
export function pipe(points, r, sides = 10, steps = points.length > 2 ? points.length * 5 : 1, closed = false) {
  const pts = points.map(vec);
  const curve = pts.length > 2 || closed ? new THREE.CatmullRomCurve3(pts, closed, 'centripetal') : new THREE.LineCurve3(...pts);
  if (closed) return new THREE.TubeGeometry(curve, steps, r, sides, true);
  const f = curve.computeFrenetFrames(steps), rings = [];
  for (let i = 0; i <= steps; i++) rings.push({ c: curve.getPointAt(i / steps), u: f.normals[i], v: f.binormals[i], ru: typeof r === 'function' ? r(i / steps) : r, rv: typeof r === 'function' ? r(i / steps) : r });
  return loft(rings, sides);
}
export const ball = (r, at, scale = [1, 1, 1], w = 16, h = 10) => new THREE.SphereGeometry(r, w, h).scale(...scale).translate(...at);
export const slab = (w, h, d, at) => new THREE.BoxGeometry(w, h, d).translate(...at);
/** Box with soft edges; half sizes. */
export function pillow(hx, hy, hz, at, n = 5, seg = 20, bump = null) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), p = g.attributes.position, e = 2 / n;
  const s = (v) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), h = Math.hypot(x, z) || 1, b = 1 + (bump ? bump(x, y, z) : 0);
    p.setXYZ(i, s(x / h) * s(h) * hx * b, s(y) * hy * b, s(z / h) * s(h) * hz * b);
  }
  g.computeVertexNormals();
  return g.translate(...at);
}

/** Collects geometry per named material into one mesh with groups. */
export class Kit {
  constructor() { this.parts = new Map(); }

  /** paint: colour, or (x, y, z) => [r, g, b] in linear space. bones: (x, y, z) => [[bone, weight], ...] for skinned meshes. */
  add(material, geometry, paint, bones = null) {
    if (!this.parts.has(material)) this.parts.set(material, []);
    this.parts.get(material).push({ geometry, paint: typeof paint === 'function' ? paint : new THREE.Color(paint), bones });
    return this;
  }

  /** materials: name -> material. Returns [geometry, material list]. */
  build(materials) {
    let verts = 0, tris = 0, skinned = false;
    for (const list of this.parts.values()) for (const { geometry: g, bones } of list) { verts += g.attributes.position.count; tris += (g.index ?? g.attributes.position).count; skinned ||= !!bones; }
    const pos = new Float32Array(verts * 3), nor = new Float32Array(verts * 3), col = new Float32Array(verts * 3), idx = new Uint32Array(tris);
    const si = skinned && new Uint16Array(verts * 4), sw = skinned && new Float32Array(verts * 4);
    const out = new THREE.BufferGeometry(), used = [], names = Object.keys(materials);
    let v = 0, t = 0;
    // Names that share a material share a draw call.
    const order = [...this.parts.keys()].sort((a, b) => names.indexOf(names.find((n) => materials[n] === materials[a])) - names.indexOf(names.find((n) => materials[n] === materials[b])));
    for (const name of order) {
      const start = t;
      for (const { geometry: g, paint, bones } of this.parts.get(name)) {
        const p = g.attributes.position.array, n = g.attributes.position.count;
        pos.set(p, v * 3); nor.set(g.attributes.normal.array, v * 3);
        for (let i = 0; i < n; i++) {
          const x = p[3 * i], y = p[3 * i + 1], z = p[3 * i + 2], o = v + i;
          if (paint.isColor) paint.toArray(col, o * 3); else col.set(paint(x, y, z), o * 3);
          if (bones) bones(x, y, z).forEach(([b, w], k) => { si[o * 4 + k] = b; sw[o * 4 + k] = w; });
        }
        if (g.index) for (const i of g.index.array) idx[t++] = v + i; else for (let i = 0; i < n; i++) idx[t++] = v + i;
        v += n;
      }
      if (used.length && used[used.length - 1] === materials[name]) out.groups[out.groups.length - 1].count += t - start;
      else { out.addGroup(start, t - start, used.length); used.push(materials[name]); }
    }
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (skinned) { out.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); out.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); }
    out.setIndex(new THREE.BufferAttribute(idx, 1));
    return [out, used];
  }
}
