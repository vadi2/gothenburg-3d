// How many pixels are traced: fewer than the screen has, the film makes up for it (film/taa.wgsl). core/perf.js moves `share` down and up with the frame rate.
const TOP = { low: 0.55, standard: 0.75, high: 1 }, LOWEST = { low: 0.35, standard: 0.42, high: 0.42 };

/** How much this visit asks of the graphics card: 'high' with Cinematic, 'low' with &level=low or after the card has given up once. null: it has given up again, leave it to three.js. */
export function levelFor(quality, lost, asked) {
  const level = asked in TOP ? asked : quality === 'cinematic' ? 'high' : 'standard';
  return lost > 1 ? null : lost ? 'low' : level;
}

export function createPace(level) {
  let share = TOP[level], held = null;
  return {
    top: TOP[level], lowest: () => LOWEST[level],
    /** Pixels traced per pixel shown, along each side. */
    get share() { return held ?? share; }, set share(x) { share = x; },
    /** Keeps it at x, for the bench; null: free again. */
    hold(x) { held = x; },
  };
}
