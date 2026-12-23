// Roofs and what stands on them: planes, parapets, skylights, chimneys, church towers.
import { insetRing } from './shapes.js';
import { DORMER, DORMER_FRONT, ROOF_METAL, LANDSHOVDING, STONE, LAMELLA, WOOD, CHURCH, PLAIN, F_BRICK, F_RAISED } from './styles.js';

// How far the roof reaches out over the walls, in metres.
export const EAVES = { [LANDSHOVDING]: 0.5, [STONE]: 0.35, [LAMELLA]: 0.45, [WOOD]: 0.4, [CHURCH]: 0.35 };
// Flat roofs of real buildings (not sheds) lie behind a parapet with a sheet-metal coping; the big ones carry plant.
export const PARAPET = 0.7, COPING = 0.35, PLANT_AREA = 500;

// Nordstan is one outline on the map but eight blocks around indoor streets in real life. Its glazed street
// roofs run between the notches that the street doors leave in the outline: [x0, y0, x1, y1] in metres.
export const ARCADES = { Nordstan: [[92, 47, 214, 87], [95, 228, 136, 240], [153, 72, 115, 230]] };
// The map gives these churches one height for the whole outline. Metres east/north; `naves` are the ridged roofs as
// [centre x, y, axis in degrees, half length, half width], `tower` is [x, y, half width, wall top, spire top].
// Tower heights are from the parishes' own pages, except Tyska kyrkan's (an estimate: old sources only say it is
// taller than Haga's). Positions are read off the outlines; wall heights and most colours are by eye.
export const STEEPLES = {
  'Oscar Fredriks kyrka': { eaves: 15, wall: '#7b564b', brick: 1, roof: '#4b5056', cap: '#7f9f92', top: 'spire', turrets: 9,
    tower: [-1189.7, -1184.9, 4.6, 40, 71], naves: [[-1168.5, -1180.8, 11, 26, 9.5], [-1150.5, -1177.3, 101, 18, 5.5]] },
  Hagakyrkan: { eaves: 11, wall: '#a99873', brick: 1, roof: '#4b5056', cap: '#a89a80', top: 'spire', turrets: 6,
    tower: [-293.7, -907.7, 3.6, 28, 49], naves: [[-274.5, -909.4, 176, 17.5, 7.5], [-270.5, -910.5, 86, 14, 4.5]] },
  'Örgryte nya kyrka': { eaves: 12, wall: '#85604f', brick: 1, roof: '#4b5056', cap: '#7f9f92', top: 'spire', turrets: 5,
    tower: [2291.3, -493.7, 4.4, 36, 59], naves: [[2296.8, -482, 67, 17, 8], [2299.5, -476.5, 155, 14, 5]] },
  'Sankt Pauli kyrka': { eaves: 12, roof: '#4b5056', cap: '#5c6064', top: 'spire', turrets: 0,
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
    default: long(s); // gabled, saltbox and anything unknown
  }
  return out;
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
};

/**
 * A round tower on a corner: [x, y, radius, cap, metres above the eaves, floors left out at the foot].
 * It takes windows from the same shader as the walls, so its storeys line up with them.
 */
export function cornerTower(t, [cx, cy, r, shape, up = 0, skip = 1], y0, yE, floors, style, flags, seed, wall, trim, sheet) {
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
    if (skip) { t.setColor(trim); t.setFac(PLAIN, seed, 1, F_RAISED); drum(t, cx, cy, n, turn, r * 0.35, foot - 0.9, r + 0.08, foot, foot); }
  }
  t.setColor(trim); t.setFac(PLAIN, seed, 1, F_RAISED);
  drum(t, cx, cy, n, turn, r + 0.02, yE - 0.1, r + 0.02, top, yE);
  drum(t, cx, cy, n, turn, r + 0.22, top - 0.35, r + 0.22, top, top);
  lid(t, cx, cy, n, turn, r + 0.22, top);
  t.setColor(sheet); t.setFac(ROOF_METAL, seed, 0, 0);
  const c = CAPS[shape], w = r + 0.3, start = t.nv;
  t.setNormal(0, -1, 0); // its underside: the cap is rounder than the cornice and stands out over the flat sides
  for (let i = 0; i < 16; i++) { const a = turn + ((i - 0.5) * Math.PI) / 8; t.vert(cx + Math.cos(a) * w, top, -cy - Math.sin(a) * w, 0, 0, 0, 0); if (i > 1) t.tri(start, start + i, start + i - 1); }
  for (let i = 0; i + 1 < c.length; i++) drum(t, cx, cy, 16, turn, c[i][0] * w, top + c[i][1] * r, c[i + 1][0] * w, top + c[i + 1][1] * r);
}

/** Columns in front of an entrance with a balcony on top: (x, y) on the wall, (ax, ay) along it, the street to the right of that. */
export function portico(t, [x, y, ax, ay], y0, color, seed) {
  const W = 6, D = 1.7, H = 4.7, at = (u, v) => [x + ax * u + ay * v, y + ay * u - ax * v];
  t.setColor(color); t.setFac(PLAIN, seed, 1, F_RAISED | F_BRICK);
  for (const u of [-5.4, -2, 2, 5.4]) {
    const [cx, cy] = at(u, D - 0.45);
    drum(t, cx, cy, 10, 0, 0.42, y0 - 1, 0.42, y0 + 0.3, y0);
    drum(t, cx, cy, 10, 0, 0.32, y0 + 0.3, 0.27, y0 + H - 0.3, y0);
    drum(t, cx, cy, 10, 0, 0.27, y0 + H - 0.3, 0.42, y0 + H, y0);
  }
  const [mx, my] = at(0, D / 2);
  chimney(t, mx, my, ax, ay, W, D / 2, y0 + H, y0 + H + 0.55);
  t.setNormal(0, -1, 0);
  for (const [u, v] of [[-W, 0], [-W, D], [W, D], [W, 0]]) { const [px, py] = at(u, v); t.vert(px, y0 + H, -py, 0, 4, 0, 5); }
  t.quad();
  // The railing: three low walls.
  const [fx, fy] = at(0, D - 0.1);
  chimney(t, fx, fy, ax, ay, W, 0.1, y0 + H + 0.55, y0 + H + 1.4);
  for (const e of [-1, 1]) { const [sx, sy] = at((W - 0.1) * e, D / 2); chimney(t, sx, sy, ax, ay, 0.1, D / 2, y0 + H + 0.55, y0 + H + 1.4); }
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
 * of the sill; (dx, dy) runs along the eaves with the house on the left.
 */
export function dormer(t, x, y, z, dx, dy, slope, color, lead, seed) {
  const [W, H] = DORMER, w = W / 2, deep = H / slope, over = 0.12, fall = 0.1;
  const at = (u, d) => [x + dx * u - dy * d, y + dy * u + dx * d]; // d metres into the roof
  const put = (u, d, h, s, v, L = 0, e = 0) => { const [px, py] = at(u, d); t.vert(px, z + h, -py, s, v, L, e); };
  t.setColor(color); t.setFac(DORMER_FRONT, seed, 0, 0); t.setNormal(dy, 0, dx);
  const own = Math.abs(Math.round((x * 7 + y * 13) * 10)) % 97 + 1; // which window it is, for its curtains and lamps
  put(-w, 0, 0, 0, 0, 0, own); put(w, 0, 0, W, 0, 0, own); put(w, 0, H, W, H, 0, own); put(-w, 0, H, 0, H, 0, own);
  t.quad();
  t.setFac(ROOF_METAL, seed, 0, 0);
  for (const e of [-1, 1]) {
    t.setNormal(dx * e, 0, -dy * e);
    const i = t.nv;
    put(w * e, 0, 0, 0.1, 0); put(w * e, deep, H, 0.1 + deep, H); put(w * e, 0, H, 0.1, H);
    if (e > 0) t.tri(i, i + 1, i + 2); else t.tri(i, i + 2, i + 1);
  }
  t.setColor(lead); t.setNormal(0, 1, 0);
  const back = deep + fall / slope;
  put(-w - over, -over, H + 0.02, 0, 0); put(w + over, -over, H + 0.02, W, 0); put(w + over, back, H + fall, W, deep); put(-w - over, back, H + fall, 0, deep);
  t.quad();
}

/** Coping of a chimney: a slab a little wider than the stack. */
export function stackTop(t, x, y, ax, ay, hu, hv, z) { chimney(t, x, y, ax, ay, hu + 0.07, hv + 0.07, z - 0.16, z + 0.02); }
