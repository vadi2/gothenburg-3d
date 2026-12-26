// Doors where a map has them, for houses with `doors`: [x, z, ...] in metres, on their walls (see districts/entrances.js). Such a house has these doors and no others.
// Each stands on the ground in front of it, in a stretch of wall of its own whose windows sit higher or lower than their neighbours', as they do on a stairwell.
import { DOOR_SHIFT, F_BRICK, LANDSHOVDING, STONE, WOOD } from './styles.js';

const NEAR = 1; // m from the wall
export const PATH_NEAR = 0.3; // the same for the ends of footpaths, which lie on their wall: near a corner they belong to one wall only
const PATH_EVERY = 45; // m: no house has its stairwells further apart
const LEAST = 2.6; // m of wall that a door needs above its threshold
const SILL = 0.6; // m over the floor: where the ground is higher, the windows of that floor would stand in it
const LAST = 61; // the last bay that the shader can give a door
const NARROWER = 0.3, WIDER = 0.4; // how much the windows on one side of a door may stand closer together or further apart, so that it comes to its place on the map

/** May the windows of such a house move aside for its doors? The shops of the first three (houseOf in features/shops/house.js) and the fronts of these looks are fitted to even bays. */
export const yields = (style, look) => style !== STONE && style !== LANDSHOVDING && style !== WOOD && !look?.row && !look?.dress && !look?.stairwell && !look?.art;

/** Moves of the doors, in bays from the middle of their own, that keep every stretch of windows between two of them, or a door and a corner, within those limits. */
function moves(doors, bays, reach) {
  const by = doors.map((o) => o.off), n = doors.length;
  const gaps = Array.from({ length: n + 1 }, (_, i) => (i < n ? doors[i].bay - reach : bays) - (i ? doors[i - 1].bay + reach + 1 : 0));
  for (let pass = 0; pass < 20; pass++) {
    let fits = true;
    gaps.forEach((gap, i) => {
      const more = (by[i] ?? 0) - (by[i - 1] ?? 0), most = gap * (more < 0 ? NARROWER : WIDER);
      if (Math.abs(more) <= most + 1e-6) return;
      fits = false;
      for (const q of [i - 1, i]) if (q >= 0 && q < n) by[q] *= most / Math.abs(more);
    });
    if (fits) return by;
  }
  return by.fill(0);
}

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

/** The doors of the wall from (ax, ay) along (dx, dy), `L` metres in `bays`: [{ s0, s1: the stretch as parts of L, still in the bays of the shader, bay, m: its middle as it is, rise: how far its threshold lies over `base`, floors: those above it, storey: the height of one }]. Of two closer than a door is wide only the first counts. `exact`: at its place on the map, for which the windows beside it move too (bayWarp), not in the middle of a bay. `reach`: bays that a door takes on each side of its own; `clear(bay)`: nothing stands before it; `near`: how far from the wall a point may lie. */
export function doorsOnWall(points, { ax, ay, dx, dy, L, bays, reach, base, eaves, floors, heightAt, clear, exact, near }) {
  const at = new Map();
  for (let i = 0; i < points.length; i += 2) {
    const m = onWall(points[i], points[i + 1], ax, ay, dx, dy, L, near);
    if (m === null) continue;
    const fit = (b) => Math.min(Math.max(b, reach), bays - 1 - reach, LAST), own = Math.floor(m * bays);
    if (own > LAST) continue; // or it would stand far from its place
    const bay = [own, own - 1, own + 1].map(fit).find((b) => b >= reach && clear(b)) ?? fit(own);
    if (bay >= reach && ![...at.keys()].some((b) => Math.abs(b - bay) <= 2 * reach)) at.set(bay, exact && bay === own && clear(m * bays - 0.5) ? m * bays - bay - 0.5 : 0);
  }
  const doors = [...at].sort((p, q) => p[0] - q[0]).map(([bay, off]) => ({ bay, off })), by = moves(doors, bays, reach);
  return doors.map(({ bay }, i) => {
    const m = (bay + 0.5 + by[i]) / bays, half = 0.6 / L;
    const rise = Math.max(...[m - half, m, m + half].map((s) => heightAt(ax + dx * s, -ay - dy * s))) - base;
    const n = floors - Math.min(Math.round(rise / (eaves / floors)), floors - 1);
    return { s0: (bay - reach) / bays, s1: (bay + reach + 1) / bays, bay, m, rise, floors: n, storey: (eaves - rise) / n };
  }).filter((o) => eaves - o.rise > LEAST);
}

/** Where on the wall a place in the shader's even bays is, both as parts of L: the doorways stand at their `m`, and the windows between them share what is left. */
export function bayWarp(doors) {
  const knots = [[0, 0], ...doors.flatMap(({ s0, s1, m }) => { const by = m - (s0 + s1) / 2; return [[s0, s0 + by], [s1, s1 + by]]; }), [1, 1]];
  const line = (from, to) => (s) => {
    const i = Math.max(1, knots.findIndex((k) => k[from] >= s - 1e-9)), p = knots[i - 1], q = knots[i], d = q[from] - p[from];
    return d < 1e-9 ? q[to] : p[to] + ((s - p[from]) / d) * (q[to] - p[to]);
  };
  return { place: line(0, 1), bay: line(1, 0) };
}
export const EVEN = { place: (s) => s, bay: (s) => s }; // a wall without such doors

/** Where the ground covers windows: [s0, s1, floors to leave without], disjoint and in order, as blankBays() gives them. */
export function sunkBays({ ax, ay, dx, dy, bays, base, fh, floors, heightAt }, place) {
  const out = [];
  for (let b = 0; b < bays; b++) {
    const up = Math.max(...[0.2, 0.8].map((f) => place((b + f) / bays)).map((s) => heightAt(ax + dx * s, -ay - dy * s))) - base;
    const n = up > SILL ? Math.min(floors - 1, 14, 1 + Math.floor((up - SILL) / fh)) : 0;
    if (n < 1) continue;
    const last = out[out.length - 1];
    if (last && last[2] === n && last[1] === b / bays) last[1] = (b + 1) / bays; else out.push([b / bays, (b + 1) / bays, n]);
  }
  return out;
}

/** One such stretch; it leaves colour and flags for the caller to set again. `pieces`: from the ground up, [from, to (none: the roof), colour (none: as set), brick]; heights over `base`. `up0`, `up1`: the roof over the eaves at its ends. */
export function drawDoorway(t, o, { ax, ay, dx, dy, L, base, eaves, floors, count, kind, seed, bits, pieces, up0, up1, col, cap, heightAt, place }) {
  const n = count - floors + o.floors, H = eaves - o.rise;
  const vert = (s, y) => {
    const x = ax + dx * place(s), z = -ay - dy * place(s);
    t.setDepth(base + o.rise - heightAt(x, z)); t.vert(x, base + y, z, L * s, y - o.rise, L, H);
  };
  for (const [from, to, hex, brick] of pieces) {
    t.setColor(hex ? cap.set(hex) : col);
    t.setFac(kind, seed, n, ((brick ?? 1) ? bits : bits & ~F_BRICK) | (brick === 1 ? F_BRICK : 0) | ((o.bay + 1) << DOOR_SHIFT));
    vert(o.s0, from); vert(o.s1, from); vert(o.s1, to ?? eaves + up1); vert(o.s0, to ?? eaves + up0); t.quad();
  }
}
