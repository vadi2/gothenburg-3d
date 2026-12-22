// River landmarks: Göteborgsoperan, Göteborgs-Utkiken ("Läppstiftet"), Barken Viking, Feskekôrka.
// Hand-built low-poly models at their real positions. Runs before `buildings` so it can flatten the
// auto-extruded footprints it replaces (they stay in the data as thin slabs, so colliders still work).
//
// Models are written in local metres: (u, v) on the ground plus height y. A frame places them:
// `at(east, north, angle)` puts u along `angle` (radians, counter-clockwise from east), v to its left.
import { flatToXZArray, pointInRing } from '../core/geo.js';

const WHITE = '#ece8df', RED = '#b32a25';
/** Colours marked as glass mirror the sky (see glassMaterial). */
const glass = (hex, g = 1) => ({ hex, g });
const GLASS = glass('#3f5a68');

export default {
  name: 'landmarks-river',
  order: 8,
  async init(ctx) {
    const { THREE } = ctx;
    const [{ buildings }, { water }] = await Promise.all([ctx.load('buildings'), ctx.load('water')]);
    const group = new THREE.Group();
    group.name = 'landmarks-river';
    const mat = glassMaterial(ctx);
    const ropeMat = new THREE.LineBasicMaterial({ color: '#3a332b' });

    const models = [
      { name: 'Göteborgsoperan', e: -210, n: 385, build: opera },
      { name: 'Göteborgs-Utkiken', e: 36, n: 675, build: utkiken },
      { name: 'Barken Viking', e: -86.5, n: 616, build: viking, afloat: true },
      { name: 'Feskekôrka', e: -535.1, n: -689.7, build: feskekorka },
    ];
    ctx.stats.landmarksRiver = 0;
    ctx.stats.landmarksRiverTriangles = 0;
    for (const m of models) {
      // Take the extruded footprint under the model's centre out of the layer (data is in decimetres, east/north).
      const i = buildings.findIndex((q) => pointInRing(m.e * 10, m.n * 10, q.r[0]));
      const b = i < 0 ? null : buildings.splice(i, 1)[0];
      const ring = b ? ccw(toPoints(b.r[0])) : null;
      // A moored ship is cut out of the river as a hole, which would show as dry ground around the hull.
      if (m.afloat) for (const w of water) if (w.r) w.r = w.r.filter((r, k) => !k || !pointInRing(m.e * 10, m.n * 10, r));

      // Stand on the lowest ground under the footprint, like ordinary buildings do.
      let base = Infinity;
      for (const [e, n] of ring || [[m.e, m.n]]) base = Math.min(base, ctx.heightAt(e, -n));
      if (!Number.isFinite(base)) base = 0;

      const s = sculptor(THREE);
      // The builder returns the outlines that stop the bike; by default that is the data footprint.
      const solids = m.build(s, ring, (e, n) => ctx.heightAt(e, -n) - base) || (ring ? [ring] : []);
      for (const r of solids) ctx.addCollider(new Float64Array(r.flatMap(([e, n]) => [e, -n])), 'building', b);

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
      ctx.stats.landmarksRiver++;
      ctx.stats.landmarksRiverTriangles += mesh.geometry.attributes.position.count / 3;
    }
    ctx.scene.add(group);
  },
};

/** Vertex-coloured Lambert whose glass panes (attribute `glass`) mirror a simple sky, more so at grazing angles. */
function glassMaterial(ctx) {
  const { THREE } = ctx;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const sky = { value: new THREE.Color('#b7cbdc') };
  // Follow the fog, so the panes darken with the sky when the time of day changes.
  ctx.onUpdate(() => { if (ctx.scene.fog) sky.value.copy(ctx.scene.fog.color); });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uSky = sky;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float glass;\nvarying float vGlass;\nvarying vec3 vWorldP, vWorldN;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vGlass = glass;
        vWorldP = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vWorldN = mat3(modelMatrix) * objectNormal;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSky;\nvarying float vGlass;\nvarying vec3 vWorldP, vWorldN;')
      .replace('#include <opaque_fragment>', `if (vGlass > 0.0) {
          vec3 V = normalize(vWorldP - cameraPosition), N = normalize(vWorldN), R = reflect(V, N);
          vec3 up = mix(uSky, uSky * vec3(0.42, 0.6, 0.85), smoothstep(0.05, 0.8, R.y));
          vec3 mirror = mix(uSky * vec3(0.3, 0.3, 0.27), up, smoothstep(-0.12, 0.06, R.y));
          float f = 0.22 + 0.7 * pow(1.0 - abs(dot(V, N)), 3.0);
          outgoingLight = mix(outgoingLight, mirror, min(f * vGlass, 0.9));
        }
        #include <opaque_fragment>`);
  };
  return mat;
}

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
  return ground ? [ground] : null;
}

/**
 * Four-masted barque from 1906, now moored as a hotel. Published figures: 13.9 m beam, 97 m on deck, about 118 m with
 * the bowsprit, tallest mast 55.5 m above deck. Deckhouse layout, gangway and mooring gear are plausible, not surveyed.
 */
function viking(s) {
  const E = -86.5, N = 616, A = 221.9 * Math.PI / 180; // u points to the bow, +v to the quay
  s.at(E, N, A);
  const HULL = '#f1eee6', DECK = '#9b7a52', SPAR = '#c79a52', NAVY = '#2d3b4a', RAIL = '#7a5434', GREY = '#8a8f92';
  const BEAM = 6.95, BOW = 49, STERN = -47.5, QUAY = 12.9;
  // Hull form: t runs from -1 (stern) to 1 (bow), y is height above the water. Fine waterline, fuller deck.
  const sheer = (t) => 5.7 + (t > 0 ? 2.5 : 1.7) * t * t;
  const hull = (t, y) => {
    const h = Math.max(0, Math.min(1, y / sheer(t))), a = Math.abs(t);
    const u = t > 0 ? t * (BOW - 5.5 * (1 - h)) : -t * (STERN + 6.5 * (1 - h) ** 1.5);
    const w = t > 0 ? 1 - a ** (2.3 + 1.6 * h) : (1 - a ** (2.2 + 3 * h)) ** (0.9 - 0.35 * h);
    return [u, BEAM * (0.93 + 0.07 * h) * Math.max(0, w) * (y < 0 ? 1 + y * 0.12 : 1)];
  };
  const T = Array.from({ length: 41 }, (_, i) => Math.sin(((i / 20 - 1) * Math.PI) / 2) * 0.6 + (i / 20 - 1) * 0.4);
  const LEVELS = [() => -2, () => 0.6, () => 2, () => 3.4, (t) => sheer(t) - 1.55, (t) => sheer(t) - 1.2, sheer];
  const PAINT = ['#8c2f28', HULL, HULL, HULL, NAVY, HULL];
  for (const d of [-1, 1]) {
    const at = (t, y, out = 0) => { const [u, w] = hull(t, y); return [u, d * (w + out), y]; };
    s.grid(LEVELS.map((f) => T.map((t) => at(t, f(t)))), (r) => PAINT[r], d < 0);
    // Inside of the bulwark and its teak cap rail.
    s.grid([(t) => sheer(t) - 1.05, sheer].map((f) => T.map((t) => at(t, f(t), -0.12))), () => HULL, d > 0);
    s.grid([-0.25, 0.12].map((o) => T.map((t) => at(t, sheer(t) + 0.03, o))), () => RAIL, d > 0);
    // Two rows of portholes, following the hull.
    for (const [y, step, from, to] of [[3.35, 2.6, -34, 33], [1.75, 5.2, -29, 28]]) for (let u = from; u <= to; u += step) {
      if (d > 0 && Math.abs(u - 3.2) < 1.4) continue; // the gangway door
      const t = u / (u > 0 ? BOW : -STERN), a = at(t - 0.004, y, 0.03), b = at(t + 0.004, y, 0.03), c = at(t, y + 0.3, 0.03), o = at(t, y, 0.03);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], lean = (c[1] - o[1]) / 0.3;
      for (const [r, k, lift] of [[0.36, '#b9b4a8', 0], [0.25, GLASS, 0.03]]) {
        const p = Array.from({ length: 8 }, (_, i) => {
          const q = ((i + 0.5) / 8) * Math.PI * 2 * d * -1, cx = Math.cos(q) * r, cy = Math.sin(q) * r;
          return [o[0] + x[0] * cx, o[1] + x[1] * cx + lean * cy + d * lift, y + cy];
        });
        s.poly(p, k);
      }
    }
  }
  // Deck, one metre below the rail, with darker plank seams.
  const deckAt = (u) => sheer(u / (u > 0 ? BOW : -STERN)) - 1;
  for (let i = 0; i < T.length - 1; i++) {
    const [a, wa] = hull(T[i], sheer(T[i])), [b, wb] = hull(T[i + 1], sheer(T[i + 1])), ya = sheer(T[i]) - 1, yb = sheer(T[i + 1]) - 1;
    s.quad([a, -wa, ya], [b, -wb, yb], [b, wb, yb], [a, wa, ya], DECK);
  }
  // Raised forecastle and poop decks, deckhouses, hatches.
  const house = (a, b, w, h, roof = GREY) => {
    const y = Math.min(deckAt(a), deckAt(b)) - 0.1, top = Math.max(deckAt(a), deckAt(b)) + h;
    s.box(a, b, -w, w, y, top, HULL);
    s.box(a - 0.35, b + 0.35, -w - 0.35, w + 0.35, top, top + 0.18, roof, '#b8a27c');
    const p = [[a, -w], [b, -w], [b, w], [a, w]];
    s.windows(p, top - 1.55, top - 0.65, '#b98a52', { step: 2, gap: 0.75, out: 0.04 });
    s.windows(p, top - 1.47, top - 0.73, GLASS, { step: 2, gap: 0.91, out: 0.07 });
    s.windows(p, y, y + 0.35, NAVY, { step: 90, gap: 0, out: 0.03 });
    return top + 0.18;
  };
  const roofs = [house(-41, -32.5, 3.2, 2.1), house(-25, -14.5, 3.7, 2.4), house(-6.5, 5.5, 3.9, 2.4), house(14, 24, 3.6, 2.4), house(33.5, 39, 2.2, 1.9)];
  s.railing([[-41, -3.3], [-32.5, -3.3], [-32.5, 3.3], [-41, 3.3]], roofs[0], 0.95, HULL, 1.7);
  s.railing([[-6.5, -4], [5.5, -4], [5.5, 4], [-6.5, 4]], roofs[2], 0.95, HULL, 2);
  for (const [a, b] of [[-13.9, -11.4], [6.2, 8.7], [24.9, 27.5]]) {
    s.box(a, b, -1.9, 1.9, deckAt(a) - 0.1, deckAt(a) + 0.75, '#c9c3b4');
    s.box(a + 0.2, b - 0.2, -1.7, 1.7, deckAt(a) + 0.75, deckAt(a) + 0.85, '#6f7a63');
  }
  // Lifeboats in chocks beside the after houses.
  for (const u of [-19.8, 19]) for (const d of [-1, 1]) {
    const y = roofs[u < 0 ? 1 : 3] + 0.35, B = (x, w, h) => [u + x, d * 2.6 + w, y + h];
    const st = [[-3.4, 0.05, 1.05], [-2.2, 0.75, 0.85], [0, 1, 0.75], [2.2, 0.75, 0.85], [3.4, 0.05, 1.05]];
    for (const q of [-1, 1]) s.grid([st.map(([x]) => B(x * 0.8, 0, 0)), st.map(([x, w, h]) => B(x * 0.95, q * w * 0.8, h * 0.45)), st.map(([x, w, h]) => B(x, q * w, h))], () => WHITE, q < 0);
    for (let i = 0; i < 4; i++) s.quad(B(st[i][0], -st[i][1], st[i][2]), B(st[i + 1][0], -st[i + 1][1], st[i + 1][2]), B(st[i + 1][0], st[i + 1][1], st[i + 1][2]), B(st[i][0], st[i][1], st[i][2]), '#d9772f');
    for (const x of [-2, 2]) s.box(u + x - 0.1, u + x + 0.1, d * 2.6 - 0.6, d * 2.6 + 0.6, y - 0.35, y + 0.15, GREY);
  }
  s.box(-44.4, -43.9, -0.55, 0.55, deckAt(-44), deckAt(-44) + 1.3, RAIL); // wheel box
  // Masts: three square-rigged, the aftmost (jigger) carries fore-and-aft sails.
  const masts = [[29, 60.5], [10, 60], [-10, 59], [-29, 49]];
  masts.forEach(([u, top], i) => {
    const y0 = deckAt(u), low = top * 0.4, mid = top * 0.7;
    s.beam([u, 0, y0 - 0.5], [u, 0, low + 2], 0.46, 0.4, SPAR, 10, true);
    s.beam([u + 0.55, 0, low - 1], [u + 0.55, 0, mid + 1.5], 0.32, 0.24, SPAR, 8, true);
    s.beam([u + 0.2, 0, mid], [u + 0.2, 0, top], 0.22, 0.09, SPAR, 6, true);
    s.box(u - 1.2, u + 1.3, -1.7, 1.7, low - 0.15, low + 0.1, HULL);
    s.box(u - 0.6, u + 0.8, -0.7, 0.7, mid - 0.1, mid + 0.08, HULL);
    if (i < 3) {
      // Course, double topsails, double topgallants, royal.
      for (const [f, half] of [[0.3, 13.6], [0.42, 12.4], [0.5, 11.8], [0.63, 10], [0.72, 9], [0.86, 7]]) {
        const y = top * f, x = u + 1.15;
        for (const d of [-1, 1]) {
          s.beam([x, 0, y], [x, d * half, y], 0.26, 0.12, SPAR, 6, true);
          // Furled sail, thickest at the bunt.
          s.beam([x, 0, y + 0.36], [x, d * half * 0.88, y + 0.24], 0.32, 0.12, '#e9e2d0', 6, true);
          s.rope([x, d * half, y], [u + 0.3, 0, Math.min(top, y + top * 0.1)]);
          s.rope([x - 0.15, d * 0.5, y - 0.75], [x - 0.15, d * half * 0.93, y - 0.75]);
        }
      }
    } else {
      s.beam([u - 0.6, 0, 11.2], [u - 16, 0, 12.6], 0.27, 0.17, SPAR, 6, true);
      s.beam([u - 0.6, 0, 27], [u - 11, 0, 34], 0.2, 0.12, SPAR, 6, true);
      s.beam([u - 1.2, 0, 11.8], [u - 14.5, 0, 13], 0.36, 0.2, '#e9e2d0', 6, true);
      s.rope([u - 11, 0, 34], [u, 0, top * 0.9]); s.rope([u - 11, 0, 34], [u - 16, 0, 12.6]); s.rope([u - 16, 0, 12.6], [u, 0, top * 0.85]);
    }
    // Shrouds with ratlines up to the lower top, then topmast shrouds and backstays.
    for (const d of [-1, 1]) {
      const foot = (k) => [u - k * 1.1, d * (hull((u - k * 1.1) / BOW, 5.7)[1] - 0.05), deckAt(u) + 0.9], head = [u, d * 0.35, low];
      for (let k = 0; k < 5; k++) s.rope(foot(k), head);
      const on = (k, f) => foot(k).map((c, q) => c + (head[q] - c) * f);
      for (let f = 0.05; f < 0.93; f += 0.045) s.rope(on(0, f), on(4, f));
      for (const k of [0, 1.2, 2.4]) s.rope([u - k * 0.5, d * 1.65, low], [u + 0.4, d * 0.1, mid]);
      s.rope(foot(5.5), [u, 0, mid]); s.rope(foot(6.5), [u, 0, top * 0.96]);
    }
    const next = masts[i - 1];
    for (const [f, g] of [[0.4, 0.14], [0.7, 0.4], [0.96, 0.7]]) if (next) s.rope([u, 0, top * f], [next[0], 0, next[1] * g]);
  });
  // Bowsprit, headstays, dolphin striker.
  s.beam([44, 0, 7.6], [60, 0, 12.6], 0.42, 0.16, SPAR, 8, true);
  for (const [f, u] of [[0.4, 48], [0.55, 52], [0.7, 56], [0.96, 59.8]]) s.rope([29, 0, 60.5 * f], [u, 0, 7.6 + (u - 44) * 0.3125]);
  s.rope([59.8, 0, 12.5], [52, 0, 7.4]); s.rope([52, 0, 7.4], [47, 0, 4]); s.beam([52, 0, 10.1], [52, 0, 7.4], 0.08, 0.05, SPAR, 4);
  // Anchors in their hawse pipes.
  for (const d of [-1, 1]) {
    const [, w] = hull(0.86, 4.6), v = d * (w + 0.12);
    s.beam([42.3, v, 4.9], [42.1, v, 3.3], 0.1, 0.1, '#23282c', 5);
    s.beam([41.2, v, 3.7], [42.1, v, 3.2], 0.12, 0.14, '#23282c', 5); s.beam([43, v, 3.7], [42.1, v, 3.2], 0.12, 0.14, '#23282c', 5);
  }
  // Swedish flag at the stern (0.1 m thick so it reads from both sides).
  s.beam([-46.4, 0, 7], [-49, 0, 13], 0.09, 0.06, WHITE, 5);
  s.box(-53.4, -48.8, -0.04, 0.04, 9.9, 12.8, '#1f5fa8');
  s.box(-51.1, -50.4, -0.06, 0.06, 9.9, 12.8, '#f3c62f');
  s.box(-53.4, -48.8, -0.06, 0.06, 11, 11.65, '#f3c62f');
  // Quay side: bollards with sagging mooring lines, fenders, and a railed gangway to a door in the hull.
  for (const [u, to] of [[-43, -34], [-38, -44], [40, 26], [34, 21], [-14, -22], [14, 8]]) {
    s.beam([to, QUAY + 0.8, -0.3], [to, QUAY + 0.8, 0.55], 0.2, 0.2, '#23282c', 8, true);
    s.beam([to, QUAY + 0.8, 0.5], [to, QUAY + 0.8, 0.68], 0.3, 0.27, '#23282c', 8, true);
    const a = [u, hull(u / (u > 0 ? BOW : -STERN), 5)[1], deckAt(u) + 0.3], b = [to, QUAY + 0.8, 0.45];
    let prev = a;
    for (let i = 1; i <= 8; i++) { const f = i / 8, q = a.map((c, k) => c + (b[k] - c) * f); q[2] -= 1.1 * 4 * f * (1 - f) * (1 - f / 2); s.rope(prev, q); prev = q; }
  }
  for (const u of [-24, -12, 10, 22]) s.beam([u, 7.3, -0.1], [u, 7.3, 1.35], 0.38, 0.38, '#23282c', 8, true);
  const G = 3.2, HI = 2.35, LO = 0.2, V0 = 6.75, V1 = QUAY + 1;
  s.box(G - 0.75, G + 0.75, 6.4, 6.98, HI - 0.05, HI + 2.05, '#6d4a2f');
  s.quad([G + 0.8, V0, HI], [G + 0.8, V1, LO], [G - 0.8, V1, LO], [G - 0.8, V0, HI], '#a58a64');
  s.quad([G - 0.8, V0, HI - 0.2], [G - 0.8, V1, LO - 0.2], [G + 0.8, V1, LO - 0.2], [G + 0.8, V0, HI - 0.2], GREY);
  for (const d of [-1, 1]) {
    const g = G + d * 0.8, y = (v) => HI + ((LO - HI) * (v - V0)) / (V1 - V0);
    s.beam([g, V0, HI - 0.05], [g, V1, LO - 0.05], 0.13, 0.13, GREY, 4);
    s.beam([g, V0, HI + 1], [g, V1, LO + 1], 0.04, 0.04, GREY, 4);
    s.beam([g, V0, HI + 0.5], [g, V1, LO + 0.5], 0.025, 0.025, GREY, 4);
    for (let v = V0; v <= V1 + 0.01; v += (V1 - V0) / 5) s.beam([g, v, y(v)], [g, v, y(v) + 1], 0.035, 0.035, GREY, 4);
  }
  const w = ([u, v]) => [E + u * Math.cos(A) - v * Math.sin(A), N + u * Math.sin(A) + v * Math.cos(A)];
  const deck = (d) => T.map((t) => { const [u, v] = hull(t, 3); return [u, d * v]; });
  return [[...deck(-1), ...deck(1).reverse()].map(w), [[G - 0.9, V0], [G + 0.9, V0], [G + 0.9, V1], [G - 0.9, V1]].map(w)];
}

/**
 * The "Fish Church", 1874: a market hall in yellow brick under one steep roof, no tower. The canal-side door was
 * re-established in the 2024 restoration. Bay count, ornament and roof height are estimates.
 */
function feskekorka(s, ring, ground) {
  const E = -535.1, N = -689.7, A = Math.atan2(-9.1, 39.1);
  s.at(E, N, A);
  const L = 19.6, W = 8.35, EAVE = 4.8, RIDGE = 16.5;
  const BRICK = '#dcc48f', BAND = '#c4a566', TRIM = '#f0e4c4', DOOR = '#6b4630', IRON = '#2f3437', STONE = '#8f8a80', COPPER = '#5d6a68';
  const world = ([u, v]) => [E + u * Math.cos(A) - v * Math.sin(A), N + u * Math.sin(A) + v * Math.cos(A)];
  // Stone setts between the walls and the streets around, draped over the ground.
  const y = (u, v) => ground(...world([u, v])) + 0.07;
  const cu = [-22.6, -16, -8, 0, 8, 16, 21, 25.5], cv = [-9, -4.5, 0, 4.5, 9.6];
  for (let i = 0; i < cu.length - 1; i++) for (let j = 0; j < cv.length - 1; j++) {
    const [a, b, c, d] = [cu[i], cu[i + 1], cv[j], cv[j + 1]];
    s.quad([a, c, y(a, c)], [b, c, y(b, c)], [b, d, y(b, d)], [a, d, y(a, d)], '#a39c8e');
  }
  s.box(-L - 0.2, L + 0.2, -W - 0.2, W + 0.2, -1.5, 0.75, STONE);
  s.box(-L, L, -W, W, 0.75, EAVE, BRICK);
  const outline = [[-L, -W], [L, -W], [L, W], [-L, W]];
  for (const [a, b] of [[0.95, 1.1], [3.05, 3.2]]) s.windows(outline, a, b, BAND, { step: 90, gap: 0, out: 0.03 });
  // Roof planes in alternating slate courses, 0.6 m eaves, with gutters and downpipes.
  const k = (RIDGE - EAVE) / W, ov = 0.6, COURSES = 14;
  const roofAt = (t) => [(W + ov) * (1 - t), EAVE + 0.3 - ov * k + (RIDGE - EAVE + ov * k) * t];
  for (const d of [-1, 1]) {
    for (let i = 0; i < COURSES; i++) {
      const [v0, y0] = roofAt(i / COURSES), [v1, y1] = roofAt((i + 1) / COURSES), g = d * (L - 0.25);
      // Each course laps 6 cm over the one below.
      s.quad([g, d * v0, y0 + 0.06], [-g, d * v0, y0 + 0.06], [-g, d * v1, y1], [g, d * v1, y1], ['#4d5358', '#474d53', '#52585c'][(i * 7) % 3]);
      s.quad([g, d * v0, y0], [-g, d * v0, y0], [-g, d * v0, y0 + 0.06], [g, d * v0, y0 + 0.06], '#33383c');
    }
    const [ve, ye] = roofAt(0);
    s.quad([-d * (L - 0.25), d * ve, ye], [d * (L - 0.25), d * ve, ye], [d * (L - 0.25), d * W, EAVE + 0.05], [-d * (L - 0.25), d * W, EAVE + 0.05], '#7a6a4a');
    s.beam([-L + 0.2, d * (ve + 0.08), ye], [L - 0.2, d * (ve + 0.08), ye], 0.1, 0.1, COPPER, 6);
    for (const u of [-L + 0.9, L - 0.9]) {
      s.beam([u, d * (ve + 0.05), ye], [u, d * (W + 0.12), ye - 0.7], 0.06, 0.06, COPPER, 5);
      s.beam([u, d * (W + 0.12), ye - 0.7], [u, d * (W + 0.12), 0.1], 0.06, 0.06, COPPER, 5);
    }
    // Brick frieze of little corbels under the eaves.
    for (let u = -L + 1.4; u < L - 1; u += 0.8) s.box(u, u + 0.4, Math.min(d * W, d * (W + 0.14)), Math.max(d * W, d * (W + 0.14)), EAVE - 0.55, EAVE - 0.2, BAND);

    // Gable end with raised coping, crockets and a finial.
    const e = d * L;
    s.tri([e, -d * W, EAVE], [e, d * W, EAVE], [e, 0, RIDGE], BRICK);
    for (const q of [-1, 1]) {
      s.beam([e - d * 0.1, q * (W - 0.1), EAVE + 0.45], [e - d * 0.1, 0, RIDGE + 0.5], 0.36, 0.36, TRIM, 4);
      // Stepped brick frieze following the slope.
      for (let i = 1; i < 12; i++) { const v = q * (W - 0.75) * (1 - i / 12), h = RIDGE - k * Math.abs(v) - 1.15; if (Math.abs(v) > 0.8 && Math.abs(Math.abs(v) - 4.6) > 1.25) s.box(Math.min(e, e + d * 0.1), Math.max(e, e + d * 0.1), v - 0.2, v + 0.2, h - 0.5, h, BAND); }
    }
    s.beam([e - d * 0.1, 0, RIDGE], [e - d * 0.1, 0, RIDGE + 2.6], 0.24, 0.05, TRIM, 6);
    s.beam([e - d * 0.1, -0.5, RIDGE + 1.7], [e - d * 0.1, 0.5, RIDGE + 1.7], 0.09, 0.09, TRIM, 4);
    s.lancetU(e, d, 0, 5.7, 12, 2.15, GLASS, TRIM, 4);
    for (const v of [-4.6, 4.6]) s.lancetU(e, d, v, 4.7, 8, 0.85, GLASS, TRIM, 2);
    s.lancetU(e, d, 0, 12.9, 14.2, 0.35, IRON, TRIM);
    for (const v of [-5, 5]) s.lancetU(e, d, v, 1.4, 3.7, 0.75, GLASS, TRIM, 2);
    // Corner piers with pitched stone caps.
    for (const v of [-W, W]) {
      s.box(e - 0.55, e + 0.55, v - 0.55, v + 0.55, -1.5, 0.9, STONE);
      s.box(e - 0.48, e + 0.48, v - 0.48, v + 0.48, 0.9, EAVE + 0.9, BRICK);
      s.box(e - 0.56, e + 0.56, v - 0.56, v + 0.56, EAVE + 0.9, EAVE + 1.1, TRIM);
      s.pyramid(e, v, 0.56, EAVE + 1.1, EAVE + 2.7, TRIM);
    }
  }
  s.beam([-L + 0.3, 0, RIDGE + 0.32], [L - 0.3, 0, RIDGE + 0.32], 0.16, 0.16, IRON, 6);
  // Fisktorget end: gabled entrance porch with double doors and lanterns. The other end has a plain door.
  const P = L + 1.5;
  s.box(L - 0.1, P, -2.1, 2.1, -1.5, 3.7, BRICK);
  s.box(L, P + 0.12, -2.22, 2.22, -1.5, 0.5, STONE);
  s.tri([P, -2.1, 3.7], [P, 2.1, 3.7], [P, 0, 6], BRICK);
  for (const q of [-1, 1]) {
    s.quad([L, q * 2.4, 3.55], [P + 0.25, q * 2.4, 3.55], [P + 0.25, 0, 6.2], [L, 0, 6.2], '#4d5358', true);
    s.beam([P + 0.1, q * 2.4, 3.5], [P + 0.1, 0, 6.2], 0.16, 0.16, TRIM, 4);
    s.beam([P + 0.05, q * 1.72, 2.5], [P + 0.3, q * 1.72, 2.55], 0.03, 0.03, IRON, 4);
    s.box(P + 0.18, P + 0.42, q * 1.72 - 0.12, q * 1.72 + 0.12, 2.1, 2.5, '#f3dfa6');
  }
  const doors = (put, h) => { // Arched double door: leaves, glazed upper panels, centre joint.
    put(0, h, 1.25, DOOR, TRIM, 0);
    for (const q of [-1, 1]) { put.panel(q * 0.62, 0.42, 0.35, 1.15, '#7d5439'); put.panel(q * 0.6, 0.32, 1.4, h * 0.66, GLASS); put.panel(q * 0.6, 0.02, 1.4, h * 0.66, DOOR); }
    put.panel(0, 0.025, 0.1, h * 0.9, IRON);
  };
  const face = (P3, lan) => Object.assign((v, h, w, c, t) => lan(0.1, h, w, c, t), {
    panel: (x, w, y0, y1, c) => s.quad(...[[x - w, y0], [x + w, y0], [x + w, y1], [x - w, y1]].map(([a, h]) => P3(a, h, c === GLASS ? 0 : 0.02)), c),
  });
  doors(face((x, h, o) => [P + 0.15 + o, x, h], (a, h, w, c, t) => s.lancetU(P, 1, 0, a, h, w, c, t)), 3.5);
  doors(face((x, h, o) => [-L - 0.15 - o, -x, h], (a, h, w, c, t) => s.lancetU(-L, -1, 0, a, h, w, c, t)), 3.7);
  doors(face((x, h, o) => [x, -W - 0.15 - o, h], (a, h, w, c, t) => s.lancetV(0, -W, -1, a, h, w, c, t)), 3.9);
  // Long walls: buttresses, pointed windows and a gabled dormer in every other bay.
  const BAYS = 9, bay = (2 * L) / BAYS;
  for (const d of [-1, 1]) for (let i = 0; i < BAYS; i++) {
    const u = -L + (i + 0.5) * bay, V = (a, b) => [Math.min(d * a, d * b), Math.max(d * a, d * b)];
    if (i) {
      const b = u - bay / 2;
      s.box(b - 0.28, b + 0.28, ...V(W, W + 0.35), -1.5, 3.3, BRICK);
      s.box(b - 0.34, b + 0.34, ...V(W, W + 0.42), -1.5, 0.75, STONE);
      const t = [[b - 0.34, d * (W + 0.42), 3.3], [b + 0.34, d * (W + 0.42), 3.3], [b + 0.34, d * W, 4.05], [b - 0.34, d * W, 4.05]];
      s.quad(...(d < 0 ? t : t.reverse()), TRIM);
      s.tri([b - 0.34, d * (W + 0.42), 3.3], [b - 0.34, d * W, 3.3], [b - 0.34, d * W, 4.05], TRIM, true);
      s.tri([b + 0.34, d * (W + 0.42), 3.3], [b + 0.34, d * W, 3.3], [b + 0.34, d * W, 4.05], TRIM, true);
    }
    if (d > 0 || i !== 4) s.lancetV(u, d * W, d, 1.25, 4.15, 0.9, GLASS, TRIM, 2);
    if (i % 2) {
      // Dormer: front wall at v = f, ridge running back into the roof.
      const f = 6.2, y0 = RIDGE - k * f, y1 = y0 + 1.5, y2 = y1 + 2.2, h = 1.35, back = (y) => (RIDGE - y) / k;
      const F = (x, y) => [u + x * -d, d * f, y];
      s.poly([F(-h, y0), F(h, y0), F(h, y1), F(0, y2), F(-h, y1)], BRICK);
      s.lancetV(u, d * f, d, y0 + 0.35, y1 + 1.1, 0.68, GLASS, TRIM, 2);
      s.beam([u, d * (f + 0.25), y2], [u, d * (f + 0.25), y2 + 0.8], 0.09, 0.03, TRIM, 4);
      for (const q of [-1, 1]) {
        const a = [u + q * h, d * f, y0], b = [u + q * h, d * f, y1], c = [u + q * h, d * back(y1), y1];
        s.tri(a, b, c, BRICK, true);
        const o = [u + q * (h + 0.3), d * (f + 0.3), y1 - 0.45], r = [u, d * (f + 0.3), y2 + 0.05];
        s.quad(o, r, [u, d * back(y2), y2 + 0.05], [u + q * (h + 0.3), d * back(y1), y1 - 0.45], '#474d53', true);
        s.beam([o[0], o[1], o[2]], [r[0], r[1], r[2]], 0.1, 0.1, TRIM, 4);
      }
    }
  }
  // Ridge vents with louvres.
  for (const u of [-10, 0, 10]) {
    s.box(u - 0.7, u + 0.7, -0.7, 0.7, RIDGE - 0.8, RIDGE + 1.5, TRIM);
    s.windows([[u - 0.7, -0.7], [u + 0.7, -0.7], [u + 0.7, 0.7], [u - 0.7, 0.7]], RIDGE + 0.6, RIDGE + 1.25, IRON, { step: 2, gap: 0.4, out: 0.02 });
    s.pyramid(u, 0, 1, RIDGE + 1.5, RIDGE + (u ? 3 : 4.2), COPPER);
  }
  const box = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]].map(world);
  return [box(-L - 0.45, L + 0.45, -W - 0.4, W + 0.4), box(L, P + 0.1, -2.2, 2.2)];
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

/** Collects coloured triangles, flat-shaded unless given normals. Points are [u, v, y]; faces wind counter-clockwise seen from outside. */
function sculptor(THREE) {
  const pos = [], col = [], nor = [], gla = [], ropes = [], cache = new Map();
  let oe = 0, on = 0, cos = 1, sin = 0;
  const put = (arr, [u, v, y]) => arr.push(oe + u * cos - v * sin, y, -(on + u * sin + v * cos));
  const color = (c) => { let k = cache.get(c); if (!k) cache.set(c, (k = new THREE.Color(c.hex ?? c))); return k; };
  const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const face = (a, b, c) => cross(minus(b, a), minus(c, a));
  let panes = 0;

  const s = {
    ropes,
    at(e, n, angle) { oe = e; on = n; cos = Math.cos(angle); sin = Math.sin(angle); },
    /** `n`: optional normals [na, nb, nc] for smooth shading. */
    tri(a, b, c, k, both, n) {
      const q = color(k), flat = n ? null : unit(face(a, b, c));
      // Glass varies a little from pane to pane, as real glazing does.
      const g = k.g ? k.g * (0.8 + 0.2 * Math.abs(Math.sin(panes * 12.9898))) : 0;
      [a, b, c].forEach((p, i) => {
        put(pos, p);
        const [u, v, y] = n ? n[i] : flat;
        nor.push(u * cos - v * sin, y, -(u * sin + v * cos));
        col.push(q.r, q.g, q.b); gla.push(g);
      });
      if (both) s.tri(a, c, b, k);
    },
    quad(a, b, c, d, k, both) { if (k.g) panes++; s.tri(a, b, c, k, both); s.tri(a, c, d, k, both); },
    /** Smooth surface through rows of points; `paint(row, column)` colours each cell. Faces -v when +u runs right and rows go up. */
    grid(rows, paint, flip) {
      const R = rows.length, C = rows[0].length, sum = rows.map((r) => r.map(() => [0, 0, 0]));
      const cells = [];
      for (let r = 0; r < R - 1; r++) for (let c = 0; c < C - 1; c++) {
        for (const t of [[[r, c], [r, c + 1], [r + 1, c + 1]], [[r, c], [r + 1, c + 1], [r + 1, c]]]) {
          if (!flip) t.reverse();
          const p = t.map(([i, j]) => rows[i][j]), n = face(...p);
          if (Math.hypot(...n) < 1e-9) continue;
          for (const [i, j] of t) for (let q = 0; q < 3; q++) sum[i][j][q] += n[q];
          cells.push([p, t, paint(r, c)]);
        }
      }
      for (const [p, t, k] of cells) s.tri(...p, k, false, t.map(([i, j]) => unit(sum[i][j])));
    },
    /** Posts and two rails along a closed ring standing at height y. */
    railing(ring, y, h, k, step = 2, open = false) {
      for (let i = 0; i < ring.length - (open ? 1 : 0); i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step));
        for (const f of [0.5, 1]) s.beam([...a, y + h * f], [...b, y + h * f], 0.03, 0.03, k, 4);
        for (let j = 0; j < n; j++) { const p = [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]; s.beam([...p, y], [...p, y + h], 0.03, 0.03, k, 4); }
      }
    },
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
    /** Tapered n-sided bar between two points; `round` shades it as a cylinder. */
    beam(a, b, ra, rb, k, n = 6, round = false) {
      const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A).normalize();
      const x = new THREE.Vector3(...(Math.abs(d.z) > 0.9 ? [1, 0, 0] : [0, 0, 1])).cross(d).normalize(), y = d.clone().cross(x);
      const ring = (o, r) => Array.from({ length: n }, (_, i) => {
        const t = ((i + 0.5) / n) * Math.PI * 2, p = Math.cos(t) * r, q = Math.sin(t) * r;
        return [o[0] + x.x * p + y.x * q, o[1] + x.y * p + y.y * q, o[2] + x.z * p + y.z * q];
      });
      const p = ring(a, ra), q = ring(b, rb);
      const out = p.map((c) => unit(minus(c, a)));
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        s.tri(p[i], p[j], q[j], k, false, round && [out[i], out[j], out[j]]);
        s.tri(p[i], q[j], q[i], k, false, round && [out[i], out[j], out[i]]);
      }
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
    lancetU(e, d, v, y0, y1, w, k, frame, bars) { lancet((x, y, o) => [e + d * o, v + d * x, y], y0, y1, w, k, frame, bars); },
    /** The same on a wall facing ±v. */
    lancetV(u, v, d, y0, y1, w, k, frame, bars) { lancet((x, y, o) => [u - d * x, v + d * o, y], y0, y1, w, k, frame, bars); },
    geometry() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('glass', new THREE.Float32BufferAttribute(gla, 1));
      g.computeBoundingSphere();
      return g;
    },
  };
  /** `bars`: number of lights, split by mullions with a transom at the spring of the arch. */
  function lancet(P, y0, y1, w, k, frame, bars = 0) {
    const spring = () => Math.max(y0, y1 - w * 1.7), arch = (g) => y1 + g * 1.5;
    const shape = (g, o) => {
      const a = w + g, s0 = spring(), t = arch(g), side = [[1, 0], [0.93, 0.3], [0.74, 0.58], [0.42, 0.82]];
      const p = side.map(([x, f]) => [a * x, s0 + (t - s0) * f]);
      return [[-a, y0 - g], [a, y0 - g], ...p, [0, t], ...p.map(([x, y]) => [-x, y]).reverse()].map(([x, y]) => P(x, y, o));
    };
    s.poly(shape(0.2, 0.07), frame);
    if (k.g) panes++;
    s.poly(shape(0, 0.1), k);
    if (!bars) return;
    const bar = (x0, x1, a, b, o = 0.15) => s.quad(P(x0, a, o), P(x1, a, o), P(x1, b, o), P(x0, b, o), frame), m = 0.055, s0 = spring(), t = arch(0);
    for (let i = 1; i < bars; i++) { const x = -w + (2 * w * i) / bars; bar(x - m, x + m, y0, s0 + (t - s0) * (1 - Math.abs(x / w)) * 0.92); }
    bar(-w, w, s0 - m, s0 + m);
    if (s0 - y0 > 2.4) bar(-w, w, (y0 + s0) / 2 - m, (y0 + s0) / 2 + m);
  }
  return s;
}
