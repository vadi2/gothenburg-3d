// Planting that is known from a photo or a plan, not invented: long beds with young trees in them. yards/planters.js takes the beds,
// trees.js the trees. Lines in world metres: `from` and `to` = the ends of a row of beds, `gaps` = where one walks through, along the row,
// `flowers`: violet and blue ones and grasses (features/park-beds.js) instead of shrubs.
const ROWS = [
  // Kanaltorgsgatan, in front of Nordstan's new north side (December 2026; read off the developer's pictures, positions assumed): one row
  // between the pavement and the street, one beyond the street, both open in front of the portal.
  { from: [45.7, -321.2], to: [129.4, -342.7], wide: 3, kind: 'granite', gaps: [[13.5, 16], [29.5, 43.5], [57, 59.5], [73, 75.5]], trees: [0.24, 0.78] },
  { from: [45.7, -335.2], to: [129.4, -356.7], wide: 3, kind: 'granite', gaps: [[13.5, 16], [29.5, 43.5], [57, 59.5], [73, 75.5]], trees: [0.5] },
  // The World Culture Museum's playground (2025): the bed between the rubber and the square (world-play.js; read off a photo, lengths estimated).
  { from: [1303.4, 1334.4], to: [1311, 1343.6], wide: 2.6, kind: 'granite', flowers: true, gaps: [], trees: [0.15, 0.5, 0.85] },
];

/** [{ x, z, rot, len, wide, kind, flowers, trees: [[x, z], ...] }], the length along (sin rot, cos rot). */
export const GIVEN = ROWS.flatMap(({ from: [ax, az], to: [bx, bz], wide, kind, flowers, gaps, trees }) => {
  const long = Math.hypot(bx - ax, bz - az), s = (bx - ax) / long, c = (bz - az) / long, at = (v) => [ax + s * v, az + c * v];
  return [...gaps, [long]].map(([end], i) => {
    const start = i ? gaps[i - 1][1] : 0, len = end - start, [x, z] = at(start + len / 2);
    return { x, z, rot: Math.atan2(s, c), len, wide, kind, flowers, trees: trees.map((k) => at(start + len * k)) };
  });
});
