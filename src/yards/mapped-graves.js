// The graves that the map knows one by one: OpenStreetMap draws the lawns of Västra and Mariebergs kyrkogård round the frame of each, so every
// frame is a hole in a lawn (landuse.json), about 3 m long and 1.2 to 2.6 m wide. So are some 90 in the cemetery at (-3090, -29) and 30 in Stampens
// kyrkogård. Those it lacks between them in Västra and Mariebergs are read off the aerial photo (pipeline/graves_seen.py). Which way they face is not mapped: the stone stands at the end
// with a hedge or another grave behind it, the foot towards the path, and neighbours in a row face the same way.
import { flatToXZArray } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { area } from './far-cemeteries.js';

const LONGEST = 4, SHORTEST = 1;  // m, the sides of a hole that is a grave
const FULL = 0.15;                // share of a lawn under frames from which the map has all of its graves
const SIDE = 3.2;                 // m to a neighbour in the same row

const sizeOf = (p) => { let sum = 0; for (let i = 0, k = p.length - 2; i < p.length; k = i, i += 2) sum += p[k] * p[i + 1] - p[i] * p[k + 1]; return Math.abs(sum) / 2; };

/** The corners of the frames in graves-seen.json, m. */
function* seenFrames({ graves }) {
  for (let i = 0; i < graves.length; i += 5) {
    const [x, y, long, wide, turn] = graves.slice(i, i + 5), s = Math.sin((turn * Math.PI) / 180), c = Math.cos((turn * Math.PI) / 180);
    yield flatToXZArray([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => [x + (c * a * long - s * b * wide) / 2, y + (s * a * long + c * b * wide) / 2]));
  }
}

/** The frame in a hole with four corners: { x, z: its middle, ways: the four ways it may face, as [sine, cosine, length that way, width] } or null. */
function frameIn(p) {
  if (p.length !== 8) return null;
  const mid = (i, k) => [(p[i] + p[k]) / 2, (p[i + 1] + p[k + 1]) / 2], sides = [[mid(0, 2), mid(4, 6)], [mid(2, 4), mid(6, 0)]];
  const [a, b] = sides.map(([[ax, az], [bx, bz]]) => ({ dx: bx - ax, dz: bz - az, L: Math.hypot(bx - ax, bz - az) }));
  if (Math.min(a.L, b.L) < SHORTEST || Math.max(a.L, b.L) > LONGEST) return null;
  const ways = [[a, b], [b, a]].flatMap(([w, o]) => [1, -1].map((s) => [(s * w.dx) / w.L, (s * w.dz) / w.L, w.L, o.L]));
  return { x: (p[0] + p[2] + p[4] + p[6]) / 4, z: (p[1] + p[3] + p[5] + p[7]) / 4, ways };
}

/** Generator, pauses often. landuse, seen: the layers. inYard(x, z): in a cemetery; hedgeBy(x, z, r) and pathBy(x, z, r): whether a hedge or the edge of a path is as near.
 *  Returns { frames: [{ x, z: the middle, rot: from the stone to the foot, long, wide }], full: [area: the lawns where the map has every grave] }, m. */
export function* mappedGraves(landuse, seen, inYard, hedgeBy, pathBy) {
  const frames = [], full = [], grid = new Grid(4);
  const add = (p) => {
    const frame = frameIn(p);
    if (!frame || !inYard(frame.x, frame.z)) return false;
    frames.push(frame); grid.insert(frame, frame.x, frame.z, frame.x, frame.z);
    return true;
  };
  for (const { c, r } of landuse) {
    if (c !== 'grass' || r.length < 2) continue;
    const [lawn, ...holes] = r.map(flatToXZArray);
    if (!inYard(...middleOf(lawn)) && !holes.some((p) => inYard(p[0], p[1]))) continue;
    let covered = 0;
    for (const p of holes) if (add(p)) covered += sizeOf(p);
    if (covered > FULL * sizeOf(lawn)) full.push(area([lawn]));
    yield;
  }
  for (const p of seenFrames(seen)) add(p);
  const over = (f, x, z) => { const [s, c, long, wide] = f.ways[0], dx = x - f.x, dz = z - f.z; return Math.abs(dx * s + dz * c) < long / 2 && Math.abs(dx * c - dz * s) < wide / 2; };
  let n = 0;
  for (const f of frames) {
    if (!(++n % 100)) yield;
    const near = grid.near(f.x, f.z, 4.5).filter((o) => o !== f && Math.hypot(o.x - f.x, o.z - f.z) < 4.5), taken = (x, z) => near.some((o) => over(o, x, z));
    f.beside = near.filter((o) => Math.hypot(o.x - f.x, o.z - f.z) < SIDE);
    f.likely = f.ways.map(([s, c, long, wide]) => {
      const at = (d) => [f.x + s * d, f.z + c * d], head = -long / 2, foot = long / 2;
      return Math.max(-2, Math.min(3, 3 * (long - wide)))
        + (hedgeBy(...at(head - 0.4), 1) ? 3 : 0) - (hedgeBy(...at(foot + 0.4), 1) ? 3 : 0)
        + (taken(...at(head - 0.5)) ? 1.5 : 0) - (taken(...at(foot + 0.5)) ? 1.5 : 0)
        + (pathBy(...at(foot + 0.5), 1) ? 2 : 0) - (pathBy(...at(head - 0.5), 1) ? 2 : 0);
    });
  }
  const best = (f) => f.ways[f.likely.indexOf(Math.max(...f.likely))];
  for (const f of frames) f.way = best(f);
  for (let round = 0; round < 4; round++) {
    yield;
    // How the neighbours to the left and right face counts too: a row changes its mind together, not one grave.
    const next = frames.map((f) => f.ways.map(([s, c], i) => f.likely[i] + f.beside.reduce((sum, o) => {
      const dx = o.x - f.x, dz = o.z - f.z, ahead = Math.abs(dx * s + dz * c);
      return ahead < 0.9 ? sum + 1.5 * Math.max(-1, Math.min(1, 2 * (o.way[0] * s + o.way[1] * c) - 0.9)) : sum;
    }, 0)));
    frames.forEach((f, k) => { f.way = f.ways[next[k].indexOf(Math.max(...next[k]))]; });
  }
  return { frames: frames.map(({ x, z, way: [s, c, long, wide] }) => ({ x, z, rot: Math.atan2(s, c), long, wide })), full };
}

const middleOf = (p) => { let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; } return [(2 * x) / p.length, (2 * z) / p.length]; };
