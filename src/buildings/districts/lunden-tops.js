// What stands on the roofs of the flats round Kärralundsgatan's northern end in Lunden, house by house: dormers under sheet, chimneys, roof windows, a terrace cut into the slope.
// Read by eye off the city's aerial photo of 2025: places to about half a metre. Heights are guesses: a photo from above does not show them.
// Each row: middle of the house, then its rows for ../slope-works.js.
const CREAM = '#c9b3a2', GREEN = '#aebbb7', ROSE = '#a9614c', PINK = '#a4675d', WINE = '#8a4448', DARK = '#554340', PALE = '#c4c1b8', ROSY = '#a5806c';
export const TOPS = [
  [3225, -492, [
    { kind: 'box', w: 2.1, d: 3.6, col: CREAM, at: [3225.5, -499.8, 3228.4, -492.3, 3230.8, -486.5] },
    { kind: 'box', w: 2.1, d: 3.7, col: CREAM, at: [3218.9, -500.2, 3221.1, -494.7, 3223.1, -490.0, 3225.4, -484.3] },
    { kind: 'box', w: 1.6, d: 3.7, col: CREAM, at: [3224.2, -487.1] },
    { kind: 'stack', w: 1, d: 1, col: ROSY, at: [3221.7, -501.8, 3225.4, -492.6, 3229.3, -482.3] },
    { kind: 'stack', w: 1.3, d: 1.3, col: PALE, at: [3228.0, -487.9] },
    { kind: 'pane', w: 0.9, d: 1.2, at: [3217.9, -503.7, 3226.6, -482.2, 3231.9, -484.8, 3227.4, -495.9] },
  ]],
  [3255, -509, [
    { kind: 'box', w: 3.9, d: 4, col: GREEN, at: [3252.0, -511.0, 3254.3, -505.4] },
    { kind: 'pane', w: 1.1, d: 1.4, at: [3258.9, -509.8] },
    { kind: 'pane', w: 0.9, d: 1.1, at: [3255.8, -512.6, 3258.1, -506.9, 3250.8, -514.3, 3255.8, -502.2] },
    { kind: 'stack', w: 1, d: 1, col: PALE, at: [3252.2, -518.8, 3259.9, -500.1] },
  ]],
  [3286, -516, [
    { kind: 'box', w: 3.9, d: 4, col: GREEN, at: [3282.6, -518.0, 3284.9, -512.4] },
    { kind: 'pane', w: 1.1, d: 1.4, at: [3289.2, -516.9] },
    { kind: 'pane', w: 0.9, d: 1.1, at: [3286.7, -519.7, 3288.9, -514.1, 3281.3, -521.4, 3286.2, -509.3] },
    { kind: 'stack', w: 1, d: 1, col: PALE, at: [3282.7, -525.8, 3290.3, -507.0] },
  ]],
  [3316, -485, [
    { kind: 'box', w: 3, d: 4, col: GREEN, at: [3312.4, -487.0, 3315.0, -480.5] },
    { kind: 'pane', w: 1.1, d: 1.4, at: [3319.1, -485.1] },
    { kind: 'pane', w: 0.9, d: 1.1, at: [3311.4, -490.1, 3316.4, -477.9] },
    { kind: 'stack', w: 1, d: 1, col: PALE, at: [3312.2, -494.5, 3320.0, -475.6] },
  ]],
  [3346, -453, [
    { kind: 'box', w: 2.3, d: 4, col: PINK, at: [3344.7, -462.8, 3346.2, -459.3, 3347.5, -455.9, 3348.9, -452.5, 3350.2, -449.1, 3351.6, -445.7] },
    { kind: 'box', w: 2.1, d: 3.5, col: PINK, at: [3341.0, -457.3] },
    { kind: 'box', w: 2.7, d: 3.5, col: PINK, at: [3344.0, -449.8] },
    { kind: 'box', w: 2.3, d: 3.5, col: PINK, at: [3347.1, -442.1] },
    { kind: 'pane', w: 0.9, d: 1.2, at: [3338.9, -463.2, 3340.0, -460.2, 3342.5, -454.6, 3343.0, -452.5, 3345.6, -447.0, 3346.1, -444.9] },
    { kind: 'stack', w: 1, d: 1, col: PALE, at: [3347.0, -449.6] },
  ]],
  [3274, -478, [
    { kind: 'box', w: 3.3, d: 4.4, col: CREAM, at: [3276.0, -480.8, 3278.0, -476.1] },
    { kind: 'box', w: 4.2, d: 4.2, col: CREAM, at: [3269.6, -478.7, 3272.0, -472.9] },
    { kind: 'stack', w: 1, d: 1, col: PALE, at: [3270.4, -489.7, 3279.9, -470.7] },
    { kind: 'pane', w: 0.7, d: 0.7, col: PALE, at: [3266.8, -487.0, 3267.7, -484.7] },
  ]],
  [3231, -460, [
    { kind: 'box', w: 2.5, d: 3.7, col: ROSE, at: [3232.0, -466.0, 3235.7, -456.6] },
    { kind: 'box', w: 3, d: 3.6, col: ROSE, at: [3227.4, -461.0, 3228.9, -457.1] },
    { kind: 'pane', w: 0.9, d: 1.2, at: [3231.6, -463.7, 3233.8, -458.5, 3225.7, -465.0, 3230.4, -453.6] },
  ]],
  [3289, -449, [
    { kind: 'box', w: 3.8, d: 4.2, col: GREEN, at: [3281.0, -442.9, 3286.6, -445.2] },
    { kind: 'pane', w: 0.9, d: 1.2, at: [3279.4, -447.4, 3285.2, -449.4] },
    { kind: 'pane', w: 1.2, d: 1.4, at: [3282.3, -450.1] },
    { kind: 'pane', w: 1.1, d: 1.1, col: PALE, at: [3277.7, -442.3] },
    { kind: 'pane', w: 0.9, d: 1.1, at: [3289.7, -447.4] },
    { kind: 'terrace', w: 6.4, d: 2, at: [3300.8, -456.3] },
    { kind: 'stack', w: 1.1, d: 1.1, col: PALE, at: [3273.0, -443.8, 3292.1, -451.3] },
  ]],
  [3196, -521, [
    { kind: 'box', w: 4.9, d: 4.1, col: DARK, at: [3188.5, -520.9] },
    { kind: 'box', w: 4.1, d: 4.1, col: DARK, at: [3193.6, -523.3] },
    { kind: 'box', w: 2.6, d: 4.1, col: DARK, at: [3197.3, -525.0, 3203.7, -528.1] },
    { kind: 'box', w: 1.7, d: 4.1, col: DARK, at: [3200.5, -526.6] },
    { kind: 'pane', w: 0.8, d: 1, at: [3192.4, -516.1, 3206.0, -523.0] },
    { kind: 'stack', w: 1, d: 1, at: [3200.0, -524.2] },
  ]],
  [3241, -543, [
    { kind: 'box', w: 4.4, d: 3.8, col: ROSE, at: [3228.7, -539.3] },
    { kind: 'box', w: 3.4, d: 3.8, col: ROSE, at: [3234.1, -541.9] },
    { kind: 'box', w: 3.9, d: 3.8, col: ROSE, at: [3247.1, -548.2, 3251.8, -550.4] },
    { kind: 'box', w: 2.3, d: 3.5, col: WINE, at: [3240.2, -545.5] },
    { kind: 'pane', w: 1.3, d: 1.3, at: [3237.6, -544.7, 3242.5, -547.2] },
  ]],
  [3202, -470, [
    { kind: 'stack', w: 1, d: 1, at: [3196.1, -484.6, 3203.9, -465.4, 3209.0, -452.8] },
    { kind: 'stack', w: 1.6, d: 1.1, col: PALE, at: [3200.6, -474.0] },
    { kind: 'pane', w: 0.5, d: 0.5, col: DARK, at: [3195.2, -492.0, 3199.7, -479.6, 3192.7, -488.8, 3196.4, -479.7, 3200.3, -470.1, 3204.3, -460.2, 3207.8, -451.3] },
  ]],
  [3309, -416, [
    { kind: 'box', w: 3.3, d: 3.4, col: GREEN, at: [3290.6, -411.1, 3323.8, -424.5, 3292.5, -406.8, 3325.6, -420.0] },
    { kind: 'stack', w: 2.6, d: 0.9, col: PALE, at: [3299.4, -413.6] },
    { kind: 'stack', w: 2, d: 0.9, col: PALE, at: [3315.4, -420.0] },
    { kind: 'stack', w: 1.1, d: 1.1, col: PALE, at: [3283.6, -409.5, 3328.9, -428.4] },
  ]],
];
