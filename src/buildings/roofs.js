// Roofs and what stands on them: planes, parapets, skylights, chimneys, church towers.
import { insetRing } from './shapes.js';
import { DORMER, DORMER_FRONT, ROOF_METAL, LANDSHOVDING, STONE, LAMELLA, WOOD, CHURCH, PLAIN, F_RAISED, SMOOTH } from './styles.js';

// How far the roof reaches out over the walls, in metres.
export const EAVES = { [LANDSHOVDING]: 0.5, [STONE]: 0.35, [LAMELLA]: 0.45, [WOOD]: 0.4, [CHURCH]: 0.35 };
// Flat roofs of real buildings (not sheds) lie behind a parapet with a sheet-metal coping; the big ones carry plant.
export const PARAPET = 0.7, COPING = 0.35, PLANT_AREA = 500;
/** Has a flat roof of so many m², so many m up, a parapet? */
export const behindParapet = (area, h) => area > 300 && h > 5;

// Nordstan is one outline on the map but eight blocks around indoor streets in real life. Its glazed street
// roofs run between the notches that the street doors leave in the outline: [x0, y0, x1, y1] in metres.
export const ARCADES = { Nordstan: [[92, 47, 214, 87], [95, 228, 136, 240], [153, 72, 115, 230]] };
// The map gives these churches one height for the whole outline. Metres east/north; `naves` are the ridged roofs as
// [centre x, y, axis in degrees, half length, half width], `tower` is [x, y, half width, wall top, spire top].
// Tower heights are from the parishes' own pages, except Tyska kyrkan's (an estimate: old sources only say it is
// taller than Haga's). Positions are read off the outlines; wall heights and most colours are by eye.
export const STEEPLES = {
  'Oscar Fredriks kyrka': { eaves: 15, wall: '#7b564b', brick: 1, roof: '#4b5056', cap: '#495356', top: 'spire', turrets: 9,
    tower: [-1154.1, -1162.5, 3.4, 34, 70], naves: [[-1168.5, -1180.8, 11, 26, 9.5], [-1150.5, -1177.3, 101, 18, 5.5]] },
  Hagakyrkan: { eaves: 11, wall: '#a99873', brick: 1, roof: '#4b5056', cap: '#a89a80', top: 'spire', turrets: 6,
    tower: [-293.7, -907.7, 3.6, 28, 49], naves: [[-274.5, -909.4, 176, 17.5, 7.5], [-270.5, -910.5, 86, 14, 4.5]] },
  'Örgryte nya kyrka': { eaves: 12, wall: '#85604f', brick: 1, roof: '#6fa18f', cap: '#7f9f92', top: 'spire', turrets: 5,
    tower: [2291.3, -493.7, 4.4, 36, 59], naves: [[2296.8, -482, 67, 17, 8], [2299.5, -476.5, 155, 14, 5]] },
  // Its tower's top: the length of its shadow in the aerial photos of 2023 and 2025
  'Västra Frölunda kyrka': { eaves: 6, wall: '#b7b2a6', roof: '#666e6d', cap: '#74a898', top: 'spire', turrets: 0,
    tower: [-2708.3, -6499.6, 3.4, 20, 40], naves: [[-2686.5, -6494.5, 12.4, 19.2, 8.85], [-2680.6, -6492.2, 102.4, 7.7, 2.8]] },
  'Sankt Pauli kyrka': { eaves: 12, roof: '#8fb9a5', cap: '#8fb9a5', top: 'spire', turrets: 0,
    tower: [2168, 793.9, 3.9, 30, 46], naves: [[2183.5, 797, 8, 16.5, 11.5]] },
  'Tyska kyrkan': { eaves: 11, roof: '#4b5056', cap: '#7f9f92', top: 'lantern', turrets: 0,
    tower: [-133, -60.4, 4.4, 33, 52], naves: [[-117, -55.8, 16, 20, 9.2]] },
};

/** Roof as planes [a, b, c]: height above eaves = min(a*x + b*y + c). Covers every convex OSM roof shape. */
export function roofPlanes(shape, { cx, cy, ax, ay, hl, hw }, rise) {
  const out = [];
  // A plane rising inwards from the side whose outward direction is (nx, ny), `half` away from the centre.
  const side = (nx, ny, half, slope, lift = 0) => out.push([-nx * slope, -ny * slope, lift + slope * (half + nx * cx + ny * cy)]);
  const s = rise / hw;
  const long = (slope, lift) => { side(-ay, ax, hw, slope, lift); side(ay, -ax, hw, slope, lift); };
  const ends = (slope, lift) => { side(ax, ay, hl, slope, lift); side(-ax, -ay, hl, slope, lift); };
  switch (shape) {
    case 'hipped': long(s); ends(s); break;
    case 'half_hipped': long(s); ends(s * 1.2, rise * 0.55); break;
    case 'pyramidal': long(s); ends(rise / hl); break;
    case 'gambrel': long(s * 1.9); long(s * 0.5, rise * 0.5); break;
    case 'mansard': long(s * 1.9); ends(s * 1.9); long(s * 0.4, rise * 0.55); ends(s * 0.4, rise * 0.55); break;
    case 'round': long(s * 2.2); long(s * 0.9, rise * 0.35); long(s * 0.25, rise * 0.75); break;
    case 'dome': long(s * 2.2); ends(s * 2.2); long(s * 0.6, rise * 0.45); ends(s * 0.6, rise * 0.45); break;
    case 'skillion': side(ay, -ax, hw, Math.min(s / 2, 0.3)); break;
    case 'lean_to': side(ay, -ax, hw, s); break; // one slope as well, as steep as its pitch
    default: long(s); // gabled, saltbox and anything unknown
  }
  return out;
}

/** One more plane, for a gabled roof whose end towards the point `at` is hipped. */
export function hipEnd({ cx, cy, ax, ay, hl, hw }, rise, at) {
  const s = rise / hw, e = (at[0] - cx) * ax + (at[1] - cy) * ay < 0 ? -s : s;
  return [-e * ax, -e * ay, s * hl + e * (ax * cx + ay * cy)];
}

/** Two slopes that meet in a ridge between two points, [x, y, height above the eaves] from the middle of the box round `outer`, and come down to the eaves at the corner farthest from it on each side. */
export function foldedRoof(outer, [p, q]) {
  const middle = (o) => { const list = outer.filter((_, i) => i % 2 === o); return (Math.min(...list) + Math.max(...list)) / 2; };
  const x0 = p[0] + middle(0), y0 = p[1] + middle(1), ux = q[0] - p[0], uy = q[1] - p[1], len = ux * ux + uy * uy, rise = (q[2] - p[2]) / len;
  return [1, -1].map((side) => {
    let far = 0, fall = 0; // both across the ridge, in lengths of it
    for (let i = 0; i < outer.length; i += 2) {
      const dx = outer[i] - x0, dy = outer[i + 1] - y0, d = (side * (ux * dy - uy * dx)) / len;
      if (d > far) { far = d; fall = (p[2] + rise * (ux * dx + uy * dy)) / d; }
    }
    const s = (side * fall) / len, a = rise * ux + s * uy, b = rise * uy - s * ux;
    return [a, b, p[2] - a * x0 - b * y0];
  });
}

export function roofAt(planes, x, y) {
  let m = Infinity;
  for (const p of planes) { const e = p[0] * x + p[1] * y + p[2]; if (e < m) m = e; }
  return m;
}

/** Parameters 0..1 along an edge where the roof line bends (gable tops). */
export function edgeCuts(planes, x, y, dx, dy) {
  const cuts = [0];
  for (let i = 0; i < planes.length; i++) for (let k = i + 1; k < planes.length; k++) {
    const p = planes[i], q = planes[k];
    const e0 = (p[0] - q[0]) * x + (p[1] - q[1]) * y + p[2] - q[2], de = (p[0] - q[0]) * dx + (p[1] - q[1]) * dy;
    if (Math.abs(de) < 1e-6) continue;
    const s = -e0 / de;
    if (s < 0.01 || s > 0.99) continue;
    const px = x + dx * s, py = y + dy * s;
    if (p[0] * px + p[1] * py + p[2] <= roofAt(planes, px, py) + 1e-4) cuts.push(s);
  }
  if (cuts.length > 2) cuts.sort((a, b) => a - b);
  cuts.push(1);
  return cuts;
}

export const STACK = 11;            // numbers per stack: x, y, z of the lowest, wall direction east/north, half width, storey, count, r, g, b

/** Glazed gable roof: centre, direction of the ridge, half length, half width, foot height and rise. */
export function skylight(t, cx, cy, ax, ay, hl, hw, y, rise) {
  const at = (u, v) => [cx + ax * u - ay * v, cy + ay * u + ax * v], sl = Math.hypot(hw, rise);
  for (const e of [1, -1]) {
    // One slope, then the gable at the end it runs towards.
    const [ax0, ay0] = at(-hl * e, -hw * e), [bx, by] = at(hl * e, -hw * e), [rx, ry] = at(hl * e, 0), [qx, qy] = at(-hl * e, 0);
    t.setNormal(ay * e * rise / sl, hw / sl, ax * e * rise / sl);
    t.vert(ax0, y, -ay0, 0, 0, 0, 0); t.vert(bx, y, -by, 2 * hl, 0, 0, 0);
    t.vert(rx, y + rise, -ry, 2 * hl, sl, 0, 0); t.vert(qx, y + rise, -qy, 0, sl, 0, 0);
    t.quad();
    const [cx1, cy1] = at(hl * e, hw * e);
    t.setNormal(ax * e, 0, -ay * e);
    t.vert(bx, y, -by, 0, 0, 0, 0); t.vert(cx1, y, -cy1, 2 * hw, 0, 0, 0); t.vert(rx, y + rise, -ry, hw, rise, 0, 0);
    t.tri(t.nv - 3, t.nv - 2, t.nv - 1);
  }
}

/** A square glass roof with four slopes, `half` from the middle to each side; [half its length, half its width] for a long one with a ridge. */
export function pyramid(t, cx, cy, ax, ay, half, y, rise) {
  if (half.length) {
    const [l, w] = half, sl = Math.hypot(w, rise), at = (u, v, up, tu, tv) => t.vert(cx + ax * u - ay * v, y + up, -(cy + ay * u + ax * v), tu, tv, 0, 0);
    for (const s of [1, -1]) {
      t.setNormal((ay * s * rise) / sl, w / sl, (ax * s * rise) / sl); at(-l * s, -w * s, 0, 0, 0); at(l * s, -w * s, 0, 2 * l, 0); at((l - w) * s, 0, rise, 2 * l - w, sl); at((w - l) * s, 0, rise, w, sl); t.quad();
      t.setNormal((ax * s * rise) / sl, w / sl, (-ay * s * rise) / sl); at(l * s, -w * s, 0, 0, 0); at(l * s, w * s, 0, 2 * w, 0); at((l - w) * s, 0, rise, w, sl); t.tri(t.nv - 3, t.nv - 2, t.nv - 1);
    }
    return;
  }
  const sl = Math.hypot(half, rise);
  for (const [ux, uy] of [[ax, ay], [-ay, ax], [-ax, -ay], [ay, -ax]]) { // outwards from each side
    const at = (e) => [cx + (ux - uy * e) * half, cy + (uy + ux * e) * half], [px, py] = at(-1), [qx, qy] = at(1);
    t.setNormal(ux * rise / sl, half / sl, -uy * rise / sl);
    t.vert(px, y, -py, 0, 0, 0, 0); t.vert(qx, y, -qy, 2 * half, 0, 0, 0); t.vert(cx, y + rise, -cy, half, sl, 0, 0);
    t.tri(t.nv - 3, t.nv - 2, t.nv - 1);
  }
}

/** A tent of sheet on a square tower: `ring` its walls in metres, `y` their top; `over`: how far it stands out over them, `cross`: the colour of a cross on its tip. */
export function tent(t, ring, y, { rise, sheet, over = 0.15, cross }, seed, col) {
  const cx = (ring[0] + ring[4]) / 2, cy = (ring[1] + ring[5]) / 2, dx = ring[2] - ring[0], dy = ring[3] - ring[1], L = Math.hypot(dx, dy), ax = dx / L, ay = dy / L, half = L / 2 + over;
  t.setColor(col.set(sheet)); t.setFac(ROOF_METAL, seed, 0, 0);
  pyramid(t, cx, cy, ax, ay, half, y, rise);
  if (over > 0.15) { // from below one would look through it
    t.setNormal(0, -1, 0);
    for (const [u, v] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) t.vert(cx + (ax * u - ay * v) * half, y, -(cy + (ay * u + ax * v) * half), 0, 0, 0, 0);
    t.quad();
  }
  if (!cross) return;
  t.setColor(col.set(cross));
  const bar = (u0, u1, y0, y1) => { // along the tower's first wall, seen from both sides
    for (const e of [1, -1]) {
      const at = (u, h) => t.vert(cx + ax * u * e + ay * 0.05 * e, h, -(cy + ay * u * e - ax * 0.05 * e), 0, 0, 0, 0);
      t.setNormal(ay * e, 0, ax * e); at(u0, y0); at(u1, y0); at(u1, y1); at(u0, y1); t.quad();
    }
  };
  const top = y + rise; bar(-0.09, 0.09, top - 0.4, top + 2); bar(-0.55, 0.55, top + 1.15, top + 1.33);
}

/** Openings with a round arch, painted on the walls `ring` of a tower: [metres from the middle of the wall, foot above `y0`, width, height up to the arch, colour, and the one way its wall faces, or none for all four]. */
export function archedOpenings(t, ring, y0, list, seed, col) {
  t.setFac(PLAIN, seed, 1, F_RAISED);
  for (let i = 0; i < ring.length; i += 2) {
    const k = (i + 2) % ring.length, dx = ring[k] - ring[i], dy = ring[k + 1] - ring[i + 1], L = Math.hypot(dx, dy), ax = dx / L, ay = dy / L;
    for (const [along, foot, w, h, colour, to] of list) {
      if (to && ay * to[0] - ax * to[1] < 0.7) continue;
      const at = (u, v) => t.vert(ring[i] + ax * (L / 2 + along + u) + ay * 0.04, y0 + foot + v, -(ring[i + 1] + ay * (L / 2 + along + u) - ax * 0.04), 0, 4, 0, 5), r = w / 2;
      t.setColor(col.set(colour)); t.setNormal(ay, 0, ax);
      at(-r, 0); at(r, 0); at(r, h); at(-r, h); t.quad();
      for (let q = 0; q < 6; q++) { at(0, h); for (const a of [q, q + 1]) at(Math.cos(a * Math.PI / 6) * r, h + Math.sin(a * Math.PI / 6) * r); t.tri(t.nv - 3, t.nv - 2, t.nv - 1); }
    }
  }
}

/** Coping on top of the walls and the inner face down to the sunken roof. */
export function parapet(t, rings, inner, y1, y0, color, seed) {
  t.setColor(color); t.setFac(PLAIN, seed, 1, F_RAISED);
  for (let q = 0; q < rings.length; q++) {
    const r = rings[q], s = inner[q], n = r.length;
    for (let i = 0; i < n; i += 2) {
      const k = (i + 2) % n, dx = s[k] - s[i], dy = s[k + 1] - s[i + 1], L = Math.hypot(dx, dy);
      if (L < 0.01) continue;
      t.setNormal(0, 1, 0);
      t.vert(r[i], y1, -r[i + 1], 0, 4, 0, 5); t.vert(r[k], y1, -r[k + 1], 0, 4, 0, 5);
      t.vert(s[k], y1, -s[k + 1], 0, 4, 0, 5); t.vert(s[i], y1, -s[i + 1], 0, 4, 0, 5);
      t.quad();
      t.setNormal(-dy / L, 0, -dx / L);
      t.vert(s[i], y1, -s[i + 1], 0, 4, 0, 5); t.vert(s[k], y1, -s[k + 1], 0, 4, 0, 5);
      t.vert(s[k], y0, -s[k + 1], 0, 4, 0, 5); t.vert(s[i], y0, -s[i + 1], 0, 4, 0, 5);
      t.quad();
    }
  }
}

/** A board along the top of the walls, a little proud of them. */
export function fascia(t, rings, y0, y1, color, seed) {
  t.setColor(color); t.setFac(PLAIN, seed, 1, F_RAISED);
  for (const r of rings) {
    const o = insetRing(r, -0.05), n = r.length;
    if (!o) continue;
    for (let i = 0; i < n; i += 2) {
      const k = (i + 2) % n, dx = o[k] - o[i], dy = o[k + 1] - o[i + 1], L = Math.hypot(dx, dy);
      if (L < 0.01) continue;
      t.setNormal(dy / L, 0, dx / L);
      t.vert(o[i], y0, -o[i + 1], 0, 4, 0, 5); t.vert(o[k], y0, -o[k + 1], 0, 4, 0, 5);
      t.vert(o[k], y1, -o[k + 1], 0, 4, 0, 5); t.vert(o[i], y1, -o[i + 1], 0, 4, 0, 5);
      t.quad();
      t.setNormal(0, 1, 0);
      t.vert(o[i], y1, -o[i + 1], 0, 4, 0, 5); t.vert(o[k], y1, -o[k + 1], 0, 4, 0, 5);
      t.vert(r[k], y1, -r[k + 1], 0, 4, 0, 5); t.vert(r[i], y1, -r[i + 1], 0, 4, 0, 5);
      t.quad();
    }
  }
}

export function chimney(t, cx, cy, ax, ay, hu, hv, y0, y1) {
  const c = [[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv]].map(([u, v]) => [cx + ax * u - ay * v, cy + ay * u + ax * v]);
  for (let i = 0; i < 4; i++) {
    const [px, py] = c[i], [qx, qy] = c[(i + 1) % 4];
    const L = Math.hypot(qx - px, qy - py), H = y1 - y0;
    t.setNormal((qy - py) / L, 0, (qx - px) / L);
    t.vert(px, y0, -py, 0, 0, L, H); t.vert(qx, y0, -qy, L, 0, L, H);
    t.vert(qx, y1, -qy, L, H, L, H); t.vert(px, y1, -py, 0, H, L, H);
    t.quad();
  }
  t.setNormal(0, 1, 0);
  for (const [x, y] of c) t.vert(x, y1, -y, 0, 0, 1, 1);
  t.quad();
}

/** Sides of an n-sided drum, cone or spire around a vertical axis, with flat sides facing `turn`; v counts from yv. Without yv it is sheet roofing. */
export function drum(t, cx, cy, n, turn, r0, y0, r1, y1, yv) {
  const sheet = yv === undefined, H = sheet ? 0 : y1 - yv; // the shader takes these measures of a sheet roof for a row of skylights
  if (sheet) yv = y0;
  const step = (2 * Math.PI) / n, k = Math.cos(step / 2), run = (r0 - r1) * k, sl = Math.hypot(run, y1 - y0);
  for (let i = 0; i < n; i++) {
    const a = turn + (i - 0.5) * step, b = a + step, m = a + step / 2, L = 2 * r0 * Math.sin(step / 2), in_ = (1 - r1 / r0) * L / 2;
    const h = (y1 - y0) / sl;
    t.setNormal(Math.cos(m) * h, run / sl, -Math.sin(m) * h);
    t.vert(cx + Math.cos(a) * r0, y0, -cy - Math.sin(a) * r0, 0, y0 - yv, sheet ? 0 : L, H);
    t.vert(cx + Math.cos(b) * r0, y0, -cy - Math.sin(b) * r0, L, y0 - yv, sheet ? 0 : L, H);
    t.vert(cx + Math.cos(b) * r1, y1, -cy - Math.sin(b) * r1, L - in_, y1 - yv, sheet ? 0 : L, H);
    t.vert(cx + Math.cos(a) * r1, y1, -cy - Math.sin(a) * r1, in_, y1 - yv, sheet ? 0 : L, H);
    t.quad();
  }
}

// Caps of corner towers: [share of the radius, height in radii] from the foot up.
const CAPS = {
  dome: [[1, 0], [0.97, 0.3], [0.82, 0.62], [0.58, 0.88], [0.2, 1.02], [0.16, 1.28], [0.02, 1.65]],
  onion: [[0.95, 0], [1.1, 0.25], [1.05, 0.5], [0.72, 0.8], [0.34, 1.08], [0.12, 1.45], [0.02, 2.3]],
  hood: [[1, 0], [0.76, 0.55], [0.5, 1.4], [0.24, 2.5], [0.02, 3.8]],
  cone: [[1, 0], [0.78, 0.4], [0.46, 1.15], [0.02, 2.4]],
  tent: [[1, 0], [0.02, 0.42]],
  shell: [[1, 0], [0.95, 0.3], [0.8, 0.56], [0.52, 0.76], [0.02, 0.86]],
  swept: [[1, 0], [0.7, 0.4], [0.46, 0.95], [0.28, 1.6], [0.17, 2.3], [0.02, 2.36]], // cut off at the top, as under a railing
  ball: [[1, 0], [0.4, 0.05], [0.4, 0.5], [0.8, 0.9], [1.05, 1.8], [0.85, 2.8], [0.4, 3.4], [0.1, 3.7], [0.02, 6]], // a ball under a spike, on a small post
  hat: [[1, 0], [0.02, 0.6]], // low, as on a tower room
  plate: [[1, 0], [0.02, 0.25]], // lower still, over a whole round house
};

/**
 * A round tower on a corner, `towers` of a look:
 * [x, y,
 * radius,
 * cap,
 * metres above the eaves,
 * floors left out at the foot,
 * colour of the cap, colour of what stands above the eaves].
 * It takes windows from the same shader as the walls, so its storeys line up with them.
 */
export function cornerTower(t, [cx, cy, r, shape, up = 0, skip = 1], y0, yE, floors, style, flags, seed, wall, trim, sheet) {
  const above = () => { t.setColor(trim); t.setFac(SMOOTH, seed, 1, F_RAISED | (trim.equals(wall) ? flags : 0)); }; // in the walls' own colour it is brick where they are, otherwise render
  const n = Math.max(6, Math.min(10, Math.floor((2 * Math.PI * r) / 2.1))), H = yE - y0, foot = y0 + (H / floors) * skip, turn = 0.3, top = yE + up;
  t.setColor(wall); t.setFac(style, seed, floors, flags | F_RAISED);
  if (foot < yE - 1) {
    // Storeys count from the ground, whatever floor the tower starts on.
    const step = (2 * Math.PI) / n;
    for (let i = 0; i < n; i++) {
      const a = turn + (i - 0.5) * step, b = a + step, m = a + step / 2, L = 2 * r * Math.sin(step / 2);
      t.setNormal(Math.cos(m), 0, -Math.sin(m));
      t.vert(cx + Math.cos(a) * r, foot, -cy - Math.sin(a) * r, 0, foot - y0, L, H);
      t.vert(cx + Math.cos(b) * r, foot, -cy - Math.sin(b) * r, L, foot - y0, L, H);
      t.vert(cx + Math.cos(b) * r, yE, -cy - Math.sin(b) * r, L, H, L, H);
      t.vert(cx + Math.cos(a) * r, yE, -cy - Math.sin(a) * r, 0, H, L, H);
      t.quad();
    }
    if (skip) { above(); drum(t, cx, cy, n, turn, r * 0.35, foot - 0.9, r + 0.08, foot, y0); }
  }
  above();
  drum(t, cx, cy, n, turn, r + 0.02, yE - 0.1, r + 0.02, top, y0); // heights from the ground, as for the walls: render is damp and dark at its foot
  // The cornice is as round as the cap and flares out from inside the flat sides, so neither shows an open underside.
  drum(t, cx, cy, 16, turn, r * 0.86, top - 0.5, r + 0.26, top - 0.12, y0);
  drum(t, cx, cy, 16, turn, r + 0.26, top - 0.12, r + 0.26, top, y0);
  t.setColor(sheet); t.setFac(ROOF_METAL, seed, 0, 0);
  outline(t, CAPS[shape], cx, cy, 16, turn, r + 0.26, top, r);
}

/** A roof with the outline `c`, [share of `w`, height as a share of `r`] from the eaves up, on `n` sides. */
function outline(t, c, cx, cy, n, turn, w, y, r) {
  for (let i = 0; i + 1 < c.length; i++) drum(t, cx, cy, n, turn, c[i][0] * w, y + c[i][1] * r, c[i + 1][0] * w, y + c[i + 1][1] * r);
}

// Outlines of roofs on square towers: [share of half the tower's width, height as a share of the same]. They start at the wall, so that none shows an open underside.
const POINTS = {
  spire: [[1, -0.2], [1.2, -0.1], [1.2, 0.05], [0.72, 1.45], [0.66, 1.5], [0.66, 2.6], [0.92, 2.65], [0.36, 3.9], [0.3, 4.6], [0.02, 8]], // two skirts under a needle, as at Tomten in Gårda
  stepped: [[1, -0.12], [1.12, -0.05], [1.12, 0.05], [0.84, 0.7], [0.68, 1.1], [0.66, 1.55], [0.46, 1.65], [0.4, 1.9], [0.05, 2.15], [0.02, 3]], // a curved skirt, a lantern and a cap, as on the spinning mill there
};

/** Roof of sheet on a square tower with the walls `ring`, from height `y` up. */
export function pointedRoof(t, ring, y, shape) {
  const n = ring.length / 2, mean = (o) => ring.reduce((a, v, i) => (i % 2 === o ? a + v / n : a), 0);
  const cx = mean(0), cy = mean(1), half = Math.hypot(ring[2] - ring[0], ring[3] - ring[1]) / 2, turn = Math.atan2(ring[3] - ring[1], ring[2] - ring[0]);
  outline(t, POINTS[shape], cx, cy, 4, turn, half * Math.SQRT2, y, half);
}

/** Flat square or octagonal top of a drum. */
export function lid(t, cx, cy, n, turn, r, y) {
  const start = t.nv, tris = [];
  t.setNormal(0, 1, 0);
  for (let i = 0; i < n; i++) { const a = turn + ((i - 0.5) * 2 * Math.PI) / n; t.vert(cx + Math.cos(a) * r, y, -cy - Math.sin(a) * r, 0, 4, 0, 5); if (i > 1) tris.push([0, i - 1, i]); }
  t.faces(start, tris);
}

/** The stretch [from, to] at height `v` up a slope whose outline is `uv` (u along the eaves, v up the slope), or null. */
export function slopeSpan(uv, v) {
  let from = Infinity, to = -Infinity;
  for (let i = 0; i < uv.length; i += 2) {
    const k = (i + 2) % uv.length, a = uv[i + 1] - v, b = uv[k + 1] - v;
    if (a > 0 === b > 0) continue;
    const u = uv[i] + ((uv[k] - uv[i]) * a) / (a - b);
    from = Math.min(from, u); to = Math.max(to, u);
  }
  return from < to ? [from, to] : null;
}

/** The side of the sky a slope faces: N, E, S or W. */
export function sideOf(east, south) {
  if (Math.abs(east) > Math.abs(south)) return east > 0 ? 'E' : 'W';
  return south > 0 ? 'S' : 'N';
}

/** Where a row of roof windows fits on a slope: [start, length, height up the slope], or null. */
export function rowOfLights(uv, share) {
  let top = -Infinity;
  for (let i = 1; i < uv.length; i += 2) top = Math.max(top, uv[i]);
  if (top < 2.4) return null;
  const at = Math.max(1.2, top * 0.48), lo = slopeSpan(uv, at - 0.75), hi = slopeSpan(uv, at + 0.75);
  if (!lo || !hi) return null;
  const a = Math.max(lo[0], hi[0]) + 0.8, b = Math.min(lo[1], hi[1]) - 0.8, L = (b - a) * share;
  return L < 2 ? null : [a + (b - a - L) * 0.5, L, at];
}

/**
 * Dormer with a window on a slope that rises `slope` metres per metre inwards. (x, y) is the middle of its front, `z` the height
 * of the sill; (dx, dy) runs along the eaves with the house on the left. `arch`: its roof is a barrel that rises this much;
 * `wide`: so many windows beside each other in one box. `lid`: its flat roof rises this much per metre inwards, less than `slope`, and so reaches further up.
 */
export function dormer(t, x, y, z, dx, dy, slope, color, lead, seed, arch = 0, wide = 1, lid = 0) {
  const [W, H] = DORMER, w = W * wide / 2, deep = H / (slope - lid), top = H + lid * deep, over = 0.12, fall = 0.1;
  const at = (u, d) => [x + dx * u - dy * d, y + dy * u + dx * d]; // d metres into the roof
  const put = (u, d, h, s, v, L = 0, e = 0) => { const [px, py] = at(u, d); t.vert(px, z + h, -py, s, v, L, e); };
  t.setColor(color); t.setFac(DORMER_FRONT, seed, 0, 0); t.setNormal(dy, 0, dx);
  const own = Math.abs(Math.round((x * 7 + y * 13) * 10)) % 97 + 1; // which window it is, for its curtains and lamps
  for (let q = 0; q < wide; q++) {
    const a = W * q - w, b = a + W;
    put(a, 0, 0, 0, 0, 0, own + q); put(b, 0, 0, W, 0, 0, own + q); put(b, 0, H, W, H, 0, own + q); put(a, 0, H, 0, H, 0, own + q);
    t.quad();
  }
  t.setFac(ROOF_METAL, seed, 0, 0);
  for (const e of [-1, 1]) {
    t.setNormal(dx * e, 0, -dy * e);
    const i = t.nv;
    put(w * e, 0, 0, 0.1, 0); put(w * e, deep, top, 0.1 + deep, top); put(w * e, 0, H, 0.1, H);
    if (e > 0) t.tri(i, i + 1, i + 2); else t.tri(i, i + 2, i + 1);
  }
  if (arch) {
    const n = 6, up = (i) => { const a = (i / n) * Math.PI; return [-Math.cos(a) * w, H + Math.sin(a) * arch]; };
    t.setNormal(dy, 0, dx);
    const i0 = t.nv; // the half circle over the window
    for (let i = 0; i <= n; i++) { const [u, h] = up(i); put(u, 0, h, u + 9, h); }
    for (let i = 1; i < n; i++) t.tri(i0, i0 + i + 1, i0 + i);
    t.setColor(lead);
    for (let i = 0; i < n; i++) {
      const [a, h] = up(i), [b, g] = up(i + 1), m = ((i + 0.5) / n) * Math.PI, out = -Math.cos(m);
      t.setNormal(dx * out, Math.sin(m), -dy * out);
      put(a, 0, h, i * 0.3, 0); put(b, 0, g, i * 0.3 + 0.3, 0); put(b, g / slope, g, i * 0.3 + 0.3, deep); put(a, h / slope, h, i * 0.3, deep);
      t.quad();
    }
    return;
  }
  const back = deep + fall / (slope - lid), low = H + 0.02 - lid * over, high = H + fall + lid * back, up = 1 / Math.hypot(1, lid);
  t.setColor(lead); t.setNormal(dy * lid * up, up, dx * lid * up);
  put(-w - over, -over, low, 0, 0); put(w + over, -over, low, W, 0); put(w + over, back, high, W, deep); put(-w - over, back, high, 0, deep);
  t.quad();
}

/** Coping of a chimney: a slab a little wider than the stack. */
export function stackTop(t, x, y, ax, ay, hu, hv, z) { chimney(t, x, y, ax, ay, hu + 0.07, hv + 0.07, z - 0.16, z + 0.02); }

/** The wall of `ring` nearest to (cx, cy) that is at least `w` long: its direction, the spot on it, how far along that lies (`s`), and its length. */
export function wallNear(ring, cx, cy, w) {
  const n = ring.length;
  let near = Infinity, best = { ux: 1, uy: 0, mx: cx, my: cy, s: w / 2, L: w };
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n, dx = ring[k] - ring[i], dy = ring[k + 1] - ring[i + 1], L = Math.hypot(dx, dy);
    if (L < w) continue;
    const s = Math.max(w / 2, Math.min(L - w / 2, ((cx - ring[i]) * dx + (cy - ring[i + 1]) * dy) / L)), mx = ring[i] + (dx / L) * s, my = ring[i + 1] + (dy / L) * s, d = Math.hypot(mx - cx, my - cy);
    if (d < near) { near = d; best = { ux: dx / L, uy: dy / L, mx, my, s, L }; }
  }
  return best;
}

/**
 * A flat bay with a pointed gable over it, on the wall nearest to a point, `bays` of a look:
 * [x, y,
 * width,
 * metres from its top floor to the tip,
 * floors left out at the foot,
 * metres it ends above the eaves,
 * metres it stands out; with this and no floor left out it has the plinth of the walls beside it,
 * its own colour instead of that of the walls].
 * It stands half a metre out and ends one floor above the eaves if nothing else is said, so its windows
 * line up with those beside it.
 */
export function gabledBay(t, [cx, cy, w, tip, skip = 1, rise, out], ring, y0, yE, floors, style, flags, seed, wall, trim, sheet, sheetStyle) {
  const OUT = out ?? 0.5, DEEP = 5, fh = (yE - y0) / floors, up = rise ?? fh, H = yE - y0 + up, foot = y0 + fh * skip, rows = rise ? floors : floors + 1, yS = y0 + H, yT = yS + tip, raised = out && !skip ? 0 : F_RAISED;
  const { ux, uy, mx, my } = wallNear(ring, cx, cy, w);
  const nx = uy, ny = -ux; // out of the wall
  const v = (u, d, y, a, b, c, e) => t.vert(mx + ux * u + nx * d, y, -(my + uy * u + ny * d), a, b, c, e);
  const face = (a, up, c) => t.setNormal(ux * a + nx * c, up, -(uy * a + ny * c));
  const h = w / 2, sl = Math.hypot(h, tip);
  t.setColor(wall); t.setFac(style, seed, rows, flags | raised);
  face(0, 0, 1); v(-h, OUT, foot, 0, foot - y0, w, H); v(h, OUT, foot, w, foot - y0, w, H); v(h, OUT, yS, w, H, w, H); v(-h, OUT, yS, 0, H, w, H); t.quad();
  // The cheeks and the gable itself have no windows.
  t.setFac(style | (15 << 4), seed, rows, flags | raised);
  // The moulding under the eaves stays off the gable. A landshövdingehus keeps its real height: the shader reads from it where the stone floor ends.
  const G = style === LANDSHOVDING ? H : H + 20;
  face(-1, 0, 0); v(-h, -DEEP, foot, 0, foot - y0, DEEP + OUT, G); v(-h, OUT, foot, DEEP + OUT, foot - y0, DEEP + OUT, G); v(-h, OUT, yS, DEEP + OUT, H, DEEP + OUT, G); v(-h, -DEEP, yS, 0, H, DEEP + OUT, G); t.quad();
  face(1, 0, 0); v(h, OUT, foot, 0, foot - y0, DEEP + OUT, G); v(h, -DEEP, foot, DEEP + OUT, foot - y0, DEEP + OUT, G); v(h, -DEEP, yS, DEEP + OUT, H, DEEP + OUT, G); v(h, OUT, yS, 0, H, DEEP + OUT, G); t.quad();
  face(0, 0, 1); const a = t.nv; v(-h, OUT, yS, 0, H, w, G); v(h, OUT, yS, w, H, w, G); v(0, OUT, yT, h, H + tip, w, G); t.tri(a, a + 1, a + 2);
  face(0, 0, -1); v(h, -DEEP, yE, 0, H - up, w, G); v(-h, -DEEP, yE, w, H - up, w, G); v(-h, -DEEP, yS, w, H, w, G); v(h, -DEEP, yS, 0, H, w, G); t.quad();
  const b = t.nv; v(h, -DEEP, yS, 0, H, w, G); v(-h, -DEEP, yS, w, H, w, G); v(0, -DEEP, yT, h, H + tip, w, G); t.tri(b, b + 1, b + 2);
  // Underside, and a coping along both slopes that stands a little proud.
  t.setColor(trim); t.setFac(SMOOTH, seed, 1, F_RAISED);
  face(0, -1, 0); v(-h, 0, foot, 0, foot - y0, w, G); v(h, 0, foot, w, foot - y0, w, G); v(h, OUT, foot, w, foot - y0 + OUT, w, G); v(-h, OUT, foot, 0, foot - y0 + OUT, w, G); t.quad();
  const C = 0.32, P = OUT + 0.1, top = (C * sl) / h; // as wide as this, and as far out
  for (const e of [-1, 1]) {
    const x0 = e * h, up = [[x0, yS - 0.25], [x0, yS + top - 0.12], [0, yT + top - 0.12], [0, yT - 0.12]];
    face(0, 0, 1); for (const [x, y] of e < 0 ? up.slice().reverse() : up) v(x, P, y, x + h, y - y0, w, G);
    t.quad();
    face((e * tip) / sl, h / sl, 0); // its top
    for (const [x, y, d] of e < 0 ? [[x0, up[1][1], P], [0, up[2][1], P], [0, up[2][1], P - 0.45], [x0, up[1][1], P - 0.45]] : [[0, up[2][1], P], [x0, up[1][1], P], [x0, up[1][1], P - 0.45], [0, up[2][1], P - 0.45]]) v(x, d, y, d, y - y0, w, G);
    t.quad();
  }
  t.setColor(sheet); t.setFac(sheetStyle, seed, 0, 0);
  for (const e of [-1, 1]) {
    face((e * tip) / sl, h / sl, 0);
    const q = [[e * h, OUT, yS], [0, OUT, yT], [0, -DEEP, yT], [e * h, -DEEP, yS]];
    for (const [x, d, y] of e < 0 ? q : [q[1], q[0], q[3], q[2]]) v(x, d, y, d, x ? 0 : sl, 0, 0);
    t.quad();
  }
}
