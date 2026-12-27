// The brick piers before the shops in the northern house on Kaggeledstorget (T67), after a photo (docs/reference/vastra-torpa.md). In reality the shop windows
// stand back behind them, under the wall above; here the wall is flat, and the piers stand out from it.
export const KAGGELED = {
  /** Piers of brick on pale feet between the windows, along the first `long` metres of the wall. They stand out less than what keeps shops away (overhangs.js). */
  torpaPiers({ paint, brick, flat, box }, { long, brick: hex, foot }, { L, bays }) {
    const HALF = 0.32, OUT = 0.3, TOP = 2.75, bay = L / bays;
    for (let i = 0; i * bay < long; i++) {
      const u = Math.max(HALF + 0.03, i * bay);
      paint(hex); box(u - HALF, u + HALF, -0.4, TOP, OUT); // its sides
      brick(hex); flat(u - HALF, u + HALF, 0.75, TOP, OUT + 0.005);
      paint(foot); box(u - HALF - 0.03, u + HALF + 0.03, -0.4, 0.75, OUT + 0.03); box(u - HALF - 0.03, u + HALF + 0.03, TOP - 0.06, TOP + 0.04, OUT + 0.03);
    }
  },
};
