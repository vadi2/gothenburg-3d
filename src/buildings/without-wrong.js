// One house with a fault, and the thousands that are built with it.

/**
 * What `build` makes of the houses, without those that it cannot build: one look with a fault must not take thousands of houses with it.
 * All at once, as nearly always it works; if not, each half by itself, down to the single house. `wrong`: what it threw at those.
 */
export function withoutWrong(all, build) {
  const wrong = [];
  const sound = (houses) => {
    try { build(houses); return houses; } catch (err) {
      if (wrong.length > 2000) throw err; // it is not the houses: no look has as many
      if (houses.length === 1) { wrong.push(err); return []; }
      const half = houses.length >> 1;
      return [...sound(houses.slice(0, half)), ...sound(houses.slice(half))];
    }
  };
  try { return { built: build(all), houses: all, wrong }; } catch { /* which ones? */ }
  const houses = sound(all);
  return { built: build(houses), houses, wrong };
}
