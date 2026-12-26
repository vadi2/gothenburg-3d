// Car parks south of Stensjön in Mölndal (T55), for far-yards.js: outlines from OpenStreetMap, metres, x east and z south, formats as in far-yards-plan.js. How many cars stand there is a guess: no free photo reaches here.
// Not here: those on slopes where the ground is drawn far below the streets, see docs/reference/stensjon-south.md. The houses: src/buildings/districts/stensjon-far.js.
export const STENSJON_YARDS = [
  [[3518.8, 5240.2], [3532.2, 5252.7], [3506.3, 5277.1], [3459.6, 5282.6], [3458.2, 5268.5], [3475.9, 5266.9], [3475.4, 5259.8], [3498.2, 5255.8]], // by the slab of 1964
  [[3834.7, 5178.9], [3838.5, 5175.5], [3859.5, 5199], [3855.7, 5202.5]], // Gustavsgatan
  [[3410, 5316.9], [3483.7, 5338.7], [3485.2, 5333.8], [3411.4, 5312]], // Kvarnbyvallen: north of its street ...
  [[3397, 5326.2], [3395.6, 5330.9], [3436.1, 5342.8], [3437.5, 5338.1]], [[3437.8, 5337.3], [3439.1, 5332.8], [3413.4, 5325.2], [3412.1, 5329.7]], // ... and between it and the houses, back to back
  [[3405, 5315.4], [3410, 5316.9], [3483.7, 5338.7], [3481.6, 5345.4], [3474.6, 5343.4], [3444.1, 5334.5], [3439.1, 5332.8], [3413.4, 5325.2], [3402.5, 5322]], // the lane between them
  [[3442.9, 5338.7], [3444.1, 5334.5], [3474.6, 5343.4], [3473.4, 5347.6]], [[3473.2, 5348.4], [3471.8, 5352.9], [3441.4, 5344.1], [3442.7, 5339.5]],
];

export const STENSJON_ROWS = [
  [3528.9, 5252.1, 3505.9, 5273.7, 13, 133, 60], [3495.4, 5275.7, 3461.3, 5279.7, 14, 83, 50],
  [3837.6, 5178.3, 3856.6, 5199.6, 12, 42, 40],
  [3412.6, 5315, 3482.5, 5335.7, 28, 73.5, 55],
  [3398.2, 5329.1, 3434.9, 5339.9, 15, 73.5, 60], [3414.7, 5328, 3436.5, 5334.5, 9, 73.5, 50],
  [3445.4, 5337.2, 3472.1, 5344.9, 11, 73.5, 60], [3444, 5342.4, 3470.6, 5350.1, 11, 73.5, 55],
];
