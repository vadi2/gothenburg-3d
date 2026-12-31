// Where the railway of Västlänken leaves its long bridge at Gullbergsvass and goes underground: a round wall of pale concrete closes the cutting, and from its rim a slope of gravel falls towards the
// wood in the south-west and to both sides. The map has a roof there, over the whole of it.
// Plan: the city's aerial photo of 2025. Heights: the map's 4.9 m for the top of the gravel, which falls from there to the ground. Guesses: how far the wall stands up above it, the mouth of the tunnel, which lies in the dark in the photo, and how thick the wall is.
import { paint } from '../../core/landmark-kit.js';

const WALL = paint('#c9c8bf', 'concrete'), GRAVEL = paint('#a08f86', 'ochre'), MOUTH = paint('#17181a', 0);

// m, x to the east and z to the south of the middle of the round wall
const MID = [1410, -872], R = 7.5, THICK = 0.4, RIM = 5.5;
const HALF_ROUND = 3.4, HEAD = 4.5; // the mouth takes up the round wall beyond so many m from the middle, up to its lintel
const WAY = [0.7, -0.714], SIDE = [0.714, 0.7]; // along the railway to the north-east, and to its right
const LONG = [13, 9], END = [6.3, 6.6]; // m of straight wall on the left and the right, and how far from the middle line they end
const along = (t, off) => [WAY[0] * t + SIDE[0] * off, WAY[1] * t + SIDE[1] * off];

// The crest of the slope runs from the wall towards the wood.
const CREST = [[-1.5, 8, 4.9], [-27, 34, 3.7]], FALL = { west: 0.38, east: 0.27 }; // x, z, m above the ground at the wall; m down for every metre away from it
const ROCK = 35; // z from where the bare rock of the hill stands up out of the gravel

/** Where it is too high to ride over: the line at which the gravel is half a metre deep. */
const HEAP = [[-9.7, 0], [-12.7, 4], [-15.8, 8], [-19.7, 16], [-21.9, 20], [-26, 28], [-28, 34], [-24, 34.5], [-14.8, 28], [-6.8, 24], [0, 20], [6.5, 18], [11.8, 14], [14, 10], [14.5, 6], [13.5, 2], [11.3, -1.8], [5.7, 5.6], [0, 7.9], [-5.5, 5.7], [-7.9, 0]];

/** How high the gravel lies at a point. */
function gravel(x, z) {
  const [[ax, az, ah], [bx, bz, bh]] = CREST, dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  const east = (x - ax) * dz - (z - az) * dx > 0;
  return ah + (bh - ah) * t - Math.hypot(x - ax - dx * t, z - az - dz * t) * (east ? FALL.east : FALL.west);
}

/** The wall from the end of its left straight part round to that of the right one. */
const line = (r) => {
  const arc = Array.from({ length: 25 }, (_, i) => { const a = -Math.PI / 2 - (i / 24) * Math.PI; return along(Math.cos(a) * r, Math.sin(a) * r); });
  const more = r - R;
  return [along(LONG[0], -END[0] - more), ...arc, along(LONG[1], END[1] + more)];
};
const INNER = line(R), OUTER = line(R + THICK);

export default [{
  name: 'The end of the railway tunnel at Gullbergsvass', at: [1385, -845], origin: MID, heading: 0, door: [0, 0], fine: true, open: true,
  solids: [...INNER.slice(1).map((b, i) => [INNER[i], b, OUTER[i + 1], OUTER[i]]), HEAP], build,
}];

function build(p, f, drop) {
  const foot = -drop - 0.6;
  for (let i = 1; i < INNER.length; i++) {
    const a = INNER[i - 1], b = INNER[i], c = OUTER[i], d = OUTER[i - 1];
    p.prism([d, c, b, a], foot, RIM, WALL, WALL);
    const mid = [0, 1].map((k) => (a[k] + b[k]) / 2);
    if (mid[0] * WAY[0] + mid[1] * WAY[1] > -HALF_ROUND) continue;
    const n = mid.map((v) => -v / R), at = ([x, z], y) => [x * 0.995, y, z * 0.995]; // the mouth: both tracks run into the dark
    f.quad(MOUTH, at(a, foot), at(b, foot), at(b, HEAD), at(a, HEAD), [n[0], 0, n[1]]);
  }
  slope(p, f);
}

/** The gravel, as a mesh of squares with one line along the crest. It ends just below the ground all round and at the wall. */
function slope(p, f) {
  const STEP = 1.2, S = [-20, 50], D = [-20, 20], TOUCH = R + THICK / 2; // steps along the crest and to both sides of it
  const [[ax, az], [bx, bz]] = CREST, long = Math.hypot(bx - ax, bz - az), u = [(bx - ax) / long, (bz - az) / long];
  /** A point between the walls goes out to the middle of the nearest one, any other stays. The round part first, then the straight ones, which come a little closer to each other. */
  const outside = (x, z) => {
    const t = x * WAY[0] + z * WAY[1], off = x * SIDE[0] + z * SIDE[1], r = Math.hypot(x, z) || 1, right = off > 0 ? 1 : 0;
    if (t <= 0) return r < TOUCH ? [(x * TOUCH) / r, (z * TOUCH) / r] : null;
    const wide = TOUCH + ((END[right] - R) * Math.min(t, LONG[right])) / LONG[right];
    return Math.abs(off) < wide ? along(t, right ? wide : -wide) : null;
  };
  const corner = (s, d) => {
    let x = ax + (u[0] * s - u[1] * d) * STEP, z = az + (u[1] * s + u[0] * d) * STEP;
    const moved = outside(x, z);
    if (moved) [x, z] = moved;
    const over = z > ROCK ? -1 : gravel(x, z) - p.ground(x, z);
    return { at: [x, p.ground(x, z) + Math.max(over, -0.12), z], over: over > 0, within: !!moved };
  };
  for (let s = S[0]; s < S[1]; s++) for (let d = D[0]; d < D[1]; d++) {
    const q = [corner(s, d), corner(s + 1, d), corner(s + 1, d + 1), corner(s, d + 1)];
    if (!q.some((c) => c.over) || q.every((c) => c.within)) continue;
    f.quad(GRAVEL, ...q.map((c) => c.at), [0, 1, 0]);
  }
}
