// How high a shopfront may be, so that it ends on bare wall between two rows of windows and never halfway up one.
import { BARE, FLOOR, FRESH, INDUSTRY, LAMELLA, LANDSHOVDING, MODERN, PLAIN, STONE, TIGHT, WOOD } from '../../buildings/styles.js';

const UNDER = 0.13, OVER = 0.1; // m of wall that stay free below a window (its sill and frame) and above one

/**
 * The rows of windows on the walls of a house, from the bottom up, as [foot, head] in metres above its ground floor: what facade() in
 * facade-shader.js draws under "windows", with the storeys that a slope lays bare below it (`under` there). `deep`: m that the ground lies below that floor. `drawn`: one entry of `walls` from extrude.js, [base, eaves, style with the storeys that are shut, seed, floors].
 */
function rowsOf([, H, kind, seed, count], deep) {
  const style = kind & 15, shut = kind >> 4; // shut: so many storeys from the ground up have none
  if (style === PLAIN) return [];
  const tight = count >= TIGHT, floors = count - (tight ? TIGHT : 0), tall = style === STONE && floors > 2.5, luck = seed / 255;
  const g0 = tall ? Math.min(4, (H / floors) * 1.25) : H / floors, fh = floors > 1.5 ? (H - g0) / (floors - 1) : H;
  const below = shut || style > MODERN && style !== FRESH ? 0 : Math.min(2, Math.max(0, Math.ceil((deep - BARE) / FLOOR))); // the shader knows no ground deeper than 6.35 m
  return Array.from({ length: below + floors }, (_, i) => {
    const k = i - below, cell = k < 0 ? FLOOR : k ? fh : g0;
    let half, mid = Math.min(1.75, cell * 0.56);
    if (style === LANDSHOVDING) half = 0.75;
    else if (tall && !k) { half = 1.1; mid = 1.9; }
    else if (style === STONE) half = 0.95;
    else if (style === FRESH) { half = 1.12; mid = 1.28; } // two kinds, one above the other: from the foot of the low one to the head of the high one
    else if (style === LAMELLA) half = tight ? 0.78 : 0.65;
    else if (style === WOOD) half = 0.62;
    else if (style === MODERN) half = cell * (luck < 0.45 ? 0.31 : luck < 0.75 ? 0.3 : 0.42);
    else if (style === INDUSTRY) { half = 0.45; mid = cell * 0.72; }
    else { half = Math.min(cell * 0.34, 3.6); mid = cell * 0.54; }
    half = Math.min(half, cell * 0.42);
    const foot = (k < 0 ? k * FLOOR : k ? g0 + (k - 1) * fh : 0) + mid - half;
    return [foot, foot + 2 * half];
  }).slice(shut);
}

/** The height above the pavement at `y`, which falls by `drop` along the front, nearest to `want` where a front can end, from `least` to `most`; `want` itself if there is none. */
export function clearTop(drawn, y, drop, want, least, most) {
  const rows = rowsOf(drawn, drawn[0] - y + drop).map((row) => row.map((v) => v + drawn[0] - y));
  let best = want, off = Infinity;
  for (let k = 0; k <= rows.length; k++) { // the wall under row k
    const from = k ? Math.max(least, rows[k - 1][1] + OVER) : least, to = k < rows.length ? Math.min(most, rows[k][0] - UNDER) : most;
    if (from > to) continue;
    const top = Math.min(to, Math.max(from, want)), d = Math.abs(top - want);
    if (d < off) { off = d; best = top; }
  }
  return best;
}
