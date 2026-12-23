// The landing shot: from the fly-over down into the street, gliding in behind the rider.
// The way down is a curve that clears the roofs: shallow along the street where there is room, steeper where not.
import * as THREE from 'three';

const SECONDS = 2.5;
const APPROACHES = [[45, 14], [34, 20], [24, 26], [14, 32], [6, 38]]; // metres behind and above the rider's camera

/** Starts at the camera's present place and direction. Returns update(dt) => true once it has landed. */
export function createLanding(ctx) {
  const { camera, player } = ctx, end = new THREE.Vector3(), look = new THREE.Vector3(), rider = new THREE.Vector3();
  const start = camera.position.clone(), h = player.heading;
  player.chaseView(end, look);

  const curveBy = ([back, up]) => {
    const above = end.clone().add(new THREE.Vector3(-Math.sin(h) * back, up, -Math.cos(h) * back));
    return new THREE.CubicBezierCurve3(start, start.clone().lerp(above, 0.45).setY(THREE.MathUtils.lerp(start.y, above.y, 0.3)), above, end.clone());
  };
  const roofs = (curve) => {
    let hits = 0;
    for (let i = 12; i < 40; i++) {
      const p = curve.getPoint(i / 40), c = ctx.blockedAt(p.x, p.z);
      if (c && c.kind !== 'water' && p.y < ctx.heightAt(p.x, p.z) + (c.data?.h ?? 200) / 10 + 3) hits++; // h in decimetres
    }
    return hits;
  };
  let curve = null, fewest = Infinity;
  for (const a of APPROACHES) {
    const c = curveBy(a), n = roofs(c);
    if (n < fewest) { curve = c; fewest = n; }
    if (!n) break;
  }

  let t = 0;
  const smooth = (a, b) => THREE.MathUtils.smootherstep(t, a, b);
  // Turning between directions, not between points: a point close by would whip the view round.
  const turn = new THREE.Matrix4(), first = camera.quaternion.clone(), onRider = new THREE.Quaternion(), onStreet = new THREE.Quaternion();
  const facing = (q, point) => q.setFromRotationMatrix(turn.lookAt(camera.position, point, camera.up));
  return (dt) => {
    t = Math.min(1, t + dt / SECONDS);
    player.chaseView(end, look);
    curve.v3.copy(end);
    curve.getPoint(smooth(0, 1), camera.position);
    // Find the rider first, then look up and down the street.
    rider.copy(player.position); rider.y += 1.2;
    facing(onRider, rider); facing(onStreet, look);
    camera.quaternion.copy(first).slerp(onRider, smooth(0, 0.7)).slerp(onStreet, smooth(0.3, 1));
    return t >= 1;
  };
}
