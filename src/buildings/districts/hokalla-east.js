// The hills east of the golf course at Hökälla, x -1000 to 0, z -4500 to -4000 (T51): 83 link houses, three slabs and three smaller blocks of flats, an office, shops and the houses of a sports ground. The villas between them: western-villas.js.
// Outlines, eaves and the slopes of the link houses are the city's survey (pipeline/far/hokalla-east.json); materials and colours of the roofs were seen in its aerial photo of 2025, walls as far as they show there. docs/reference/hokalla-east.md
import { E, S, SHEET, WHITE, slab } from './backa.js';
import { boxMiddle, nameLooks, settleHouses } from './settle.js';
import { INDUSTRY, LAMELLA, MODERN, PLAIN } from '../styles.js';

// The link houses, of about 2010, white under grey felt. Two halves lean on each other along the house, one 5 m wide and one 3 m, the narrow one twice as steep. Each half has an outline of its own, with the word "link"
const WAYS = 24, FAR = 1e5, NARROW = 0.55, WIDE = 0.24; // directions a roof can fall in; m to the point it falls towards; rise per metre
const towards = (degrees) => [Math.cos, Math.sin].map((f) => Math.round(FAR * f((degrees * Math.PI) / 180))); // from east over north
const half = (degrees, pitch, more) => ({ style: LAMELLA, walls: ['#e4e2db', '#dddad2'], brick: 0, plain: 1, fresh: 1, roof: 'lean_to', pitch, falls: towards(degrees), eaves: 0.12, sober: 1, lights: 0, stack: 0, ...more });

const CREAM = '#e4e1d8', BROWN = '#77564b', BLACK = '#454d53';
/** Two or three floors in white plaster, brown sheet, balconies on the sunny side. */
const small = (x, z, roof, floors) => [x, z, { style: LAMELLA, walls: [CREAM], brick: 0, roof, pitch: 0.42, sheet: BROWN, felt: BROWN, eaves: 0.4, soffit: WHITE, stack: 0, sober: 1, lights: 0, balcony: { cols: [WHITE], min: 8, every: 7, from: 1, to: roof === 'flat' ? [-1, 0.05] : [-0.1, -1] } }, 0, 0, BROWN, floors];
const flat = (x, z, wall, felt, more) => [x, z, { style: MODERN, walls: [wall], brick: 0, plain: 1, roof: 'flat', felt, cap: '#c9ccca', noPlant: 1, stack: 0, ...more }];
const shed = (x, z, wall, felt, more) => [x, z, { style: PLAIN, walls: [wall], brick: 0, plain: 1, roof: 'flat', felt, cap: '#8f9596', noPlant: 1, stack: 0, ...more }];
const lean = (x, z, degrees, pitch) => [x, z, half(degrees, pitch)];

const { LOOKS: LISTED, named: HOUSES } = nameLooks('hokallaEast', [
  slab(-27.9, -4136.1, CREAM, E), slab(-26.9, -4090.7, CREAM, S), slab(-7.3, -4058.2, CREAM, S),
  small(-495.2, -4481.6, 'flat', 3), small(-464.6, -4457.1, 'gabled'), small(-432.4, -4434.1, 'gabled'),
  flat(-869.9, -4489.2, '#ebe9e3', '#e3e5e0', { cap: '#f0efeb', solar: { at: [[-872.5, -4493.4, -868, -4482.6, 7]] } }), // the office, white all over
  // Link houses with one roof only, and two more houses under one slope
  lean(-771.5, -4469.9, 120, 0.23), lean(-427.8, -4485.1, 135, 0.2), lean(-418.1, -4479.7, 135, 0.22), lean(-409.1, -4473.5, 135, 0.24), lean(-834.9, -4285.9, 195, 0.29), lean(-811.9, -4289.1, 15, 0.17),
  // Shops along the road, and flats over a workshop
  flat(-858.9, -4284.8, '#8d9091', '#53606a'), flat(-854.1, -4270.1, '#a9aba8', '#53606a'), flat(-849, -4250.9, '#5a6266', '#5b6870'), flat(-794.5, -4116.4, '#d9d6cc', '#8f9696', { plain: 0 }),
  // The changing rooms by the pitches, the club's house, and the workshop below the flats
  shed(-76.8, -4338.2, '#b9b5a8', '#6f8591', { style: INDUSTRY }), shed(-58.5, -4326.7, '#b9b5a8', '#788890'),
  [-9.1, -4350.7, { style: LAMELLA, walls: ['#c9c2b2'], brick: 0, plain: 1, roof: 'gabled', pitch: 0.2, pasted: 1, felt: '#635d57', eaves: 0.5, soffit: WHITE, stack: 0, sober: 1, lights: 0 }],
  shed(-9.9, -4344.2, '#c9c2b2', '#4a4a48', { style: INDUSTRY, cap: '#e6e6e2' }), // the flat strip along two sides of it, with a white edge
  shed(-61.6, -4029.7, '#9a9c98', '#98a4ac', { roof: 'gabled', pitch: 0.12, sheet: '#98a4ac' }),
]);
export const LOOKS = { ...LISTED, ...Object.fromEntries(Array.from({ length: WAYS }, (_, k) => [[`linkWide${k}`, half((k * 360) / WAYS, WIDE)], [`linkNarrow${k}`, half((k * 360) / WAYS, NARROW)]]).flat()) };

const area = (r) => Math.abs(r.reduce((s, v, i) => (i % 2 ? s : s + v * r[(i + 3) % r.length] - r[(i + 2) % r.length] * r[i + 1]), 0)) / 200; // m2

/** Sets their looks: a half of a link house falls away from its other half. Comes before western-villas.js, which takes all that are left. Returns how many houses it found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  const halves = buildings.filter((b) => b.words === 'link' && !b.look).map((b) => ({ b, at: boxMiddle(b.r[0]), area: area(b.r[0]) }));
  for (const h of halves) {
    const [x, z] = h.at, away = (o) => Math.hypot(o.at[0] - x, o.at[1] - z);
    const other = halves.reduce((best, o) => (o !== h && (!best || away(o) < away(best)) ? o : best), null);
    if (!other) continue;
    const k = Math.round((Math.atan2(other.at[1] - z, x - other.at[0]) / (2 * Math.PI)) * WAYS + WAYS) % WAYS;
    h.b.look = `link${h.area > other.area ? 'Wide' : 'Narrow'}${k}`;
  }
  return found + halves.length;
}
