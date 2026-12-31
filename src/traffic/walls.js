// Keeps cars off the houses: some streets are drawn wider than the room between the walls, and a lane in its usual place would run
// through a front. Each lane there moves over, and the other way makes room if it can. The same where the kerbs of a street come closer.
const STEP = 1;        // m between the places looked at
const SIDE = 1.25;     // m from the middle of a car to a wall: half a wide car and its mirror
const KERB = 0.75;     // m from the middle of a car to a kerb, as on a narrow street (driveAt)
const PASS = 2.3;      // m between the middles of two cars that meet
const EASE = 0.12;     // m to the side for each metre along: how gently a car moves over
const PARKED = 1;      // m that parked cars may push a lane aside later on
const FAR = 9;         // m: no limit
const LOOK = 0.25;     // m, how exactly a wall is found

/**
 * Sets lane.room, and that of the other way: null, or { lo, hi } where a wall is close: how far right of the middle a car may drive,
 * every STEP m; left and right: how far out the lanes side by side in a one-way street drive at least. free(x, z, dx, dz): no wall there, nor a cycle path along a street where cars drive side by side. Done for a lane when the first car comes: the whole city at once would hold up the traffic.
 */
function findWalls(lane, free) {
  if (lane.reverse && lane.xz[0] > lane.xz[lane.xz.length - 2]) return findWalls(lane.reverse, free); // the same answer, whichever way the first car goes
  lane.room = null;
  if (lane.reverse) lane.reverse.room = null;
  if (lane.highway || lane.bridge) return;
  const { xz, cum, length, reverse } = lane, n = Math.max(1, Math.ceil(length / STEP)), usual = lane.offset + lane.laneGap;
  const walls = [new Float32Array(n + 1).fill(Infinity), new Float32Array(n + 1).fill(Infinity)]; // how far right and left a car may drive
  let any = false;
  for (let k = 0, i = 0; k <= n; k++) {
    const s = Math.min(length, k * STEP);
    while (i < cum.length - 2 && cum[i + 1] < s) i++;
    const j = 2 * i, l = cum[i + 1] - cum[i] || 1, dx = (xz[j + 2] - xz[j]) / l, dz = (xz[j + 3] - xz[j + 1]) / l, x = xz[j] + dx * (s - cum[i]), z = xz[j + 1] + dz * (s - cum[i]);
    const kerb = lane.halfAt ? lane.halfAt(x, z) - KERB : Infinity;
    if (kerb < usual) { walls[0][k] = walls[1][k] = kerb; any = true; }
    for (const side of [1, -1]) {
      const at = (o) => free(x - dz * o * side, z + dx * o * side, dx, dz);
      if (at(usual + PARKED + SIDE) && at(usual + SIDE)) continue; // nothing is so thin that it fits in between
      if (!at(0)) continue; // the street goes through a house
      let o = LOOK;
      while (o < usual + PARKED + SIDE && at(o)) o += LOOK;
      walls[side > 0 ? 0 : 1][k] = Math.min(o - LOOK - SIDE, walls[side > 0 ? 0 : 1][k]); // below 0: past the middle
      any = true;
    }
  }
  if (!any) return;
  const [right, left] = walls.map(ease);
  for (let k = 0; k <= n; k++) if (right[k] + left[k] < 0) { right[k] = (right[k] - left[k]) / 2; left[k] = -right[k]; } // too narrow: halfway
  if (!reverse) {
    lane.room = { lo: left.map((v) => -v), hi: right };
    if (lane.laneGap) { // two lanes side by side: where one has to move over the other makes room, as far as the street goes
      const most = Math.max(usual, lane.half - 0.95);
      lane.room.right = left.map((v, k) => Math.min(right[k], most, PASS - Math.min(usual, v)));
      lane.room.left = right.map((v, k) => Math.min(left[k], most, PASS - Math.min(usual, v)));
    }
    return;
  }
  const edge = Math.max(usual, lane.half - 0.95), mine = new Float32Array(n + 1), theirs = new Float32Array(n + 1); // at least so far to its own side, where two could not pass otherwise
  for (let k = 0; k <= n; k++) {
    let a = Math.min(usual, right[k]), b = Math.min(usual, left[k]);
    if (a + b < PASS) { b = Math.min(left[k], edge, PASS - a); a = Math.min(right[k], edge, PASS - b); }
    mine[k] = a > usual ? a : -FAR; theirs[k] = b > usual ? b : -FAR;
  }
  lane.room = { lo: mine, hi: right };
  reverse.room = { lo: theirs.reverse(), hi: left.reverse() };
}

/** Lowers the values beside a low one, so that they rise and fall gently. */
function ease(w) {
  for (let i = 1; i < w.length; i++) w[i] = Math.min(w[i], w[i - 1] + EASE * STEP);
  for (let i = w.length - 2; i >= 0; i--) w[i] = Math.min(w[i], w[i + 1] + EASE * STEP);
  return w;
}

/** `off` metres right of the middle, s along the lane, or as close to it as the walls allow. */
export function clearOfWalls(lane, s, off) {
  if (lane.room === undefined) findWalls(lane, lane.free);
  if (!lane.room) return off;
  return Math.min(at(lane.room.hi, lane, s), Math.max(at(lane.room.lo, lane, s), off));
}

/** `right` metres right of the middle of a one-way street, or further out where the lane beside it has to move over. Before anything else moves the lane: only here its sign says which of the two it is. */
export function spread(lane, s, right) {
  if (lane.room === undefined) findWalls(lane, lane.free);
  if (!lane.room?.left || !right) return right;
  const more = at(right < 0 ? lane.room.left : lane.room.right, lane, s) - lane.laneGap;
  return more > 0 ? right + Math.sign(right) * more * Math.min(1, Math.abs(right) / lane.laneGap) : right;
}

/** The value of list a, of lane.room, s along the lane. */
function at(a, lane, s) {
  const t = Math.max(0, Math.min(1, s / lane.length)) * (a.length - 1), i = Math.min(a.length - 2, Math.floor(t)), f = t - i;
  return f && a[i + 1] !== a[i] ? a[i] + (a[i + 1] - a[i]) * f : a[i];
}
