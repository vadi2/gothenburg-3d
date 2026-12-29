// The low terraces of concrete round the track of Slottsskogsvallen, between its pavilions and beside the rows of the main building: steps to stand on. Behind those round the northern bend
// a paved walk with a wall and a railing on it, flagpoles before it, and two pairs of small gate houses, each with a stair between them up to the walk.
// Measured on the city's base map and laser scan: every line, the heights, the roofs and stairs at the gate. From its photo from the air (2025): the pale concrete, the paving, the poles;
// their height from their shadows. Guessed: how many steps, how high the railing is, the gate houses' walls.
import { paint } from '../../core/landmark-kit.js';
import { RAIL, along } from './slottsskogsvallen-rows.js';

const PALE = paint('#bdb9aa', 'concrete'), WORN = paint('#a19e94', 'concrete'), FACE = paint('#8f8c83', 'concrete'), WALK = paint('#9c8a82', 'paving'), WALL = paint('#8e8d88', 'concrete'), SOIL = paint('#5e5a46', 0);
const POLE = paint('#e4e5e2', 0), BOARDS = paint('#d3c4a6', 'wood'), LID = paint('#5f6365', 'roofing'), HATCH = paint('#34383a', 0);
const TREAD = 0.86, LOWEST = 18.96; // m: depth of a step; height of the lowest one above the sea

/** The point of the line `pts` that lies in the direction `deg` (0 north, 90 east) from `c`. */
function seen(pts, c, deg) {
  const u = Math.sin((deg * Math.PI) / 180), v = -Math.cos((deg * Math.PI) / 180);
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], dx = pts[i][0] - ax, dz = pts[i][1] - az, det = u * dz - v * dx, r = ((ax - c[0]) * dz - (az - c[1]) * dx) / det, t = ((ax - c[0]) * v - (az - c[1]) * u) / det;
    if (r > 0 && t > -1e-6 && t < 1 + 1e-6) return [ax + dx * t, az + dz * t];
  }
  throw new Error(`no point of the terrace ${deg} degrees from ${c}`);
}
const bearing = ([x, z], c) => (Math.atan2(x - c[0], c[1] - z) * 180) / Math.PI;
/** Directions from one to the other, at most a degree and a half apart, with every corner of the lines. */
function directions(from, to, c, lines) {
  const all = [from, to, ...lines.flat().map((p) => bearing(p, c)).filter((d) => d > from && d < to)].sort((a, b) => a - b).filter((d, i, l) => !i || d - l[i - 1] > 0.05);
  return all.flatMap((d, i) => { const n = i ? Math.ceil((d - all[i - 1]) / 1.5) : 1; return Array.from({ length: n }, (_, k) => (i ? all[i - 1] + ((d - all[i - 1]) * (k + 1)) / n : d)); });
}

// Metres on the map; heights above the sea. `front`: the edge along the track, `back`: that of the highest step; seen from `c`, clockwise.
const NORTH = [-1621.5, 3234], SOUTH = [-1621, 3322];
/** The points `a` of the outer line and `b` of the inner one that lie in the same directions from `c`. */
const pairs = (from, to, c, outer, inner) => { const deg = directions(from, to, c, [outer, inner]); return { a: deg.map((d) => seen(outer, c, d)), b: deg.map((d) => seen(inner, c, d)) }; };
const terrace = (t) => ({ ...t, ...pairs(t.from, t.to, t.c, t.back, t.front) });
const NORTH_WEST = {
  steps: terrace({ c: NORTH, from: -87.5, to: -14.2, top: 20.3, n: 5, hex: PALE,
    front: [[-1673.6, 3233], [-1672.7, 3227.6], [-1671.6, 3223.6], [-1669.5, 3218.3], [-1669.5, 3210.5], [-1667, 3206.8], [-1662.7, 3206.8], [-1659.4, 3203.1], [-1655.7, 3199.8], [-1650.8, 3196.2], [-1646.4, 3193.8], [-1641.8, 3191.9], [-1637.1, 3190.4], [-1631, 3189.2]],
    back: [[-1675.8, 3233], [-1674.9, 3228.3], [-1676.7, 3225.8], [-1675.8, 3222.7], [-1673.8, 3217.2], [-1671, 3211.7], [-1666, 3204.2], [-1662.1, 3199.8], [-1656, 3194.4], [-1651.7, 3191.3], [-1647.1, 3188.7], [-1642.6, 3186.8], [-1637.6, 3185.1], [-1631, 3185.6]] }),
  wall: { top: 20.6, ...pairs(-77, -16.4, NORTH,
    [[-1679.4, 3222], [-1677.6, 3217], [-1675, 3211.5], [-1671.5, 3205.5], [-1668, 3201.1], [-1663.5, 3196.3], [-1657.9, 3191.7], [-1651.9, 3187.6], [-1644.4, 3184], [-1638.7, 3182.1], [-1635, 3181.4]],
    [[-1678.7, 3222], [-1675.1, 3213.7], [-1671.2, 3206.9], [-1666.1, 3200], [-1662.2, 3196.2], [-1656.1, 3191.4], [-1651, 3188.2], [-1644.3, 3184.8], [-1638.4, 3182.8], [-1635, 3182.2]]) },
  pits: [[[-1643.2, 3187.4], [-1633.6, 3185.6], [-1632.9, 3189.4], [-1642.4, 3191.6]], [[-1675.9, 3224], [-1672.1, 3224.2], [-1673, 3228.3], [-1674.8, 3228.2]]], // here the smooth ground bulges through the steps
  poles: [[-1657.1, 3188.2], [-1649.9, 3183.9], [-1642.4, 3180.6], [-1633.1, 3178.4]],
  booths: [[[-1636.5, 3181.5], [-1631.9, 3181.2], [-1631.8, 3182.5], [-1636.4, 3182.8]], [[-1636.3, 3184.4], [-1631.7, 3184.2], [-1631.6, 3185.7], [-1636.2, 3186]]], lid: 21.4,
  cheek: [[-1631.7, 3190.2], [-1632.4, 3190.4], [-1633.3, 3185.7], [-1632.6, 3185.6]],
  stair: { from: [-1631.8, 3183.3], to: [-1635.5, 3183.6], half: 0.82, low: 19 },
};
const NORTH_EAST = {
  steps: terrace({ c: NORTH, from: 8.4, to: 86.5, top: 20.4, n: 5, hex: PALE,
    front: [[-1616, 3188.2], [-1610.3, 3189.5], [-1606.9, 3191.1], [-1603, 3192.5], [-1598.4, 3194.6], [-1594.1, 3197.3], [-1591.5, 3199.4], [-1586.6, 3203.7], [-1581.9, 3209.7], [-1574.8, 3216.1], [-1574.7, 3224.5], [-1573.8, 3233]],
    back: [[-1616, 3185.9], [-1610.6, 3184.7], [-1605.4, 3186.2], [-1599.8, 3188.4], [-1592.8, 3192.3], [-1586.3, 3197.3], [-1580.9, 3202.8], [-1577.4, 3207.4], [-1574.4, 3212.4], [-1571.6, 3218.4], [-1569.8, 3224.4], [-1571.8, 3227.4], [-1571.3, 3233]] }),
  wall: { top: 20.9, ...pairs(11.6, 74.5, NORTH,
    [[-1613, 3181.2], [-1609.8, 3181.8], [-1603.7, 3183.3], [-1597.5, 3185.7], [-1591.7, 3189], [-1586.2, 3193], [-1581.4, 3197.7], [-1577.8, 3201.9], [-1574.5, 3206.3], [-1571.4, 3211.7], [-1566.5, 3221.5]],
    [[-1613, 3181.8], [-1608.9, 3182.5], [-1603.3, 3184.2], [-1598.1, 3186.3], [-1593.5, 3188.7], [-1588.2, 3192.5], [-1582.3, 3197.8], [-1577.6, 3202.8], [-1573.9, 3208.5], [-1570.6, 3215.1], [-1567.4, 3221.5]]) },
  poles: [[-1593.4, 3185.9], [-1600.4, 3182.6], [-1607.8, 3180.3], [-1616.2, 3177.9]],
  booths: [[[-1611.6, 3182.5], [-1616.3, 3181.9], [-1616.1, 3180.4], [-1611.4, 3180.9]], [[-1611.9, 3185.6], [-1616.6, 3185.1], [-1616.4, 3183.5], [-1611.7, 3184.1]]], lid: 21.75,
  cheek: [[-1615.4, 3189.8], [-1616.2, 3189.8], [-1615.6, 3185.1], [-1614.7, 3185.1]],
  stair: { from: [-1615.5, 3182.8], to: [-1612.5, 3183.2], half: 0.82, low: 19 },
};
const EAST = { steps: terrace({ c: [-1650, 3278], from: 60.7, to: 117.2, top: 20, n: 4, hex: WORN, bank: true,
  front: [[-1572.3, 3231.3], [-1567.4, 3242.5], [-1564, 3253.6], [-1561.7, 3267.3], [-1561.1, 3280.4], [-1562.2, 3294.1], [-1564.8, 3308], [-1567.8, 3317], [-1569.9, 3323]],
  back: [[-1568.8, 3232], [-1566.6, 3234.6], [-1562.2, 3245.9], [-1560, 3254.8], [-1558.7, 3261.4], [-1558.1, 3266.5], [-1557.6, 3276.3], [-1558.1, 3288.6], [-1559.6, 3300.2], [-1561.7, 3309.7], [-1564.1, 3317.1], [-1567.3, 3321.8]] }) };
const SOUTH_EAST = { steps: terrace({ c: SOUTH, from: 125.4, to: 142.5, top: 20.45, n: 5, hex: WORN, bank: true,
  front: [[-1582, 3349.1], [-1587.4, 3354.6], [-1593.4, 3359.3]], back: [[-1576.5, 3349], [-1579, 3352.3], [-1583, 3356.7], [-1585.8, 3359.2], [-1590.8, 3363.1]] }) };
// The game's ground lies up to 1.4 m too high here: fewer, lower steps, and 0.6 m higher than they are.
const SOUTH_WEST = { steps: terrace({ c: SOUTH, from: -141, to: -112.6, top: 21.05, low: 20.2, n: 4, hex: WORN, bank: true,
  front: [[-1651.1, 3360], [-1657.3, 3355.2], [-1661.7, 3350.5], [-1664, 3347.8], [-1667.9, 3340.6]], back: [[-1652.9, 3362.9], [-1655.8, 3360.9], [-1660.3, 3356.8], [-1664.5, 3352.3], [-1667.7, 3348], [-1671.3, 3342]] }) };

/** The steps down to the track, their ends, and with `bank` the slope of earth behind them. `F`: the frame of the house they are modelled with. */
function steps(p, f, F, { a, b, top, low = LOWEST, n, hex, bank }) {
  const s = along(f, F.local(a), F.local(b)), last = a.length - 1, y = F.y(top), rise = (top - low) / n, foot = F.y(18.1);
  const edge = (k) => (i) => (k >= n ? s.wide(i) : Math.min(k * TREAD, s.wide(i))); // where the track cuts into them the lower steps end
  for (let k = 0; k < n; k++) {
    const h = y - (k + 1) * rise;
    s.strip(FACE, edge(k), h, edge(k), h + rise, 0, 0, last); s.strip(hex, edge(k), h, edge(k + 1), h, 1, 0, last);
    for (const i of [0, last]) s.end(FACE, i, i === 0, edge(k)(i), edge(k + 1)(i), foot, h);
  }
  const lowest = (i) => y - Math.min(n, Math.ceil(s.wide(i) / TREAD - 1e-6)) * rise;
  s.strip(FACE, s.wide, foot, s.wide, lowest, 0, 0, last);
  if (!bank) s.strip(FACE, 0, foot, 0, y, -1, 0, last); // seen where the walk ends before the steps do
  if (bank) s.strip(SOIL, -2.4, (i) => p.ground(...s.at(i, -2.4)) - 0.1, 0, y - 0.02, 1, 0, last);
  for (let i = 0; i < last; i++) p.bare(s.at(i, bank ? 0 : -3), s.at(i + 1, bank ? 0 : -3), s.at(i + 1, s.wide(i + 1) + 0.4), s.at(i, s.wide(i) + 0.4)); // no blade of grass leans in
}
/** A wall between two lines with a railing on it, and the walk inside it. */
function walk(p, f, F, { a, b, top }, { back, c, top: level }) {
  const s = along(f, F.local(a), F.local(b)), last = a.length - 1, y = F.y(top), floor = F.y(level), foot = F.y(18.1);
  s.strip(WALL, 0, y, s.wide, y, 1, 0, last); s.strip(WALL, 0, foot, 0, y, -1, 0, last); s.strip(WALL, s.wide, floor - 0.1, s.wide, y, 0, 0, last);
  for (const i of [0, last]) s.end(WALL, i, i === 0, 0, s.wide(i), foot, y);
  for (let i = 0; i <= last; i++) {
    p.limb(s.P(i, 0.2, y), s.P(i, 0.2, y + 0.9), 0.03, 0.03, RAIL, 4);
    if (i < last) for (const h of [0.45, 0.9]) p.limb(s.P(i, 0.2, y + h), s.P(i + 1, 0.2, y + h), 0.025, 0.025, RAIL, 4);
  }
  const w = along(f, F.local(b), F.local(b.map((v) => seen(back, c, bearing(v, c)))));
  w.strip(WALK, 0, floor, w.wide, floor, 1, 0, last);
  for (const i of [0, last]) w.end(FACE, i, i === 0, 0, w.wide(i), foot, floor);
}
/** The wall beside the way in, and the two gate houses with the stair between them, seven steps up to the walk. */
function gate(p, f, F, { cheek, booths, lid, stair: { from, to, half, low }, steps: { top } }) {
  const foot = F.y(18.1), roof = F.y(lid);
  p.prism(F.local(cheek), foot, F.y(20.8), WALL, WALL);
  for (const ring of booths.map(F.local)) {
    p.prism(p.grow(ring, -0.1), foot, roof - 0.1, BOARDS, LID); p.prism(ring, roof - 0.14, roof, POLE, LID);
    const [q, r] = [ring[1], ring[2]], m = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]; // the hatch, on the end towards the way in
    const l = Math.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]), n = [(ring[1][0] - ring[0][0]) / l, (ring[1][1] - ring[0][1]) / l];
    f.window(m[0] - n[0] * 0.1, m[1] - n[1] * 0.1, ...n, F.y(low + 1.05), 0.7, 0.8, { frame: POLE, fw: 0.07, out: 0.03, bars: [0, 0], depth: 0.06, lit: 0.3 });
  }
  const [a, b] = F.local([from, to]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], N = 7, at = (d, o) => [a[0] + u[0] * d - u[1] * o, a[1] + u[1] * d + u[0] * o];
  for (let k = 0; k < N; k++) p.prism([at((k * l) / N, -half), at((k * l) / N, half), at(l + 0.9, half), at(l + 0.9, -half)], k ? F.y(low + ((top - low) * k) / N) : foot, F.y(low + ((top - low) * (k + 1)) / N), FACE, PALE);
}
function northern(p, f, F, part) {
  steps(p, f, F, part.steps); walk(p, f, F, part.wall, part.steps); gate(p, f, F, part);
  for (const [x, z] of F.local(part.poles)) {
    const y = p.ground(x, z); p.cyl(0.22, 0.25, 0.3, 8, HATCH, x, y + 0.1, z); p.limb([x, y, z], [x, y + 11, z], 0.075, 0.04, POLE, 6); p.ball(0.09, POLE, x, y + 11.05, z);
  }
}
/** What stops the bike: the steps, with the walk and its wall where there is one. The gate houses have outlines of their own. */
const outline = (F, { steps: { a, b }, wall }) => F.local([...b, ...[...(wall?.a ?? a)].reverse()]);

export const TERRACES = {
  'north-western': (F) => ({ fences: [outline(F, NORTH_WEST), ...NORTH_WEST.booths.map(F.local)], pits: NORTH_WEST.pits.map(F.local), build: (p, f) => northern(p, f, F, NORTH_WEST) }),
  'north-eastern': (F) => ({ fences: [outline(F, NORTH_EAST), ...NORTH_EAST.booths.map(F.local), outline(F, EAST)], build: (p, f) => { northern(p, f, F, NORTH_EAST); steps(p, f, F, EAST.steps); } }),
  south: (F) => ({ fences: [outline(F, SOUTH_EAST), outline(F, SOUTH_WEST)], build: (p, f) => { for (const t of [SOUTH_EAST, SOUTH_WEST]) steps(p, f, F, t.steps); } }),
};
