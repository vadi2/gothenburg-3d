// What stands on Plikta, the playground in Slottsskogen rebuilt in 2025, as plain geometry: front towards +z, origin on the ground.
// Read off photos (looked at only): a whale of blue planks about 15 m long, small houses with pale green roofs, a row of green swings, a mast
// with ropes and baskets, a hut of brown slats on steel posts, green stalks to climb. Lengths follow the outline on the map; heights are estimated.
import { box, cyl } from '../features/street-models.js';

const DEEP = 0.55, TAU = Math.PI * 2;
const BLUES = ['#8197ae', '#788fa7', '#8a9fb4', '#728aa3', '#7d94ac'], BELLY = ['#566f89', '#4f6882', '#5d7690'], REDS = ['#6e2a26', '#7c332d', '#62241f'], LIP = '#c4c0b2', HOLD = '#c9a92e', BLACK = '#1f2224';
const STEEL = '#9aa1a4', IRON = '#1e2123', RUBBER = '#26282a', ROPE = '#a8987a', CORD = '#33393f', MINT = '#b4c6ab', MINT_ROOF = '#b3c8a6', CREAM = '#dcdcd2', GREEN = '#24493a', LEAF = ['#3f8a3a', '#357c33', '#4a9840'], SEAT = '#8fb68c', PINE = '#a9804f';
const SLATS = ['#7a5438', '#6d4a31', '#865e40'], ZINC = '#8b9398', STAKE = ['#8a7a62', '#9a8a70', '#7b6d58'], GRANITE = ['#8b857c', '#7f7a73', '#969088'], STONE = ['#9b9186', '#a89d92', '#8c847b'];
/** The colours that are painted or oiled boards: the photo of wood grain goes over them. */
export const BOARDS = new Map([...BLUES, ...BELLY, ...REDS, MINT, CREAM, SEAT].map((c) => [c, 'painted']).concat([...SLATS, ...STAKE, PINE].map((c) => [c, 'bare'])));

const luckOf = (i, k = 0) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const mix = (a, b, t) => a + (b - a) * t, pick = (list, l) => list[Math.floor(l * 0.999 * list.length)];

function limb(T, a, b, r, n = 6, r1 = r) {
  const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), l = d.length();
  return new T.CylinderGeometry(r1, r, l, n, 1).translate(0, l / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.divideScalar(l))).translate(...a);
}
/** A board from a to b: w wide, d thick; `flat` turns with it. */
function board(T, a, b, w, d) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), o = new T.Object3D();
  o.position.copy(A).add(B).multiplyScalar(0.5); o.lookAt(B); o.updateMatrix();
  return new T.BoxGeometry(w, d, A.distanceTo(B)).applyMatrix4(o.matrix);
}
/** A surface through rows of points, [row][column] = [x, y, z]; smooth along the rows. u across, v metres along. */
function sheet(T, rows, flip = false) {
  const g = new T.BufferGeometry(), n = rows[0].length, p = [], uv = [], ix = [];
  let run = 0;
  rows.forEach((row, i) => {
    if (i) run += Math.hypot(...row[0].map((v, k) => v - rows[i - 1][0][k]));
    row.forEach((q, j) => { p.push(...q); uv.push(j / (n - 1), run); });
    if (i) for (let j = 0; j + 1 < n; j++) { const a = (i - 1) * n + j, b = a + 1, c = a + n, d = c + 1; ix.push(...(flip ? [a, b, c, b, d, c] : [a, c, b, b, c, d])); }
  });
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

// ---- the whale. +z = its head. Along it: half the width, the back, the belly.
const HULL = [[-5.2, 0.2, 1.86, 1.52], [-4.4, 0.42, 1.95, 1.3], [-3.4, 0.78, 2.12, 0.85], [-2.2, 1.15, 2.32, 0.42], [-0.8, 1.48, 2.52, 0.12], [0.8, 1.66, 2.63, 0.02], [2.4, 1.66, 2.6, 0], [3.8, 1.56, 2.46, 0.02], [4.8, 1.42, 2.3, 0.08], [5.5, 1.14, 2.13, 0.17], [5.88, 0.76, 2.0, 0.27], [6.05, 0.3, 1.88, 0.36]];
const CORNER = 1.9, SEAM = 1.52; // the corner of the mouth: m along, m up
function hull(z) {
  let i = 0;
  while (i < HULL.length - 2 && HULL[i + 1][0] < z) i++;
  const P = (k) => HULL[Math.max(0, Math.min(HULL.length - 1, k))], [a, b] = [P(i), P(i + 1)], t = Math.min(1, Math.max(0, (z - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map((k) => { // a curve through the points
    const m0 = (b[k] - P(i - 1)[k]) / (b[0] - P(i - 1)[0]) * (b[0] - a[0]), m1 = (P(i + 2)[k] - a[k]) / (P(i + 2)[0] - a[0]) * (b[0] - a[0]), u = t * t, v = u * t;
    return (2 * v - 3 * u + 1) * a[k] + (v - 2 * u + t) * m0 + (3 * u - 2 * v) * b[k] + (v - u) * m1;
  });
}
/** Where the mouth is cut: [upper edge, lower edge]. Behind its corner they are one line. */
const mouth = (z) => { if (z <= CORNER) return [mix(SEAM, 1.68, Math.max(0, (CORNER - z) / 7)), mix(SEAM, 1.68, Math.max(0, (CORNER - z) / 7))]; const t = (z - CORNER) / (6.05 - CORNER); return [SEAM + 0.34 * Math.sin(t * 1.7), SEAM - 1.12 * t ** 0.8 + 0.06 * t ** 4]; };
/** A point on the hull: s 0..1 over the half (upper or lower) from the right edge to the left one. `out` = m off the surface. */
function skin(z, s, upper, out = 0) {
  const [w, top, low] = hull(z), mid = (top + low) / 2, h = (top - low) / 2, y = mouth(z)[upper ? 0 : 1], e = 0.86;
  const q = Math.max(-0.98, Math.min(0.98, (y - mid) / h)), a0 = Math.asin(Math.sign(q) * Math.abs(q) ** (1 / e)), a = upper ? mix(a0, Math.PI - a0, s) : mix(a0, -Math.PI - a0, s), c = Math.cos(a), d = Math.sin(a), W = Math.max(0.03, w + out), H = h + out;
  return [Math.sign(c) * Math.abs(c) ** e * W, mid + Math.sign(d) * Math.abs(d) ** e * H, z];
}

/** A leaf of planks, for the fins: from root to tip, `side` = the direction of its width. */
function leaf(T, parts, root, tip, side, wide, planks, seed, bend) {
  const n = 9, at = (t, o, lift) => { const w = wide * (0.34 + 1.9 * t * (1 - t) ** 0.72 + 0.1 * (1 - t)) * (t > 0.96 ? 0.55 : 1); return [0, 1, 2].map((k) => mix(root[k], tip[k], t) + side[k] * (o * w + bend * wide * t * t) + (k === 1 ? lift + 0.16 * Math.sin(t * 3.1) * (1 - Math.abs(o)) : 0)); };
  for (let j = 0; j < planks; j++) {
    const a = j / planks - 0.5, b = (j + 1) / planks - 0.5, up = [], down = [], edge = [];
    for (let i = 0; i <= n; i++) { up.push([at(i / n, a, 0.02), at(i / n, b, 0.035)]); down.push([at(i / n, a, -0.03), at(i / n, b, -0.03)]); edge.push([at(i / n, b, 0.035), at(i / n, b, -0.03)]); }
    const flip = Math.sign(side[2] * (tip[0] - root[0]) - side[0] * (tip[2] - root[2])) > 0, c = pick(BLUES, luckOf(seed + j, 3));
    parts.push([sheet(T, up, flip), c], [sheet(T, down, !flip), BELLY[j % 3]], [sheet(T, edge, flip), BELLY[1]]);
    if (!j) parts.push([sheet(T, up.map((u, i) => [u[0], down[i][0]]), !flip), BELLY[1]]);
  }
}

/** Its planks, above or below the line of the mouth. The whale comes in four parts, each made in its own frame. */
function planks(T, upper) {
  const parts = [], from = -5.2, to = 6.05, steps = 34, zs = Array.from({ length: steps + 1 }, (_, i) => { const t = i / steps; return mix(from, to, t < 0.8 ? t * 0.93 : 0.744 + (1 - (1 - (t - 0.8) / 0.2) ** 1.6) * 0.256); });
  const many = upper ? 17 : 18;
  for (let j = 0; j < many; j++) {
    const s0 = j / many, s1 = (j + 1) / many, over = j < many / 2; // every plank lies a little over the one below it
    let i = 0, k = 0;
    while (i < steps) { // planks of 2 to 4 m, end to end
      const end = Math.min(steps, i + 6 + Math.floor(6 * luckOf(j + (upper ? 0 : 40), k++))), face = [], edge = [];
      for (let q = i; q <= end; q++) {
        const z = zs[q], hi = upper ? 0.011 : 0.022, a = skin(z, s0 + 0.0015, upper, over === upper ? hi : 0), b = skin(z, s1 - 0.0015, upper, over === upper ? 0 : hi), o = over === upper ? skin(z, s0 + 0.0015, upper, -0.02) : skin(z, s1 - 0.0015, upper, -0.02);
        face.push([a, b]); edge.push(over === upper ? [o, a] : [b, o]);
      }
      const l = luckOf(j * 7 + k, upper ? 1 : 2), under = !upper && Math.abs((j + 0.5) / many - 0.5) < 0.3;
      parts.push([sheet(T, face, upper), under ? pick(BELLY, l) : pick(BLUES, l)], [sheet(T, edge, upper), upper ? BLUES[3] : BELLY[0]]);
      i = end;
    }
  }
  // Inside it is dark red.
  const hall = zs.filter((z) => z > -1.4);
  for (let j = 0; j < 8; j++) parts.push([sheet(T, hall.map((z) => [skin(z, j / 8, upper, -0.07), skin(z, (j + 1) / 8, upper, -0.07)]), !upper), pick(REDS, luckOf(j, upper ? 5 : 6))]);
  // The cut edges of the jaws, painted pale below and blue above.
  for (const s of [0, 1]) { const lip = zs.filter((z) => z > CORNER - 0.1); parts.push([sheet(T, lip.map((z) => [skin(z, s, upper, 0.03), skin(z, s, upper, -0.075)]), (s === 1) !== upper), upper ? BLUES[3] : LIP]); }
  return parts;
}
function jaws(T) {
  const parts = [], back = Array.from({ length: 13 }, (_, i) => skin(-1.35, i / 12, true, -0.07)), base = Array.from({ length: 13 }, (_, i) => skin(-1.35, i / 12, false, -0.07));
  parts.push([sheet(T, [back, base]), REDS[2]]);
  // Baleen: black ropes from the upper jaw to the lower, all round the mouth.
  for (const s of [0, 1]) for (let i = 0; i < 24; i++) {
    const z = CORNER + 0.45 + 3.62 * Math.sin(((i + 0.4) / 24) * 1.57) , [lx] = [0.06 * (luckOf(i, s + 8) - 0.5)], a = skin(z, s, true, -0.05), b = skin(Math.min(6.03, z + lx), s, false, -0.05);
    parts.push([limb(T, a, b, 0.014, 4), BLACK]);
  }
  parts.push([limb(T, [0.25, 0.1, 4.7], [0.25, 2.25, 4.7], 0.045, 8), LIP]);
  // The tongue: a black slide out over the lower jaw.
  parts.push([sheet(T, [[5.2, 0.44], [6.1, 0.5], [6.7, 0.34], [7.4, 0.16], [8, 0.1]].map(([z, y]) => [[-0.42, y + 0.07, z], [-0.34, y, z], [0.34, y, z], [0.42, y + 0.07, z]]), true), RUBBER]);
  parts.push([sheet(T, [[5.2, 0.44], [6.1, 0.5], [6.7, 0.34], [7.4, 0.16], [8, 0.1]].map(([z, y]) => [[-0.42, y + 0.05, z], [-0.34, y - 0.05, z], [0.34, y - 0.05, z], [0.42, y + 0.05, z]])), BLACK]);
  return parts;
}
function fins(T) {
  const parts = [];
  // Eyes, the blowhole, small ridges before the tail.
  for (const s of [-1, 1]) {
    const [x, y, z] = skin(1.35, s > 0 ? 0.07 : 0.93, true, 0.03), turn = new T.Matrix4().makeRotationZ(s * 0.12).setPosition(x, y, z);
    parts.push([new T.BoxGeometry(0.05, 0.2, 0.3).applyMatrix4(turn), BLUES[2]], [new T.CylinderGeometry(0.065, 0.065, 0.075, 12).rotateZ(Math.PI / 2).applyMatrix4(turn), BLACK]);
  }
  parts.push([box(T, 0.62, 0.05, 0.6, 0.1, hull(4.1)[1] + 0.03, 4.1), BLUES[3]], [box(T, 0.4, 0.04, 0.36, 0.1, hull(4.1)[1] + 0.07, 4.1), BLUES[0]]);
  for (const [z, h] of [[-2.7, 0.16], [-3.4, 0.2], [-4.05, 0.17]]) parts.push([new T.ConeGeometry(0.2, h, 4).scale(0.22, 1, 1.2).translate(0, hull(z)[1] + h / 2 - 0.02, z), BLUES[1]]);
  // Fins at the sides come down to the ground; the tail is lifted, and rests on two posts.
  for (const s of [-1, 1]) leaf(T, parts, [s * 1.45, 1.35, 0.9], [s * 2.55, 0.14, -0.75], [s * 0.28, -0.25, 0.93], 0.8, 5, 20 + s, -0.2);
  leaf(T, parts, [0.1, 1.78, -4.7], [3.55, 2.72, -7], [0.25, -0.6, 0.76], 1.45, 8, 60, -0.12);
  leaf(T, parts, [-0.1, 1.78, -4.7], [-3.9, 2.66, -6.5], [-0.22, -0.6, 0.77], 1.45, 8, 70, -0.12);
  parts.push([limb(T, [2.1, -DEEP, -6.1], [2.1, 2.2, -6.1], 0.055, 8), '#27384a'], [limb(T, [-2.3, -DEEP, -5.85], [-2.3, 2.2, -5.85], 0.055, 8), '#27384a']);
  // On its back, away from the path: a black deck with panels shaped like fins, a ladder up to it.
  const deck = hull(2.6)[1] + 0.05;
  parts.push([box(T, 1.15, 0.06, 1.9, -0.62, deck, 2.6), RUBBER]);
  for (const [z, l, h] of [[3.05, 1.15, 0.5], [2.02, 0.75, 0.42]]) {
    const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(l, 0); f.quadraticCurveTo(0.86 * l, 0.75 * h, 0.12 * l, h); f.lineTo(0, h);
    parts.push([new T.ExtrudeGeometry(f, { depth: 0.045, bevelEnabled: false, curveSegments: 5 }).rotateY(-Math.PI / 2).translate(-1.12, deck, z - 0.45), BLACK]);
  }
  for (const z of [2.2, 2.75]) parts.push([limb(T, [-2.35, -DEEP, z], [-1.16, deck + 0.75, z], 0.025, 6), IRON]);
  for (let i = 1; i < 8; i++) { const t = (i * 0.33 + DEEP) / (deck + 0.75 + DEEP), x = mix(-2.35, -1.16, t), y = i * 0.33; parts.push([limb(T, [x, y, 2.2], [x, y, 2.75], 0.02, 5), IRON]); }
  // Yellow holds up its side.
  for (let i = 0; i < 30; i++) { const z = 1.9 - 3.6 * luckOf(i, 11), s = 0.04 + 0.4 * luckOf(i, 12), p = skin(z, s, i % 5 > 0, 0.03); parts.push([new T.IcosahedronGeometry(0.052, 0).scale(1.2, 0.8, 1).translate(...p), HOLD]); }
  for (let i = 0; i < 6; i++) { const t = 0.25 + 0.1 * i; parts.push([new T.IcosahedronGeometry(0.05, 0).translate(mix(0.1, 3.55, t), mix(1.78, 2.62, t) + 0.2, mix(-4.7, -7, t) + 0.25 * (luckOf(i, 13) - 0.5)), HOLD]); }
  return parts;
}

/** Half-sunk rolls of black rubber around the whale, to jump between. */
const roll = (T) => [[new T.CylinderGeometry(0.17, 0.17, 0.92, 12).rotateZ(Math.PI / 2).translate(0, 0.09, 0), RUBBER], [new T.CylinderGeometry(0.085, 0.085, 0.93, 8).rotateZ(Math.PI / 2).translate(0, 0.09, 0), '#0e0f10']];

/** Tall green stalks of kelp with red ropes between them. */
function kelp(T) {
  const parts = [], at = [[-1.3, 0.2, 2.5], [-0.5, -0.6, 3.6], [0.1, 0.5, 3.1], [0.75, -0.45, 4], [1.45, 0.35, 2.8]];
  at.forEach(([x, z, h], i) => {
    const line = Array.from({ length: 7 }, (_, k) => new T.Vector3(x + 0.13 * Math.sin(k * 1.25 + i * 2) * (k > 0), -0.3 + ((h + 0.3) * k) / 6, z + 0.09 * Math.sin(k * 1.6 + i) * (k > 0)));
    parts.push([new T.TubeGeometry(new T.CatmullRomCurve3(line), 14, 0.095, 8), LEAF[i % 3]], [new T.SphereGeometry(0.095, 8, 5).translate(...line[6].toArray()), LEAF[i % 3]]);
    if (i) for (const y of [0.55, 1.1, 1.65, 2.2]) parts.push([limb(T, [at[i - 1][0], y, at[i - 1][1]], [x, y + 0.12 * (i % 2 ? 1 : -1), z], 0.013, 4), '#b3322a']);
  });
  return parts;
}

/** A small house of boards, one step in from the path: an open door, windows without glass, a steep ribbed roof. */
function lodge(T, _, luck) {
  const parts = [], wall = luck > 0.5 ? CREAM : MINT, trim = MINT, w = 2.1, d = 2.5, eave = 1.32, top = 2.62, in_ = '#5d4126';
  const wallAt = (a, b, y0, y1) => parts.push([board(T, [a[0], (y0 + y1) / 2, a[1]], [b[0], (y0 + y1) / 2, b[1]], 0.05, y1 - y0), wall]);
  // Front: beside and over the door; sides with a window each; the back closed.
  const x = w / 2, z = d / 2;
  wallAt([-x, z], [-0.42, z], -0.3, eave); wallAt([0.5, z], [x, z], -0.3, eave); wallAt([-0.42, z], [0.5, z], 1.18, eave);
  wallAt([-x, -z], [x, -z], -0.3, eave);
  for (const s of [-1, 1]) { wallAt([s * x, -z], [s * x, -0.45], -0.3, eave); wallAt([s * x, 0.45], [s * x, z], -0.3, eave); wallAt([s * x, -0.45], [s * x, 0.45], -0.3, 0.6); wallAt([s * x, -0.45], [s * x, 0.45], 1.14, eave);
    for (const y of [0.6, 1.14]) parts.push([box(T, 0.09, 0.07, 1.06, s * x, y, 0), luck > 0.5 ? PINE : trim]); for (const q of [-0.49, 0.49]) parts.push([box(T, 0.09, 0.6, 0.07, s * x, 0.87, q), luck > 0.5 ? PINE : trim]); }
  for (const s of [-1, 1]) for (const q of [-1, 1]) parts.push([box(T, 0.1, eave + 0.3, 0.1, s * x, (eave - 0.3) / 2, q * z), trim]);
  for (const q of [-0.45, 0.53]) parts.push([box(T, 0.08, 1.25, 0.08, q, 0.6, z), trim]);
  parts.push([box(T, w - 0.1, 0.06, d - 0.1, 0, 0.06, 0), PINE], [box(T, 0.9, 0.5, 0.34, 0.1, 0.33, -z + 0.25), in_], [box(T, w - 0.14, 0.02, d - 0.14, 0, eave, 0), in_], [box(T, w - 0.1, eave, 0.02, 0, eave / 2, 0.04 - z), PINE]);
  for (const s of [-1, 1]) parts.push([box(T, 0.02, 0.56, d - 0.12, s * (x - 0.04), 0.3, 0), PINE], [box(T, 0.02, eave - 0.1, 0.72, s * (x - 0.04), eave / 2, 0.85), PINE], [box(T, 0.02, eave - 0.1, 0.72, s * (x - 0.04), eave / 2, -0.85), PINE]);
  for (const q of [-1, 1]) { // gables of boards
    const g = new T.BufferGeometry(), y1 = top - 0.05, p = q > 0 ? [-x, eave, z, x, eave, z, 0, y1, z] : [x, eave, -z, -x, eave, -z, 0, y1, -z];
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2)); g.computeVertexNormals(); parts.push([g, wall]);
    parts.push([box(T, w + 0.06, 0.07, 0.07, 0, eave, q * z), trim]);
  }
  for (const s of [-1, 1]) { // the roof: a sheet, its ribs, and the boards on its edges
    const a = [0, top + 0.02], b = [s * (x + 0.2), eave - 0.2], n = [s * (top - eave), x + 0.2], l = Math.hypot(...n), off = (p, h) => [p[0] + (n[0] / l) * h, p[1] + (n[1] / l) * h];
    const row = (h, q) => [[...off(a, h), q], [...off(b, h), q]];
    parts.push([sheet(T, [row(0, -z - 0.2), row(0, z + 0.2)], s < 0), MINT_ROOF], [sheet(T, [row(-0.03, -z - 0.2), row(-0.03, z + 0.2)], s > 0), PINE]);
    for (let i = 0; i <= 11; i++) { const q = mix(-z - 0.18, z + 0.18, i / 11), [u, v] = row(0.012, q); parts.push([board(T, u, v, i % 11 ? 0.035 : 0.05, i % 11 ? 0.03 : 0.12), i % 11 ? MINT_ROOF : trim]); }
  }
  parts.push([limb(T, [0, top + 0.03, -z - 0.2], [0, top + 0.03, z + 0.2], 0.045, 6), MINT_ROOF]);
  return parts;
}

/** Four pairs of swings in a row between arched green frames: tyres, seats with a rim, a plain seat. */
function longSwing(T) {
  const parts = [], bay = 2.1, h = 2.35, L = 4 * bay;
  for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) {
    const x = -L / 2 + i * bay, line = [[-DEEP, 1.25], [0, 1.05], [1.9, 0.34], [h - 0.05, 0.16], [h, 0]].map(([y, z]) => new T.Vector3(x, y, s * z));
    parts.push([new T.TubeGeometry(new T.CatmullRomCurve3(line), 9, 0.045, 7), GREEN]);
  }
  parts.push([limb(T, [-L / 2, h, 0], [L / 2, h, 0], 0.05, 8), GREEN]);
  for (let i = 0; i < 4; i++) {
    const x = -L / 2 + (i + 0.5) * bay, z = 0.1 * Math.sin(i * 2.3), y = 0.44;
    if (i % 2 === 0) { // a tyre, lying
      parts.push([new T.TorusGeometry(0.29, 0.1, 7, 16).rotateX(Math.PI / 2).translate(x, y, z), RUBBER]);
      for (const [a, b] of [[-0.29, 0], [0.15, 0.25], [0.15, -0.25]]) parts.push([limb(T, [x + a, y + 0.07, z + b], [x + a * 0.4, h - 0.05, 0], 0.008, 4), STEEL]);
    } else for (const o of [-0.42, 0.42]) {
      const small = i === 1;
      parts.push([box(T, small ? 0.34 : 0.44, 0.04, small ? 0.28 : 0.18, x + o, y, z), RUBBER]);
      if (small) for (const q of [-0.15, 0.15]) parts.push([box(T, 0.36, 0.05, 0.03, x + o, y + 0.23, z + q), RUBBER], [box(T, 0.03, 0.26, 0.3, x + o + q * 1.15, y + 0.12, z), RUBBER]);
      for (const q of [-0.19, 0.19]) parts.push([limb(T, [x + o + q, y, z], [x + o + q, h - 0.05, 0], 0.008, 4), STEEL]);
    }
  }
  return parts;
}

/** A steel mast with ropes down to a ring, nets between them, and black baskets to sit in, at different heights. */
function baskets(T) {
  const parts = [], h = 6, R = 2.7, n = 10, knot = (k, y) => { const a = (k / n) * TAU, r = R * (1 - y / h) ** 0.9 + 0.06; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  parts.push([limb(T, [0, -DEEP, 0], [0, h + 0.15, 0], 0.085, 10), STEEL]);
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < 4; i++) parts.push([limb(T, knot(k, (i * h) / 4 * 0.99), knot(k, ((i + 1) * h) / 4 * 0.99), 0.012, 4), ROPE]);
    for (const y of [0.35, 0.7, 1.05, 1.4, 1.75, 2.1]) if ((k + Math.round(y * 3)) % 7) parts.push([limb(T, knot(k, y), knot(k + 1, y), 0.011, 4), CORD]);
    const [x, , z] = knot(k, 0); parts.push([cyl(T, 0.05, 0.05, 0.12 + DEEP, 7, x, (0.12 - DEEP) / 2, z), STEEL]);
  }
  for (const [a, y, r] of [[0.4, 1.15, 0.62], [2.6, 1.7, 0.55], [4.6, 2.35, 0.5]]) {
    const x = Math.cos(a) * 0.85, z = Math.sin(a) * 0.85;
    parts.push([new T.TorusGeometry(r, 0.035, 6, 18).rotateX(Math.PI / 2).translate(x, y, z), BLACK], [new T.CylinderGeometry(r, r * 0.75, 0.16, 14, 1, true).translate(x, y - 0.08, z), CORD], [new T.CircleGeometry(r * 0.76, 14).rotateX(-Math.PI / 2).translate(x, y - 0.15, z), CORD], [new T.CircleGeometry(r * 0.76, 14).rotateX(Math.PI / 2).translate(x, y - 0.16, z), CORD]);
    for (let q = 0; q < 4; q++) parts.push([limb(T, [x + r * Math.cos(q * 1.571), y, z + r * Math.sin(q * 1.571)], [0, Math.min(h, y + 2.6), 0], 0.009, 4), ROPE]);
  }
  return parts;
}

/** The lookout: a six-sided hut of brown slats on steel posts, with a tube slide down the slope. Its floor is level with the hill behind. */
function lookout(T) {
  const parts = [], R = 1.55, floor = 2.1, eave = 4.2, P = (k, r, y) => [Math.cos((k / 6) * TAU) * r, y, Math.sin((k / 6) * TAU) * r];
  for (let k = 0; k < 6; k++) {
    parts.push([limb(T, P(k, R * 0.93, -2.6), P(k, R * 0.93, floor), 0.05, 7), STEEL]);
    const a = P(k, R, 0), b = P(k + 1, R, 0), front = k === 1;
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13, x = mix(a[0], b[0], t), z = mix(a[2], b[2], t), hole = front ? Math.abs(t - 0.5) < 0.32 : k % 2 === 0 && Math.abs(t - 0.5) < 0.24;
      const piece = (y0, y1) => parts.push([new T.BoxGeometry(0.085, y1 - y0, 0.03).rotateY(-Math.atan2(b[2] - a[2], b[0] - a[0])).translate(x, (y0 + y1) / 2, z), pick(SLATS, luckOf(k * 13 + i, 21))]);
      if (!hole) piece(floor - 0.15, eave); else if (front) piece(floor + 1.2, eave); else { piece(floor - 0.15, floor + 0.95); piece(floor + 1.55, eave); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...P(k + 1, R + 0.28, eave - 0.05), ...P(k, R + 0.28, eave - 0.05), 0, eave + 0.95, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2)); g.computeVertexNormals();
    parts.push([g, ZINC]);
  }
  parts.push([new T.CylinderGeometry(R, R, 0.1, 6).rotateY(Math.PI / 6 + Math.PI / 3).translate(0, floor - 0.05, 0), SLATS[1]], [new T.CylinderGeometry(R + 0.26, R + 0.26, 0.04, 6).rotateY(Math.PI / 2).translate(0, eave - 0.06, 0), SLATS[1]]);
  const line = [[floor + 0.42, 1.25], [floor + 0.35, 1.9], [floor - 0.6, 3.1], [0, 4.7], [-1.35, 6.3], [-1.62, 7.3]].map(([y, z]) => new T.Vector3(0, y, z)), tube = new T.CatmullRomCurve3(line);
  parts.push([new T.TubeGeometry(tube, 22, 0.4, 12), STEEL]);
  for (const t of [0.35, 0.62]) { const p = tube.getPoint(t); parts.push([limb(T, [0, p.y - 3, p.z], [0, p.y - 0.35, p.z], 0.045, 6), STEEL]); }
  return parts;
}

/** Tall peeled poles with ropes between, and a pennant. */
function poles(T) {
  const parts = [], at = [[-1.9, -0.5, 3.4], [0, 0.6, 4.3], [1.9, -0.4, 3.5]];
  at.forEach(([x, z, h], i) => parts.push([limb(T, [x, -DEEP, z], [x + 0.05 * (i - 1), h, z], 0.085, 9, 0.07), '#a9835a']));
  for (let i = 0; i < 2; i++) for (const y of [0.45, 1.35, 1.75]) { const a = at[i], b = at[i + 1], m = [(a[0] + b[0]) / 2, y - 0.16, (a[1] + b[1]) / 2]; parts.push([limb(T, [a[0], y, a[1]], m, 0.016, 5), ROPE], [limb(T, m, [b[0], y, b[1]], 0.016, 5), ROPE]); }
  for (const [c, y] of [['#c23a2c', 4.2], ['#d9b02f', 4.06], ['#2f6fa0', 3.92]]) parts.push([board(T, [0, y, 0.6], [0.55, y - 0.2, 0.72], 0.012, 0.11), c]);
  return parts;
}

function bench(T) {
  const parts = [];
  for (const [y, z] of [[0.45, 0.2], [0.455, 0.08], [0.455, -0.04], [0.45, -0.16]]) parts.push([box(T, 1.9, 0.035, 0.1, 0, y, z), SEAT]);
  for (const [y, z] of [[0.62, -0.26], [0.75, -0.29], [0.88, -0.32]]) parts.push([new T.BoxGeometry(1.9, 0.1, 0.035).rotateX(-0.2).translate(0, y, z), SEAT]);
  for (const x of [-0.72, 0.72]) parts.push([box(T, 0.06, 0.45 + DEEP, 0.07, x, (0.43 - DEEP) / 2, 0.14), '#d5d7d2'], [board(T, [x, -DEEP, -0.12], [x, 0.93, -0.35], 0.06, 0.07), '#d5d7d2'], [box(T, 0.05, 0.05, 0.42, x, 0.42, 0), '#d5d7d2']);
  return parts;
}
function table(T) {
  const parts = [];
  for (let i = 0; i < 5; i++) parts.push([box(T, 1.8, 0.04, 0.135, 0, 0.72, -0.29 + i * 0.145), SEAT]);
  for (const s of [-1, 1]) {
    for (const o of [0.6, 0.74]) parts.push([box(T, 1.8, 0.04, 0.13, 0, 0.44, s * o), SEAT]);
    parts.push([box(T, 0.05, 0.1, 1.55, s * 0.62, 0.37, 0), SEAT], [box(T, 0.05, 0.09, 0.7, s * 0.62, 0.66, 0), SEAT]);
    for (const q of [-1, 1]) parts.push([board(T, [s * 0.62, -0.12, q * 0.62], [s * 0.62, 0.7, q * 0.24], 0.05, 0.1), SEAT]);
  }
  return parts;
}
/** Rounded boulders in a loose row, some touching. */
function stones(T, _, luck) {
  const parts = [];
  for (let i = 0; i < 9; i++) {
    const r = 0.16 + 0.2 * luckOf(i, 31 + luck * 9), g = new T.IcosahedronGeometry(r, 2), p = g.attributes.position, l = luckOf(i, 32 + luck * 5);
    for (let k = 0; k < p.count; k++) { const x = p.getX(k) / r, y = p.getY(k) / r, z = p.getZ(k) / r, w = 1 + 0.1 * Math.sin(3 * x + 7 * l) + 0.08 * Math.cos(4 * z + 5 * l + y); p.setXYZ(k, x * r * w * (1.1 + 0.5 * l), y * r * w * 0.8, z * r * w * 1.05); }
    g.computeVertexNormals();
    parts.push([g.rotateY(l * 6).translate(-1.7 + i * 0.42, 0.25 * r, 0.22 * Math.sin(i * 2.1 + luck * 6)), STONE[i % 3]]);
  }
  return parts;
}

// ---- fences, in pieces of 2 m along x
/** Two rails on black posts. */
function railing(T) {
  const parts = [];
  for (const x of [-1, 0]) parts.push([limb(T, [x, -0.3, 0], [x, 0.98, 0], 0.024, 7), IRON]);
  for (const y of [0.62, 0.98]) parts.push([limb(T, [-1.02, y, 0], [1.02, y, 0], 0.021, 7), IRON]);
  return parts;
}
/** A low wall of rough granite: the edge of the blue ground. */
const kerb = (T, _, luck) => [0, 1].map((i) => { const h = 0.27 + 0.03 * luckOf(i, luck * 20); return [box(T, 0.985, h + 0.5, 0.3 + 0.03 * luckOf(i, luck * 9), i - 0.5, (h - 0.5) / 2, 0.01 * i), pick(GRANITE, luckOf(i, luck * 30))]; });
/** Split chestnut stakes, close together, on two wires. */
function paling(T, _, luck) {
  const parts = [];
  for (let i = 0; i < 18; i++) { const x = -0.95 + i * 0.112, h = 0.78 + 0.09 * luckOf(i, luck * 40), q = 0.05 * (luckOf(i, luck * 50) - 0.5); parts.push([new T.CylinderGeometry(0.02, 0.028, h + 0.25, 5).rotateZ(q).translate(x, (h - 0.25) / 2, 0.02 * (i % 2)), STAKE[i % 3]]); }
  for (const y of [0.2, 0.6]) parts.push([limb(T, [-1, y, 0.01], [1, y, 0.01], 0.006, 4), CORD]);
  return parts;
}
/** Square posts with a thick rope hanging between them. */
function ropes(T) {
  const parts = [[box(T, 0.13, 0.85 + DEEP, 0.13, -1, (0.85 - DEEP) / 2, 0), STAKE[1]]], at = (t) => [mix(-1, 1, t), 0.72 - 0.75 * t * (1 - t), 0];
  for (let i = 0; i < 6; i++) parts.push([limb(T, at(i / 6), at((i + 1) / 6), 0.028, 6), ROPE]);
  return parts;
}

const line = (r) => [[r - 0.88, 0, 0.88 - r, 0, r]]; // ends before the next piece begins
/** As SORTS in play-models.js. */
export const PLIKTA_SORTS = {
  whale: { make: (T) => planks(T, true), bars: [[0, -2, 0, 4.3, 1.55], [0, -4.8, 0, -2, 0.7], [0, 5, 0, 5.4, 0.8], [0, 6, 0, 8, 0.4], [2.1, -6.1, 2.1, -6.1, 0.08], [-2.3, -5.85, -2.3, -5.85, 0.08], [1.5, 0.8, 2.5, -0.75, 0.3], [-1.5, 0.8, -2.5, -0.75, 0.3], [-2.2, 2.45, -1.6, 2.45, 0.35]] },
  whaleBelly: { make: (T) => planks(T, false), bars: [] }, whaleJaws: { make: jaws, bars: [] }, whaleFins: { make: fins, bars: [] },
  roll: { make: roll, bars: [[-0.4, 0, 0.4, 0, 0.16]] },
  kelp: { make: kelp, bars: [[-1.3, 0, 1.45, 0, 0.5]] },
  lodge: { make: lodge, bars: [[-0.55, -1, -0.55, 1, 0.55], [0.55, -1, 0.55, 1, 0.55]] },
  longSwing: { make: longSwing, bars: [-4.2, -2.1, 0, 2.1, 4.2].map((x) => [x, -0.95, x, 0.95, 0.08]) },
  baskets: { make: baskets, bars: [[0, 0, 0, 0, 1.9]] },
  lookout: { make: lookout, bars: [[0, -0.6, 0, 0.6, 1.2], [0, 4.4, 0, 7.2, 0.42]] },
  poles: { make: poles, bars: [[-1.9, -0.5, 0, 0.6, 0.1], [0, 0.6, 1.9, -0.4, 0.1]] },
  greenBench: { make: bench, body: 0.6, bars: [[-0.8, 0, 0.8, 0, 0.25]] },
  greenTable: { make: table, body: 0.9, bars: [[-0.7, 0, 0.7, 0, 0.72]] },
  stones: { make: stones, bars: [[-1.7, 0, 1.7, 0, 0.3]] },
  boulders: { make: (T, _, luck) => stones(T, _, luck).map(([g, tone]) => [g.scale(1.05, 2, 1.5), tone]), bars: [[-1.75, 0, 1.75, 0, 0.42]] },
  railing: { make: railing, bars: line(0.06) },
  kerb: { make: kerb, bars: line(0.16) },
  paling: { make: paling, bars: line(0.06) },
  ropes: { make: ropes, bars: line(0.07) },
};
