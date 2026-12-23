// The chase camera: low behind the rider, looking down the street rather than at the asphalt.
//  - It has weight: it follows turns, kerbs and pace a little late, and springs softly.
//  - Beside a wall it drifts to the open side, so that the city stays in view and not a facade.
//  - It never goes through a wall, and only banks slightly in corners (not at all with "reduce motion").
import * as THREE from 'three';

const BACK = 4.9, UP = 1.95;      // m behind and above the rider
const NEAR = 1.2, ROOM = 0.5;     // m: closest it comes, and what it keeps from walls
const AHEAD = 8, LOOK_UP = 2.9;   // m: where it looks, ahead of the rider and above the ground
const FOV = 56, FOV_FAST = 10;
const SIDE = 1.2, SEE = 4.5;      // m: furthest drift to the side; how far walls beside the rider matter
const ROOF = 0.3;                  // m below a ceiling
const KEEP_IN = 0.5;               // how far from the middle the rider may slide, as a share of half the view
const BANK = 0.06;                // share of the rider's lean

const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function createChaseCamera(ctx, player) {
  const cam = { yaw: 0, aim: 0, y: 0, rise: 0, side: 0, sideTo: 0, back: BACK, backV: 0, up: 9 };
  const look = new THREE.Vector3();
  let sinceProbe = 0;
  const wall = (x, z) => { const c = ctx.blockedAt(x, z); return !!c && c.kind !== 'water'; }; // water does not block the view

  /** How far behind the rider the camera can go before a wall gets in between. */
  function freeBack(want) {
    const { x, z } = player.position, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), k = cam.side / BACK;
    for (let d = NEAR; d < want + ROOM; d += 0.5) {
      if (wall(x - (s + c * k) * d, z - (c - s * k) * d)) return Math.max(NEAR, d - ROOM);
    }
    return want;
  }

  /** Metres to the first wall on one side (1 = right, -1 = left), at the camera, the rider and just ahead. */
  function open(side) {
    const { x, z } = player.position, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw);
    for (let d = 0.75; d < SEE; d += 0.75) {
      for (const a of [-BACK, 0, 4]) if (wall(x + s * a - c * d * side, z + c * a + s * d * side)) return d;
    }
    return SEE;
  }
  function chooseSide() {
    const right = open(1), left = open(-1), to = THREE.MathUtils.clamp((right - left) / 3, -1, 1) * SIDE;
    cam.sideTo = Math.sign(to) * Math.min(Math.abs(to), Math.max(0, (to > 0 ? right : left) - ROOM - 0.4));
  }

  /** Height difference of the ground ahead, so that the view tilts with a hill instead of staring at it. */
  function riseAhead() {
    const { x, y, z } = player.position, h = player.heading;
    return THREE.MathUtils.clamp(ctx.heightAt(x + Math.sin(h) * AHEAD, z + Math.cos(h) * AHEAD, y) - y, -1.6, 1.6);
  }

  /** An upright phone sees only a narrow strip: turn the view back so that the rider stays in it. Hardly ever needed on a wide screen. */
  function keepIn(eye, target) {
    const p = player.position, { fov, aspect } = ctx.camera, most = KEEP_IN * Math.atan(Math.tan(fov * Math.PI / 360) * aspect);
    const x = target.x - eye.x, z = target.z - eye.z, rider = Math.atan2(p.x - eye.x, p.z - eye.z), off = Math.atan2(x, z) - rider;
    const wrapped = Math.atan2(Math.sin(off), Math.cos(off));
    if (Math.abs(wrapped) <= most) return;
    const to = rider + Math.sign(wrapped) * most, far = Math.hypot(x, z);
    target.x = eye.x + Math.sin(to) * far; target.z = eye.z + Math.cos(to) * far;
  }

  /** How high above the ground the camera may be: gateways are low. The rider gets there first, so it ducks in time. */
  function headroom() {
    const { x, y, z } = player.position, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw);
    let room = 3.2; // more than it ever needs
    for (const d of [0, cam.back / 2, cam.back]) {
      const roof = ctx.roofAt(x - s * d, z - c * d);
      if (roof && roof.under > y) room = Math.min(room, roof.under - y - ROOF);
    }
    return room;
  }

  const setFov = (fov) => {
    if (Math.abs(ctx.camera.fov - fov) < 0.01) return;
    ctx.camera.fov = fov; ctx.camera.updateProjectionMatrix();
  };

  const chase = {
    /** Write where the camera sits and what it looks at. */
    view(eye, target) {
      const p = player.position, squeeze = Math.max(0, BACK - cam.back), side = cam.side * (cam.back / BACK);
      const x = p.x - Math.sin(cam.yaw) * cam.back - Math.cos(cam.yaw) * side, z = p.z - Math.cos(cam.yaw) * cam.back + Math.sin(cam.yaw) * side;
      eye.set(x, Math.max(cam.y + Math.min(UP + squeeze * 0.3, cam.up), ctx.heightAt(x, z, p.y) + 1), z); // squeezed in: over the rider's shoulder
      // A little further out than the camera itself: the view turns slightly away from the wall.
      const s = Math.sin(cam.aim), c = Math.cos(cam.aim), out = side * 1.5;
      target.set(p.x + s * AHEAD - c * out, cam.y + LOOK_UP + cam.rise * 0.75 - squeeze * 0.2, p.z + c * AHEAD + s * out);
      keepIn(eye, target);
    },
    /** Straight behind the rider, at rest. */
    reset() {
      cam.yaw = cam.aim = player.heading; cam.y = player.position.y; cam.rise = riseAhead();
      chooseSide(); cam.side = cam.sideTo;
      cam.back = freeBack(BACK); cam.backV = 0;
      cam.up = headroom();
    },
    /** While flying and landing. */
    rest() { setFov(FOV); },
    update(dt, lean, topSpeed) {
      const p = player.position, h = player.heading, v = Math.abs(player.speed), ease = (rate) => 1 - Math.exp(-rate * dt);
      const behind = (yaw) => Math.atan2(Math.sin(h - yaw), Math.cos(h - yaw));
      cam.yaw += behind(cam.yaw) * ease(4);  // where the camera stands...
      cam.aim += behind(cam.aim) * ease(10); // ...and, sooner, where it looks
      cam.y += (p.y - cam.y) * ease(10); // kerbs and steps
      cam.rise += (riseAhead() - cam.rise) * ease(2.5);
      if ((sinceProbe += dt) > 0.1) { sinceProbe = 0; chooseSide(); }
      cam.side += (cam.sideTo - cam.side) * ease(1.8);
      const free = freeBack(BACK + v * 0.12);
      // Critically damped spring: starts and stops softly. Quickly out of a wall, gently back.
      const w = free < cam.back ? 9 : 3, gap = cam.back - free, k = (cam.backV + w * gap) * dt, e = Math.exp(-w * dt);
      cam.backV = (cam.backV - w * k) * e;
      cam.back = Math.max(NEAR, free + (gap + k) * e);
      cam.up += (headroom() - cam.up) * ease(6);
      chase.view(ctx.camera.position, look);
      ctx.camera.lookAt(look);
      if (!calm.matches) ctx.camera.rotateZ(lean * BANK);
      setFov(ctx.camera.fov + (FOV + FOV_FAST * Math.min(1, v / topSpeed) ** 2 - ctx.camera.fov) * ease(3));
    },
  };
  return chase;
}
