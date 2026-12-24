// Where cars may stand along the kerb, as recorded street by street in OpenStreetMap: public/data/kerb-parking.json, from
// pipeline/kerb_parking.py. parked.js guesses for the residential streets that it does not know, and leaves the other ones empty.
import { Grid } from '../core/spatial.js';

const APART = 5, ALONG = 0.94; // m between the street of the game and the recorded one, and the cosine of the angle between them

/** Resolves to at(x, z, ux, uz): [left, right] of whoever goes (ux, uz) there: 1 = cars at that kerb, 0 = none, -1 = not recorded; null = nothing about this street. */
export async function kerbParking() {
  const answer = await fetch(`${import.meta.env.BASE_URL}data/kerb-parking.json`);
  if (!answer.ok) throw new Error(`kerb-parking.json: ${answer.status}`);
  const grid = new Grid(30);
  for (const [left, right, ...p] of (await answer.json()).streets) for (let i = 0; i + 3 < p.length; i += 2) {
    const ax = p[i] / 10, az = -p[i + 1] / 10, bx = p[i + 2] / 10, bz = -p[i + 3] / 10, l = Math.hypot(bx - ax, bz - az);
    if (l > 0) grid.insert({ left, right, ax, az, l, ux: (bx - ax) / l, uz: (bz - az) / l }, Math.min(ax, bx) - APART, Math.min(az, bz) - APART, Math.max(ax, bx) + APART, Math.max(az, bz) + APART);
  }
  return (x, z, ux, uz) => {
    let best = null, least = APART;
    for (const s of grid.at(x, z)) {
      const dx = x - s.ax, dz = z - s.az, t = Math.max(0, Math.min(s.l, dx * s.ux + dz * s.uz)), d = Math.hypot(dx - t * s.ux, dz - t * s.uz);
      if (d < least && Math.abs(s.ux * ux + s.uz * uz) > ALONG) { least = d; best = s; }
    }
    return best && (best.ux * ux + best.uz * uz > 0 ? [best.left, best.right] : [best.right, best.left]);
  };
}
