// Fits triangles to the hills. They can be far longer than a terrain cell, so any triangle that would miss the
// ground is split until it fits. Every corner keeps its own height above the ground.
// No three.js or ctx here: worker-drape.js runs this too.
import { Cutter } from './low-water.js';
import { patchesIn } from './height-field.js';
import { isStair, ribbonMesh } from './ribbons.js';

/** m of rise per m, for `steepest`: beside a wall or a rock that holds the ground back, paving steeper than this climbed its face as a row of pale spikes. */
export const PAVED_FACE = 1;
const MIDDLE = 0.1, CROSSES = 0.4, STRIDE = 0.7; // of half its width: so much on both sides of its middle a way keeps even there; m per m: rising so much along its middle it crosses the face; m each way over which that is measured
const SHORT = 0.5; // m: an edge shorter than that stays whole, even at a wall with a step in the ground; elsewhere one shorter than 2 m

class Floats {
  constructor(n) { this.a = new Float32Array(n); this.n = 0; }
  room(k) { if (this.n + k > this.a.length) { const b = new Float32Array(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } }
  done() { return this.a.slice(0, this.n); }
}

/**
 * Three corners per triangle in, x y z each, with a colour per corner (or none).
 * y is height above ground. ribbons: streets as ribbons.js packs them, instead of corners.
 * lawns: leave out the green triangles that lie on unpaved ground, as the terrain below looks the same (terrain.js).
 * cut: outlines of the low water (low-water.js), where nothing is laid.
 * lift: m added to every corner. tol: m a triangle may miss the ground by.
 * steepest: for ribbons only, and not with cut. Where one runs along a step in the ground, leave out the triangles at its sides that rise more than this many m per m.
 * What goes over the step stays whole, and so do the treads of a stair.
 */
export function drape({ ribbons, position: a, color: C, lawns, lift, tol, cut, steepest = Infinity }, T) {
  let edge;
  if (ribbons) ({ position: a, color: C, side: edge } = ribbonMesh(ribbons));
  if (cut) { ({ position: a, color: C } = new Cutter(cut).trim(a, C)); edge = undefined; } // it made other corners
  const { cols, rows, cell, x0, z0, h, fine, heightAt, normalAt } = T;
  /** Is there a wall with a step in the ground in the box between two corners? */
  const sharpIn = (ax, az, bx, bz) => !!fine && patchesIn(T, Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), fine.sharpSums) > 0;
  // m between the places where the ground may bend in a box: less where a street has its own bed, least along such a wall
  const steps = (ax, az, bx, bz) => {
    if (!fine) return cell;
    const box = [Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)];
    return patchesIn(T, ...box, fine.sharpSums) ? cell / fine.sharpN : patchesIn(T, ...box) ? cell / fine.N : cell;
  };
  const size = Math.ceil(a.length * 1.6);
  const pos = new Floats(size), nor = new Floats(size), col = C ? new Floats(size) : null;
  let cr = 0, cg = 0, cb = 0;

  // Is the ground free of paving in the whole box around a triangle? The map has a value every `side` m, with an even change in between.
  const { map, step, cols: mc, rows: mr } = T.pavedMap ?? {}, side = cell * step;
  const unpaved = (ax, az, bx, bz, cx, cz) => {
    const near = (v, n) => Math.min(Math.max(v, 0), n - 1);
    const c0 = near(Math.floor((Math.min(ax, bx, cx) - x0) / side), mc), c1 = near(Math.ceil((Math.max(ax, bx, cx) - x0) / side), mc);
    const r0 = near(Math.floor((Math.min(az, bz, cz) - z0) / side), mr), r1 = near(Math.ceil((Math.max(az, bz, cz) - z0) / side), mr);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (map[r * mc + c] >> 4) return false;
    return true;
  };
  let green = false;
  // Across the ribbon, from 1 at its left edge to -1 at its right: how that changes per m in x and z, and its value at x, z = 0. null: nothing is left out.
  let across = null;
  const acrossOf = (i) => {
    const [sa, sb, sc] = edge.subarray(i / 3, i / 3 + 3), ux = a[i + 3] - a[i], uz = a[i + 5] - a[i + 2], vx = a[i + 6] - a[i], vz = a[i + 8] - a[i + 2], det = ux * vz - uz * vx;
    if (sa === sb && sb === sc || Math.abs(det) < 1e-6) return null;
    const gx = ((sb - sa) * vz - (sc - sa) * uz) / det, gz = ((sc - sa) * ux - (sb - sa) * vx) / det;
    return [gx, gz, sa - gx * a[i] - gz * a[i + 2]];
  };
  /** Does a triangle at the side of a ribbon climb the face of a step that the ribbon runs along? */
  const onFace = (ax, az, ha, bx, bz, hb, cx, cz, hc) => {
    const ux = bx - ax, uz = bz - az, uh = hb - ha, vx = cx - ax, vz = cz - az, vh = hc - ha;
    if (Math.hypot(uh * vz - vh * uz, vh * ux - uh * vx) <= steepest * Math.abs(ux * vz - uz * vx)) return false;
    const [gx, gz, g0] = across, x = (ax + bx + cx) / 3, z = (az + bz + cz) / 3, off = gx * x + gz * z + g0, g = Math.hypot(gx, gz), sign = Math.sign(off);
    if (sign * g0 + Math.min(sign * (gx * ax + gz * az), sign * (gx * bx + gz * bz), sign * (gx * cx + gz * cz)) < MIDDLE) return false; // it reaches into the middle
    if (!sharpIn(Math.min(ax, bx, cx), Math.min(az, bz, cz), Math.max(ax, bx, cx), Math.max(az, bz, cz))) return false;
    const lx = -gz / g, lz = gx / g, mx = x - off * gx / g ** 2, mz = z - off * gz / g ** 2; // along the way, and its middle there
    for (let k = -1; k <= 1; k += 0.5) { // over a step at a slant, its side meets the face earlier or later than its middle
      const px = mx + lx * k / g, pz = mz + lz * k / g;
      if (Math.abs(heightAt(px + lx * STRIDE, pz + lz * STRIDE) - heightAt(px - lx * STRIDE, pz - lz * STRIDE)) >= CROSSES * 2 * STRIDE) return false;
    }
    return true;
  };

  // Does the ground along a straight edge stay within tol of it? Two triangles that share an edge must
  // get the same answer, or one splits it and the other doesn't and light shows through the crack; so
  // this looks at the edge alone, always from the same end.
  const edgeFits = (ax, az, ha, bx, bz, hb) => {
    const len = Math.sqrt((bx - ax) ** 2 + (bz - az) ** 2);
    if (len < 2 && (len < SHORT || !sharpIn(ax, az, bx, bz))) return true;
    if (Math.abs(heightAt((ax + bx) / 2, (az + bz) / 2) - (ha + hb) / 2) > tol) return false;
    const n = Math.ceil(len / steps(ax, az, bx, bz));
    if (n < 2) return true;
    if (ax > bx || (ax === bx && az > bz)) { let t = ax; ax = bx; bx = t; t = az; az = bz; bz = t; t = ha; ha = hb; hb = t; }
    for (let i = 1; i < n; i++) {
      const t = i / n;
      if (Math.abs(heightAt(ax + (bx - ax) * t, az + (bz - az) * t) - (ha + (hb - ha) * t)) > tol) return false;
    }
    return true;
  };
  // The same for the inside of a triangle whose edges all fit: its middle and every grid point in it.
  const big = cell;
  const insideFits = (ax, az, ha, bx, bz, hb, cx, cz, hc) => {
    if (Math.abs(heightAt((ax + bx + cx) / 3, (az + bz + cz) / 3) - (ha + hb + hc) / 3) > tol) return false;
    const minx = Math.min(ax, bx, cx), maxx = Math.max(ax, bx, cx), minz = Math.min(az, bz, cz), maxz = Math.max(az, bz, cz);
    const cell = steps(minx, minz, maxx, maxz);
    if (maxx - minx < cell * 1.5 && maxz - minz < cell * 1.5) return true;
    const ux = bx - ax, uz = bz - az, vx = cx - ax, vz = cz - az, det = ux * vz - uz * vx;
    if (Math.abs(det) < 1e-6) return true;
    const c1 = Math.min((cols - 1) * big / cell, Math.floor((maxx - x0) / cell)), r1 = Math.min((rows - 1) * big / cell, Math.floor((maxz - z0) / cell));
    for (let r = Math.max(0, Math.ceil((minz - z0) / cell)); r <= r1; r++) for (let c = Math.max(0, Math.ceil((minx - x0) / cell)); c <= c1; c++) {
      const px = x0 + c * cell - ax, pz = z0 + r * cell - az;
      const s = (px * vz - pz * vx) / det, t = (ux * pz - uz * px) / det;
      if (s < 0 || t < 0 || s + t > 1) continue;
      if (Math.abs((cell === big ? h[r * cols + c] : heightAt(x0 + c * cell, z0 + r * cell)) - (ha + (hb - ha) * s + (hc - ha) * t)) > tol) return false;
    }
    return true;
  };

  // o* = height above the ground, h* = ground height at the corner. ok = edges known to fit (1 ab, 2 bc, 4 ca).
  const add = (ax, oa, az, ha, bx, ob, bz, hb, cx, oc, cz, hc, ok) => {
    const area = Math.abs((bx - ax) * (cz - az) - (bz - az) * (cx - ax)) / 2;
    if (!(ok & 1) && edgeFits(ax, az, ha, bx, bz, hb)) ok |= 1;
    if (!(ok & 2) && edgeFits(bx, bz, hb, cx, cz, hc)) ok |= 2;
    if (!(ok & 4) && edgeFits(cx, cz, hc, ax, az, ha)) ok |= 4;
    // A sliver under 2 mm wide covers nothing, and laid across a dip it would stand up as a strip.
    if (ok !== 7 && area < 0.01 && area < 0.001 * Math.sqrt(Math.max((bx - ax) ** 2 + (bz - az) ** 2, (cx - bx) ** 2 + (cz - bz) ** 2, (ax - cx) ** 2 + (az - cz) ** 2))) return;
    if (green && unpaved(ax, az, bx, bz, cx, cz)) return;
    if (ok === 7) {
      if (area > (sharpIn(Math.min(ax, bx, cx), Math.min(az, bz, cz), Math.max(ax, bx, cx), Math.max(az, bz, cz)) ? SHORT ** 2 : 2) && !insideFits(ax, az, ha, bx, bz, hb, cx, cz, hc)) {
        const x = (ax + bx + cx) / 3, z = (az + bz + cz) / 3, o = (oa + ob + oc) / 3, g = heightAt(x, z);
        add(ax, oa, az, ha, bx, ob, bz, hb, x, o, z, g, 1); add(bx, ob, bz, hb, cx, oc, cz, hc, x, o, z, g, 1); add(cx, oc, cz, hc, ax, oa, az, ha, x, o, z, g, 1);
        return;
      }
      if (across && onFace(ax, az, ha, bx, bz, hb, cx, cz, hc)) return;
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
    // Halve the longest edge that doesn't fit.
    const ab = ok & 1 ? 0 : (bx - ax) ** 2 + (bz - az) ** 2, bc = ok & 2 ? 0 : (cx - bx) ** 2 + (cz - bz) ** 2, ca = ok & 4 ? 0 : (ax - cx) ** 2 + (az - cz) ** 2;
    if (ab >= bc && ab >= ca) {
      const x = (ax + bx) / 2, z = (az + bz) / 2, o = (oa + ob) / 2, g = heightAt(x, z);
      add(ax, oa, az, ha, x, o, z, g, cx, oc, cz, hc, ok & 4); add(x, o, z, g, bx, ob, bz, hb, cx, oc, cz, hc, ok & 2);
    } else if (bc >= ca) {
      const x = (bx + cx) / 2, z = (bz + cz) / 2, o = (ob + oc) / 2, g = heightAt(x, z);
      add(ax, oa, az, ha, bx, ob, bz, hb, x, o, z, g, ok & 1); add(ax, oa, az, ha, x, o, z, g, cx, oc, cz, hc, ok & 4);
    } else {
      const x = (cx + ax) / 2, z = (cz + az) / 2, o = (oc + oa) / 2, g = heightAt(x, z);
      add(ax, oa, az, ha, bx, ob, bz, hb, x, o, z, g, ok & 1); add(x, o, z, g, bx, ob, bz, hb, cx, oc, cz, hc, ok & 2);
    }
  };

  for (let i = 0; i < a.length; i += 9) {
    if (col) { cr = C[i]; cg = C[i + 1]; cb = C[i + 2]; green = lawns && map && cg - Math.max(cr, cb) >= 0.04; }
    across = edge && steepest < Infinity && !isStair(cr, cg, cb) ? acrossOf(i) : null;
    const ax = a[i], az = a[i + 2], bx = a[i + 3], bz = a[i + 5], cx = a[i + 6], cz = a[i + 8];
    const ha = heightAt(ax, az), hb = heightAt(bx, bz), hc = heightAt(cx, cz);
    add(ax, a[i + 1] + lift, az, ha, bx, a[i + 4] + lift, bz, hb, cx, a[i + 7] + lift, cz, hc, 0);
  }
  return { position: pos.done(), normal: nor.done(), ...(col && { color: col.done() }) };
}
