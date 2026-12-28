// What stands on the roofs of Fjällbo's blocks and of the school with the red roof in Utby: `b.tops`, see slope-works.js. Read off the city's aerial photo of 2025; how far the chimneys rise is a guess.
import { houseAt } from './settle.js';

const SHEET = '#a78e81', GREY = '#b5aca6', RED = '#8c3b35', PALE = '#b9bebb', FLUE = '#8d8f90';
const row = (x, zs) => zs.flatMap((z) => [x, z]);
/** The old blocks, ridge north to south: small dormers `west` and `east` of the ridge, chimneys on it. Each list: x, then the z of all. */
const old = (west, east, flues, col = SHEET) => [
  ...[west, east].map(([x, ...zs]) => ({ kind: 'box', col, w: 1.9, d: 2.4, at: row(x, zs) })),
  { kind: 'stack', w: 0.8, d: 0.8, up: 0.9, col: '#c4a698', at: row(flues[0], flues.slice(1)) }];

const FLOOR = 1.3; // m, depth of a roof terrace
/** Between two z; `x0` and `x1`: its western and eastern edge. */
const between = (x0, x1, [z0, z1]) => ({ w: +(z1 - z0).toFixed(1), at: [(x0 + x1) / 2, (z0 + z1) / 2] });
/**
 * One stairwell of the new blocks, ridge at `x`: two long dormers in the west; in the east two terraces, each before such a dormer, and a small dormer by the eaves; a roof window over the stairs.
 * All of them [z0, z1], the window its z.
 */
const stair = (x, west, east, small, window) => [
  ...west.map((z) => ({ kind: 'box', col: PALE, d: 1.8, ...between(x - 4.7, x - 2.9, z) })),
  ...east.map((z) => ({ kind: 'terrace', col: PALE, cheek: PALE, d: FLOOR, over: 2.3, ...between(x + 4.3, x + 4.3 + FLOOR, z) })),
  { kind: 'box', col: PALE, d: 2.7, ...between(x + 3.3, x + 6, small) },
  { kind: 'pane', w: 2.2, d: 2.2, at: [x - 1.7, window] }];

// The middle of the house (x, z), then its list.
const TOPS = [
  [5570.9, -3905.2, old([5567.1, -3925.4, -3915.3, -3905.8, -3896.4, -3886.3], [5574.3, -3915.4, -3906.1, -3896.6], [5570.7, -3917.9, -3910.8, -3894.6, -3887.5])],
  [5611.8, -3895.4, [...old([5607.8, -3917.8, -3907.5, -3896.1, -3885, -3874.8], [5616, -3908.9, -3900.5], [5612.2, -3915, -3903.1, -3891, -3878.5]),
    { kind: 'box', col: RED, w: 1.9, d: 2.4, at: [5616, -3891.9, 5616, -3883.5] }]],
  [5654, -3890.9, old([5650.4, -3912.9, -3902.8, -3891.4, -3880.3, -3869.9], [5658.6, -3904.4, -3895.8, -3887.3, -3878.9], [5655.1, -3910.5, -3898, -3884.8, -3872.6])],
  [5702, -3884.1, old([5697.1, -3895.9, -3884.5, -3873.4], [5705, -3891.9, -3884.5, -3877.5], [5701.3, -3897.9, -3889.6, -3878.8, -3871.8])],
  [5744.6, -3880.2, old([5739.8, -3891.4, -3884.8, -3880.3, -3873.8, -3869.6], [5748.6, -3888.8, -3884.8, -3880.4, -3876.9, -3872.5], [5744.2, -3894.6, -3887, -3873.9, -3867.5])],
  [5744.1, -3821.6, old([5739.4, -3830.3, -3821.8, -3813.1], [5748.1, -3826.6, -3821.4, -3816.5], [5743.8, -3832.8, -3821.8, -3810.9])],
  [5569.8, -3824.6, old([5565.5, -3833.4, -3829.1, -3824.8, -3820.5, -3816.1], [5574.4, -3829.6, -3824.5, -3819.8], [5570, -3834.5, -3825.1, -3815.9])],
  [5530.1, -3913.3, old([5525.9, -3920.9, -3914.1, -3907.3], [5533.3, -3919.6, -3914.1, -3908.4], [5529.8, -3926.3, -3912.1, -3903.8], GREY)],
  [5600.8, -3731.6, old([5596.4, -3744.5, -3739, -3735.3, -3727.5, -3723.1, -3718.3], [5606, -3744.4, -3735.6, -3731.5, -3718.3], [5601, -3748, -3740.6, -3732.3, -3718.4])],
  [5683.9, -3729.4, old([5678.5, -3741, -3735.3, -3728.8, -3723.1, -3717], [5687.5, -3739.8, -3732.3, -3728.5, -3723.1, -3718.1], [5682.1, -3743.8, -3728.8, -3713.5])],
  [5519.2, -3960.9, stair(5519.2, [[-3973.5, -3966.6], [-3957.5, -3951.1]], [[-3973.4, -3965.9], [-3958.8, -3951.5]], [-3963.5, -3960.5], -3961.9)],
  [5528.4, -3875.5, stair(5528.3, [[-3883.4, -3879.9], [-3874.3, -3868.6]], [[-3885.9, -3879.7], [-3869.1, -3865.4]], [-3876.3, -3873.1], -3875.3)],
  [5537.6, -3844.2, stair(5537.5, [[-3852.1, -3848.6], [-3842.9, -3837.4]], [[-3854.5, -3848.1], [-3837.6, -3834]], [-3844.9, -3841.9], -3843.8)],
  // Two houses in halves that stand back from each other, each half with a ridge of its own
  [5545.9, -3805.8, stair(5545.9, [[-3813.1, -3807], [-3801.8, -3798.5]], [[-3815, -3809.3], [-3802.4, -3797]], [-3808.3, -3805.4], -3807.1)],
  [5551.4, -3785.1, stair(5551.3, [[-3795, -3786.8], [-3781.9, -3778.5]], [[-3795.6, -3789.4], [-3782.6, -3777.5]], [-3787.9, -3784.8], -3786.8)],
  [5560.1, -3749.4, stair(5560.1, [[-3759.8, -3753.4], [-3743.6, -3737.4]], [[-3760, -3752.9], [-3745.3, -3737.4]], [-3749.9, -3746.8], -3748.1)],
  [5566.5, -3720.1, stair(5566.5, [[-3731.9, -3724.1], [-3716.1, -3708.4]], [[-3731.5, -3723.5], [-3715.9, -3708.3]], [-3721.3, -3718.3], -3720)],
  // The school: a field of panels on two of its wings
  [5312.6, -3415.4, [{ kind: 'solar', w: 18, d: 4.9, at: [5317, -3421.8] }, { kind: 'solar', w: 14, d: 4, at: [5312.8, -3402.1] }, { kind: 'stack', w: 0.7, d: 0.7, up: 1.4, col: FLUE, at: [5303.7, -3417.6, 5305, -3415.2] }]],
  [5296.4, -3419.3, [{ kind: 'stack', w: 0.7, d: 0.7, up: 1.4, col: FLUE, at: [5291.2, -3417] }]],
];

/** Gives these houses what stands on their roofs, and no roof windows by lot. */
export function dressRoofs(buildings) {
  for (const b of buildings) {
    const tops = houseAt(TOPS, b.r[0])?.[2];
    if (tops) { b.tops = tops; b.panes = ''; }
  }
}
