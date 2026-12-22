// Sculpting with blended volumes, for statues: add tapered limbs and ellipsoids that melt into each other, carve
// grooves, then take one continuous skin off the result (surface nets). Each volume only touches the grid cells near
// it, so a figure takes well under a second. The result is plain geometry.

/** `build(s)` adds volumes; `cell` is the size of the finest detail kept. Returns an indexed BufferGeometry. */
export function sculpt(THREE, cell, build) {
  const vols = []; // [distance fn, box, blend, carve]
  const s = {
    /** Tapered round-ended limb from a to b. `k` = how softly it melts into what is already there. */
    limb(a, b, ra, rb = ra, k = 0.03, carve = false) {
      const [ax, ay, az] = a, bx = b[0] - ax, by = b[1] - ay, bz = b[2] - az, l2 = bx * bx + by * by + bz * bz || 1e-9;
      vols.push([(x, y, z) => {
        const px = x - ax, py = y - ay, pz = z - az, t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / l2));
        return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - ra - (rb - ra) * t;
      }, [0, 1, 2].flatMap((i) => [Math.min(a[i] - ra, b[i] - rb), Math.max(a[i] + ra, b[i] + rb)]), k, carve]);
    },
    /** Limb through many points [x, y, z, r]. */
    chain(points, k = 0.03) { for (let i = 0; i + 1 < points.length; i++) s.limb(points[i], points[i + 1], points[i][3], points[i + 1][3], k); },
    /** Ellipsoid at c with radii r, leaning `tilt` radians sideways (about z). */
    ball(c, r, k = 0.03, tilt = 0, carve = false) {
      const [cx, cy, cz] = c, [rx, ry, rz] = r, co = Math.cos(tilt), si = Math.sin(tilt), m = tilt ? Math.max(rx, ry) : 0;
      vols.push([(x, y, z) => {
        const u = x - cx, v = y - cy, w = z - cz, p = u * co + v * si, q = v * co - u * si;
        const n = Math.hypot(p / rx, q / ry, w / rz);
        return n < 1e-6 ? -Math.min(rx, ry, rz) : (n * (n - 1)) / Math.hypot(p / (rx * rx), q / (ry * ry), w / (rz * rz));
      }, [cx - (m || rx), cx + (m || rx), cy - (m || ry), cy + (m || ry), cz - rz, cz + rz], k, carve]);
    },
    /** Grooves and hollows. */
    cut(a, b, r, k = 0.02) { s.limb(a, b, r, r, k, true); },
  };
  build(s);

  const lo = [0, 1, 2].map((i) => Math.min(...vols.filter((v) => !v[3]).map((v) => v[1][2 * i])) - 3 * cell);
  const n = [0, 1, 2].map((i) => Math.ceil((Math.max(...vols.filter((v) => !v[3]).map((v) => v[1][2 * i + 1])) + 3 * cell - lo[i]) / cell) + 1);
  const [nx, ny] = n, nxy = nx * ny, field = new Float32Array(nxy * n[2]).fill(1);
  for (const [dist, box, k, carve] of vols) {
    const pad = k + 2.5 * cell, from = [0, 1, 2].map((i) => Math.max(0, Math.floor((box[2 * i] - pad - lo[i]) / cell))), to = [0, 1, 2].map((i) => Math.min(n[i] - 1, Math.ceil((box[2 * i + 1] + pad - lo[i]) / cell)));
    for (let z = from[2]; z <= to[2]; z++) for (let y = from[1]; y <= to[1]; y++) for (let x = from[0], i = z * nxy + y * nx + x; x <= to[0]; x++, i++) {
      let d = dist(lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell), f = field[i];
      if (carve) { d = -d; const h = Math.max(k - Math.abs(f - d), 0) / k; field[i] = Math.max(f, d) + (h * h * k) / 4; }
      else { const h = Math.max(k - Math.abs(f - d), 0) / k; field[i] = Math.min(f, d) - (h * h * k) / 4; }
    }
  }

  // Surface nets: one vertex per cell the surface passes through, one quad per grid edge it crosses.
  const step = [1, nx, nxy], corners = Array.from({ length: 8 }, (_, c) => (c & 1) + ((c >> 1) & 1) * nx + (c >> 2) * nxy);
  const edges = []; for (let a = 0; a < 8; a++) for (let b = 0; b < 3; b++) if (!(a & (1 << b))) edges.push([a, a | (1 << b)]);
  const vertex = new Int32Array(field.length), pos = [], index = [];
  for (let z = 0; z < n[2] - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0, i = z * nxy + y * nx; x < nx - 1; x++, i++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) if (field[i + corners[c]] < 0) mask |= 1 << c;
    if (mask === 0 || mask === 255) continue;
    let px = 0, py = 0, pz = 0, m = 0;
    for (const [a, b] of edges) {
      if (((mask >> a) & 1) === ((mask >> b) & 1)) continue;
      const fa = field[i + corners[a]], t = fa / (fa - field[i + corners[b]]), d = a ^ b;
      px += (a & 1) + (d === 1 ? t : 0); py += ((a >> 1) & 1) + (d === 2 ? t : 0); pz += (a >> 2) + (d === 4 ? t : 0); m++;
    }
    vertex[i] = pos.length / 3;
    pos.push(lo[0] + (x + px / m) * cell, lo[1] + (y + py / m) * cell, lo[2] + (z + pz / m) * cell);
    for (let e = 0; e < 3; e++) {
      if ((mask & 1) === ((mask >> (1 << e)) & 1)) continue;
      const u = step[(e + 1) % 3], v = step[(e + 2) % 3];
      const a = vertex[i], b = vertex[i - u], c = vertex[i - u - v], d = vertex[i - v];
      if (mask & 1) index.push(a, b, c, a, c, d); else index.push(a, c, b, a, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  /** Distance to this skin at a point (1 when far away): used to darken folds and hollows. */
  g.userData.distance = (x, y, z) => {
    const p = [(x - lo[0]) / cell, (y - lo[1]) / cell, (z - lo[2]) / cell], q = p.map(Math.floor);
    if (q.some((v, i) => v < 0 || v > n[i] - 2)) return 1;
    let d = 0;
    for (let c = 0, i = q[2] * nxy + q[1] * nx + q[0]; c < 8; c++) d += field[i + corners[c]] * [0, 1, 2].reduce((w, a) => w * ((c >> a) & 1 ? p[a] - q[a] : 1 - p[a] + q[a]), 1);
    return d;
  };
  return g;
}
