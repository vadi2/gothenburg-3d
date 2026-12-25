// Builds the bodies of the cars in specs.js: a finer tool than buildVehicle in src/traffic/models.js, for shapes that people know.
// Both give the same kind of geometry (colour, part, hub per vertex), so the same shader draws them.
//
// A body has three parts:
//   the wall   goes round the car. `plan` is its outline from above, `section` how far the side comes in at each height,
//              `nose` and `rump` the same for the front and rear face, `top` the height of its upper edge along the car,
//              `relief(z, y)` how much further in the side lies in places: doors between wings that stand out.
//              `press(z, y, top)` the same for what is pressed into the sides of a modern car, see `pressed`; not drawn far away.
//   the decks  bonnet, boot and the ledge under the side windows, stretched between the wall and the foot of the cabin.
//   the cabin  a shell between two rows of points, `foot` and `head`; the panes and pillars lie between numbered points.
// Everything else is laid on those surfaces, so it follows their curves. +z = forward, +x = left, metres, y = 0 is the road.
import { onPane } from './panes.js';
import { Mesher, PART as P, interior, wheel, REFLECTOR } from '../../traffic/models.js';

export const COLOR = {
  PAINT: [0xffffff, P.PAINTED], CHROME: [0xb9bdc1, P.GLOSSY], MIRROR: [0xb9bdc3, P.GLOSSY], GAP: [0x0a0b0c, P.FIXED], NET: [0x0e1215, P.FIXED], BLACK: [0x1b1d1f, P.FIXED], GLOSS: [0x101214, P.GLOSSY],
  PANE: [0x12181d, P.GLOSSY], HOUSING: [0x2a2e33, P.GLOSSY], LENS: [0xf4f3ea, P.HEADLIGHT], RED: [0xa80f0c, P.BRAKE_LIGHT], REFLECTOR: [REFLECTOR, P.GLOSSY], WHITE: [0xd8d9d6, P.GLOSSY],
  PLATE: [0xeeeeea, P.FIXED], DASH: [0x1d1f22, P.CABIN], LINER: [0x8b8a85, P.CABIN], UNDER: [0x0a0b0c, P.CABIN],
};
const C = COLOR, AMBER = 0xff8a10;
/** Indicators: the shader has to know the side. */
export const BLINK = (i, j, s) => [AMBER, s > 0 ? P.BLINK_LEFT : P.BLINK_RIGHT];

const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** The smaller of two, without a corner where they are equal; never below 0. */
const soft = (a, b, k = 0.4) => Math.max(0, Math.min(a, b) - Math.max(0, k - Math.abs(a - b)) ** 2 / (4 * k));
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const range = (n, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
const sorted = (list) => { const s = [...list].sort((p, q) => p - q); return s.filter((t, i) => i === 0 || t - s[i - 1] > 1e-4); };

/** A smooth curve through [at, value] pairs that never overshoots; constant outside them. */
export function curve(points) {
  const p = [...points].sort((a, b) => a[0] - b[0]), n = p.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] ?? 0 : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  return (x) => {
    if (x <= p[0][0]) return p[0][1];
    if (x >= p[n - 1][0]) return p[n - 1][1];
    let i = 0; while (p[i + 1][0] < x) i++;
    const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, u = 1 - t;
    return p[i][1] * (1 + 2 * t) * u * u + p[i + 1][1] * t * t * (3 - 2 * t) + h * (m[i] * t * u * u - m[i + 1] * t * t * u);
  };
}

/**
 * The sides of a modern car, to give as `press`: a shoulder under the windows that leans in and so mirrors the sky, a hollow
 * right below it, and doors that go in above the sill and come out again at a crease near the bottom. Depths in metres.
 */
export const pressed = ({ axles, tyre, arch = tyre + 0.05, sill }, { shoulder = 0.034, line = 0.16, under = 0.009, door = 0.03, crease = 0.13, rise = 0.05 } = {}) => {
  const foot = (z) => sill + crease + rise * clamp((axles[0] - z) / (axles[0] - axles[1])); // the crease climbs towards the rear
  const press = (z, y, top) => {
  const d = top - y, clear = Math.min(...axles.map((w) => Math.abs(z - w))) - arch; // from the shoulder down; from the wheel arches
  let into = d < line ? shoulder * (1 - Math.max(0, d) / line) : under * Math.sin(Math.PI * clamp((d - line) / 0.2));
  const between = z < axles[0] && z > axles[1] ? smooth((clear - 0.04) / 0.3) : 0;
  const at = y - foot(z);
  if (between) into += door * between * (at < 0 ? clamp(1 + at / 0.07) : (1 - smooth(at / 0.32)));
  return into;
 };
 /** The heights where the sides bend: the rows of the wall lie on them. */
 press.lines = (z, top) => [foot(z) - 0.07, foot(z), top - line];
 return press;
};

/** Half an outline from above as a function of the way along it, 0 = front centre … 1 = rear centre. */
function outline({ f, r, W, front, rear, taper = 3 }) {
  const a = W / 2, pts = [], zf = f - front.bow, zr = r + rear.bow, mid = (f + r) / 2;
  const side = (z) => { const e = z > mid ? front : rear, u = Math.abs((z - mid) / ((z > mid ? zf : zr) - mid)); return a - (a - e.w) * u ** taper; };
  const face = (e, z0, s) => (x) => [x, z0 - s * e.bow * (x / e.w) ** 2];
  const ff = face(front, f, 1), rf = face(rear, r, -1), n = 40;
  const corner = (from, to, c) => { for (const t of range(16)) pts.push([0, 1].map((k) => (1 - t) ** 2 * from[k] + 2 * t * (1 - t) * c[k] + t * t * to[k])); };
  for (const x of range(12, 0, front.w - front.r)) pts.push(ff(x));
  corner(ff(front.w - front.r), [side(zf - front.r), zf - front.r], [front.w, zf]);
  for (const z of range(n, zf - front.r, zr + rear.r)) pts.push([side(z), z]);
  corner([side(zr + rear.r), zr + rear.r], rf(rear.w - rear.r), [rear.w, zr]);
  for (const x of range(12, rear.w - rear.r, 0)) pts.push(rf(x));
  const p = pts.filter((q, i) => i === 0 || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > 1e-6), at = [0];
  for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const len = at.at(-1), nor = p.map((_, i) => { const u = p[Math.max(0, i - 1)], v = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; });
  nor[0] = [0, 1]; nor[nor.length - 1] = [0, -1];
  const find = (value, s) => { // where a rising row of numbers reaches s
    let i = 0, j = p.length - 1; while (j - i > 1) { const k = (i + j) >> 1; if (value(k) <= s) i = k; else j = k; }
    return at[i] + (at[j] - at[i]) * clamp((s - value(i)) / (value(j) - value(i) || 1));
  };
  return {
    at(t) { // → x, z, and the direction outwards
      const s = clamp(t) * len; let i = 0, j = p.length - 1; while (j - i > 1) { const k = (i + j) >> 1; if (at[k] <= s) i = k; else j = k; }
      const k = (s - at[i]) / (at[j] - at[i]);
      return [lerp(p[i][0], p[j][0], k), lerp(p[i][1], p[j][1], k), lerp(nor[i][0], nor[j][0], k), lerp(nor[i][1], nor[j][1], k)];
    },
    z: (z) => find((i) => -p[i][1], -z) / len,
    front: (x) => { let i = 0; while (p[i][0] < x && i < p.length / 2) i++; return i ? (at[i - 1] + (at[i] - at[i - 1]) * (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0])) / len : 0; },
    rear: (x) => { let i = p.length - 1; while (p[i][0] < x && i > p.length / 2) i--; return i < p.length - 1 ? (at[i + 1] - (at[i + 1] - at[i]) * (x - p[i + 1][0]) / (p[i][0] - p[i + 1][0])) / len : 1; },
    corner: (at.find((s, i) => nor[i][0] >= nor[i][1])) / len, tail: at.find((s, i) => i > p.length / 2 && -nor[i][1] >= nor[i][0]) / len,
  };
}

/** A smooth line through points, addressed by their (fractional) number. */
function through(points) {
  const n = points.length - 1;
  return (t) => {
    const i = Math.min(n - 1, Math.max(0, Math.floor(t))), u = t - i, b = points[i], c = points[i + 1];
    const a = points[i - 1] ?? [-c[0], c[1]], d = points[i + 2] ?? [-b[0], b[1]]; // the other side of the car
    const gap = (p, q) => Math.max(1e-3, Math.hypot(p[0] - q[0], p[1] - q[1])), ab = gap(a, b), bc = gap(b, c), cd = gap(c, d);
    return [0, 1].map((k) => {
      const mb = bc * ((b[k] - a[k]) / ab * bc + (c[k] - b[k]) / bc * ab) / (ab + bc), mc = bc * ((c[k] - b[k]) / bc * cd + (d[k] - c[k]) / cd * bc) / (bc + cd);
      return b[k] * (1 + 2 * u) * (1 - u) ** 2 + mb * u * (1 - u) ** 2 + c[k] * u * u * (3 - 2 * u) - mc * u * u * (1 - u);
    });
  };
}

/**
 * detail: 2 = close by (interior, driver, glass one can see through), 1 = the same shape with fewer triangles and dark
 * panes, 0 = far away. Yields now and then, so that a frame can come in between. Returns { body, glass }.
 */
export function* buildCar(THREE, spec, detail) {
  if (spec.build) return yield* spec.build(THREE, spec, detail); // a car with a builder of its own
  const near = detail === 2, plain = detail === 0, pick = (...n) => n[2 - detail]; // pick(close, middle, far)
  const m = new Mesher(), glass = near ? new Mesher() : null, both = { mirror: true, seam: true };
  const { sill, axles, tyre, cabin } = spec, o = outline({ ...spec.plan, W: spec.W }), arch = spec.arch ?? tyre + 0.05;
  const f = spec.plan.f, r = spec.plan.r;

  // ---- wall
  const top = curve(spec.top), side = curve(spec.section), nose = curve(spec.nose), rump = curve(spec.rump), R = spec.edge ?? 0.05, press = plain ? null : spec.press;
  const hem = (z) => (z > axles[0] ? curveEnd(z, axles[0] + arch, f, spec.chin ?? sill) : z < axles[1] ? curveEnd(-z, -axles[1] + arch, -r, spec.skirt ?? sill) : sill); // as if there were no wheels
  const bottom = (z) => {
    let y = hem(z);
    for (const w of axles) if (Math.abs(z - w) < arch) y = Math.max(y, tyre + Math.sqrt(arch * arch - (z - w) ** 2));
    return y;
  };
  function curveEnd(z, from, to, y) { return lerp(sill, y, smooth((z - from) / Math.max(0.05, to - from))); }
  const wall = (t, y, out = 0) => { // y may be below the body: bumpers hang there
    const [x, z, nx, nz] = o.at(t), e = nz * nz, d = lerp(side(y) + (spec.relief?.(z, y) ?? 0) + (press?.(z, y, top(z)) ?? 0), nz > 0 ? nose(y) : rump(y), e) - out;
    return [Math.max(0, x - nx * d), y, z - nz * d];
  };
  const archStops = (n) => axles.flatMap((w) => range(n, 0, Math.PI).map((k) => o.z(w + Math.cos(k) * arch * 0.9999)));

  // ---- cabin: its points first, the decks need them
  const foot = through(cabin.foot), head = through(cabin.head), K = cabin.foot.length - 1, roof = curve(cabin.roof), crown = cabin.crown ?? 0.03, belt = curve(cabin.belt ?? spec.top);
  const bulge = typeof cabin.bulge === 'function' ? cabin.bulge : () => cabin.bulge ?? 0.025, brow = cabin.brow ?? 0.05;
  const shell = (t, s, out = 0) => {
    const [x0, z0] = foot(t), [x1, z1] = head(t), wide = Math.max(...cabin.head.map((p) => p[0]));
    const y0 = belt(z0) - 0.025, y1 = roof(z1) - brow - crown * (x1 / wide) ** 2, b = bulge(t) * Math.sin(Math.PI * s) + out, q = Math.hypot(x0, 0.6) ;
    const u = foot(Math.min(K, t + 0.01)), v = foot(Math.max(0, t - 0.01)), l = Math.hypot(u[0] - v[0], u[1] - v[1]) || 1, nx = -(u[1] - v[1]) / l, nz = (u[0] - v[0]) / l;
    return [Math.max(0, lerp(x0, x1, s) + nx * b * (q > 0 ? 1 : 0)), lerp(y0, y1, s), lerp(z0, z1, s) + nz * b];
  };
  const A = cabin.sides[0], B = cabin.sides[1], [ax, az] = foot(A), [, bz] = foot(B); // the front and rear corner of the cabin
  const tA = o.z(az), tB = Math.min(o.z(bz), o.tail - 0.002), tuck = 0.03;
  const footAt = (z) => { let i = A, j = B; for (let k = 0; k < 24; k++) { const c = (i + j) / 2; if (foot(c)[1] > z) i = c; else j = c; } return foot(i)[0]; };

  const nF = pick(11, 3, 2), fronts = range(nF, 0, o.corner), rears = range(nF, o.tail, 1), lampStops = near ? range(7, o.corner, o.z(f - 0.35)) : [];
  const ts = sorted([...(near ? [...(spec.stops ?? []), ...spec.doors].map(o.z) : []), ...fronts, ...rears, ...lampStops, ...archStops(pick(16, spec.press ? 7 : 5, 2)), ...(spec.press && !plain ? [o.z(axles[0] - arch - 0.01), o.z(axles[1] + arch + 0.01)] : []), tA, tB, ...range(pick(12, 2, 1), o.corner, tA), ...range(pick(10, 1, 1), tA, tB), ...range(pick(8, 1, 1), tB, o.tail)]);
  const stop = (t) => { let k = 0; ts.forEach((s, i) => { if (Math.abs(s - t) < Math.abs(ts[k] - t)) k = i; }); return k; };
  const nw = pick(press ? 13 : 9, press ? 3 : 2, spec.relief ? 2 : 1), ns = pick(4, 1, 1);
  const lip = (t, k = 1) => { // the rounded upper edge; k = 1: where the deck starts
    const z = o.at(t)[1], y = top(z), q = k * Math.PI / 2, p = wall(t, y - R, -R * (1 - Math.cos(q)));
    p[1] = y - R + R * Math.sin(q);
    return p;
  };
  // Rows along the car, on the lines where its sides bend; a wheel arch cuts them off. Rows squeezed in above the arch
  // would slant across those lines, and what the paint mirrors would get teeth there.
  const rowAt = (z, j) => {
    const lo = hem(z), hi = top(z) - R;
    if (!near || !press?.lines) return lerp(bottom(z), hi, j / nw);
    const [a, b, c] = press.lines(z, top(z)), y = [lo, Math.max(lo + 0.01, a), Math.max(lo + 0.02, b), Math.min(hi - 0.01, Math.max(lo + 0.03, c)), hi], at = [0, 1, 3, 10, nw];
    let k = 0; while (k < 3 && j > at[k + 1]) k++;
    return Math.max(bottom(z), lerp(y[k], y[k + 1], (j - at[k]) / (at[k + 1] - at[k])));
  };
  const wheelsAt = [axles[0], 0, axles[1]]; // as `hub` of the paint on the sides: where the wheels throw up dirt, see rubber.js
  const facing = (t, y, k) => { // where the wall faces at height y, or for k > 0 its rounded upper edge
    const e = 0.012, along = k <= 0 ? (u) => wall(u, y) : (u) => lip(u, k), [a, b] = [along(Math.max(0, t - e)), along(Math.min(1, t + e))];
    const [c, d] = k <= 0 ? [wall(t, y - 0.008), wall(t, y + 0.008)] : [lip(t, k - 0.05), lip(t, k + 0.05)];
    const u = b.map((v, n) => v - a[n]), v = d.map((w, n) => w - c[n]), out = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    return Math.hypot(...out) > 1e-7 ? out : null;
  };
  const normal = !near ? null : (i, j) => facing(ts[i], rowAt(o.at(ts[i])[1], Math.min(j, nw)), (j - nw) / ns);
  m.centre = wheelsAt;
  m.grid(ts.length - 1, nw + ns, (i, j) => {
    const t = ts[i], z = o.at(t)[1];
    return j <= nw ? wall(t, rowAt(z, j)) : lip(t, (j - nw) / ns);
  }, (i, j) => (near && j < nw && [ts[i], ts[i + 1]].every((t) => { const z = o.at(t)[1]; return rowAt(z, j + 1) - rowAt(z, j) < 1e-6; }) ? null : C.PAINT), { ...both, normal }); // nothing where an arch is cut out
  m.centre = [0, 0, 0];
  yield;

  // ---- decks
  const rise = spec.crown ?? { bonnet: 0.035, boot: 0.02 };
  /** Between an end of the car, the wall and the foot of the cabin. ends: stations across the end; sides: along the wall, from there to the cabin. */
  const deck = (ends, sides, corner, centre, hump, flip) => {
    const n = ends.length - 1, k = sides.length - 1, F = ends.map((t) => lip(t)), S = sides.map((t) => lip(t));
    const back = range(n).map((v, i) => { if (i === n) return S[k]; const [x, z] = foot(lerp(centre, corner, i / (n - 1))); return [Math.max(0, x - (i ? tuck : 0)), 0, z + (flip ? tuck : -tuck)]; });
    if (n === 1) back[0] = [0, 0, foot(centre)[1]];
    const at = (j, i) => {
      const u = i / k, v = j / n, us = (S[i][2] - S[0][2]) / (S[k][2] - S[0][2] || 1), c = lerp(F[0][2], back[0][2], us), w = u === 0 ? 0 : us;
      const mix = (d, side0, c0) => (1 - w) * F[j][d] + w * back[j][d] + (1 - v) * c0 + v * side0 - ((1 - v) * ((1 - w) * F[0][d] + w * back[0][d]) + v * ((1 - w) * F[n][d] + w * back[n][d]));
      const x = mix(0, S[i][0], 0), z = mix(2, S[i][2], c), edge = soft(1 - Math.abs(x) / Math.max(S[i][0], 0.1), Math.abs(z - F[j][2]) / 0.5);
      return [Math.max(0, x), i === 0 ? F[j][1] : j === n ? S[i][1] : top(z) + hump(z, x, edge), z];
    };
    if (flip) m.grid(k, n, (i, j) => at(j, i), C.PAINT, both); else m.grid(n, k, at, C.PAINT, both);
  };
  const upTo = (a, b) => ts.slice(stop(a), stop(b) + 1), hump = (h) => (typeof h === 'function' ? h : (z, x, e) => h * smooth(e / 0.55));
  deck(upTo(0, o.corner), upTo(o.corner, tA), A, 0, hump(rise.bonnet), false);
  deck(upTo(o.tail, 1).reverse(), upTo(tB, o.tail).reverse(), B, K, hump(rise.boot), true);
  const ledge = upTo(tA, tB);
  m.grid(ledge.length - 1, 1, (i, j) => { const p = lip(ledge[i]); return j ? [Math.min(p[0], footAt(p[2]) - tuck), p[1] + 0.004, p[2]] : p; }, C.PAINT, { mirror: true });
  yield;

  // ---- under it: wheel housings and floor
  if (!plain) {
    const n = near ? 12 : spec.press ? 6 : 5, deep = spec.W / 2 - 0.42;
    for (const w of axles) {
      const at = (i) => { const k = (i / n) * Math.PI; return [w + Math.cos(k) * arch, Math.max(sill, tyre + Math.sin(k) * arch)]; };
      m.grid(n, 1, (i, j) => { const [z, y] = at(i); return [j ? wall(o.z(z), y)[0] : deep, y, z]; }, C.UNDER, { mirror: true });
      m.grid(n, 1, (i, j) => { const [z, y] = at(i); return [deep, j ? y : sill, z]; }, C.UNDER, { mirror: true });
    }
    const wheelAt = (z) => axles.some((w) => Math.abs(z - w) < arch * 0.99);
    m.grid(ts.length - 1, 1, (i, j) => { const z = o.at(ts[i])[1], p = wall(ts[i], bottom(z)); return [j ? 0 : wheelAt(z) ? deep : p[0], wheelAt(z) ? sill : p[1], p[2]]; }, C.UNDER, { mirror: true, inside: true });
  }

  // ---- cabin
  const panes = cabin.panes, stops = [0, K, ...panes.flatMap((p) => range(near ? p.n ?? 6 : plain || p.from > 0 ? 1 : 2, p.from, p.to)), ...range(near ? K * 2 : 1, 0, K)];
  if (!near) stops.push(A, B);
  const vs = sorted(stops), paneAt = (i) => { const t = (vs[i] + vs[i + 1]) / 2; return panes.find((p) => t > p.from && t < p.to); };
  const low = (t) => (typeof cabin.low === 'function' ? cabin.low(t) : cabin.low ?? 0.08), high = (t) => (typeof cabin.high === 'function' ? cabin.high(t) : cabin.high ?? 0.9);
  const wide = Math.max(...cabin.head.map((q) => q[0])), rows = [0, 0, ...(near ? [0.25, 0.5, 0.75] : []), 1, 1], nh = rows.length - 1, nb = pick(3, 1, 1), nr = pick(5, 1, 1);
  const height = (t, j) => (j === 0 ? 0 : j === nh ? 1 : lerp(low(t), high(t), rows[j]));
  const cover = (i, j) => {
    const t = vs[i];
    if (j <= nh) return shell(t, height(t, j));
    // Over the edge of the roof: on in the direction of the pane, then bending in.
    const p = shell(t, 1), q = shell(t, 0.96), k = Math.min(1, (j - nh) / nb), [x1] = head(t), mid = (cabin.head[0][1] + cabin.head[K][1]) / 2;
    const on = (0.75 * brow) / (p[1] - q[1]), cx = p[0] + (p[0] - q[0]) * on, cz = p[2] + (p[2] - q[2]) * on, l = Math.hypot(cx, (cz - mid) * 0.6) || 1;
    const ex = Math.max(0, cx - brow * 1.3 * cx / l), ez = cz - brow * 1.3 * (cz - mid) * 0.6 / l, bez = (u, v, w) => (1 - k) ** 2 * u + 2 * k * (1 - k) * v + k * k * w;
    const x = bez(p[0], cx, ex), z = bez(p[2], cz, ez), top1 = roof(ez) - crown * (x1 / wide) ** 2;
    if (j <= nh + nb) return [x, bez(p[1], p[1] + brow * 0.75, top1), z];
    const w = 1 - (j - nh - nb) / nr;
    return [x * w, roof(z) - crown * (x1 * w / wide) ** 2, z];
  };
  const isOpen = (i, j) => j > 0 && j < nh - 1 && !!paneAt(i);
  const pillar = (i) => { const t = (vs[i] + vs[i + 1]) / 2; return (cabin.dark ?? []).some(([p, q]) => t > p && t < q) ? C.GLOSS : C.PAINT; };
  const roofGlass = nh + nb + (near ? 1 : 0); // a glass roof lies between painted rails
  if (!near) m.centre = [spec.seat, spec.eyes, belt(spec.seat)]; // what the shader shows behind the panes, see THROUGH_WINDOW
  m.grid(vs.length - 1, nh + nb + nr, cover, (i, j) => (isOpen(i, j) ? (near ? null : C.PANE) : j > 0 && j < nh - 1 ? pillar(i) : spec.roofGlass && j >= roofGlass ? C.GLOSS : C.PAINT), both);
  m.centre = [0, 0, 0];
  yield;

  // ---- wheels
  for (const s of [-1, 1]) for (const w of axles) (WHEELS[spec.wheel] ?? wheel)(m, s, spec.W / 2 - (spec.track ?? 0.03), w, tyre, near, plain, w === axles[0]);

  // ---- what lies on the surfaces
  const kit = {
    m, spec, detail, near, plain, o, f, r, wall, shell, top, lip, foot, K,
    /** On the wall from t0 to t1, between two heights (numbers or functions of 0..1 along it). */
    strip(t0, t1, lo, hi, look, { n = 6, k = 1, out = 0.006 } = {}) {
      const h = (v, s) => (typeof v === 'function' ? v(s) : v);
      n = near ? n : Math.max(1, Math.ceil(n / pick(1, 5, 8))); k = near ? k : 1;
      m.grid(n, k, (i, j) => wall(lerp(t0, t1, i / n), lerp(h(lo, i / n), h(hi, i / n), j / k), out), look, both);
    },
    /** On the cabin, between points t0..t1 and heights s0..s1. */
    patch(t0, t1, s0, s1, look, { n = 4, k = 3, out = 0.006 } = {}) {
      const h = (v, s) => (typeof v === 'function' ? v(s) : v);
      n = near ? n : plain ? 1 : 2; k = near ? k : 1;
      m.grid(n, k, (i, j) => { const t = lerp(t0, t1, i / n); return shell(t, lerp(h(s0, i / n), h(s1, i / n), j / k), out); }, look, both);
    },
    roofAt: (x, z) => roof(z) - crown * (x / wide) ** 2,
    bottom: (t) => bottom(o.at(t)[1]),
    /** A bar along the wall, with depth: bumpers, mouldings. */
    bar(t0, t1, y0, y1, out, look, { n = 16, back = -0.02, round = 0.3 } = {}) {
      // It reaches out ahead and behind; along the sides it lies close, inside the car's width.
      const bumper = (t, d) => { const y = (y0 + y1) / 2, p = wall(t, y, d); if (d > 0) p[0] = lerp(wall(t, y)[0], p[0], 0.22); return p; };
      n = Math.max(2, Math.ceil(n / pick(1, 4, 6)));
      const h = y1 - y0, prof = !near ? [[y0, back], [y0, out], [y1, out], [y1, back]] : [[y0, back], [y0, out * (1 - round)], [y0 + h * round, out], [y1 - h * round, out], [y1, out * (1 - round)], [y1, back]];
      m.grid(n, prof.length - 1, (i, j) => { const p = bumper(lerp(t0, t1, i / n), prof[j][1]); p[1] = prof[j][0]; return p; }, look, both);
      for (const [t, e] of [[t0, 0], [t1, 1]]) if (t > 0.001 && t < 0.999 && !plain) m.grid(1, 1, (i, j) => { const p = bumper(t, (i ^ e) ? out * 0.9 : back); p[1] = j ? y1 : y0; return p; }, look, { mirror: true });
    },
    /** A round lamp or dial facing forward (s = 1) or back, standing `out` from the wall at x, y. pod: a painted housing that widens by that much. */
    round(x, y, rad, look, { s = 1, out = 0.02, dome = 0.25, z = null, ring = null, w = 0.02, pod = 0 } = {}) {
      const n = pick(18, 8, 5), z0 = (z ?? wall(s > 0 ? o.front(x) : o.rear(x), y)[2]) + s * out, prof = [[1, 0], [0.7, dome * 0.55], [0.35, dome * 0.9], [0.001, dome]];
      const turn = (pr, l) => { for (const q of [-1, 1]) m.grid(n, pr.length - 1, (i, j) => { const k = s * (i / n) * 2 * Math.PI; return [q * x + Math.cos(k) * pr[j][0], y + Math.sin(k) * pr[j][0], z0 + s * pr[j][1]]; }, typeof l === 'function' ? (i, j) => l(i, j, q) : l); };
      turn((plain ? [prof[0], prof[3]] : prof).map(([a, b]) => [a * rad, b * rad]), look);
      if (ring && !plain) turn([[rad + w * 1.05, -0.012], [rad + w, 0.002], [rad + w * 0.4, 0.014], [rad, 0.002]], ring);
      if (ring && !plain) turn(pod ? [[rad + w + pod, -out - 0.11], [rad + w + pod * 0.45, -out * 0.5 - 0.045], [rad + w * 1.05, -0.012]] : [[rad + w * 1.3, -out - 0.03], [rad + w * 1.05, -0.012]], pod ? C.PAINT : ring);
    },
    /** A line round a pane, on the cabin. */
    trim(p, look, w = 0.013, out = 0.006) {
      if (!near) return;
      const n = 8, a = 0.02, hS = (t) => 1 / Math.max(0.2, roof(head(t)[1]) - belt(foot(t)[1]));
      for (const [edge, dir] of [[low, -1], [high, 1]]) m.grid(n, 1, (i, j) => { const t = lerp(p.from, p.to, i / n); return shell(t, edge(t) + (j ? 1 : 0) * dir * w * hS(t) * dir - (dir < 0 ? w * hS(t) : 0), out); }, look, both);
      if (p.from > 0) m.grid(1, 4, (i, j) => shell(p.from - (i ? 0 : a), lerp(low(p.from), high(p.from), j / 4), out), look, { mirror: true });
      if (p.to < K) m.grid(1, 4, (i, j) => shell(p.to + (i ? a : 0), lerp(low(p.to), high(p.to), j / 4), out), look, { mirror: true });
    },
    /** A band round the wheel arches: cladding, or a rolled edge. */
    arches(look, w, out) {
      if (plain || (!near && look === C.PAINT)) return;
      const n = pick(20, spec.press ? 7 : 5, 3);
      m.centre = wheelsAt;
      for (const z0 of axles) {
        const lo = Math.asin(clamp((sill - tyre) / arch, -1, 1));
        m.grid(n, 1, (i, j) => { const k = lerp(lo, Math.PI - lo, i / n), q = arch + (j ? w : -0.03), y = Math.max(sill, tyre + Math.sin(k) * q); return wall(o.z(z0 + Math.cos(k) * q), y, out); }, look, { mirror: true });
      }
      m.centre = [0, 0, 0];
    },
    plate(s, y, z = null, out = 0.008) {
      if (plain) return;
      const at = z ?? (s > 0 ? wall(0, y)[2] : wall(1, y)[2]);
      m.centre = [spec.oldPlate ? 0 : spec.taxi ? 2 : 1, y, s]; // the shader writes on it, see plates.js
      m.box(0, y, at + s * out, 0.52, 0.115, 0.02, C.PLATE);
      m.centre = [0, 0, 0];
    },
  };
  spec.details(kit);
  if (!plain) mirrors(kit, cabin);
  if (spec.press && !near && !plain) for (const z of spec.doors) { // the gaps of the doors, all that is left of them from here
    const t = o.z(z), lo = Math.max(sillLine(spec), bottom(z) + 0.05), hi = top(z) - 0.05;
    m.grid(1, 3, (i, j) => wall(t + (i - 0.5) * 0.0035, lerp(lo, hi, j / 3), 0.014), C.GAP, both);
  }
  if (!near) return { body: m.geometry(THREE), glass: null };
  yield;

  // ---- up close only
  glass.grid(vs.length - 1, nh + nb + nr, cover, (i, j) => (isOpen(i, j) ? C.PANE : null), { ...both, place: onPane(vs, panes, shell, low, high, K, rows) });
  m.grid(vs.length - 1, nh + nb + nr, (i, j) => { const p = cover(i, j); return [p[0] * 0.985, p[1] - 0.012, p[2] * 0.995]; }, (i, j) => (isOpen(i, j) ? null : j < nh - 1 ? C.DASH : C.LINER), { mirror: true, inside: true });
  const floor = sill + 0.14, y1 = (z) => belt(z) - 0.02, zs = range(6, az + 0.05, bz + 0.05);
  m.grid(6, 1, (i, j) => { const z = zs[i], x = footAt(Math.min(az, Math.max(bz, z))) - 0.045; return [x, j ? y1(z) : floor, z]; }, C.DASH, { mirror: true, inside: true });
  m.box(0, floor - 0.01, (az + bz) / 2, ax * 2 - 0.1, 0.02, az - bz, C.DASH);
  for (const [z, s, x] of [[foot(0)[1] - 0.3, 1, ax - 0.05], [Math.max(foot(K)[1], r + 0.08) + 0.12, -1, foot(K - 2)[0] - 0.06]]) m.grid(1, 1, (i, j) => [s * (i ? -1 : 1) * x, j ? y1(z) : floor, z], C.DASH, { inside: true });
  yield;
  interior(m, { ...spec, bus: false, axles }, floor, P.CABIN);
  if (spec.parcel) m.box(0, belt(spec.parcel) - 0.03, spec.parcel, ax * 1.7, 0.02, 0.55, C.DASH);
  yield;
  m.centre = wheelsAt;
  shutLines(kit, bottom, (z) => range(nw).map((v) => rowAt(z, Math.round(v * nw))), hump(rise.bonnet), facing, range(ns).slice(1));
  m.centre = [0, 0, 0];
  for (const [x0, x1] of [[0.05, 0.55], [-0.5, 0]]) { // wipers at rest
    const g = cabin.glass ?? 1.6, rest = (x, s) => { const q = shell(clamp(Math.abs(x) / ax, 0, 1) * g, s, 0.02); return [Math.sign(x) * q[0], q[1], q[2]]; };
    m.bar(rest(x0, low(0) + 0.03), rest(x1, low(0) + 0.1), 0.008, C.GAP, 4);
  }
  return { body: m.geometry(THREE), glass: glass.geometry(THREE) };
}

function mirrors({ m, near, shell, spec }, cabin) {
  const { at = cabin.panes[1].from, look = C.PAINT, size = [0.115, 0.075] } = spec.mirror ?? {}, [x, y, z] = shell(at, (typeof cabin.low === 'function' ? cabin.low(at) : cabin.low ?? 0.08) + 0.06);
  if (near && look !== C.CHROME) return doorMirror(m, [x, y, z], look, size);
  for (const s of [-1, 1]) {
    const X = s * (x + 0.13), Y = y + size[1] * 0.7;
    if (!near) { // four sides that lean in and a lid; nobody sees it from below
      const at = (i, up) => { const k = up ? 0.65 : 0.9; return [X + [-1, 1, 1, -1][i % 4] * k * size[0], Y + (up ? 0.9 : -0.9) * size[1], z - 0.02 + [1, 1, -1, -1][i % 4] * k * 0.06]; };
      m.grid(4, 1, at, look);
      m.grid(1, 1, (i, j) => at(j ? 3 - i : i, 1), look);
      continue;
    }
    m.blob(X, Y, z - 0.02, size[0], size[1], 0.07, look, 14, 0, 1, 0.55);
    m.grid(1, 1, (i, j) => [X + (i ? -1 : 1) * size[0] * 0.78, Y + (j ? 1 : -1) * size[1] * 0.68, z - 0.085], C.MIRROR);
    m.blob(s * (x + 0.02), y - 0.012, z, 0.075, 0.022, 0.045, C.BLACK, 10); // its foot on the door
  }
}

/** A modern door mirror: a cap in the colour of the car that is swept back at its outer end, black below, on a black foot; behind it glass in a black rim. */
function doorMirror(m, [x, y, z], look, [w, h]) {
  const X = x + 0.13, Y = y + h * 0.75, low = -0.17, over = 12, under = 6, n = over + under, rows = 6; // low: the angle at which the cap ends
  const round = (v) => Math.sign(v) * Math.abs(v) ** 0.62;
  // Its outline at angle number i, shrunk towards a point low and near the car; forward: m in front of its rim.
  const at = (i, scale, forward) => {
    const a = i < over ? lerp(low, Math.PI - low, i / over) : lerp(Math.PI - low, 2 * Math.PI + low, (i - over) / under), u = round(Math.cos(a));
    const v = round(Math.sin(a)) * (1 - 0.14 * u) + 0.12 * u, across = lerp(-0.2, u, scale);
    return [X + across * w, Y + lerp(-0.33, v, scale) * h, z - 0.05 + forward - 0.032 * across];
  };
  m.grid(n, rows, (i, j) => { const t = (j / rows) * Math.PI / 2; return at(i, Math.cos(t) ** 0.6, 0.105 * Math.sin(t)); }, (i) => (i < over ? look : C.BLACK), { mirror: true });
  const back = { mirror: true, inside: true };
  m.grid(n, 1, (i, j) => at(i, 1 - 0.08 * j, 0), C.BLACK, back);
  m.grid(n, 1, (i, j) => at(i, 0.92, 0.012 * j), C.BLACK, back);
  m.grid(n, 1, (i, j) => at(i, j ? 0 : 0.92, 0.012), C.MIRROR, back);
  for (const s of [-1, 1]) m.blob(s * (x + 0.035), y - 0.004, z + 0.03, 0.085, 0.028, 0.033, C.BLACK, 10); // its foot on the door, ahead of the glass
}

/** Gaps round the doors, bonnet and boot lid, and the door handles. */
function shutLines({ m, spec, wall, top, o, strip, lip }, bottom, rows, hump, facing, over) { // rows(z): the heights at which the wall has points, over: those of its rounded edge
  const sill = sillLine(spec), [front, rear] = [spec.doors[0], spec.doors.at(-1)], arch = spec.arch ?? spec.tyre + 0.05;
  // Each a strip of paint; the shader draws the slit in it and needs to know how far from its middle it is, see rubber.js.
  for (const z of spec.doors) {
    const y0 = Math.max(sill, bottom(z) + 0.012), y1 = top(z) - (spec.edge ?? 0.05), at = sorted([y0, ...rows(z).filter((y) => y > y0 && y < y1), y1]), n = at.length; // on over the shoulder to the window
    const side = (j) => (j ? SLIT : -SLIT), t = [0, 1].map((j) => o.z(z + side(j)));
    m.grid(n - 1 + over.length, 1, (i, j) => {
      if (i < n) return wall(t[j], at[i], 0.0025);
      const p = lip(t[j], over[i - n]); return [p[0] + 0.002, p[1] + 0.002, p[2]];
    }, C.PAINT, { mirror: true, normal: (i, j) => facing(t[j], at[Math.min(i, n - 1)], i < n ? 0 : over[i - n]), place: (i, j, u, v) => [m.centre[0], 5 + side(v), m.centre[2]] });
  }
  strip(o.z(Math.min(front, spec.axles[0] - arch)), o.z(Math.max(rear, spec.axles[1] + arch)), sill, sill + 0.007, C.GAP, { n: 14, out: 0.0025 }); // no further than the wheels
  const { look = C.PAINT, y = 0.14, l = 0.17 } = spec.handles ?? {};
  for (const z of spec.doors.slice(1)) {
    // A grip that stands out from the door in a bow, and behind it a hollow for the fingers.
    const h = top(z) - y, mid = z + 0.08 + l / 2, half = l / 2, on = (u, dy, out) => wall(o.z(mid - u * half), h + dy, out);
    m.grid(10, 4, (i, j) => { const a = (i / 10) * 2 * Math.PI, q = 1 - j / 4; return on(0.8 * q * Math.cos(a), 0.002 + 0.027 * q * Math.sin(a), 0.003); }, (i, j) => HOLLOW[j], { mirror: true,
      normal: (i, j) => { const a = (i / 10) * 2 * Math.PI, q = 1 - j / 4; return [1, -1.1 * q * Math.sin(a), 0.5 * q * Math.cos(a)]; } });
    const n = 10, ring = 8, bow = (i) => { const u = -1 + (2 * i) / n; return [u, Math.sqrt(1 - u ** 4)]; };
    m.grid(n, ring, (i, j) => {
      const [u, b] = bow(i), a = (j / ring) * 2 * Math.PI, thick = 0.35 + 0.65 * b;
      return on(u, 0.013 * thick * Math.sin(a), 0.004 + 0.027 * b + 0.008 * thick * Math.cos(a));
    }, look, { mirror: true });
  }
  // The gap between bonnet and wing, on top.
  const zs = range(16, spec.plan.f - (spec.bonnetGap ?? 0.12), spec.cabin.foot[spec.cabin.sides[0]][1] + 0.05), inset = 0.035;
  const on = (z, dx) => { const p = lip(o.z(z)), x = p[0] - inset - dx; return [x, p[1] + hump(z, x, (inset + dx) / p[0]) + 0.003, z]; };
  m.grid(16, 1, (i, j) => on(zs[i], j ? 0.008 : 0), C.GAP, { mirror: true });
}
const SLIT = 0.01; // m to each side of the middle of a gap
const HOLLOW = [0xd8d8d8, 0xa8a8a8, 0x787878, 0x585858].map((shade) => [shade, P.PAINTED]);
const sillLine = (spec) => spec.sill + 0.07;

/** Pressed steel wheel with a chrome cap, as on cars up to the eighties. */
function steelWheel(m, s, outer, z, r, near, plain, steered) {
  const part = steered ? P.STEERED_WHEEL : P.WHEEL, n = near ? 28 : plain ? 6 : 10, rim = r * 0.6, w = 0.17, RUBBER = [0x17171a, part], STEEL = [0x9b9fa2, part], CAP = [0xc9ccd0, part], HOLE = [0x101112, part];
  m.centre = [s * (outer - w / 2), r, z];
  const turn = (profile, look) => m.grid(n, profile.length - 1, (i, j) => { const k = (i / n) * 2 * Math.PI * -s, [q, x] = profile[j]; return [s * (outer - x), r + Math.sin(k) * q, z + Math.cos(k) * q]; }, look);
  if (!near) {
    turn([[r, 0.13], [r, 0.02], [rim, 0]], RUBBER);
    turn([[rim, 0], [rim * 0.55, 0.03], [0.001, 0]], (i, j) => (j ? CAP : STEEL));
  } else {
    turn([[r * 0.97, w], [r, w - 0.03], [r, 0.03], [r * 0.97, 0.01], [r * 0.85, 0], [rim * 1.03, 0.006], [rim, 0.014]], RUBBER);
    turn([[rim, 0.014], [rim * 0.96, 0.006], [rim * 0.92, 0.016], [rim * 0.88, 0.045], [rim * 0.74, 0.038]], STEEL);
    turn([[rim * 0.74, 0.038], [rim * 0.64, 0.03]], (i) => (i % 4 < 2 ? HOLE : STEEL)); // cooling slots
    turn([[rim * 0.64, 0.03], [rim * 0.52, 0.022]], STEEL);
    turn([[rim * 0.52, 0.024], [rim * 0.5, 0.002], [rim * 0.4, -0.012], [rim * 0.2, -0.018], [0.001, -0.02]], CAP);
  }
  m.centre = [0, 0, 0];
}
export const WHEELS = { steel: steelWheel };
