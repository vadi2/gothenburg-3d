// The mouths of the tram tunnel between Chalmers and Korsvägen: at either end one concrete wall across a level forecourt, with an opening for each track
// (core/tram-courts.js). It digs the forecourt into the hill before anything is placed there; terrain-trenches.js lowers what is drawn, and
// tunnel-mouths.js draws the tunnel itself, lit and getting dark.
import { flatToXZArray } from '../core/geo.js';
import { dug, findCourts, tubesOf } from '../core/tram-courts.js';
import { tunnelIn } from '../core/tram-tunnels.js';
import { CLEAR } from '../core/tall-fog.js';
import { Soup, stoneMaterial } from './bridges.js';

const HALF = 2.5, OPEN = 5.9; // m from the middle of a track to the side of its opening, and how high that is: as the tunnel in tunnel-mouths.js
const THICK = 0.15;           // m from the middle of the wall to its faces, where the tracks run straight at it
const OVER = 0.6, COPING = [0.24, 0.07]; // m the wall stands above the hill behind it; how high its coping is, and how far that reaches out
const PIECE = 1.5;            // m of wall that ends at one height
const POSTS = 3, RAILING = 1.1; // m

export default {
  name: 'tram-portals',
  order: 17, // before bridges.js, which asks how high the ground is
  async init(ctx) {
    if (!ctx.terrain) return;
    const { segments } = await ctx.load('roads'), tracks = segments.filter((s) => s.t === 'rail' && s.c === 'tram').map((s) => flatToXZArray(s.p)), courts = findCourts(tracks);
    if (!courts.length) return;
    const hill = ctx.heightAt.bind(ctx);
    ctx.hillAt = hill;
    ctx.heightAt = dug(courts, hill);
    ctx.tramCourts = courts;
    ctx.tramTubes = tubesOf(courts, tracks, tunnelIn);

    const soup = new Soup(ctx.THREE);
    for (const court of courts) for (const [ring, data] of wall(soup, court, hill)) ctx.addCollider(ring, 'cutting', data);
    const mesh = new ctx.THREE.Mesh(soup.geometry(), stoneMaterial(ctx, true));
    mesh.name = 'tram-portals';
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.maxDist = CLEAR - 100;
    ctx.scene.add(mesh);
    ctx.stats.tramPortals = courts.length;
  },
};

/** Draws the wall of one court and returns what stops the bike: [ring, data] as tunnel-mouths.js has them. */
function wall(soup, court, hill) {
  const { x, z, ux, uz, fx, fz, level, width, tracks, floorAt } = court, solid = [];
  const at = (u, y, t) => [x + ux * u + fx * t, y, z + uz * u + fz * t];
  // The tracks may run at the wall at an angle. It is so thick that the whole mouth of the tunnel lies inside it.
  const ways = tracks.map((p, i) => { const l = Math.hypot(p[2] - p[0], p[3] - p[1]), dx = (p[2] - p[0]) / l, dz = (p[3] - p[1]) / l; return { u: i * width, along: dx * ux + dz * uz, out: dx * fx + dz * fz }; });
  const deep = THICK + HALF * Math.max(...ways.map((w) => Math.abs(w.along)));
  const holes = ways.map(({ u, along, out }) => { const side = (o, t) => u + along / out * t + o * HALF / out; return { front: [side(-1, deep), side(1, deep)], back: [side(-1, -deep), side(1, -deep)] }; });

  // As wide as the forecourt is there, down to where the bank meets the hill.
  const high = (u, t) => { const [px, , pz] = at(u, 0, t); return hill(px, pz); }, low = (u, t) => { const [px, , pz] = at(u, 0, t); return Math.min(hill(px, pz), floorAt(px, pz)); };
  let from = holes[0].front[0], to = holes[1].front[1];
  while (from > -30 && high(from, 0) - low(from, 0) > 0.05) from -= 0.25;
  while (to < width + 30 && high(to, 0) - low(to, 0) > 0.05) to += 0.25;
  const marks = [...holes.flatMap((h) => [...h.front, ...h.back]), from, to].sort((a, b) => a - b), cuts = [];
  marks.forEach((m, i) => { if (i) { const n = Math.max(1, Math.round((m - marks[i - 1]) / PIECE)); for (let k = 0; k < n; k++) cuts.push(marks[i - 1] + (m - marks[i - 1]) * k / n); } });
  cuts.push(to);
  // The top follows the hill behind, without its bumps, and covers the roof of the tunnel.
  const top = (u) => { let y = 0; for (const o of [-3, 0, 3]) y += Math.max(high(u + o, -deep), high(u + o, -deep - 1)) / 3; return Math.max(y, high(u, -deep)) + OVER; };
  const tops = cuts.map((u) => Math.max(top(u), holes.some((h) => u > Math.min(h.front[0], h.back[0]) - 1 && u < Math.max(h.front[1], h.back[1]) + 1) ? level + OPEN + 1.2 : 0));

  const face = (a, b, t, y0, y1) => { soup.quad(...at(a, y0[0], t), ...at(b, y0[1], t), ...at(b, y1[1], t), ...at(a, y1[0], t), 'concrete'); soup.below(y1[0] - y0[0], y1[1] - y0[1]); };
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i], b = cuts[i + 1], m = (a + b) / 2, y1 = [tops[i], tops[i + 1]];
    if (b - a < 1e-3) continue;
    for (const [t, key] of [[deep, 'front'], [-deep, 'back']]) {
      const open = holes.some((h) => m > h[key][0] && m < h[key][1]), foot = t > 0 ? [low(a, t) - 0.4, low(b, t) - 0.4] : [high(a, t) - 0.8, high(b, t) - 0.8];
      face(a, b, t, open ? (t > 0 ? [level + OPEN, level + OPEN] : foot) : foot, y1);
    }
    const [h, o] = COPING, box = [[deep + o, 0], [deep + o, h], [-deep - o, h], [-deep - o, 0]];
    box.forEach(([t, up], k) => { const [s, over] = box[(k + 1) % 4]; soup.quad(...at(a, y1[0] + up, t), ...at(b, y1[1] + up, t), ...at(b, y1[1] + over, s), ...at(a, y1[0] + over, s), 'concrete'); });
    const ring = Float64Array.from([[a, deep], [b, deep], [b, -deep], [a, -deep]].flatMap(([u, t]) => { const [px, , pz] = at(u, 0, t); return [px, pz]; }));
    const open = holes.some((q) => b > Math.min(q.front[0], q.back[0]) + 0.01 && a < Math.max(q.front[1], q.back[1]) - 0.01);
    solid.push([ring, { y: open ? level + OPEN - 0.7 : Math.min(low(a, deep), low(b, deep)) - 1, top: Math.max(...y1) + 1, above: true }]);
  }
  for (const [u, y] of [[from, tops[0]], [to, tops[tops.length - 1]]]) soup.quad(...at(u, low(u, deep) - 0.4, deep), ...at(u, low(u, deep) - 0.4, -deep), ...at(u, y + COPING[0], -deep), ...at(u, y + COPING[0], deep), 'concrete');
  for (const { front, back } of holes) { // the inside of each opening
    const y0 = level - 0.4, y1 = level + OPEN;
    for (const k of [0, 1]) soup.quad(...at(front[k], y0, deep), ...at(back[k], y0, -deep), ...at(back[k], y1, -deep), ...at(front[k], y1, deep), 'concrete');
    soup.quad(...at(front[0], y1, deep), ...at(front[1], y1, deep), ...at(back[1], y1, -deep), ...at(back[0], y1, -deep), 'concrete');
  }
  // A railing on top, against falling down from the hill.
  const n = Math.max(1, Math.round((to - from) / POSTS)), head = (u) => { let i = 0; while (i + 2 < cuts.length && cuts[i + 1] < u) i++; const f = (u - cuts[i]) / (cuts[i + 1] - cuts[i] || 1); return tops[i] + (tops[i + 1] - tops[i]) * f + COPING[0]; };
  for (let i = 0; i <= n; i++) {
    const a = from + (to - from) * i / n, b = from + (to - from) * (i + 1) / n;
    soup.beam(at(a, head(a), 0), at(a, head(a) + RAILING, 0), 0.03, 0.03, 'iron');
    if (i < n) for (const y of [RAILING, RAILING * 0.55]) soup.beam(at(a, head(a) + y, 0), at(b, head(b) + y, 0), 0.025, 0.025, 'iron');
  }
  return solid;
}
