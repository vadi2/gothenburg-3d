// The small ball court east of the care home on Doktor Allards gata (T59), after the city's aerial photo of 2025, to about half a metre: dark green turf with a way in from the north,
// where sand and a floor of planks lie. Its fences and the low wall behind the northern goal are the survey's (plot-edges.json), the field with its goals is in pitches.json.
const ABOVE = 0.45; // dm above the ground, over the turf

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. */
export const CARE_GROUND = [
  ['darkturf', [[645.6, 2571.8], [649.7, 2565.8], [664.8, 2584.1], [658.5, 2589.3], [644.3, 2573.2]]],
  ['sand', [[646.6, 2569.9], [648.3, 2567.6], [651.4, 2568.6], [650.6, 2570.4], [648.6, 2571.4]], null, ABOVE],
  ['johannebergPlanks', [[647.4, 2569], [649.6, 2566.4], [651.6, 2568.8], [649.2, 2570.7]], null, ABOVE + 0.1],
];
