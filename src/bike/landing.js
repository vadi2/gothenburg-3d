// The landing shot: from the fly-over down into the street, gliding in behind the rider.
// Before it starts, every way down is rehearsed: over the roofs, shallow along the street where there is room,
// steeper or from one side where not. The first one that is clear and turns calmly is flown.
import * as THREE from 'three';

const SECONDS = 2.5;    // longer if the view has to turn a lot
const WAYS = [[45, 14], [34, 20], [24, 26], [14, 32], [6, 38], [10, 50], [3, 60]]; // metres behind and above the rider's camera
const SIDES = [0, 0.2, -0.2, 0.45, -0.45, 0.8, -0.8, 1.3, -1.3]; // rad: which side of straight behind
const STEPS = 150;      // of a rehearsal
const CALM = 150;       // degrees per second that the view may turn without counting against a way down
const CLEARANCE = 1;    // m above roofs

/** Starts at the camera's present place and direction. Returns update(dt) => true once it has landed. */
export function createLanding(ctx) {
  const { camera, player } = ctx, end = new THREE.Vector3(), look = new THREE.Vector3(), rider = new THREE.Vector3();
  const start = camera.position.clone(), first = camera.quaternion.clone(), h = player.heading;
  const turn = new THREE.Matrix4(), onRider = new THREE.Quaternion(), onStreet = new THREE.Quaternion();
  player.chaseView(end, look);

  const curveBy = ([back, up], side) => {
    const above = end.clone().add(new THREE.Vector3(-Math.sin(h + side) * back, up, -Math.cos(h + side) * back));
    return new THREE.CubicBezierCurve3(start, start.clone().lerp(above, 0.45).setY(THREE.MathUtils.lerp(start.y, above.y, 0.3)), above, end.clone());
  };
  // Turning between directions, not between points: a point close by would whip the view round.
  const facing = (q, eye, point) => q.setFromRotationMatrix(turn.lookAt(eye, point, camera.up));
  /** Where the camera is and looks at t = 0..1: it finds the rider first, then looks up
   *  the street. glance 0 leaves the rider out: calmer where the camera comes down right over them. */
  function pose(curve, glance, t, position, quaternion) {
    const smooth = (a, b) => THREE.MathUtils.smootherstep(t, a, b);
    curve.getPoint(smooth(0, 1), position);
    rider.copy(player.position); rider.y += 1.2;
    facing(onRider, position, rider); facing(onStreet, position, look);
    quaternion.copy(first).slerp(onRider, smooth(0, 0.7) * glance).slerp(onStreet, smooth(0.3 * glance, 1));
  }

  const p = new THREE.Vector3(), q = new THREE.Quaternion(), before = new THREE.Quaternion();
  /** 0 for a clear and calm way down; otherwise higher the more of it is inside buildings or turns fast. */
  let fastest = 0;        // degrees per second on the way down last rehearsed
  function faults(curve, glance, limit) {
    let sum = 0;
    fastest = 0;
    before.copy(first);
    for (let i = 1; i <= STEPS && sum < limit; i++) {
      pose(curve, glance, i / STEPS, p, q);
      const c = ctx.blockedAt(p.x, p.z);
      if (c && c.kind !== 'water') {
        const above = p.y - ctx.heightAt(p.x, p.z) - (c.data?.h ?? 200) / 10; // h in decimetres
        sum += above < 0 ? 1 : above < CLEARANCE ? 0.2 : 0;
      } else {
        const roof = ctx.roofAt(p.x, p.z); // over a gateway there is a house too
        if (roof && p.y > roof.under && p.y < roof.top + CLEARANCE) sum += p.y < roof.top ? 1 : 0.2;
      }
      fastest = Math.max(fastest, before.angleTo(q) * THREE.MathUtils.RAD2DEG * STEPS / SECONDS);
      before.copy(q);
    }
    return sum + Math.max(0, fastest - CALM) / 10;
  }
  let curve = null, glance = 1, fewest = Infinity, seconds = SECONDS;
  for (const g of [1, 0]) for (const side of SIDES) for (const way of WAYS) {
    if (fewest < 0.5) break; // at most a near miss or a slightly quick turn
    const c = curveBy(way, side), n = faults(c, g, fewest);
    if (n < fewest) { curve = c; glance = g; fewest = n; seconds = SECONDS * Math.max(1, fastest / CALM); }
  }

  let t = 0;
  return (dt) => {
    t = Math.min(1, t + dt / seconds);
    player.chaseView(end, look);
    curve.v3.copy(end);
    pose(curve, glance, t, camera.position, camera.quaternion);
    return t >= 1;
  };
}
