// The gardens behind the three rows of nine homes on Örgryte Stomgata in Skår (2215, 1590) (T54): a plot for each home, with a fence or a hedge between most of them, and the hedge towards the path in the west.
// Read off the city's aerial photo of 2025: which plots are parted and by what; where two are one lawn there is nothing. docs/reference/skar.md. The kind of fence is a guess.
const DEEP = 5; // m of paving behind the house: along it always a fence

/** From and to, the back of the row in metres; then what stands at each party wall, from the north: f a fence, h a hedge beyond the paving, . nothing. The survey has the edges at the ends. */
const ROWS = [
  [[2210.1, 1528.9], [2223.8, 1576.8], '.hhffffff.'],
  [[2226.2, 1585.6], [2239.8, 1633.8], '.fff..hhh.'],
  [[2242.8, 1642.3], [2256.1, 1690], '.f.hf.h.h.'],
];
/** The middle of the hedge along the path: as far from it as the game's path is wide, about a metre east of where the survey has it. From z 1550 on. */
const HEDGE = [[2197.3, 1550.5], [2201.9, 1562.9], [2206.4, 1576.7], [2215.8, 1609.4], [2225.4, 1643.2], [2237.1, 1684.6], [2244.4, 1710]];

/** x of the hedge at this z. */
const hedgeAt = (z) => {
  const i = Math.max(1, HEDGE.findIndex((p) => p[1] > z)), [[x0, z0], [x1, z1]] = [HEDGE[i - 1], HEDGE[i]];
  return x0 + ((x1 - x0) * (z - z0)) / (z1 - z0);
};
const line = (...points) => points.flatMap(([x, z]) => [Math.round(x * 10), Math.round(-z * 10)]); // decimetres, x east and y north

const fence = [], hedge = [line(...HEDGE)];
for (const [[x0, z0], [x1, z1], parts] of ROWS) {
  const long = Math.hypot(x1 - x0, z1 - z0), out = [-(z1 - z0) / long, (x1 - x0) / long]; // away from the house
  [...parts].forEach((part, k) => {
    if (part === '.') return;
    const s = k / (parts.length - 1), at = (m) => [x0 + (x1 - x0) * s + out[0] * m, z0 + (z1 - z0) * s + out[1] * m];
    let end = DEEP;
    while (at(end)[0] - hedgeAt(at(end)[1]) > 0.8) end += 0.25;
    fence.push(line(at(0.3), at(part === 'f' ? end : DEEP)));
    if (part === 'h') hedge.push(line(at(DEEP + 0.5), at(end)));
  });
}

/** One more district for traced-fences.js. */
export const ROW_EDGES = { wall: [], blocks: [], fence, steel: [], railing: [], hedge, area: [21950, -15500, 22100, -15280, 22570, -16900, 22440, -17110] };
