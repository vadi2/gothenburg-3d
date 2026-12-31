// The roofs of Bautastensgatan's four long houses: boxes of bare sheet, single and in pairs, and paler plates in the sheet of the roof.
// Read off the city's aerial photo of 2025 (CC0), right to about a metre; how high the boxes stand is a guess. docs/reference/kyrkbyn-from-above.md.
// Middle of the house, x east and z south in metres, then its rows for ../slope-works.js.
const box = (w, up, at) => ({ kind: 'stack', w, d: w, up, col: '#b9bfc2', at });
const sheets = (boxes, small, plates) => [box(1.2, 1.1, boxes), box(0.8, 0.8, small), { kind: 'pane', w: 2.4, d: 2.4, col: '#76838d', at: plates }];

export const TOPS = [
  [-3345, 139, sheets([-3340.4, 119.4, -3342.6, 132.0, -3345.1, 143.8, -3347.9, 157.1], [-3342.6, 118.8, -3349.6, 153.4], [-3341.4, 115.4, -3343.4, 125.1, -3345.8, 137.6, -3348.4, 150.4, -3350.5, 161.4])],
  [-3313, 140, sheets([-3306.8, 116.8, -3309.2, 128.4, -3311.6, 140.6, -3314.0, 152.5, -3316.6, 164.5], [-3309.1, 115.8, -3315.5, 147.6, -3318.8, 163.3], [-3307.6, 112.5, -3310.3, 122.9, -3312.3, 134.5, -3314.4, 145.6, -3317.0, 158.4, -3319.1, 168.1])],
  [-3281, 142, sheets([-3273.9, 114.1, -3276.4, 117.4, -3276.1, 125.4, -3278.1, 137.0, -3280.5, 148.3, -3282.9, 159.7, -3284.9, 171.1], [-3275.9, 113.1, -3282.0, 144.5, -3286.4, 166.5], [-3275.1, 108.9, -3278.7, 131.3, -3281.0, 142.7, -3283.3, 153.4, -3285.1, 164.1, -3287.5, 174.9])],
  [-3246, 131, sheets([-3240.1, 111.9, -3242.8, 124.5, -3245.1, 136.6, -3247.9, 150.2], [-3242.5, 111.0, -3249.6, 146.6], [-3241.0, 107.4, -3243.3, 117.9, -3245.9, 130.4, -3248.4, 143.4, -3250.3, 154.5])],
];
