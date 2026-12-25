/** Rows of shrubs that fill beds, for yards/place.js: [x, z, dx, dz, length], 1.1 m apart, along the longest line between two corners of each bed. */
export const bedRows = (beds) => beds.flatMap((ring) => {
  let [dx, dz, longest] = [0, 0, 0];
  for (const [i, [ax, az]] of ring.entries()) for (const [bx, bz] of ring.slice(i + 1)) {
    const d = Math.hypot(bx - ax, bz - az);
    if (d > longest) [dx, dz, longest] = [(bx - ax) / d, (bz - az) / d, d];
  }
  const along = ring.map(([x, z]) => x * dx + z * dz), across = ring.map(([x, z]) => z * dx - x * dz), low = Math.min(...across), wide = Math.max(...across) - low, n = Math.max(1, Math.round(wide / 1.1)), rows = [];
  for (let k = 0; k < n; k++) {
    const v = low + ((k + 0.5) * wide) / n, cuts = []; // where the row enters and leaves the bed
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length, a = across[i] - v, b = across[j] - v;
      if (a < 0 !== b < 0) cuts.push(along[i] + ((along[j] - along[i]) * a) / (a - b));
    }
    cuts.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      const from = cuts[i] + 0.4, to = cuts[i + 1] - 0.4, u = (from + to) / 2;
      if (to - from > 0.6) rows.push([u * dx - v * dz, u * dz + v * dx, dx, dz, to - from]);
    }
  }
  return rows;
});
