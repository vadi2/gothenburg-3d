// Level entrances. Houses of after 2000 have no steps at the street door: where the ground lies lower, a landing of concrete with
// a ramp leads up to it. A low one slopes straight out; a higher one runs along the wall, uphill, with a handrail, and stays off the street.
import { PLAIN, F_RAISED, STEPS } from '../styles.js';

const WIDE = 0.95, DEEP = 1.45, OUT = 1.0; // m: half the width of the landing, how far out it reaches, and that of one that slopes straight out
const LEVEL = 0.03, LOW = 0.2, SLOPE = 1 / 8, FAR = 8;   // m of rise up to which it slopes straight out; how steep; longest ramp along the wall
const CONCRETE = { r: 0.27, g: 0.262, b: 0.245 }, STEEL = { r: 0.06, g: 0.065, b: 0.07 }; // linear

/**
 * Landing and ramp at a door `rise` metres above the ground, at (x, z) on a wall that runs along (ex, ez), seen from outside to the right.
 * `back`, `ahead`: metres of wall on either side of the door. `solid` gets the outline [x, z, ...] of one with a handrail,
 * which no bike can ride through. Returns false, and draws nothing, where no ramp fits.
 */
export function ramp(t, ctx, x, z, y, rise, ex, ez, back, ahead, solid) {
  if (rise < LEVEL) return true;
  const nx = -ez, nz = ex, { f, c, n, first, last } = t; // the wall it is drawn in the middle of goes on where it was
  const spot = (s, o) => [x + ex * s + nx * o, z + ez * s + nz * o], ground = (s, o) => { const [px, pz] = spot(s, o); return ctx.heightAt(px, pz); };
  let side = 0, long = 0;
  if (rise > LOW) {
    for (const d of [1, -1]) {
      const most = Math.min(FAR, (d > 0 ? ahead : back) - WIDE - 0.1);
      let run = 0.5;
      while (run <= most && y - run * SLOPE > Math.min(ground(d * (WIDE + run), 0.2), ground(d * (WIDE + run), DEEP)) - 0.02) run += 0.25;
      if (run <= most && (!side || run < long)) { side = d; long = run; }
    }
    if (!side) return false;
  }
  const low = y - rise - 1;
  // For the shader: metres along and across, how far the point lies from the front edge, and how far the inner corner does.
  const quad = (normal, pts) => {
    t.setNormal(...normal);
    for (const [s, h, o, off, inner] of pts) { const [px, pz] = spot(s, o); t.vert(px, h, pz, normal[1] > 0.5 ? s : s + o, normal[1] > 0.5 ? o : y - h, off, inner); }
    t.quad();
  };
  const top = (s0, s1, o0, o1, h) => quad([0, 1, 0], [[s0, h(s0, o1), o1, 0, o1 - o0], [s1, h(s1, o1), o1, 0, o1 - o0], [s1, h(s1, o0), o0, o1 - o0, o1 - o0], [s0, h(s0, o0), o0, o1 - o0, o1 - o0]]);
  const front = (s0, s1, o, h) => quad([nx, 0, nz], [[s0, low, o, 9, 18], [s1, low, o, 9, 18], [s1, h(s1, o), o, 0, 9], [s0, h(s0, o), o, 0, 9]]);
  const end = (s, d, o0, o1, h) => {
    const pts = [[s, low, o0, 9, 18], [s, low, o1, 9, 18], [s, h(s, o1), o1, 0, 9], [s, h(s, o0), o0, 0, 9]];
    quad([ex * d, 0, ez * d], d < 0 ? pts : [pts[1], pts[0], pts[3], pts[2]]);
  };
  const flat = () => y, done = () => Object.assign(t, { f, c, n, first, last });
  t.setCorners(false, false);
  t.setFac(PLAIN, 0, STEPS, F_RAISED);
  t.setColor(CONCRETE);
  if (!side) {
    let run = 0.4;
    while (run < 3 && y - run * SLOPE > Math.min(ground(-WIDE, OUT + run), ground(WIDE, OUT + run)) - 0.02) run += 0.2;
    const o1 = OUT + run, h = (s, o) => y - Math.max(0, o - OUT) * SLOPE;
    top(-WIDE, WIDE, 0, OUT, flat); top(-WIDE, WIDE, OUT, o1, h);
    for (const d of [-1, 1]) { end(d * WIDE, d, 0, OUT, flat); end(d * WIDE, d, OUT, o1, h); }
    front(-WIDE, WIDE, o1, h);
    done();
    return true;
  }
  const from = side * WIDE, to = side * (WIDE + long), h = (s) => y - Math.max(0, s * side - WIDE) * SLOPE, a = Math.min(from, to), b = Math.max(from, to);
  top(-WIDE, WIDE, 0, DEEP, flat); top(a, b, 0, DEEP, h);
  front(-WIDE, WIDE, DEEP, flat); front(a, b, DEEP, h);
  end(-from, -side, 0, DEEP, flat); end(to, side, 0, DEEP, h);
  // Handrails along the open edge of the ramp, on round the landing and back to the wall.
  t.setFac(PLAIN, 0, 1, F_RAISED);
  t.setColor(STEEL);
  const bar = ([s0, y0, o0], [s1, y1, o1], r) => { // from one point to another, square, r metres half as thick
    const ds = s1 - s0, dz = o1 - o0, l = Math.hypot(ds, dz), up = l < 0.01, a = up ? 1 : ds / l, c = up ? 0 : dz / l; // (a, c): the way it runs, (c, -a): across
    const face = (ns, no, pts) => { t.setNormal(ex * ns + nx * no, 0, ez * ns + nz * no); for (const [s, py, o] of pts) { const [px, pz] = spot(s, o); t.vert(px, py, pz, 0.1, 4, 0, 5); } t.quad(); };
    const side_ = (qs, qo, ws, wo) => face(qs, qo, up // (qs, qo) points out of this side, (ws, wo) to the right along it
      ? [[s0 + (qs - ws) * r, y0, o0 + (qo - wo) * r], [s0 + (qs + ws) * r, y0, o0 + (qo + wo) * r], [s0 + (qs + ws) * r, y1, o0 + (qo + wo) * r], [s0 + (qs - ws) * r, y1, o0 + (qo - wo) * r]]
      : [[0, -r], [1, -r], [1, r], [0, r]].map(([w, h_]) => { const v = ws * a + wo * c > 0 ? w : 1 - w; return [s0 + ds * v + qs * r, y0 + (y1 - y0) * v + h_, o0 + dz * v + qo * r]; }));
    side_(-c, a, a, c); side_(c, -a, -a, -c);
    if (up) { side_(1, 0, 0, -1); side_(-1, 0, 0, 1); return; }
    t.setNormal(0, 1, 0);
    for (const [v, w] of [[0, 1], [1, 1], [1, -1], [0, -1]]) { const [px, pz] = spot(s0 + ds * v - c * r * w, o0 + dz * v + a * r * w); t.vert(px, y0 + (y1 - y0) * v + r, pz, 0.1, 4, 0, 5); }
    t.quad();
  };
  const edge = DEEP - 0.08, line = [[to - side * 0.05, edge], [from, edge], [0.08 * side - from, edge], [0.08 * side - from, 0.08]];
  for (let i = 0; i < 3; i++) {
    const [s0, o0] = line[i], [s1, o1] = line[i + 1], posts = Math.max(1, Math.round(Math.hypot(s1 - s0, o1 - o0) / 1.5));
    for (let k = i ? 1 : 0; k <= posts; k++) { const s = s0 + ((s1 - s0) * k) / posts, o = o0 + ((o1 - o0) * k) / posts; bar([s, h(s) - 0.05, o], [s, h(s) + 0.9, o], 0.018); }
    for (const [up, r] of [[0.9, 0.022], [0.5, 0.012]]) bar([s0, h(s0) + up, o0], [s1, h(s1) + up, o1], r);
  }
  done();
  solid.push([[-from, 0], [to, 0], [to, DEEP], [-from, DEEP]].flatMap(([s, o]) => spot(s, o)));
  return true;
}
