// The entrances of the curved school in Torpa (T67), which stands across a slope: its first floor lies 1.5 m below the yard and 2 m above the road, out of reach of the doors that every
// house gets. That the yard has the entrances, in the two blocks that step forward, is read off aerial photos; doors and cellar windows at the road are a guess.
export const TORPA_SCHOOL = {
  /** Two leaves of glass in a frame in the middle of the wall, their foot `y` metres above the first floor, under a flat `hood` that many metres deep. `cellar`: a row of low windows beside them, [from, to] up. */
  entrance({ paint, flat, pane, box }, { y, hex = '#3f464b', hood, cellar }, { L }) {
    const m = L / 2, top = y + 2.15;
    paint(hex); flat(m - 0.98, m + 0.98, y - 0.4, top + 0.1, 0.05);
    for (const a of [-0.88, 0.05]) pane(m + a, m + a + 0.83, y + 0.12, top, 0.06);
    if (hood) box(m - 1.6, m + 1.6, top + 0.2, top + 0.36, hood);
    if (!cellar) return;
    for (let u = 1; u < L - 2; u += 1.9) {
      if (Math.abs(u + 0.65 - m) < 1.9) continue;
      paint(hex); flat(u, u + 1.3, cellar[0], cellar[1], 0.03); pane(u + 0.07, u + 1.23, cellar[0] + 0.07, cellar[1] - 0.07, 0.04);
    }
  },
};
/** At the road, and in the yard: which way the wall looks, and where its middle is, [east, north]. */
export const atRoad = (to, near) => ({ kind: 'entrance', to, near, y: -2, cellar: [-0.95, -0.25] });
export const inYard = (to, near) => ({ kind: 'entrance', to, near, y: 1.5, hood: 1.4 });
