// Streets for walking only (gågator): what stands where they begin, and the seats and potted trees along them.
// For street-details.js, which draws all of it; the paving is in street-surfaces.js and street-details.js.
// After docs/reference: low granite bollards keep the traffic out, small trees stand in black pots every few metres,
// between concrete benches with a wooden seat.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, hash01 } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { M_MAJOR, M_ALL } from './street-index.js';
import { model, box, cyl } from './street-models.js';
import { plate, pole, weathered } from './street-models-fine.js';
import { LEAF } from './trees/close-up.js';

const BACK = 2.8;     // m from the carriageway to the bollards: behind the footway that passes there
const APART = 1.5;    // m between bollards, with the middle of the street free
const REACH = 6;      // m; a street that is open to one side has no more bollards than this
const RADIUS = { bench: 1, seat: 1, dock: 3.4, shelter: 2.2 };

/** { stones, signs }, each with gate: true, where pedestrian streets meet streets with cars. mapped: bollards that stand there already. */
export function* placeGates(ctx, streets, mapped) {
  const stones = [], signs = [], old = new Grid(8);
  for (const b of mapped) old.insert(b, b.x, b.z, b.x, b.z);
  const cars = (x, z) => { const p = streets.covering(x, z, M_MAJOR); return !!p && (!p.setts || p.shared); };
  const open = (x, z) => !ctx.blockedAt(x, z) && !streets.covering(x, z, M_ALL);
  for (const xz of new Set(streets.kerbed.filter((p) => p.kind === undefined).map((p) => p.xz))) {
    yield;
    // Every 0.5 m along the street, and a little beyond: it is mapped to the middle of the street it meets, or stops short of it.
    const line = [];
    for (let i = 0; i + 3 < xz.length; i += 2) {
      const [ax, az, bx, bz] = xz.subarray(i, i + 4), l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 0.5));
      for (let k = i ? 1 : 0; k <= n; k++) line.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
    }
    const busy = line.map(([x, z]) => cars(x, z));
    for (let i = 1; i < line.length; i++) {
      if (busy[i] === busy[i - 1]) continue;
      const dir = busy[i] ? -1 : 1, at = (busy[i] ? i - 1 : i) + dir * Math.round(BACK / 0.5), next = at + dir * 16;
      if (!line[at] || !line[next] || busy.slice(Math.min(at, next), Math.max(at, next) + 1).some(Boolean)) continue; // too short to close off
      const [x, z] = line[at], [tx, tz] = line[at + dir * 6], l = Math.hypot(tx - x, tz - z), ux = (tx - x) / l, uz = (tz - z) / l;
      if (!open(x, z)) continue;
      const rot = Math.atan2(-ux, -uz), pt = (d, back = 0) => [x - uz * d + ux * back, z + ux * d + uz * back];
      let right = 0;
      for (const side of [1, -1]) for (let d = APART / 2; d < REACH; d += APART) {
        const [px, pz] = pt(side * d);
        if (!open(px, pz) || !open(...pt(side * (d + 0.4)))) break;
        if (side > 0) right = d;
        if (![...old.near(px, pz, 1)].some((b) => Math.hypot(b.x - px, b.z - pz) < 1)) stones.push({ gate: true, x: px, z: pz, rot: 6 * hash01(px), size: 0.96 + 0.08 * hash01(pz) });
      }
      // On the right for those who come in, outside the last bollard.
      const [sx, sz] = pt(right + 0.38, 0.1);
      if (right > 1 && open(sx, sz)) signs.push({ gate: true, x: sx, z: sz, rot });
    }
  }
  return { stones, signs };
}

/** Groups of a seat between two potted trees where a pedestrian street is wide enough, clear of all that stands there. */
export function* placeSeats(ctx, streets) {
  const seats = [], pots = [], things = new Grid(8);
  let n = 0;
  const lines = streets.kerbed.filter((p) => p.kind === undefined && (p.setts === 'slabs' || p.setts === 'mixed') && p.len > 6);
  const reach = new Grid(40);
  for (const p of lines) { const box = [Math.min(p.ax, p.bx) - 12, Math.min(p.az, p.bz) - 12, Math.max(p.ax, p.bx) + 12, Math.max(p.az, p.bz) + 12]; reach.insert(box, ...box); }
  const near = (x, z) => reach.at(x, z).some(([a, b, c, d]) => x > a && x < c && z > b && z < d);
  for (const { kind, items } of [...ctx.posts, { kind: 'tree', items: ctx.trees?.list || [] }]) for (const { x, z } of items) {
    if (++n % 3000 === 0) yield;
    if (!near(x, z)) continue;
    const r = RADIUS[kind] ?? 0.3;
    things.insert({ x, z, r }, x - r, z - r, x + r, z + r);
  }
  const clear = (p, x, z, r) => !streets.covering(x, z, M_ALL, -4) && !streets.walkAt(x, z, p)
    && ![...things.near(x, z, r + 0.6)].some((t) => Math.hypot(t.x - x, t.z - z) < r + t.r + 0.5);
  for (const p of lines) {
    yield;
    for (let t = 11 - (p.from % 22); t < p.len - 2; t += 22) {
      if (t < 2) continue;
      for (const side of [1, -1]) {
        const nx = -p.uz * side, nz = p.ux * side, d = p.hw + 0.95; // people walk in the middle, up to here
        const pt = (a, o) => [p.ax + p.ux * (t + a) + nx * o, p.az + p.uz * (t + a) + nz * o];
        // Two metres and a half stay free along the shops.
        if ([-2, 0, 2].some((a) => [d, d + 1.5, d + 2.6].some((o) => ctx.blockedAt(...pt(a, o))))) continue;
        if (![-1.7, 0, 1.7].every((a) => clear(p, ...pt(a, d), a ? 0.45 : 0.9))) continue;
        const [x, z] = pt(0, d), rot = Math.atan2(-nx, -nz);
        seats.push({ x, z, rot });
        for (const a of [-1.7, 1.7]) { const [px, pz] = pt(a, d); pots.push({ x: px, z: pz, rot: 6.28 * hash01(px), size: 0.92 + 0.16 * hash01(pz) }); }
        break;
      }
    }
  }
  return { seats, pots };
}

// ---------- Models. Fronts face +z, origin on the ground.
/** Pale granite with a rounded top, knee high unless h (m) says otherwise. */
export const bollardStone = (T, h = 0.7, hex = '#787a7d') => {
  const profile = [[0.15, -0.1], [0.145, 0.1], [0.13, h - 0.1], [0.118, h - 0.05], [0.08, h - 0.015], [0, h]];
  return weathered(model(T, [[new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), 14), hex]]), h);
};

const BLUE = '#1f56a8', WHITE = '#f1f2ef';
/** An adult holding a child's hand, as on sign E7, in front of z. */
export function walkers(T, y, z) {
  const limb = (x, v, h, turn, w) => [new T.BoxGeometry(w, h, 0.003).rotateZ(turn).translate(x, y + v, z), WHITE];
  const person = (x, foot, s) => [
    [new T.CircleGeometry(0.036 * s, 14).translate(x, y + foot + 0.4 * s, z + 0.002), WHITE],
    limb(x, foot + 0.265 * s, 0.17 * s, 0, 0.075 * s),
    limb(x + 0.032 * s, foot + 0.09 * s, 0.2 * s, 0.24, 0.033 * s), limb(x - 0.032 * s, foot + 0.09 * s, 0.2 * s, -0.24, 0.033 * s),
  ];
  return [...person(-0.07, -0.2, 1), ...person(0.115, -0.2, 0.66), limb(-0.13, 0.045, 0.16, -0.3, 0.024), limb(0.015, 0.02, 0.15, 0.85, 0.024), limb(0.165, -0.03, 0.1, 0.35, 0.018)];
}
export const walkSign = (T) => model(T, [[cyl(T, 0.03, 0.03, 2.75, 5, 0, 1.375, 0), '#8b9196'], [box(T, 0.6, 0.6, 0.02, 0, 2.45, 0.03), BLUE], ...walkers(T, 2.45, 0.043)]);
export const walkSignFine = (T) => weathered(model(T, [
  ...pole(T, 0.03, 0.03, 2.8, '#9aa1a6'),
  [plate(T, 0.62, 0.62, 0.018, 0.045, 0, 2.45, 0.022), '#eef0ee'], [plate(T, 0.585, 0.585, 0.003, 0.035, 0, 2.45, 0.04), BLUE],
  [box(T, 0.1, 0.03, 0.05, 0, 2.62, 0.005), '#5d6368'], [box(T, 0.1, 0.03, 0.05, 0, 2.28, 0.005), '#5d6368'],
  ...walkers(T, 2.45, 0.046),
]), 2.7);

/** A concrete block with a wooden seat. */
export const seatGeo = (T) => {
  const parts = [[plate(T, 1.9, 0.4, 0.46, 0.015, 0, 0.2, -0.23, 0.012), '#85868a'], [box(T, 1.8, 0.03, 0.4, 0, 0.41, 0), '#2b2c2c']];
  for (let i = 0; i < 5; i++) parts.push([plate(T, 1.84, 0.04, 0.082, 0.006, 0, 0.445, -0.235 + i * 0.097), ['#96765a', '#8b6c51', '#a08063', '#8f7158', '#997a5f'][i]]);
  return weathered(model(T, parts), 0.5);
};

/** A black pot with soil and the stem of a small tree. */
export const potGeo = (T) => {
  const profile = [[0.27, 0], [0.3, 0.03], [0.4, 0.56], [0.43, 0.58], [0.43, 0.63], [0.39, 0.63], [0.37, 0.55]];
  return weathered(model(T, [
    [new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), 20), '#26282a'],
    [new T.CircleGeometry(0.375, 16).rotateX(-Math.PI / 2).translate(0, 0.565, 0), '#3b2f25'],
    [cyl(T, 0.02, 0.032, 1.2, 7, 0.01, 1.15, 0), '#6a5f52'],
    ...[[0.5, 0.6], [2.4, 0.5], [4.4, 0.65]].map(([a, l]) => [new T.CylinderGeometry(0.008, 0.016, l, 5).translate(0, l / 2, 0).rotateZ(0.55).rotateY(a).translate(0.01, 1.62, 0), '#6a5f52']),
  ]), 1);
};

/** Its crown: sprays of photographed leaves, the first picture of public/materials/leaves.webp. */
export const crownGeo = (T) => {
  const rand = rng(5), pos = [], nor = [], col = [], uv = [], c = new T.Color(LEAF[0]).multiplyScalar(2.5), V = (x, y, z) => new T.Vector3(x, y, z); // the mean of the picture is 0.4
  const jitter = (k) => V(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(k);
  for (let i = 0, n = 44; i < n; i++) {
    const h = 1 - (1.8 * (i + 0.5)) / n, a = i * 2.39996 + rand(), w = Math.sqrt(1 - h * h), k = i % 3 ? 0.72 + 0.28 * rand() : 0.35;
    const out = V(Math.cos(a) * w, h, Math.sin(a) * w), p = out.clone().multiply(V(0.5, 0.6, 0.5)).multiplyScalar(k).add(V(0.01, 2.05, 0));
    const size = 0.42 + 0.2 * rand(), v = out.clone().add(jitter(1.3)).add(V(0, 0.2, 0)).normalize(), side = V(0, 0, 0).crossVectors(v, V(rand(), rand(), rand())).normalize();
    const foot = p.clone().addScaledVector(v, -0.45 * size), shade = (0.4 + 0.6 * k) * (0.75 + 0.25 * (h + 1) / 2) * (0.88 + 0.24 * rand());
    for (const [s, t] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) {
      const q = foot.clone().addScaledVector(side, s * size * 0.5).addScaledVector(v, t * size), m = q.clone().sub(V(0, 1.95, 0)).normalize().lerp(out, 0.4).normalize();
      pos.push(q.x, q.y, q.z); nor.push(m.x, m.y, m.z); col.push(c.r * shade, c.g * shade, c.b * shade); uv.push((0.5 + s * 0.49) / 3, 0.01 + 0.98 * t);
    }
  }
  const g = new T.BufferGeometry();
  for (const [name, data, n] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uv, 2]]) g.setAttribute(name, new T.Float32BufferAttribute(data, n));
  return g;
};

/** The square planters in Kronhuset's yard: how far along the house from its door and out from its front, m, and how they are turned. */
export const TUBS = [[-18, 4.7, 0.1], [-8.4, 4.8, -0.06], [6.6, 4.9, 0.05], [19.1, 4.8, 0]];
/** A dark grey cube with a rim and soil. */
export const tubGeo = (T) => weathered(model(T, [
  [box(T, 0.8, 0.8, 0.8, 0, 0.41, 0), '#3d3f42'],
  ...[-1, 1].flatMap((s) => [[box(T, 0.84, 0.05, 0.06, 0, 0.815, s * 0.39), '#484a4d'], [box(T, 0.06, 0.05, 0.72, s * 0.39, 0.815, 0), '#484a4d']]),
  [box(T, 0.73, 0.02, 0.73, 0, 0.81, 0), '#3b2f25'],
]), 0.8);
/** What grows in it: a low mound, and ivy hanging over its sides. Made of the leaves of crownGeo. */
export const ivyGeo = (T) => {
  const mound = crownGeo(T).translate(0, -2.05, 0).scale(0.72, 0.3, 0.72).translate(0, 0.92, 0);
  const ivy = crownGeo(T).translate(0, -2.05, 0).rotateY(1).scale(1.02, 0.42, 1.02).translate(0, 0.62, 0), dark = ivy.attributes.color;
  for (let i = 0; i < dark.array.length; i++) dark.array[i] *= 0.7;
  return mergeGeometries([mound, ivy]);
};
