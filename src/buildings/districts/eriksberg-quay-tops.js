// What stands on the roofs of three houses behind Eriksberg's quay: the long brown block at -3073,598, the rust-red one at -2996,602 and the old brick house of the yard at -3098,537.
// Read off the city's aerial photos of 2017 to 2025 (CC0), right to about half a metre; how high things stand is a guess from their shadows. docs/reference/eriksberg.md.
const WHITE = '#dcddd9', PALE = '#b9bfc0', SHEET = '#4b5359';

/** A box `size` metres wide round x, z. */
const box = (skin, size, walls) => ([x, z]) => {
  const r = size / 2;
  return { at: [x - r, z - r, x + r, z - r, x + r, z + r, x - r, z + r], skin, walls };
};
/** A gangway half a metre wide along the points [x, z]: one piece for each leg. */
const gangway = (points) => points.slice(1).map(([x1, z1], i) => {
  const [x0, z0] = points[i], long = Math.hypot(x1 - x0, z1 - z0), u = (-(z1 - z0) / long) * 0.25, v = ((x1 - x0) / long) * 0.25;
  return { at: [x0 - u, z0 - v, x1 - u, z1 - v, x1 + u, z1 + v, x0 + u, z0 + v], skin: 'steel', walls: 0.25 };
});

/** -3073,598: a gangway from end to end round a place for plant in the middle, short ones off it to the hoods over the shafts. `works` for ../roof-works.js. */
export const UMBER_ROOF = [
  { at: [-3075.3, 595.1, -3068.9, 596.8, -3070.3, 601.6, -3076.4, 599.9], skin: 'ringDrab', walls: 0.1 },
  ...[
    [[-3093.3, 594.6], [-3076.7, 599.2], [-3077.8, 601.9], [-3070.2, 604.2], [-3069.3, 601.5], [-3058.4, 604.8], [-3050, 604.4]],
    [[-3095.9, 591], [-3092.9, 594]], [[-3096.6, 593.8], [-3094.1, 593.3]], [[-3092.5, 595], [-3094.2, 600.5]], [[-3090, 591.6], [-3090.7, 594.7]], [[-3081, 598.3], [-3081, 599.8]],
    [[-3061.5, 601.7], [-3061.8, 603.4]], [[-3053.7, 601.8], [-3054.3, 604.2]], [[-3050.9, 601.8], [-3051.1, 604.3]], [[-3059.4, 604.7], [-3059.6, 606.2]],
  ].flatMap(gangway),
  ...[[-3091, 591.6], [-3074.1, 596.6], [-3054.7, 602]].map(box('white', 1.3, 1.1)),
  ...[[-3095.6, 590], [-3096.1, 594.7], [-3093.8, 595.9], [-3089.2, 597.1], [-3081.5, 596.3], [-3080.2, 599.9], [-3077, 597.5], [-3076.9, 600.3], [-3068, 600.7], [-3062.4, 602], [-3058.7, 606.1], [-3049.8, 602.5]].map(box('steel', 0.9, 0.8)),
  box('steel', 1, 2)([-3072.2, 601.9]),
];

/** `tops` for ../slope-works.js: middle of the house [x, z], then its rows. */
export const QUAY_TOPS = [
  [-2996, 602, [ // two heads of shafts and two chimneys by the ridge, a chimney on each wing, two white hoods on the northern slope
    { kind: 'stack', w: 1.2, d: 3, up: 2, col: SHEET, at: [-2985.7, 597.1, -3007.1, 603.2] },
    { kind: 'stack', w: 1.1, d: 0.8, up: 1.5, col: PALE, at: [-3001, 600.3, -2993.3, 598.2, -3012.5, 615, -2974.4, 600] },
    { kind: 'stack', w: 1.2, d: 1.3, up: 0.8, col: WHITE, at: [-2985.6, 593.4, -3009.5, 600.5] },
  ]],
  [-3098, 537, [ // the eastern third is a house of its own under paler sheet, behind a wall against fire
    { kind: 'tiles', sheet: 1, col: '#59666d', at: [-3113.1, 533.4, -3094.4, 539.7, -3095.7, 543.3, -3114.2, 536.7] },
    { kind: 'tiles', sheet: 1, col: '#7c8286', at: [-3092.5, 539.3, -3081.3, 543.2, -3083.3, 548.5, -3094.2, 544] },
    { kind: 'tiles', sheet: 1, col: '#717c80', at: [-3089.8, 534.4, -3079.5, 538.1, -3085.7, 538.2] },
    { kind: 'gable', w: 2.8, d: 2.7, col: WHITE, wall: WHITE, at: [-3109.2, 529.6, -3094.2, 535] },
    { kind: 'gable', w: 4, d: 3.6, col: WHITE, wall: WHITE, at: [-3101.4, 531.8] },
    { kind: 'box', w: 1, d: 1.3, col: WHITE, at: [-3106, 530.9, -3097.5, 533.7] },
    { kind: 'pane', w: 0.4, d: 5, col: PALE, at: [-3092.6, 536.7, -3093.5, 541.5] },
    { kind: 'stack', w: 0.9, d: 0.8, up: 0.8, col: WHITE, at: [-3109, 533.8, -3097.7, 537.7, -3086.8, 541.1] },
  ]],
];
