// River landmarks: Göteborgsoperan, Göteborgs-Utkiken ("Läppstiftet"), Barken Viking, Feskekôrka.
// Hand-built low-poly models at their real positions. Runs before `buildings` so it can flatten the
// auto-extruded footprints it replaces (they stay in the data as thin slabs, so colliders still work).
//
// Models are written in local metres: (u, v) on the ground plus height y. A frame places them:
// `at(east, north, angle)` puts u along `angle` (radians, counter-clockwise from east), v to its left.
import { pointInRing } from '../core/geo.js';

const WHITE = '#ece8df', RED = '#b32a25', GLASS = '#3f5a68';

export default {
  name: 'landmarks-river',
  order: 8,
  async init(ctx) {
    const { THREE } = ctx;
    const { buildings } = await ctx.load('buildings');
    const group = new THREE.Group();
    group.name = 'landmarks-river';
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const ropeMat = new THREE.LineBasicMaterial({ color: '#3a332b' });

    const models = [
      { name: 'Göteborgsoperan', e: -210, n: 385, build: opera },
      { name: 'Göteborgs-Utkiken', e: 36, n: 675, build: utkiken },
      { name: 'Barken Viking', e: -86.5, n: 616, build: viking },
      { name: 'Feskekôrka', e: -535.1, n: -689.7, build: feskekorka },
    ];
    ctx.stats.landmarksRiver = 0;
    for (const m of models) {
      // Footprint under the model's centre (data is in decimetres, east/north).
      const b = buildings.find((q) => pointInRing(m.e * 10, m.n * 10, q.r[0]));
      const ring = b ? ccw(toPoints(b.r[0])) : null;
      const s = sculptor(THREE);
      const footprint = m.build(s, ring, ctx);

      // Stand on the lowest ground under the footprint, like ordinary buildings do.
      let base = Infinity;
      for (const [e, n] of ring || [[m.e, m.n]]) base = Math.min(base, ctx.heightAt(e, -n));
      if (!Number.isFinite(base)) base = 0;

      const mesh = new THREE.Mesh(s.geometry(), mat);
      mesh.name = m.name;
      mesh.position.y = base;
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
      if (s.ropes.length) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(s.ropes, 3));
        mesh.add(new THREE.LineSegments(g, ropeMat));
      }

      if (b) {
        // Keep the entry (indices and collider stay valid) but flatten what gets extruded.
        if (footprint) b.r = [footprint.flatMap(([e, n]) => [Math.round(e * 10), Math.round(n * 10)])];
        b.h = 1;
        b.landmark = true;
        delete b.mh; delete b.g; delete b.rs;
      }
      ctx.stats.landmarksRiver++;
    }
    ctx.scene.add(group);
  },
};

// ---------------------------------------------------------------- models

/** Opera house: glazed foyer curving along the harbour, sweeping pale metal roofs, tall fly tower. */
function opera(s, ring) {
  if (!ring) return;
  const METAL = '#c6d1cd', PALE = '#dde3df', STONE = '#b9afa0', ROOF = '#9fadab';
  // Ground storeys on the real outline.
  s.prism(ring, -1, 3, STONE, ROOF);
  s.prism(ring, 3, 11, METAL, ROOF);
  // Glass foyer wherever the outline faces the water; small windows on the town side.
  const u = [Math.cos(0.553), Math.sin(0.553)];
  const side = (a, b) => (a[0] + b[0] + 420) / 2 * -u[1] + (a[1] + b[1] - 770) / 2 * u[0];
  const harbour = (a, b) => side(a, b) > 8 && (a[0] + b[0]) / 2 > -248;
  s.windows(ring, 1, 10.2, GLASS, { step: 3.2, gap: 0.45, filter: harbour });
  s.windows(ring, 5, 7, GLASS, { step: 4.5, gap: 1.8, filter: (a, b) => !harbour(a, b) });
  // Projecting white eave, then the main roof sweeping up towards the fly tower.
  const c = [-208, 392];
  const grow = (k) => ring.map(([e, n]) => [c[0] + (e - c[0]) * k, c[1] + (n - c[1]) * k]);
  s.prism(grow(1.025), 11, 12.1, PALE, PALE);
  s.loft([[grow(0.96), 12.1], [grow(0.8), 14], [grow(0.6), 16.5]], ROOF, METAL);

  s.at(-210, 385, 0.553);
  // Fly tower with a gently bowed roof.
  s.box(-27, 3, -14, 14, 10, 29, METAL);
  s.windows([[-27, -14], [3, -14], [3, 14], [-27, 14]], 13, 27.5, '#b1bfbc', { step: 3, gap: 0.5 });
  s.vault(-28.5, 4.5, -15.5, 15.5, 29, 3.2, PALE);
  // Two wing-like roofs fanning out over the auditorium towards the harbour basin.
  s.wing([[3, -17], [47, -9], [47, 3], [3, 7]], [26, 17.5, 16.5, 26.5], 1, PALE);
  s.wing([[3, 5], [33, 16], [26, 33], [-4, 21]], [24, 17.5, 16, 24], 1, PALE);
  // Workshop block at the back.
  s.box(-62, -30, -15, 10, 10, 17, METAL, ROOF);
  s.windows([[-62, -15], [-30, -15], [-30, 10], [-62, 10]], 13, 15.4, GLASS, { step: 4, gap: 1 });
  for (let i = 0; i < 4; i++) s.box(-59 + i * 7, -55 + i * 7, -10, 5, 17, 18.6, ROOF);
}

/** 86 m red-and-white office tower. Its river end stands on pillars over the quay paths. */
function utkiken(s, ring) {
  const A = 142 * Math.PI / 180, E = 36, N = 679, CUT = 8.5;
  const along = ([e, n]) => (e - E) * Math.cos(A) + (n - N) * Math.sin(A);
  // Solid ground floor stops short of the two quay paths, which pass below the overhang.
  const ground = ring ? clip(ring, (p) => CUT - along(p)) : null;
  if (ground) {
    s.prism(ground, -1, 11, WHITE, '#8d8f90');
    for (const y of [1, 4.6, 8]) s.windows(ground, y, y + 2, GLASS, { step: 3, gap: 0.5 });
    s.prism(ground, 11, 11.8, RED, '#8d8f90');
  }
  s.at(E, N, A);
  const plan = (u0, u1, w, c) => [[u0, -w + c], [u0 + c, -w], [u1 - c, -w], [u1, -w + c], [u1, w - c], [u1 - c, w], [u0 + c, w], [u0, w - c]];
  // Lower shaft, white with a red band under every window strip.
  const F = 3.6;
  const floors = (p, y0, count, wall, sill, gap = 0.4) => {
    s.prism(p, y0, y0 + count * F, wall, '#8d8f90', wall);
    for (let i = 0; i < count; i++) {
      s.windows(p, y0 + i * F + 0.15, y0 + i * F + 1.15, sill, { step: 60, gap: 0, out: 0.12 });
      s.windows(p, y0 + i * F + 1.35, y0 + i * F + 3.2, GLASS, { step: 2.6, gap, out: 0.08 });
    }
    return y0 + count * F;
  };
  let y = floors(plan(-16, 22, 10.5, 4.5), 7, 12, WHITE, RED);
  // The "lipstick": red shaft stepping in towards the lookout.
  y = floors(plan(-12, 17, 9.2, 4), y, 5, RED, RED, 1.3);
  y = floors(plan(-8, 12.5, 7.6, 3), y, 2, RED, RED, 1.6);
  const look = plan(-6, 10, 6.6, 3);
  s.prism(look, y, y + 0.8, WHITE, WHITE);
  s.prism(look, y + 0.8, 82.6, GLASS, GLASS);
  s.prism(plan(-7.5, 11.5, 7.6, 3), 82.6, 84, WHITE, WHITE, WHITE);
  s.prism(plan(-4, 7, 4.5, 2), 84, 86, RED, RED);
  s.beam([2, 0, 86], [2, 0, 94], 0.25, 0.1, '#d8d8d8');
  // Red stair shaft up the town end.
  s.box(-17.2, -11, -3.5, 3.5, 7, 71, RED);

  s.at(0, 0, 0);
  for (const [e, n] of [[18.8, 684.5], [24.5, 689.5], [31.2, 695.6]]) s.beam([e, n, -1], [e, n, 7.2], 0.7, 0.7, WHITE, 8);
  return ground;
}

/** Four-masted barque from 1906, now moored as a hotel. */
function viking(s) {
  s.at(-86.5, 616, 221.9 * Math.PI / 180); // u points to the bow
  const HULL = '#f1eee6', DECK = '#9b7a52', SPAR = '#c79a52';
  // Hull stations: u, half beam, deck height.
  const st = [[-45, 1.8, 7], [-42, 4, 6.7], [-36, 5.8, 6.2], [-24, 6.7, 5.7], [0, 6.9, 5.4], [22, 6.6, 5.8], [32, 5.2, 6.3], [39, 3.2, 6.9], [43.5, 1.3, 7.4], [46, 0.12, 7.8]];
  const outline = (k, du) => [...st.map(([u, w]) => [u - du * u / 46, -w * k]), ...st.slice().reverse().map(([u, w]) => [u - du * u / 46, w * k])];
  const deckY = (i) => st[i < st.length ? i : 2 * st.length - 1 - i][2];
  s.skin(outline(0.72, 5), () => -2, outline(0.85, 3), () => 0.7, '#8c2f28');
  s.skin(outline(0.85, 3), () => 0.7, outline(1, 0), (i) => deckY(i) - 1.5, HULL);
  s.skin(outline(1, 0), (i) => deckY(i) - 1.5, outline(1.012, 0), (i) => deckY(i) - 1.15, '#2d3b4a');
  s.skin(outline(1.012, 0), (i) => deckY(i) - 1.15, outline(1, 0), deckY, HULL);
  for (let i = 0; i < st.length - 1; i++) {
    const [a, wa, ya] = st[i], [b, wb, yb] = st[i + 1];
    s.quad([a, -wa, ya - 0.1], [b, -wb, yb - 0.1], [b, wb, yb - 0.1], [a, wa, ya - 0.1], DECK);
  }
  // Portholes.
  for (let u = -33; u <= 27; u += 3) for (const v of [-1, 1]) s.box(u, u + 0.7, v > 0 ? 6 : -6.95, v > 0 ? 6.95 : -6, 2.6, 3.3, '#2b343b');
  // Deckhouses, poop and forecastle.
  for (const [a, b, w, h] of [[-39, -31, 3.6, 2.6], [-25, -14, 3.6, 2.8], [-7, 4, 3.6, 2.8], [12, 21, 3.4, 2.7], [31, 36, 2.6, 2.2]]) {
    s.box(a, b, -w, w, 5.2, 6 + h, HULL);
    s.box(a - 0.4, b + 0.4, -w - 0.4, w + 0.4, 6 + h, 6.3 + h, '#7d8a86');
    s.windows([[a, -w], [b, -w], [b, w], [a, w]], 6.7, 7.8, GLASS, { step: 1.8, gap: 0.7 });
  }
  // Masts: three square-rigged, the aftmost (jigger) carries fore-and-aft sails.
  const masts = [[29, 47], [10, 50], [-10, 49], [-29, 41]];
  masts.forEach(([u, top], i) => {
    s.beam([u, 0, 5], [u, 0, top * 0.62], 0.55, 0.42, SPAR, 6);
    s.beam([u, 0, top * 0.58], [u, 0, top], 0.36, 0.14, SPAR, 5);
    s.box(u - 1, u + 1, -1.6, 1.6, top * 0.4, top * 0.4 + 0.3, HULL);
    if (i < 3) {
      for (const [f, half] of [[0.33, 14], [0.47, 12.4], [0.57, 11.2], [0.69, 9.4], [0.8, 7.6], [0.9, 5.6]]) {
        const y = top * f;
        for (const d of [-1, 1]) s.beam([u + 0.7, 0, y], [u + 0.7, d * half, y], 0.34, 0.14, SPAR, 5);
        // Furled sail lashed along the yard.
        s.beam([u + 0.7, -half * 0.85, y + 0.4], [u + 0.7, half * 0.85, y + 0.4], 0.3, 0.3, '#e9e2d0', 4);
      }
    } else {
      s.beam([u - 0.6, 0, 10], [u - 15, 0, 11.5], 0.3, 0.2, SPAR, 5);
      s.beam([u - 0.6, 0, 24], [u - 11, 0, 31], 0.25, 0.15, SPAR, 5);
      s.beam([u - 0.9, 0, 10.6], [u - 13.5, 0, 12], 0.4, 0.3, '#e9e2d0', 5);
    }
    // Shrouds and stays.
    for (const d of [-1, 1]) {
      for (const k of [-3, -1.5, 0]) s.rope([u + k, d * 6.4, 6], [u, 0, top * 0.6]);
      s.rope([u - 4, d * 6.4, 6], [u, 0, top * 0.95]);
    }
    const fwd = i ? masts[i - 1][0] : 57;
    s.rope([u, 0, top * 0.95], [fwd, 0, i ? masts[i - 1][1] * 0.6 : 13]);
    s.rope([u, 0, top * 0.6], [i ? fwd : 47, 0, i ? 7 : 9.4]);
    if (!i) s.rope([u, 0, top * 0.78], [52, 0, 11]);
  });
  s.beam([41, 0, 7], [57, 0, 13], 0.5, 0.16, SPAR, 6);
  s.rope([57, 0, 13], [45.5, 0, 3]);
  // Swedish flag at the stern (0.1 m thick so it reads from both sides).
  s.beam([-44, 0, 6.8], [-46.5, 0, 12.5], 0.12, 0.08, WHITE, 4);
  s.box(-51, -46.2, -0.05, 0.05, 9.2, 12.2, '#1f5fa8');
  s.box(-48.5, -47.8, -0.07, 0.07, 9.2, 12.2, '#f3c62f');
  s.box(-51, -46.2, -0.07, 0.07, 10.4, 11, '#f3c62f');
  // Gangway down to the quay path.
  s.at(0, 0, 0);
  s.beam([-83.4, 612.2, 4.8], [-75.5, 603.2, 0.2], 0.9, 0.9, '#8a8f92', 4);
  // Footprint inside the waterline, so the flattened slab stays hidden in the hull.
  const c = Math.cos(221.9 * Math.PI / 180), q = Math.sin(221.9 * Math.PI / 180);
  return outline(0.65, 6).map(([u, v]) => [-86.5 + u * c - v * q, 616 + u * q + v * c]);
}

/** The "Fish Church", 1874: a neo-Gothic market hall with one steep roof and no tower. */
function feskekorka(s) {
  s.at(-535.1, -689.7, Math.atan2(-9.1, 39.1));
  const L = 19.7, W = 8.4, EAVE = 4.8, RIDGE = 16.5;
  const BRICK = '#dcc48f', TRIM = '#f0e4c4', ROOF = '#4b5157', DOOR = '#5b3a29';
  s.box(-L - 0.25, L + 0.25, -W - 0.25, W + 0.25, -1, 0.8, '#8f8a80');
  s.box(-L, L, -W, W, 0.8, EAVE, BRICK);
  // Roof planes (0.6 m eaves) and gable walls.
  const k = (RIDGE - EAVE) / W, ov = 0.6;
  for (const d of [-1, 1]) {
    const lo = [d * (W + ov), EAVE - ov * k + 0.3], R = [0, RIDGE + 0.3];
    s.quad([d * (L - 0.3), ...lo], [-d * (L - 0.3), ...lo], [-d * (L - 0.3), ...R], [d * (L - 0.3), ...R], ROOF);
    const e = d * L;
    s.tri([e, -d * W, EAVE], [e, d * W, EAVE], [e, 0, RIDGE], BRICK);
    // Raised gable coping and a finial.
    for (const q of [-1, 1]) s.beam([e - d * 0.1, q * (W + 0.3), EAVE - 0.1], [e - d * 0.1, 0, RIDGE + 0.5], 0.5, 0.5, TRIM, 4);
    s.beam([e - d * 0.1, 0, RIDGE], [e - d * 0.1, 0, RIDGE + 3], 0.4, 0.05, TRIM, 4);
    // Gable end: big pointed window, two lancets, round light, door.
    s.lancetU(e, d, 0, 5.4, 11.6, 2.1, GLASS, TRIM);
    for (const v of [-4.5, 4.5]) s.lancetU(e, d, v, 4.6, 8, 0.9, GLASS, TRIM);
    s.lancetU(e, d, 0, 0.3, 4.4, 1.5, DOOR, TRIM);
    // Corner turrets.
    for (const v of [-W, W]) {
      s.box(e - 0.7, e + 0.7, v - 0.7, v + 0.7, -1, EAVE + 2.2, BRICK);
      s.pyramid(e, v, 0.95, EAVE + 2.2, EAVE + 5, ROOF);
    }
  }
  // Side walls: buttresses, pointed windows and a gabled dormer in every other bay.
  const BAYS = 9, bay = (2 * L) / BAYS;
  for (const d of [-1, 1]) for (let i = 0; i < BAYS; i++) {
    const u = -L + (i + 0.5) * bay;
    if (i) s.box(u - bay / 2 - 0.3, u - bay / 2 + 0.3, Math.min(d * W, d * (W + 0.5)), Math.max(d * W, d * (W + 0.5)), -1, EAVE - 0.7, TRIM);
    s.lancetV(u, d * W, d, 1.3, 4.3, 0.85, GLASS, TRIM);
    if (i % 2) {
      // Dormer: front wall at v = f, ridge running back into the roof.
      const f = 6.2, y0 = RIDGE - k * f, y1 = y0 + 1.5, y2 = y1 + 2.2, h = 1.35, back = (y) => (RIDGE - y) / k;
      const F = (x, y) => [u + x * -d, d * f, y];
      s.poly([F(-h, y0), F(h, y0), F(h, y1), F(0, y2), F(-h, y1)], BRICK);
      s.lancetV(u, d * f, d, y0 + 0.3, y1 + 1.1, 0.7, GLASS, TRIM);
      for (const q of [-1, 1]) {
        const a = [u + q * h, d * f, y0], b = [u + q * h, d * f, y1], c = [u + q * h, d * back(y1), y1];
        if (q === d) s.tri(a, b, c, BRICK, true); else s.tri(a, c, b, BRICK, true);
        const o = [u + q * (h + 0.3), d * (f + 0.3), y1 - 0.45], r = [u, d * (f + 0.3), y2 + 0.05];
        s.quad(o, r, [u, d * back(y2), y2 + 0.05], [u + q * (h + 0.3), d * back(y1), y1 - 0.45], ROOF, true);
      }
    }
  }
  // Ridge vents.
  for (const u of [-10, 0, 10]) {
    s.box(u - 0.8, u + 0.8, -0.8, 0.8, RIDGE - 0.8, RIDGE + 1.5, TRIM);
    s.pyramid(u, 0, 1.15, RIDGE + 1.5, RIDGE + (u ? 3 : 4.5), ROOF);
  }
}

// ---------------------------------------------------------------- geometry kit

function toPoints(flat) {
  const out = [];
  for (let i = 0; i < flat.length; i += 2) out.push([flat[i] / 10, flat[i + 1] / 10]);
  return out;
}
function area(p) {
  let a = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1];
  return a / 2;
}
const ccw = (p) => (area(p) < 0 ? p.slice().reverse() : p);

/** Clip a polygon to the half-plane where fn(point) >= 0 (fn linear). */
function clip(p, fn) {
  const out = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], da = fn(a), db = fn(b);
    if (da >= 0) out.push(a);
    if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
  }
  return out;
}

/** Collects flat-shaded coloured triangles. Points are [u, v, y]; faces wind counter-clockwise seen from outside. */
function sculptor(THREE) {
  const pos = [], col = [], ropes = [], cache = new Map();
  let oe = 0, on = 0, cos = 1, sin = 0;
  const put = (arr, [u, v, y]) => arr.push(oe + u * cos - v * sin, y, -(on + u * sin + v * cos));
  const color = (c) => { let k = cache.get(c); if (!k) cache.set(c, (k = new THREE.Color(c))); return k; };

  const s = {
    ropes,
    at(e, n, angle) { oe = e; on = n; cos = Math.cos(angle); sin = Math.sin(angle); },
    tri(a, b, c, k, both) {
      const q = color(k);
      put(pos, a); put(pos, b); put(pos, c);
      for (let i = 0; i < 3; i++) col.push(q.r, q.g, q.b);
      if (both) s.tri(a, c, b, k);
    },
    quad(a, b, c, d, k, both) { s.tri(a, b, c, k, both); s.tri(a, c, d, k, both); },
    /** Convex polygon fan. */
    poly(p, k) { for (let i = 1; i < p.length - 1; i++) s.tri(p[0], p[i], p[i + 1], k); },
    /** Horizontal cap over a simple (possibly concave) ring. */
    cap(ring, y, k, down) {
      const tris = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), []);
      for (const [a, b, c] of tris) {
        const up = area([ring[a], ring[b], ring[c]]) > 0;
        const P = (i) => [...ring[i], y];
        if (up !== !!down) s.tri(P(a), P(b), P(c), k); else s.tri(P(a), P(c), P(b), k);
      }
    },
    /** Walls between two rings of equal length; heights are functions of vertex index. */
    skin(r0, y0, r1, y1, k) {
      for (let i = 0, n = r0.length; i < n; i++) {
        const j = (i + 1) % n;
        s.quad([...r0[i], y0(i)], [...r0[j], y0(j)], [...r1[j], y1(j)], [...r1[i], y1(i)], k);
      }
    },
    prism(ring, y0, y1, wall, top, bottom) {
      s.skin(ring, () => y0, ring, () => y1, wall);
      s.cap(ring, y1, top);
      if (bottom) s.cap(ring, y0, bottom, true);
    },
    /** Stack of [ring, y] levels closed by a cap. */
    loft(levels, k, top) {
      for (let i = 1; i < levels.length; i++) s.skin(levels[i - 1][0], () => levels[i - 1][1], levels[i][0], () => levels[i][1], k);
      s.cap(...levels[levels.length - 1], top);
    },
    box(u0, u1, v0, v1, y0, y1, wall, top = wall) { s.prism([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y0, y1, wall, top, wall); },
    pyramid(u, v, r, y0, y1, k) {
      const p = [[u - r, v - r], [u + r, v - r], [u + r, v + r], [u - r, v + r]];
      for (let i = 0; i < 4; i++) s.tri([...p[i], y0], [...p[(i + 1) % 4], y0], [u, v, y1], k);
      s.cap(p, y0, k, true);
    },
    /** Panels standing just proud of a ring's walls: about `step` wide with `gap` between them. */
    windows(ring, y0, y1, k, { step = 3, gap = 0.5, out = 0.1, filter = null } = {}) {
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l < 1.2 || (filter && !filter(a, b))) continue;
        const n = Math.max(1, Math.round(l / step)), du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l;
        const P = (t, y) => [a[0] + du * t + dv * out, a[1] + dv * t - du * out, y];
        for (let j = 0; j < n; j++) {
          const t0 = (j * l) / n + gap / 2, t1 = ((j + 1) * l) / n - gap / 2;
          s.quad(P(t0, y0), P(t1, y0), P(t1, y1), P(t0, y1), k);
        }
      }
    },
    /** Tapered n-sided bar between two points. */
    beam(a, b, ra, rb, k, n = 6) {
      const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A).normalize();
      const x = new THREE.Vector3(...(Math.abs(d.z) > 0.9 ? [1, 0, 0] : [0, 0, 1])).cross(d).normalize(), y = d.clone().cross(x);
      const ring = (o, r) => Array.from({ length: n }, (_, i) => {
        const t = ((i + 0.5) / n) * Math.PI * 2, p = Math.cos(t) * r, q = Math.sin(t) * r;
        return [o[0] + x.x * p + y.x * q, o[1] + x.y * p + y.y * q, o[2] + x.z * p + y.z * q];
      });
      const p = ring(a, ra), q = ring(b, rb);
      for (let i = 0; i < n; i++) s.quad(p[i], p[(i + 1) % n], q[(i + 1) % n], q[i], k);
      s.poly(q, k); s.poly(p.reverse(), k);
    },
    rope(a, b) { put(ropes, a); put(ropes, b); },
    /** Barrel roof bowed along v. */
    vault(u0, u1, v0, v1, y, rise, k, n = 8) {
      const Y = (t) => y + 1 + rise * Math.sin(Math.PI * t), V = (t) => v0 + (v1 - v0) * t;
      s.box(u0, u1, v0, v1, y, y + 1, k);
      for (let i = 0; i < n; i++) {
        const a = i / n, b = (i + 1) / n;
        s.quad([u0, V(a), Y(a)], [u1, V(a), Y(a)], [u1, V(b), Y(b)], [u0, V(b), Y(b)], k);
        s.quad([u1, V(a), y + 1], [u1, V(b), y + 1], [u1, V(b), Y(b)], [u1, V(a), Y(a)], k);
        s.quad([u0, V(b), y + 1], [u0, V(a), y + 1], [u0, V(a), Y(a)], [u0, V(b), Y(b)], k);
      }
    },
    /** Sloping roof slab with walls dropped below it: corners counter-clockwise, one top height each. */
    wing(p, y, t, k) {
      const top = (i) => y[i], low = (i) => y[i] - t;
      s.skin(p, low, p, top, k);
      s.quad(...p.map((q, i) => [...q, y[i]]), k);
      s.quad(...p.map((q, i) => [...q, y[i] - t]).reverse(), k);
      const c = [0, 1].map((a) => p.reduce((m, q) => m + q[a] / p.length, 0));
      const inner = p.map((q) => [c[0] + (q[0] - c[0]) * 0.9, c[1] + (q[1] - c[1]) * 0.9]);
      s.skin(inner, () => 11, inner, low, '#a9bcc2');
    },
    /** Pointed Gothic window on a wall facing ±u at u = e (d = ±1), centred on v. */
    lancetU(e, d, v, y0, y1, w, k, frame) { lancet((x, y, o) => [e + d * o, v + d * x, y], y0, y1, w, k, frame); },
    /** The same on a wall facing ±v. */
    lancetV(u, v, d, y0, y1, w, k, frame) { lancet((x, y, o) => [u - d * x, v + d * o, y], y0, y1, w, k, frame); },
    geometry() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.computeVertexNormals();
      g.computeBoundingSphere();
      return g;
    },
  };
  function lancet(P, y0, y1, w, k, frame) {
    const shape = (g, o) => {
      const a = w + g, s0 = Math.max(y0, y1 - w * 1.7), t = y1 + g * 1.5;
      return [P(-a, y0 - g, o), P(a, y0 - g, o), P(a, s0, o), P(a * 0.62, s0 + (t - s0) * 0.6, o), P(0, t, o), P(-a * 0.62, s0 + (t - s0) * 0.6, o), P(-a, s0, o)];
    };
    s.poly(shape(0.22, 0.06), frame);
    s.poly(shape(0, 0.13), k);
  }
  return s;
}
