// Solar panels on the slopes of a house, or level on its flat roof, where the city's aerial photo shows them: `b.solar`, fields with a space between, `u0:u1,v0:v1` in metres
// in the frame of the house (houseFrame in gables.js): u along its long side, positive towards R, v positive towards U.
// `u0:u1,v0:v1,#8f4a42`: panels of another colour than the usual near-black.
// Flat pieces in the mesh of the roof, so they cost no draw calls.
import { ROOF_METAL } from './styles.js';
import { houseFrame } from './gables.js';
import { roofAt, roofPlanes } from './roofs.js';
import { clipToPlane } from './shapes.js';
import { coversAt } from './wings.js';

const PANEL = '#20272f', OVER = 0.1, CLEAR = 0.1; // colour; m above the roof; m below the next slope where a field ends
const SEAM = [0.6 / 1.05, 2.2 / 1.75]; // the lines that the shader draws on sheet, 0.6 and 2.2 m apart, become the edges of panels of 1.05 by 1.75 m, each column at a height of its own
const SAMPLES = [0.1, 0.3, 0.5, 0.7, 0.9];

/** Each field on the one slope that most of it lies on, without what would hang over the edge of that: [{ ring: [x, y, …], plane, ink? }, …]. `roof`: see planRoof. */
export function solarFields(outer, text, roof) {
  const frame = houseFrame(outer), wings = roof.wings ?? (roof.planes ? [{ ...roof.box, planes: roof.planes }] : []), out = [];
  if (!frame) return out;
  if (roof.kind === 'flat') {
    return text.split(' ').map((field) => {
      const [, , ink] = field.split(','), [u0, u1, v0, v1] = field.split(/[:,]/).map(Number);
      return { ring: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].flatMap((p) => frame.at(...p)), plane: [0, 0, 0], along: [frame.ax, frame.ay], ink };
    });
  }
  const slopes = wings.flatMap((w) => w.planes.map((plane, i) => ({ w, i, plane, hits: 0 })));
  for (const field of text.split(' ')) {
    const [, , ink] = field.split(','), [u0, u1, v0, v1] = field.split(/[:,]/).map(Number);
    for (const s of slopes) s.hits = 0;
    for (const a of SAMPLES) for (const b of SAMPLES) {
      const p = frame.at(u0 + (u1 - u0) * a, v0 + (v1 - v0) * b);
      let seen = null, top = 0; // the wing that is highest here; its planes run on past its ends
      for (const w of wings) { const up = roofAt(w.planes, ...p); if (up > top && coversAt([w], ...p, 0)) { top = up; seen = w; } }
      if (seen) slopes.find((s) => s.w === seen && roofAt([s.plane], ...p) === top).hits++;
    }
    const best = slopes.reduce((q, s) => (s.hits > (q?.hits ?? 0) ? s : q), null);
    if (!best) continue;
    const { w, i, plane } = best, corners = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].flatMap((p) => frame.at(...p));
    const slope = clipToPlane(corners, w.planes.map((p, k) => (k === i ? p : [p[0], p[1], p[2] - CLEAR])), i);
    const ring = clipToPlane(slope, [[0, 0, 0], ...roofPlanes('hipped', w, w.hw)], 0); // a hipped roof is above 0 only within the walls
    if (ring.length > 4) out.push(ink ? { ring, plane, ink } : { ring, plane });
  }
  return out;
}

/** Draws them; `y`: height of the eaves. */
export function drawSolar(t, fields, y, seed, col) {
  t.setFac(ROOF_METAL, seed, 0, 0);
  for (const { ring, plane, along = [1, 0], ink } of fields) {
    t.setColor(col.set(ink ?? PANEL));
    const [a, c] = plane, slope = Math.hypot(a, c), long = Math.hypot(1, slope), [ux, uy] = slope ? [c / slope, -a / slope] : along, start = t.nv; // (ux, uy): along the eaves, the way the shader expects
    t.setNormal(-a / long, 1 / long, c / long);
    for (let v = 0; v < ring.length; v += 2) {
      const x = ring[v], n = ring[v + 1], dx = x - ring[0], dn = n - ring[1];
      t.vert(x, y + roofAt([plane], x, n) + OVER, -n, (dx * ux + dn * uy) * SEAM[0], (dn * ux - dx * uy) * long * SEAM[1], 0, 0);
    }
    t.faces(start, Array.from({ length: ring.length / 2 - 2 }, (_, i) => [0, i + 1, i + 2]));
  }
}
