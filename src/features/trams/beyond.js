// The tracks on which the trams run on beyond the edge of the map (not a feature of its own): those of beyond-rails.js, as far as they have rails.
import { DM } from '../../core/geo.js';

/** Metres from the map to x, y (decimetres, y to the north). extent: west, south, east, north in metres. */
const outside = ([west, south, east, north], x, y) => Math.hypot(Math.max(west - x * DM, x * DM - east, 0), Math.max(south - y * DM, y * DM - north, 0));

/**
 * The pieces of these tracks within `reach` metres of the map, as segments for buildNetwork(), and `open`: the places "x,y" where they are cut off, so that trams come and go there.
 * tracks: [{ c, p: [x, y, x, y, ...] }] in decimetres, in the direction of travel.
 */
export function tramsBeyond(tracks, extent, reach) {
  const pieces = [], open = new Set();
  /** Where the line from a to b comes to `reach`; a lies within it. */
  const cut = (a, b) => {
    let near = 0, far = 1;
    const at = (t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t)];
    for (let i = 0; i < 20; i++) { const t = (near + far) / 2; if (outside(extent, ...at(t)) < reach) near = t; else far = t; }
    const q = at(near);
    open.add(q.join());
    return q;
  };
  for (const { c, p } of tracks) {
    if (c !== 'tram') continue;
    let piece = [];
    const done = () => { if (piece.length > 2) pieces.push({ t: 'rail', c, p: piece }); piece = []; };
    for (let i = 0; i < p.length; i += 2) {
      const q = [p[i], p[i + 1]], before = i ? [p[i - 2], p[i - 1]] : null;
      if (outside(extent, ...q) < reach) {
        if (before && !piece.length) piece.push(...cut(q, before));
        piece.push(...q);
      } else if (piece.length) { piece.push(...cut(before, q)); done(); }
    }
    done();
  }
  return { pieces, open };
}
