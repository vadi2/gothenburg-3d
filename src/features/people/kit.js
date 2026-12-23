// What the photographed people carry (Cinematic, see scanned.js): phone, backpack, shoulder bag, tote bag, umbrella.
// Everything is part of the person's own geometry, so it costs no extra draw call. Whoever does not carry a thing has it
// folded into one point by the vertex shader. Straps are laid over each body in its rest pose, taut like a real strap
// (a convex outline of the slice they lie in), and move with the skin below them.
//
// aKit: x = which thing (0: the body itself), y = what it is made of.
export const PHONE = 1, PACK = 2, BAG = 3, TOTE = 4, UMBRELLA = 5;
const CLOTH = 1, LEATHER = 2, WEBBING = 3, METAL = 4, GLASS = 5, SCREEN = 6, CANOPY = 7, STRAP = 8;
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
export function withKit(THREE, body, shape, at, { child, detail }) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), out = { position: [], normal: [], uv: [], joint: [], weight: [], kit: [], index: [] };
  const P = Float32Array.from({ length: shape.position.count * 3 }, (_, i) => shape.position.getComponent((i / 3) | 0, i % 3)), U = shape.uv, height = (name) => at(name)[1].elements[13];
  const neck = height('Bip01_Neck'), waist = height('Bip01_Spine'), k = child ? 0.8 : 1, wide = 0.25 * (child ? 0.82 : 1);
  const torso = []; // no arms, no hair
  for (let i = 0; i < shape.position.count; i++) if (Math.abs(P[i * 3]) < wide && U.getX(i) < 0.6667 && P[i * 3 + 1] > waist - 0.2 && P[i * 3 + 1] < neck + 0.05) torso.push(i);
  const rigid = (name) => () => [[at(name)[0], 0, 0, 0], [255, 0, 0, 0]];
  const skin = (p) => { // moves like the spot of the body below it
    let best = 1e9, n = 0;
    for (const i of torso) { const d = (P[i * 3] - p.x) ** 2 + (P[i * 3 + 1] - p.y) ** 2 + (P[i * 3 + 2] - p.z) ** 2; if (d < best) { best = d; n = i; } }
    const j = shape.joint.array, w = shape.weight;
    return [[j[n * 4], j[n * 4 + 1], j[n * 4 + 2], j[n * 4 + 3]], [w.getX(n), w.getY(n), w.getZ(n), w.getW(n)].map((v) => Math.round(v * 255))];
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
      const q = across.cross(along); if (turn) q.negate();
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
  const soften = (pts) => { for (let n = 0; n < 2; n++) pts = pts.map(([p, o], i) => (i && i < pts.length - 1 ? [p.clone().multiplyScalar(2).add(pts[i - 1][0]).add(pts[i + 1][0]).divideScalar(4), o.clone().add(pts[i - 1][1]).add(pts[i + 1][1]).normalize()] : [p, o])); return pts; };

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
  box(mid, V(0, 0.05, -1), V(0, 1, 0), [0.29 * k, tall, deep], PACK, CLOTH, rigid('Bip01_Spine2'), 0.42);
  box(V(0, mid.y - tall * 0.2, mid.z - deep * 0.46), V(0, 0.08, -1), V(0, 1, 0), [0.23 * k, tall * 0.46, 0.07 * k], PACK, CLOTH, rigid('Bip01_Spine2'), 0.4);
  if (detail === 2) band(soften(Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI; return [V(Math.cos(a) * 0.045, mid.y + tall * 0.47 + Math.sin(a) * 0.045, mid.z + deep * 0.3), V(Math.cos(a), Math.sin(a), 0)]; })), 0.02, 0.005, PACK, WEBBING, rigid('Bip01_Spine2'));
  const slice = (near, a, b) => outline(torso.filter(near).map((i) => [a(i), b(i)]));
  const x = (i) => P[i * 3], y = (i) => P[i * 3 + 1], z = (i) => P[i * 3 + 2], arc = 13;
  const belt = slice((i) => Math.abs(y(i) - low) < 0.045, x, z);
  for (const side of [1, -1]) {
    const sx = side * 0.098 * k, chest = slice((i) => Math.abs(x(i) - sx) < 0.035 && y(i) > low - 0.05, z, y);
    if (chest.length < 3 || belt.length < 3) continue;
    const c = [-0.01, (low + neck) / 2 - 0.03], pts = [];
    for (let i = 0; i <= arc; i++) { // from behind, over the top, to the front
      const a = Math.PI * (0.86 - (i / arc) * 1.08), dz = Math.cos(a), dy = Math.sin(a), r = reach(chest, c, dz, dy);
      const py = c[1] + dy * r; if (py < low + 0.05 && i > arc / 2) break;
      pts.push([V(sx * (1 + 0.12 * (i / arc)), py + dy * 0.007, c[0] + dz * (r + 0.007)), V(0, dy, dz)]);
    }
    for (let i = 0; i <= 8; i++) { // round the side
      const a = 0.95 - (i / 8) * 2.05, dx = side * Math.cos(a), dz = Math.sin(a), r = reach(belt, [0, 0], dx, dz) + 0.007;
      pts.push([V(dx * r, low - 0.02 - 0.05 * (i / 8), dz * r), V(dx, 0, dz)]);
    }
    band(soften(pts), 0.048 * k, 0.009, PACK, STRAP, skin);
  }

  // ---------- Shoulder bag: the strap runs from the right shoulder to the left hip, where the bag hangs, a little to the back.
  let hung = null;
  const top = V(-0.07 * k, neck - 0.02, 0), hip = V(0.16 * k, waist - 0.07, 0), down = V().subVectors(hip, top).normalize(), off = (i) => (x(i) - top.x) * down.y - (y(i) - top.y) * down.x;
  const loop = slice((i) => Math.abs(off(i)) < 0.035, (i) => (x(i) - top.x) * down.x + (y(i) - top.y) * down.y, z);
  if (loop.length > 2) {
    const c = [top.distanceTo(hip) / 2, 0], turn = 40, pts = [];
    for (let i = 0; i <= turn; i++) {
      const a = (i / turn) * 2 * Math.PI, dt = Math.cos(a), dz = Math.sin(a), r = reach(loop, c, dt, dz) + 0.006;
      pts.push([top.clone().addScaledVector(down, c[0] + dt * r).add(V(0, 0, dz * r)), down.clone().multiplyScalar(dt).add(V(0, 0, dz))]);
    }
    band(pts, 0.026 * k, 0.004, BAG, STRAP, skin);
    const a = -0.35, r = reach(loop, c, Math.cos(a), Math.sin(a)), spot = top.clone().addScaledVector(down, c[0] + Math.cos(a) * r).add(V(0, -0.085 * k, Math.sin(a) * r)), face = V(Math.cos(a), 0, Math.sin(a) * 1.3).normalize();
    spot.addScaledVector(face, 0.045 * k);
    hung = spot;
    box(spot, face, V(0, 1, 0), [0.25 * k, 0.19 * k, 0.075 * k], BAG, LEATHER, rigid('Bip01_Spine'), 0.3);
    if (detail) box(spot.clone().addScaledVector(face, 0.012).add(V(0, 0.042 * k, 0)), face, V(0, 1, 0), [0.257 * k, 0.12 * k, 0.07 * k], BAG, LEATHER, rigid('Bip01_Spine'), 0.24);
    if (detail === 2) box(spot.clone().addScaledVector(face, 0.05 * k).add(V(0, -0.012 * k, 0)), face, V(0, 1, 0), [0.028, 0.02, 0.008], BAG, METAL, rigid('Bip01_Spine'), 0.3);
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
  if (hung) foot[BAG].copy(hung).add(V(0, -0.095 * k, 0));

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
  geo.setIndex([...body.index.array, ...out.index]);
  geo.userData.foot = foot;
  return geo;
}

/** For the vertex shader. Needs scanBone, aDye.z (bits: what this person carries) and position. */
export const KIT_VERTEX = /* glsl */`
attribute vec2 aKit;
uniform vec3 uGripL, uGripR, uFoot[3];
bool kitAway() { return aKit.x > 0.5 && ((int(aDye.z + 0.5) >> int(aKit.x - 0.5)) & 1) == 0; }
bool kitDown() { return aKit.x > 1.5 && aKit.x < 4.5 && ((int(aDye.z + 0.5) >> 5) & 1) == 1; }
// Beside the left shin, narrow side forward. Straps shrink into the bag, but for a loop that sticks out of the top of a shoulder bag.
vec3 kitStand() {
  vec3 p = position - uFoot[int(aKit.x - 1.5)];
  if (aKit.y > 7.5) p = aKit.x < 2.5 ? vec3(0.0, 0.2, 0.0) : vec3(p.x * 0.15, 0.1 + 0.16 * p.y, p.z * 0.4);
  if (aKit.x < 2.5) p = vec3(-p.z, p.y, p.x);
  return p + vec3(0.29, 0.0, 0.27);
}
vec3 kitPlace(mat4 pose) { return kitDown() ? kitStand() : aKit.x < 3.5 ? (pose * vec4(position, 1.0)).xyz : (pose * vec4(aKit.x < 4.5 ? uGripL : uGripR, 1.0)).xyz + position; }
vec3 kitNormal(mat4 pose) { return kitDown() ? (aKit.x < 2.5 ? vec3(-normal.z, normal.y, normal.x) : normal) : aKit.x < 3.5 ? mat3(pose) * normal : normal; }
`;
const dark = 'vec3(0.022, 0.022, 0.025)';
/** For the fragment shader: colour and roughness of the things. vKit: aKit, then the colour of the bag; vCarry: the seed. photo: denim and leather. */
export const KIT_FRAGMENT = /* glsl */`
varying vec2 vKit; varying vec3 vBag; varying float vUmbrella;
void kitLook(vec2 uv, vec2 px, vec2 py, out vec3 colour, out float rough, out vec2 tilt, out float glow) {
  colour = vBag; rough = 0.9; tilt = vec2(0.0); glow = 0.0;
  float made = vKit.y > 7.5 ? (vKit.x < 2.5 ? 3.0 : 2.0) : vKit.y; // a strap: webbing or leather
  if (made < 1.5 || (made > 2.5 && made < 3.5)) {
    if (made > 2.5) colour = vKit.x > 3.5 ? vBag * 0.8 : mix(vBag * 0.35, ${dark}, 0.6);
    Photo p = denimLoose(uv, px, py);
    colour *= mix(1.0, dot(p.tint, vec3(0.333)), 0.6 * photoOn); tilt = p.tilt * photoOn * (vKit.x > 3.5 ? 0.3 : 0.8);
  } else if (made < 2.5) {
    rough = 0.52;
    Photo p = leather(uv, px, py);
    colour *= mix(1.0, dot(p.tint, vec3(0.333)), 0.8 * photoOn); tilt = p.tilt * photoOn * 0.8;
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
