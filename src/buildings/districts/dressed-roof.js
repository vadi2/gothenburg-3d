// What stands on and before a ridged roof that somebody read off an aerial photo, for houses with `b.dressed`: low dormers under tiles whose roofs run up
// into the slope, chimneys, roof windows and timber porches before a door. All of it goes into the mesh of the houses, so it costs no draw calls.
import { DORMER, DORMER_FRONT, F_BRICK, F_RAISED, PLAIN, ROOF_METAL, WOOD } from '../styles.js';
import { chimney, dormer, roofAt, stackTop } from '../roofs.js';

const SILL = 0.45, HIGH = 1.3, FALL = 0.36; // m above the eaves and from there to the roof of a dormer; how steep that roof is
const ROUND = 1.5, EDGE = 0.18, THICK = 0.12, STEP = 0.05;

/** A frame with its middle at x, z and `ux, uz` along the ridge: u along it, v across it, to the right. */
export function houseFrame(x, z, degrees) {
  const a = degrees * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a);
  const of = (east, north) => { const dx = east - x, dz = -north - z; return [dx * ux + dz * uz, dz * ux - dx * uz]; };
  return {
    ux, uz, of,
    at: (u, v) => [x + ux * u - uz * v, -(z + uz * u + ux * v)], // x east, y north; `of` is the way back
    /** Where a ring in decimetres begins and ends along the ridge, and its middle across it. */
    reach: (ring) => {
      const ps = Array.from({ length: ring.length / 2 }, (_, i) => of(ring[2 * i] / 10, ring[2 * i + 1] / 10)), us = ps.map((p) => p[0]), vs = ps.map((p) => p[1]);
      return { from: Math.min(...us), to: Math.max(...us), across: (Math.min(...vs) + Math.max(...vs)) / 2 };
    },
  };
}

/** The rectangle of `body` as far as the house reaches, `from` to `to` along the ridge, in decimetres. */
export function trimmed(frame, [a, b, c, d], from, to) {
  const u0 = Math.max(a, from), u1 = Math.min(b, to);
  return [[u0, c], [u1, c], [u1, d], [u0, d]].flatMap(([u, v]) => frame.at(u, v).map((n) => n * 10));
}

/** `roof`: planes over `yE`; `wall`, `tiles`: colours; `style`: what covers the roof; `ground(x, y)`: height of the ground;
 * `ramps`: gets the outlines of what stands on the ground here, to be made solid. `place`: x, z, degrees of the frame; the house goes to a worker, which takes no functions. */
export function dressRoof(t, { place, dormers, chimneys, lights, porches, deep, annexe, eyes: [lead, eyes = []] = [], corners }, { roof, yE, base, wall, tiles, style, seed, cap, ramps, ground }) {
  const frame = houseFrame(...place), { cx, cy, hl, hw } = roof.box, { ux, uz, at } = frame, up = (u, v) => roofAt(roof.planes, ...at(u, v));
  const [middle, away] = frame.of(cx, cy); // where the middle of the ridge lies in the frame
  const P = (u, y, v, a, b, l = 0, e = 0) => { const [x, n] = at(u, v); t.vert(x, y, -n, a, b, l, e); };
  /** A normal: along the ridge, up, across it. */
  const N = (u, y, v) => { const l = Math.hypot(u, y, v); t.setNormal((ux * u - uz * v) / l, y / l, (uz * u + ux * v) / l); };
  /** Four corners [u, y, v], counter-clockwise from outside, with texture coordinates in metres; the normal follows from them. */
  const quad = (p, q, r, s) => {
    const a = q.map((n, i) => n - p[i]), b = s.map((n, i) => n - p[i]), wide = Math.hypot(...a), high = Math.hypot(...b);
    N(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]);
    P(...p, 0, 0, wide, high); P(...q, wide, 0, wide, high); P(...r, wide, high, wide, high); P(...s, 0, high, wide, high); t.quad();
  };
  const plain = (colour, flags = 0) => { t.setColor(colour); t.setFac(PLAIN, seed, 1, F_RAISED | flags); };
  const box = (u0, u1, y0, y1, v0, v1) => {
    quad([u0, y0, v1], [u1, y0, v1], [u1, y1, v1], [u0, y1, v1]); quad([u1, y0, v0], [u0, y0, v0], [u0, y1, v0], [u1, y1, v0]);
    quad([u1, y0, v1], [u1, y0, v0], [u1, y1, v0], [u1, y1, v1]); quad([u0, y0, v0], [u0, y0, v1], [u0, y1, v1], [u0, y1, v0]);
    quad([u0, y1, v1], [u1, y1, v1], [u1, y1, v0], [u0, y1, v0]);
  };
  const solid = (u0, u1, v0, v1) => ramps.push([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].flatMap(([u, v]) => { const [x, n] = at(u, v); return [x, -n]; }));
  /** The underside of a roof. */
  const under = (u0, u1, y, v0, v1) => quad([u0, y, v0], [u1, y, v0], [u1, y, v1], [u0, y, v1]);
  const dark = wall.clone().multiplyScalar(0.7);

  t.setDepth(0);
  for (const [side, u, wide, sheet] of dormers) {
    const v = (d) => away + side * d, a = u - wide / 2, b = u + wide / 2, [l, r] = side > 0 ? [a, b] : [b, a]; // left and right seen from outside
    let front = hw; while (front > 0 && up(u, v(front)) < SILL) front -= STEP;
    const top = Math.min(HIGH, up(u, v(0)) - SILL - 0.35), y0 = yE + SILL;
    if (top < 0.8) continue;
    let back = front; while (back > 0 && up(u, v(back)) < SILL + top + FALL * (front - back)) back -= STEP;
    const y1 = y0 + top, yB = y1 + FALL * (front - back), n = Math.max(1, Math.round(wide / DORMER[0]));
    t.setColor(wall); t.setFac(DORMER_FRONT, seed, 0, 0); N(0, 0, side);
    for (let q = 0; q < n; q++) {
      const p0 = l + (r - l) * q / n, p1 = l + (r - l) * (q + 1) / n, id = Math.abs(Math.round((p0 * 7 + u * 13 + y0) * 10)) % 97 + 1, [W, H] = DORMER;
      P(p0, y0, v(front), 0, 0, 0, id); P(p1, y0, v(front), W, 0, 0, id); P(p1, y1, v(front), W, H, 0, id); P(p0, y1, v(front), 0, H, 0, id); t.quad();
    }
    plain(dark);
    for (const [e, s] of [[a, -1], [b, 1]]) { // the cheeks
      N(s, 0, 0); const i = t.nv;
      P(e, y0, v(front), 0, 0, 1, 1); P(e, y1, v(front), 0, 1, 1, 1); P(e, yB, v(back), 1, 1, 1, 1);
      if (s * side > 0) t.tri(i, i + 2, i + 1); else t.tri(i, i + 1, i + 2);
    }
    const out = front + EDGE, yF = y1 - FALL * EDGE + THICK, L = l - side * EDGE, R = r + side * EDGE, yT = yB + THICK, end = Math.max(0, back - THICK);
    quad([L, yF - THICK, v(out)], [R, yF - THICK, v(out)], [R, yF, v(out)], [L, yF, v(out)]);
    for (const [e, s] of [[L, 1], [R, -1]]) { const foot = [e, yF - THICK, v(out)], high = [e, yT - THICK, v(back)], c = [e, yT, v(end)], d = [e, yF, v(out)]; if (s > 0) quad(high, foot, d, c); else quad(foot, high, c, d); }
    t.setColor(sheet ? cap.set(sheet) : tiles); t.setFac(sheet ? ROOF_METAL : style, seed, 0, 0);
    const run = Math.hypot(out - end, yT - yF), len = Math.abs(R - L), o = u + 40; // whole courses, not the row of roof windows the shader would read from a length
    N(0, out - end, side * (yT - yF));
    P(L, yF, v(out), o, 0); P(R, yF, v(out), o + len, 0); P(R, yT, v(end), o + len, run); P(L, yT, v(end), o, run); t.quad();
  }

  for (const [side, along] of eyes) { // small round ones, half way up
    const s = side === 'A' || side === 'L' ? -1 : 1, end = side === 'A' || side === 'B';
    const spot = (d) => (end ? at(middle + s * (hl - d), away + along) : at(along, away + s * (hw - d)));
    let d = 0; while (d < hw && roofAt(roof.planes, ...spot(d)) < ROUND) d += STEP;
    const [x, y] = spot(d), [ox, oy] = end ? [s * ux, -s * uz] : [-s * uz, -s * ux]; // outwards, east and north
    dormer(t, x, y, yE + ROUND, -oy, ox, ROUND / d, wall, cap.set(lead), seed, 0.4);
  }

  if (annexe) {
    const [u0, u1, v0, v1, high, colour] = annexe, y = base + high;
    t.setColor(wall); t.setFac(WOOD, seed, 1, F_BRICK | F_RAISED);
    box(u0, u1, Math.min(...[u0, u1].flatMap((u) => [v0, v1].map((v) => ground(...at(u, v))))) - 0.3, y, v0, v1);
    t.setColor(cap.set(colour)); t.setFac(ROOF_METAL, seed, 0, 0);
    box(u0 - 0.2, u1 + 0.2, y, y + 0.2, v0 - 0.2, v1 + 0.2); under(u0 - 0.2, u1 + 0.2, y, v0 - 0.2, v1 + 0.2);
    solid(u0, u1, v0, v1);
  }

  if (corners) {
    plain(cap.set(corners));
    for (const e of [-1, 1]) for (const s of [-1, 1]) box(middle + e * hl - 0.13, middle + e * hl + 0.13, base + 0.3, yE - 0.1, away + s * hw - 0.13, away + s * hw + 0.13);
  }

  for (const u of chimneys) {
    const [x, y] = at(u, away), high = yE + up(u, away) + 1.05;
    plain(cap.set('#8a5a49'), F_BRICK); chimney(t, x, y, ux, -uz, 0.5, 0.34, high - 2, high);
    plain(cap.set('#8d8880')); stackTop(t, x, y, ux, -uz, 0.5, 0.34, high);
  }

  for (const u of lights) { // their middle 1.1 m out from the ridge, measured level
    const d0 = 0.75, d1 = 1.45, y = (d) => yE + up(u, away + d) + 0.09, corner = (e, d, lift) => [u + e, y(d) + lift, away + d];
    const put = (g, lift) => { const e = 0.36 - g; quad(corner(-e, d1 - g, lift), corner(e, d1 - g, lift), corner(e, d0 + g, lift), corner(-e, d0 + g, lift)); };
    plain(cap.set('#5a5855')); put(0, 0);
    plain(cap.set('#3a4650')); put(0.08, 0.02);
  }

  for (const o of porches) porch(o);

  /** A porch of dark timber before a door: a stone foot with stairs down its side, posts, rails and a little gable of tiles. */
  function porch([side, mid, wide, depth]) {
    const s = side === 'A' || side === 'L' ? -1 : 1, end = side === 'A' || side === 'B';
    // p along the wall, q out from it
    const F = (p, y, q) => (end ? [middle + s * (hl + q), y, p] : [p, y, away + s * (hw + q)]);
    const flip = end ? s < 0 : s > 0;
    const block = (p0, p1, y0, y1, q0, q1) => { const [a, b] = [F(p0, 0, q0), F(p1, 0, q1)]; box(Math.min(a[0], b[0]), Math.max(a[0], b[0]), y0, y1, Math.min(a[2], b[2]), Math.max(a[2], b[2])); };
    const low = (p, q) => { const k = F(p, 0, q); return ground(...at(k[0], k[2])); };
    const a = mid - wide / 2, b = mid + wide / 2, earth = Math.min(low(a, depth), low(b, depth), low(mid, 0)), floor = Math.max(base + deep, low(mid, depth) + 0.15), sill = floor + 2.15, post = 0.11;
    plain(cap.set('#8f8a82')); block(a, b, earth - 0.4, floor, 0, depth);
    let n = 1, drop = 0;
    for (let i = 0; i < 4; i++) { drop = floor - low(b + n * 0.27, depth - 0.5); n = Math.max(1, Math.min(14, Math.ceil(drop / 0.18))); } // the ground falls along the flight
    for (let i = 1; i < n; i++) block(b + (i - 1) * 0.27, b + i * 0.27, Math.min(earth, floor - drop) - 0.5, floor - i * drop / n, depth - 1.05, depth);
    const [p, q] = [F(a, 0, 0), F(b, 0, depth)], plan = [0, 2].map((i) => [Math.min(p[i], q[i]), Math.max(p[i], q[i])]);
    solid(...plan[0], ...plan[1]);
    plain(dark); under(...plan[0], sill, ...plan[1]);
    for (const p of [a, b - post]) block(p, p + post, floor, sill, depth - post, depth);
    block(a, b, sill, sill + 0.16, depth - post, depth);
    for (const p of [a, b - post]) block(p, p + post, sill, sill + 0.16, 0, depth);
    block(a, b, floor + 0.85, floor + 0.93, depth - 0.07, depth); block(a, a + 0.07, floor + 0.85, floor + 0.93, 0, depth);
    for (let p = a + 0.2; p < b - 0.1; p += 0.16) block(p, p + 0.04, floor, floor + 0.85, depth - 0.05, depth - 0.01);
    for (let q = 0.14; q < depth - 0.1; q += 0.16) block(a + 0.01, a + 0.05, floor, floor + 0.85, q, q + 0.04);
    // The door in the wall behind it, with small panes at the top.
    plain(cap.set('#dcd8cc')); block(mid - 0.68, mid + 0.68, floor, floor + 2.12, 0, 0.05);
    plain(cap.set('#46604c')); block(mid - 0.48, mid + 0.48, floor, floor + 2.02, 0, 0.07);
    plain(cap.set('#4a5a60')); for (const p of [-0.3, 0, 0.3]) block(mid + p - 0.12, mid + p + 0.12, floor + 1.35, floor + 1.85, 0, 0.08);
    // Its gable: boards in the front, tiles on both slopes.
    const y0 = sill + 0.14, rise = Math.min(wide * 0.36, Math.max(0.25, yE - y0 + (end ? 0.1 : 0.8))), h = wide / 2 + 0.22, k = rise / (wide / 2), out = depth + 0.25;
    plain(dark);
    { const i = t.nv, c = [F(a, y0, depth), F(b, y0, depth), F(mid, y0 + rise, depth)]; if (end) N(s, 0, 0); else N(0, 0, s); for (const p of c) P(...p, 0, 0, 1, 1); if (flip) t.tri(i, i + 1, i + 2); else t.tri(i, i + 2, i + 1); }
    t.setColor(tiles); t.setFac(style, seed, 0, 0);
    const down = y0 + rise - h * k + 0.06, peak = y0 + rise + 0.06, slope = Math.hypot(h, peak - down);
    let back = 0.1; if (!end) while (back < hw && yE + up(mid, away + s * (hw - back)) < peak) back += STEP; // the ridge runs on into the slope of the house
    for (const e of [-1, 1]) {
      const c = [[mid + e * h, down, out], [mid + e * h, down, -0.1], [mid, peak, -back], [mid, peak, out]], w = [[40, 0], [40 + out, 0], [40 + out + back, slope], [40, slope]];
      if (end) N(0, h, e * (peak - down)); else N(e * (peak - down), h, 0);
      const order = (e > 0) === flip ? [0, 1, 2, 3] : [1, 0, 3, 2];
      for (const i of order) P(...F(...c[i]), ...w[i]);
      t.quad();
      if (end) N(0, -h, -e * (peak - down)); else N(-e * (peak - down), -h, 0);
      for (const i of order.toReversed()) { const [p, y, q] = c[i]; P(...F(p, y - 0.05, q), ...w[i]); } // from below
      t.quad();
    }
    plain(dark);
    for (const e of [-1, 1]) { const [p, q, r, o] = [[mid + e * h, down - 0.14, out], [mid, peak - 0.14, out], [mid, peak, out], [mid + e * h, down, out]].map((c) => F(...c)); if ((e < 0) === flip) quad(p, q, r, o); else quad(q, p, o, r); }
  }
}
