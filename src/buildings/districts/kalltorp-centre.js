// What stands on the flat roofs of Munkebäckstorget and of the shops by Munkebäcks allé, off the city's aerial photo of 2025; heights are judged by the shadows.
const light = (x, z) => ({ at: [x - 1.1, z - 0.1, x + 0.2, z + 1.5, x + 1.1, z + 0.1, x - 0.2, z - 1.5], skin: 'light', walls: 0.6 });

/** Two glass roofs over the shops, one like a tent, one low that stands out over the entrance from the square. */
export const CENTRE_ROOF = [
  { at: [3545.5, -1340.5, 3550, -1345.5, 3554.1, -1341.2, 3549.5, -1336.6], skin: 'glass', walls: 0.5, rise: 1.6 },
  { at: [3519.5, -1313.2, 3525.5, -1307.3, 3528, -1310, 3521.8, -1315.7], skin: 'glass', walls: 0.4, rise: 0.9 },
];
/** The plant room along the middle of the offices. */
export const OFFICE_ROOF = [{ at: [3371.9, -1810, 3376.4, -1804.8, 3361.7, -1792.5, 3357.5, -1797.7], skin: 'dark', walls: 3 }];
/** The store: a plant room with its fans, lights in pairs over the hall. */
export const STORE_NORTH = [
  { at: [3299, -1817, 3305.4, -1812.8, 3296.3, -1805.7, 3291, -1810.2], skin: 'dark', walls: 3 },
  { at: [3305.8, -1822.3, 3307.7, -1823.4, 3311.4, -1817, 3309.5, -1815.9], skin: 'pale', walls: 1.2 },
  { at: [3286.8, -1806.8, 3290.6, -1808.8, 3294.6, -1802.9, 3291.2, -1800.4], skin: 'dark', walls: 1.2 },
];
/** The southern hall: lights, plant by its northern edge, and the front that stands up above the roof on the side of the car park. */
export const STORE_ROOF = [
  { at: [3309, -1812, 3310.5, -1812.8, 3314, -1808, 3312.6, -1807], skin: 'dark', walls: 0.8 },
  ...[[3323.4, -1759.6, 3327, -1755.4, 3327.5, -1755.8, 3323.9, -1760], [3327, -1755.4, 3347, -1771.7, 3346.5, -1772.3, 3326.5, -1756], [3347, -1771.7, 3344, -1776.2, 3343.5, -1775.9, 3346.5, -1771.4]].map((at) => ({ at, skin: 'pale', walls: 1.3 })),
  ...[[3304.5, -1800.8], [3312.2, -1791.6], [3316.3, -1795.1], [3319.8, -1782.3], [3323.7, -1785.6], [3328.2, -1772.2], [3332.1, -1775.5]].map(([x, z]) => light(x, z)),
];
/** The garden on the roof of the shops at the south end of Nya Munkebäck: paved, with raised beds along its edges. */
export const DECK = [[3506.9, -1418.6, 3514.8, -1418.6, 3518, -1414.8, 3506.9, -1414.6], [3511.2, -1430.4, 3522.8, -1431.4, 3522.8, -1429, 3511.6, -1426.6], [3522.2, -1423.2, 3524.4, -1422.4, 3524.4, -1419, 3522.8, -1419.2]]
  .map((at) => ({ at, skin: 'moss', walls: 0.6 }));
/** Solar panels nearly everywhere on the white roof of the house on the rock, vents in what they leave free. */
export const SUNNY_ROOF = [
  { at: [3865.1, -562.7, 3872.7, -568.7, 3888.5, -548.4, 3880.8, -542.1], skin: 'panel', walls: 0.35, rows: 13, fill: 0.93 },
  { at: [3873.4, -569.2, 3875.6, -570.5, 3880.9, -563.8, 3879.1, -562.2], skin: 'panel', walls: 0.35, rows: 4, fill: 0.93 },
  { at: [3882.8, -557.3, 3885.1, -558.7, 3891.5, -549.3, 3889.6, -547.7], skin: 'panel', walls: 0.35, rows: 6, fill: 0.93 },
  { at: [3846, -542.1, 3847.9, -543.6, 3861.3, -526.6, 3859, -524.8], skin: 'panel', walls: 0.35, rows: 11, fill: 0.93 },
  { at: [3843.6, -544.5, 3856.2, -555, 3858, -552.7, 3845.6, -542.3], skin: 'panel', walls: 0.35, rows: 2, fill: 0.93 },
  { at: [3849, -544.2, 3858.3, -552.1, 3863.3, -546.3, 3854.1, -538.2], skin: 'panel', walls: 0.35, rows: 4, fill: 0.93 },
  { at: [3864.9, -542.7, 3868, -545, 3871.6, -540.5, 3868.2, -537.8], skin: 'panel', walls: 0.35, rows: 3, fill: 0.93 },
  { at: [3866.7, -535.5, 3877, -543.6, 3879.9, -540, 3869.4, -532.4], skin: 'panel', walls: 0.35, rows: 2, fill: 0.93 },
  { at: [3870.7, -547.2, 3873.4, -549, 3875.9, -545.9, 3873.2, -543.2], skin: 'panel', walls: 0.35, rows: 2, fill: 0.93 },
  { at: [3858.9, -557.1, 3860.2, -558.1, 3861, -557.1, 3859.7, -556.1], skin: 'pale', walls: 1.1 },
  { at: [3862.7, -560, 3863.9, -561, 3864.7, -559.9, 3863.5, -558.9], skin: 'pale', walls: 1.1 },
  { at: [3864, -551, 3865.3, -552, 3866.1, -551, 3864.8, -550], skin: 'pale', walls: 1.1 },
  { at: [3857.1, -538.4, 3858.4, -539.4, 3859.2, -538.4, 3857.9, -537.4], skin: 'pale', walls: 1.1 },
  { at: [3859.8, -535.1, 3861.1, -536.1, 3861.9, -535.1, 3860.6, -534.1], skin: 'pale', walls: 1.1 },
  { at: [3879.2, -560.2, 3880.4, -561.2, 3881.2, -560.2, 3880, -559.2], skin: 'pale', walls: 1.1 },
];
/** The large shop in the north: a plant room and lights. */
export const CORNER_ROOF = [
  { at: [3587.3, -1855.4, 3593.8, -1857.8, 3595.1, -1854.4, 3588.5, -1852], skin: 'sheet', walls: 1.8 },
  { at: [3583.6, -1861.4, 3585.5, -1862, 3586.4, -1859.8, 3584.5, -1859.1], skin: 'dark', walls: 1.6 },
  { at: [3589.5, -1863.9, 3591.4, -1864.5, 3592.2, -1862.3, 3590.3, -1861.6], skin: 'dark', walls: 1.6 },
  { at: [3574.7, -1852.7, 3576.5, -1853.4, 3577, -1852.1, 3575.1, -1851.4], skin: 'light', walls: 0.4 },
  { at: [3609.2, -1849.9, 3611, -1850.6, 3611.5, -1849.3, 3609.6, -1848.6], skin: 'light', walls: 0.4 },
  { at: [3615, -1852.9, 3616.9, -1853.6, 3617.3, -1852.3, 3615.5, -1851.6], skin: 'light', walls: 0.4 },
  { at: [3626.2, -1857.5, 3628, -1858.2, 3628.5, -1856.9, 3626.6, -1856.2], skin: 'light', walls: 0.4 },
  { at: [3642.8, -1863.9, 3644.7, -1864.6, 3645.2, -1863.3, 3643.3, -1862.6], skin: 'light', walls: 0.4 },
  { at: [3654.2, -1868.9, 3656, -1869.6, 3656.5, -1868.3, 3654.6, -1867.6], skin: 'light', walls: 0.4 },
];
/** The filling station: vents. */
export const STATION_ROOF = [
  { at: [3482.5, -1802.8, 3483.4, -1803.1, 3484, -1801.4, 3483, -1801.1], skin: 'pale', walls: 0.8 },
  { at: [3484.4, -1807.8, 3485.3, -1808.1, 3485.6, -1807.1, 3484.7, -1806.8], skin: 'pale', walls: 0.8 },
  { at: [3478.3, -1805.1, 3479.3, -1805.4, 3479.5, -1804.7, 3478.5, -1804.4], skin: 'pale', walls: 0.8 },
];
export const STATION_LOW = [
  { at: [3491.9, -1809.4, 3492.9, -1809.7, 3493.6, -1807.4, 3492.6, -1807.1], skin: 'pale', walls: 0.8 },
  { at: [3497.1, -1800.2, 3498, -1800.5, 3498.5, -1799, 3497.5, -1798.7], skin: 'pale', walls: 0.8 },
  { at: [3497.9, -1800.7, 3498.9, -1801, 3499.3, -1799.5, 3498.4, -1799.2], skin: 'pale', walls: 0.8 },
  { at: [3482, -1791, 3483, -1791.3, 3483.5, -1789.3, 3482.6, -1789.1], skin: 'pale', walls: 0.8 },
  { at: [3493.4, -1800.1, 3494.3, -1800.4, 3494.6, -1799.4, 3493.7, -1799.1], skin: 'pale', walls: 0.8 },
];
/** Solar panels on the last of the terraces by the fire station. */
export const TERRACE_SUN = [
  { at: [3721.5, -1223.3, 3726.4, -1223.1, 3726.2, -1217.7, 3721.2, -1218], skin: 'panel', walls: 0.2, rows: 4, fill: 0.95 },
];
/** The hall west of the school: lights in three rows, plant. */
export const SCHOOL_SHOP = [
  { at: [3832.3, -869.5, 3833.6, -869.4, 3833.5, -868, 3832.1, -868.1], skin: 'light', walls: 0.5 },
  { at: [3832.5, -866.4, 3833.9, -866.3, 3833.7, -864.9, 3832.3, -865], skin: 'light', walls: 0.5 },
  { at: [3831.6, -863.9, 3833, -863.7, 3832.9, -862.3, 3831.5, -862.5], skin: 'light', walls: 0.5 },
  { at: [3837.3, -869.1, 3838.7, -868.9, 3838.5, -867.5, 3837.1, -867.7], skin: 'light', walls: 0.5 },
  { at: [3837, -866, 3838.4, -865.9, 3838.2, -864.5, 3836.8, -864.6], skin: 'light', walls: 0.5 },
  { at: [3836.7, -863.3, 3838.1, -863.2, 3837.9, -861.8, 3836.5, -862], skin: 'light', walls: 0.5 },
  { at: [3842.4, -868.4, 3843.8, -868.2, 3843.7, -866.8, 3842.3, -867], skin: 'light', walls: 0.5 },
  { at: [3842.1, -865.4, 3843.5, -865.2, 3843.3, -863.9, 3842, -864], skin: 'light', walls: 0.5 },
  { at: [3841.7, -862.9, 3843.1, -862.8, 3842.9, -861.4, 3841.5, -861.5], skin: 'light', walls: 0.5 },
  { at: [3847.8, -869.4, 3850, -869.2, 3849.8, -867.6, 3847.6, -867.8], skin: 'sheet', walls: 1.3 },
  { at: [3846, -864.6, 3847.8, -864.4, 3847.4, -861, 3845.7, -861.2], skin: 'sheet', walls: 1.5 },
];
/** The white shop by the crossing: a long unit near its eastern end. */
export const WHITE_TOP = [{ at: [3569.1, -1803.8, 3570.6, -1804.4, 3572.3, -1799.7, 3570.8, -1799.1], skin: 'sheet', walls: 1.4 }, { at: [3565.9, -1810.3, 3569.6, -1811.7, 3569.9, -1811.0, 3566.1, -1809.5], skin: 'sheet', walls: 0.7 }];
/** The villa of flat boxes, 3527,-876: what covers each box inside its white edge, and the dark sheet on what is built on to it. */
export const BOX_WEST = [{ at: [3521.2, -872.5, 3521.9, -877.9, 3527.1, -877.2, 3526.3, -871.8], skin: 'light', walls: 0.3 }];
export const BOX_EAST = [{ at: [3532.8, -880.4, 3532.4, -877.4, 3528.1, -878.0, 3528.5, -881.0], skin: 'light', walls: 0.3 }];
export const BOX_LOW = [{ at: [3522.4, -881.8, 3527.6, -881.1, 3527.2, -878.1, 3522.0, -878.8], skin: 'dark', walls: 0.3 }];
export const BOX_ANNEXE = [{ at: [3523.7, -882.3, 3531.4, -881.2, 3531.7, -883.4, 3524.1, -884.5], skin: 'dark', walls: 0.3 }];
