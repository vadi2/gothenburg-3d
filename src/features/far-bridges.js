// The bridges beyond the old edge of the map that rise over a track, like Mölndalsbron (T10). outskirts.js draws their asphalt, as thin as a sheet, and says where its edges are;
// here they get a deck of concrete, railings, columns and, near the ground, walls.
import { Soup, stoneMaterial } from './bridges.js';

const THICK = 0.9, SLAB = 0.3, IN = 1.4; // m: the deck in its middle and at its edges; how far the thick part lies in from those
const EDGE = 0.35, UP = 0.14;            // m: the concrete strip beside the asphalt, and how much higher it lies
const RAIL = 1.1, POSTS = 2;             // m: the height of the railing above that strip, and from post to post
const LOW = 2.2;                         // m from the asphalt down to the ground: below that a wall, no opening
const COLUMNS = 24, THIN = 0.42;         // m from one pair of columns to the next, and half as thick as they are
const STEP = 4;                          // m between two cross-sections
const NARROW = 2;                        // m between the two halves of a bridge: up to that the slit is closed, a wider one has railings
const LEVEL = 0.6;                       // m: what lies beside the bridge no more than this above or below it one can walk or drive to, so there is no railing

export default {
  name: 'far-bridges',
  order: 47,
  init(ctx) {
    if (!ctx.outskirtsBuilding) return;
    // blockedAt knows no heights: high up on a street what stands below it is not in the way, neither the columns nor the railway's platform below Mölndalsbron.
    ctx.addPassRule((x, z, c) => {
      const { y } = ctx.player.position, T = ctx.terrain;
      return c.kind !== 'screen' && !!T?.streetAt && y > T.drawnAt(x, z) + LOW - 0.5 && Math.abs(T.streetAt(x, z, y) - y) < 0.5;
    });
    ctx.later('far-bridges', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding && !ctx.stationDeckComing);
      const onTrack = await ctx.farTracks?.catch(() => null), { arched = [], drawnAt } = ctx.terrain ?? {};
      if (!arched.length) return;
      let columns = 0;
      const soup = new Soup(ctx.THREE), decks = arched.map(sections);
      for (const deck of decks) {
        const beside = decks.filter((d) => d !== deck);
        /** What lies at about this height just outside the edge of q: the other half of the bridge ({ gap: m to it, y }), a forecourt (true), or nothing. */
        const open = (q, side) => twin(beside, q, side) ?? Math.abs(ctx.heightAt(...across(q, side * (q.half + EDGE + 0.15)), q.y) - q.y) < LEVEL;
        const look = (q) => { q.low = drawnAt(q.x, q.z); q.high = q.y - q.low > LOW; q.open = [open(q, -1), open(q, 1)]; return q; };
        deck.forEach(look);
        // The railing ends where the opening begins, not at the next section: two more sections there, right before and after it.
        for (const k of [0, 1]) for (let i = deck.length - 1; i > 0; i--) {
          let [a, b] = [deck[i - 1], deck[i]];
          if (!a.open[k] === !b.open[k]) continue;
          for (let n = 0; n < 8; n++) { const q = look(between(a, b, 0.5)); if (!q.open[k] === !a.open[k]) a = q; else b = q; }
          deck.splice(i, 0, ...[a, b].filter((q) => !deck.includes(q)));
        }
      }
      for (const deck of decks) { // all of them looked round first: a slit that is closed is something to ride on
        for (let i = 1; i < deck.length; i++) piece(ctx, soup, deck[i - 1], deck[i], drawnAt);
        for (let i = 1, next = COLUMNS / 2; i + 1 < deck.length; i++) {
          const q = deck[i];
          if (q.d < next || !q.high) continue;
          const feet = [-1, 1].map((side) => across(q, side * (q.half - IN - THIN)));
          if (feet.some(([x, z]) => onTrack?.(x, z) || ctx.farPaved?.(x, z) || onStreet(ctx, x, z, q.low))) continue; // the next section, then
          for (const foot of feet) column(ctx, soup, foot, drawnAt(...foot) - 0.5, q.y - THICK);
          next = q.d + COLUMNS;
          columns += feet.length;
        }
      }
      const mesh = new ctx.THREE.Mesh(soup.geometry(), stoneMaterial(ctx, true));
      mesh.name = 'far-bridges';
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      await add(mesh);
      ctx.stats.farBridges = { decks: decks.map((d) => Math.round(d.at(-1).d)), columns };
    }, { standard: true });
  },
};

const across = (q, u) => [q.x + q.nx * u, q.z + q.nz * u];
/** The section t of the way from a to b. */
const between = (a, b, t) => Object.fromEntries(['x', 'z', 'y', 'half', 'nx', 'nz', 'd'].map((key) => [key, a[key] + (b[key] - a[key]) * t]));
const onStreet = (ctx, x, z, y) => ctx.terrain.streetAt(x, z, y) > -Infinity;

/** The corners of the asphalt ([x, y, z], left and right by turns) as sections: its middle, half its width, the way to the right (nx, nz), m along. */
export function sections(corners) {
  const ends = [];
  for (let i = 0; i + 1 < corners.length; i += 2) {
    const [a, b] = [corners[i], corners[i + 1]], half = Math.hypot(b[0] - a[0], b[2] - a[2]) / 2;
    ends.push({ x: (a[0] + b[0]) / 2, z: (a[2] + b[2]) / 2, y: (a[1] + b[1]) / 2, half, nx: (b[0] - a[0]) / 2 / half, nz: (b[2] - a[2]) / 2 / half });
  }
  const out = [{ ...ends[0], d: 0 }];
  for (let i = 1; i < ends.length; i++) {
    const [a, b] = [ends[i - 1], ends[i]], l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.round(l / STEP)), from = out.at(-1).d;
    for (let k = 1; k <= n; k++) out.push({ ...between(a, b, k / n), d: from + l * k / n });
  }
  return out;
}

/** The other half of the bridge, if the slit between it and that edge of q is narrow. */
function twin(others, q, side) {
  const [x, z] = across(q, side * q.half);
  let best = null;
  for (const d of others) for (let i = 1; i < d.length; i++) {
    const [a, b] = [d[i - 1], d[i]], dx = b.x - a.x, dz = b.z - a.z, o = between(a, b, Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)))), gap = Math.max(0, Math.hypot(o.x - x, o.z - z) - o.half);
    if (gap < (best?.gap ?? NARROW) && Math.abs(o.y - q.y) < LEVEL) best = { gap, y: o.y };
  }
  return best;
}

/** The deck from section a to b: its two edges, its underside, and a wall down to the ground where it lies low. */
function piece(ctx, soup, a, b, ground) {
  const at = (q, u, down) => { const [x, z] = across(q, u); return [x, q.y - down, z]; }, foot = (q, u) => { const [x, z] = across(q, u); return [x, Math.min(ground(x, z), q.y) - 0.5, z]; };
  const quad = (...corners) => soup.quad(...corners.flat(), 'concrete');
  for (const [k, side] of [-1, 1].entries()) {
    const edge = (q) => side * (q.half - 0.02), inner = (q) => side * (q.half - IN), walled = !a.high || !b.high, up = a.open[k] && b.open[k] ? 0.03 : -UP;
    // The strip, or as low as the asphalt where one crosses it. Between the two halves of a bridge both go to the middle, and one rides over it.
    const other = (q) => up > 0 && q.open[k].gap >= 0 && q.open[k], out = (q) => side * (q.half + (other(q) ? other(q).gap / 2 + 0.02 : EDGE)), low = (q) => (other(q) ? (q.y - other(q).y) / 2 + 0.01 : up);
    quad(at(a, edge(a), up), at(b, edge(b), up), at(b, out(b), low(b)), at(a, out(a), low(a)));
    if (other(a) && other(b)) ctx.terrain.addStreet(at(a, out(a), low(a)), at(b, out(b), low(b)), Math.max(other(a).gap, other(b).gap) / 2 + 0.1);
    if (up < 0) quad(at(a, edge(a), up), at(b, edge(b), up), at(b, edge(b), 0.1), at(a, edge(a), 0.1));
    if (walled) { quad(at(a, out(a), low(a)), at(b, out(b), low(b)), foot(b, out(b)), foot(a, out(a))); continue; }
    quad(at(a, out(a), low(a)), at(b, out(b), low(b)), at(b, out(b), SLAB), at(a, out(a), SLAB));
    quad(at(a, out(a), SLAB), at(b, out(b), SLAB), at(b, inner(b), THICK), at(a, inner(a), THICK));
  }
  if (a.high && b.high) quad(at(a, a.half - IN, THICK), at(b, b.half - IN, THICK), at(b, IN - b.half, THICK), at(a, IN - a.half, THICK));
  else if (a.high !== b.high) { const q = a.high ? a : b; quad(at(q, -q.half - EDGE, SLAB), at(q, q.half + EDGE, SLAB), foot(q, q.half + EDGE), foot(q, -q.half - EDGE)); } // the abutment
  if (a.y - a.low < 0.8 && b.y - b.low < 0.8) return;
  for (const [k, side] of [-1, 1].entries()) {
    const post = (q, u = EDGE / 2) => at(q, side * (q.half + u), -UP), slit = (q, o) => o.open[k] === false && q.open[k].gap > 0.4 && railing(ctx, soup, post(q, 0), post(q, q.open[k].gap / 2 + 0.1)); // across the end of a slit that is closed, a little over its middle
    if (!a.open[k] && !b.open[k]) railing(ctx, soup, post(a), post(b));
    slit(a, b); slit(b, a);
  }
}

/** From a to b, [x, y, z] of its foot. */
function railing(ctx, soup, a, b) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]), [nx, nz] = [(a[2] - b[2]) / l, (b[0] - a[0]) / l], at = (t, up, u = 0) => [a[0] + (b[0] - a[0]) * t + nx * u, a[1] + (b[1] - a[1]) * t + up, a[2] + (b[2] - a[2]) * t + nz * u];
  if (l < 0.05) return;
  const bar = (low, high) => { for (const u of [-0.03, 0.03]) soup.quad(...at(0, low, u), ...at(1, low, u), ...at(1, high, u), ...at(0, high, u), 'iron'); soup.quad(...at(0, high, -0.03), ...at(1, high, -0.03), ...at(1, high, 0.03), ...at(0, high, 0.03), 'iron'); };
  bar(RAIL - 0.07, RAIL); bar(0.72, 0.76); bar(0.4, 0.44); bar(0.1, 0.14);
  const n = Math.max(1, Math.round(l / POSTS)), wide = 0.03 / l;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    for (const u of [-0.03, 0.03]) soup.quad(...at(t - wide, -0.05, u), ...at(t + wide, -0.05, u), ...at(t + wide, RAIL, u), ...at(t - wide, RAIL, u), 'iron');
    for (const s of [-wide, wide]) soup.quad(...at(t + s, -0.05, -0.03), ...at(t + s, -0.05, 0.03), ...at(t + s, RAIL, 0.03), ...at(t + s, RAIL, -0.03), 'iron');
  }
  const [p, q, r, s] = [at(0, 0, -0.08), at(1, 0, -0.08), at(1, 0, 0.08), at(0, 0, 0.08)];
  ctx.addCollider(Float64Array.of(p[0], p[2], q[0], q[2], r[0], r[2], s[0], s[2]), 'screen', Math.min(a[1], b[1]) - UP); // only for who is up there, see canopies.js
}

function column(ctx, soup, [x, z], low, high) {
  const N = 12, ring = Array.from({ length: N }, (_, i) => [x + Math.sin(i * 2 * Math.PI / N) * THIN, z + Math.cos(i * 2 * Math.PI / N) * THIN]);
  ring.forEach(([ax, az], i) => { const [bx, bz] = ring[(i + 1) % N]; soup.quad(ax, low, az, bx, low, bz, bx, high, bz, ax, high, az, 'concrete'); });
  ctx.addCollider(Float64Array.from(ring.flat()), 'pillar');
}
