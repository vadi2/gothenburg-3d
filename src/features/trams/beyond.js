// The tracks on which the trams run on beyond the edge of the map (not a feature of its own): those of beyond-rails.js, as far as trams.js lets them run.
import { DM } from '../../core/geo.js';

/** The tracks beyond the map, none if they are missing or without the ground out there. That they are missing is for beyond-rails.js to say. */
export const farTracks = async (ctx) => (ctx.farTracks ? (await ctx.load('beyond-rails').catch(() => null))?.tracks ?? [] : []);

/** x, y in metres and how far round it: a street bridge that is too low for a tram, as the land lies out there. Tunnlandsgatan on the line to Frölunda. */
const LOW_BRIDGES = [[-2497, -4349, 14]];

/** Metres from the map to x, y (decimetres, y to the north). extent: west, south, east, north in metres. */
const outside = ([west, south, east, north], x, y) => Math.hypot(Math.max(west - x * DM, x * DM - east, 0), Math.max(south - y * DM, y * DM - north, 0));

/** The line with a point of its own where it comes nearest to such a bridge: its points may lie far apart. */
function pointed(p) {
  const out = [p[0], p[1]];
  for (let i = 2; i < p.length; i += 2) {
    const [ax, ay] = [p[i - 2], p[i - 1]], dx = p[i] - ax, dy = p[i + 1] - ay;
    for (const [u, v, r] of LOW_BRIDGES) {
      const t = ((u / DM - ax) * dx + (v / DM - ay) * dy) / (dx * dx + dy * dy || 1), x = Math.round(ax + dx * t), y = Math.round(ay + dy * t);
      if (t > 0 && t < 1 && Math.hypot(x * DM - u, y * DM - v) < r) out.push(x, y);
    }
    out.push(p[i], p[i + 1]);
  }
  return out;
}

/**
 * The pieces of these tracks within `reach` metres of the map and not under a low bridge, as segments for buildNetwork(), and `open`: the places "x,y" where they are cut off, so that trams come and go there.
 * tracks: [{ c, p: [x, y, x, y, ...] }] in decimetres, in the direction of travel.
 */
export function tramsBeyond(tracks, extent, reach) {
  const pieces = [], open = new Set();
  const within = (x, y) => outside(extent, x, y) < reach && LOW_BRIDGES.every(([u, v, r]) => Math.hypot(x * DM - u, y * DM - v) > r);
  /** Where the line from a to b, of which only a is `within`, is cut off. */
  const cut = (a, b) => {
    let near = 0, far = 1;
    const at = (t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t)];
    for (let i = 0; i < 20; i++) { const t = (near + far) / 2; if (within(...at(t))) near = t; else far = t; }
    const q = at(near);
    open.add(q.join());
    return q;
  };
  for (const { c, p: line } of tracks) {
    if (c !== 'tram') continue;
    const p = pointed(line);
    let piece = [];
    const done = () => { if (piece.length > 2) pieces.push({ t: 'rail', c, p: piece }); piece = []; };
    for (let i = 0; i < p.length; i += 2) {
      const q = [p[i], p[i + 1]], before = i ? [p[i - 2], p[i - 1]] : null;
      if (within(...q)) {
        if (before && !piece.length) piece.push(...cut(q, before));
        piece.push(...q);
      } else if (piece.length) { piece.push(...cut(before, q)); done(); }
    }
    done();
  }
  return { pieces, open };
}
