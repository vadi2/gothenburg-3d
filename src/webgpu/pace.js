// How many pixels are traced: fewer than the screen has, the film makes up for it (film/taa.wgsl). core/perf.js moves `share` down and up with the frame rate.
const TOP = { standard: 0.75, high: 1 }, LOWEST = 0.42;

export function createPace(level) {
  let share = TOP[level], held = null;
  return {
    top: TOP[level], lowest: () => LOWEST,
    /** Pixels traced per pixel shown, along each side. */
    get share() { return held ?? share; }, set share(x) { share = x; },
    /** Keeps it at x, for the bench; null: free again. */
    hold(x) { held = x; },
  };
}
