// Beds with a rim in the paved yards of the post-war blocks: shrubs in a frame of granite, concrete, timber or rusty steel.
// The map knows none of them; they are invented, always in the same places. Placed by place.js, drawn by features/planters.js.
import { Grid } from '../core/spatial.js';
import { GIVEN } from './given-beds.js';

const PLOT = 12;      // m; at most one bed in each square of this size
const YARD = 30;      // m from a house: its yard
const CLEAR = 2.2;    // m of paving left free round a bed
const DOOR = 4.5;     // m from an entrance
const UNEVEN = 0.3;   // m the ground under one may differ
export const ROW = 0.95; // m between two rows of shrubs
// Height of the rim and its thickness in m, and its colours, linear.
export const RIMS = {
  granite: { high: 0.14, thick: 0.12, paints: [[0.25, 0.245, 0.24], [0.23, 0.215, 0.205]] },
  concrete: { high: 0.44, thick: 0.13, paints: [[0.44, 0.43, 0.4], [0.37, 0.36, 0.34]] },
  timber: { high: 0.42, thick: 0.1, paints: [[0.2, 0.135, 0.085], [0.23, 0.205, 0.17]] },
  steel: { high: 0.4, thick: 0.035, paints: [[0.2, 0.082, 0.038]] },
};
const KINDS = ['granite', 'granite', 'concrete', 'concrete', 'timber', 'steel'];

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** Generator: pauses often. homes: [{ box, ring }]. Returns [{ x, z, rot, len, wide, kind, paint, luck }], length along (sin rot, cos rot), and adds their rows of shrubs. */
export function* placePlanters(ctx, homes, { free, paved, crowded, add, skip }) {
  const out = [], seen = new Set(), doors = new Grid(8), e = ctx.buildings.entrances ?? []; // none if the houses were given up
  for (let i = 0; i < e.length; i += 2) { doors.insert([e[i], e[i + 1]], e[i], e[i + 1], e[i], e[i + 1]); if (i % 4000 === 0) yield; }
  for (const b of GIVEN) { // first those that are known
    const s = Math.sin(b.rot), c = Math.cos(b.rot), rows = Math.round((b.wide - 0.2) / ROW), luck = hash(b.x, b.z, 57), paints = RIMS[b.kind].paints;
    // They follow the ground: level across, sloping along.
    const h = (u, v) => ctx.heightAt(b.x + c * u + s * v, b.z - s * u + c * v), end = (o) => Math.max(h(-b.wide / 2, (o * b.len) / 2), h(b.wide / 2, (o * b.len) / 2)), lean = (end(1) - end(-1)) / b.len;
    let y = -Infinity;
    for (let v = -b.len / 2; v <= b.len / 2; v += 0.5) for (const u of [-b.wide / 2, b.wide / 2]) y = Math.max(y, h(u, v) - lean * v);
    out.push({ ...b, y, lean, luck, paint: paints[Math.floor(hash(b.x, b.z, 32) * 0.999 * paints.length)] });
    for (let r = 0; r < rows && !b.flowers; r++) {
      const o = (r - (rows - 1) / 2) * ROW;
      Object.assign(add(b.x + c * o, b.z - s * o, s, c, b.len - 0.7, 'shrubs', 'planter', hash(b.x, r, 58), 0.42 + 0.2 * hash(b.z, r, 59)), { top: y + RIMS[b.kind].high - 0.06, lean, loose: true });
    }
  }
  for (const { box, ring } of homes) {
    // They line up with the longest wall, and one gardener chose the rim for the whole yard.
    let long = 0, turn = 0;
    for (let i = 0; i < ring.length; i += 2) {
      const k = (i + 2) % ring.length, dx = ring[k] - ring[i], dz = ring[i + 1] - ring[k + 1], L = Math.hypot(dx, dz);
      if (L > long) { long = L; turn = Math.atan2(dx, dz); }
    }
    const kind = KINDS[Math.floor(hash(box[0], box[1], 31) * 0.999 * KINDS.length)], paints = RIMS[kind].paints, paint = paints[Math.floor(hash(box[0], box[1], 32) * 0.999 * paints.length)];
    for (let j = Math.floor((box[1] - YARD) / PLOT); j <= (box[3] + YARD) / PLOT; j++) for (let i = Math.floor((box[0] - YARD) / PLOT); i <= (box[2] + YARD) / PLOT; i++) {
      const id = i * 65536 + j;
      if (seen.has(id)) continue;
      seen.add(id);
      if (hash(i, j, 33) > 0.6) continue;
      yield;
      // The first of a few spots in the square that is open on all sides.
      for (let t = 0; t < 4; t++) {
        const x = (i + hash(i, j, 34 + t)) * PLOT, z = (j + hash(i, j, 44 + t)) * PLOT;
        if (skip(x, z) || !paved(x, z) || !free(x, z)) continue;
        const rot = turn + (hash(i, j, 54) < 0.75 ? 0 : Math.PI / 2), rows = hash(i, j, 55) < 0.65 ? 2 : 1, len = 2.6 + 3.4 * hash(i, j, 56 + t), wide = 0.75 + (rows - 1) * ROW + 0.35;
        const s = Math.sin(rot), c = Math.cos(rot), U = wide / 2 + CLEAR, V = len / 2 + CLEAR, nu = Math.ceil(U / 0.6), nv = Math.ceil(V / 0.6);
        if (doors.near(x, z, V + DOOR).some((d) => Math.hypot(d[0] - x, d[1] - z) < len / 2 + DOOR) || crowded(x, z, len / 2 + CLEAR + 1)) continue;
        let open = true, low = Infinity, high = -Infinity;
        for (let a = -nu; open && a <= nu; a++) for (let b = -nv; b <= nv; b++) {
          const u = (a / nu) * U, v = (b / nv) * V, px = x + c * u + s * v, pz = z - s * u + c * v, under = Math.abs(u) <= wide / 2 + 0.6 && Math.abs(v) <= len / 2 + 0.6;
          if (under) { const y = ctx.heightAt(px, pz); low = Math.min(low, y); high = Math.max(high, y); }
          if (high - low > UNEVEN || (under ? !paved(px, pz) || !free(px, pz) : ctx.blockedAt(px, pz))) { open = false; break; }
        }
        if (!open) continue;
        out.push({ x, z, rot, len, wide, kind, paint, luck: hash(i, j, 57), y: high });
        for (let r = 0; r < rows; r++) {
          const o = (r - (rows - 1) / 2) * ROW;
          Object.assign(add(x + c * o, z - s * o, s, c, len - 0.7, 'shrubs', 'planter', hash(i, j, 58), kind === 'granite' ? 0.75 : 0.6), { top: high + RIMS[kind].high - 0.06 });
        }
        break;
      }
    }
  }
  return out;
}
