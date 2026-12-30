// The brook across Stora mattan, Slottsskogen's big lawn: two brooks in one (docs/reference/slottsskogen-parts.md). Widths, sills and slabs are read off the city's aerial photo of 2025, to about
// a quarter of a metre; where the trees hide it, between two that can be seen. That the edges of the narrow part are of rusty steel, the park's plan says. How high all of it stands is a guess.
// Metres, x east, z south. features/water.js takes the widths, features/stora-mattan-brook.js builds what stands in the brook and along it.
const FROM = [-1189.4, 2238.1], TO = [-1262.1, 2553.7]; // the ends of the map's line

/** x, z of a place by the brook, and how wide the water is from there on. */
const WIDTHS = [
  [-1189, 2238, 1.7], [-1180, 2249, 2], [-1165, 2266, 2.2], [-1162, 2276, 2.6], [-1168, 2290, 2.5], [-1170, 2299, 3], [-1165, 2307, 3.6], [-1172, 2331, 3.2], [-1182, 2344, 3.4], [-1180, 2355, 2.4], [-1174, 2366, 2.4],
  [-1177, 2379, 2.8], [-1175, 2388, 2.4], [-1170, 2397, 1.1], [-1256, 2550.1, 1.1], [-1260.2, 2549.9, 0.6], [-1262.1, 2553.7, 0.6],
];
/** Sills straight across the wide part, a hand above the water. */
export const SILLS = [[-1178.2, 2254.6], [-1175.8, 2257.6], [-1173.4, 2259.8], [-1171, 2261.4], [-1168.7, 2263], [-1166.9, 2265], [-1165.6, 2267.2], [-1164.7, 2269.6], [-1164, 2272], [-1163.3, 2275], [-1162.3, 2278.3],
  [-1169.2, 2290.6], [-1171.2, 2296.7], [-1168, 2303], [-1181, 2352.8], [-1176, 2361], [-1173.8, 2370.8], [-1176.2, 2379.6]];
/** Slabs across the narrow part to step over. */
export const SLABS = [[-1165.9, 2413.2], [-1158.6, 2466.2], [-1162.9, 2511.3], [-1213.9, 2541.3]];

/** Is this line of water.json that brook? */
export const isBrook = ({ l }) => !!l && l.length > 4 && Math.hypot(l[0] / 10 - FROM[0], l[1] / 10 + FROM[1]) < 3 && Math.hypot(l.at(-2) / 10 - TO[0], l.at(-1) / 10 + TO[1]) < 3;

/** Along the line: { at: how far each point is from the start, near(x, z): how far along the point nearest to that place is }. */
export function along(xz) {
  const at = [0];
  for (let i = 2; i < xz.length; i += 2) at.push(at.at(-1) + Math.hypot(xz[i] - xz[i - 2], xz[i + 1] - xz[i - 1]));
  const near = (x, z) => {
    let best = Infinity, far = 0;
    for (let i = 2; i < xz.length; i += 2) {
      const ax = xz[i - 2], az = xz[i - 1], dx = xz[i] - ax, dz = xz[i + 1] - az, l = dx * dx + dz * dz || 1, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / l)), d = Math.hypot(ax + t * dx - x, az + t * dz - z);
      if (d < best) { best = d; far = at[i / 2 - 1] + t * Math.sqrt(l); }
    }
    return far;
  };
  return { at, near };
}

/** Half the width of the water at each point of the line, for ribbons. */
export function brookHalves(xz) {
  const { at, near } = along(xz), turns = WIDTHS.map(([x, z, w]) => [near(x, z), w / 2]);
  return at.map((d) => {
    const k = turns.findIndex(([s], i) => i && s > d);
    if (k < 0) return turns.at(-1)[1];
    const [[a, v], [b, w]] = [turns[k - 1], turns[k]];
    return v + (w - v) * Math.max(0, (d - a) / (b - a));
  });
}
