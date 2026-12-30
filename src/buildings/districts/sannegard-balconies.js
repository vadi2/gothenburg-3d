// The south fronts of the houses along Västra Sannegårdskajen, from the ochre one to the white ones at the south end, and of the row behind them: balconies of the same width
// one above the other, mostly two stacks side by side, with a garden or a terrace before them. And the solar panels on the two houses with an orange-brown top floor.
// Place and width of each: the city's aerial photo of 2025 (CC0), which leans enough there to show the fronts, ±0.5 m by the quay and ±1 m in the row behind; in the game up to half a metre aside where an entrance needs the room. It shows nothing
// of the fronts further north, and too little between x -2582 and -2573 on the plain house behind (z 80). How far they stand out and the windows behind them are guesses.

export const SOUTH = [-0.24, -0.97]; // east, north

const RED = '#8e4a37'; // the top floor of the two houses with solar panels, and the wall behind their balconies
const STEPS = { field: '#e0ddd7', rail: '#d5dbdb', deep: 1.8 };
/** Each front: west and east end [x, z], colour of the wall, of its part behind the balconies if that is another, and of the rails, how deep, and its stacks: [x of the middle, width]. */
const FRONTS = [
  { ends: [[-2520.5, 19.4], [-2513.2, 21.1]], field: '#cdb492', rail: '#ded8ca', deep: 1.6, stacks: [[-2516.8, 4.4]] },
  { ends: [[-2512.7, 19.4], [-2456.7, 34.3]], field: '#cdb492', rail: '#ded8ca', deep: 1.6, stacks: [[-2505.2, 4.5], [-2498, 4], [-2493.9, 4], [-2489.7, 4], [-2475.4, 5], [-2460.9, 4.5]] },
  { ends: [[-2531.5, 50], [-2487.5, 62.8]], field: STEPS.field, back: RED, rail: '#d5dbdb', deep: 2, stacks: [[-2526.5, 5], [-2520.4, 4], [-2510.1, 4.2], [-2505.2, 4.2], [-2494.7, 4.2]] },
  { ends: [[-2487.5, 62.8], [-2465.4, 67.6]], field: STEPS.field, back: RED, rail: '#d5dbdb', deep: 2, stacks: [[-2485.2, 4.2], [-2479.2, 3.8], [-2467.9, 4.4]] },
  { ends: [[-2540.4, 88.7], [-2493.3, 99.6]], field: '#dfdfdb', rail: '#c9cfd0', deep: 1.8, stacks: [[-2536.4, 4.1], [-2532, 4.1], [-2525.6, 3.9], [-2517.2, 3.9], [-2512.7, 4.1], [-2498, 8]] },
  // the front in steps
  { ends: [[-2522.4, 123.9], [-2518.1, 124.9]], ...STEPS, stacks: [[-2520.3, 3.8]] }, { ends: [[-2518.5, 127], [-2510.7, 128.6]], ...STEPS, stacks: [[-2514.5, 5.8]] },
  { ends: [[-2510.3, 126.4], [-2500.4, 128.4]], ...STEPS, stacks: [[-2507.8, 3.7], [-2504, 3.7]] },
  { ends: [[-2500.9, 130.6], [-2494.1, 132]], ...STEPS, stacks: [[-2497.5, 5.4]] }, { ends: [[-2493.6, 129.6], [-2486, 131.1]], ...STEPS, stacks: [[-2491.4, 3.8]] },
  { ends: [[-2521.1, 168.8], [-2478.2, 175.2]], field: '#dfdcd6', rail: '#d5dbdb', deep: 2, stacks: [[-2517.8, 5.6], [-2510.2, 4.6], [-2500, 6], [-2493.5, 4.6], [-2481.4, 4]] },
  // the row behind
  { ends: [[-2606.4, 27.1], [-2532.9, 47.3]], field: STEPS.field, back: RED, rail: '#d5dbdb', deep: 1.8, stacks: [[-2601.9, 3.7], [-2594.8, 4], [-2590.1, 4], [-2567.3, 4], [-2560.9, 4.1], [-2546.8, 3.9]] },
  { ends: [[-2610.1, 73.9], [-2545.1, 88]], field: '#dfdfdb', rail: '#c9cfd0', deep: 1.8, stacks: [[-2608, 4], [-2601.4, 4.1], [-2593.4, 4.4], [-2563.9, 3.7], [-2557.4, 3.9], [-2550, 3.7]] },
  { ends: [[-2580.3, 115], [-2573.4, 116.5]], ...STEPS, stacks: [[-2577.5, 5.2]] }, { ends: [[-2572.9, 114.1], [-2563.1, 116.3]], ...STEPS, stacks: [[-2569.7, 3.5], [-2566.2, 3.5]] },
  { ends: [[-2563.7, 119], [-2555.6, 120.8]], ...STEPS, stacks: [[-2558.5, 5.8]] }, { ends: [[-2555.1, 118.4], [-2546.3, 120.4]], ...STEPS, stacks: [[-2552.9, 3.5], [-2549.4, 3.5]] },
  { ends: [[-2546.9, 122.9], [-2539.3, 124.6]], ...STEPS, stacks: [[-2544.4, 5]] }, { ends: [[-2538.7, 122], [-2528.3, 124.3]], ...STEPS, stacks: [[-2530.9, 3.2]] },
  { ends: [[-2590.4, 158.9], [-2526.9, 169.4]], field: '#dfdcd6', rail: '#d5dbdb', deep: 2, stacks: [[-2576.7, 4.8], [-2568.8, 3.5], [-2565.3, 3.5], [-2557.4, 5.6], [-2551.7, 3.5], [-2548.2, 3.5], [-2540.1, 5.9], [-2529.8, 3.2]] },
];
/** The same house towards the water: one stack, an entrance beside it, and two stacks side by side. */
const WATER = [[-2472.3, 126, 3.2, 1], [-2473, 135, 5.5, 2]].map(([x, z, w, n]) => ({ to: [0.99, 0.1], at: [[x, -z]], w, n, gap: 0, deep: 1.6, rail: STEPS.rail, field: STEPS.field, kept: 1 }));

/** The house round the corner behind, along the inside of its wing by the street: balconies from end to end. */
const WING = Array.from({ length: 7 }, (_, k) => (k + 0.5) / 7).map((t) => ({ to: [0.91, -0.41], at: [[-2606.4 - 18.5 * t, -27.1 - 40.7 * t]], w: 6.1, deep: 1.8, rail: STEPS.rail, field: STEPS.field, back: RED, kept: 1 }));

/** For `dress` of a look: the stacks on their fronts. A house takes those that lie on one of its walls. */
export const SOUTH_FRONTS = { stacks: [...WATER, ...WING, ...FRONTS.flatMap(({ ends: [[x0, z0], [x1, z1]], field, back, rail, deep, stacks }) => stacks.map(([x, w]) => ({
  to: SOUTH, at: [[x, -(z0 + ((z1 - z0) * (x - x0)) / (x1 - x0))]], w, deep, rail, field, back, kept: 1,
})))] };

/** Entrances on these fronts, [x, z]: where the photo shows a path to the wall between the terraces. The other walls keep those of the game. */
export const DOORS = [[-2513.7, 169.9], [-2488.8, 173.6], [-2509, 96], [-2472.5, 129], [-2581.6, 160.4], [-2561.8, 163.6], [-2544.7, 166.5], [-2564.1, 38.7], [-2550, 42.6]];

// Top floor of the two houses with solar panels, east and north: flush with the walls but for the terrace along the south, 1.5 m deep. The real roof goes on over that.
const EAST_TOP = [-2528.4, -37.8, -2462.9, -55.3, -2465.1, -66.1, -2487.1, -61.3, -2531.1, -48.5];
const WEST_TOP = [-2615.6, -10.7, -2529.8, -34.4, -2532.5, -45.8, -2607.2, -25.3, -2626.3, -67.2, -2630, -69.8, -2632.1, -70.8, -2635.7, -69.4, -2637.7, -67.2, -2639.2, -63.7];
// Solar panels on it: [x, z of the middle of one end, x, z of the other, width], m.
const EAST = [[-2528.9, 41.2, -2523.8, 42.3, 5], [-2520.4, 42.8, -2508.5, 46, 5], [-2504.8, 47.1, -2493.2, 49.9, 5], [-2527.1, 47.4, -2516.2, 50.2, 3.9], [-2513.2, 51, -2501.7, 54, 3.9],
  [-2489.4, 51, -2477.5, 54.2, 5], [-2474.7, 54.7, -2470.2, 55.9, 3.4], [-2498, 55.1, -2488, 57.6, 3.7], [-2481.5, 58.4, -2474.7, 60.1, 3.8]];
const WEST = [[-2599.4, 18.4, -2594.1, 19.6, 4.5], [-2604.1, 23.9, -2591.2, 26.5, 2.4], [-2587.4, 21.9, -2581.5, 23.4, 4], [-2581.5, 25.9, -2573.5, 27.9, 8.5], [-2571.5, 27.9, -2564.9, 29.6, 6.3],
  [-2573.2, 32.2, -2566.8, 33.8, 2.3], [-2560.6, 28, -2556.8, 28.9, 2.2], [-2556.8, 31.5, -2549.6, 33.3, 6.5], [-2560.4, 35.7, -2551.2, 38, 2], [-2544.5, 35.5, -2534.5, 38.1, 7],
  [-2613.3, 22.1, -2616.1, 28.4, 8.5], [-2616.1, 30.6, -2617.7, 34, 8], [-2617.7, 36.2, -2620.8, 43.4, 6], [-2623.7, 45.4, -2627.9, 55.7, 6], [-2629.2, 58.5, -2632.6, 66.4, 7]]; // the wing along the street from the eleventh on
/** What a look needs for its top floor, `up` metres high on walls of `h`, with the panels on it. */
const topped = (ring, fields, h, up) => ({ tower: { ring, h: h + up, wall: RED, cap: '#8f9596', noPlant: 1 }, noPlant: 1, solar: { at: fields.map((f) => [...f, up]) } });
export const EAST_ROOF = topped(EAST_TOP, EAST, 10.5, 2.9), WEST_ROOF = topped(WEST_TOP, WEST, 10, 2.9);
