// Winter clothes over the characters of people.mjs: a coat, a scarf, a knitted hat. All is made anew from the body for every pose, always with
// the same corners. Coat: the body's own skin of arms and chest, smoothed and moved outwards, and below the waist a wide tube around both legs.
export const PARTS = { coat: 3, scarf: 4, hat: 5, button: 6, glove: 7 };
// coat: [hem as a share of the hip's height, how thick (m)]; what a person does not have stays away.
export const WINTER = {
  Female_Adult_04: { coat: [0.86, 0.022], scarf: 1, hat: 1 }, Female_Adult_07: { coat: [0.58, 0.016], scarf: 1 }, Female_Adult_09: { coat: [0.5, 0.016], hat: 1 }, Female_Adult_11: { coat: [0.62, 0.018], scarf: 1, hat: 1 },
  Female_Adult_15: { coat: [0.8, 0.026], scarf: 1 }, Business_Female_01: { coat: [0.5, 0.016], scarf: 1 }, Business_Female_02: { coat: [0.55, 0.016], scarf: 1 },
  Male_Adult_03: { coat: [0.55, 0.016], scarf: 1 }, Male_Adult_04: { coat: [0.84, 0.026], scarf: 1 }, Male_Adult_07: { coat: [0.88, 0.024], scarf: 1, hat: 1 }, Male_Adult_10: { coat: [0.84, 0.026], hat: 1 },
  Male_Adult_12: { coat: [0.6, 0.018], scarf: 1 }, Male_Adult_18: { coat: [0.84, 0.026], scarf: 1 }, Business_Male_03: { coat: [0.52, 0.016], scarf: 1 },
};
const SIDES = 32, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };

/** What stays the same in every pose: which corners belong to the sleeves and chest. `share(v, re)` is how much corner v follows bones matching re; tri: corners of each triangle; rest(v): place in the first pose. */
export function tailor(wear, count, tri, parts, share, rest, uv) {
  const plan = { wear, shell: null, drop: new Set() }; if (!wear?.coat) return plan;
  // Trousers have long triangles: their edges count as well, not just their corners.
  const legs = new Map(); for (let t = 0; t < parts.length; t++) if (!parts[t]) for (let k = 0; k < 3; k++) { const a = tri[t * 3 + k], b = tri[t * 3 + (k + 1) % 3]; if (a < b && [a, b].every((v) => share(v, /Pelvis|Thigh|Calf|Foot|Toe/) > 0.6)) legs.set(a * count + b, [a, b]); } plan.legs = [...legs.values()];
  const cover = new Float32Array(count); for (let v = 0; v < count; v++) cover[v] = share(v, /Spine|Clavicle|UpperArm|Forearm|Pelvis/);
  const inner = [], weld = new Map(), of = new Map(), verts = [], place = [], faces = [];
  const take = (v) => { let s = of.get(v); if (s === undefined) { s = verts.length; of.set(v, s); verts.push(v); const k = rest(v).map((x) => x.toFixed(4)).join(); if (!weld.has(k)) weld.set(k, weld.size); place.push(weld.get(k)); } return s; };
  for (let t = 0; t < parts.length; t++) { const a = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]]; if (parts[t] || a.some((v) => cover[v] < 0.6)) continue; faces.push(a.map(take)); inner.push([t, a]); }
  const near = Array.from({ length: weld.size }, () => new Set()), edge = new Map();
  for (const f of faces) for (let k = 0; k < 3; k++) { const a = place[f[k]], b = place[f[(k + 1) % 3]]; if (a === b) continue; near[a].add(b); near[b].add(a); const e = a < b ? `${a},${b}` : `${b},${a}`; edge.set(e, (edge.get(e) ?? 0) + 1); }
  const rim = new Set(); for (const [e, n] of edge) if (n === 1) for (const x of e.split(',')) rim.add(+x);
  for (const [t, a] of inner) if (a.every((v) => share(v, /Spine|Clavicle|UpperArm|Forearm|Pelvis/) > 0.97 && !rim.has(place[of.get(v)]))) plan.drop.add(t);
  return Object.assign(plan, { shell: { verts, place, faces, near: near.map((s) => [...s]), rim, uv: verts.map((v) => uv(v)) } });
}

/** The clothes for one pose: { p, n, uv, faces: [[a, b, c, part]] }. at(v): the corner's place (m, y from the ground), share as above, bone(name): where a bone is. */
export function dress(plan, count, at, share, bone) {
  const { wear } = plan, p = [], n = [], uv = [], faces = []; if (!wear) return { p, n, uv, faces };
  /** A tube of rings [[x, y, z] × SIDES]; `skirt` makes the texture run in metres. */
  const tube = (rings, part, close) => {
    const base = p.length, W = SIDES + 1; let down = 0;
    rings.forEach((r, i) => { let round = 0; if (i) down += Math.hypot(...sub(r[0], rings[i - 1][0])); for (let k = 0; k <= SIDES; k++) {
      const a = r[(k + 1) % SIDES], b = r[(k + SIDES - 1) % SIDES], u = rings[Math.max(0, i - 1)][k % SIDES], d = rings[Math.min(rings.length - 1, i + 1)][k % SIDES];
      let m = unit(cross(sub(a, b), sub(d, u))); const c = r.reduce((s, q) => [s[0] + q[0] / SIDES, 0, s[2] + q[2] / SIDES], [0, 0, 0]); if (close && i === rings.length - 1) m = [0, 1, 0]; else if (!close && m[0] * (r[k % SIDES][0] - c[0]) + m[2] * (r[k % SIDES][2] - c[2]) < 0 && part === PARTS.coat) m = m.map((x) => -x);
      p.push(r[k % SIDES]); n.push(m); uv.push([round, down]); round += Math.hypot(...sub(r[(k + 1) % SIDES], r[k % SIDES])); } });
    for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < SIDES; k++) { const a = base + i * W + k; faces.push([a, a + W, a + 1, part], [a + 1, a + W, a + W + 1, part]); }
  };
  /** How far the corners in `list` reach from the middle c in each direction, as a tight belt around them would. */
  const belt = (list, c) => { const h = []; for (let k = 0; k < SIDES; k++) { const a = k / SIDES * 2 * Math.PI, x = Math.cos(a), z = Math.sin(a); let far = 0; for (const q of list) far = Math.max(far, (q[0] - c[0]) * x + (q[2] - c[1]) * z); h.push(far); }
    return h.map((_, k) => { let r = 1e9; for (let j = 0; j < SIDES; j++) { const s = Math.cos((k - j) / SIDES * 2 * Math.PI); if (s > 0.15) r = Math.min(r, h[j] / s); } return r; }); };
  const soften = (r) => r.map((v, k) => 0.5 * v + 0.25 * (r[(k + 1) % SIDES] + r[(k + SIDES - 1) % SIDES]));
  const ring = (c, y, r, tilt = () => 0) => r.map((v, k) => { const a = k / SIDES * 2 * Math.PI; return [c[0] + v * Math.cos(a), y + tilt(a), c[1] + v * Math.sin(a)]; });
  const middle = (l) => { let a = [1e9, -1e9, 1e9, -1e9]; for (const q of l) a = [Math.min(a[0], q[0]), Math.max(a[1], q[0]), Math.min(a[2], q[2]), Math.max(a[3], q[2])]; return [(a[0] + a[1]) / 2, (a[2] + a[3]) / 2]; };
  if (plan.shell) {
    const { verts, place, faces: skin, near, rim, uv: skinUv } = plan.shell, [hem, thick] = wear.coat;
    let P = Array.from({ length: near.length }, () => null); verts.forEach((v, i) => { P[place[i]] ??= at(v); });
    for (let turn = 0; turn < 5; turn++) P = P.map((q, i) => { if (rim.has(i) || !near[i].length) return q; const m = [0, 0, 0]; for (const j of near[i]) for (let c = 0; c < 3; c++) m[c] += P[j][c] / near[i].length; return q.map((v, c) => 0.5 * v + 0.5 * m[c]); });
    const N = P.map(() => [0, 0, 0]); for (const f of skin) { const [a, b, c] = f.map((i) => P[place[i]]), m = cross(sub(b, a), sub(c, a)); for (const i of f) for (let k = 0; k < 3; k++) N[place[i]][k] += m[k]; }
    const base = p.length; verts.forEach((_, i) => { const m = unit(N[place[i]]), q = P[place[i]]; p.push(q.map((v, c) => v + m[c] * (thick + 0.004))); n.push(m); uv.push(skinUv[i].map((v) => v * 1.9)); });
    for (const f of skin) faces.push([...f.map((i) => i + base), PARTS.coat]);
    // Below the waist: rings around hips and legs, which only ever grow wider on their way down.
    const hip = bone('Pelvis'), waist = bone('Spine')[1] + 0.15, end = hip[1] * hem, body = []; for (let v = 0; v < count; v++) if (share(v, /Spine|Pelvis|Thigh|Calf|Foot|Toe/) > 0.6) body.push(at(v)); for (const [a, b] of plan.legs) { const A = at(a), B = at(b), m = Math.floor(Math.abs(A[1] - B[1]) / 0.02); for (let k = 1; k < m; k++) body.push(A.map((v, c) => v + (B[c] - v) * k / m)); }
    const rows = 9 + Math.round((1 - hem) * 22), rings = [], cut = []; let last = null;
    for (let i = 0; i <= rows; i++) { const y = waist + (end - waist) * i / rows, slab = [i < 3 ? 0.022 : i > rows - 2 ? 0.08 : 0.05, 0.05, 0.1].map((h) => body.filter((q) => Math.abs(q[1] - y) < h)).find((l) => l.length > 5) ?? []; if (!slab.length) throw new Error(`no body at ${y}`);
      const c = middle(slab), old = last; let r = soften(belt(slab, c)).map((v) => v + thick - 0.003); if (old) { const mid = [0, 1].map((k) => c[k] * 0.35 + old.c[k] * 0.65); const tight = belt(slab, mid); r = soften(tight).map((v, k) => Math.max(tight[k] + (i > 2 ? 0.012 : 0), v + thick + Math.min(0.012, i * 0.004 - 0.002), old.r[k] * 0.995 + 0.0015)); last = { c: mid, r }; } else last = { c, r }; cut.push({ y, ...last }); }
    // Cloth falls from the ribs to the hips in one line: no ring is much narrower than the one below it.
    for (let i = rows - 1; i >= 0; i--) { const drop = (cut[i].y - cut[i + 1].y) * 0.3; cut[i].r = cut[i].r.map((v, k) => Math.max(v, cut[i + 1].r[k] - drop)); }
    cut.forEach(({ c, y, r }, i) => { const wave = (a) => (i / rows) ** 1.3 * (0.017 * Math.sin(a * 5 + 1.3) + 0.011 * Math.sin(a * 8 + i * 0.12) + 0.005 * Math.sin(a * 13 + 2)); rings.push(ring(c, y, r.map((v, k) => v + wave(k / SIDES * 2 * Math.PI)))); });
    rings.unshift(ring([rings[0].reduce((a, q) => a + q[0] / SIDES, 0), rings[0].reduce((a, q) => a + q[2] / SIDES, 0)], waist + 0.004, belt(rings[0], middle(rings[0])).map((v) => v - 0.05)));
    const foot = rings.at(-1); rings.push(ring(last.c, foot[0][1] + 0.004, last.r.map((v) => v - 0.02)), rings.at(-3).map((q) => { const m = last.c, l = Math.hypot(q[0] - m[0], q[2] - m[1]) || 1; return [q[0] - (q[0] - m[0]) / l * 0.02, q[1], q[2] - (q[2] - m[1]) / l * 0.02]; }));   // the hem is turned in
    tube(rings, PARTS.coat);
    // The front: a strip where one side lies over the other, with buttons, from the collar to the hem.
    const chest = verts.map((_, i) => p[base + i]), neck = bone('Neck'), from = neck[1] - 0.045, steps = 22, zs = [], mid = last.c[0], strip = p.length;
    for (let i = 0; i <= steps; i++) { const y = from + (foot[0][1] + 0.004 - from) * i / steps; let z = -1e9; for (const q of chest) if (y > waist - 0.03 && Math.abs(q[1] - y) < 0.03 && Math.abs(q[0] - mid) < 0.045) z = Math.max(z, q[2]);
      for (let j = 0; j + 1 < rings.length - 2; j++) { const a = rings[j][SIDES / 4], b = rings[j + 1][SIDES / 4]; if (a[1] >= y && b[1] <= y) z = Math.max(z, a[2] + (b[2] - a[2]) * (a[1] - y) / Math.max(1e-6, a[1] - b[1])); } zs.push(z > -1e8 ? z : zs.at(-1) ?? hip[2] + 0.1); }
    for (let turn = 0; turn < 2; turn++) for (let i = 1; i < steps; i++) zs[i] = Math.max(zs[i], (zs[i - 1] + zs[i + 1]) / 2);
    zs.forEach((z, i) => { const y = from + (foot[0][1] + 0.004 - from) * i / steps; for (const [x, out, side] of [[-0.03, -0.02, -1], [-0.029, 0.006, -0.3], [0.029, 0.006, 0.3], [0.03, -0.02, 1]]) { p.push([mid + x, y, z + out]); n.push(unit([side, 0, 1 - Math.abs(side) * 0.9])); uv.push([x, i * 0.05]); } });
    for (let i = 0; i < steps; i++) for (let k = 0; k < 3; k++) { const a = strip + i * 4 + k; faces.push([a, a + 4, a + 1, PARTS.coat], [a + 1, a + 4, a + 5, PARTS.coat]); }
    for (let b = 0; b < 5; b++) { const i = 1 + b * 3, y = from + (foot[0][1] + 0.004 - from) * i / steps, at0 = p.length; p.push([mid + 0.008, y, zs[i] + 0.0115]); n.push([0, 0, 1]); uv.push([0, 0]); for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * Math.PI; for (const [l, d] of [[0.0105, 0.0105], [0.0125, 0.005]]) { p.push([mid + 0.008 + l * Math.cos(a), y + l * Math.sin(a), zs[i] + d]); n.push(unit([Math.cos(a), Math.sin(a), l < 0.012 ? 2.5 : 0.4])); uv.push([0, 0]); } }
      for (let k = 0; k < 10; k++) { const a = at0 + 1 + k * 2, c = at0 + 1 + (k + 1) % 10 * 2; faces.push([at0, a, c, PARTS.button], [a, a + 1, c, PARTS.button], [c, a + 1, c + 1, PARTS.button]); } }
    // The back: a slit from below the hips to the hem, one side over the other, and a half belt with two buttons at the waist.
    const back = (x, y) => { let z = 1e9; for (const q of chest) if (y > waist - 0.06 && Math.abs(q[1] - y) < 0.025 && Math.abs(q[0] - x) < 0.03) z = Math.min(z, q[2]);
      for (let j = 1; j + 1 < rings.length - 2; j++) { const [A, B] = [rings[j], rings[j + 1]]; if (A[0][1] < y - 1e-6 || B[0][1] > y + 1e-6) continue; const t = (A[0][1] - y) / Math.max(1e-6, A[0][1] - B[0][1]);
        for (let k = SIDES / 2; k < SIDES; k++) { const a = A[k].map((v, c) => v + (B[k][c] - v) * t), e = (k + 1) % SIDES, b = A[e].map((v, c) => v + (B[e][c] - v) * t); if ((a[0] - x) * (b[0] - x) <= 0) z = Math.min(z, a[2] + (b[2] - a[2]) * (x - a[0]) / ((b[0] - a[0]) || 1)); } } return z < 1e8 ? z : hip[2] - 0.1; };
    const sheet = (rows2) => { const at0 = p.length, W = rows2[0].length; for (const r of rows2) for (const [x, y, z, m] of r) { p.push([x, y, z]); n.push(unit(m)); uv.push([x, y]); } for (let i = 0; i + 1 < rows2.length; i++) for (let k = 0; k + 1 < W; k++) { const a = at0 + i * W + k; faces.push([a, a + 1, a + W, PARTS.coat], [a + 1, a + W + 1, a + W, PARTS.coat]); } };
    const low = foot[0][1] + 0.003, slit = Math.min(waist - 0.12, low + (waist - low) * 0.6), long = [];
    for (let i = 0; i <= 12; i++) { const y = slit + (low - slit) * i / 12, z = back(mid, y), o = 0.0075 * Math.min(1, i / 3); long.push([[mid - 0.055, y, back(mid - 0.055, y) + 0.002, [-0.1, 0, -1]], [mid - 0.02, y, z - o * 0.6, [-0.1, 0, -1]], [mid + 0.003, y, z - o, [0.15, 0, -1]], [mid + 0.005, y, z - o * 0.7, [1, 0, -0.5]], [mid + 0.005, y, z + 0.006, [1, 0, -0.2]]]); } sheet(long);
    const belt2 = [[0.0, 0.01, 1], [0.002, -0.004, 0.6], [0.006, -0.006, 0], [0.036, -0.006, 0], [0.04, -0.004, -0.6], [0.042, 0.01, -1]].map(([d, out, up]) => { const y = waist - 0.006 - d, r = []; for (let k = 0; k <= 8; k++) { const x = mid + (k / 8 - 0.5) * 0.23, e = Math.abs(k - 4) === 4; r.push([x, y, back(x, waist - 0.027) + (e ? 0.004 : out), [(k - 4) * 0.12, up, -1]]); } return r; }); sheet(belt2);
    for (const s of [-1, 1]) { const x = mid + s * 0.078, y = waist - 0.027, z = back(x, y) - 0.0105, at0 = p.length; p.push([x, y, z]); n.push([0, 0, -1]); uv.push([0, 0]); for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * Math.PI; for (const [l, d] of [[0.0105, 0], [0.0125, 0.006]]) { p.push([x + l * Math.cos(a), y + l * Math.sin(a), z + d]); n.push(unit([Math.cos(a), Math.sin(a), l < 0.012 ? -2.5 : -0.4])); uv.push([0, 0]); } }
      for (let k = 0; k < 10; k++) { const a = at0 + 1 + k * 2, c = at0 + 1 + (k + 1) % 10 * 2; faces.push([at0, c, a, PARTS.button], [a, c, a + 1, PARTS.button], [c, c + 1, a + 1, PARTS.button]); } }
  }
  if (wear.scarf || wear.coat) {
    const neck = bone('Neck'), head = bone('Head'), list = []; for (let v = 0; v < count; v++) { const q = at(v); if (Math.abs(q[1] - (neck[1] + 0.035)) < 0.03 && share(v, /Neck|Head|Spine2/) > 0.8 && Math.hypot(q[0] - neck[0], q[2] - neck[2]) < 0.12) list.push(q); }
    const c = list.length ? middle(list) : [neck[0], neck[2]], r = list.length ? soften(belt(list, c)).map((v) => Math.min(v, 0.085)) : Array(SIDES).fill(0.065);
    const front = (a) => Math.max(0, Math.sin(a));
    if (wear.coat) tube([[-0.035, 0.012], [0.0, 0.012], [0.03, 0.014], [0.046, 0.02], [0.05, 0.026], [0.044, 0.032], [0.02, 0.043], [-0.012, 0.058], [-0.016, 0.054]].map(([y, out]) => r.map((v, k) => { const a = k / SIDES * 2 * Math.PI, l = v + out + 0.01 * front(a) ** 2; return [c[0] + l * Math.cos(a), neck[1] + y - 0.05 * front(a) ** 2 - 0.004, c[1] + l * Math.sin(a)]; })), PARTS.coat);
    // How far out a scarf may reach at height h: under the collar's outer side, or it pokes through; above its rim it lies free.
    const inside = (h, a) => { const y = h + 0.05 * front(a) ** 2 + 0.004, l = [[-0.05, 0.05], [-0.012, 0.05], [0.02, 0.034], [0.044, 0.022], [0.056, 0.024], [0.075, 0.06]]; let i = 0; while (i < l.length - 2 && l[i + 1][0] < y) i++; const s = Math.max(0, Math.min(1, (y - l[i][0]) / (l[i + 1][0] - l[i][0]))); return l[i][1] + s * (l[i + 1][1] - l[i][1]) + 0.01 * front(a) ** 2; };
    if (wear.scarf) for (const [y, out, fat, turn] of [[0.0, 0.022, 0.03, 0], [0.042, 0.014, 0.026, 2]]) { const rings = []; for (let i = 0; i <= 10; i++) { const b = i / 10 * 2 * Math.PI, w = (k) => { const a = k / SIDES * 2 * Math.PI; return fat * (1 + 0.16 * Math.sin(a * 3 + turn) + 0.1 * Math.sin(a * 7 + turn * 2)); };
      rings.push(r.map((v, k) => { const a = k / SIDES * 2 * Math.PI, h = y + w(k) * Math.sin(b) - 0.022 * front(a), l = v + Math.min(out + w(k) * Math.cos(b) * 0.8, wear.coat ? inside(h, a) : 1); return [c[0] + l * Math.cos(a), neck[1] + h, c[1] + l * Math.sin(a)]; })); } tube(rings.reverse(), PARTS.scarf); }
  }
  if (wear.hat) {
    const list = []; let top = -1; for (let v = 0; v < count; v++) if (share(v, /./) >= 0 && plan.head[v]) { const q = at(v); list.push(q); top = Math.max(top, q[1]); }
    // The rim lies two fingers above the brows, lower at the neck. The crown is a soft dome; what it hides is left out by people.h.
    const brow = (bone('LOuterEyebrow')[1] + bone('ROuterEyebrow')[1]) / 2, low = brow + 0.002, tilt = (a) => 0.022 * Math.sin(a), rings = [], c = middle(list.filter((q) => q[1] > low)), rim = soften(belt(list.filter((q) => Math.abs(q[1] - low - 0.02) < 0.02), c)).map((v) => v + 0.002);
    for (const [y, out] of [[0.004, -0.006], [0, 0.001], [0.008, 0.004], [0.03, 0.0045], [0.047, 0.003], [0.054, 0.0], [0.055, -0.002]]) rings.push(ring(c, low + y, rim.map((v) => v + out), tilt));
    const start = low + 0.055, up = top + 0.034 - start; for (let i = 1; i <= 12; i++) { const s = Math.sin(i / 12 * Math.PI / 2), wide = i === 12 ? 0 : (1 - s ** 2) ** (1 / 1.9); rings.push(ring(c, start + up * s, rim.map((v, k) => 0.001 + (v + 0.003 * Math.sin(Math.min(1, s * 3) * Math.PI) + 0.0025 * wide * Math.sin(k * 0.9 + i * 0.7)) * wide), (a) => tilt(a) * (1 - s))); }
    tube(rings, PARTS.hat, true);
  }
  return { p, n, uv, faces };
}
