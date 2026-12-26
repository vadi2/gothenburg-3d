const OUT = 0.35, LOW = 2.3, HIGH = 3.7; // metres: how far out from the wall, and how high over the street

/**
 * What hangs before a wall where a shop has its name: balconies, bays, pillars and roofs of the house's own look
 * (not `domes`, which are the awnings of its shops, nor what extrude.js draws after all walls: `bays`, `front`, towers). Looks at the
 * triangles drawn since `from` (an index in `t.idx`) and adds [house, x, z, metres to either side] to `into`, touching pieces as one.
 */
export function overhangs(t, from, { house, ax, ay, ux, uy, heightAt }, into) {
  const spans = [];
  for (let i = from; i < t.ni; i += 3) {
    let out = -Infinity, low = Infinity, high = -Infinity, a = Infinity, b = -Infinity;
    for (let k = 0; k < 3; k++) {
      const p = t.idx[i + k] * 3, x = t.pos[p] - ax, y = -t.pos[p + 2] - ay, h = t.pos[p + 1], u = x * ux + y * uy;
      out = Math.max(out, x * uy - y * ux); low = Math.min(low, h); high = Math.max(high, h); a = Math.min(a, u); b = Math.max(b, u);
    }
    if (out < OUT) continue;
    const m = (a + b) / 2, street = heightAt(ax + ux * m + uy, -ay - uy * m + ux);
    if (high > street + LOW && low < street + HIGH) spans.push([a, b]);
  }
  spans.sort((p, q) => p[0] - q[0]);
  for (let i = 0; i < spans.length;) {
    const a = spans[i][0];
    let b = spans[i][1];
    while (++i < spans.length && spans[i][0] < b + 0.3) b = Math.max(b, spans[i][1]);
    into.push(house, ax + (ux * (a + b)) / 2, -ay - (uy * (a + b)) / 2, (b - a) / 2);
  }
}
