// Fits triangles to the hills. They can be far longer than a terrain cell, so any triangle that would miss the
// ground is halved at its longest edge until it fits. Every corner keeps its own height above the ground.
// No three.js or ctx here: worker-drape.js runs this too.
class Floats {
  constructor(n) { this.a = new Float32Array(n); this.n = 0; }
  room(k) { if (this.n + k > this.a.length) { const b = new Float32Array(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } }
  done() { return this.a.slice(0, this.n); }
}

/**
 * Three corners per triangle in, x y z each, with a colour per corner (or none).
 * follows: corners already include the terrain height (streets); otherwise y is height above ground.
 * lift: m added to every corner. tol: m a triangle may miss the ground by.
 */
export function drape({ position: a, color: C, follows, lift, tol }, T) {
  const { cols, rows, cell, x0, z0, h, heightAt, normalAt } = T;
  const size = Math.ceil(a.length * 1.6);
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

  for (let i = 0; i < a.length; i += 9) {
    if (col) { cr = C[i]; cg = C[i + 1]; cb = C[i + 2]; }
    const ax = a[i], az = a[i + 2], bx = a[i + 3], bz = a[i + 5], cx = a[i + 6], cz = a[i + 8];
    const ha = heightAt(ax, az), hb = heightAt(bx, bz), hc = heightAt(cx, cz), k = follows ? 1 : 0;
    add(ax, a[i + 1] - ha * k + lift, az, ha, bx, a[i + 4] - hb * k + lift, bz, hb, cx, a[i + 7] - hc * k + lift, cz, hc, 0);
  }
  return { position: pos.done(), normal: nor.done(), ...(col && { color: col.done() }) };
}
