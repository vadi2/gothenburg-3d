// The sewage works of Rya beyond the western edge of the map: its open basins of concrete, the digesters with their stair tower, tanks, and what stands on the roofs.
// Outlines and heights are surveyed, the walls, walkways and water in the basins traced on the city's aerial photo of 2025 (CC0); docs/reference/rya.md. The houses are in src/buildings/districts/rya-sewage.js.
import { paint } from '../core/landmark-kit.js';
import { houseAt } from '../buildings/districts/settle.js';
import { beam, mix, worksBeyond } from '../landmarks/works-beyond.js';

const CONCRETE = paint('#a8a59c', 0), WALK = paint('#97999a', 0), LID = paint('#b9bab3', 0), STEEL = paint('#7b8386', 'smooth'), DARK = paint('#4a5054', 'smooth'), TIN = paint('#b9c0c2', 'smooth'), WHITE = paint('#e4e5e0', 'smooth'), BLUE = paint('#3f6f9c', 'smooth');
const MURK = paint('#35332a', 'smooth'), OLIVE = paint('#4f4d31', 'smooth'), SILT = paint('#3f3b30', 'smooth'), FOAM = paint('#6d6f6b', 0), DEEP = paint('#26241f', 'smooth'), RUST = paint('#7a6254', 0), PLATE = paint('#9b948a', 0), POND = paint('#262e28', 'smooth'), ARM = paint('#4b5752', 'smooth');

/**
 * Basins. `at`: the corner in the north-west (of the slanting one in the north), x and z; `u`: the way along from there, to the east; `deep` goes to the right of that; long and deep in m; `rim`: how high its edge lies above the sea, m, 1.7 less than in the survey, as the ground does here. The water lies `low` m under the rim.
 * `pools`: [from, to along; from, to across; how many side by side and one behind the other; colour of the water]: a thin wall between two, a walkway round all of them.
 */
const BASINS = [
  { at: [-4705.6, 997.7], u: [0.9966, 0.0826], long: 107.5, deep: 134.5, rim: 10.4, low: 1, pools: [
    ...[[1.5, 34.4], [36.6, 69.8], [72, 104.5]].flatMap(([a, b]) => [[a, b, 6, 27, 4, 1, MURK], [a, b, 28.5, 61.5, 4, 1, MURK], [a, b, 75.5, 107.5, 4, 1, MURK], [a, b, 109, 129, 4, 1, MURK]]), [1.5, 104.5, 63.5, 67.5, 1, 1, MURK], [1.5, 104.5, 69, 73.5, 1, 1, MURK]] },
  { at: [-4601.4, 1011], u: [0.9966, 0.0826], long: 27.6, deep: 59, rim: 12.4, low: 1.6, pools: [1.5, 7.9, 14.3, 20.7].flatMap((a) => [[a, a + 2.1, 2, 56, 1, 5, PLATE], [a + 2.5, a + 4.9, 2, 56, 1, 5, RUST]]) }, // machinery in pairs, pale plates and rusty ones
  { at: [-4573.7, 1008.4], u: [0.9966, 0.0826], long: 98, deep: 74.5, rim: 12.2, low: 1.2, pools: [
    [1, 18, 4, 37, 3, 6, DEEP], [19.5, 31, 4, 37, 2, 6, DEEP], [1, 18, 41, 57, 3, 3, DEEP], [19.5, 31, 41, 57, 2, 3, DEEP], [33, 45, 5, 37, 1, 1, FOAM], [33, 45, 40.5, 57, 1, 1, FOAM],
    ...[[4, 15], [16.5, 26], [27.5, 37], [44, 57]].map(([a, b]) => [47, 82, a, b, 4, 1, SILT]), [84, 95.5, 4, 37, 1, 1, FOAM], [84, 95.5, 41, 57, 1, 1, FOAM], [1, 44, 61.5, 69.5, 1, 1, FOAM]] },
  { at: [-4476, 1016.4], u: [0.9966, 0.0826], long: 51.2, deep: 68, rim: 13.7, low: 1, discs: 8.6, pools: [[2, 22, 2, 62, 1, 3, POND], [27, 48.5, 2, 62, 1, 3, POND]] },
  { at: [-4377, 1101], u: [0.7888, 0.6147], long: 62, deep: 111, rim: 9.4, low: 1, pools: [[2, 17.5, 3, 97.5, 1, 10, OLIVE], [20, 58.5, 3, 107, 4, 11, OLIVE]] },
  { at: [-4606.9, 1078.2], u: [0.9966, 0.0826], long: 28, deep: 62, rim: 10, pools: [] }, // under a lid of concrete
];
/** x, z, radius, height of the wall and of the top, m, the wall's colour. */
const ROUND = [[-4513.5, 1231.9, 12.4, 24.5, 26.5, WHITE], [-4485.2, 1234.2, 12.4, 24.5, 26.5, WHITE], [-4487.2, 1209, 9.5, 14.6, 16, TIN], [-4540.2, 1237.8, 5.5, 10.4, 11.6, paint('#9fb7a2', 'smooth')]];
const TOWER = { at: [-4499.1, 1230.5], half: [2.9, 2], high: 30.6 }; // stairs and lift between the two digesters

const BRIDGE = [-4510.2, 1153.1]; // the middle of the house across the street
const COOLER = { at: [-4315.45, 1109.4], u: [0.802, 0.597], high: 7.9 }; // six fans on the roof of the plant by the workshops

export default {
  name: 'rya-sewage',
  order: 13, // as rya-harbour.js
  async init(ctx) {
    if (!ctx.outskirtsComing) return;
    const { buildings } = await ctx.load('buildings');
    const over = buildings.find((b) => b.mh && houseAt([BRIDGE], b.r[0])), ring = over && Array.from({ length: over.r[0].length / 2 }, (_, i) => [over.r[0][2 * i] / 10, -over.r[0][2 * i + 1] / 10]);
    if (over) ctx.addPassRule((x, z, c) => c.data === over); // passages.js opens houses only over streets inside the old edge
    return worksBeyond(ctx, 'rya-sewage', {
      at: [-4540, 1110],
      stand(solid, circle) {
        for (const basin of BASINS) solid(cornersOf(basin).flat(), 4);
        for (const [x, z, r, high] of ROUND) solid([...circle(x, z, r, 24)], high);
        const { at: [x, z], half: [w, d], high } = TOWER;
        solid([x - w, z - d, x + w, z - d, x + w, z + d, x - w, z + d], high);
      },
      draw(p, to, ground) { for (const basin of BASINS) pools(p, to, ground, basin); round(p, to, ground); fans(p, to, ground);
        if (over) { // its underside: the walls of extrude.js begin above the highest corner
          const y = to(0, Math.max(...ring.map(([x, z]) => ground(x, z))) + over.mh / 10, 0)[1];
          p.prism(ring.map(([x, z]) => { const [a, , b] = to(x, 0, z); return [a, b]; }), y - 0.05, y + 0.25, LID, LID);
        }
      },
      fine(p, to) { for (const basin of BASINS) railings(p, to, basin); },
    });
  },
};

const spotOf = ({ at: [x, z], u: [a, b] }) => (s, t) => [x + a * s - b * t, z + b * s + a * t];
const cornersOf = (basin) => { const spot = spotOf(basin); return [spot(0, 0), spot(basin.long, 0), spot(basin.long, basin.deep), spot(0, basin.deep)]; };

function pools(p, to, ground, basin) {
  const { long, deep, rim, low, discs } = basin, foot = Math.min(...cornersOf(basin).map(([x, z]) => ground(x, z))) - 3, spot = spotOf(basin), at = (s, t, y) => { const [x, z] = spot(s, t); return to(x, y, z); };
  /** From s0 to s1 along and t0 to t1 across. */
  const slab = (s0, s1, t0, t1, y0, y1, side, top = side) => p.prism([[s0, t0], [s1, t0], [s1, t1], [s0, t1]].map(([s, t]) => { const [x, , z] = at(s, t, 0); return [x, z]; }), to(0, y0, 0)[1], to(0, y1, 0)[1], side, top);
  // The water is the top of one block for each pool; walkways fill what lies between the pools, in strips from edge to edge
  const across = [...new Set(basin.pools.flatMap(([, , t0, t1]) => [t0, t1]))].sort((a, b) => a - b), rows = [0, ...across, deep];
  for (let i = 1; i < rows.length; i++) {
    const [t0, t1] = [rows[i - 1], rows[i]], open = basin.pools.filter(([, , a, b]) => a <= t0 && b >= t1).map(([a, b]) => [a, b]).sort((a, b) => a[0] - b[0]);
    let s = 0;
    for (const [a, b] of [...open, [long, long]]) { if (a > s) slab(s, a, t0, t1, foot, rim, CONCRETE, WALK); s = b; }
  }
  for (const [s0, s1, t0, t1, n, m, water] of basin.pools) {
    slab(s0, s1, t0, t1, foot, rim - low, water);
    for (let i = 1; i < n; i++) { const s = s0 + ((s1 - s0) * i) / n; slab(s - 0.2, s + 0.2, t0, t1, rim - low - 0.1, rim - 0.05, CONCRETE); }
    for (let j = 1; j < m; j++) { const t = t0 + ((t1 - t0) * j) / m, w = m > 6 && j % 2 ? 0.6 : 0.2; slab(s0, s1, t - w, t + w, rim - low - 0.1, rim - 0.03, CONCRETE, WALK); }
    if (!discs) continue; // else arms with cloth filters that turn round a hub
    for (let j = 0; j < m; j++) {
      const s = (s0 + s1) / 2, t = t0 + ((t1 - t0) * (j + 0.5)) / m, y = rim - low + 0.25;
      p.cyl(1.1, 1.1, 1.2, 12, LID, ...at(s, t, y + 0.3));
      for (let k = 0; k < 12; k++) { const a = (k / 12) * 2 * Math.PI; p.limb(at(s + Math.cos(a), t + Math.sin(a), y), at(s + Math.cos(a) * discs, t + Math.sin(a) * discs, y), 0.35, 0.5, ARM, 5); }
    }
  }
}

/** Handrails along the outer edge and beside the wider walkways. */
function railings(p, to, basin) {
  const { long, deep, rim: y } = basin, spot = spotOf(basin);
  const rail = (s0, t0, s1, t1) => {
    const n = Math.max(1, Math.round(Math.hypot(s1 - s0, t1 - t0) / 2.5)), at = (i, up) => { const [x, z] = spot(...mix([s0, t0], [s1, t1], i / n)); return to(x, y + up, z); };
    for (const up of [0.55, 1.1]) p.limb(at(0, up), at(n, up), 0.03, 0.03, STEEL, 3);
    for (let i = 0; i <= n; i++) p.limb(at(i, -0.05), at(i, 1.1), 0.03, 0.03, STEEL, 3);
  };
  const e = 0.15;
  rail(e, e, long - e, e); rail(long - e, e, long - e, deep - e); rail(long - e, deep - e, e, deep - e); rail(e, deep - e, e, e);
  for (const [s0, s1, t0, t1] of basin.pools) { rail(s0 - e, t0 - e, s1 + e, t0 - e); rail(s0 - e, t1 + e, s1 + e, t1 + e); }
}

function fans(p, to, ground) {
  const spot = spotOf(COOLER), y = ground(...COOLER.at) + COOLER.high;
  for (const s of [-4.4, 0, 4.4]) for (const t of [-1.7, 1.7]) { const [x, z] = spot(s, t); p.cyl(1.3, 1.3, 1, 14, TIN, ...to(x, y, z)); p.cyl(1.1, 1.1, 0.04, 14, DARK, ...to(x, y + 0.52, z)); }
}

function round(p, to, ground) {
  for (const [x, z, r, wall, top, hex] of ROUND) {
    const foot = to(x, ground(x, z), z);
    p.lathe([[r, -2], [r, wall]], 40, hex, ...foot);
    p.lathe([[r + 0.15, wall - 0.4], [r + 0.15, wall], [1.6, top], [0, top]], 40, hex, ...foot);
    if (hex !== WHITE) continue;
    p.lathe([[r + 0.06, wall - 3.4], [r + 0.06, wall - 1.6]], 40, BLUE, ...foot);
    p.cyl(1.7, 1.7, 1.6, 14, TIN, ...to(x, ground(x, z) + top + 0.6, z));
  }
  const { at: [x, z], half: [w, d], high } = TOWER, y = ground(x, z), box = (h0, h1, more, hex) => beam(p, to(x - w - more, y + h0, z), to(x + w + more, y + h0, z), (d + more) * 2, h1 - h0, hex);
  box(-1, high, 0, LID); box(high, high + 0.4, 0.15, DARK);
  const [a, b] = ROUND; // gangways from the tower to both roofs
  for (const [cx, cz, r] of [a, b]) { const l = Math.hypot(cx - x, cz - z), way = [(cx - x) / l, (cz - z) / l]; beam(p, to(x + way[0] * (w - 0.5), y + 25.6, z + way[1] * (w - 0.5)), to(cx - way[0] * 1.5, y + 26.6, cz - way[1] * 1.5), 1.2, 0.3, STEEL); }
}
