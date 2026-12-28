// Looking around while riding: how far the view is turned away from the way ahead. src/features/look-around.js (mouse,
// touch, Q and E) and gamepad.js (right stick) turn it, camera.js follows it. Once you ride on, it turns back by itself.
const UP = -0.5, DOWN = 0.7;  // rad: furthest up at the roofs, and down on the rider from above; on foot walk.js has its own
const REST = 1.5;             // s after the last turn before it goes back
const BACK = 1.6;             // rad/s at most on the way back
const MOVING = 1;             // m/s: standing still you may look as long as you like

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function createLook() {
  let idle = Infinity, up = UP, down = DOWN;
  return {
    yaw: 0,      // rad, > 0 to the left, like the heading
    pitch: 0,    // rad, > 0 from higher up, looking down
    held: false, // a finger or button is still down
    turn(yaw, pitch) {
      this.yaw = wrap(this.yaw + yaw);
      this.pitch = Math.min(down, Math.max(up, this.pitch + pitch));
      idle = 0;
    },
    limits(highest = UP, lowest = DOWN) { up = highest; down = lowest; },
    reset() { this.yaw = this.pitch = 0; this.held = false; idle = Infinity; },
    step(dt, speed) {
      idle = this.held ? 0 : idle + dt;
      if (idle < REST || Math.abs(speed) < MOVING) return;
      const k = 1 - Math.exp(-2 * dt), most = BACK * dt * Math.min(1, (idle - REST) * 2); // sets off gently
      for (const a of ['yaw', 'pitch']) this[a] -= Math.min(most, Math.max(-most, this[a] * k));
    },
  };
}
