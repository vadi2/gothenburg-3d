// Open roofs: petrol stations, carports, platform roofs and shelters stand on posts, so the bike rides under them.
// In the building data they are footprints like any other and would be extruded into closed boxes.
import { flatToXZArray, pointInRing } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { OPEN_CLASSES } from '../core/passage-search.js';
import { clearLens } from '../core/lens-fade.js';

const THICK = 0.28, POST = 0.09, SPAN = 7;
const SMALL = 12;       // m; roofs no longer than this make way for the camera, larger ones are a ceiling over it
const EVER = -1e5;      // half size of a roof that never does
const WALK = new Set(['footway', 'path', 'pedestrian', 'steps']);

export default {
  name: 'canopies',
  order: 9.5, // after the landmarks took their buildings, before the rest is extruded
  async init(ctx) {
    const { buildings } = await ctx.load('buildings');
    const list = [];
    for (const b of buildings) if (OPEN_CLASSES.has(b.c)) { b.open = true; list.push(b); } // buildings.js and passages.js skip these
    // Solid while the city is being furnished, so nobody puts a tree or a kiosk under a roof; open once you can play.
    for (const b of list) ctx.addCollider(flatToXZArray(b.r[0]), 'canopy', b);
    ctx.addPassRule((x, z, c) => c.kind === 'canopy' && ctx.mode !== 'loading');
    ctx.stats.canopies = list.length;
    // Posts keep off the streets, which are registered later: build when the first frame starts.
    let built = false;
    ctx.onUpdate(() => { if (!built) { built = true; build(ctx, list); } });
  },
};

function build(ctx, list) {
  const { THREE } = ctx;
  const solid = new Tris(), glass = new Tris(), roofsAt = new Grid(20);
  ctx.addRoof((x, z) => roofsAt.at(x, z).find((q) => pointInRing(x, z, q.o)) ?? null); // the camera and landings keep out of them
  const c = (hex) => new THREE.Color(hex);
  const roofs = [c('#5d6469'), c('#6b7072'), c('#4f5a55'), c('#7a746a')], under = c('#c9c6bd'), steel = c('#4a4f53'), pane = c('#ffffff');
  const onStreet = (x, z, which = null) => {
    const r = ctx.nearestRoad(x, z, 8, which);
    return !!r && r.dist < r.seg.width / 2 + 0.3;
  };
  const driven = (s) => !WALK.has(s.cls);
  list.forEach((b, bi) => {
    const rings = b.r.map(flatToXZArray), o = rings[0], n = o.length;
    let lo = Infinity, hi = -Infinity, area = 0;
    for (let i = 0; i < n; i += 2) {
      const y = ctx.heightAt(o[i], o[i + 1]), k = (i + 2) % n;
      lo = Math.min(lo, y); hi = Math.max(hi, y);
      area += (o[i] * o[k + 1] - o[k] * o[i + 1]) / 2;
    }
    const wind = Math.sign(area) || 1; area = Math.abs(area);
    // Guessed heights are for houses; people-sized roofs are lower.
    const tall = b.g && b.c !== 'roof' ? 2.7 : Math.max(2.6, Math.min(b.h / 10, 7));
    const y1 = Math.max(hi + 2.4, (lo + hi) / 2 + tall), y0 = y1 - THICK;
    const [xs, zs] = [0, 1].map((k) => Array.from(o).filter((_, i) => i % 2 === k));
    roofsAt.insert({ o, under: y0, top: y1 }, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs));

    const [mx, mz, hx, hz] = [xs, zs].map((v) => [(Math.min(...v) + Math.max(...v)) / 2, (Math.max(...v) - Math.min(...v)) / 2]).reduce((p, q) => [p[0], q[0], p[1], q[1]]);
    const small = Math.max(hx, hz) * 2 <= SMALL;
    solid.foot = glass.foot = small ? [mx, mz, hx, hz] : [mx, mz, EVER, EVER];

    // The sheets and joists underneath run across the roof, square to its longest side.
    let long = 0, ax = 1, az = 0;
    for (let i = 0; i < n; i += 2) {
      const k = (i + 2) % n, dx = o[k] - o[i], dz = o[k + 1] - o[i + 1], l = Math.hypot(dx, dz);
      if (l > long) { long = l; ax = dx / l; az = dz / l; }
    }
    // Slab.
    const v2 = rings.map((r) => { const p = []; for (let i = 0; i < r.length; i += 2) p.push(new THREE.Vector2(r[i], r[i + 1])); return p; });
    const all = v2.flat(), col = roofs[bi % roofs.length];
    for (const [p, q, r] of THREE.ShapeUtils.triangulateShape(v2[0], v2.slice(1))) {
      const t = [all[p], all[q], all[r]];
      solid.tri(...t.map((v) => [v.x, y1, v.y]), [0, 1, 0], col);
      solid.tri(...t.map((v) => [v.x, y0, v.y]), [0, -1, 0], under, (p) => (p[0] - mx) * ax + (p[2] - mz) * az);
    }
    rings.forEach((r, ri) => {
      let a = 0;
      for (let i = 0; i < r.length; i += 2) { const k = (i + 2) % r.length; a += r[i] * r[k + 1] - r[k] * r[i + 1]; }
      const s = (Math.sign(a) || 1) * (ri ? -1 : 1);
      for (let i = 0; i < r.length; i += 2) {
        const k = (i + 2) % r.length, dx = r[k] - r[i], dz = r[k + 1] - r[i + 1], l = Math.hypot(dx, dz);
        if (l > 0.01) solid.quad([r[i], y0, r[i + 1]], [r[k], y0, r[k + 1]], [r[k], y1, r[k + 1]], [r[i], y1, r[i + 1]], [(dz / l) * s, 0, (-dx / l) * s], col);
      }
    });

    // Posts a little inside the edge.
    const posts = [];
    const post = (x, z) => {
      if (!pointInRing(x, z, o) || rings.slice(1).some((h) => pointInRing(x, z, h)) || onStreet(x, z, b.c === 'shelter' ? driven : null)) return; // a shelter may stand on the pavement
      if (posts.some(([u, w]) => Math.hypot(u - x, w - z) < 1.4)) return;
      posts.push([x, z]);
      const g = ctx.heightAt(x, z) - 0.2, w = area > 150 ? POST * 1.8 : POST;
      for (const [ex, ez] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const cx = x + ex * w, cz = z + ez * w, tx = -ez * w, tz = ex * w;
        solid.quad([cx - tx, g, cz - tz], [cx + tx, g, cz + tz], [cx + tx, y0, cz + tz], [cx - tx, y0, cz - tz], [ex, 0, ez], steel);
      }
    };
    const inset = Math.min(0.35, Math.sqrt(area) * 0.1);
    let back = null;
    for (let i = 0; i < n; i += 2) {
      const k = (i + 2) % n, dx = o[k] - o[i], dz = o[k + 1] - o[i + 1], l = Math.hypot(dx, dz);
      if (l < 0.8) continue;
      const ux = dx / l, uz = dz / l, ix = -uz * wind, iz = ux * wind; // (ix, iz) points inwards
      const at = (s) => [o[i] + ux * s + ix * inset, o[i + 1] + uz * s + iz * inset];
      const m = Math.max(1, Math.round((l - 2 * inset) / SPAN));
      for (let q = 0; q <= m; q++) post(...at(inset + ((l - 2 * inset) * q) / m));
      if (b.c === 'shelter' && l > 1.8 && area < 60) {
        const [x, z] = at(l / 2), d = ctx.nearestRoad(x, z, 30)?.dist ?? 30;
        // The screen stands along a long side, the one further from the street.
        const score = l + Math.min(d, 6) * 0.3;
        if (!back || score > back.score) back = { score, a: at(inset), b: at(l - inset), n: [ix, iz] };
      }
    }
    if (area > 300) {
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (let i = 0; i < n; i += 2) { x0 = Math.min(x0, o[i]); x1 = Math.max(x1, o[i]); z0 = Math.min(z0, o[i + 1]); z1 = Math.max(z1, o[i + 1]); }
      for (let x = x0 + 5; x < x1; x += 10) for (let z = z0 + 5; z < z1; z += 10) post(x, z);
    }

    if (back) {
      const { a: [ax, az], b: [bx, bz], n: [nx, nz] } = back;
      const clear = [0, 0.25, 0.5, 0.75, 1].every((t) => !onStreet(ax + (bx - ax) * t, az + (bz - az) * t));
      if (clear) {
        const ga = ctx.heightAt(ax, az), gb = ctx.heightAt(bx, bz);
        glass.quad([ax, ga + 0.25, az], [bx, gb + 0.25, bz], [bx, y0 - 0.15, bz], [ax, y0 - 0.15, az], [nx, 0, nz], pane);
        ctx.addCollider(Float64Array.of(ax, az, bx, bz, bx + nx * 0.12, bz + nz * 0.12, ax + nx * 0.12, az + nz * 0.12), 'screen');
      }
    }
  });
  const mesh = new THREE.Mesh(solid.geometry(THREE), clearLens(ribbed(new THREE.MeshLambertMaterial({ vertexColors: true })), { gone: 1, merged: true }));
  mesh.name = 'canopies'; mesh.castShadow = mesh.receiveShadow = true;
  const panes = new THREE.Mesh(glass.geometry(THREE), clearLens(new THREE.MeshLambertMaterial({ color: '#a9c4cc', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }), { gone: 1, merged: true }));
  panes.name = 'canopy glass';
  ctx.scene.add(mesh, panes);
  ctx.stats.canopyTriangles = solid.pos.length / 9 + glass.pos.length / 9;
}

/** Corrugated sheet on joists, seen from below. Far away only the average is left. */
function ribbed(material) {
  material.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aRib;\nvarying vec2 vRib; // metres along the roof, 1 underneath')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRib = aRib;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vRib;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vRib.y > 0.5) {
          float w = fwidth(vRib.x), joist = abs(fract(vRib.x / 2.4 + 0.5) - 0.5) * 2.4;
          float wave = cos(vRib.x * 6.2832 / 0.18) * (1.0 - smoothstep(0.03, 0.09, w));
          float beam = 1.0 - smoothstep(0.06, 0.06 + max(w, 0.004), joist), shade = 1.0 - smoothstep(0.06, 0.3, joist);
          diffuseColor.rgb *= mix((0.8 + 0.16 * wave) * (1.0 - 0.3 * shade), 0.42, beam);
        }`);
  };
  material.customProgramCacheKey = () => 'canopy ribs';
  return material;
}

class Tris {
  constructor() { this.pos = []; this.nrm = []; this.col = []; this.feet = []; this.ribs = []; }
  /** Wound so that it is seen from the side n points to. */
  tri(a, b, c, n, k, rib) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const f = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2];
    for (const p of f >= 0 ? [a, b, c] : [a, c, b]) { this.pos.push(...p); this.nrm.push(...n); this.col.push(k.r, k.g, k.b); this.feet.push(...this.foot); this.ribs.push(rib ? rib(p) : 0, rib ? 1 : 0); }
  }
  quad(a, b, c, d, n, k) { this.tri(a, b, c, n, k); this.tri(a, c, d, n, k); }
  geometry(THREE) {
    const g = new THREE.BufferGeometry();
    for (const [name, v] of [['position', this.pos], ['normal', this.nrm], ['color', this.col]]) g.setAttribute(name, new THREE.Float32BufferAttribute(v, 3));
    g.setAttribute('aFoot', new THREE.Float32BufferAttribute(this.feet, 4)); // which roof: see lens-fade.js
    g.setAttribute('aRib', new THREE.Float32BufferAttribute(this.ribs, 2));
    return g;
  }
}
