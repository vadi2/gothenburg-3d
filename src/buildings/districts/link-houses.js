// Link houses of about 2010 on the hills by Hökälla, white under grey felt (T51). Two halves lean on each other along the house, one 5 m wide and one 3 m, the narrow one twice as steep. pipeline/far/hokalla-east.json has each
// half as an outline of its own with the word "link"; widths and slopes are the city's survey. Which way a half falls: away from the other one. White walls show at the gables in the city's aerial photo of 2025.
import { boxMiddle } from './settle.js';
import { LAMELLA } from '../styles.js';

const WAYS = 24, FAR = 1e5, NARROW = 0.55, WIDE = 0.24; // directions a roof can fall in; m to the point it falls towards; rise per metre
const half = (k, pitch) => ({ style: LAMELLA, walls: ['#e4e2db', '#dddad2'], plain: 1, fresh: 1, roof: 'lean_to', pitch, falls: [FAR * Math.cos((k / WAYS) * 2 * Math.PI), FAR * Math.sin((k / WAYS) * 2 * Math.PI)], eaves: 0.12, noPlant: 1, stack: 0 });

export const LOOKS = Object.fromEntries(Array.from({ length: WAYS }, (_, k) => [[`linkWide${k}`, half(k, WIDE)], [`linkNarrow${k}`, half(k, NARROW)]]).flat());

const area = (r) => Math.abs(r.reduce((s, v, i) => (i % 2 ? s : s + v * r[(i + 3) % r.length] - r[(i + 2) % r.length] * r[i + 1]), 0)) / 200; // m2

/** Gives each half its look. Returns how many it found. */
export function settle(buildings) {
  const halves = buildings.filter((b) => b.words === 'link' && !b.look).map((b) => ({ b, at: boxMiddle(b.r[0]), area: area(b.r[0]) }));
  for (const h of halves) {
    const [x, z] = h.at, away = (o) => Math.hypot(o.at[0] - x, o.at[1] - z);
    const other = halves.reduce((best, o) => (o !== h && (!best || away(o) < away(best)) ? o : best), null);
    if (!other) continue;
    const k = Math.round((Math.atan2(other.at[1] - z, x - other.at[0]) / (2 * Math.PI)) * WAYS + WAYS) % WAYS;
    h.b.look = `link${h.area > other.area ? 'Wide' : 'Narrow'}${k}`;
  }
  return halves.length;
}
