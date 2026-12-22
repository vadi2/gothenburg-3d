// Hills. Loads the Copernicus height grid (pipeline/build_terrain.py), makes ctx.heightAt follow it
// and draws the ground. Flat layers are laid onto the hills later by terrain-drape.js.
// The river, canals and quays are y = 0.
const TILE = 32;        // grid cells per mesh tile (~0.5 km), small enough to cull well
const APRON = 1600;     // m of extra ground beyond the grid, hidden in the fog

// Start the download with the other layers instead of waiting for our turn to build.
const bin = fetch(`${import.meta.env.BASE_URL}data/terrain.bin`).then((r) => {
  if (!r.ok) throw new Error(`data/terrain.bin: ${r.status}`);
  return r.arrayBuffer();
});
bin.catch(() => {}); // reported by init

export default {
  name: 'terrain',
  order: 5,
  async init(ctx) {
    const { THREE, scene } = ctx;
    const [head, buf] = await Promise.all([ctx.load('terrain'), bin]);
    const t0 = performance.now();
    const T = createHeightField(head, buf);
    ctx.setHeightFn(T.heightAt);
    ctx.terrain = T;

    scene.add(buildMesh(THREE, T));
    ctx.stats.terrainBuildMs = Math.round(performance.now() - t0); // without waiting for the download
    const flat = scene.getObjectByName('ground');
    if (flat) flat.visible = false;

    // The bike has already moved when this runs: tilt it along the slope, and keep the shadow
    // area at the player's height (the light is otherwise aimed at y = 0).
    let pitch = 0;
    ctx.onUpdate((dt) => {
      const p = ctx.player;
      if (!p) return;
      if (ctx.sun) {
        ctx.sun.position.y += p.position.y - ctx.sun.target.position.y;
        ctx.sun.target.position.y = p.position.y;
      }
      if (ctx.mode !== 'ride') return;
      const dx = Math.sin(p.heading) * 0.55, dz = Math.cos(p.heading) * 0.55, { x, z } = p.position;
      const slope = (ctx.heightAt(x + dx, z + dz) - ctx.heightAt(x - dx, z - dz)) / 1.1;
      pitch += (Math.atan(slope) - pitch) * Math.min(1, dt * 10);
      p.model.rotation.order = 'YXZ';
      p.model.rotation.x = -pitch;
    });
  },
};

/** Height grid with bilinear sampling. Heights outside the grid repeat its edge. */
function createHeightField({ cols, rows, cell, x0, z0, scale }, buf) {
  const raw = new Int16Array(buf);
  if (raw.length !== cols * rows) throw new Error(`terrain.bin: ${raw.length} heights, expected ${cols * rows}`);
  const h = new Float32Array(raw.length);
  for (let i = 0; i < h.length; i++) h[i] = raw[i] * scale;

  const heightAt = (x, z) => {
    const u = Math.min(Math.max((x - x0) / cell, 0), cols - 1), v = Math.min(Math.max((z - z0) / cell, 0), rows - 1);
    const c = Math.min(u | 0, cols - 2), r = Math.min(v | 0, rows - 2);
    const fu = u - c, fv = v - r, i = r * cols + c;
    const a = h[i] + (h[i + 1] - h[i]) * fu, b = h[i + cols] + (h[i + cols + 1] - h[i + cols]) * fu;
    return a + (b - a) * fv;
  };
  // Smooth normals at the grid points, interpolated in between.
  const nx = new Float32Array(h.length), nz = new Float32Array(h.length);
  for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
    nx[i] = (h[c ? i - 1 : i] - h[c < cols - 1 ? i + 1 : i]) / (2 * cell);
    nz[i] = (h[r ? i - cols : i] - h[r < rows - 1 ? i + cols : i]) / (2 * cell);
  }
  /** Writes the unit ground normal at x, z into out[k..k+2]. */
  const normalAt = (x, z, out, k = 0) => {
    const u = Math.min(Math.max((x - x0) / cell, 0), cols - 1), v = Math.min(Math.max((z - z0) / cell, 0), rows - 1);
    const c = Math.min(u | 0, cols - 2), r = Math.min(v | 0, rows - 2), fu = u - c, fv = v - r, i = r * cols + c;
    const w00 = (1 - fu) * (1 - fv), w10 = fu * (1 - fv), w01 = (1 - fu) * fv, w11 = fu * fv;
    const X = nx[i] * w00 + nx[i + 1] * w10 + nx[i + cols] * w01 + nx[i + cols + 1] * w11;
    const Z = nz[i] * w00 + nz[i + 1] * w10 + nz[i + cols] * w01 + nz[i + cols + 1] * w11;
    const l = 1 / Math.sqrt(X * X + Z * Z + 1);
    out[k] = X * l; out[k + 1] = l; out[k + 2] = Z * l;
  };
  return { cols, rows, cell, x0, z0, h, heightAt, normalAt };
}

function buildMesh(THREE, T) {
  const { cols, rows, cell, x0, z0, h } = T;
  // Two flat triangles cannot match a twisted bilinear cell. Sink each point by the worst error
  // next to it (plus 10 cm) so the ground never pokes through the parks and streets.
  const sink = new Float32Array(h.length).fill(0.1);
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
    const i = r * cols + c;
    const e = 0.1 + Math.min(Math.abs(h[i] + h[i + cols + 1] - h[i + 1] - h[i + cols]) / 4, 0.5);
    for (const k of [i, i + 1, i + cols, i + cols + 1]) if (e > sink[k]) sink[k] = e;
  }
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
  const [soil, rock, grass] = ['#8d8f7f', '#85817b', '#7d8a63'].map((c) => new THREE.Color(c).toArray());
  const group = new THREE.Group();
  group.name = 'terrain';
  group.renderOrder = 1; // after buildings and streets, so the ground they hide is never shaded

  // Vertex rows/cols -1 and cols/rows are the apron around the grid.
  const px = (c) => (c < 0 ? x0 - APRON : c >= cols ? x0 + (cols - 1) * cell + APRON : x0 + c * cell);
  const pz = (r) => (r < 0 ? z0 - APRON : r >= rows ? z0 + (rows - 1) * cell + APRON : z0 + r * cell);
  const clamp = (v, n) => Math.min(Math.max(v, 0), n - 1);
  for (let r0 = -1; r0 < rows; r0 += TILE) for (let c0 = -1; c0 < cols; c0 += TILE) {
    const r1 = Math.min(r0 + TILE, rows), c1 = Math.min(c0 + TILE, cols);
    const w = c1 - c0 + 1, n = w * (r1 - r0 + 1);
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const idx = new Uint16Array((w - 1) * (r1 - r0) * 6);
    let k = 0, q = 0;
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++, k += 3) {
      const i = clamp(r, rows) * cols + clamp(c, cols), x = px(c), z = pz(r);
      pos[k] = x; pos[k + 1] = h[i] - sink[i]; pos[k + 2] = z;
      T.normalAt(x, z, nor, k);
      // Bare rock on steep slopes, greener on the hills than down in the paved city.
      const steep = Math.min(Math.max((0.97 - nor[k + 1]) / 0.07, 0), 1), green = Math.min(h[i] / 35, 1);
      for (let j = 0; j < 3; j++) {
        const base = soil[j] + (grass[j] - soil[j]) * green;
        col[k + j] = base + (rock[j] - base) * steep;
      }
      if (r < r1 && c < c1) {
        const a = k / 3;
        idx[q++] = a; idx[q++] = a + w; idx[q++] = a + 1;
        idx[q++] = a + 1; idx[q++] = a + w; idx[q++] = a + w + 1;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    group.add(m);
  }
  return group;
}
