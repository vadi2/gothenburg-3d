// Where streets are crossed, and what is painted there (pipeline/crossing_marks.py). No three.js or ctx.

/**
 * The crossings of the furniture layer: { x, z, zebra, bikes, red, plain }. A crossing for bikes has lines of white squares,
 * a red one red asphalt between them; a plain one only has a lowered kerb. Bikes and people may cross side by side.
 */
export function crossingPoints(points) {
  const at = new Map();
  for (const [key, mark] of [['crossing', 'zebra'], ['bike_crossing', 'bikes'], ['red_crossing', 'red'], ['plain_crossing', 'plain']]) {
    const p = points[key] || [];
    for (let i = 0; i < p.length; i += 2) {
      const k = `${p[i]},${p[i + 1]}`;
      let c = at.get(k);
      if (!c) at.set(k, (c = { x: p[i] / 10, z: -p[i + 1] / 10, zebra: false, bikes: false, red: false, plain: false }));
      c[mark] = true;
    }
  }
  return [...at.values()];
}
