// The bridges beyond the old edge of the map that rise over a track, like Mölndalsbron (T10). outskirts.js draws their asphalt, as thin as a sheet, and says where its edges are;
// here they get a deck of concrete, railings, columns and, near the ground, walls.
import { Soup, stoneMaterial } from './bridges.js';

const THICK = 0.9, SLAB = 0.3, IN = 1.4; // m: the deck in its middle and at its edges; how far the thick part lies in from those
const EDGE = 0.35, UP = 0.14;            // m: the concrete strip beside the asphalt, and how much higher it lies
const RAIL = 1.1, POSTS = 2;             // m: the height of the railing above that strip, and from post to post
const LOW = 2.2;                         // m from the asphalt down to the ground: below that a wall, no opening
const COLUMNS = 24, THIN = 0.42;         // m from one pair of columns to the next, and half as thick as they are
const STEP = 4;                          // m between two cross-sections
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
      await until(() => !ctx.outskirtsBuilding);
      const onTrack = await ctx.farTracks?.catch(() => null), { arched = [], drawnAt } = ctx.terrain ?? {};
      if (!arched.length) return;
      let columns = 0;
      const soup = new Soup(ctx.THREE), decks = arched.map(sections);
      for (const deck of decks) {
        const beside = decks.filter((d) => d !== deck);
        /** Is there something at about this height just outside the edge at q: the other half of the bridge, or a forecourt? */
        const open = (q, side) => {
          const [x, z] = across(q, side * (q.half + EDGE + 0.9));
          return beside.some((d) => d.some((o) => Math.hypot(o.x - x, o.z - z) < o.half + 1.5 && Math.abs(o.y - q.y) < LEVEL)) || Math.abs(ctx.heightAt(x, z, q.y) - q.y) < LEVEL;
        };
        for (const q of deck) { q.low = drawnAt(q.x, q.z); q.high = q.y - q.low > LOW; q.open = [open(q, -1), open(q, 1)]; }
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
    for (let k = 1; k <= n; k++) out.push({ ...Object.fromEntries(['x', 'z', 'y', 'half', 'nx', 'nz'].map((key) => [key, a[key] + (b[key] - a[key]) * k / n])), d: from + l * k / n });
  }
  return out;
}

/** The deck from section a to b: its two edges, its underside, and a wall down to the ground where it lies low. */
function piece(ctx, soup, a, b, ground) {
  const at = (q, u, down) => { const [x, z] = across(q, u); return [x, q.y - down, z]; }, foot = (q, u) => { const [x, z] = across(q, u); return [x, Math.min(ground(x, z), q.y) - 0.5, z]; };
  const quad = (...corners) => soup.quad(...corners.flat(), 'concrete');
  for (const [k, side] of [-1, 1].entries()) {
    const out = (q) => side * (q.half + EDGE), edge = (q) => side * (q.half - 0.02), inner = (q) => side * (q.half - IN), walled = !a.high || !b.high, up = a.open[k] && b.open[k] ? 0.03 : -UP;
    quad(at(a, edge(a), up), at(b, edge(b), up), at(b, out(b), up), at(a, out(a), up)); // the strip, or as low as the asphalt where one crosses it
    if (up < 0) quad(at(a, edge(a), up), at(b, edge(b), up), at(b, edge(b), 0.1), at(a, edge(a), 0.1));
    if (walled) { quad(at(a, out(a), up), at(b, out(b), up), foot(b, out(b)), foot(a, out(a))); continue; }
    quad(at(a, out(a), up), at(b, out(b), up), at(b, out(b), SLAB), at(a, out(a), SLAB));
    quad(at(a, out(a), SLAB), at(b, out(b), SLAB), at(b, inner(b), THICK), at(a, inner(a), THICK));
  }
  if (a.high && b.high) quad(at(a, a.half - IN, THICK), at(b, b.half - IN, THICK), at(b, IN - b.half, THICK), at(a, IN - a.half, THICK));
  else if (a.high !== b.high) { const q = a.high ? a : b; quad(at(q, -q.half - EDGE, SLAB), at(q, q.half + EDGE, SLAB), foot(q, q.half + EDGE), foot(q, -q.half - EDGE)); } // the abutment
  for (const [k, side] of [-1, 1].entries()) if (!a.open[k] && !b.open[k] && (a.y - a.low > 0.8 || b.y - b.low > 0.8)) railing(ctx, soup, a, b, side);
}

function railing(ctx, soup, a, b, side) {
  const at = (t, up, u = 0) => {
    const q = ['x', 'z', 'y', 'half', 'nx', 'nz'].reduce((o, key) => { o[key] = a[key] + (b[key] - a[key]) * t; return o; }, {}), [x, z] = across(q, side * (q.half + EDGE / 2 + u));
    return [x, q.y + UP + up, z];
  };
  const bar = (low, high) => { for (const u of [-0.03, 0.03]) soup.quad(...at(0, low, u), ...at(1, low, u), ...at(1, high, u), ...at(0, high, u), 'iron'); soup.quad(...at(0, high, -0.03), ...at(1, high, -0.03), ...at(1, high, 0.03), ...at(0, high, 0.03), 'iron'); };
  bar(RAIL - 0.07, RAIL); bar(0.72, 0.76); bar(0.4, 0.44); bar(0.1, 0.14);
  const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.round(l / POSTS)), wide = 0.03 / l;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    for (const u of [-0.03, 0.03]) soup.quad(...at(t - wide, -0.05, u), ...at(t + wide, -0.05, u), ...at(t + wide, RAIL, u), ...at(t - wide, RAIL, u), 'iron');
    for (const s of [-wide, wide]) soup.quad(...at(t + s, -0.05, -0.03), ...at(t + s, -0.05, 0.03), ...at(t + s, RAIL, 0.03), ...at(t + s, RAIL, -0.03), 'iron');
  }
  const [p, q, r, s] = [at(0, 0, -0.08), at(1, 0, -0.08), at(1, 0, 0.08), at(0, 0, 0.08)];
  ctx.addCollider(Float64Array.of(p[0], p[2], q[0], q[2], r[0], r[2], s[0], s[2]), 'screen', Math.min(a.y, b.y)); // only for who is up there, see canopies.js
}

function column(ctx, soup, [x, z], low, high) {
  const N = 12, ring = Array.from({ length: N }, (_, i) => [x + Math.sin(i * 2 * Math.PI / N) * THIN, z + Math.cos(i * 2 * Math.PI / N) * THIN]);
  ring.forEach(([ax, az], i) => { const [bx, bz] = ring[(i + 1) % N]; soup.quad(ax, low, az, bx, low, bz, bx, high, bz, ax, high, az, 'concrete'); });
  ctx.addCollider(Float64Array.from(ring.flat()), 'pillar');
}
