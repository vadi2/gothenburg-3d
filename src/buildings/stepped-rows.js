// Rows of garages on a slope: under one floor the gates at the lower end hang metres above the ground. In truth such a row goes down in steps. So here it is cut into pieces of one or
// more garages, each with its floor level with the ground before its own gates. For the houses of far-houses.json (features/eastern-estates.js), and in the
// city itself for those of CITY.
import { chance, classify, isLow, luckOf } from './classify.js';
import { facing, shedDoors } from './openings.js';
import { wallsAhead } from './party.js';
import { clipToPlane, orient, orientedBox, signedArea } from './shapes.js';
import { boxMiddle, houseAt } from './districts/settle.js';
import { LOOKS } from './suburbs.js';

const GARAGE = 2.7;      // m along the row, at least, for one car
const FALLS = 0.8;       // m that the ground falls along the gates from where on a row is cut
const FALLS_TWO = 1.1;   // the same for two garages side by side: they stand level if they can
const STEP = 0.5;        // m, about: from one piece to the next
const SHOWS = 0.3;       // m of wall over the ground at its highest corner: such a garage is dug into the hill behind it. With the 1.2 m of clearTheSlope() in uphill.js gates hung 2 m up
const KINDS = new Set(['garage', 'garages']);
/** The rows of buildings.json that are cut: x east, z south of their middle, in metres. */
const CITY = [
  [-4894, 4822], [-4608, 3798], [-4600, 3811], [-4418, 3665], [-4375, 3934], [-4352, 4165], [-4265, 4409], [-4242, 4424], [-4223, 4430], [-4064, 3710],
  [-4058, 3725], [-3050, 4847], [-2998, 4109], [-2992, 4074], [-2974, 4853], [-2872, 4937], [-2622, 3805], [-2042, -3483], [359, -2292],
  [407, -2347], [634, 3459], [1056, 2864], [1195, 3308], [1403, 4922], [1725, 3242], [2693, 1947], [2715, 1992], [2806, 538],
  [2979, 3051], [3257, -137], [3326, 4914], [3688, 80], [3705, -1236], [788, -3125], [-4652, 3726],
  [2825, -1440], [2558, -429], [-2435, -2306], [-3458, -1936], [1509, 3609], [3193, -1633], [3078, -1523], [-3454, 2565], [-3985, -2337], [1979, -191],
  [-1864, -1395], [-1515, -1330], [2953, -1300], [2719, -1321], [2580, -348],
];

/** `houses` with each row of garages whose gates look down on a slope in pieces, which have `of`: the row they are from. After garageLanes() and clearTheSlope(). `around`: all houses that may stand before the gates. */
export function stepRows(houses, heightAt, around = houses) {
  const ahead = wallsAhead(around);
  return houses.flatMap((b) => {
    const look = LOOKS[b.look];
    if (!KINDS.has(b.c) || b.r.length > 1 || b.open || b.mh || look?.doors || look?.dug) return [b];
    const r = orient(b.r[0], true), n = r.length, area = signedArea(r);
    if (!isLow(b, classify(b, b.h / 10, area, Math.hypot(r[0], r[1])))) return [b]; // extrude.js gives it no gates: a hall, or a look with blank walls
    const wall = (i) => { const k = (i + 2) % n, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], l = Math.hypot(dx, dy); return { x: r[i], y: r[i + 1], u: dx / l, v: dy / l, l }; };
    const clear = (i) => { // this, and the random number below, as in extrude.js: the gates stay on their side: nothing right before the wall, nor within 2 m
      const { x, y, u, v, l } = wall(i), mx = x + (u * l) / 2, my = y + (v * l) / 2;
      return !ahead(mx, my, v, -u) && !ahead(mx + v * 2, my - u * 2, v, -u);
    };
    const walls = look?.gates ? [facing(r, look.gates)] : shedDoors(r, { garage: true, row: b.c === 'garages', area, rnd: (chance(b) * 977) % 1, lane: b.lane, clear });
    const long = walls.map(wall);
    const w = long[0];
    if (!w || w.l < 2 * GARAGE || long.some((o) => Math.abs(o.u * w.v - o.v * w.u) > 0.1)) return [b]; // gates all round: a hall
    /** The ground 0.5 m before gates, on average, from s to t metres along the first of the walls; the others stand opposite to it. */
    const before = (s, t) => long.flatMap((o) => [0.15, 0.5, 0.85].map((f) => {
      const at = s + (t - s) * f, along = (w.x + w.u * at - o.x) * o.u + (w.y + w.v * at - o.y) * o.v;
      return heightAt(o.x + o.u * along + o.v * 0.5, -(o.y + o.v * along - o.u * 0.5));
    })).reduce((sum, h) => sum + h, 0) / (3 * long.length);
    const garages = Math.floor(w.l / GARAGE), each = Array.from({ length: garages }, (_, i) => before((w.l * i) / garages, (w.l * (i + 1)) / garages));
    const falls = Math.max(...each) - Math.min(...each);
    if (falls < (garages > 2 ? FALLS : FALLS_TWO)) return [b];
    const count = Math.min(garages, Math.ceil(falls / STEP)), cuts = Array.from({ length: count + 1 }, (_, i) => (w.l * Math.round((garages * i) / count)) / garages);
    const start = w.x * w.u + w.y * w.v;
    // The roof as planRoof() in extrude.js gives it to the whole row: flat where the outline fills too little of its box, and no hipped roof on each piece (`rx`).
    const roof = b.rs ?? look?.roof, box = orientedBox(r), rs = area / (4 * box.hl * box.hw) > (look?.pitch ? 0.5 : roof ? 0.72 : 0.84) ? b.rs : 'flat';
    const pieces = cuts.slice(1).map((to, i) => {
      const ends = [[0, 0, 0]]; // for clipToPlane(): what lies between this cut and the next
      if (i) ends.push([w.u, w.v, -start - cuts[i]]);
      if (i < count - 1) ends.push([-w.u, -w.v, start + to]);
      const ring = clipToPlane(r, ends, 0);
      const top = ring.reduce((most, _, k) => (k % 2 ? most : Math.max(most, heightAt(ring[k], -ring[k + 1]))), -Infinity);
      const floor = Math.max(before(cuts[i], to), top + SHOWS - b.h / 10);
      return { ...b, r: [ring.map((q) => q * 10)], floor, exact: true, gates: long.map(({ u, v }) => [v, -u]), way: [w.u, w.v], rs, rx: 1, s: b.s ?? luckOf(b), of: b }; // `s`: in the colours of the row
    });
    // In a bent row the extruder could give a piece its gates on another wall than the one measured here: such a row stays whole.
    const own = ({ r: [ring] }, [e, n]) => { const i = facing(ring, [e, n]), k = (i + 2) % ring.length, dx = ring[k] - ring[i], dy = ring[k + 1] - ring[i + 1]; return dy * e - dx * n > 0.99 * Math.hypot(dx, dy); };
    return pieces.every((p) => p.gates.every((to) => own(p, to))) ? pieces : [b];
  });
}

/** The city's `buildings` with the rows of CITY in pieces. Each house keeps its place in the list, which others know it by: the first piece stands where its row did, the rest at the end. */
export function stepCityRows(buildings, heightAt) {
  const out = [...buildings];
  buildings.forEach((b, i) => {
    if (!KINDS.has(b.c) || !houseAt(CITY, b.r[0])) return;
    const [x, z] = boxMiddle(b.r[0]), near = buildings.filter((o) => Math.abs(o.r[0][0] / 10 - x) < 150 && Math.abs(o.r[0][1] / 10 + z) < 150);
    const [first, ...rest] = stepRows([b], heightAt, near);
    out[i] = first; out.push(...rest);
  });
  return out;
}
