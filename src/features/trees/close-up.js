// Close-up trees: a real branch skeleton with cards of leaves on it, used for the trees around the camera in Cinematic.
// Plain geometry and one generated texture; trees.js places, lights and fades them.
import { rng } from '../../core/geo.js';

// Crown per species, in metres: ellipsoid [centre height, radius, half height], where branching starts and ends,
// how steeply limbs climb, and the number and size of the leaf cards. Sized like the models used further away.
const SHAPE = [
  { seed: 11, crown: [6.3, 2.9, 3.5], stem: [0.25, 8.6], limbs: [2.7, 8, 15], rise: 0.75, clusters: 150, card: [1.35, 2.0], bend: 0.12, droop: 0.1 },
  { seed: 29, crown: [6.9, 1.7, 4.2], stem: [0.16, 10.4], limbs: [2.9, 9.8, 17], rise: 0.9, clusters: 105, card: [1.05, 1.6], bend: 0.16, droop: 0.45 },
];

/**
 * Non-indexed geometry of species sp. aUv points into leafTexture(), or is (-1, 0) on bark.
 * aOut is the direction a leaf card lies in from the crown's middle, zero on bark.
 * color holds the baked shade (dark inside and below the crown); trees.js multiplies in the leaf or bark colour.
 */
export function closeGeometry(THREE, sp) {
  if (sp === 2) return spruceGeometry(THREE);
  const { seed, crown: [cy, rx, ry], stem: [thick, top], limbs: [from, to, count], rise, clusters, card, bend, droop } = SHAPE[sp];
  const rand = rng(seed), pos = [], nor = [], col = [], uv = [], facing = [], V = (x, y, z) => new THREE.Vector3(x, y, z);
  const push = (p, n, shade, u, v, o = null) => { facing.push(o ? o.x : 0, o ? o.y : 0, o ? o.z : 0); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); col.push(shade, shade, shade); uv.push(u, v); };

  /** Tapering tube through points; radii per point. */
  function tube(points, radii, sides) {
    const rings = points.map((p, i) => {
      const along = V(0, 0, 0).subVectors(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)]).normalize();
      const side = Math.abs(along.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), a = V(0, 0, 0).crossVectors(along, side).normalize(), b = V(0, 0, 0).crossVectors(along, a);
      return Array.from({ length: sides + 1 }, (_, k) => {
        const t = (k / sides) * Math.PI * 2, n = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t));
        return [p.clone().addScaledVector(n, radii[i]), n];
      });
    });
    const shade = (p) => 0.95 - 0.35 * inside(p);
    for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < sides; k++) {
      const [a, b, c, d] = [rings[i][k], rings[i + 1][k], rings[i + 1][k + 1], rings[i][k + 1]];
      for (const [p, n] of [a, b, c, a, c, d]) push(p, n, shade(p), -1, 0);
    }
  }
  /** 1 in the middle of the crown, 0 at its edge and outside. */
  const inside = (p) => Math.max(0, 1 - Math.hypot(p.x / rx, (p.y - cy) / ry, p.z / rx));

  // Stem: leans and bends a little, flares at the foot.
  const stem = (y) => V(bend * Math.sin(y * 0.55 + seed), y, bend * Math.sin(y * 0.43 + seed * 2)).sub(V(bend * Math.sin(seed), 0, bend * Math.sin(seed * 2)));
  const heights = [0, 0.35, 1.2, 2.6, 4.2, 6, top];
  tube(heights.map(stem), heights.map((y) => (y ? thick * (1 - 0.88 * (y / top) ** 0.9) : thick * 1.45)), 9);

  // Limbs spiral up the stem; each forks into twigs. Their ends carry the leaves.
  const ends = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1), y = from + (to - from) * t + (rand() - 0.5) * 0.3, turn = i * 2.4 + rand() * 0.6;
    const start = stem(y), climb = rise * (0.7 + rand() * 0.6);
    // Reach most of the way to the crown's edge in this direction.
    const dir = V(Math.cos(turn), climb, Math.sin(turn)).normalize();
    let reach = 0.3;
    while (reach < 5 && inside(start.clone().addScaledVector(dir, reach)) > 0.14) reach += 0.15;
    reach *= 0.8 + rand() * 0.25;
    const end = start.clone().addScaledVector(dir, reach), mid = start.clone().lerp(end, 0.5).add(V(0, -0.1 * reach, 0));
    const r = thick * (0.42 - 0.24 * t);
    tube([start, mid, end], [r, r * 0.65, r * 0.25], 4);
    ends.push(end);
    for (let k = 0; k < 3; k++) {
      const a = turn + (k - 1) * 0.9 + (rand() - 0.5) * 0.5, l = reach * (0.35 + rand() * 0.25);
      const tip = mid.clone().add(V(Math.cos(a) * l, l * (climb * 0.8 - droop), Math.sin(a) * l));
      tube([mid, tip], [r * 0.4, r * 0.12], 3);
      ends.push(tip);
    }
  }

  // Leaf cards: first at the twig ends, the rest spread over an uneven shell, so the outline has bays and lobes.
  const centre = V(0, cy, 0), lobes = Array.from({ length: 7 }, () => V(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize());
  for (let i = clusters - 1; i >= 0; i--) { // outer ones first, they hide the rest
    let p;
    if (i < ends.length) p = ends[i].clone();
    else {
      const h = 1 - (2 * (i - ends.length + 0.5)) / (clusters - ends.length), a = i * 2.39996 + rand() * 0.5, w = Math.sqrt(1 - h * h);
      const d = V(Math.cos(a) * w, h, Math.sin(a) * w);
      const lobe = Math.max(...lobes.map((l) => l.dot(d)));
      const k = (0.62 + 0.36 * lobe ** 3) * (0.86 + rand() * 0.2);
      p = V(d.x * rx * k, cy + d.y * ry * k, d.z * rx * k);
    }
    const out = V(p.x / rx, (p.y - cy) / ry, p.z / rx), far = Math.min(1, out.length());
    out.set(p.x, (p.y - cy) * (rx / ry) + 0.25, p.z).normalize();
    // Two cards: one roughly facing outwards, one across it.
    const size = card[0] + (card[1] - card[0]) * rand();
    const n1 = out.clone().add(V(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(0.9)).normalize();
    const u1 = V(0, 0, 0).crossVectors(n1, V(rand() - 0.5, 1, rand() - 0.5)).normalize(), v1 = V(0, 0, 0).crossVectors(n1, u1);
    for (const [u, v] of [[u1, v1], [n1, v1.clone().lerp(u1, rand() - 0.5).normalize()]]) {
      const flip = rand() < 0.5 ? -1 : 1;
      const at = (a, b) => p.clone().addScaledVector(u, a * size * 0.5).addScaledVector(v, b * size * 0.5);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
        const q = at(a, b);
        // Round, crown-wide normals: the light falls on the crown as a whole, not on each card.
        const n = V(q.x, (q.y - cy) * (rx / ry), q.z).normalize().lerp(out, 0.3).normalize();
        const height = Math.max(0, Math.min(1, (q.y - (cy - ry)) / (2 * ry)));
        push(q, n, (0.3 + 0.7 * far ** 1.6) * (0.8 + 0.3 * height), (sp + 0.5 + a * flip * 0.49) / 3, 0.5 + b * 0.49, out);
      }
    }
  }
  return build(THREE, { pos, nor, col, uv, facing });
}

/** Spruce: a straight stem with whorls of boughs, each a drooping, slightly folded card. ~12 m. */
function spruceGeometry(THREE) {
  const rand = rng(47), pos = [], nor = [], col = [], uv = [], facing = [];
  const push = (p, n, shade, u, v, o) => { pos.push(...p); nor.push(...n); col.push(shade, shade, shade); uv.push(u, v); facing.push(...o); };
  const TOP = 11.9, FOOT = 0.9;
  for (let y = TOP - 0.45, i = 0; y > FOOT; i++) {
    const down = (TOP - y) / (TOP - FOOT), reach = 0.3 + 2.15 * down ** 0.8; // 0..1 from the top, bough length
    const boughs = 5 + Math.round(down * 3);
    for (let k = 0; k < boughs; k++) {
      const a = (k / boughs) * Math.PI * 2 + i * 2.4 + rand() * 0.4, l = reach * (0.82 + rand() * 0.3), w = 0.14 + l * 0.3;
      const x = Math.cos(a), z = Math.sin(a), y0 = y + (rand() - 0.5) * 0.25;
      // Young boughs at the top reach up, old ones hang and turn up again at the tip.
      const slope = 0.75 - 1.25 * down ** 0.5 + (rand() - 0.5) * 0.15;
      const at = (t, side) => [x * l * t - z * side * w, y0 + l * (slope * t + 0.22 * t * t) - Math.abs(side) * w * 0.55, z * l * t + x * side * w];
      const out = [x, 0.15, z], tone = rand();
      // Twigs hanging below the bough, so that it has body from the side.
      const hang = l * (0.18 + 0.16 * down);
      for (const [t, h] of [[0.12, 0], [1, 0], [1, 1], [0.12, 0], [1, 1], [0.12, 1]]) {
        const p = at(t, 0);
        push([p[0], p[1] - h * hang * (1 - 0.6 * t), p[2]], [x * 0.8, 0.6, z * 0.8], (0.4 + 0.5 * t) * (0.8 + 0.3 * tone), (2.5 + h * 0.48) / 3, 0.02 + 0.96 * t, out);
      }
      for (const side of [-1, 1]) for (const [t0, t1] of [[0, 0.5], [0.5, 1]])
        for (const [t, s] of [[t0, 0], [t1, 0], [t1, side], [t0, 0], [t1, side], [t0, side]]) {
          const n = [x * 0.75 - z * s * 0.35, 0.55, z * 0.75 + x * s * 0.35], len = Math.hypot(...n);
          push(at(t, s), n.map((c) => c / len), (0.5 + 0.7 * t) * (1.1 - 0.2 * down) * (0.85 + 0.3 * tone), (2.5 + s * 0.48) / 3, 0.02 + 0.96 * t, out);
        }
    }
    y -= 0.28 + 0.24 * down;
  }
  const ring = (y, r) => Array.from({ length: 8 }, (_, k) => { const t = (k / 7) * Math.PI * 2; return [[Math.cos(t) * r, y, Math.sin(t) * r], [Math.cos(t), 0, Math.sin(t)]]; });
  const rings = [ring(0, 0.3), ring(0.4, 0.21), ring(2, 0.18), ring(TOP, 0.01)];
  for (let i = 0; i < 3; i++) for (let k = 0; k < 7; k++) {
    const [a, b, c, d] = [rings[i][k], rings[i + 1][k], rings[i + 1][k + 1], rings[i][k + 1]];
    for (const [p, n] of [a, b, c, a, c, d]) push(p, n, i < 2 ? 0.85 : 0.5, -1, 0, [0, 0, 0]);
  }
  return build(THREE, { pos, nor, col, uv, facing });
}

function build(THREE, { pos, nor, col, uv, facing }) {
  // Leaves before bark: most limbs are hidden, and hidden pixels are then skipped.
  const bark = uv[0] < 0 ? uv.findIndex((u, i) => i % 2 === 0 && u >= 0) / 2 : 0;
  for (const [a, n] of [[pos, 3], [nor, 3], [col, 3], [uv, 2], [facing, 3]]) a.push(...a.splice(0, bark * n));
  const g = new THREE.BufferGeometry();
  const set = (name, a, n) => g.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
  set('position', pos, 3); set('normal', nor, 3); set('color', col, 3); set('aUv', uv, 2); set('aOut', facing, 3);
  return g;
}

/**
 * Leafy twigs of linden and birch, and a bough of spruce (stem end at the bottom), side by side. Opaque, so that no colour is lost where nothing is drawn:
 * red = brightness, green = coverage, blue = how yellow the leaf is.
 */
export function leafTexture(THREE) {
  const N = 512, canvas = Object.assign(document.createElement('canvas'), { width: 3 * N, height: N });
  const g = canvas.getContext('2d'), rand = rng(5);
  g.fillStyle = 'rgb(110,0,110)'; g.fillRect(0, 0, 3 * N, N);
  for (const [sp, leaves, size] of [[0, 420, 19], [1, 620, 13]]) {
    g.save();
    g.beginPath(); g.rect(sp * N, 0, N, N); g.clip();
    g.translate((sp + 0.5) * N, N / 2);
    // Twigs radiate from the middle; leaves sit along them, denser inside.
    const twigs = Array.from({ length: 13 }, (_, i) => [(i / 13) * Math.PI * 2 + rand() * 0.4, N * (0.27 + rand() * 0.18)]);
    g.strokeStyle = 'rgb(60,255,60)'; g.lineWidth = 2;
    for (const [a, l] of twigs) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.stroke(); }
    for (let i = 0; i < leaves; i++) {
      const [a, l] = twigs[i % 13], t = (0.12 + 0.93 * Math.sqrt(rand())) * l, spread = (rand() - 0.5) * (sp ? 44 : 56);
      const light = Math.round(70 + 120 * (i / leaves) * (0.5 + rand())), hue = Math.round(rand() * 220), s = size * (0.75 + rand() * 0.5);
      g.save();
      g.translate(Math.cos(a) * t - Math.sin(a) * spread, Math.sin(a) * t + Math.cos(a) * spread);
      g.rotate(a + (rand() - 0.5) * 2.4);
      for (const half of [-1, 1]) { // the two halves of a blade catch the light differently
        g.fillStyle = `rgb(${light + half * 14},255,${hue})`;
        g.beginPath(); g.moveTo(-s * 0.45, 0);
        if (sp === 0) g.bezierCurveTo(-s * 0.75, half * s * 0.55, s * 0.1, half * s * 0.75, s * 0.65, 0); // heart
        else { g.lineTo(-s * 0.2, half * s * 0.42); g.lineTo(s * 0.6, 0); }                                 // rhombus
        g.fill();
      }
      g.restore();
    }
    g.restore();
  }
  // Spruce: side twigs slant forward from the bough and carry needles all along.
  g.save(); g.translate(2.5 * N, N); g.scale(N / 256, N / 256);
  const line = (x0, y0, x1, y1, w, color) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const twig = (x, y, a, l) => {
    const dx = Math.sin(a), dy = -Math.cos(a);
    line(x, y, x + dx * l, y + dy * l, 2.5, 'rgb(55,255,120)');
    for (let s = 0; s < l; s += 3.4) for (const side of [-1, 1]) {
      const b = a + side * (0.75 + rand() * 0.35), n = 6 + rand() * 4, light = Math.round(45 + 120 * (s / l) + rand() * 70);
      line(x + dx * s, y + dy * s, x + dx * s + Math.sin(b) * n, y + dy * s - Math.cos(b) * n, 1.8, `rgb(${light},255,${Math.round(rand() * 160)})`);
    }
  };
  for (let y = 6; y < 256 * 0.9; y += 21) for (const side of [-1, 1]) {
    const t = y / 256, l = 256 * 0.44 * Math.min(1, 0.45 + 2.2 * t) * (1 - t) ** 0.6 * (0.8 + rand() * 0.35);
    twig(0, -y, side * (0.95 + rand() * 0.25), Math.min(l, 256 * 0.42));
  }
  twig(0, 0, 0, 256 * 0.94);
  g.restore();
  const t = new THREE.CanvasTexture(canvas);
  t.minFilter = THREE.LinearMipmapNearestFilter; // half the reads; leaves hide the steps between levels
  return t;
}
