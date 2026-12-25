// Doors where a map has them, for houses with `doors`: [x, z, ...] in metres, on their walls (see districts/entrances.js). Such a house has these doors and no others.
// Each stands on the ground in front of it, in a stretch of wall of its own whose windows sit higher or lower than their neighbours', as they do on a stairwell.
import { DOOR_SHIFT, F_BRICK } from './styles.js';

const NEAR = 1; // m from the wall
export const PATH_NEAR = 0.3; // the same for the ends of footpaths, which lie on their wall: near a corner they belong to one wall only
const PATH_EVERY = 45; // m: no house has its stairwells further apart
const LEAST = 2.6; // m of wall that a door needs above its threshold
const SILL = 0.6; // m over the floor: where the ground is higher, the windows of that floor would stand in it
const LAST = 61; // the last bay that the shader can give a door

/** Where along the wall from (ax, ay), a part of (dx, dy), the door at x, z stands; null if it is not on this wall. */
function onWall(x, z, ax, ay, dx, dy, L, near = NEAR) {
  const px = x - ax, py = -z - ay, m = (px * dx + py * dy) / (L * L);
  return m < 0 || m > 1 || Math.abs(px * dy - py * dx) / L > near ? null : m;
}

/** Does this wall have the doors at the ends of footpaths? Not where the path goes on through one of its `gates`, and not if so long a wall has so few that some must be missing on the map, unless it is `bare`: the game gives it no door either. `bay`: the part of the wall that a door takes. */
export function pathEndsAt(points, ax, ay, dx, dy, L, gates, bay, bare) {
  let n = 0;
  for (let i = 0; i < points.length; i += 2) {
    const m = onWall(points[i], points[i + 1], ax, ay, dx, dy, L, PATH_NEAR);
    if (m !== null && !gates.some((q) => m > q[0] - bay && m < q[1] + bay)) n++;
  }
  return n > 0 && (bare || L / n < PATH_EVERY);
}

/** The doors of the wall from (ax, ay) along (dx, dy), `L` metres in `bays`: [{ s0, s1: the stretch as parts of L, bay, m: its middle, rise: how far its threshold lies over `base`, floors: those above it, storey: the height of one }]. Of two closer than a door is wide only the first counts. `reach`: bays that a door takes on each side of its own; `clear(bay)`: nothing stands before it; `near`: how far from the wall a point may lie. */
export function doorsOnWall(points, { ax, ay, dx, dy, L, bays, reach, base, eaves, floors, heightAt, clear, near }) {
  const at = new Set();
  for (let i = 0; i < points.length; i += 2) {
    const m = onWall(points[i], points[i + 1], ax, ay, dx, dy, L, near);
    if (m === null) continue;
    const fit = (b) => Math.min(Math.max(b, reach), bays - 1 - reach, LAST), own = Math.floor(m * bays);
    if (own > LAST) continue; // or it would stand far from its place
    const bay = [own, own - 1, own + 1].map(fit).find((b) => b >= reach && clear(b)) ?? fit(own);
    if (bay >= reach && ![...at].some((b) => Math.abs(b - bay) <= 2 * reach)) at.add(bay);
  }
  return [...at].sort((p, q) => p - q).map((bay) => {
    const m = (bay + 0.5) / bays, half = 0.6 / L;
    const rise = Math.max(...[m - half, m, m + half].map((s) => heightAt(ax + dx * s, -ay - dy * s))) - base;
    const n = floors - Math.min(Math.round(rise / (eaves / floors)), floors - 1);
    return { s0: (bay - reach) / bays, s1: (bay + reach + 1) / bays, bay, m, rise, floors: n, storey: (eaves - rise) / n };
  }).filter((o) => eaves - o.rise > LEAST);
}

/** Where the ground covers windows: [s0, s1, floors to leave without], disjoint and in order, as blankBays() gives them. */
export function sunkBays({ ax, ay, dx, dy, bays, base, fh, floors, heightAt }) {
  const out = [];
  for (let b = 0; b < bays; b++) {
    const up = Math.max(...[0.2, 0.8].map((f) => heightAt(ax + (dx * (b + f)) / bays, -ay - (dy * (b + f)) / bays))) - base;
    const n = up > SILL ? Math.min(floors - 1, 14, 1 + Math.floor((up - SILL) / fh)) : 0;
    if (n < 1) continue;
    const last = out[out.length - 1];
    if (last && last[2] === n && last[1] === b / bays) last[1] = (b + 1) / bays; else out.push([b / bays, (b + 1) / bays, n]);
  }
  return out;
}

/** One such stretch; it leaves colour and flags for the caller to set again. `pieces`: from the ground up, [from, to (none: the roof), colour (none: as set), brick]; heights over `base`. `up0`, `up1`: the roof over the eaves at its ends. */
export function drawDoorway(t, o, { ax, ay, dx, dy, L, base, eaves, crown, floors, count, kind, seed, bits, pieces, up0, up1, col, cap, heightAt }) {
  const n = count - floors + o.floors, H = crown - o.rise;
  const vert = (s, y) => {
    const x = ax + dx * s, z = -ay - dy * s;
    t.setDepth(base + o.rise - heightAt(x, z)); t.vert(x, base + y, z, L * s, y - o.rise, L, H);
  };
  for (const [from, to, hex, brick] of pieces) {
    t.setColor(hex ? cap.set(hex) : col);
    t.setFac(kind, seed, n, ((brick ?? 1) ? bits : bits & ~F_BRICK) | (brick === 1 ? F_BRICK : 0) | ((o.bay + 1) << DOOR_SHIFT));
    vert(o.s0, from); vert(o.s1, from); vert(o.s1, to ?? eaves + up1); vert(o.s0, to ?? eaves + up0); t.quad();
  }
}
