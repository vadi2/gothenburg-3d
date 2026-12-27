// The riding ground at Helenedal by Boråsvägen, x 5543 to 5705, z 3765 to 3890 (T67): sand, pens for horses, the gravel round the stables, cars and trailers for horses, traced on the city's aerial
// photo of 2021 (CC0) to about half a metre. The fences: riding-pens.js. No source says how high the trailers are, nor which end the hinges are on; the asphalt of helenedal.js lies under the gravel.
export const COURTS = [
  ['#9b8f83', [[5546.9, 3786.9], [5583, 3793.5], [5603.8, 3797.2], [5601.9, 3816.7], [5543.6, 3805.3]]], // 58 by 19 m
  ['#7f7a70', [ // the pens, on both sides of a lane, up to the rock in the wood
    [5639, 3769], [5650, 3769.5], [5656, 3773], [5664, 3781], [5669, 3787], [5671, 3791.5], [5675, 3794], [5685, 3802.5], [5700.5, 3815], [5697.5, 3817.5], [5690, 3819.5], [5645, 3819], [5627, 3817.5],
    [5617.6, 3819.3], [5617.2, 3816.2], [5622.5, 3811.5], [5623, 3803], [5628, 3790], [5634, 3780]]],
  ['#7f7a70', [[5597, 3780], [5608, 3782], [5611, 3789.5], [5598, 3787.5]]], // one more north of the track
  ['#807c75', [ // round the stables, and for cars west of them
    [5590.3, 3822], [5594, 3820.5], [5600, 3822.8], [5616.9, 3834.7], [5616.4, 3831.3], [5619.4, 3831.1], [5622.3, 3836.4], [5626, 3837.6], [5631, 3837.4], [5633, 3835], [5640, 3831.5], [5645, 3829.6],
    [5670, 3827.6], [5679, 3828.2], [5688.5, 3834.5], [5689, 3838], [5687, 3848], [5684, 3851], [5684, 3857], [5680, 3861], [5673, 3871], [5667, 3879], [5663, 3886], [5660, 3888.8], [5640, 3890],
    [5626.8, 3890.2], [5623.8, 3876], [5623.4, 3873.4], [5621.4, 3873.5], [5620.9, 3861.4], [5617.9, 3856.2], [5600, 3857.2], [5590.8, 3850.2]]],
];

/** One car each: where, and a point ahead of it. */
export const KERBS = [
  [5594.6, 3825.8, 5594.9, 3824], [5603, 3830.2, 5604, 3828.4], [5605.9, 3832.2, 5606.9, 3830.4], [5608.5, 3834, 5609.5, 3832.2], [5611, 3835.3, 5612, 3833.5],
  [5593, 3846.5, 5593.3, 3844.6], [5604.9, 3853.2, 5604.7, 3855], [5610.3, 3853.2, 5610.1, 3855], [5613.3, 3853.2, 5613.1, 3855], [5626.7, 3872, 5626.6, 3870],
].map((at) => [...at, 1, 100]);

const TYRE = '#1f2021', FRAME = '#6d7276';
/** A trailer for two horses with its pole to the south, 3.6 m long without it. The dark box under it, the wheels and the foot of the pole stop a bike; what floats doesn't. */
const horseBox = (x, z, turn, colour) => {
  const a = ((turn - 90) * Math.PI) / 180;
  const part = (u, v, l, w, h, col, ...lift) => [+(x + Math.cos(a) * u - Math.sin(a) * v).toFixed(2), +(z - Math.sin(a) * u - Math.cos(a) * v).toFixed(2), l, w, h, turn - 90, col, ...lift];
  return [
    part(-0.15, 0, 3.3, 1.75, 1.95, colour, 0.42), part(1.65, 0, 0.35, 1.5, 1.55, colour, 0.5), part(-0.15, 0, 3.1, 1.5, 0.1, colour, 2.37), // its body, lower and narrower in front, and the round roof
    part(-1.83, 0, 0.06, 1.6, 1.25, '#8b8f8d', 0.45), part(-1.83, 0, 0.05, 1.5, 0.6, '#3a3e41', 1.72), // the ramp, and the opening above it
    part(-0.05, 0, 3.4, 1, 0.55, '#2b2d2f'),
    ...[-0.86, 0.86].flatMap((v) => [-0.55, 0.2].map((u) => part(u, v, 0.6, 0.2, 0.6, TYRE))),
    part(2.5, 0, 1.4, 0.12, 0.1, FRAME, 0.42), part(2.9, 0, 0.12, 0.12, 0.45, FRAME)];
};
const WHITE = '#e4e5e2';
export const BLOCKS = [
  [5641.8, 3833.4, 12, '#8e3b3f'], [5644.2, 3832.9, 12, '#5d6266'], [5647, 3832.6, 14, WHITE], [5652.6, 3832.1, 14, WHITE], [5655.6, 3831.6, 14, WHITE], [5658.5, 3832.4, 14, WHITE], [5661.2, 3831.2, 14, WHITE],
  [5664.3, 3831.1, 14, WHITE], [5669.6, 3830.3, 14, WHITE], [5672.4, 3830.1, 14, WHITE], [5675.5, 3830.8, 14, '#c3c8ca'], [5678.3, 3830.7, 14, WHITE], [5684.2, 3833.4, 14, '#8a99a6'],
].flatMap((one) => horseBox(...one));
