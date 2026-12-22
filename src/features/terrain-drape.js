// Lays the ground layers onto the hills once they are built: parks, water, streets, paths, rails.
// Their triangles can be far longer than a terrain cell, so any triangle that would miss the ground
// is halved at its longest edge until it fits. Every corner keeps its own height above the ground.
import { groundSurface } from './terrain.js';

// Streets are built with ctx.heightAt at their corners. Rails lie only 4 cm above the asphalt; a bit
// more lift keeps them visible where the two bend differently.
const STREETS = { roads: { lift: 0 }, paths: { lift: 0 }, rails: { lift: 0.06 } };
const STREET_TOL = 0.05;  // m a triangle may miss the ground by
// Stream centre lines share the water's height; put them under it where a river polygon covers them.
const UNDER_WATER = -0.03;
// Parks sit a little lower than on the flat map, which leaves room for a coarser fit under the paths.
const SHEET = { lift: -0.05, tol: 0.07 };

export default {
  name: 'terrain-drape',
  order: 35,
  async init(ctx) {
    if (!ctx.terrain) return;
    const jobs = [];
    ctx.scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !o.visible) return;
      const street = STREETS[o.name] || STREETS[o.parent?.name];
      if (street) jobs.push([o, true, street.lift, STREET_TOL]);
      else if (o.parent === ctx.scene && o.name !== 'ground' && isFlatLayer(o)) jobs.push([o, false, o.name === 'landuse' ? SHEET.lift : o === ctx.water?.mesh ? 0 : UNDER_WATER, SHEET.tol]);
    });
    let tris = 0;
    for (const [mesh, follows, lift, tol] of jobs) {
      const old = mesh.geometry;
      mesh.geometry = drape(ctx.THREE, old, ctx.terrain, follows, lift, tol);
      old.dispose();
      if (mesh.name === 'landuse') {
        // Parks, lawns and pitches overlap at the same height. Let the later one win, as on the flat
        // map: draw them last, straight after the terrain, without writing depth.
        mesh.material.depthWrite = false;
        groundSurface(ctx.THREE, mesh.material, false);
        const last = new ctx.THREE.Group(); // a group's order outranks the order of single meshes
        last.renderOrder = 2;
        ctx.scene.add(last);
        last.add(mesh);
      }
      tris += mesh.geometry.attributes.position.count / 3;
    }
    ctx.stats.drapedLayers = jobs.length;
    ctx.stats.drapedTriangles = tris;
  },
};

/** City-sized sheet lying at y = 0..0.3, i.e. built as if the city were flat. */
function isFlatLayer(mesh) {
  if (mesh.position.lengthSq() || mesh.rotation.x || mesh.rotation.z) return false;
  mesh.geometry.computeBoundingBox();
  const b = mesh.geometry.boundingBox;
  return b.min.y >= 0 && b.max.y <= 0.3 && b.max.x - b.min.x > 1000 && b.max.z - b.min.z > 1000;
}

class Floats {
  constructor(n) { this.a = new Float32Array(n); this.n = 0; }
  room(k) { if (this.n + k > this.a.length) { const b = new Float32Array(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } }
  done() { return this.a.slice(0, this.n); }
}

/** follows: corners already include the terrain height (streets); otherwise y is height above ground. */
function drape(THREE, geometry, T, follows, lift, tol) {
  const src = geometry.index ? geometry.toNonIndexed() : geometry;
  const P = src.attributes.position, C = src.attributes.color, a = P.array;
  const { cols, rows, cell, x0, z0, h, heightAt, normalAt } = T;
  const size = Math.ceil(P.count * 3 * 1.6);
  const pos = new Floats(size), nor = new Floats(size), col = C ? new Floats(size) : null;
  let cr = 0, cg = 0, cb = 0;

  // Does the plane through three ground points stay within tol of the ground? Small triangles are
  // tested at the middle and the edge midpoints, big ones at every grid point in their bounds.
  const fits = (ax, az, ha, bx, bz, hb, cx, cz, hc) => {
    if (Math.abs(heightAt((ax + bx + cx) / 3, (az + bz + cz) / 3) - (ha + hb + hc) / 3) > tol
      || Math.abs(heightAt((ax + bx) / 2, (az + bz) / 2) - (ha + hb) / 2) > tol
      || Math.abs(heightAt((bx + cx) / 2, (bz + cz) / 2) - (hb + hc) / 2) > tol
      || Math.abs(heightAt((cx + ax) / 2, (cz + az) / 2) - (hc + ha) / 2) > tol) return false;
    const minx = Math.min(ax, bx, cx), maxx = Math.max(ax, bx, cx), minz = Math.min(az, bz, cz), maxz = Math.max(az, bz, cz);
    if (maxx - minx < cell * 1.5 && maxz - minz < cell * 1.5) return true;
    const ux = bx - ax, uz = bz - az, vx = cx - ax, vz = cz - az, det = ux * vz - uz * vx;
    if (Math.abs(det) < 1e-6) return true;
    const c1 = Math.min(cols - 1, Math.floor((maxx - x0) / cell)), r1 = Math.min(rows - 1, Math.floor((maxz - z0) / cell));
    for (let r = Math.max(0, Math.ceil((minz - z0) / cell)); r <= r1; r++) for (let c = Math.max(0, Math.ceil((minx - x0) / cell)); c <= c1; c++) {
      const px = x0 + c * cell - ax, pz = z0 + r * cell - az;
      const s = (px * vz - pz * vx) / det, t = (ux * pz - uz * px) / det;
      if (s < 0 || t < 0 || s + t > 1) continue;
      if (Math.abs(h[r * cols + c] - (ha + (hb - ha) * s + (hc - ha) * t)) > tol) return false;
    }
    return true;
  };

  // o* = height above the ground, h* = ground height at the corner.
  const add = (ax, oa, az, ha, bx, ob, bz, hb, cx, oc, cz, hc, depth) => {
    const ab = (bx - ax) ** 2 + (bz - az) ** 2, bc = (cx - bx) ** 2 + (cz - bz) ** 2, ca = (ax - cx) ** 2 + (az - cz) ** 2;
    if (depth > 24 || Math.max(ab, bc, ca) < 4 || fits(ax, az, ha, bx, bz, hb, cx, cz, hc)) {
      pos.room(9); nor.room(9); col?.room(9);
      const n = pos.n, p = pos.a, q = nor.a;
      p[n] = ax; p[n + 1] = ha + oa; p[n + 2] = az;
      p[n + 3] = bx; p[n + 4] = hb + ob; p[n + 5] = bz;
      p[n + 6] = cx; p[n + 7] = hc + oc; p[n + 8] = cz;
      normalAt(ax, az, q, n); normalAt(bx, bz, q, n + 3); normalAt(cx, cz, q, n + 6);
      if (col) for (let k = n, c = col.a; k < n + 9; k += 3) { c[k] = cr; c[k + 1] = cg; c[k + 2] = cb; }
      pos.n = nor.n = n + 9; if (col) col.n = n + 9;
      return;
    }
    if (ab >= bc && ab >= ca) {
      const x = (ax + bx) / 2, z = (az + bz) / 2, o = (oa + ob) / 2, g = heightAt(x, z);
      add(ax, oa, az, ha, x, o, z, g, cx, oc, cz, hc, depth + 1); add(x, o, z, g, bx, ob, bz, hb, cx, oc, cz, hc, depth + 1);
    } else if (bc >= ca) {
      const x = (bx + cx) / 2, z = (bz + cz) / 2, o = (ob + oc) / 2, g = heightAt(x, z);
      add(ax, oa, az, ha, bx, ob, bz, hb, x, o, z, g, depth + 1); add(ax, oa, az, ha, x, o, z, g, cx, oc, cz, hc, depth + 1);
    } else {
      const x = (cx + ax) / 2, z = (cz + az) / 2, o = (oc + oa) / 2, g = heightAt(x, z);
      add(ax, oa, az, ha, bx, ob, bz, hb, x, o, z, g, depth + 1); add(x, o, z, g, bx, ob, bz, hb, cx, oc, cz, hc, depth + 1);
    }
  };

  for (let v = 0, i = 0; v < P.count; v += 3, i += 9) {
    if (col) { cr = C.getX(v); cg = C.getY(v); cb = C.getZ(v); }
    const ax = a[i], az = a[i + 2], bx = a[i + 3], bz = a[i + 5], cx = a[i + 6], cz = a[i + 8];
    const ha = heightAt(ax, az), hb = heightAt(bx, bz), hc = heightAt(cx, cz), k = follows ? 1 : 0;
    add(ax, a[i + 1] - ha * k + lift, az, ha, bx, a[i + 4] - hb * k + lift, bz, hb, cx, a[i + 7] - hc * k + lift, cz, hc, 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos.done(), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor.done(), 3));
  if (col) g.setAttribute('color', new THREE.BufferAttribute(col.done(), 3));
  return g;
}
