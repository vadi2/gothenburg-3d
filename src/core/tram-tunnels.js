// Tram tunnels long enough to vanish into. Most tram tracks that the map puts below level 0 are only cuttings and dips under a bridge.
import { DM } from './geo.js';

/** As [x, y, x, y] mouths (decimetres, y = north), one per track: Chalmers-Korsvägen. */
export const TUNNELS = [[4439, -18892, 13870, -16322], [13809, -16223, 4427, -18810]];

/** Where a track [x, z, ...] in metres runs through one of them: [from, to] in metres along it, otherwise null. */
export function tunnelIn(xz) {
  for (const t of TUNNELS) {
    const a = along(xz, t[0] * DM, -t[1] * DM), b = along(xz, t[2] * DM, -t[3] * DM);
    if (a !== null && b !== null) return [Math.min(a, b), Math.max(a, b)];
  }
  return null;
}

/** How far along a line x, z lies; null if the line does not pass within a metre of it. */
function along(xz, x, z) {
  let best = 1, at = null, m = 0;
  for (let i = 0; i + 3 < xz.length; i += 2) {
    const dx = xz[i + 2] - xz[i], dz = xz[i + 3] - xz[i + 1], l = Math.hypot(dx, dz) || 1;
    const t = Math.max(0, Math.min(1, ((x - xz[i]) * dx + (z - xz[i + 1]) * dz) / (l * l))), d = Math.hypot(xz[i] + dx * t - x, xz[i + 1] + dz * t - z);
    if (d < best) { best = d; at = m + l * t; }
    m += l;
  }
  return at;
}

/** The parts of a track [x, z, ...] that lie outside a tunnel: the track itself where there is none. */
export function outsideTunnel(xz) {
  const hole = tunnelIn(xz);
  if (!hole) return [xz];
  const before = [], after = [];
  for (let i = 0, m = 0; i < xz.length; i += 2) {
    const l = i ? Math.hypot(xz[i] - xz[i - 2], xz[i + 1] - xz[i - 1]) : 0;
    const mouth = (at) => { const t = (at - m) / l; return [xz[i - 2] + (xz[i] - xz[i - 2]) * t, xz[i - 1] + (xz[i + 1] - xz[i - 1]) * t]; };
    if (l && m < hole[0] && m + l >= hole[0]) before.push(...mouth(hole[0]));
    if (l && m <= hole[1] && m + l > hole[1]) after.push(...mouth(hole[1]));
    m += l;
    if (m < hole[0]) before.push(xz[i], xz[i + 1]); else if (m > hole[1]) after.push(xz[i], xz[i + 1]);
  }
  return [before, after].filter((p) => p.length > 2);
}
