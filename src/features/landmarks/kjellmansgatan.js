// The two blocks of flats of the early 2020s on the rock behind Sjömanshuset, on Kjellmansgatan, and the garage between them with a terrace on top.
// Outlines, eaves, porches and the place, width and depth of every stack of balconies: the city's survey. Sand-coloured walls under a top floor
// of black sheet, windows with two lights in dark frames, pale balconies with thin rails: the architects' drawing on the page of Stigbergsliden 12
// (sverigehuset.se). Guesses: where the windows stand between the balconies, all of the side towards the street, the garage's walls and gate.
import { pointInRing } from '../../core/geo.js';
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, at } from './facade.js';
import { edge } from './linne-row.js';

const flat = (hex) => paint(hex, 0);
const SAND = paint('#d8cab0', 'plaster'), SHEET = flat('#303136'), FRAME = flat('#26272b'), PALE = flat('#d9c8aa'), ROOF = paint('#5a5e62', 'roofing'), PLANT = flat('#8d9091'), CONCRETE = flat('#a5a29a'), BOARDS = paint('#8a5a40', 'wood');
const STOREY = 2.9, TOP = 8 * STOREY, EAVES = 9 * STOREY; // y = 0 is eight floors below the foot of the black one

// Rings from the western corner along the street, seen from outside left to right. Balconies: both ends on the wall of what the survey calls canopies.
const WEST = {
  o: [-1770, 920], sea: 18.4,
  ring: [[-1788.5, 908.1], [-1770.1, 923.6], [-1759.5, 945], [-1747.8, 939.2], [-1750.4, 933.8], [-1749.2, 933.3], [-1755.3, 921], [-1756.5, 921.6], [-1759.6, 915.3], [-1765, 910.8], [-1764.1, 909.7], [-1774.6, 901], [-1775.4, 902], [-1780.2, 898]],
  street: [[-1786.8, 909.6, -1783.9, 912], [-1775.1, 919.5, -1772.2, 921.9], [-1769, 926.1, -1767.3, 929.5], [-1761.5, 941.1, -1759.9, 944.5]],
  rock: [[-1784.8, 899.9, -1787.6, 903.2], [-1778.5, 899.4, -1775.4, 902], [-1774.2, 901.2, -1770.9, 904.1], [-1767.7, 906.7, -1764.5, 909.4], [-1765, 910.8, -1761.7, 913.5], [-1758.5, 917.6, -1756.5, 921.6], [-1755.1, 921.4, -1753.1, 925.3], [-1751.4, 928.9, -1749.4, 932.8], [-1750.4, 933.8, -1748.6, 937.5]],
  porches: [[[-1781.4, 914.2], [-1782.5, 915.5], [-1776.9, 920.3], [-1775.8, 918.9]], [[-1766.9, 930.3], [-1768.4, 931], [-1765.1, 937.6], [-1763.7, 936.8]]], porch: 35.5, plant: [[-1764.9, 919.5], [-1776, 911.5]],
};
const EAST = {
  o: [-1728, 966], sea: 21.1,
  ring: [[-1751.3, 955.9], [-1732.9, 972.5], [-1711.5, 985.2], [-1704.8, 973.9], [-1710.1, 970.8], [-1709.4, 969.6], [-1721.1, 962.7], [-1721.8, 963.8], [-1725.1, 961.9], [-1727.9, 959.3], [-1727, 958.4], [-1737.1, 949.2], [-1738, 950.2], [-1742.5, 946.2]],
  street: [[-1750.8, 956.4, -1748.1, 958.9], [-1738.1, 968, -1735.3, 970.5], [-1730.2, 974.2, -1727, 976.1], [-1716.8, 982.2, -1713.5, 984.2]],
  rock: [[-1741, 947.5, -1738, 950.1], [-1736.7, 949.3, -1733.5, 952.3], [-1730.6, 954.9, -1727, 958.4], [-1727.9, 959.3, -1725.1, 961.9], [-1720.5, 962.4, -1716.9, 965.2], [-1713.6, 967.1, -1709.8, 969.4], [-1710, 970.8, -1706.5, 972.9]],
  porches: [[[-1744.5, 962.1], [-1745.7, 963.4], [-1740.3, 968.4], [-1739.1, 967.1]], [[-1725.8, 976.9], [-1726.6, 978.3], [-1720.4, 982], [-1719.5, 980.6]]], porch: 36.3, plant: [[-1729, 967.2], [-1718, 973]],
};
const GARAGE = { o: [-1752, 948], sea: 33.2, ring: [[-1756.4, 943.5], [-1749, 953.3], [-1743.3, 947], [-1748.8, 939.7]], stair: [[-1758.4, 946.8], [-1752.6, 954.5], [-1749.8, 952.3], [-1755.5, 944.6]] };

const local = ({ o }, ring) => ring.map(([x, z]) => [x - o[0], z - o[1]]);
const house = (name, H, at) => ({ name, at, origin: H.o, heading: 0, door: [0, 0], sea: H.sea, fine: true, solids: [H.ring, ...H.porches].map((r) => local(H, r)), tall: EAVES, build: (p, f, drop) => flats(p, f, drop, H) });

export default [
  house('Kjellmansgatan, west', WEST, [-1770, 914]),
  house('Kjellmansgatan, east', EAST, [-1728, 966]),
  { name: 'Kjellmansgatan, garage', at: [-1754, 949.4], origin: GARAGE.o, heading: 0, door: [0, 0], sea: GARAGE.sea, fine: true, solids: [GARAGE.ring, GARAGE.stair].map((r) => local(GARAGE, r)), tall: 3, build: garage },
];

const sides = (ring) => ring.map((a, i) => edge(a, ring[(i + 1) % ring.length]));
const upright = (f, w, y0, y1, hex) => f.quad(hex, [w.a[0], y0, w.a[1]], [w.b[0], y0, w.b[1]], [w.b[0], y1, w.b[1]], [w.a[0], y1, w.a[1]], [w.n[0], 0, w.n[1]]);
const roof = (p, ring, y, hex) => p.prism(ring, y - 0.05, y, hex, hex);
/** The ring moved in by `d` metres. */
const inner = (walls, d) => walls.map((w, i) => {
  const v = walls.at(i - 1), k = 1 + v.n[0] * w.n[0] + v.n[1] * w.n[1];
  return [w.a[0] - (d * (v.n[0] + w.n[0])) / k, w.a[1] - (d * (v.n[1] + w.n[1])) / k];
});
/** The highest ground in front of `wide` metres of a wall, up to `out` metres away. */
export const highest = (p, w, t, wide, out) => Math.max(...[-0.5, -0.25, 0, 0.25, 0.5].flatMap((q) => [0.1, out / 2, out].map((o) => p.ground(...at(w, t + q * wide, o)))));
const along = (w, [x, z]) => ((x - w.a[0]) * (w.b[0] - w.a[0]) + (z - w.a[1]) * (w.b[1] - w.a[1])) / w.len;
/** A pale slab with thin dark rails round its three open sides. */
export function balcony(f, w, t, y, wide, deep, slab) {
  f.fine.block(...at(w, t), ...w.n, wide, y - 0.2, y, deep, slab);
  for (const [up, thick] of [[0.35, 0.02], [0.7, 0.02], [1.06, 0.04]]) {
    f.fine.block(...at(w, t, deep - 0.06), ...w.n, wide - 0.04, y + up, y + up + thick, 0.03, FRAME);
    for (const s of [-1, 1]) f.fine.block(...at(w, t + s * (wide / 2 - 0.04)), ...w.n, 0.03, y + up, y + up + thick, deep - 0.05, FRAME);
  }
  for (let i = 0; i <= 4; i++) f.fine.block(...at(w, t + (i / 4 - 0.5) * (wide - 0.08), deep - 0.06), ...w.n, 0.03, y, y + 1.06, 0.03, FRAME);
}

function flats(p, f, drop0, H) {
  const ring = local(H, H.ring), walls = sides(ring), black = sides(inner(walls, 0.3));
  const drop = drop0 + 1, lid = H.porch - H.sea; // a metre deeper: the map's outline, which `drop0` is measured on, is smaller
  // What stands against the walls and hides or cuts their windows: the porches, reaching a little into the house, and the garage.
  const porches = H.porches.map((r) => { const [a, b, c, d] = local(H, r), n = edge(b, c).n; return [[a[0] - 0.4 * n[0], a[1] - 0.4 * n[1]], b, c, [d[0] - 0.4 * n[0], d[1] - 0.4 * n[1]]]; });
  const against = [...porches.map((r) => [r, lid]), [local(H, GARAGE.ring), GARAGE.sea - H.sea], [local(H, GARAGE.stair), GARAGE.sea + 2.6 - H.sea]].map(([r, top]) => [r.flat(), top]);
  let count = 0;
  const pane = (w, t, y, wide, tall) => {
    if (y < highest(p, w, t, wide, 0.8) || against.some(([r, top]) => y < top && [-0.5, 0, 0.5].some((q) => pointInRing(...at(w, t + q * wide, 0.2), r)))) return;
    f.window(...at(w, t), ...w.n, y, wide, tall, { frame: FRAME, fw: 0.05, out: 0.02, bars: [1, 0], depth: 0.14, glass: count++ % 4 ? UNLIT : ROOM });
  };
  for (const w of walls) {
    upright(f, w, -drop, TOP, SAND);
    f.block(...at(w, w.len / 2, -0.32), ...w.n, w.len, TOP - 0.06, TOP + 0.05, 0.38, SHEET);
  }
  roof(p, ring, TOP + 0.04, SHEET); // closes the ledge where walls meet in an inward corner
  for (const w of black) { upright(f, w, TOP, EAVES, SHEET); f.block(...at(w, w.len / 2), ...w.n, w.len + 0.06, EAVES - 0.1, EAVES + 0.15, 0.06, SHEET); }

  // Balconies on the wall they lie nearest to, with a door behind each; the street's have a canopy over the top one.
  const hung = walls.map(() => []);
  for (const [list, roofed] of [[H.street, true], [H.rock, false]]) for (const [x0, z0, x1, z1] of list) {
    const m = [(x0 + x1) / 2 - H.o[0], (z0 + z1) / 2 - H.o[1]], wide = Math.hypot(x1 - x0, z1 - z0);
    const off = (w) => { const t = along(w, m); return t < 0 || t > w.len ? 99 : Math.abs((m[0] - w.a[0]) * w.n[0] + (m[1] - w.a[1]) * w.n[1]); };
    const i = walls.reduce((best, w, k) => (off(w) < off(walls[best]) ? k : best), 0), t = along(walls[i], m);
    const lowest = Math.max(1, Math.ceil((highest(p, walls[i], t, wide, 2) + 0.45) / STOREY)); // clear of the slope
    hung[i].push([t, wide, lowest]);
    for (let k = lowest; k <= 8; k++) balcony(f, walls[i], t, k * STOREY + 0.05, wide - 0.1, roofed ? 2.2 : 2, PALE);
    if (roofed) f.block(...at(walls[i], t, -0.3), ...walls[i].n, wide, EAVES - 0.4, EAVES - 0.18, 2.5, PALE);
  }
  walls.forEach((w, i) => {
    if (w.len < 3) return;
    const doors = hung[i], free = [];
    let from = 0; // the bare stretches between the balconies, each with its windows evenly spaced
    for (const [a, b] of [...doors.map(([t, wide]) => [t - wide / 2, t + wide / 2]).sort((q, r) => q[0] - r[0]), [w.len, w.len]]) {
      const n = Math.floor((a - from) / 2.1);
      for (let q = 0; q < n; q++) free.push(from + ((q + 0.5) / n) * (a - from));
      from = Math.max(from, b);
    }
    for (let k = 0; k < 9; k++) {
      const y = k * STOREY, put = (t, ...o) => (k === 8 ? pane(black[i], along(black[i], at(w, t)), ...o) : pane(w, t, ...o));
      for (const [t, wide, lowest] of doors) {
        const door = k >= lowest || y < highest(p, w, t, wide, 0.8) + 0.6; // onto the balcony or the ground, else a window
        for (const s of [-1, 1]) put(t + (s * wide) / 4, y + (door ? 0.08 : 0.75), s < 0 ? 0.9 : 1.5, door ? 2.2 : 1.45);
      }
      for (const t of free) put(t, y + 0.75, 1.3, 1.45);
    }
  });

  // Porches of one floor on the street, with a pale canopy over a glazed door.
  for (const box of porches) {
    const front = edge(box[1], box[2]);
    for (const w of [edge(box[0], box[1]), front, edge(box[2], box[3])]) upright(f, w, -drop, lid, SAND);
    roof(p, box, lid, ROOF);
    f.block(...at(front, front.len / 2), ...front.n, front.len - 0.6, lid - 0.2, lid, 1.2, PALE);
    for (const t of [front.len / 2 - 1.7, front.len / 2 + 1.7]) f.window(...at(front, t), ...front.n, p.ground(...at(front, t, 0.8)) + 0.05, 1.9, 2.3, { frame: FRAME, fw: 0.06, out: 0.03, bars: [1, 0], glass: ROOM, depth: 0.2 });
  }
  roof(p, black.map((w) => w.a), EAVES + 0.1, ROOF);
  for (const [x, z] of local(H, H.plant)) p.box(2.2, 1.1, 1.8, PLANT, x, EAVES + 0.6, z);
}

/** A deck of boards over the cars, one to two metres above the street, and a taller part on its street side. */
function garage(p, f) {
  const drop = 14; // the rock falls away behind it, further than the map's small outline tells
  const deck = local(GARAGE, GARAGE.ring), stair = local(GARAGE, GARAGE.stair);
  for (const w of sides(deck)) { upright(f, w, -drop, 0, CONCRETE); for (const y of [0.35, 0.7, 1.05]) f.fine.block(...at(w, w.len / 2, -0.1), ...w.n, w.len, y, y + 0.03, 0.03, FRAME); }
  roof(p, deck, 0, BOARDS);
  for (const w of sides(stair)) upright(f, w, -drop, 2.6, SAND);
  roof(p, stair, 2.6, ROOF);
  const front = edge(stair[0], stair[1]); // the cars' gate, on the street
  f.window(...at(front, front.len / 2), ...front.n, p.ground(...at(front, front.len / 2, 0.8)) + 0.03, 4.6, 2.5, { frame: FRAME, fw: 0.08, out: 0.03, bars: [0, 4], glass: SHEET, bar: FRAME, depth: 0.25 });
}
