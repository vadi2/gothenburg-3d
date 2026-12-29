// Kornettgatan and Lilla Kornettgatan, two roads into the wood west of Frölundagymnasiet, x -3560 to -3310, z 5540 to 5850 (T57): square houses of two to four floors, and one low one, under flat dark roofs, mostly two and two with a low link between them.
// Outlines and heights: the city's survey (pipeline/far/kornettgatan.json); roofs, solar cells and links: the aerial photo of 2025. No picture from the street was found: pale walls, as far as they show from above. docs/reference/frolunda.md
import { LAMELLA } from '../styles.js';
import { all, floors, nameLooks, settleHouses } from './settle.js';

const DARK = '#4d5963', GREY = '#8b9290', PALE = ['#cfcdc3', '#c8c6bc'];
const block = (felt, more) => ({ style: LAMELLA, walls: PALE, roof: 'flat', felt, cap: '#c9cccb', board: 0.45, noPlant: 1, stack: 0, grounded: 1, balcony: { cols: ['#b9bfc1'], every: 3, from: 1, min: 9 }, ...more });
/** Solar cells 9 m wide on a flat roof, from (x0, z0) to (x1, z1). */
const cells = (x0, z0, x1, z1, wide = 9) => block(DARK, { solar: { at: [[x0, z0, x1, z1, wide]] } });
const link = { style: LAMELLA, walls: ['#8d9494'], plain: 1, roof: 'flat', felt: '#5d6871', cap: '#8d9494', rim: 0.1, board: 0.2, noPlant: 1, stack: 0 };

const { LOOKS, named } = nameLooks('kornett', [
  ...floors(2, all(block(DARK), [
    [-3496, 5604.6], [-3490.8, 5615.6], [-3524.4, 5637.7], [-3504.6, 5662.2], [-3466.7, 5655.1], [-3460.8, 5687.1], [-3463.2, 5716.1],
  ])),
  ...floors(2, all(block(GREY), [
    [-3467.2, 5575], [-3462.9, 5590.6], [-3439.8, 5568.6], [-3435.9, 5582.9], [-3366.4, 5584.3], [-3358.9, 5560.4], [-3344.1, 5560.1], [-3320.2, 5566.4], [-3319.9, 5586.6], [-3457.2, 5604.7],
    [-3447.4, 5618.9], [-3438.7, 5629.8], [-3424.9, 5601.4], [-3415.4, 5612.1], [-3402.4, 5622.6], [-3391.3, 5630.5], [-3359.6, 5596.9], [-3353.2, 5610.8], [-3353.2, 5624.4], [-3320.4, 5626.4],
    [-3319.3, 5606.8], [-3425.7, 5641.6], [-3418.9, 5658.6], [-3408.2, 5666.8], [-3360.8, 5666.5], [-3356.8, 5652.6], [-3354.2, 5639.2], [-3327.5, 5665.6], [-3323.2, 5646.7], [-3422.2, 5686.8],
    [-3366.4, 5677.1], [-3346.8, 5700.4], [-3336.7, 5682.4],
  ])),
  ...floors(2, [
    [-3500.6, 5591.1, cells(-3501.9, 5586.6, -3499.2, 5595.9)], [-3483.6, 5628.1, cells(-3481.9, 5632.4, -3486.4, 5623.9)], [-3516.1, 5647.5, cells(-3512.5, 5644.4, -3519.7, 5650.6)],
    [-3474.4, 5641.7, cells(-3476.6, 5637.8, -3472.1, 5646.3)], [-3462.1, 5672.1, cells(-3462.5, 5667.4, -3461.7, 5677)], [-3498.8, 5673.8, cells(-3503.1, 5676, -3494.6, 5671.6)],
    [-3462.3, 5703.2, cells(-3457.7, 5703.4, -3467.2, 5702.9)],
  ]),
  [-3355.3, 5736.6, block(GREY, { balcony: undefined })],
  ...floors(3, all(block(DARK), [
    [-3537, 5576.9], [-3535.1, 5607],
  ])),
  ...floors(3, all(block(GREY), [
    [-3435.8, 5707.3], [-3435.3, 5684.1], [-3422.4, 5705.4], [-3426.2, 5728.4], [-3413.7, 5721.6],
  ])),
  ...floors(3, [
    [-3536.2, 5589.7, cells(-3541, 5590, -3531.4, 5589.4)], [-3534.3, 5619.9, cells(-3529.5, 5619.6, -3539.1, 5620.1)],
  ]),
  ...floors(4, [
    [-3505.5, 5717.1, cells(-3517.4, 5716.4, -3507.8, 5716.4)], [-3503.1, 5744.4, cells(-3514, 5750.6, -3505.2, 5746.6)], [-3501.2, 5765.6, cells(-3503.2, 5766.9, -3511.6, 5771.5)],
    [-3476.2, 5797.9, cells(-3476.9, 5798.9, -3478.3, 5808.3)],
  ]),
  // The links
  ...all(link, [
    [-3536.6, 5583.3], [-3465.1, 5583], [-3437.8, 5575.8], [-3362.9, 5590.9], [-3351.5, 5560.2], [-3534.7, 5613.4], [-3498.2, 5598.3], [-3487.4, 5621.5], [-3452.3, 5612], [-3419.9, 5607],
    [-3396.9, 5626.5], [-3353.3, 5617.6], [-3520.2, 5642.6], [-3501.7, 5668.1], [-3470.6, 5648.4], [-3432.1, 5635.6], [-3412.9, 5663.1], [-3363.6, 5671.8], [-3355.5, 5645.9], [-3462.6, 5709.6],
    [-3461.2, 5679.6], [-3428.4, 5706.2], [-3428.1, 5685.6], [-3419.8, 5724.8],
  ]),
]);
export { LOOKS };

/** Looks for Kornettgatan. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
