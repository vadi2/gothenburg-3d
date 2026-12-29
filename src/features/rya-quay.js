// The water's edge of the port of Rya (T61): the cranes on the quay and the machines that carry containers, the ships that lie there, the piers of the tankers with their pipes and loading arms.
// All of it is traced on the city's aerial photo of 2023 (CC0); what a photo from above can't tell is a guess: docs/reference/rya.md. The yards behind are in rya-port.js.
import { pointInRing, rng } from '../core/geo.js';
import { paint } from '../core/landmark-kit.js';
import { lowWater, pileFoot } from '../core/low-water.js';
import { carShip, feeder, tanker } from '../landmarks/cargo-ships.js';
import { WIDE, containers, footOf } from '../landmarks/port-goods.js';
import { GAUGE, MAKES, quayCrane, straddler } from '../landmarks/quay-cranes.js';
import { beam, worksBeyond } from '../landmarks/works-beyond.js';

const CONCRETE = paint('#8e8b82', 0), PILE = paint('#6f6a60', 0), STEEL = paint('#8d979a', 'smooth'), WHITE = paint('#e2e5e3', 'smooth'), BLUE = paint('#3f6f9f', 'smooth'), ROPE = paint('#3a3d3c', 0), DARK = paint('#3c4246', 'smooth'), LAMP = paint('#dcdfda', 'smooth');

const WATER = lowWater(0), FOOT = pileFoot(0); // m: the river, the end of a pile in it
const RAIL_LAND = 2057.5; // z of the crane rail on the land side
const CRANES = [{ x: -6519, make: 'pink', load: [17, 27] }, { x: -6260, make: 'pink', load: [-12, 24] }, { x: -6210, make: 'blue', load: [9, 33] }, { x: -6177.7, make: 'blue', load: [-21, 14] }];
/** The edge of the quay: x, z of the concrete's front at either end, z where it begins; how high it is at least. Nobody rides there. The front stands 4 m further out than on the photo, for so far reaches the bank the game draws. */
const EDGE = { x0: -6592, z0: 2092.9, x1: -6004, z1: 2097.9, back: 2085.5, low: 0.7 }, STEP = 8;
const quayTop = (ground, x) => Math.max(EDGE.low, ground(x, EDGE.back) + 0.2);
const CARRIERS = [
  { x: -6458, z: 1879, turn: 0 }, { x: -6346, z: 1868, turn: 0, box: '#96463d' }, { x: -6329, z: 1868, turn: 0 }, { x: -6282, z: 1882, turn: 60 }, { x: -6186, z: 1868, turn: 0, box: '#486589' }, { x: -6202, z: 1769, turn: 60 }, { x: -6184, z: 1781, turn: 125 },
  { x: -6090, z: 2009, turn: 90 }, { x: -6130, z: 1983, turn: 0 }, { x: -6055, z: 1912, turn: 90 },
].map((c) => ({ ...c, box: c.box && paint(c.box, 'smooth') }));

/** Ships: middle, the way of the bow in degrees from east to south, length and width, m. */
const FEEDER = { x: -6535, z: 2107.2, turn: 180, size: [108, 23], hull: '#28425c', deck: '#7d3f38' };
const CARSHIP = { x: -5926, z: 1912.5, turn: 105.8, size: [170, 29], hull: '#364f6b', ramp: [-5925, 1795] };
const RED = { x: -5778, z: 2017.5, turn: 108.1, size: [151.6, 23], hull: '#2d3234', deck: '#9a4a41', pipes: '#c9c2b8', tanks: [[0.34, 0.58]] };
const SKY = { x: -5714.8, z: 1802.6, turn: 107, size: [131, 20], hull: '#27405f', deck: '#668491' };
const TWINS = [{ x: -5293.2, z: 1952.6, turn: 122.2, size: [148.7, 22] }, { x: -5251.4, z: 1972, turn: 122.1, size: [146.6, 22] }].map((s) => ({ ...s, hull: '#33506e', deck: '#557a94', pipes: '#d5d9d6', tanks: [[0.1, 0.36], [0.42, 0.66]] }));
const TANKERS = [RED, SKY, ...TWINS, { x: -5791, z: 2003, turn: -72.9, size: [45.5, 8.5], hull: '#2d3234', deck: '#46708f' }];
const BOAT = { x: -5693, z: 1839.5, turn: 107 };

const DECK = 1.5, THICK = 0.6; // m: the top of a pier above the street's level, the slab
/** Piers of concrete on piles: outlines, x, z. */
const PIERS = [
  [[-5776.7, 2056.7], [-5764.4, 2057.8], [-5753.3, 2046.7], [-5743.3, 1998.9], [-5756.1, 1991.4]], [[-5690, 1985.2], [-5696.8, 1969.4], [-5751.3, 2003.9], [-5742.1, 2018.3]],
  [[-5682.2, 1814.4], [-5680.4, 1801.1], [-5676.7, 1790], [-5681.1, 1776.7], [-5692.2, 1770], [-5696.8, 1782], [-5703.2, 1803], [-5706.7, 1818.9], [-5712.2, 1834.4], [-5701.1, 1837.8], [-5691, 1828.6]], [[-5687.7, 1816.3], [-5690.1, 1828.1], [-5661.8, 1833.8], [-5658.6, 1825.4], [-5654.7, 1822.9]],
  [[-5609.8, 1845.7], [-5611, 1854.7], [-5577.8, 1863.2], [-5575.5, 1854.5]], [[-5595.5, 1933], [-5575.5, 1860.8], [-5589, 1857], [-5609, 1929.2]], [[-5629.2, 1917.1], [-5633.4, 1928.4], [-5603.7, 1935.8], [-5600.8, 1924.2]], [[-5614.8, 1882.1], [-5616.4, 1893.1], [-5599.3, 1898.2], [-5596.2, 1887.6]],
  [[-5189.1, 1839.1], [-5195.9, 1834.8], [-5247.2, 1913.9], [-5240.5, 1918.3]], [[-5280, 1992.5], [-5242.5, 1934.2], [-5241.1, 1924.4], [-5249.4, 1918.9], [-5297.9, 1982.9]], [[-5326.1, 2049.8], [-5310.9, 2027.5], [-5315.8, 2024.1], [-5331.1, 2046.4]],
  [[-5009.9, 1682.2], [-5142.7, 1848.6], [-5134.1, 1855.4], [-5001.3, 1689]],
];
/** Round piers to which ships are made fast: middle, radius. */
const DOLPHINS = [[-5310.6, 2019.4, 5], [-5331.4, 2053.6, 7], [-5353.6, 2090.6, 6], [-5966, 1967, 3], [-5986, 2002, 3], [-5992, 2041, 3]];
/** Footbridges of steel, from end to end. */
const BRIDGES = [[-5291.1, 1989.7, -5307.6, 2015.4], [-5334, 2060, -5350.6, 2085.8], [-5158, 1814, -5130, 1837], [-6001, 1953, -5968.6, 1966], [-5982, 1935, -5967.4, 1964.4], [-5985, 1983, -5986, 1999], [-6018, 2025, -5994.6, 2039.5]];

/** Pipes, see works-beyond.js: in a wide bunch along the mole, over the bridge to the tankers, along the piers. */
const TOP = DECK + 0.35, low = (n, y, at) => ({ n, apart: 0.55, span: 7, straight: true, foot: y === TOP ? DECK - 0.1 : undefined, at: at.map(([x, z, up = y]) => [x, z, up]) });
const RACKS = [
  low(16, 0.5, [[-5596.7, 1697.8], [-5628.9, 1820], [-5653.3, 1880], [-5670, 1960], [-5684, 1976.4, TOP]]), low(10, TOP, [[-5684, 1976.4], [-5744, 2012]]), low(6, TOP, [[-5746, 2010], [-5757, 2036]]),
  low(5, TOP, [[-5660, 1826.4], [-5689, 1820.4], [-5684, 1800], [-5687, 1786]]), low(6, TOP, [[-5612, 1887.5], [-5594, 1892.5], [-5601, 1920]]),
  low(5, TOP, [[-5195, 1840], [-5244, 1915.6], [-5256, 1931], [-5285, 1979]]), low(5, TOP, [[-5011, 1686.5], [-5137, 1844.4]]),
];
/** Bollards of the quay, one in three sections, and one on land where the ship for cars lies: x, z. */
const STEPS = Math.round((EDGE.x1 - EDGE.x0) / STEP), onEdge = (k) => [0, 1].map((i) => { const [a, b] = i ? [EDGE.z0, EDGE.z1] : [EDGE.x0, EDGE.x1]; return a + ((b - a) * k) / STEPS; });
const bollardOf = (k) => { const [x, z] = onEdge(3 * k + 1.6); return [x, z - 1.3]; }, ASHORE = [-5925, 1812];
/** Ropes: from a ship, how far to its bow and to port in halves of its length and width, to a spot on a pier or a bollard. */
const ROPES = [
  [RED, 0.8, 0.6, -5776, 2055.5], [RED, 0.7, 0.75, -5766, 2056], [RED, -0.5, 1, -5748, 2000], [RED, -0.95, 0.6, -5700, 1974], [SKY, 0.7, 0.75, -5703, 1836], [SKY, 0.5, 1, -5705.5, 1830], [SKY, -0.6, 1, -5691, 1772], [SKY, -0.5, 1, -5692.5, 1774],
  [TWINS[0], 0.8, 0.6, -5313, 2018], [TWINS[0], 0.7, 0.75, -5333, 2050], [TWINS[0], -0.95, 0.6, -5245.5, 1911], [TWINS[1], 0.8, -0.6, -5308, 2021], [TWINS[1], 0.85, -0.5, -5329, 2055], [TWINS[1], -0.95, -0.6, -5242, 1916],
  [FEEDER, 0.8, -0.6, ...bollardOf(0)], [FEEDER, -0.95, -0.8, ...bollardOf(5)], [FEEDER, -0.9, -0.9, ...bollardOf(6)], [CARSHIP, 0.85, -0.4, -5966, 1967], [CARSHIP, 0.8, -0.6, -5986, 2002], [CARSHIP, -0.95, -0.9, ...ASHORE],
];
const HIGH = WATER + 7; // m: where a rope leaves the ship

const inShip = ({ x, z, turn }, u, v) => { const a = (turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [x + u * c + v * s, z + u * s - v * c]; };

/** What the ship at the quay carries, as rows of port-goods.js: five bays across the ship, the last one narrower. */
const CARGO = (() => {
  const lot = rng(6107), rows = [];
  for (let bay = 0; bay < 5; bay++) for (let v = bay < 4 ? 0 : 1; v < (bay < 4 ? 8 : 7); v++) {
    const [x, z] = inShip(FEEDER, -28.5 + bay * 13.4, (v - 3.5) * (WIDE + 0.06)), high = [3, 4, 4, 2, 2][bay] - (lot() < 0.3 ? 1 : 0);
    rows.push([x, z, 0, 1, high, 'RRORORLBWR'[Math.floor(lot() * 10)]]);
  }
  return rows;
})();

export default {
  name: 'rya-quay',
  order: 13, // as rya-harbour.js
  init(ctx) {
    if (!ctx.outskirtsComing) return;
    ctx.later('rya-quay-cargo', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      if (ctx.terrain?.beyond) await add(containers(CARGO, () => WATER + HATCHES));
    }, { standard: true });
    return worksBeyond(ctx, 'rya-quay', {
      racks: RACKS, at: [-5640, 1850],
      stand(solid, circle) {
        for (const { x, make } of CRANES) for (const s of [-1, 1]) for (const z of [RAIL_LAND, RAIL_LAND + GAUGE]) solid(footOf(x + s * MAKES[make].half, z, 0, 11.6, 1.2), 12);
        for (const { x, z, turn } of CARRIERS) solid(footOf(x, z, turn, 9.2, 5.8), 14);
        for (const pier of PIERS) solid(pier.flat(), DECK);
        solid([EDGE.x0, EDGE.back, EDGE.x1, EDGE.back, EDGE.x1, EDGE.z1, EDGE.x0, EDGE.z0], 1);
        for (const [x, z, r] of DOLPHINS) solid([...circle(x, z, r, 10)], DECK);
      },
      draw(p, to, ground) {
        quayEdge(p, to, ground);
        const rails = (x, z) => (z > EDGE.back ? quayTop(ground, x) : ground(x, z) + 0.3);
        for (const c of CRANES) quayCrane(p, to, rails, { ...c, z: RAIL_LAND });
        for (const c of CARRIERS) straddler(p, to, ground, c);
        const afloat = (x, y, z) => to(x, y + WATER, z);
        for (const s of TANKERS) tanker(p, afloat, s);
        feeder(p, afloat, FEEDER);
        carShip(p, afloat, { ...CARSHIP, ramp: to(CARSHIP.ramp[0], ground(...CARSHIP.ramp) + 0.25, CARSHIP.ramp[1]) });
        boat(p, afloat);
        bollard(p, to, ...ASHORE, ground(...ASHORE));
        for (const ring of PIERS) pier(p, to, ring);
        for (const [x, z, r] of DOLPHINS) dolphin(p, to, x, z, r);
        for (const s of [RED, SKY, TWINS[0]]) arms(p, to, s, 1);
        arms(p, to, TWINS[1], -1);
      },
      fine(p, to, ground) {
        for (const b of BRIDGES) bridge(p, to, b);
        for (const ring of PIERS) railing(p, to, ring);
        for (const [ship, u, v, x, z] of ROPES) {
          rope(p, to, ship, u, v, x, z, ship === FEEDER ? quayTop(ground, x) : x === ASHORE[0] ? ground(x, z) : DECK);
        }
      },
    });
  },
};
const HATCHES = 7.5; // m: those of the feeder (cargo-ships.js) above the water

const spots = (ring, step) => ring.flatMap(([x, z], i) => { const [u, v] = ring[(i + 1) % ring.length], n = Math.max(1, Math.round(Math.hypot(u - x, v - z) / step)); return Array.from({ length: n }, (_, k) => [x + ((u - x) * k) / n, z + ((v - z) * k) / n]); });

/** Concrete along the water with a kerb, fenders of rubber and bollards. */
function quayEdge(p, to, ground) {
  for (let k = 0; k < STEPS; k++) {
    const [a, b] = [k, k + 1].map((i) => { const [x, z] = onEdge(i); return { x, y: quayTop(ground, x), z }; });
    const flat = (q, z, y = q.y) => to(q.x, y, z), quad = (e, f, g, h, hex) => p.tris([e, f, g, e, g, h].flat(), hex);
    quad(flat(a, EDGE.back), flat(a, a.z), flat(b, b.z), flat(b, EDGE.back), CONCRETE);
    quad(flat(a, a.z), flat(a, a.z, FOOT), flat(b, b.z, FOOT), flat(b, b.z), CONCRETE);
    quad(flat(b, EDGE.back), flat(b, EDGE.back, -0.5), flat(a, EDGE.back, -0.5), flat(a, EDGE.back), CONCRETE);
    beam(p, flat(a, a.z - 0.3), flat(b, b.z - 0.3), 0.5, 0.25, PILE);
    p.limb(to(a.x + 2, WATER + 0.1, a.z + 0.3), to(a.x + 2, a.y - 0.05, a.z + 0.3), 0.42, 0.42, DARK, 8);
  }
  for (let k = 0; 3 * k + 2 < STEPS; k++) { const [x, z] = bollardOf(k); bollard(p, to, x, z, quayTop(ground, x)); }
}
function bollard(p, to, x, z, y) { p.limb(to(x, y, z), to(x, y + 0.6, z), 0.26, 0.24, DARK, 8); p.limb(to(x, y + 0.55, z), to(x, y + 0.75, z), 0.42, 0.36, DARK, 8); }

/** A slab on piles. */
function pier(p, to, ring) {
  const y = to(0, 0, 0)[1];
  p.prism(ring.map(([x, z]) => { const q = to(x, 0, z); return [q[0], q[2]]; }), y + DECK - THICK, y + DECK, CONCRETE, CONCRETE);
  const [mx, mz] = [0, 1].map((k) => ring.reduce((sum, q) => sum + q[k], 0) / ring.length);
  for (const [x, z] of spots(ring, 7)) { // a little under the slab
    const l = Math.hypot(mx - x, mz - z), [u, v] = [x + ((mx - x) / l) * 0.9, z + ((mz - z) / l) * 0.9];
    p.limb(to(u, FOOT, v), to(u, DECK - 0.1, v), 0.4, 0.4, PILE, 7);
  }
}
function dolphin(p, to, x, z, r) {
  p.limb(to(x, DECK - 0.9, z), to(x, DECK + 0.1, z), r, r, CONCRETE, 16);
  for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; p.limb(to(x + Math.cos(a) * r * 0.7, FOOT, z + Math.sin(a) * r * 0.7), to(x + Math.cos(a) * r * 0.7, DECK - 0.5, z + Math.sin(a) * r * 0.7), 0.45, 0.45, PILE, 7); }
  for (const s of [-1, 1]) p.limb(to(x + s * r * 0.4, DECK, z), to(x + s * r * 0.4, DECK + 0.9, z), 0.3, 0.42, DARK, 8);
}

const POST = 1.1; // m: a railing
function rail(p, to, a, b, y, hex, open = () => false) {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.5)), on = (k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n], at = (k, up) => { const [x, z] = on(k); return to(x, y + up, z); };
  for (let k = 0; k <= n; k++) if (!open(on(k))) p.limb(at(k, 0), at(k, POST), 0.035, 0.035, hex, 3);
  for (let k = 0; k < n; k++) if (!open(on(k + 0.5))) for (const up of [POST / 2, POST]) p.limb(at(k, up), at(k + 1, up), 0.03, 0.03, hex, 3);
}
const CLOSE = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
/** Round a pier, but not where another one joins it, nor across its ends. */
function railing(p, to, ring) {
  const others = PIERS.filter((q) => q !== ring).map((q) => q.flat()), open = ([x, z]) => others.some((q) => CLOSE.some(([u, v]) => pointInRing(x + u, z + v, q)));
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 13) rail(p, to, a, b, DECK, STEEL, open); });
}

function bridge(p, to, [ax, az, bx, bz]) {
  const l = Math.hypot(bx - ax, bz - az), n = [(-(bz - az) / l) * 0.7, ((bx - ax) / l) * 0.7];
  beam(p, to(ax, DECK - 0.15, az), to(bx, DECK - 0.15, bz), 1.4, 0.2, STEEL);
  for (const s of [-1, 1]) {
    beam(p, to(ax + n[0] * s, DECK - 0.4, az + n[1] * s), to(bx + n[0] * s, DECK - 0.4, bz + n[1] * s), 0.16, 0.45, BLUE);
    rail(p, to, [ax + n[0] * s, az + n[1] * s], [bx + n[0] * s, bz + n[1] * s], DECK, BLUE);
  }
}

/** Four arms that pump from pier to ship, `side` of it (1: port), the tower with the gangway beside them, a hut and a mast with lamps. */
function arms(p, to, ship, side) {
  const half = ship.size[1] / 2, at = (u, v, y) => { const [x, z] = inShip(ship, u, side * (half + v)); return to(x, y, z); };
  for (let k = 0; k < 4; k++) {
    const u = (k - 1.5) * 3.2, foot = at(u, 5, DECK), knee = at(u, 5, DECK + 9), elbow = at(u * 0.9, 0.5, DECK + 13.5), end = at([-3.2, -1.6, 1.6, 3.2][k], -half * 0.1, WATER + 7.9);
    p.limb(foot, knee, 0.32, 0.26, WHITE, 8); p.limb(knee, elbow, 0.2, 0.2, WHITE, 6); p.limb(elbow, end, 0.17, 0.17, WHITE, 6);
    p.limb(knee, at(u, 8.4, DECK + 6.4), 0.24, 0.4, BLUE, 6);  // its counterweight
  }
  for (const u of [9, 11.6]) for (const v of [3.6, 6]) p.limb(at(u, v, DECK), at(u, v, DECK + 10), 0.12, 0.12, BLUE, 4);
  for (const y of [3.4, 6.7, 10]) beam(p, at(9, 4.8, DECK + y), at(11.6, 4.8, DECK + y), 2.5, 0.14, STEEL);
  beam(p, at(10.3, 4, DECK + 8), at(10.3, -2.4, WATER + 7.4), 1, 0.16, STEEL);
  beam(p, at(-11, 6, DECK), at(-7.4, 6, DECK), 2.8, 2.8, WHITE);
  p.limb(at(-13, 6.4, DECK), at(-13, 6.4, DECK + 16), 0.2, 0.11, STEEL, 6);
  beam(p, at(-14, 6.4, DECK + 15.8), at(-12, 6.4, DECK + 15.8), 0.5, 0.3, LAMP);
}

/** A rope that sags a little between ship and shore. */
function rope(p, to, ship, u, v, x, z, y) {
  const [ax, az] = inShip(ship, (u * ship.size[0]) / 2, (v * ship.size[1]) / 2), N = 5, sag = Math.hypot(x - ax, z - az) * 0.04;
  const at = (k) => { const t = k / N; return to(ax + (x - ax) * t, HIGH + (y + 0.4 - HIGH) * t - 4 * sag * t * (1 - t), az + (z - az) * t); };
  for (let k = 0; k < N; k++) p.limb(at(k), at(k + 1), 0.05, 0.05, ROPE, 3);
}

/** The orange boat of the men who make ships fast, 10 m long. */
function boat(p, to) {
  const at = (u, v, y) => { const [x, z] = inShip(BOAT, u, v); return to(x, y, z); }, y = to(0, 0, 0)[1], hull = paint('#cf5f2a', 'smooth');
  p.prism([[-5, -1.6], [2.6, -1.6], [5, 0], [2.6, 1.6], [-5, 1.6]].map(([u, v]) => { const q = at(u, v, 0); return [q[0], q[2]]; }), y - 0.3, y + 1, hull, hull);
  beam(p, at(-1.6, 0, 1), at(1.4, 0, 1), 2.2, 1.9, WHITE); beam(p, at(0.6, 0, 1.8), at(1.46, 0, 1.8), 2.24, 0.7, DARK);
}
