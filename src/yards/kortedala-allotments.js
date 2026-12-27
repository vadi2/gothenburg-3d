// The allotment garden in the wood east of Kortedala (T68), beyond the edge of the map: x 4170 to 4285, z -4712 to -4540. Rows of plots on both sides of a long path, a smaller field south of its car park;
// the huts round them are houses (districts/kortedala.js). Rows, paths and the car park are traced off the city's aerial photo of 2025, to about a metre; how wide each plot is and what grows on it is invented,
// always the same, as in allotments.js, whose beds, greenhouses and tool sheds these are. gardens.js draws them, far-yards.js the asphalt and the gravel.
import { pointInRing } from '../core/geo.js';
import { PLOT_ROWS as JARNBROTT_ROWS } from './jarnbrott-allotments.js';
import { band } from './kortedala-torg.js';
import { openPoints } from './plot-ground.js';

const DEEP = 8.2, WIDTH = 11, AISLE = 1.1; // m: a plot from path to path, how wide one is at most, between two
/** Rows of plots: the middle of the western and of the eastern end. The long path runs between those of the first two lists. */
export const PLOT_ROWS = [
  [[4198.6, -4701.6], [4230.6, -4700.8]], [[4199.5, -4693.4], [4230.8, -4692.6]], [[4201.6, -4683], [4231.2, -4681.2]], [[4203, -4672], [4231.6, -4670.4]], [[4203.8, -4661.2], [4231.8, -4660.2]], [[4206.6, -4651], [4232.2, -4651]],
  [[4207.4, -4639.6], [4232.8, -4639.8]], [[4211.8, -4627.8], [4233, -4628]], [[4212.6, -4616.2], [4233.6, -4616.2]], [[4212.6, -4607.2], [4234.2, -4607]],
  [[4233.8, -4701.6], [4242.6, -4701.6]], [[4254.6, -4695], [4274, -4691.4]], [[4234, -4692.4], [4252, -4690.8]], [[4234, -4681.6], [4274, -4679.8]], [[4234.4, -4671], [4273.4, -4670.8]], [[4234.8, -4660.8], [4272.8, -4660.6]], [[4235, -4650.8], [4271.2, -4650.2]],
  [[4235.6, -4639.6], [4266.8, -4639.4]], [[4236, -4627.8], [4266.6, -4628]], [[4236.2, -4615.6], [4266, -4615]], [[4236.4, -4606.8], [4265.4, -4607]],
  [[4227.4, -4597.2], [4234.4, -4597]], [[4237.4, -4596], [4263.6, -4594.8]], [[4227.6, -4586.6], [4234.6, -4586.4]], [[4237.4, -4586.4], [4258, -4586]],
  [[4180, -4572.4], [4196.8, -4572.8]], [[4180, -4563], [4197.8, -4563]], [[4175.6, -4552.6], [4198.8, -4552.4]], [[4175.6, -4543.2], [4199.6, -4543]],
  [[4199.2, -4573.2], [4208.6, -4573]], [[4200, -4562.8], [4209, -4562.4]], [[4201, -4551.4], [4209.4, -4551.4]], [[4202, -4542.6], [4209.4, -4542.6]],
];
/** Asphalt, as YARDS in far-yards-plan.js: the road from the long car park west of the wood, the way down to the garden's own, and that. */
export const GARDEN_YARDS = [
  [band([[4136, -4629], [4143, -4660], [4149, -4677], [4163, -4691], [4178, -4698], [4187, -4708], [4195, -4722]], 7)],
  [[[4199, -4722], [4195, -4700], [4192, -4686], [4188.4, -4650], [4187.4, -4613], [4191, -4600.5], [4203.4, -4597.6], [4206.8, -4594.6], [4206.4, -4583], [4197, -4580.4], [4176, -4583.4], [4179.4, -4593], [4183.8, -4604], [4184, -4650], [4188, -4686], [4191.4, -4700], [4193, -4712]]],
];
/** The paths through both fields: rings of gravel, as GRAVEL in kviberg-yards.js. */
export const GARDEN_GRAVEL = [
  [[4231.4, -4706.6], [4233, -4706.6], [4236.6, -4582], [4235, -4582]],
  [[4196.6, -4581], [4198.6, -4581], [4202, -4538.4], [4200, -4538.4]],
];
/** Where no tree stands: both fields with their huts. */
export const FIELDS = [
  [[4196, -4722], [4240, -4724], [4270, -4722], [4284, -4690], [4283, -4640], [4276, -4577], [4226, -4578], [4210, -4604], [4192, -4612], [4192, -4680]],
  [[4163, -4568], [4178, -4582], [4226, -4600], [4224, -4550], [4213, -4538], [4172, -4538], [4163, -4550]],
];
/** Four cars, where four stood. */
export const GARDEN_ROWS = [[4203.4, -4592.2, 4203.4, -4589.2, 2, 0, 100], [4182.6, -4588.4, 4185.6, -4588, 2, 80, 100]];

const BED = [1.5, 0.65]; // m, half its length and width: crop-models.js
/** The ground of a row of allotments, [[x, z], …]: its line runs through the middle of the plots. */
export const plotRing = ([[ax, az], [bx, bz]]) => {
  const k = DEEP / 2 / Math.hypot(bx - ax, bz - az), nx = (az - bz) * k, nz = (bx - ax) * k;
  return [[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]];
};
const luckOf = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const EXTRAS = [['greenhouse', 0.28], ['shed', 0.2], ['collars', 0.25], ['table', 0.15]]; // one of them, or none, at the end of a plot
const SHIFT = 1.1; // m the collars, 3.3 m long, may stand from the middle: beside the compost and the barrel
const gravel = GARDEN_GRAVEL.map((ring) => Float64Array.from(ring.flat()));

/** The allotments of Kortedala and of Järnbrott, or other `rows`: puts the beds and what stands beside them into the lists of gardens.js. `far` tells it that they stand beyond the city's own terrain. Returns the ground of the plots, for plotGround. */
export function placeFarAllotments(things, rows = [...PLOT_ROWS, ...JARNBROTT_ROWS]) {
  const plots = [];
  for (const [[x0, z0], [x1, z1]] of rows) {
    const long = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(long / WIDTH)), dx = (x1 - x0) / long, dz = (z1 - z0) / long, rot = Math.atan2(-dz, dx), each = long / n;
    for (let i = 0; i < n; i++) {
      const mid = (i + 0.5) * each, x = x0 + dx * mid, z = z0 + dz * mid, half = (each - AISLE) / 2, taste = luckOf(x, z, 1), dug = taste < 0.35, sort = luckOf(x, z, 2);
      const at = (u, w) => [x + dx * u - dz * w, z + dz * u + dx * w];
      const put = (kind, u, w, turn = 0) => { const [px, pz] = at(u, w); things[kind].push({ x: px, z: pz, rot: rot + turn, luck: luckOf(px, pz, 3), up: 0, far: true }); };
      let pick = luckOf(x, z, 4), from = -half; // what stands at the western end takes its 3 m, and the beds begin beside it
      const extra = half > 3.4 && EXTRAS.find(([, share]) => (pick -= share) < 0)?.[0];
      if (extra) {
        const aside = luckOf(x, z, 5) * 3 - 1.5;
        put(extra, from + 1.3, extra === 'collars' ? Math.max(-SHIFT, Math.min(SHIFT, aside)) : aside, extra === 'shed' ? -Math.PI / 2 : extra === 'collars' ? Math.PI / 2 : 0);
        if (luckOf(x, z, 6) < 0.6) put('compost', from + 0.8, DEEP / 2 - 0.8);
        if (luckOf(x, z, 7) < 0.6) put('barrel', from + 0.6, 0.6 - DEEP / 2);
        from += 2.9;
      }
      const columns = Math.floor((half - from) / 3.3), gap = dug ? 1.34 : 1.62, lines = Math.floor(DEEP / gap);
      for (let c = 0; c < columns; c++) for (let k = 0; k < lines; k++) {
        const u = from + ((half - from) * (c + 0.5)) / columns, w = (k - (lines - 1) / 2) * gap, luck = luckOf(x + u, z + w, 8);
        if (luck < (dug ? 0.12 : taste > 0.85 ? 0.7 : 0.25)) continue;
        const crop = dug ? (sort * 7 + (k >> 1) * 0.37) % 1 : (luck * 13) % 1;
        put(crop < 0.12 ? 'beans' : crop < 0.45 ? 'potatoes' : crop < 0.78 ? 'greens' : 'blooms', u, w);
      }
      const plot = { x, z, rot, a: half, b: DEEP / 2, luck: luckOf(x, z, 9), dug };
      plot.open = openPoints(plot, (px, pz) => !gravel.some((ring) => pointInRing(px, pz, ring)));
      plots.push(plot);
    }
  }
  return plots;
}
