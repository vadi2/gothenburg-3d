// What the photographed people carry (see scanned.js): phone, backpack, shoulder bag, tote bag, umbrella; and the straps of a cyclist's helmet.
// Everything is part of the person's own geometry, so it costs no extra draw call. Whoever does not carry a thing has it
// folded into one point by the vertex shader. Straps are laid over each body in its rest pose, taut like a real strap
// (a convex outline of the slice they lie in), and move with the skin below them.
//
// aKit: x = which thing (0: the body itself), y = what it is made of (8, 9: straps, 10, 11: a backpack and its pocket, 12, 13: a shoulder bag and its flap).
export const PHONE = 1, PACK = 2, BAG = 3, TOTE = 4, UMBRELLA = 5, CHIN = 10; // CHIN: the straps of a helmet (its bit: HELMET in helmets.js)
const CLOTH = 1, WEBBING = 3, METAL = 4, GLASS = 5, SCREEN = 6, CANOPY = 7, STRAP = 8, TAIL = 9, SACK = 10, POCKET = 11, SATCHEL = 12, FLAP = 13; // strap: padded; tail: the webbing below its buckle
/** With a backpack, shoulder bag or tote bag: it stands on the ground beside the feet of someone who sits. */
export const DOWN = 32;

/** Corners of the tightest outline around points [a, b], anticlockwise. */
function outline(points) {
  const p = points.sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (list) => {
    const h = [];
    for (const q of list) {
      while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (q[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (q[0] - h.at(-2)[0]) <= 0) h.pop();
      h.push(q);
    }
    return h.slice(0, -1);
  };
  return [...half(p), ...half([...p].reverse())];
}
/** How far the outline is from c in direction (a, b). */
function reach(hull, c, a, b) {
  let far = 0;
  for (let i = 0; i < hull.length; i++) {
    const p = hull[i], q = hull[(i + 1) % hull.length], ex = q[0] - p[0], ey = q[1] - p[1], det = a * ey - b * ex;
    if (Math.abs(det) < 1e-9) continue;
    const px = p[0] - c[0], py = p[1] - c[1], t = (px * ey - py * ex) / det, s = (px * b - py * a) / det;
    if (t > far && s >= -1e-6 && s <= 1 + 1e-6) far = t;
  }
  return far;
}

/**
 * The person's geometry with everything they may carry. body: { position, normal, uv, joint, weight, index } of this detail
 * level, shape: the same of the finest level (straps are measured on it), at(name): [joint number, rest matrix].
 */
export function withKit(THREE, body, shape, at, { child, detail, helmet }) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), out = { position: [], normal: [], uv: [], joint: [], weight: [], kit: [], index: [] };
  const P = Float32Array.from({ length: shape.position.count * 3 }, (_, i) => shape.position.getComponent((i / 3) | 0, i % 3)), U = shape.uv, height = (name) => at(name)[1].elements[13];
  const neck = height('Bip01_Neck'), waist = height('Bip01_Spine'), k = child ? 0.8 : 1, wide = 0.25 * (child ? 0.82 : 1);
  const arms = new Set(['L', 'R'].flatMap((s) => [`Bip01_${s}_UpperArm`, `Bip01_${s}_Forearm`]).map((name) => at(name)[0]));
  const onArm = (i) => { let much = 0; for (let e = 0; e < 4; e++) if (arms.has(shape.joint.array[i * 4 + e])) much += shape.weight.getComponent(i, e); return much > 0.5; };
  const torso = []; // no arms, no hair: a strap laid round a sleeve would stand off the chest
  for (let i = 0; i < shape.position.count; i++) if (!onArm(i) && Math.abs(P[i * 3]) < wide && U.getX(i) < 0.6667 && P[i * 3 + 1] > waist - 0.2 && P[i * 3 + 1] < neck + 0.05) torso.push(i);
  const four = (sum) => { // the four bones that count most, adding up to 255
    const most = [...sum].sort((a, b) => b[1] - a[1]).slice(0, 4), all = most.reduce((n, m) => n + m[1], 0), w = most.map((m) => Math.round((m[1] / all) * 255));
    w[0] += 255 - w.reduce((a, b) => a + b);
    while (most.length < 4) { most.push([0]); w.push(0); }
    return [most.map((m) => m[0]), w];
  };
  const CELL = 0.06, cell = (x, y, z) => (Math.floor(x / CELL) + 64) * 65536 + (Math.floor(y / CELL) + 64) * 256 + Math.floor(z / CELL) + 64;
  // Where the skin is, also between the corners of its triangles: a light body has few of them.
  const feel = () => {
    const felt = [], under = [], share = [], ours = new Uint8Array(shape.position.count), T = shape.index.array;
    for (const i of torso) { ours[i] = 1; felt.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); under.push(i, i, i); share.push(1, 0, 0); }
    const apart = (i, j) => Math.hypot(P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]);
    for (let t = 0; t < T.length; t += 3) {
      const i = T[t], j = T[t + 1], k = T[t + 2];
      if (!ours[i] || !ours[j] || !ours[k]) continue;
      const cut = Math.min(4, Math.ceil(Math.max(apart(i, j), apart(j, k), apart(k, i)) / 0.03));
      for (let a = 0; a < cut; a++) for (let b = a ? 0 : 1; b < cut && a + b <= cut; b++) {
        const f = (cut - a - b) / cut, g = a / cut, h = b / cut;
        for (let e = 0; e < 3; e++) felt.push(P[i * 3 + e] * f + P[j * 3 + e] * g + P[k * 3 + e] * h);
        under.push(i, j, k); share.push(f, g, h);
      }
    }
    const at = Float32Array.from(felt), cells = new Map();
    for (let i = 0; i < at.length; i += 3) { const c = cell(at[i], at[i + 1], at[i + 2]); if (cells.has(c)) cells.get(c).push(i); else cells.set(c, [i]); }
    return { felt: at, under: Uint32Array.from(under), share: Float32Array.from(share), cells, near: new Map(), cuts: new Map() };
  };
  const { felt, under, share, cells, near, cuts } = shape.felt ??= feel(); // the same for every level of a person
  /** Where in felt the points are that lie within 6 cm of p (and some more). */
  const about = (p) => {
    const key = cell(p.x, p.y, p.z);
    if (!near.has(key)) {
      const all = [];
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) all.push(...(cells.get(key + a * 65536 + b * 256 + c) ?? []));
      near.set(key, all.length ? all : Array.from({ length: felt.length / 3 }, (_, i) => i * 3));
    }
    return near.get(key);
  };
  const rigid = (name) => () => [[at(name)[0], 0, 0, 0], [255, 0, 0, 0]];
  const skin = (p) => { // moves like the spot of the body below it
    let best = 1e9, n = 0;
    for (const i of about(p)) { const d = (felt[i] - p.x) ** 2 + (felt[i + 1] - p.y) ** 2 + (felt[i + 2] - p.z) ** 2; if (d < best) { best = d; n = i; } }
    const j = shape.joint.array, w = shape.weight, sum = new Map();
    for (let c = 0; c < 3; c++) for (let e = 0; e < 4; e++) {
      const i = under[n + c], much = share[n + c] * w.getComponent(i, e);
      if (much > 0) sum.set(j[i * 4 + e], (sum.get(j[i * 4 + e]) ?? 0) + much);
    }
    return four(sum);
  };
  const first = body.position.count;
  const vertex = (p, n, u, v, [j, w], part, made) => {
    out.position.push(p.x, p.y, p.z); out.normal.push(n.x * 127, n.y * 127, n.z * 127);
    out.uv.push(Math.max(0, Math.min(1, u)) * 65535, Math.max(0, Math.min(1, v)) * 65535); out.joint.push(...j); out.weight.push(...w); out.kit.push(part, made);
    return first + out.kit.length / 2 - 1;
  };
  const grid = (rows, cols, point, turn, bind, part, made) => { // point(r, c): [position, u, v]; normals come from the surface itself
    const pts = [], n = [];
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) pts.push(point(r / rows, c / cols));
    const g = (r, c) => pts[Math.max(0, Math.min(rows, r)) * (cols + 1) + Math.max(0, Math.min(cols, c))][0];
    const start = first + out.kit.length / 2;
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
      const round = g(r, 0).distanceTo(g(r, cols)) < 1e-6; // closed: the seam looks both ways
      const across = V().subVectors(g(r, c === cols && round ? 1 : c + 1), g(r, c === 0 && round ? cols - 1 : c - 1)), along = V().subVectors(g(r + 1, c), g(r - 1, c));
      const q = along.cross(across); if (turn) q.negate();
      if (q.lengthSq() < 1e-12) q.set(0, r ? -1 : 1, 0);
      n.push(q.normalize());
    }
    pts.forEach(([p, u, v], i) => vertex(p, n[i], u, v, bind(p), part, made));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = start + r * (cols + 1) + c, b = a + cols + 1; out.index.push(...(turn ? [a, a + 1, b, b, a + 1, b + 1] : [a, b, a + 1, b, b + 1, a + 1])); }
  };
  const fine = [2, 4, 6][detail];
  /** A soft box around c; out: the way its front looks, up: along its height. */
  const box = (c, front, up, [w, h, d], part, made, bind, round = 0.32) => {
    const f = front.clone().normalize(), u = up.clone().addScaledVector(f, -up.dot(f)).normalize(), s = V().crossVectors(u, f), pow = (x) => Math.sign(x) * Math.abs(x) ** round;
    grid(fine + 1, fine * 4, (r, q) => {
      const a = r * Math.PI, b = q * 2 * Math.PI, ring = Math.max(0, Math.sin(a)) ** round, y = pow(Math.cos(a)), x = ring * pow(Math.cos(b)), z = ring * pow(Math.sin(b));
      return [c.clone().addScaledVector(s, (x * w) / 2).addScaledVector(u, (y * h) / 2).addScaledVector(f, (z * d) / 2), 0.5 + (Math.abs(z) > Math.abs(x) ? x : z) * w * 0.5, 0.5 + y * h * 0.5];
    }, true, bind, part, made);
  };
  /** A band along points [position, the way out of the body]. */
  const band = (points, width, thick, part, made, bind) => {
    const pts = detail === 2 ? points : points.filter((_, i) => i % (3 - detail) === 0 || i === points.length - 1);
    const corners = detail === 2 ? [[-1, 0], [-1, 1], [1, 1], [1, 0]] : [[-1, 1], [1, 1]];
    let far = 0;
    const rings = pts.map(([p, o], i) => {
      const t = V().subVectors(pts[Math.min(i + 1, pts.length - 1)][0], pts[Math.max(i - 1, 0)][0]).normalize(), side = V().crossVectors(t, o).normalize(), up = V().crossVectors(side, t);
      if (i) far += p.distanceTo(pts[i - 1][0]);
      return { side, up, far, bound: bind(p), at: corners.map(([a, b]) => p.clone().addScaledVector(side, (a * width) / 2).addScaledVector(up, b * thick)) };
    });
    for (let e = 0; e < corners.length - 1; e++) {
      const start = first + out.kit.length / 2;
      for (const { side, up, at: q, far: l, bound } of rings) for (const m of [e, e + 1]) vertex(q[m], detail === 2 && e !== 1 ? side.clone().multiplyScalar(e ? 1 : -1) : up, 0.4 + m * width * 0.3, l * 0.5, bound, part, made);
      for (let i = 0; i < rings.length - 1; i++) { const a = start + i * 2; out.index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
  };
  /** How far the body sticks out through a point, in the direction n. */
  const sunk = ([p, n]) => {
    let most = 0;
    for (const i of about(p)) {
      const ax = felt[i] - p.x, ay = felt[i + 1] - p.y, az = felt[i + 2] - p.z, up = ax * n.x + ay * n.y + az * n.z;
      if (up > most && up < 0.05 && ax * ax + ay * ay + az * az - up * up < 0.0009) most = up;
    }
    return most;
  };
  /** Lies on the body as it slopes, lift metres above it; twice as many points on a smooth curve. taut: pulled tight, it spans the hollows. */
  const drape = (pts, lift, taut = false) => {
    const N = shape.normal, spare = V(), laid = pts.map(([p, o]) => {
      const n = o.clone().multiplyScalar(0.3);
      for (const i of about(p)) {
        const d = (felt[i] - p.x) ** 2 + (felt[i + 1] - p.y) ** 2 + (felt[i + 2] - p.z) ** 2;
        if (d < 0.0025) for (let c = 0; c < 3; c++) if (share[i + c]) n.addScaledVector(spare.fromBufferAttribute(N, under[i + c]), share[i + c] * (1 - d / 0.0025));
      }
      return [p, n.normalize()];
    }), even = taut ? soften(soften(laid)) : soften(laid), out = even.map(([, n]) => n), last = even.length - 1;
    const over = even.map(sunk), high = over.map((h, i) => Math.max(h, over[Math.max(0, i - 1)], over[Math.min(last, i + 1)])), rise = high.map((h, i) => (2 * h + high[Math.max(0, i - 1)] + high[Math.min(last, i + 1)]) / 4);
    const lies = even.map(([p], i) => p.clone().addScaledVector(out[i], lift + rise[i]));
    if (taut) for (let n = 0; n < 24; n++) for (let i = 1; i < last; i++) {
      const pull = V().addVectors(lies[i - 1], lies[i + 1]).multiplyScalar(0.5).sub(lies[i]), outward = pull.dot(out[i]);
      lies[i].addScaledVector(pull.addScaledVector(out[i], -outward), 0.5).addScaledVector(out[i], Math.max(0, outward));
    }
    const curve = new THREE.CatmullRomCurve3(lies);
    return Array.from({ length: last * 2 + 1 }, (_, i) => [curve.getPoint(i / 2 / last), out[i >> 1].clone().add(out[Math.min(last, (i + 1) >> 1)]).normalize()]);
  };
  const soften = (pts) => { for (let n = 0; n < 2; n++) pts = pts.map(([p, o], i) => (i && i < pts.length - 1 ? [p.clone().multiplyScalar(2).add(pts[i - 1][0]).add(pts[i + 1][0]).divideScalar(4), o.clone().add(pts[i - 1][1]).add(pts[i + 1][1]).normalize()] : [p, o])); return pts; };
  /** A strap that is worn: rounded across, [position, the way out, width] a point. Its uv: 0.5 + across (-1..1) / 20, and half its length in metres. */
  const strap = (points, thick, part, made, held = null) => { // held: the joint that what hangs on its ends is fixed to
    const step = [6, 2, 1][detail], pts = points.filter((_, i) => i % step === 0 || i === points.length - 1);
    // What the skin below does, evened out along the strap: one spot moves with the shoulder, the next with the back.
    const near = pts.map(([p]) => skin(p)), eased = (i) => {
      const sum = new Map();
      for (let d = -2; d <= 2; d++) { const [j, w] = near[Math.max(0, Math.min(near.length - 1, i + d))]; j.forEach((b, n) => { if (w[n]) sum.set(b, (sum.get(b) ?? 0) + w[n] * (3 - Math.abs(d))); }); }
      if (!held) return four(sum);
      const end = pts[i][0].distanceTo(pts[i < pts.length / 2 ? 0 : pts.length - 1][0]), firm = 1 - Math.min(1, end / 0.15), all = [...sum.values()].reduce((a, b) => a + b, 0), to = at(held)[0];
      for (const [b, w] of sum) sum.set(b, w * (1 - firm));
      return four(sum.set(to, (sum.get(to) ?? 0) + all * firm));
    };
    const profile = [[[-1, 0], [-0.86, 0.75], [-0.4, 1], [0.4, 1], [0.86, 0.75], [1, 0]], [[-1, 0], [-0.6, 1], [0.6, 1], [1, 0]], [[-1, 1], [1, 1]]][2 - detail], m = profile.length, start = first + out.kit.length / 2;
    let far = 0;
    pts.forEach(([p, o, width], i) => {
      const t = V().subVectors(pts[Math.min(i + 1, pts.length - 1)][0], pts[Math.max(i - 1, 0)][0]).normalize(), side = V().crossVectors(t, o).normalize(), up = V().crossVectors(side, t), bound = eased(i);
      if (i) far += p.distanceTo(pts[i - 1][0]);
      for (const [a, b] of profile) vertex(p.clone().addScaledVector(side, (a * width) / 2).addScaledVector(up, b * thick), up.clone().multiplyScalar(0.25 + 0.75 * b).addScaledVector(side, a * (detail ? 1.15 - b : 0)).normalize(), 0.5 + a / 20, far * 0.5, bound, part, made);
      if (i) for (let c = 0; c < m - 1; c++) { const a = start + (i - 1) * m + c; out.index.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); }
    });
  };

  // ---------- Phone, in the right palm. A hand's x runs along the fingers, its y out of the palm.
  const hand = at('Bip01_R_Hand')[1], inHand = (x, y, z) => V(x * k, y * k, z * k).applyMatrix4(hand), way = (x, y, z) => V(x, y, z).transformDirection(hand);
  if (detail) {
    box(inHand(0.105, 0.03, 0), way(0, 1, 0), way(1, 0, 0), [0.073, 0.15, 0.011], PHONE, GLASS, rigid('Bip01_R_Hand'), 0.16);
    const s = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => vertex(inHand(0.105 + b * 0.068, 0.0362, a * 0.032), way(0, 1, 0), 0.5 + a * 0.5, 0.5 + b * 0.5, rigid('Bip01_R_Hand')(), PHONE, SCREEN));
    out.index.push(s[0], s[1], s[2], s[0], s[2], s[3]);
  }

  // ---------- Backpack: straps from its top over the shoulders, down the chest and round the side to its foot.
  const low = waist + (neck - waist) * 0.36, back = Math.min(...torso.filter((i) => Math.abs(P[i * 3]) < 0.13 && P[i * 3 + 1] > waist && P[i * 3 + 1] < neck - 0.08).map((i) => P[i * 3 + 2]));
  const tall = (neck - waist) * 0.9, deep = 0.15 * k, mid = V(0, waist + (neck - waist) * 0.46, back - deep * 0.44);
  /** Filled cloth: narrower and thinner at the top, sagging, flat against the back. Its uv unrolls it: metres across and up from the middle of a 29 x 48 cm front. */
  const sack = (c, [w, h, d], [nw, nh], made, flat, slump) => grid([4, 9, 12][detail], [12, 24, 32][detail], (r, q) => {
    const pow = (v, e) => Math.sign(v) * Math.abs(v) ** e, a = r * Math.PI, b = (q - 0.25) * 2 * Math.PI, ring = Math.max(0, Math.sin(a)) ** 0.36, yy = pow(Math.cos(a), 0.55);
    const xx = ring * pow(Math.cos(b), 0.5), zz = ring * pow(Math.sin(b), 0.5), up = (yy + 1) / 2, out = zz > 0 ? 1 : flat;
    const lump = 1 + slump * (0.5 * Math.sin(xx * 2.3 + yy * 3.1) + 0.5 * Math.sin(yy * 5.3 - xx * 1.7 + 1)) * ring;
    const px = xx * (w / 2) * (1 - 0.16 * up * up) * (1 + 0.03 * Math.sin(yy * 4 + 0.6)), pz = zz * (d / 2) * out * (1 - 0.34 * up * up) * lump;
    return [V(c.x + px, c.y + (yy * h) / 2 - 0.012 * slump * 8 * (1 - xx * xx) * (up > 0.9 ? -1 : 0), c.z - pz), 0.5 + 0.5 * (xx * nw + Math.sign(xx) * (1 - Math.max(-1, zz)) * 0.06 * (Math.abs(xx) > 0.3 ? 1 : 0)), 0.5 + 0.5 * yy * nh];
  }, false, rigid('Bip01_Spine2'), PACK, made);
  sack(mid, [0.3 * k, tall, deep * 1.12], [0.145, 0.24], SACK, 0.8, 0.12);
  sack(V(0, mid.y - tall * 0.19, mid.z - deep * 0.44), [0.235 * k, tall * 0.48, 0.085 * k], [0.115, 0.115], POCKET, 0.9, 0.1);
  if (detail === 2) band(soften(Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI; return [V(Math.cos(a) * 0.045, mid.y + tall * 0.47 + Math.sin(a) * 0.045, mid.z + deep * 0.3), V(Math.cos(a), Math.sin(a), 0)]; })), 0.02, 0.005, PACK, WEBBING, rigid('Bip01_Spine2'));
  const slice = (name, among, a, b) => { // the outline of a slice through the body
    if (!cuts.has(name)) { const cut = []; for (let i = 0; i < felt.length / 3; i++) if (among(i)) cut.push([a(i), b(i)]); cuts.set(name, outline(cut)); }
    return cuts.get(name);
  };
  const x = (i) => felt[i * 3], y = (i) => felt[i * 3 + 1], z = (i) => felt[i * 3 + 2], arc = 13;
  const level = (h) => { const n = Math.round(h * 50); return slice(n, (i) => Math.abs(y(i) - n / 50) < 0.03, x, z); };
  for (const side of [1, -1]) {
    const sx = side * 0.09 * k, chest = slice(`chest${side}`, (i) => Math.abs(x(i) - sx) < 0.035 && y(i) > low - 0.05, z, y);
    if (chest.length < 3) continue;
    const pit = low + (neck - low) * 0.56, c = [-0.01, (low + neck) / 2 - 0.03], pad = 0.056 * k, pts = [];
    for (let i = 0; i <= arc; i++) { // from behind, over the top, to the front
      const a = Math.PI * (0.86 - (i / arc) * 1.08), dz = Math.cos(a), dy = Math.sin(a), r = reach(chest, c, dz, dy);
      const py = c[1] + dy * r; if (py < pit && i > arc / 2) break;
      pts.push([V(sx * (1 + 0.14 * (i / arc)), py + dy * 0.003, c[0] + dz * (r + 0.003)), V(0, dy, dz), pad]);
    }
    // In one sweep outwards and round the ribs to the foot of the bag: a pad first, then the webbing below its buckle.
    const [from] = pts.at(-1), front = Math.atan2(from.z, Math.abs(from.x)), tail = [], steps = 14;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, a = front - (front + 1.05) * t ** 1.45, h = from.y + (low - 0.07 - from.y) * (1 - (1 - t) ** 1.35), dx = side * Math.cos(a), dz = Math.sin(a), hull = level(h);
      if (hull.length < 3) continue;
      const r = reach(hull, [0, 0], dx, dz) + 0.003;
      tail.push([V(dx * r, h, dz * r), V(dx, 0, dz), t]);
    }
    const all = drape(soften([...pts, ...tail]), 0.006), whole = (pts.length + 5) * 2;
    if (all.length < whole + 2) continue;
    const padded = all.slice(0, whole).map(([p, o], i) => [p, o, pad * (i === whole - 1 ? 0.5 : i === whole - 2 ? 0.85 : 1)]);
    strap(padded, 0.012, PACK, STRAP);
    strap(all.slice(whole - 1).map(([p, o]) => [p, o, 0.022 * k]), 0.003, PACK, TAIL);
    if (detail === 2) { const [p, o] = all[whole - 1]; box(p.clone().addScaledVector(o, 0.007), o, V().subVectors(all[whole - 2][0], all[whole][0]), [0.034 * k, 0.026 * k, 0.009], PACK, GLASS, () => skin(p), 0.3); }
  }

  // ---------- Shoulder bag: the strap runs from the right shoulder to the left hip, where the bag hangs, a little to the back.
  let hung = null;
  const top = V(-0.07 * k, neck - 0.02, 0), hip = V(0.16 * k, waist - 0.07, 0), down = V().subVectors(hip, top).normalize(), off = (i) => (x(i) - top.x) * down.y - (y(i) - top.y) * down.x;
  const loop = slice('loop', (i) => Math.abs(off(i)) < 0.035, (i) => (x(i) - top.x) * down.x + (y(i) - top.y) * down.y, z);
  if (loop.length > 2) {
    const c = [top.distanceTo(hip) / 2, 0], turn = 40, pts = [];
    for (let i = 0; i <= turn; i++) {
      const a = (i / turn) * 2 * Math.PI, dt = Math.cos(a), dz = Math.sin(a), r = reach(loop, c, dt, dz) + 0.006;
      pts.push([top.clone().addScaledVector(down, c[0] + dt * r).add(V(0, 0, dz * r)), down.clone().multiplyScalar(dt).add(V(0, 0, dz))]);
    }
    const a = -0.35, r = reach(loop, c, Math.cos(a), Math.sin(a)), spot = top.clone().addScaledVector(down, c[0] + Math.cos(a) * r).add(V(0, -0.085 * k, Math.sin(a) * r)), face = V(Math.cos(a), 0, Math.sin(a) * 1.3).normalize();
    spot.addScaledVector(face, 0.045 * k);
    hung = spot;
    // The strap comes down to a ring at each upper corner of the bag; pts goes up the front and down the back.
    const ahead = V(-face.z, 0, face.x), ring = (s) => spot.clone().addScaledVector(ahead, s * 0.118 * k).add(V(0, 0.088 * k, 0)), above = pts.slice(2, -2).filter(([p]) => p.y > spot.y + 0.15 * k);
    // From a ring to the body it hangs free and turns gradually from the bag's side to the body's.
    const worn = drape(above, 0.007, true).slice(2, -2), free = (s, [to, o]) => Array.from({ length: 12 }, (_, i) => [ring(s).lerp(to, i / 12), face.clone().lerp(o, i / 12).normalize()]);
    // Pulled tight, it has no corner where it meets the body: each end is evened out over half a metre, then goes round the belly.
    const tight = (end) => {
      for (let n = 0; n < 40; n++) end = soften(end);
      const last = end.length - 1, deep = end.map((q, i) => { const d = i && i < last ? sunk(q) : 0; return d && d + 0.003; });
      return end.map(([p, o], i) => { // a push at one point eases off over the next ten
        let push = 0;
        for (let d = -10; d <= 10; d++) push = Math.max(push, (deep[i + d] ?? 0) * Math.cos((d / 20) * Math.PI) ** 2);
        return [p.clone().addScaledVector(o, push * Math.min(1, i / 4, (last - i) / 4)), o];
      });
    };
    const half = worn.length >> 1, long = Math.min(28, half), whole = [...tight([...free(1, worn[0]), ...worn.slice(0, long)]), ...worn.slice(long, -long), ...tight([...free(-1, worn[worn.length - 1]), ...worn.slice(-long).reverse()]).reverse()];
    strap(soften(whole).map(([p, o]) => [p, o, 0.036 * k]), 0.003, BAG, STRAP, 'Bip01_Spine');
    if (detail === 2) for (const e of [1, -1]) box(ring(e).add(V(0, 0.004 * k, 0)), face, V(0, 1, 0), [0.044 * k, 0.014 * k, 0.012 * k], BAG, METAL, rigid('Bip01_Spine'), 0.5);
    /** Filled canvas: it sags at the foot and bulges in front. Its uv unrolls it: metres from the middle of its front. */
    const satchel = (m, [w, h, d], made) => grid([3, 6, 9][detail], [8, 20, 28][detail], (r, q) => {
      const pow = (x, e) => Math.sign(x) * Math.abs(x) ** e, a = r * Math.PI, b = (q + 0.25) * 2 * Math.PI, hoop = Math.max(0, Math.sin(a)) ** 0.3, y = pow(Math.cos(a), 0.4), x = hoop * pow(Math.cos(b), 0.35), z = hoop * pow(Math.sin(b), 0.5);
      const low = (1 - y) / 2, px = x * (w / 2) * (1 - 0.05 * low), py = y * (h / 2) - 0.012 * k * low * (1 - x * x), pz = z * (d / 2) * (0.72 + 0.4 * low * (1 - 0.4 * x * x));
      return [m.clone().addScaledVector(ahead, px).addScaledVector(face, pz).add(V(0, py, 0)), 0.5 + 0.5 * (px / k + Math.sign(px) * (1 - Math.max(-1, z)) * 0.03 * (Math.abs(x) > 0.5 ? 1 : 0)), 0.5 + (0.25 * y * h) / k];
    }, false, rigid('Bip01_Spine'), BAG, made);
    satchel(spot, [0.27 * k, 0.2 * k, 0.085 * k], SATCHEL);
    if (detail) satchel(spot.clone().addScaledVector(face, 0.006 * k).add(V(0, 0.032 * k, 0)), [0.278 * k, 0.142 * k, 0.092 * k], FLAP);
  }

  // ---------- The straps of a helmet: one from before the ears round under the jaw, taut; one from behind each ear down to it.
  const WIDTH = 0.013, chin = () => {
    const head = at('Bip01_Head')[0], T = shape.index.array, on = Array.from({ length: shape.position.count }, (_, i) => {
      let much = 0;
      for (let e = 0; e < 4; e++) if (shape.joint.array[i * 4 + e] === head) much += shape.weight.getComponent(i, e);
      return much > 0.5 && U.getX(i) > 0.6667 && U.getY(i) < 0.5; // the skin of the head: no collar, no hair
    });
    const from = V(0, helmet.y + 0.006, helmet.z + 0.03), down = V(0, helmet.y - 0.165, helmet.z + 0.064).sub(from).normalize(), ahead = V(0, -down.z, down.y).negate();
    /** Where the head is cut by the plane that lies `off` ahead of the strap: its outline, as [x, m below from]. */
    const cut = (off) => {
      const pts = [], far = (i) => (P[i * 3 + 1] - from.y) * ahead.y + (P[i * 3 + 2] - from.z) * ahead.z - off, low = (i) => (P[i * 3 + 1] - from.y) * down.y + (P[i * 3 + 2] - from.z) * down.z;
      for (let t = 0; t < T.length; t += 3) for (let e = 0; e < 3; e++) {
        const i = T[t + e], j = T[t + ((e + 1) % 3)], a = far(i), b = far(j);
        if (!on[i] || !on[j] || a * b > 0 || a === b) continue;
        const f = a / (a - b), l = low(i) * (1 - f) + low(j) * f;
        if (l > -0.03 && l < 0.22) pts.push([P[i * 3] * (1 - f) + P[j * 3] * f, l]);
      }
      return outline(pts);
    };
    const hulls = [cut(-WIDTH / 2), cut(WIDTH / 2)], STEPS = 32, centre = [0, 0.03];
    const loop = Array.from({ length: STEPS + 1 }, (_, i) => {
      const a = -0.35 + (i / STEPS) * (Math.PI + 0.7), x = Math.cos(a), y = Math.sin(a);
      const [p, q] = hulls.map((hull, k) => { const r = reach(hull, centre, x, y) + 0.0012; return V(x * r, 0, 0).add(from).addScaledVector(down, centre[1] + y * r).addScaledVector(ahead, (k - 0.5) * WIDTH); });
      return [p.clone().lerp(q, 0.5), q.sub(p)];
    });
    const path = loop.map(([p, across], i) => { // the way out: square to the strap and to its width
      const o = V().subVectors(loop[Math.min(STEPS, i + 1)][0], loop[Math.max(0, i - 1)][0]).cross(across).normalize();
      return [p, o.dot(p.clone().sub(from).addScaledVector(down, -centre[1])) < 0 ? o.negate() : o];
    });
    const rear = [1, -1].map((s) => {
      const [end, out_] = path.reduce((best, q) => (q[0].x * s > 0 && Math.abs(q[0].y - helmet.y + 0.078) < Math.abs(best[0].y - helmet.y + 0.078) ? q : best), [V(0, 9, 0)]);
      let wide = 0;
      const y = helmet.y - 0.01, z = helmet.z - 0.045;
      for (let i = 0; i < on.length; i++) if (on[i] && Math.abs(P[i * 3 + 1] - y) < 0.012 && Math.abs(P[i * 3 + 2] - z) < 0.012) wide = Math.max(wide, P[i * 3] * s);
      const top = V(s * (wide + 0.002), y + 0.012, z);
      return Array.from({ length: 7 }, (_, i) => [top.clone().lerp(end, i / 6), V(s, 0, 0).lerp(out_, i / 6).normalize()]);
    });
    return { path, rear };
  };
  if (helmet && detail && !child) {
    const { path, rear } = shape.chin ??= chin(), bind = rigid('Bip01_Head'); // the same for every level of a person
    for (const points of [path, ...rear]) band(points, WIDTH, 0.0018, CHIN, WEBBING, bind);
    if (detail === 2) for (const points of rear) { const [end, out_] = points[6]; box(end.clone().addScaledVector(out_, 0.002), out_, V(0, 1, 0), [0.019, 0.016, 0.006], CHIN, GLASS, bind, 0.5); }
  }

  // ---------- Hanging from a hand or standing in it: measured from the grip, always upright (see kitPlace).
  const left = rigid('Bip01_L_Hand'), right = rigid('Bip01_R_Hand');
  const sheet = (r) => { const t = Math.min(1, r * 1.0); return [0.045 + 0.02 * Math.sin(t * Math.PI), 0.165 + 0.012 * t]; };
  const corner = (q) => { const a = q * 2 * Math.PI, p = 0.3; return [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** p, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** p]; };
  grid(detail + 2, 8 + detail * 4, (r, q) => { const [d, w] = sheet(r), [a, b] = corner(q), close = r === 1 ? 0.55 : 1; return [V(a * d * close, -0.21 - r * 0.35, b * w), 0.5 + b * w * 0.9, 0.9 - r * 0.35]; }, true, left, TOTE, CLOTH);
  if (detail) for (const s of [-1, 1]) band(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [V(s * (0.04 - 0.032 * Math.sin(a)), -0.23 + Math.sin(a) * 0.235, Math.cos(a) * 0.075), V(s, 0, 0)]; }), 0.022, 0.003, TOTE, WEBBING, left);

  const tip = V(0.17, 0.86, -0.22), axis = tip.clone().normalize(), e1 = V(1, 0, 0).addScaledVector(axis, -axis.x).normalize(), e2 = V().crossVectors(axis, e1);
  grid(2 + detail, 16, (r, q) => { // eight ribs, the cloth between them pulled in
    const a = q * 2 * Math.PI, rib = Math.abs(Math.sin(a * 4)), s = Math.sin(r * 1.05) / Math.sin(1.05) * 0.51 * (1 - 0.11 * rib * r), h = (Math.cos(r * 1.05) - 1) * 0.5 + 0.035 * rib * r * r;
    return [tip.clone().addScaledVector(e1, Math.cos(a) * s).addScaledVector(e2, Math.sin(a) * s).addScaledVector(axis, h), 0.5 + Math.cos(a) * s, 0.5 + Math.sin(a) * s];
  }, false, right, UMBRELLA, CANOPY);
  const rod = (from, to, thick, made) => { const l = to.clone().sub(from); grid(1, 6, (r, q) => [from.clone().addScaledVector(l, r).addScaledVector(e1, Math.cos(q * 6.2832) * thick).addScaledVector(e2, Math.sin(q * 6.2832) * thick), q, r], false, right, UMBRELLA, made); };
  rod(axis.clone().multiplyScalar(-0.1), axis.clone().multiplyScalar(0.03), 0.013, GLASS);
  if (detail) rod(axis.clone().multiplyScalar(0.02), tip.clone().addScaledVector(axis, 0.05), 0.005, METAL);

  // ---------- Where the bags are to be moved from, for whoever puts them down: the middle of each, at its foot.
  const foot = { [PACK]: V(0, mid.y - tall / 2, mid.z), [BAG]: V(0, 0, 0), [TOTE]: V(0, -0.56, 0) };
  if (hung) foot[BAG].copy(hung).add(V(0, -0.112 * k, 0));

  // ---------- Body and things in one geometry.
  const geo = new THREE.BufferGeometry(), join = (attribute, more, Type, size, normalized) => {
    const a = new Type(first * size + more.length), most = normalized ? { Int8Array: 127, Uint8Array: 255, Uint16Array: 65535 }[Type.name] : 1;
    for (let i = 0; i < first; i++) for (let c = 0; c < size; c++) a[i * size + c] = most === 1 ? attribute.getComponent(i, c) : Math.round(attribute.getComponent(i, c) * most);
    a.set(more, first * size);
    return new THREE.BufferAttribute(a, size, normalized);
  };
  geo.setAttribute('position', join(body.position, out.position, Float32Array, 3, false));
  geo.setAttribute('normal', join(body.normal, out.normal, Int8Array, 3, true));
  geo.setAttribute('uv', join(body.uv, out.uv, Uint16Array, 2, true));
  geo.setAttribute('aJoint', join(body.joint, out.joint, Uint8Array, 4, false));
  geo.setAttribute('aWeight', join(body.weight, out.weight, Uint8Array, 4, true));
  geo.setAttribute('aKit', join(new THREE.BufferAttribute(new Uint8Array(first * 2), 2), out.kit, Uint8Array, 2, false));
  for (const [name, a] of [['aWays', body._ways], ['aJaw', body._jaw]]) if (a) geo.setAttribute(name, join(a, new Int8Array((out.position.length / 3) * 4), Int8Array, 4, true)); // see face.js
  geo.setIndex([...body.index.array, ...out.index]);
  geo.userData.foot = foot;
  return geo;
}

/** For the vertex shader. Needs scanBone, aDye.z (bits: what this person carries) and position. kitPlace and kitNormal get the point and the normal before the pose, which face.js may have moved. */
export const KIT_VERTEX = /* glsl */`
attribute vec2 aKit;
uniform vec3 uGripL, uGripR, uFoot[3];
bool kitAway() { return aKit.x > 0.5 && ((int(aDye.z + 0.5) >> int(aKit.x - 0.5)) & 1) == 0; }
bool kitDown() { return aKit.x > 1.5 && aKit.x < 4.5 && ((int(aDye.z + 0.5) >> 5) & 1) == 1; }
// Beside the left shin, narrow side forward. Straps shrink into the bag, but for a loop that sticks out of the top of a shoulder bag.
vec3 kitStand() {
  vec3 p = position - uFoot[int(aKit.x - 1.5)];
  if (aKit.y > 7.5 && aKit.y < 9.5) p = aKit.x < 2.5 ? vec3(0.0, 0.2, 0.0) : vec3(p.x * 0.15, 0.1 + 0.16 * p.y, p.z * 0.4);
  if (aKit.x < 2.5) p = vec3(-p.z, p.y, p.x);
  return p + vec3(0.29, 0.0, 0.27);
}
vec3 kitPlace(mat4 pose, vec3 at) { return kitDown() ? kitStand() : aKit.x < 3.5 || aKit.x > 9.5 ? (pose * vec4(at, 1.0)).xyz : (pose * vec4(aKit.x < 4.5 ? uGripL : uGripR, 1.0)).xyz + position; }
vec3 kitNormal(mat4 pose, vec3 n) { return kitDown() ? (aKit.x < 2.5 ? vec3(-n.z, n.y, n.x) : n) : aKit.x < 3.5 || aKit.x > 9.5 ? mat3(pose) * n : n; }
`;
const dark = 'vec3(0.022, 0.022, 0.025)';
/** For the fragment shader: colour and roughness of the things. vKit: aKit, then the colour of the bag; vCarry: the seed. photo: denim. */
export const KIT_FRAGMENT = /* glsl */`
varying vec2 vKit; varying vec3 vBag; varying float vUmbrella;
void kitLook(vec2 uv, vec2 px, vec2 py, out vec3 colour, out float rough, out vec2 tilt, out float glow) {
  colour = vBag + 0.016; rough = 0.9; tilt = vec2(0.0); glow = 0.0;
  float made = vKit.y > 9.5 ? 1.0 : vKit.y > 7.5 ? (vKit.x < 2.5 ? 3.0 : 2.0) : vKit.y; // 2: the strap of a shoulder bag
  float across = 0.0, fine = 0.0;
  if (vKit.y > 7.5 && vKit.y < 9.5) { across = (uv.x - 1.0) * 10.0; fine = 1.0 - smoothstep(0.0008, 0.003, abs(px.y) + abs(py.y)); uv.x = 1.0 + across * 0.028; px.x *= 0.28; py.x *= 0.28; }
  if (vKit.y > 11.5) { // a satchel of canvas; tabs of leather hold the flap
    bool flap = vKit.y > 12.5;
    vec2 at = uv - 1.0; float w = max(length(px) + length(py), 0.0006), seed = fract(vBag.r * 91.0 + vBag.b * 57.0), near = 1.0 - smoothstep(0.0008, 0.0025, w);
    Photo p = denimLoose(uv * 1.7, px * 1.7, py * 1.7);
    colour *= mix(1.0, dot(p.tint, vec3(0.333)), 0.5 * photoOn); tilt = p.tilt * photoOn * 0.5; rough = 0.8;
    colour *= 1.0 + near * 0.16 * sin(at.x * 3900.0) * sin(at.y * 3900.0); // the weave
    vec2 f1 = vec2(13.0 * sign(at.x), 52.0); // folds hang between the corners
    float a1 = dot(at, f1) + 1.6 * sin(at.x * 24.0 + seed * 6.0), deep_ = 0.5 + 0.5 * sin(at.y * 23.0 + at.x * 9.0 + seed * 9.0);
    colour *= 1.0 + 0.2 * deep_ * sin(a1) + 0.08 * sin(at.x * 47.0 + 2.0 * sin(at.y * 31.0)); tilt += 0.009 * deep_ * cos(a1) * f1;
    vec2 half_ = flap ? vec2(0.136, 0.069) : vec2(0.131, 0.098), q = abs(at) - half_ + 0.022;
    float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.022; // from the edge of its front
    vec3 hide = mix(vec3(0.13, 0.062, 0.03), vec3(0.022, 0.02, 0.019), step(0.45, seed));
    colour = mix(colour, colour * 0.6, smoothstep(-0.009 - w, -0.009, sd)); // bound edges, with a seam
    colour += (vBag * 0.5 + 0.04) * near * step(0.45, fract((abs(q.x) > abs(q.y) ? at.y : at.x) * 160.0)) * (1.0 - smoothstep(0.0005, 0.0012, abs(sd + 0.0125)));
    if (!flap) colour *= 1.0 - 0.6 * smoothstep(-0.085, -0.036, at.y); // in the shade of the flap
    vec2 tab = abs(vec2(abs(at.x) - 0.068, at.y + (flap ? 0.03 : -0.02))) - vec2(0.0105, flap ? 0.04 : 0.075);
    float strip = max(tab.x, tab.y);
    colour = mix(colour, colour * 0.5, 0.8 * (1.0 - smoothstep(0.0, 0.004 + w, strip)));
    colour = mix(colour, hide * (0.85 + 0.3 * near * step(0.45, fract(at.y * 200.0)) * (1.0 - smoothstep(0.0004, 0.001, abs(tab.x + 0.0025)))), 1.0 - smoothstep(0.0, w, strip));
    if (flap) { // its buckle
      vec2 b = abs(vec2(abs(at.x) - 0.068, at.y + 0.048)) - vec2(0.0125, 0.0075); float frame = abs(max(b.x, b.y)) - 0.0012, on = (1.0 - smoothstep(0.0, w, frame)) * min(1.0, 0.0035 / w);
      colour = mix(colour, vec3(0.27, 0.235, 0.17), on); rough = mix(rough, 0.35, on);
    }
  } else if (vKit.y > 9.5) {
    Photo p = denimLoose(uv * 1.7, px * 1.7, py * 1.7);
    vec2 at = uv - 1.0; float w = max(length(px) + length(py), 0.0006), seed = vBag.r * 91.0 + vBag.b * 57.0;
    colour *= mix(1.0, dot(p.tint, vec3(0.333)), 0.5 * photoOn); tilt = p.tilt * photoOn * 0.5; rough = 0.7;
    // Folds: across where it hangs, slanting from the upper corners.
    vec2 f1 = vec2(9.0 * sign(at.x), 41.0), f2 = vec2(-23.0 * sign(at.x), 30.0);
    float warp = 1.3 * sin(at.x * 21.0 + seed) + sin(at.y * 17.0 - seed), a1 = dot(at, f1) + warp, a2 = dot(at, f2) - warp + 2.0, deep_ = 0.5 + 0.5 * sin(at.y * 11.0 + at.x * 6.0 + seed);
    float fold = deep_ * sin(a1) + (1.0 - deep_) * sin(a2);
    colour *= 1.0 + 0.2 * fold; tilt += 0.012 * (deep_ * cos(a1) * f1 + (1.0 - deep_) * cos(a2) * f2);
    bool pocket = vKit.y > 10.5;
    vec2 half_ = pocket ? vec2(0.1, 0.1) : vec2(0.13, 0.222), q = abs(at) - half_ + 0.045;
    float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.045;
    // Piping along the front, a row of stitches beside it.
    float pipe = 1.0 - smoothstep(0.0022, 0.0022 + w, abs(sd));
    colour = mix(colour, colour * 0.45, 0.8 * (1.0 - smoothstep(0.002, 0.006 + w, abs(sd)))); colour = mix(colour, vBag * 0.9 + 0.035, pipe);
    // A zip: round the lid of the sack, straight over the pocket. Tape, then teeth, then a puller.
    float zip = pocket ? max(abs(at.y - 0.062), abs(at.x) - 0.082) : max(abs(sd - 0.026), -at.y - 0.03), teeth = pocket ? at.x : at.y + at.x;
    colour = mix(colour, vec3(0.02), 1.0 - smoothstep(0.0055, 0.0055 + w, zip));
    colour = mix(colour, vec3(0.13), (1.0 - smoothstep(0.0014, 0.0014 + w, zip)) * mix(0.6, step(0.5, fract(teeth * 330.0)), 1.0 - smoothstep(0.0006, 0.0016, w)));
    vec2 pull = pocket ? at - vec2(0.07, 0.048) : vec2(1.0);
    colour = mix(colour, vec3(0.1), 1.0 - smoothstep(0.0, w, max(abs(pull.x) - 0.0035, abs(pull.y) - 0.014)));
    if (!pocket) {
      if (fract(seed) < 0.6) colour = mix(colour, mix(colour * 0.55, vec3(0.03, 0.028, 0.026), 0.4), 1.0 - smoothstep(-0.165, -0.165 + w, at.y)); // a tougher base
      vec2 tab = abs(at - vec2(0.0, 0.135)) - vec2(0.022, 0.011); // a leather patch
      colour = mix(colour, vec3(0.16, 0.085, 0.04), 1.0 - smoothstep(0.0, w, max(tab.x, tab.y)));
      colour *= 1.0 - 0.4 * (1.0 - smoothstep(0.0, 0.03, abs(at.y + 0.092) - 0.115)) * step(abs(at.x), 0.13) * smoothstep(0.1, 0.12, abs(at.x)); // in the shade of the pocket
    }
  } else if (made < 1.5 || (made > 2.5 && made < 3.5)) {
    if (made > 2.5) colour = vKit.x > 9.5 ? ${dark} : vKit.x > 3.5 ? vBag * 0.8 : mix(vBag * 0.35, ${dark}, 0.6);
    Photo p = denimLoose(uv, px, py);
    colour *= mix(1.0, dot(p.tint, vec3(0.333)), 0.6 * photoOn); tilt = p.tilt * photoOn * (vKit.x > 3.5 ? 0.3 : 0.8);
    if (vKit.y > 7.5) {
      float edge = abs(across), seams = fine * step(0.45, fract(uv.y * 160.0));
      colour = mix(vBag * 0.45, vec3(0.045, 0.045, 0.05), 0.65) * mix(1.0, dot(p.tint, vec3(0.333)), 0.7 * photoOn);
      if (vKit.y < 8.5) { // mesh over foam, bound along the edges, with webbing sewn down the middle
        float bound = smoothstep(0.74, 0.8, edge), web = 1.0 - smoothstep(0.34, 0.39, edge);
        colour *= mix(mix(1.15, 0.85, web), 0.75, bound);
        colour *= 1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.05, abs(edge - 0.77))) - 0.35 * (1.0 - smoothstep(0.0, 0.05, abs(edge - 0.37))); // where they meet
        colour += 0.09 * seams * (1.0 - smoothstep(0.015, 0.035, abs(edge - 0.68)));
        rough = mix(0.95, 0.6, max(bound, web));
      } else { colour *= 0.85 + 0.3 * fine * (0.5 + 0.5 * sin(across * 14.0)); rough = 0.6; }
    }
  } else if (made < 2.5) {
    // Broad webbing, woven in ribs, with a darker stripe along each edge.
    Photo p = denimLoose(uv, px, py);
    float edge = abs(across), rib = 0.5 + 0.5 * sin(uv.y * 2600.0 + 3.0 * edge);
    colour = mix(vBag * 0.55, vec3(0.04, 0.038, 0.036), 0.55); tilt = p.tilt * photoOn * 0.8; rough = 0.85;
    colour *= 0.86 + 0.28 * fine * rib + 0.1 * sin(uv.y * 23.0);
    colour *= 1.0 - 0.3 * (1.0 - smoothstep(0.05, 0.1, abs(edge - 0.62))) - 0.55 * smoothstep(0.84, 1.0, edge);
  } else if (made < 4.5) { colour = vec3(0.5, 0.48, 0.44); rough = 0.35; }
  else if (made < 5.5) { colour = vec3(0.012); rough = 0.25; }
  else if (made < 6.5) { // a list of messages on a pale screen
    float line = step(0.35, fract(uv.y * 9.0)) * step(0.12, uv.x) * step(uv.x, 0.45 + 0.4 * fract(sin(floor(uv.y * 9.0) * 12.9) * 43758.5));
    colour = mix(vec3(0.62, 0.68, 0.74), vec3(0.2, 0.3, 0.42), line * 0.7); rough = 0.12; glow = 0.55;
  } else {
    rough = 0.45;
    float i = floor(vUmbrella * 7.0);
    colour = i < 3.0 ? vec3(0.02, 0.02, 0.024) : i < 4.0 ? vec3(0.03, 0.045, 0.1) : i < 5.0 ? vec3(0.16, 0.02, 0.03) : i < 6.0 ? vec3(0.13, 0.15, 0.16) : vec3(0.06, 0.12, 0.09);
    // Eight panels: a seam over each rib, the cloth sagging between them; below, the thin steel ribs.
    vec2 at = uv - 1.0; float far = length(at), a = atan(at.y, at.x) * 1.27324, side = a - floor(a + 0.5), seam = abs(side) * far * 0.3927, w = max(length(px) + length(py), 0.002);
    float line = 1.0 - smoothstep(0.0015, 0.0015 + w, seam);
    colour *= mix(0.72 + 0.56 * abs(side) * 2.0, 1.0, 0.35);
    if (gl_FrontFacing) colour *= 1.0 - 0.45 * line;
    else { colour = mix(colour * 0.7, vec3(0.3), line * 0.8); }
  }
}
`;
