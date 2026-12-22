// Extruded building footprints, merged into one mesh per 400 m tile.
import { flatToXZArray, hash01, pushUpTri } from '../core/geo.js';

// Gothenburg facade palette: ochre/yellow plaster, brick, cream, pale green, grey-blue.
const PALETTE = ['#d8b26e', '#c98d5c', '#a8553f', '#e6d6b5', '#cfc4a8', '#b9c2a5', '#9aa7b0', '#d4a373', '#8c4a3c', '#efe6cf'];
const SMALL = ['#c94a3a', '#e8dcc0', '#7a8b6f', '#d9a441'];
const TILE = 400;

export default {
  name: 'buildings',
  order: 10,
  async init(ctx) {
    const { THREE } = ctx;
    const { buildings } = await ctx.load('buildings');
    ctx.progress('Raising buildings', 0.5);
    const tiles = new Map();
    const col = new THREE.Color(), roofCol = new THREE.Color();
    let guessed = 0;

    for (let bi = 0; bi < buildings.length; bi++) {
      const b = buildings[bi];
      const outer = b.r[0];
      const h = b.h / 10, mh = (b.mh || 0) / 10;
      if (b.g) guessed++;
      const j = hash01(bi);
      if (b.fc) col.set(b.fc);
      else col.set(h < 8 ? SMALL[Math.floor(j * SMALL.length)] : PALETTE[Math.floor(j * PALETTE.length)]);
      if (b.rc) roofCol.set(b.rc); else roofCol.set(h < 8 ? '#6d3b33' : '#5e6266').offsetHSL(0, 0, (j - 0.5) * 0.08);

      // Tile by first vertex.
      const tx = Math.floor((outer[0] / 10) / TILE), tz = Math.floor((-outer[1] / 10) / TILE);
      const key = tx + ',' + tz;
      let t = tiles.get(key);
      if (!t) tiles.set(key, (t = { pos: [], col: [] }));

      const xz = flatToXZArray(outer);
      // Sit the building on the lowest terrain point under it.
      let base = Infinity;
      for (let i = 0; i < xz.length; i += 2) base = Math.min(base, ctx.heightAt(xz[i], xz[i + 1]));
      if (!isFinite(base)) base = 0;
      const y0 = base + mh - (mh ? 0 : 0.5), y1 = base + h;

      // Walls for every ring (outer + courtyards).
      for (const ring of b.r) {
        const r = flatToXZArray(ring);
        const n = r.length / 2;
        // Determine winding so walls face outward: signed area in xz.
        let area = 0;
        for (let i = 0; i < n; i++) { const k = (i + 1) % n; area += r[2 * i] * r[2 * k + 1] - r[2 * k] * r[2 * i + 1]; }
        // Front faces must point away from the solid: outwards for the outer ring, into the courtyard for holes.
        const flip = (area > 0) === (ring === outer);
        for (let i = 0; i < n; i++) {
          const k = (i + 1) % n;
          let ax = r[2 * i], az = r[2 * i + 1], bx = r[2 * k], bz = r[2 * k + 1];
          if (flip) [ax, az, bx, bz] = [bx, bz, ax, az];
          t.pos.push(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y0, az, bx, y1, bz, ax, y1, az);
          // Slight vertical shade so the ground floor reads darker.
          for (let v = 0; v < 6; v++) {
            const top = v === 2 || v === 4 || v === 5;
            const s = top ? 1 : 0.82;
            t.col.push(col.r * s, col.g * s, col.b * s);
          }
        }
      }
      // Flat roof.
      const roof = THREE.ShapeUtils.triangulateShape(
        ringV2(outer), b.r.slice(1).map(ringV2)
      );
      const all = ringV2(outer).concat(...b.r.slice(1).map(ringV2));
      const roofY = () => y1;
      for (const tri of roof) {
        pushUpTri(t.pos, all[tri[0]], all[tri[1]], all[tri[2]], roofY);
        for (let v = 0; v < 3; v++) t.col.push(roofCol.r, roofCol.g, roofCol.b);
      }
    }

    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const group = new THREE.Group();
    group.name = 'buildings';
    for (const t of tiles.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(t.pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(t.col, 3));
      g.computeVertexNormals();
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat);
      m.castShadow = true; m.receiveShadow = true;
      group.add(m);
    }
    ctx.scene.add(group);

    // Colliders (outer ring only; courtyards are reachable only through gates, which we don't model yet).
    for (const b of buildings) ctx.addCollider(flatToXZArray(b.r[0]), 'building', b);
    ctx.stats.buildings = buildings.length;
    ctx.stats.buildingsGuessedHeight = guessed;
    ctx.buildings = { group, data: buildings };

    function ringV2(flat) {
      const out = [];
      for (let i = 0; i < flat.length; i += 2) out.push(new THREE.Vector2(flat[i] / 10, flat[i + 1] / 10));
      return out;
    }
  },
};
