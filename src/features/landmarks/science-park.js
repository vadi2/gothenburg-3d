// Johanneberg Science Park by Sven Hultins gata, 2015 (T53): two houses with round corners, the western one black, the eastern one in the gold of anodised metal. Up to the third storey each
// floor stands out over the one below, up to 6 m; above that two storeys and a closed top step back behind planted terraces. Two bridges join them.
// Outlines of the three lower storeys, the edge of their roof and both bridges: the city's survey. The upper steps: its aerial photo of 2025, less the lean of the photo. Heights above the
// edge of the roof: one storey more each, as the architects' section has them; the upper bridge, surveyed at 63.5 m above the sea, fits that. Bands, joints and colours: photos of 2015. Guesses: the doors and the skylight's height.
// docs/reference/science-park.md. World axes (x east, z south) less ORIGIN; y = 0 is 47 m above the sea, the floor of both.
import { hash01 } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { LIT, ROOM, UNLIT, at, edges, wall } from './facade.js';

const SEDUM = paint('#6d5b3c', 'step'), PAVED = paint('#8f9292', 'paving'), CELLS = paint('#2f4a66', 'enamel'), WHITE = paint('#dcdcd4', 0), CONCRETE = paint('#8d8c87', 'concrete'), DARK = paint('#1b2126', 'enamel'), STEEL = paint('#b9bcbd', 'enamel');
const metal = (...hexes) => hexes.map((hex) => paint(hex, 'enamel'));
const GOLD = { skin: metal('#a8845b', '#a07d54', '#af8c64'), line: paint('#5d4428', 0), rim: paint('#a99878', 0) }, BLACK = { skin: metal('#3a3c40', '#35373b', '#404246'), line: paint('#17181a', 0), rim: paint('#7e8386', 0) };
const ORIGIN = [692, 2437], SEA = 47;

/** The corners [x, z] where the lines meet, each given by two points on it. */
const corners = (...lines) => lines.map(([a, b, c, d], i) => {
  const [e, f, g, h] = lines[(i + 1) % lines.length], ux = c - a, uz = d - b, vx = g - e, vz = h - f, t = ((e - a) * vz - (f - b) * vx) / (ux * vz - uz * vx);
  return [a + ux * t, b + uz * t];
});
/** The same outline with round corners, `r` metres, less ORIGIN. */
const rounded = (ring, r) => ring.flatMap((q, i) => {
  const from = ring[(i + ring.length - 1) % ring.length], to = ring[(i + 1) % ring.length];
  const unit = ([x, z]) => { const l = Math.hypot(x - q[0], z - q[1]); return [(x - q[0]) / l, (z - q[1]) / l]; }, a = unit(from), b = unit(to);
  const half = Math.acos(a[0] * b[0] + a[1] * b[1]) / 2, cut = r / Math.tan(half), deep = r / Math.sin(half), m = unit([q[0] + a[0] + b[0], q[1] + a[1] + b[1]]), c = [q[0] + m[0] * deep, q[1] + m[1] * deep];
  const angle = ([x, z]) => Math.atan2(q[1] + z * cut - c[1], q[0] + x * cut - c[0]), a0 = angle(a);
  let turn = angle(b) - a0; turn -= Math.round(turn / (2 * Math.PI)) * 2 * Math.PI;
  return Array.from({ length: 6 }, (_, k) => [c[0] + r * Math.cos(a0 + (turn * k) / 5) - ORIGIN[0], c[1] + r * Math.sin(a0 + (turn * k) / 5) - ORIGIN[1]]);
});
/** Corners read off the aerial photo at `y` metres above the ground, moved back to where they are: the photo leans to the north. */
const upright = (y, ring) => ring.map(([x, z]) => [x + 0.016 * y, z + 0.118 * y]);

// From the ground up: the outline of each storey, then { from the foot of its glass to its head }; the metal between two of them belongs to the upper storey.
const FLOORS = [[0.15, 3.9], [5.6, 7.5], [9.2, 11], [12.3, 14.6], [15.9, 18.2]], RIMS = [5.6, 9.2, 12.8, 16.4, 20], TOP = 23.4; // m; RIMS: top of the metal over the storeys 0 to 4
/** The outlines of a house: the surveyed lower storeys, by their lines, then the upper steps, read off the photo, as [height, lines, radius of the corners]. */
const outlines = (surveyed, seen) => [
  ...surveyed.map((lines) => rounded(corners(...lines), 2)),
  ...seen.map(([y, lines, r]) => rounded(upright(y, corners(...lines)), r)),
];
const WEST = outlines([
  [[655, 2445.4, 663.5, 2463.7], [666.9, 2464.3, 687.5, 2444.8], [687.5, 2441.8, 674.8, 2428.4], [672.4, 2427.9, 653.3, 2436.8]],
  [[655.4, 2446.6, 664.3, 2465.6], [667.9, 2466.3, 690.4, 2445], [690.4, 2441.8, 676.8, 2427.4], [669.9, 2428.9, 653.3, 2436.7]],
  [[652.2, 2439.7, 665.4, 2467.9], [668.7, 2468.3, 693.3, 2444.9], [693.4, 2442.1, 678.8, 2426.6], [676.5, 2425.9, 653.1, 2436.8]],
], [
  [RIMS[3], [[653.9, 2437.5, 664.8, 2462.5], [668, 2464.5, 690.7, 2442.9], [690.7, 2441, 688.2, 2438], [654.8, 2436.8, 659.4, 2434.3]], 1.6],
  [RIMS[4], [[659.4, 2439, 666.6, 2455.7], [669.8, 2457.3, 686.6, 2441.6], [686.6, 2440, 677.6, 2430], [659.8, 2437.9, 663.9, 2436.2]], 1.6],
  [TOP, [[664.6, 2441, 668.4, 2451.4], [670.3, 2452.1, 682.1, 2441], [681.9, 2440, 677.6, 2435], [666.7, 2439.1, 675.9, 2434.6]], 1.2],
]);
const EAST = outlines([
  [[697.5, 2425.8, 703.7, 2449.5], [706.6, 2450.9, 733.9, 2438.1], [734.9, 2435.2, 726.9, 2418], [724.3, 2416.6, 699, 2423.2]],
  [[694.9, 2424.4, 701.7, 2450.4], [704.8, 2451.9, 734, 2438.2], [735, 2435.2, 726, 2415.8], [723.4, 2414.6, 696.5, 2421.7]],
  [[692.5, 2423, 700, 2451.4], [702.9, 2452.7, 734.1, 2438.2], [735, 2435.4, 725.2, 2414.3], [722.5, 2412.8, 694.1, 2420.3]],
], [
  [RIMS[3], [[696.9, 2424, 701.4, 2447.3], [703.4, 2448.9, 732.3, 2435.5], [733, 2433, 723.7, 2413.7], [721.9, 2413.2, 698, 2419.5]], 1.6],
  [RIMS[4], [[697.3, 2423.7, 702.3, 2442.6], [703.7, 2443.4, 726.9, 2432.6], [727.5, 2430.5, 720.9, 2416.2], [719.4, 2415.5, 698.7, 2421.2]], 1.6],
  [TOP, [[705.3, 2427.3, 707.1, 2435], [708.2, 2436.6, 721.5, 2430.2], [721.8, 2429.5, 719.6, 2423.9], [718.4, 2423.1, 706.5, 2426.2]], 0.8],
]);
const local = (ring) => ring.map(([x, z]) => [x - ORIGIN[0], z - ORIGIN[1]]);
const LOW_BRIDGE = local([[681, 2432], [684.9, 2436.1], [687.8, 2434.4], [695.7, 2427.1], [695.3, 2425.3]]), HIGH_BRIDGE = local([[684.7, 2436.3], [689, 2440.8], [698.8, 2432.6], [697.8, 2426.4]]); // longer than surveyed, up to the innermost wall they meet
const SKYLIGHT = local(upright(RIMS[4] + 1.5, [[700.3, 2427.4], [705, 2426.2], [706.6, 2434.1], [702.6, 2436]]));

/** Machines on the closed top as the photo has them: a box by its middle, half its sizes and the turn of its long side, clockwise from the east. */
const machine = (x, z, long, wide, turn) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return local(upright(TOP + 1, [[-long, -wide], [long, -wide], [long, wide], [-long, wide]].map(([a, b]) => [x + a * c - b * s, z + a * s + b * c])));
};
const WEST_TOP = [machine(671, 2447.8, 1.9, 0.9, 1.1), machine(666.4, 2440.8, 0.9, 0.8, 1.1)], EAST_TOP = [machine(718.9, 2428.3, 1.9, 1, 1.25), machine(715.8, 2425.2, 1, 0.9, 1.25)];

const WEST_DOOR = [-8, 11.2], EAST_DOOR = [9.8, 5]; // guesses: where the paving between the houses meets each

const ground = (rings, bridges = []) => ({ origin: ORIGIN, heading: 0, sea: SEA, open: true, unplanted: true, solids: [rings[0]], roofs: [{ ring: rings[2], under: 3.9, top: TOP }, ...bridges] });
export default [
  { name: 'Johanneberg Science Park, the black house', at: [673, 2447], door: WEST_DOOR, ...ground(WEST, [{ ring: LOW_BRIDGE, under: 3.9, top: 9.5 }, { ring: HIGH_BRIDGE, under: 7.5, top: 16.4 }]), build: (p, f, drop) => { house(p, f, drop, WEST, BLACK, WEST_TOP, 0); entrance(f, WEST[0], WEST_DOOR); bridges(p, f); } },
  { name: 'Johanneberg Science Park, the golden house', at: [713, 2432], door: EAST_DOOR, ...ground(EAST), build: (p, f, drop) => { house(p, f, drop, EAST, GOLD, EAST_TOP, 50); entrance(f, EAST[0], EAST_DOOR); skylight(f); } },
];

/** Calls fn(bay, i, first) for the bays of a wall about `step` metres wide; a piece of a round corner is one. */
function bays(e, step, fn) {
  const n = Math.max(1, Math.round(e.len / step));
  for (let i = 0; i < n; i++) fn({ ...e, a: at(e, (e.len * i) / n), b: at(e, (e.len * (i + 1)) / n), len: e.len / n }, i, n > 1);
}

/** Glass in bays with thin posts from y0 to y1. */
function glass(f, ring, y0, y1, line, seed) {
  edges(ring).forEach((e, k) => bays(e, 1.35, (bay, i, post) => {
    const luck = hash01(seed * 131 + k * 29 + Math.floor(i / 3) * 17);
    wall(f, bay, y0, y1, luck < 0.5 ? ROOM : luck < 0.65 ? LIT : UNLIT);
    if (post) f.block(...bay.a, ...e.n, 0.06, y0, y1, 0.05, line);
  }));
}

/** A pair of glass doors in a pale frame, in the wall of `ring` nearest to `spot`, down to the paving. */
function entrance(f, ring, spot) {
  const along = (e) => Math.min(e.len, Math.max(0, ((spot[0] - e.a[0]) * (e.b[0] - e.a[0]) + (spot[1] - e.a[1]) * (e.b[1] - e.a[1])) / e.len));
  const away = (e) => { const [x, z] = at(e, along(e)); return Math.hypot(x - spot[0], z - spot[1]); };
  const e = edges(ring).reduce((best, next) => (away(next) < away(best) ? next : best)), t = along(e);
  const piece = (d, w, y0, y1, deep, hex) => f.block(...at(e, t + d), ...e.n, w, y0, y1, deep, hex);
  piece(0, 2.3, 0, 2.7, 0.1, DARK);
  for (const d of [-1.15, 0, 1.15]) piece(d, 0.09, 0, 2.7, 0.15, STEEL);
  piece(0, 2.4, 2.65, 2.8, 0.15, STEEL);
  for (const d of [-0.14, 0.14]) piece(d, 0.04, 0.9, 1.5, 0.2, STEEL);
}

/** Metal in sheets two bays wide from y0 to y1, with an underside. */
function metalBand(p, f, ring, y0, y1, { skin, line }, seed) {
  const core = p.grow(ring, -0.03);
  p.prism(core, y0, y1 - 0.05, line, line);
  ring.forEach((a, i) => { const k = (i + 1) % ring.length; f.quad(line, [a[0], y0, a[1]], [ring[k][0], y0, ring[k][1]], [core[k][0], y0, core[k][1]], [core[i][0], y0, core[i][1]], [0, -1, 0]); });
  edges(ring).forEach((e, k) => bays(e, 2.7, (bay, i, joint) => {
    wall(f, bay, y0, y1, skin[Math.floor(hash01(seed * 37 + k * 11 + i) * 3)]);
    if (joint) f.block(...bay.a, ...e.n, 0.035, y0, y1, 0.012, line);
  }));
}

/** What lies on a storey that the next one leaves free: a floor sunk behind the edge. */
function terrace(p, f, ring, y, rim, floor) {
  const inner = p.grow(ring, -0.35), up = ([x, z], h) => [x, h, z];
  ring.forEach((a, i) => { const k = (i + 1) % ring.length; f.quad(rim, up(a, y), up(ring[k], y), up(inner[k], y), up(inner[i], y), [0, 1, 0]); });
  f.walls(inner, y - 0.4, y, rim, true);
  p.prism(inner, y - 0.6, y - 0.35, floor, floor);
}

/** The metal of a storey that steps back, from y0 to `top`: sheets, a plain edge of 0.4 m, and the terrace behind it. */
function setBack(p, f, ring, y0, top, look, seed, floor) {
  metalBand(p, f, ring, y0, top - 0.4, look, seed);
  edges(ring).forEach((e) => wall(f, e, top - 0.4, top, look.skin[0]));
  terrace(p, f, ring, top, look.rim, floor);
}

function house(p, f, drop, rings, look, machines, seed) {
  p.prism(rings[0], -drop - 0.3, 0.15, CONCRETE, CONCRETE);
  FLOORS.forEach(([foot, head], k) => glass(f, rings[k], foot, head, look.line, seed + k));
  RIMS.forEach((top, k) => { // over storey k
    const head = FLOORS[k][1];
    if (k < 2) metalBand(p, f, rings[k + 1], head, top, look, seed + k); // the storey above stands out: round that one
    else setBack(p, f, rings[k], head, top, look, seed + k, k === 3 && look === GOLD ? PAVED : SEDUM);
  });
  setBack(p, f, rings[5], RIMS[4] - 0.4, TOP, look, seed + 9, SEDUM);
  machines.forEach((ring) => p.prism(ring, TOP - 0.4, TOP + 1, WHITE, WHITE));
}

/** Over the middle of the golden house: solar cells that lean to the south on a room of white sheet. */
function skylight(f) {
  const y0 = RIMS[4] - 0.4, tall = [3, 3, 0.7, 0.7], up = (i, y) => [SKYLIGHT[i][0], y, SKYLIGHT[i][1]];
  edges(SKYLIGHT).forEach((e, i) => { const k = (i + 1) % 4; f.quad(WHITE, up(i, y0), up(k, y0), up(k, y0 + tall[k]), up(i, y0 + tall[i]), [e.n[0], 0, e.n[1]]); });
  f.quad(CELLS, ...tall.map((t, i) => up(i, y0 + t)), [0, 1, 0]);
}

/** The lower bridge has one storey, the upper one two; glass on both sides, the metal of the black house under and over it. */
function bridges(p, f) {
  for (const [ring, bands] of [[LOW_BRIDGE, [[3.94, 4.4], [8.6, 9.46]]], [HIGH_BRIDGE, [[7.54, 8.2], [11, 11.8], [15.4, 16.38]]]]) {
    bands.forEach(([y0, y1], i) => {
      p.prism(ring, y0, y1, BLACK.skin[0], SEDUM);
      const next = bands[i + 1];
      if (next) glass(f, ring, y1, next[0], BLACK.line, 80 + i);
    });
  }
}
