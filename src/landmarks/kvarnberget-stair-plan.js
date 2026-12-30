// Where the masonry stair from Sankt Eriksgatan up Kvarnberget to Mjölnaregatan stands: only numbers, no three.js. features/stairs.js builds it,
// pipeline/kvarnberget.py makes the ground round it and puts its line on the map. It stood until the tunnel station was dug: read off the city's
// aerial photos of 2015 and 2019 and off the scan of 2022, where the corner platform and the upper flight are left. World metres: x, z;
// low, platform and high: how high its foot, the corner platform and its top lie; half: half its width; west and east: how far the
// platform reaches either way from the corner, along the lower flight: the upper one leaves from it with its full width.
export const KVARNBERGET = {"foot": [-243, -239.3], "corner": [-231.2, -244.2], "top": [-234.5, -230.8], "low": 4.4, "platform": 9.3, "high": 11.6, "half": 1.6, "west": 2.7, "east": 1.7};

const RISE = 0.165, REST = 1.4; // m up for each step; m of a landing
const straight = ([ax, az], [bx, bz], from, to) => { // the line between two points, from so many metres after the first to so many after it
  const l = Math.hypot(bx - ax, bz - az), at = (s) => [ax + ((bx - ax) * s) / l, az + ((bz - az) * s) / l];
  return [...at(from), ...at(to)];
};
const lengthOf = ([ax, az], [bx, bz]) => Math.hypot(bx - ax, bz - az);

/** Even steps from height a to b over `length` metres, in `runs` with landings between them: levels as in core/stair-steps.js. */
function evenSteps(length, a, b, runs) {
  const n = Math.round(Math.abs(b - a) / RISE), rests = runs - 1, tread = (length - rests * REST) / (n - rests + 1), out = [], stops = new Set(Array.from({ length: rests }, (_, i) => Math.round(((i + 1) * n) / runs)));
  for (let k = 0, s = 0; k <= n; k++) { const wide = stops.has(k) ? REST : tread; out.push({ s0: s, s1: s += wide, y: a + ((b - a) * k) / n }); }
  out.at(-1).s1 = length;
  return out;
}

/** Steps that begin so many metres later: the first level is as much longer. */
const joined = (more, levels) => levels.map(({ s0, s1, y }, i) => ({ s0: i ? s0 + more : 0, s1: s1 + more, y }));

/** Its parts: { line, half, levels, rails: [side, from, to] in metres along the line, side -1 left and 1 right, end: with a rail across its far end }. The upper flight begins below the platform, and climbs once it is clear of it. */
export function kvarnbergetParts({ foot, corner, top, low, platform, high, half, west, east } = KVARNBERGET, lift = 0.13) {
  const first = lengthOf(foot, corner), second = lengthOf(corner, top), begin = first - west, deep = west + east;
  const [ux, uz, vx, vz] = [(corner[0] - foot[0]) / first, (corner[1] - foot[1]) / first, (top[0] - corner[0]) / second, (top[1] - corner[1]) / second], turn = ux * vz - uz * vx, bend = ux * vx + uz * vz;
  // Where the edges of the upper flight cross the south edge of the platform: m along it from the corner, and how far up the flight that is.
  const [left, right] = [-1, 1].map((side) => ({ s: (half * (bend - side)) / turn, t: (half * (1 - side * bend)) / turn }));
  const inside = Math.min(left.t, right.t) - 0.1, clear = Math.max(left.t, right.t) - inside, floor = platform - 0.065; // its side stones just below the platform's floor
  return [
    { line: straight(foot, corner, begin, first + east), half, levels: [{ s0: 0, s1: deep, y: platform }], rails: [[-1, 0, deep], [1, west + Math.max(left.s, right.s), deep]], end: true },
    { line: straight(foot, corner, 0, begin), half, levels: evenSteps(begin, low + lift, platform - 0.15, 2), rails: [[-1, 0, begin], [1, 0, begin]] },
    { line: straight(corner, top, inside, second), half, levels: joined(clear, evenSteps(second - inside - clear, floor, high + lift, 3)), rails: [[-1, left.t - inside, second - inside], [1, right.t - inside, second - inside]] },
  ];
}
