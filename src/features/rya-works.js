// The power station and the heating plant of Rya beyond the western edge of the map: two chimneys, the round silo, the oval boiler house, the stores for wood chips with their conveyors, tanks, ducts, and what stands on the roofs.
// Places are traced on the city's aerial photo of 2025 (CC0), corrected for how far high things lean in it. Chimneys, silo and tanks are surveyed; the height of the boiler house, still a building site in that photo, is measured in
// two photos of a city report of 2025, the stores and conveyors by their shadows; the rest is by eye. docs/reference/rya.md. The houses are in src/buildings/districts/rya-works.js.
import { paint } from '../core/landmark-kit.js';
import { PARAPET } from '../buildings/roofs.js';
import { beam, mix, worksBeyond } from '../landmarks/works-beyond.js';

const WHITE = '#e9ebe8', GREY = '#b4b9b7';
/** See works-beyond.js. The two at the foot of the wood stand in walls that would hold their oil. */
const TANKS = [
  [-4768.5, 1691.4, 20.1, 16.6, WHITE], [-4735.7, 1668.8, 12, 13.6, WHITE], [-4713.9, 1696.8, 10.9, 11.6, WHITE], [-4690.9, 1726.5, 11.1, 12.6, WHITE],
  [-4515.9, 1521.6, 3.6, 11.5, GREY], [-4501.9, 1542.2, 3.5, 10.8, GREY], [-4507.5, 1533.9, 3.3, 10.6, GREY],
];
const BUNDS = [[-4713.9, 1696.8], [-4690.9, 1726.5]], BUND = { r: 13.8, high: 8.3 };
/** The thick ones, in pairs, carry hot water: the first to the workshops by the sewage works, the second between the houses of the heating plant. */
const PIPES = [
  { n: 2, apart: 1.3, r: 0.42, at: [[-4468, 1365, 1], [-4433, 1325, 1], [-4413, 1295, 1], [-4400, 1275.8, 1], [-4374.4, 1239, 1], [-4383.5, 1232.8, 1], [-4381, 1228.8, 1], [-4371.2, 1234.9, 1], [-4346.7, 1200, 1], [-4325, 1168.3, 1], [-4313.3, 1145, 1], [-4291, 1113.3, 1], [-4279.3, 1097.2, 1], [-4287, 1091.4, 1]] }, // past the sewage works to the workshops
  { n: 2, apart: 1.3, r: 0.42, at: [[-4477.8, 1387.8, 1], [-4507.8, 1426.7, 1], [-4495.6, 1436.7, 1], [-4502.2, 1446.7, 1]] },
  { n: 4, at: [[-4590, 1786.2, 0.8], [-4560, 1778.8, 0.8], [-4515, 1771.8, 0.8]] }, // oil, along the quay and the road above it
  { n: 4, at: [[-4502.5, 1776.2, 0.8], [-4485, 1774.5, 0.8], [-4473, 1770.5, 0.8]] },
  { n: 5, at: [[-4463.8, 1767.3, 0.8], [-4435, 1760.4, 0.8], [-4400, 1755.4, 0.8], [-4373.7, 1761.7, 0.8], [-4353, 1774.4, 0.8], [-4333, 1793, 0.8], [-4322, 1799.5, 0.8], [-4305, 1801.5, 0.8], [-4290, 1813.5, 0.8], [-4277, 1815.5, 0.8], [-4258, 1810, 0.8], [-4240, 1800, 0.8], [-4207, 1779, 0.8], [-4206, 1757, 0.8], [-4191, 1751, 0.8]] }, // and on along the shore to the next quay
];
/** x, z, radius and height, m. */
const BIG = { at: [-4506, 1603.8], r: 5.4, high: 96.9 }, SLIM = { at: [-4560.4, 1391.8], r: 2.8, high: 94.1 }, SILO = { at: [-4731.6, 1606.3], r: 11.8, high: 57.8 };
const STORES = [[-4606.1, 1545.8], [-4636.3, 1565.2]], STORE = { r: 15, wall: 29, high: 33 }, DOME = { at: [-4555.9, 1460.7], r: 10.5, wall: 12, high: 15.5 };
/** The boiler house: a circle at either end, and its height. */
const BOILER = { ends: [[-4637, 1656, 15], [-4594, 1711, 16]], high: 62, ring: 8.86 };
const SILVER = [[-4539.4, 1361, 19], [-4536, 1364, 19.6], [-4532.8, 1366, 20.2]], STACK = [-4477.8, 1346]; // by the heating plant
const CONES = [[-4487.5, 1413.3, 1.9, 9.2], [-4490, 1421.6, 1.5, 13.7]]; // two slim white tanks

const SHEET = paint('#85888b', 'smooth'), LINE = paint('#dfe2e3', 'smooth'), SEAM = paint('#777a7d', 'smooth'), ROOF = paint('#5d6266', 0), BROWN = paint('#55504c', 'smooth'), VIOLET = paint('#66626e', 'smooth'), TOP = paint('#8b9094', 'smooth'), BLUE = paint('#7f8893', 'smooth');
const CLAD = paint('#dfe2e0', 'smooth'), TIN = paint('#b9c0c2', 'smooth'), STEEL = paint('#7b8386', 'smooth'), DARK = paint('#4a5054', 'smooth'), PLANT = paint('#40464b', 'smooth');
const CONCRETE = paint('#b9b09c', 0), GROOVE = paint('#8d8371', 0), BROWNER = paint('#958877', 0), WALL = paint('#a19d94', 0), RED = paint('#b5563f', 0);

/** Covered conveyors, traced: their ends, [x, z, height of the floor above the ground], how wide and high, and where along them they stand on legs. */
const GALLERIES = [
  { a: [-4604, 1675, 28], b: [-4624, 1557, 13], w: 4, h: 4, hex: BROWN, legs: [0.3, 0.52, 0.84] },
  { a: [-4617.5, 1553.1, 23], b: [-4625, 1557.9, 23], w: 5, h: 4, hex: BLUE, legs: [] },
  { a: [-4606.1, 1545.8, 33], b: [-4581.5, 1436, 2], w: 3.2, h: 3, hex: BLUE, legs: [0.3, 0.55, 0.8] },
  { a: [-4545, 1339, 24.5], b: [-4554.2, 1378, 14], w: 2.6, h: 2.6, hex: CLAD, legs: [0.6] },
  { a: [-4550.2, 1379, 12], b: [-4552.8, 1431, 0.8], w: 2.6, h: 2.6, hex: CLAD, legs: [0.15, 0.55] },
  // Over the coal yard, to its heap: rya-coal-yard.js
  { a: [-4604.2, 1203, 8], b: [-4606, 1224, 9], w: 2.2, h: 2.2, hex: CLAD, legs: [0.4, 0.95] },
  { a: [-4606, 1223.4, 9], b: [-4576, 1241.4, 9], w: 2.4, h: 2.2, hex: CLAD, legs: [0.97] },
  { a: [-4577, 1241, 8.6], b: [-4592.8, 1253.6, 5], w: 1.4, h: 1.2, hex: CLAD, legs: [] },
];
/** Ducts of flue gas: the bends, and how thick. */
const DUCTS = [
  { r: 1.3, at: [[-4557.8, 1391.8, 8], [-4557, 1415.6, 8], [-4550, 1419.4, 8], [-4542, 1403, 8]], legs: [[-4557, 1408], [-4553, 1418]] },
  { r: 1.6, at: [[-4534.5, 1603.2, 14], [-4510, 1603.7, 14]], legs: [] },
];

export default {
  name: 'rya-works',
  order: 13, // as rya-harbour.js
  async init(ctx) {
    const { buildings } = await ctx.load('buildings');
    /** How high the flat roof of a house lies, as src/buildings/extrude.js builds it on a slope; `corner`: the first of its outline in pipeline/rya-works.json. */
    const roofOf = (corner) => {
      const house = buildings.find(({ r: [[x, y]] }) => x === corner[0] && y === corner[1]);
      if (!house) return null;
      const [ring] = house.r, ys = ring.flatMap((v, i) => (i % 2 ? [] : ctx.heightAt(v / 10, -ring[i + 1] / 10))), lo = Math.min(...ys), drop = Math.max(...ys) - lo;
      return lo + (drop < 2 ? drop : Math.min(Math.max(2, drop * 0.6), 5)) + house.h / 10 - PARAPET;
    };
    return worksBeyond(ctx, 'rya-works', {
      tanks: TANKS, racks: PIPES,
      stand(solid, circle) {
        for (const { at, r, high } of [BIG, SLIM, SILO, DOME, ...STORES.map((at) => ({ at, ...STORE })), ...BUNDS.map((at) => ({ at, ...BUND })), ...CONES.map(([x, z, r, high]) => ({ at: [x, z], r, high }))]) solid([...circle(...at, r, r > 6 ? 24 : 12)], high);
        for (const [x, z, high] of SILVER) solid([...circle(x, z, 1.7, 8)], high);
        solid([...circle(...STACK, 1.5, 8)], 25);
        solid([[0, -2.4], [0, 2.4], [3, 2.4], [3, -2.4]].flatMap(([out, side]) => stairs(out, side)), SILO.high);
        solid(oval(BOILER.ends).flat(), BOILER.high);
        for (const [x, z, top] of LEGS) solid([...circle(x, z, 0.4, 6)], top);
      },
      draw(p, to, ground) {
        chimneys(p, to, ground); round(p, to, ground); boiler(p, to, ground); conveyors(p, to, ground); roofs(p, to, ground, roofOf);
      },
    });
  },
};

/** Two legs under a gallery wherever it stands, one under a duct: x, z, how high, and the floor that rests on it: from a to b, how far along. */
const LEGS = [
  ...GALLERIES.flatMap(({ a, b, w, legs }) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return legs.flatMap((t) => { const [x, z, y] = mix(a, b, t); return [-1, 1].map((s) => [x + (s * w * (b[1] - a[1])) / l / 2, z - (s * w * (b[0] - a[0])) / l / 2, y, a, b, t]); }); }),
  ...DUCTS.flatMap(({ at, r, legs }) => legs.map(([x, z]) => [x, z, at[0][2] - r, [...at[1].slice(0, 2), at[1][2] - r], [...at[2].slice(0, 2), at[2][2] - r], 0.5])),
];

/** The outline round two circles, [x, z] each, as a rope would lie. */
function oval([[ax, az, ar], [bx, bz, br]], more = 0) {
  const way = Math.atan2(bz - az, bx - ax), lean = Math.acos((ar - br) / Math.hypot(bx - ax, bz - az)), N = 20;
  const arc = (x, z, r, from, to) => Array.from({ length: N + 1 }, (_, i) => { const t = from + ((to - from) * i) / N; return [x + Math.cos(t) * (r + more), z + Math.sin(t) * (r + more)]; });
  return [...arc(bx, bz, br, way - lean, way + lean), ...arc(ax, az, ar, way + lean, way + 2 * Math.PI - lean)];
}

function chimneys(p, to, ground) {
  const flues = (x, z, y, n, off, r, high) => {
    for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * 2 * Math.PI; p.limb(to(x + Math.cos(t) * off, y - 1, z + Math.sin(t) * off), to(x + Math.cos(t) * off, y + high, z + Math.sin(t) * off), r, r, TIN, 12); }
  };
  { // pale concrete with grooves up to a collar, four flues that stand out of it
    const { at: [x, z], r, high } = BIG, y = ground(x, z), top = high - 3;
    p.lathe([[r, -2], [r, top - 3.5], [r + 0.12, top - 3.5], [r + 0.12, top], [0, top]], 40, CONCRETE, ...to(x, y, z));
    for (let i = 0; i < 12; i++) {
      const t = (i / 12) * 2 * Math.PI, spot = (up) => to(x + Math.cos(t) * r, y + up, z + Math.sin(t) * r);
      p.limb(spot(-1), spot(top - 3.6), 0.16, 0.16, GROOVE, 4);
    }
    flues(x, z, y + top, 4, 2.7, 1.5, 3);
  }
  { // the slim one is browner; its steel flues are the last six metres
    const { at: [x, z], r, high } = SLIM, y = ground(x, z), top = high - 6;
    p.lathe([[r + 0.35, -2], [r, top - 9], [r + 0.08, top - 9], [r + 0.08, top], [0, top]], 28, BROWNER, ...to(x, y, z));
    flues(x, z, y + top, 3, 1.25, 0.75, 6);
  }
}

/** A place in the stair tower of the silo, on its northern side: m out from the wall, m to the side. */
const stairs = (out, side) => { const { at: [x, z], r } = SILO, [u, v] = [0.45, -0.893]; return [x + u * (r + out) - v * side, z + v * (r + out) + u * side]; };

/** Everything round: the silo with its stairs, the two stores of wood chips, the older one by the crossing, the walls round two tanks, small tanks. */
function round(p, to, ground) {
  const cone = ([x, z], { r, wall, high }, hex, roof, rib, n) => {
    const y = ground(x, z), rim = (t, q, up) => to(x + Math.cos(t) * q, y + up, z + Math.sin(t) * q);
    p.lathe([[r, -2], [r, wall]], 48, hex, ...to(x, y, z));
    p.lathe([[r + 0.25, wall - 0.3], [r + 0.25, wall], [0.5, high], [0, high]], 48, roof, ...to(x, y, z));
    for (let i = 0; i < n; i++) { const t = (i / n) * 2 * Math.PI; p.limb(rim(t, r, wall + 0.08), rim(t, 1, high), 0.09, 0.09, rib, 3); }
  };
  for (const at of STORES) {
    cone(at, STORE, SHEET, ROOF, STEEL, 24);
    const y = ground(...at), up = (q) => STORE.wall + ((STORE.high - STORE.wall) * (STORE.r - q)) / STORE.r + 0.12; // a pale ring near the rim
    p.lathe([[14.4, up(14.4)], [13, up(13)]], 48, LINE, ...to(at[0], y, at[1]));
  }
  cone(DOME.at, DOME, TIN, TIN, STEEL, 32);
  p.cyl(1.6, 1.6, 2.4, 12, CLAD, ...to(DOME.at[0], ground(...DOME.at) + DOME.high + 0.6, DOME.at[1]));

  const { at: [x, z], r, high } = SILO, y = ground(x, z);
  p.lathe([[r, -2], [r, high], [r - 0.3, high], [r - 0.3, high - 0.6]], 56, VIOLET, ...to(x, y, z));
  p.lathe([[r - 0.3, high - 0.6], [0, high + 0.6]], 56, TOP, ...to(x, y, z));
  const spot = (out, side, up) => { const [a, b] = stairs(out, side); return to(a, y + up, b); };
  for (const out of [0.4, 2.8]) for (const side of [-2.2, 2.2]) p.limb(spot(out, side, -1), spot(out, side, high + 1), 0.13, 0.13, STEEL, 4);
  const FLIGHT = 3.6, n = Math.floor(high / FLIGHT);
  for (let i = 0; i < n; i++) { // flights to and fro, a landing at the end of each
    const s = i % 2 ? 1 : -1, low = i * FLIGHT, out = i % 2 ? 1 : 2.2;
    beam(p, spot(out, -s * 1.6, low), spot(out, s * 1.6, low + FLIGHT), 1, 0.2, STEEL);
    beam(p, spot(0.3, s * 1.9, low + FLIGHT), spot(2.9, s * 1.9, low + FLIGHT), 1, 0.15, DARK);
    for (const o of [0.4, 2.8]) p.limb(spot(o, -2.2, low + FLIGHT + 1), spot(o, 2.2, low + FLIGHT + 1), 0.05, 0.05, STEEL, 3);
  }

  for (const at of BUNDS) p.lathe([[BUND.r, -2], [BUND.r, BUND.high], [BUND.r - 0.3, BUND.high], [BUND.r - 0.3, 0]], 40, WALL, ...to(at[0], ground(...at), at[1]));
  for (const [a, b, wide, tall] of CONES) p.lathe([[wide, -1], [wide, tall - 1], [0.4, tall], [0, tall]], 16, CLAD, ...to(a, ground(a, b), b));
}

/** Grey sheet in seven courses with a pale line between them. */
function boiler(p, to, ground) {
  const { ends, high, ring } = BOILER, y = Math.min(...ends.map(([x, z]) => ground(x, z))), lay = (more) => oval(ends, more).map(([x, z]) => { const [a, , b] = to(x, 0, z); return [a, b]; }), base = to(0, y, 0)[1];
  p.prism(lay(0), base - 2, base + high, SHEET, ROOF);
  for (let k = 1; k * 1.4 < high; k++) p.prism(lay(0.03), base + k * 1.4, base + k * 1.4 + 0.12, SEAM, SEAM);
  for (let k = 1; k * ring < high - 2; k++) p.prism(lay(0.07), base + k * ring - 0.2, base + k * ring + 0.2, LINE, LINE);
  const [x, z] = GALLERIES[0].a, u = [0.83, 0.55]; // the dark box where the wood chips come in
  beam(p, to(x - u[0] * 5, ground(x, z) + 25.3, z - u[1] * 5), to(x + u[0] * 4, ground(x, z) + 25.3, z + u[1] * 4), 10, 12.6, BROWN);
}

function conveyors(p, to, ground) {
  for (const { a, b, w, h, hex } of GALLERIES) beam(p, to(a[0], ground(a[0], a[1]) + a[2], a[1]), to(b[0], ground(b[0], b[1]) + b[2], b[1]), w, h, hex);
  for (const [x, z, , a, b, t] of LEGS) {
    const top = mix([ground(a[0], a[1]) + a[2]], [ground(b[0], b[1]) + b[2]], t)[0]; // of the floor that rests on it, which is straight
    p.limb(to(x, ground(x, z) - 0.5, z), to(x, top + 0.1, z), 0.2, 0.2, STEEL, 5);
  }
  for (const { r, at } of DUCTS) {
    const ends = at.map(([x, z, y]) => to(x, ground(x, z) + y, z));
    for (let i = 1; i < ends.length; i++) p.limb(ends[i - 1], ends[i], r, r, TIN, 14);
    for (const end of ends.slice(1, -1)) p.ball(r * 1.02, TIN, ...end);
  }
  const top = STORES[0], [x, z] = GALLERIES[3].a; // where the chips fall into the store, and into the heating plant
  beam(p, to(top[0] - 3, ground(...top) + 32, top[1]), to(top[0] + 3, ground(...top) + 32, top[1]), 6, 5, BLUE);
  beam(p, to(x - 3, ground(x, z) + 22, z), to(x + 3, ground(x, z) + 22, z), 6, 7, CLAD);
  beam(p, to(-4555.5, ground(-4552, 1379) + 11.5, 1379), to(-4548.7, ground(-4552, 1379) + 11.5, 1379), 3.6, 6, CLAD); // where one conveyor hands over to the next
}

/** What stands on the roofs; `house`: see roofOf. [x, z, length, width, height, the colour]; all of one roof lie along `u`. */
const PLANTS = [
  { house: [-45970, -16068], u: [0.834, -0.552], boxes: [ // the power station: coolers in a row, three large ones, a strip of glass
    ...Array.from({ length: 6 }, (_, i) => [...mix([-4575.8, 1624], [-4538, 1599], i / 5), 3.6, 3.2, 3, CLAD]), [-4533, 1681.7, 6, 7, 4.5, CLAD], [-4520.8, 1672.5, 6, 7, 4.5, CLAD], [-4508, 1664, 6, 7, 4.5, CLAD],
    [-4526, 1653, 34, 6.5, 1.6, TIN]] },
  { house: [-44874, -13817], u: [0.85, 0.527], boxes: [ // the heating plant with green walls
    [-4503.9, 1352.2, 8, 4.5, 3, PLANT], [-4493.9, 1358.9, 8, 4.5, 3, PLANT], [-4498.4, 1345.9, 5, 4, 2.4, CLAD], [-4489.2, 1353, 6, 3, 3.4, TIN], [-4481, 1361, 4, 4, 2.6, CLAD], [-4486.5, 1365.5, 5, 2.4, 2, TIN], [-4523, 1334, 9, 2.2, 1, CLAD]] },
  { house: [-45218, -14206], u: [0.62, -0.785], boxes: [[-4520.5, 1394.4, 5, 12, 2.6, PLANT], [-4530.5, 1401.5, 7, 3, 1.6, PLANT], [-4515.6, 1383, 2.4, 2, 1.4, CLAD], [-4511.2, 1396, 24, 0.45, 0.07, RED]] }, // the house of the chimney, with a painted way across its roof
  { house: [-45154, -14255], u: [0.62, -0.785], boxes: [[-4502, 1396.8, 5, 2.4, 1.6, CLAD], [-4497, 1391.8, 5, 2.4, 1.6, CLAD], [-4502.4, 1403.2, 4, 2.6, 2, PLANT], [-4513.4, 1416, 4, 3, 2, PLANT]] },
];
function roofs(p, to, ground, roofOf) {
  for (const { house, u, boxes } of PLANTS) {
    const y = roofOf(house);
    if (y === null) continue; // another list has changed the house
    for (const [x, z, l, w, h, hex] of boxes) beam(p, to(x - (u[0] * l) / 2, y - 0.5, z - (u[1] * l) / 2), to(x + (u[0] * l) / 2, y - 0.5, z + (u[1] * l) / 2), w, h + 0.5, hex);
  }
  // The heating plant: a silver vessel that lies on its roof, a duct, a steel stack behind; three silver silos between it and the chimney
  const top = roofOf(PLANTS[1].house);
  if (top === null) return;
  const y = top + 2.6, [a, b] = [to(-4536, y, 1337), to(-4535, y, 1331)];
  p.limb(a, b, 2.6, 2.6, TIN, 16); for (const end of [a, b]) p.ball(2.58, TIN, ...end);
  p.limb(to(-4511, top + 1.2, 1347.5), to(-4505.5, top + 1.2, 1340), 0.7, 0.7, TIN, 10);
  p.limb(to(STACK[0], ground(...STACK) - 1, STACK[1]), to(STACK[0], top + 6, STACK[1]), 1.5, 1.5, DARK, 14);
  for (const [x, z, high] of SILVER) p.lathe([[1.7, -1], [1.7, high], [0.3, high + 0.8], [0, high + 0.8]], 14, TIN, ...to(x, ground(x, z), z));
}
