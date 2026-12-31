// The chase camera: low behind the rider, looking down the street rather than at the asphalt.
//  - It has weight: it follows turns, kerbs and pace a little late, and springs softly.
//  - Beside a wall it drifts to the open side, so that the city stays in view and not a facade.
//  - With a wall right behind the rider it swings out to an open side, and the rider always stays in the picture.
//  - Whoever looks around (look.js) moves it round the rider.
//  - It keeps out of walls, and only banks slightly in corners (not at all with "reduce motion").
import * as THREE from 'three';
import { paceLens } from '../core/lens-fade.js';

const UP = 1.95;                  // m above the rider
// The lens. A wide one stretches the houses at the edge and gives a game away; a longer one from further back shows the
// rider as large and the street as the eye knows it. An upright picture is narrow enough as it is and keeps the wide one.
const WIDE = { back: 4.9, fov: 56, fast: 10 }, LONG = { back: 6.1, fov: 46, fast: 8 }; // m behind the rider, degrees, degrees added at full speed
let BACK = LONG.back, FOV = LONG.fov, FOV_FAST = LONG.fast;
function chooseLens(aspect) {
  const k = THREE.MathUtils.clamp((aspect - 1) / 0.4, 0, 1), mix = (key) => WIDE[key] + (LONG[key] - WIDE[key]) * k;
  BACK = mix('back'); FOV = mix('fov'); FOV_FAST = mix('fast');
}
const NEAR = 1.2, ROOM = 0.5;     // m: closest it comes, and what it keeps from walls
const SWING_SPEED = 1.8;          // rad/s
const TURN = 3.2;                 // rad/s: the view never turns faster
const AHEAD = 8, LOOK_UP = 2.9;   // m: where it looks, ahead of the rider and above the ground
const SIDE = 1.2, SEE = 4.5;      // m: furthest drift to the side; how far walls beside the rider matter
const CAR_ROOM = 0.4;             // m it keeps from parked cars, when it drifts to the side
const ROOF = 0.3;                  // m below a ceiling
const TOO_LOW = 2; // m, where the ground comes this near to a roof the camera stays above it
const KEEP_IN = 0.5;               // how far from the middle the rider may slide, as a share of half the view
const HEAD = 1.5, KEEP_UP = 0.72; // m: the rider's head, and how far down the picture it may be, as a share of half the view
const WHEEL = 0.6, WHEELS_IN = 0.93, CLOSE = 3; // m: rear tyre behind the rider; how far down the picture it may be; nearer than this (m) it need not be in it
const TIGHT = 3, SWINGS = [0.5, 0.9, 1.3, 1.7]; // with less than this behind the rider (m), it tries these angles to both sides
const DROP = 5, CLIMB = 12;       // 1/s: how soon it is down again after ground that lifted it, and how soon it is up
const SOON = 0.4;                 // s: it begins to rise so long before it comes over a bank
const BANK = 0.06;                // share of the rider's lean

const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function createChaseCamera(ctx, player) {
  const cam = { yaw: 0, aim: 0, y: 0, rise: 0, side: 0, sideTo: 0, swing: 0, swingTo: 0, look: 0, pitch: 0, back: BACK, backV: 0, up: 9, lift: 0, held: 0, heldV: 0 };
  const look = new THREE.Vector3();
  const stood = new THREE.Vector3(), was = new THREE.Quaternion();
  let sinceProbe = 0, turning = false;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const wall = (x, z) => { const c = ctx.blockedAt(x, z); return !!c && c.kind !== 'water' && c.kind !== 'pit'; }; // water and open pits do not block the view

  /** How far behind the rider the camera can go before a wall gets in between. */
  function freeBack(want, swing = cam.swing) {
    const { x, z } = player.position, a = cam.yaw + cam.look + swing, s = Math.sin(a), c = Math.cos(a), k = cam.side / BACK;
    for (let d = NEAR; d < want + ROOM; d += 0.5) {
      if (wall(x - (s + c * k) * d, z - (c - s * k) * d)) return Math.max(NEAR, d - ROOM);
    }
    return want;
  }

  /** Metres to the first wall on one side (1 = right, -1 = left), at the camera, the rider and just ahead. */
  function open(side) {
    const { x, z } = player.position, s = Math.sin(cam.yaw + cam.look), c = Math.cos(cam.yaw + cam.look);
    for (let d = 0.75; d < SEE; d += 0.75) {
      for (const a of [-BACK, 0, 4]) if (wall(x + s * a - c * d * side, z + c * a + s * d * side)) return d;
    }
    return SEE;
  }
  function chooseSide() {
    const right = open(1), left = open(-1), to = THREE.MathUtils.clamp((right - left) / 3, -1, 1) * SIDE;
    cam.sideTo = Math.sign(to) * Math.min(Math.abs(to), Math.max(0, (to > 0 ? right : left) - ROOM - 0.4));
    // Nor out over a row of parked cars, which are no walls. It looks a little ahead and back too: one empty place must not make it sway.
    const { x, y, z } = player.position, s = Math.sin(cam.yaw + cam.look), c = Math.cos(cam.yaw + cam.look);
    const overCar = (side) => [0, 4, -4].some((d) => ctx.parkedAt?.(x + s * (d - BACK) - c * side, z + c * (d - BACK) + s * side, y, CAR_ROOM));
    for (let i = 0; i < 3 && cam.sideTo && overCar(cam.sideTo); i++) cam.sideTo = i < 2 ? cam.sideTo / 2 : 0;
  }

  /** No room behind: the smallest swing with enough of it, else the one with most. Stays where it is while that will do. */
  function chooseSwing() {
    if (freeBack(BACK, 0) >= (cam.swingTo ? TIGHT + 0.6 : TIGHT)) { cam.swingTo = 0; return; }
    if (cam.swingTo && freeBack(BACK, cam.swingTo) >= TIGHT) return;
    let best = 0, most = freeBack(BACK, 0) + 0.5;
    const tryAll = (list) => { for (const a of list) if (most < TIGHT) { const d = freeBack(BACK, a); if (d > most) { most = d; best = a; } } };
    if (Math.abs(cam.swing) > 0.2) tryAll(SWINGS.map((a) => a * Math.sign(cam.swing))); // rather not across to the other side
    tryAll(SWINGS.flatMap((a) => [a, -a]));
    cam.swingTo = best;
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
    const wrapped = wrap(off);
    if (Math.abs(wrapped) <= most) return;
    const to = rider + Math.sign(wrapped) * most, far = Math.hypot(x, z);
    target.x = eye.x + Math.sin(to) * far; target.z = eye.z + Math.cos(to) * far;
  }

  /** The same up and down: squeezed in close behind, the camera would look out over the rider's head. */
  function keepLow(eye, target) {
    const p = player.position, far = Math.hypot(target.x - eye.x, target.z - eye.z), near = Math.hypot(p.x - eye.x, p.z - eye.z);
    const low = Math.atan2(p.y + HEAD - eye.y, near) + KEEP_UP * ctx.camera.fov * Math.PI / 360 - Math.min(0, cam.pitch); // unless you look up
    target.y = Math.min(target.y, eye.y + Math.tan(low) * far);
    // Uphill the view tilts up with the street, but not so far that the wheels drop out of the picture. From close by, they do.
    const tyre = Math.atan2(p.y - WHEEL * Math.max(0, cam.rise) / AHEAD - eye.y, Math.max(0.1, near - WHEEL)) + WHEELS_IN * ctx.camera.fov * Math.PI / 360 - Math.min(0, cam.pitch);
    const over = target.y - (eye.y + Math.tan(tyre) * far);
    if (over > 0) target.y -= over * THREE.MathUtils.smoothstep(near, CLOSE, CLOSE + 2);
  }

  /** How high above the ground the camera may be: gateways are low. The rider gets there first, so it ducks in time.
   *  Uphill the way in is the lowest part: look where the camera will be a little later, too. */
  function headroom() {
    const { x, y, z } = player.position, a = cam.yaw + cam.look + cam.swing, s = Math.sin(a), c = Math.cos(a);
    const soon = Math.max(0.8, Math.abs(player.speed) * 0.3);
    let room = 3.2 + Math.max(0, Math.sin(cam.pitch)) * BACK; // more than it ever needs
    for (const d of [0, cam.back / 2, cam.back - 2 * soon, cam.back - soon, cam.back]) {
      const roof = ctx.roofAt(x - s * d, z - c * d);
      if (roof && roof.under > y && roof.under - ctx.heightAt(x - s * d, z - c * d, y) > TOO_LOW) room = Math.min(room, roof.under - y - ROOF);
    }
    return room;
  }

  /** Where it stands so far (m) behind the rider: x, z. */
  function spot(back) {
    const p = player.position, side = cam.side * (cam.back / BACK), at = cam.yaw + cam.look + cam.swing, s = Math.sin(at), c = Math.cos(at);
    return [p.x - s * back - c * side, p.z - c * back + s * side];
  }
  /** How far ground of this height lifts it, m, over a rider at height y. Without the look up or down: that has its own pace. */
  const liftOver = (ground, y = cam.y) => Math.max(0, ground + 1 - y - Math.min(UP + Math.max(0, BACK - cam.back) * 0.3, cam.up));
  /** The same for the ground it is about to come over: the bank beside a path may be as steep as a wall. */
  function liftSoon() {
    const { y } = player.position, far = Math.min(cam.back - NEAR, player.speed * SOON);
    let most = 0;
    for (let d = far; d > 0; d -= 0.7) { const [x, z] = spot(cam.back - d); most = Math.max(most, liftOver(ctx.heightAt(x, z, y), Math.min(cam.y, y))); } // off a bank itself it will soon be as low as the rider
    return most;
  }

  const setFov = (fov) => {
    if (Math.abs(ctx.camera.fov - fov) < 0.01) return;
    ctx.camera.fov = fov; ctx.camera.updateProjectionMatrix();
  };

  const chase = {
    /** Write where the camera sits and what it looks at. */
    view(eye, target) {
      const p = player.position, squeeze = Math.max(0, BACK - cam.back), side = cam.side * (cam.back / BACK);
      const [x, z] = spot(cam.back);
      const y = cam.y + Math.min(UP + squeeze * 0.3 + Math.sin(cam.pitch) * cam.back, cam.up); // squeezed in: over the rider's shoulder
      const ground = ctx.heightAt(x, z, p.y); // higher ground behind the rider lifts it
      cam.lift = liftOver(ground);
      eye.set(x, Math.max(y + Math.max(cam.lift, cam.held), ground + 1), z);
      // A little further out than the camera itself: the view turns slightly away from the wall.
      const s = Math.sin(cam.aim + cam.look), c = Math.cos(cam.aim + cam.look), out = side * 1.5;
      target.set(p.x + s * AHEAD - c * out, cam.y + LOOK_UP + cam.rise * 0.75 * Math.cos(cam.look) - squeeze * 0.2 - Math.tan(cam.pitch) * AHEAD, p.z + c * AHEAD + s * out);
      keepIn(eye, target);
      keepLow(eye, target);
    },
    /** Straight behind the rider, at rest. */
    reset() {
      chooseLens(ctx.camera.aspect);
      cam.yaw = cam.aim = player.heading; cam.y = player.position.y; cam.rise = riseAhead();
      cam.look = player.look.yaw; cam.pitch = player.look.pitch;
      chooseSide(); cam.side = cam.sideTo;
      cam.swingTo = 0; chooseSwing(); cam.swing = cam.swingTo;
      cam.back = freeBack(BACK); cam.backV = 0;
      cam.up = headroom(); cam.held = cam.heldV = 0;
      turning = false;
    },
    /** While flying and landing. */
    rest() { chooseLens(ctx.camera.aspect); setFov(FOV); turning = false; },
    update(dt, lean, topSpeed) {
      chooseLens(ctx.camera.aspect);
      const p = player.position, h = player.heading, v = Math.abs(player.speed), ease = (rate) => 1 - Math.exp(-rate * dt);
      const behind = (yaw) => wrap(h - yaw);
      cam.yaw += behind(cam.yaw) * ease(4);  // where the camera stands...
      cam.aim += behind(cam.aim) * ease(10); // ...and, sooner, where it looks
      const turned = wrap(player.look.yaw - cam.look) * ease(14), tipped = (player.look.pitch - cam.pitch) * ease(14);
      cam.look = wrap(cam.look + turned); cam.pitch += tipped;
      cam.y += (p.y - cam.y) * ease(10); // kerbs and steps
      cam.rise += (riseAhead() - cam.rise) * ease(2.5);
      if ((sinceProbe += dt) > 0.1) { sinceProbe = 0; chooseSide(); chooseSwing(); }
      cam.side += (cam.sideTo - cam.side) * ease(1.8);
      cam.swing += THREE.MathUtils.clamp((cam.swingTo - cam.swing) * ease(3), -SWING_SPEED * dt, SWING_SPEED * dt);
      const free = freeBack(BACK + v * 0.12);
      // Critically damped spring: starts and stops softly. Quickly out of a wall, gently back.
      const w = free < cam.back ? 12 : 3, gap = cam.back - free, k = (cam.backV + w * gap) * dt, e = Math.exp(-w * dt);
      cam.backV = (cam.backV - w * k) * e;
      cam.back = Math.max(NEAR, free + (gap + k) * e);
      cam.up += (headroom() - cam.up) * ease(6);
      // ...and past the edge of a cliff it comes down softly, on a spring like that of cam.back. In front of one it rises in time.
      const held = cam.held, to = Math.max(cam.lift, liftSoon()), over = held - to, rate = over < 0 ? CLIMB : DROP, pull = (cam.heldV + rate * over) * dt, fade = Math.exp(-rate * dt);
      cam.heldV = (cam.heldV - rate * pull) * fade;
      cam.held = to + (over + pull) * fade;
      stood.copy(ctx.camera.position);
      chase.view(ctx.camera.position, look);
      if (cam.lift >= cam.held) { cam.held = cam.lift; cam.heldV = dt > 0 ? Math.min(0, (cam.lift - held) / dt) : 0; }
      paceLens(stood.distanceTo(ctx.camera.position), dt);
      ctx.camera.lookAt(look);
      if (!calm.matches) ctx.camera.rotateZ(lean * BANK);
      if (turning) ctx.camera.quaternion.copy(was.rotateTowards(ctx.camera.quaternion, TURN * dt + 2 * Math.hypot(turned, tipped))); // looking around as fast as you like
      else { was.copy(ctx.camera.quaternion); turning = true; }
      setFov(ctx.camera.fov + (FOV + FOV_FAST * Math.min(1, v / topSpeed) ** 2 - ctx.camera.fov) * ease(3));
    },
  };
  return chase;
}
