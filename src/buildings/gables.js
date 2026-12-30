// Ridged roofs with gables across them, as somebody read them off an aerial photo: `b.gables`. Every gable is a wing (wings.js) that runs from
// the main ridge out to a wall. Plain geometry, metres, x east and y north.
import { inside, orientedBox } from './shapes.js';
import { roofAt, roofPlanes } from './roofs.js';
import { coversAt, wingsAt, wingsOf } from './wings.js';
import { BAY, DORMER, DORMER_FRONT, WOOD } from './styles.js';

const STEEP = 1, MOST_STEEP = 1.2, CLEAR = 0.45, EAST = [1, 0.37]; // rise per metre of a gable, which is steeper than the roof; the most for a roof behind a raised one; m from the main ridge to where it starts, so that its eaves don't come out on the other side; the way `R` points, roughly
const INSIDE = 0.1, SLIVER = 0.02; // m
const SILL = 0.6, STEP = 0.05; // m: foot of a dormer above the eaves; how closely the way to the wall is looked at
const [W, H] = DORMER; // m, width and height of a window with its frame
const WAYS = { R: [1, 0], L: [-1, 0], U: [0, 1], D: [0, -1] };

/** The smallest box around a house, its long side pointing towards R: `at(u, v)` is the point `u` metres that way from the middle and `v` to the left. */
export function houseFrame(outer) {
  const box = orientedBox(outer);
  if (!box) return null;
  const s = box.ax * EAST[0] + box.ay * EAST[1] < 0 ? -1 : 1, ax = box.ax * s, ay = box.ay * s, { cx, cy, hl, hw } = box;
  return { cx, cy, ax, ay, hl, hw, at: (u, v) => [cx + ax * u - ay * v, cy + ay * u + ax * v] };
}

/**
 * `text`: words with a space between. `V`: the main ridge runs across the long side instead of along it, `V[a:b]` only over that part of the
 * long side. `I`: along it, over an outline with wings too; `I[a:b]` only over that part of the width, U being the positive side. `Hip`, `P`: hipped, a pyramid. `W`: the wings are found from the outline. `UD@a:w`: gables to these sides, their ridge `a` metres from the middle of the house, `w` metres wide; small
 * letters: dormers with a flat top, `u@a:w/0.4` one that rises 0.4 per metre and so reaches further up the roof. R is the end of the long side nearer to east-northeast (`EAST`),
 * so up to 20 degrees west of north; U is left of it, D right, L behind. `a` and `b` count from the middle of the house, positive towards R, for gables on R or L towards U.
 * `u^@a:w`: this dormer stands on whichever wing is there, by its outer wall, not on the main roof.
 * `~0.4`: a pitch of its own, rise per metre. `U@a:w/0.3`: a gable that is not as steep as others. `U@a:wh`: its tip is hipped, from as high up as the ends of a half-hipped roof.
 * `X`: the top of a wall also bends where a gable runs up into the main roof (crossCuts): for a gable over the wall between two homes, where that wall would stick out of the tiles.
 * `raised`: gables that go up past the eaves, drawn by cross-gables.js: the main roof ends at the wall behind them, and a word for the same gable is left out.
 * Returns { wings, dormers: [[x, y, along x, along y, slope, sill, which small letter of the text it is, how steep its top is], …], box }, or null if the outline has no such wings.
 */
export function gabledRoof(outer, text, pitch, shape, most, raised) {
  const full = houseFrame(outer), words = text.split(' '), own = words.find((w) => w[0] === '~');
  if (!full) return null;
  const plan = raised ? raised.reduce((r, g) => cutOff(r, g.x, g.y, g.dx, g.dy, -g.deep), outer) : outer, frame = raised ? within(full, plan) : full;
  if (own) pitch = +own.slice(1);
  const { cx, cy, ax, ay, hl, hw, at } = frame;
  const su = (full.cx - cx) * ax + (full.cy - cy) * ay, sv = (full.cy - cy) * ax - (full.cx - cx) * ay; // the text counts from the middle of the house with its bays
  let wings, dormers = [], letter = -1;
  if (words.includes('W')) wings = wingsOf(plan, pitch, shape);
  else {
    const across = words.find((w) => w[0] === 'V'), part = words.find((w) => /^[VI]\[/.test(w))?.match(/\[(.+):(.+)\]/), half = across ? hl : hw, off = across ? su : sv;
    const [from, to] = part ? [+part[1] + off, +part[2] + off] : [-half, half], mid = (from + to) / 2, [x, y] = across ? at(mid, 0) : at(0, mid), wide = (to - from) / 2;
    const main = across ? { cx: x, cy: y, ax: -ay, ay: ax, hl: hw, hw: wide } : { cx: x, cy: y, ax, ay, hl, hw: wide };
    main.rise = Math.min(main.hw * pitch, most);
    main.planes = roofPlanes(words.includes('Hip') ? 'hipped' : words.includes('P') ? 'pyramidal' : shape, main, main.rise);
    main.whole = !part && !raised;
    wings = [main];
  }
  if (!wings) return null;
  const main = wings[0], mu = (main.cx - cx) * ax + (main.cy - cy) * ay, mv = (main.cy - cy) * ax - (main.cx - cx) * ay;
  if (raised) { // their ridges run into the main one: it is as high as they are, if that does not take a steeper roof than houses have
    const rise = Math.min(main.hw * MOST_STEEP, Math.max(...raised.map((g) => g.up + (g.w / 2) * 0.6)));
    if (rise > main.rise) { main.rise = rise; main.planes = roofPlanes(shape, main, rise); }
    main.fronts = raised.map((g) => ({ cx: g.x - g.dx, cy: g.y - g.dy, ax: g.dx, ay: g.dy, hl: 1, hw: g.w / 2 })); // for withoutEaves()
  }
  for (const word of words) {
    const found = word.match(/^([UDLR]+|[udlr]+)(\^?)@(.+):([^/]+)(?:\/(.+))?$/);
    if (!found) continue;
    const [, sides, any, read, wide, steep] = found;
    for (const side of sides) {
      const [du, dv] = WAYS[side.toUpperCase()], off = +read + (du ? sv : su), dx = ax * du - ay * dv, dy = ay * du + ax * dv, half = parseFloat(wide) / 2;
      const [px, py] = du ? at(mu, off) : at(off, mv);
      if (raised?.some((g) => g.dx * dx + g.dy * dy > 0.9 && Math.abs((g.y - py) * dx - (g.x - px) * dy) < g.w / 2)) continue;
      const from = (d, e = 0) => (du ? at(mu + du * d, off + e) : at(off + e, mv + dv * d));
      let wall = 0;
      for (const e of [-half / 2, 0, half / 2]) {
        let d = any ? hl + hw : CLEAR;
        if (any) while (d > 0 && !inside(outer, ...from(d, e))) d -= STEP; // from outside: there may be a yard between the main ridge and this wing
        else while (inside(outer, ...from(d, e))) d += STEP;
        wall = Math.max(wall, any ? d : d - STEP);
      }
      if (side === side.toLowerCase()) {
        letter++;
        const sill = Math.min(SILL, main.rise - H - 0.1), n = Math.max(1, Math.round(parseFloat(wide) / W));
        const height = any ? (d, e) => wingsAt(wings, ...from(d, e)) : (d, e) => roofAt(main.planes, ...from(d, e));
        const reach = (z) => { let d = wall; while (d > 0 && height(d) < z) d -= STEP; return d; }; // how far out the roof is `z` high
        const front = reach(sill), back = reach(sill + H), slope = H / (front - back); // steady from its foot to where it closes, also on a gambrel roof
        const closed = (e) => [-W / 2, W / 2].every((o) => height(back, e + o) > sill + H - 0.3); // not on the slope of a hipped end, over which its back would stand open
        // A wide one is a row of small ones, wall to wall.
        if (sill > 0) for (let i = 0; i < n; i++) { const e = (i - (n - 1) / 2) * W; if (closed(e)) dormers.push([...from(front, e), -dy, dx, slope, sill, letter, +(steep ?? 0)]); }
      } else if (wall > CLEAR + 1) {
        const [x, y] = from((CLEAR + wall) / 2), wing = { cx: x, cy: y, ax: dx, ay: dy, hl: (wall - CLEAR) / 2, hw: half, rise: Math.min(half * (steep ?? STEEP), main.rise) };
        wing.planes = roofPlanes('gabled', wing, wing.rise);
        if (wide.endsWith('h')) wing.planes.push(roofPlanes('half_hipped', wing, wing.rise)[2]); // the plane at the end it points to
        wings.push(wing);
      }
    }
  }
  return { wings, dormers, box: main };
}

/** The box around `ring` that lies the same way as `frame`. */
function within({ cx, cy, ax, ay }, ring) {
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (let i = 0; i < ring.length; i += 2) {
    const u = (ring[i] - cx) * ax + (ring[i + 1] - cy) * ay, v = (ring[i + 1] - cy) * ax - (ring[i] - cx) * ay;
    u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
  }
  const u = (u0 + u1) / 2, v = (v0 + v1) / 2, x = cx + ax * u - ay * v, y = cy + ay * u + ax * v;
  return { cx: x, cy: y, ax, ay, hl: (u1 - u0) / 2, hw: (v1 - v0) / 2, at: (p, q) => [x + ax * p - ay * q, y + ay * p + ax * q] };
}

/** `ring` without what lies more than `far` in the direction (ax, ay) from (cx, cy). */
function cutOff(ring, cx, cy, ax, ay, far) {
  const out = [], n = ring.length, past = (i) => (ring[i] - cx) * ax + (ring[i + 1] - cy) * ay - far;
  for (let i = 0; i < n; i += 2) {
    const k = (i + 2) % n, d0 = past(i), d1 = past(k), s = d0 / (d0 - d1);
    if (d0 <= 0) out.push(ring[i], ring[i + 1]);
    if (d0 * d1 < 0) out.push(ring[i] + (ring[k] - ring[i]) * s, ring[i + 1] + (ring[k + 1] - ring[i + 1]) * s);
  }
  return out;
}

/** `ring` cut back to the wall in front of every gable: no eaves run across the foot of one. */
function withoutEaves(ring, gables) {
  let out = ring;
  for (const w of gables) for (const end of [-1, 1]) {
    const ax = w.ax * end, ay = w.ay * end, next = [], n = out.length, at = (x, y) => [(x - w.cx) * ax + (y - w.cy) * ay, (y - w.cy) * ax - (x - w.cx) * ay];
    const put = (u, v) => next.push(w.cx + ax * u - ay * v, w.cy + ay * u + ax * v);
    for (let i = 0; i < n; i += 2) {
      const k = (i + 2) % n, [u0, v0] = at(out[i], out[i + 1]), [u1, v1] = at(out[k], out[k + 1]), e = Math.sign(v1 - v0);
      next.push(out[i], out[i + 1]);
      // The edge right in front of the gable, longer than it on both sides.
      if (Math.min(u0, u1) < w.hl || Math.max(u0, u1) > w.hl + 1 || v0 * e > -w.hw || v1 * e < w.hw) continue;
      const u = (v) => u0 + ((u1 - u0) * (v - v0)) / (v1 - v0);
      for (const [d, v] of [[u(-w.hw * e), -w.hw * e], [w.hl, -w.hw * e], [w.hl, w.hw * e], [u(w.hw * e), w.hw * e]]) put(d, v);
    }
    out = next;
  }
  return out;
}

/** The plan of the roof of every wing; `edge`: the outline with its eaves, which hang out `ov` metres and past which none of them reaches. */
export function wingPlans(wings, edge, ov) {
  const [main, ...others] = wings;
  const hidden = (w, e) => [-0.95, -0.5, 0, 0.5, 0.95].every((s) => { // the main roof lies over the whole width of an end
    const u = e * (w.hl - INSIDE), v = s * w.hw, x = w.cx + w.ax * u - w.ay * v, y = w.cy + w.ay * u + w.ax * v;
    return coversAt([main], x, y, -0.25) && roofAt(main.planes, x, y) > roofAt(w.planes, x, y);
  });
  return wings.map((w, i) => {
    let plan = i || !main.fronts ? edge : withoutEaves(edge, main.fronts); // first: a cut along the eaves can split the edge there in two
    if (!w.whole) for (const e of [-1, 1]) {
      // An end that lies under the main roof has no eaves: they would come out through its slope or its gable. Under it all the way across, it stops short of the wall, or its edge would draw a line on it.
      const x = w.cx + w.ax * e * (w.hl + 0.2), y = w.cy + w.ay * e * (w.hl + 0.2), under = i && coversAt([main], x, y, 0.15) && roofAt(main.planes, x, y) > roofAt(w.planes, x, y) - 0.05;
      plan = cutOff(cutOff(plan, w.cx, w.cy, w.ax * e, w.ay * e, w.hl + (!under ? ov : hidden(w, e) ? -INSIDE : 0)), w.cx, w.cy, -w.ay * e, w.ax * e, w.hw + ov);
    }
    return i || !ov ? plan : withoutEaves(plan, others);
  });
}

/** `cuts` along a wall from x, y, dx, dy long, and one more wherever a gable and the main roof cross between two of them. */
export function crossCuts(cuts, [main, ...others], x, y, dx, dy) {
  const out = [...cuts], EDGE = 1e-4;
  for (const w of others) for (let i = 1; i < cuts.length; i++) {
    const p = cuts[i - 1] + EDGE, q = cuts[i] - EDGE, m = (p + q) / 2;
    if (q <= p || !coversAt([w], x + dx * m, y + dy * m, 0)) continue;
    const above = (s) => roofAt(w.planes, x + dx * s, y + dy * s) - roofAt(main.planes, x + dx * s, y + dy * s), a = above(p), b = above(q);
    if (a * b < 0) out.push(p + ((q - p) * a) / (a - b)); // both are straight between two cuts
  }
  return out.sort((p, q) => p - q);
}

/** `cuts` along a wall `L` metres long, and one more on both sides of each: the eaves of a gable end that close beside it, not at the next corner. */
export const eaveCuts = (cuts, L) => [...new Set([...cuts, ...cuts.slice(1, -1).flatMap((s) => [s - 0.3 / L, s + 0.3 / L].filter((e) => e > 0.01 && e < 0.99))])].sort((p, q) => p - q);

/** `cuts` without those less than `SLIVER` from another: ridges that nearly meet leave a strip of wall too thin to draw, seen as a dotted line. */
export const noSlivers = (cuts, L) => cuts.filter((s, i) => i === 0 || i === cuts.length - 1 || (s - cuts[i - 1] > SLIVER / L && 1 - s > SLIVER / L));

const FOOT = 0.15, PAIR = 0.75, TRIM = 0.14; // m: foot of an attic window above the eaves; from the middle of the gable to each of two; width of the front of a dormer round its window

const HEAD = FOOT + H + 0.09; // m above the eaves that the roof has to be over both sides of a window

/** Where windows fit high up in the gables, one or two side by side: [[x, y of the middle, outwards x, y], …]. `up(x, y)`: height of the roof above the eaves. */
export function atticWindows(outer, boxes, up) {
  const out = [];
  for (const { cx, cy, ax, ay, hl, hw } of boxes) for (const e of [-1, 1]) {
    const at = (u, v) => [cx + (ax * u - ay * v) * e, cy + (ay * u + ax * v) * e]; // `v` to the left as seen from the house, as in facing()
    const walls = facing(outer, cx, cy, ax * e, ay * e);
    // Both sides of a window are on the wall and under the roof: not at an end that runs into the main roof, nor past a corner.
    const fits = (v) => [v - W / 2, v + W / 2].every((s) => up(...at(hl, s)) > HEAD && inside(outer, ...at(hl - 0.4, s)) && !inside(outer, ...at(hl + 0.4, s)));
    const end = (v) => { // the wall there, where it stands: up to 0.4 m from the end of the box, and not always square to it
      const near = walls.filter((w) => w.low < v + W / 2 && w.high > v - W / 2 && Math.abs(w.depth(v) - hl) < 0.6);
      return near.length ? Math.max(...near.map((w) => outermost(w, v))) : hl;
    };
    const sides = fits(-PAIR) && fits(PAIR) ? [-PAIR, PAIR] : fits(0) ? [0] : [];
    let places = [];
    if (sides.length) places = sides.map((v) => [end(v), v]);
    else if (!inside(outer, ...at(hl + 0.4, 0))) places = onStep(walls, hl, hw, (u, v) => up(...at(u, v)));
    for (const [u, v] of places) {
      const [x, y] = at(u + 0.05, v);
      if (!out.some((o) => overlap(o, x, y, ax * e, ay * e))) out.push([x, y, ax * e, ay * e]);
    }
  }
  return out;
}

/** The walls of a ring (counter-clockwise) that look along (dx, dy), seen from a point, but none that slants by more than a tenth: from `low` to `high` across that way, and how far out each is there. */
function facing(outer, cx, cy, dx, dy) {
  const walls = [], n = outer.length;
  for (let i = 0; i < n; i += 2) {
    const x = outer[i] - cx, y = outer[i + 1] - cy, x1 = outer[(i + 2) % n] - cx, y1 = outer[(i + 3) % n] - cy;
    const u = x * dx + y * dy, low = y * dx - x * dy, slant = x1 * dx + y1 * dy - u, wide = y1 * dx - x1 * dy - low;
    if (wide > 0 && Math.abs(slant) < 0.1 * wide) walls.push({ low, high: low + wide, depth: (v) => u + (slant * (v - low)) / wide });
  }
  return walls;
}

/** How far out a window at `v` has to stand, so that neither side is in the wall. */
const outermost = ({ low, high, depth }, v) => Math.max(depth(Math.max(low, v - W / 2)), depth(Math.min(high, v + W / 2)));
/** Would a window at x, y cover one that is there already? Two wings can end in the same wall. */
const overlap = ([px, py, dx, dy], x, y, ox, oy) => dx * ox + dy * oy > 0.9 && Math.abs((x - px) * dx + (y - py) * dy) < 0.6 && Math.abs((y - py) * dx - (x - px) * dy) < W;

const STEP_BACK = 3.2, CORNER = 0.3; // m: how far behind the end of the roof a piece of a stepped gable may stand; from a window to the corner

/** For a gable that the outline takes in steps: one window, on the piece of wall nearest to the middle that has room for it. */
function onStep(walls, hl, hw, up) {
  const room = W / 2 + CORNER;
  let best = hw, place = [];
  for (const wall of walls) {
    if (wall.high - wall.low < 2 * room) continue;
    const v = Math.max(wall.low + room, Math.min(wall.high - room, 0)), u = outermost(wall, v);
    if (u > hl + 0.1 || u < hl - STEP_BACK || Math.abs(v) >= best || [v - W / 2, v + W / 2].some((s) => up(u, s) < HEAD)) continue;
    best = Math.abs(v); place = [[u, v]];
  }
  return place;
}

const LIFT = 0.65; // m: foot of such a row above the lower eaves

/** The same for a house under one slope: a row of them, a bay of wood apart, along every wall that is high enough for a storey more. */
export function upperWindows(outer, up) {
  const out = [], n = outer.length;
  for (let i = 0; i < n; i += 2) {
    const x = outer[i], y = outer[i + 1], dx = outer[(i + 2) % n] - x, dy = outer[(i + 3) % n] - y, len = Math.hypot(dx, dy), bays = Math.floor(len / BAY[WOOD]);
    const at = (s, off = 0) => [x + (dx * s + dy * off) / len, y + (dy * s - dx * off) / len], turn = inside(outer, ...at(len / 2, 0.1)) ? -1 : 1;
    for (let k = 0; k < bays; k++) {
      const s = len * (k + 0.5) / bays;
      if ([s - W / 2, s + W / 2].every((e) => up(...at(e)) > LIFT + H + 0.2)) out.push([...at(s, 0.05 * turn), (dy / len) * turn, (-dx / len) * turn, LIFT]);
    }
  }
  return out;
}

/** Draws them, in a frame of the wall's colour. */
export function drawAttic(t, windows, yE, wall, seed) {
  t.setColor(wall); t.setFac(DORMER_FRONT, seed, 0, 0); // without the front round it
  for (const [x, y, ox, oy, foot = FOOT] of windows) {
    const id = Math.abs(Math.round((x * 7 + y * 13) * 10)) % 97 + 1;
    t.setNormal(ox, 0, -oy);
    for (const [w, v] of [[TRIM, TRIM], [W - TRIM, TRIM], [W - TRIM, H - TRIM], [TRIM, H - TRIM]]) t.vert(x - oy * (w - W / 2), yE + foot + v, -(y + ox * (w - W / 2)), w, v, 0, id);
    t.quad();
  }
}
