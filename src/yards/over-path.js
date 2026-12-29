/** dm above the ground: covers the map's footways and lanes, which lie 8 to 10 cm up. For BESIDE in features/pitches.js. */
export const OVER_PATH = 1.6;

/** Painted lines side by side: from a to b, each so many metres beside that (at), wide m wide. Outlines for BESIDE. */
export const linesAlong = ([ax, az], [bx, bz], at, wide) => {
  const long = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / long, nz = (bx - ax) / long;
  return at.map((d) => [[ax, az, -1], [bx, bz, -1], [bx, bz, 1], [ax, az, 1]].map(([x, z, side]) => [x + nx * (d + side * wide / 2), z + nz * (d + side * wide / 2)]));
};
