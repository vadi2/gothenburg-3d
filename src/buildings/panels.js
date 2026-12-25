// Solar panels on the slopes of a house, where the city's aerial photo shows them: `b.solar`, fields with a space between, `u0:u1,v0:v1` in metres
// in the frame of the house (houseFrame in gables.js): u along its long side, positive towards R, v positive towards U.
// Flat pieces in the mesh of the roof, so they cost no draw calls.
import { ROOF_METAL } from './styles.js';
import { houseFrame } from './gables.js';
import { roofAt } from './roofs.js';
import { wingRing } from './wings.js';

const PANEL = '#20272f', OVER = 0.1, CLEAR = 0.1; // colour; m above the roof; m below the next slope where a field ends
const SEAM = [0.6 / 1.05, 2.2 / 1.75]; // the lines that the shader draws on sheet, 0.6 and 2.2 m apart, become the edges of panels of 1.05 by 1.75 m
const SAMPLES = [0.1, 0.3, 0.5, 0.7, 0.9];

/** The part of a convex `ring` where `f(x, y)`, which is linear, is not below 0. */
function keep(ring, f) {
  return ring.flatMap((p, i) => {
    const q = ring[(i + 1) % ring.length], a = f(...p), b = f(...q), s = a / (a - b);
    return [...(a >= 0 ? [p] : []), ...(a * b < 0 ? [[p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s]] : [])];
  });
}

/** Each field on the one slope that most of it lies on, without what would hang over the edge of that: [{ ring: [[x, y], …], plane }, …]. `roof`: see planRoof. */
export function solarFields(outer, text, roof) {
  const frame = houseFrame(outer), wings = roof.wings ?? (roof.planes ? [{ ...roof.box, planes: roof.planes }] : []), out = [];
  if (!frame) return out;
  const slopes = wings.flatMap((w) => w.planes.map((plane) => ({ w, plane, height: (x, y) => roofAt([plane], x, y), hits: 0 })));
  for (const field of text.split(' ')) {
    const [u0, u1, v0, v1] = field.split(/[:,]/).map(Number);
    for (const s of slopes) s.hits = 0;
    for (const a of SAMPLES) for (const b of SAMPLES) {
      const p = frame.at(u0 + (u1 - u0) * a, v0 + (v1 - v0) * b);
      let seen = null, top = -Infinity;
      for (const w of wings) {
        const own = slopes.filter((s) => s.w === w).reduce((q, s) => (s.height(...p) < q.height(...p) ? s : q));
        if (own.height(...p) > Math.max(top, 0)) { top = own.height(...p); seen = own; }
      }
      if (seen) seen.hits++;
    }
    const best = slopes.reduce((q, s) => (s.hits > (q?.hits ?? 0) ? s : q), null);
    if (!best) continue;
    let ring = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map((p) => frame.at(...p));
    for (const s of slopes) if (s.w === best.w && s !== best) ring = keep(ring, (x, y) => s.height(x, y) - best.height(x, y) - CLEAR);
    const edge = wingRing(best.w);
    for (let i = 0; i < 8; i += 2) {
      const k = (i + 2) % 8, dx = edge[k] - edge[i], dy = edge[k + 1] - edge[i + 1];
      ring = keep(ring, (x, y) => dx * (y - edge[i + 1]) - dy * (x - edge[i]));
    }
    if (ring.length > 2) out.push({ ring, plane: best.plane });
  }
  return out;
}

/** Draws them; `y`: height of the eaves. */
export function drawSolar(t, fields, y, seed, col) {
  t.setColor(col.set(PANEL)); t.setFac(ROOF_METAL, seed, 0, 0);
  for (const { ring, plane } of fields) {
    const [a, c] = plane, slope = Math.hypot(a, c), long = Math.hypot(1, slope), ux = slope ? -c / slope : 1, uy = slope ? a / slope : 0, start = t.nv; // (ux, uy): along the eaves
    t.setNormal(-a / long, 1 / long, c / long);
    for (const [x, n] of ring) {
      const dx = x - ring[0][0], dn = n - ring[0][1];
      t.vert(x, y + roofAt([plane], x, n) + OVER, -n, (dx * ux + dn * uy) * SEAM[0], (dn * ux - dx * uy) * long * SEAM[1], 0, 0);
    }
    t.faces(start, ring.slice(2).map((_, i) => [0, i + 1, i + 2]));
  }
}
