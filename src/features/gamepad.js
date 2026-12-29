// Gamepad (standard layout, e.g. any Xbox- or PlayStation-style pad):
//   Ride: left stick steers, right trigger pedals (analog), left trigger brakes, A sprints, X back to street, Y fly,
//         right stick looks around, B gets off.
//   Walk: left stick walks, also sideways, right stick turns and looks up, A walks faster, B gets on the bike.
//   Fly:  left stick moves, right stick turns, triggers zoom, A lands, B chooses between riding and walking.
//   Both: the View (back) button shows or hides the list of buttons. With the clue hunt on: LB this is the building, the right stick pressed a hint, Menu the album.
//   In a window over the city, such as the album: left stick scrolls, d-pad goes from button to button, A presses, B or Menu closes.
// Like touch-controls.js it drives player.autopilot only while in use and never replaces somebody else's.

import { openDialog } from '../core/keys.js';

const DEAD = 0.15;
const LOOK = 2.6; // rad/s with the right stick all the way

export default {
  name: 'gamepad',
  order: 1, // needs nothing from the city
  init(ctx) {
    const player = ctx.player;
    const drive = { throttle: 0, steer: 0, side: 0, boost: false };
    const held = new Set();   // keys we hold down on behalf of the fly camera, which only listens to the keyboard
    let connected = false, was = [], lastBumps = 0, lastMode = null;

    addEventListener('gamepadconnected', () => { connected = true; });
    // Whoever touches another input gets that input's help back (hud.js lists the buttons while ctx.pad is set).
    for (const type of ['keydown', 'pointerdown']) addEventListener(type, (e) => { if (e.isTrusted) ctx.pad = false; });

    const key = (type, code) => dispatchEvent(new KeyboardEvent(type, { code }));
    const press = (code) => { key('keydown', code); key('keyup', code); };
    function hold(code, down) {
      if (down === held.has(code)) return;
      if (down) held.add(code); else held.delete(code);
      key(down ? 'keydown' : 'keyup', code);
    }
    const letGo = () => {
      for (const code of [...held]) hold(code, false);
      if (player.autopilot === drive) player.autopilot = null;
    };

    // Rescale past the dead zone, so the stick starts from zero instead of jumping.
    const axis = (v = 0) => (Math.abs(v) < DEAD ? 0 : (Math.sign(v) * (Math.abs(v) - DEAD)) / (1 - DEAD));
    const value = (pad, i) => { const v = pad.buttons[i]?.value ?? 0; return v < 0.05 ? 0 : v; };

    ctx.onUpdate((dt) => {
      if (!connected) return;
      const pad = [...navigator.getGamepads()].find((p) => p?.connected && p.mapping === 'standard');
      if (!pad) { connected = false; was = []; letGo(); ctx.pad = false; return; }

      const mode = ctx.mode, now = pad.buttons.map((b) => b.pressed);
      const hit = (i) => now[i] && !was[i], dialog = openDialog();
      if (dialog) { // the album or a large picture lies over the city
        letGo();
        const step = (hit(13) || hit(15) ? 1 : 0) - (hit(12) || hit(14) ? 1 : 0), all = step ? [...dialog.querySelectorAll('button:not(:disabled), a')].filter((b) => b.checkVisibility()) : [], at = all.indexOf(document.activeElement);
        if (step) all.at(at < 0 ? Math.min(step, 0) : (at + step) % all.length)?.focus();
        dialog.scrollTop += axis(pad.axes[1]) * 900 * dt;
        if (hit(0)) document.activeElement?.click?.();
        if (hit(1) || hit(9)) dialog.close();
        was = now;
        return;
      }
      const x = axis(pad.axes[0]), y = axis(pad.axes[1]), rx = axis(pad.axes[2]), ry = axis(pad.axes[3]), gas = value(pad, 7), brake = value(pad, 6);
      const active = !!(x || y || rx || ry || gas || brake || now.some(Boolean));
      if (active) ctx.pad = true;
      if (mode !== lastMode) { letGo(); lastMode = mode; lastBumps = player.bumps; }

      if (hit(8)) press('KeyH');
      if (hit(1)) press('KeyG');
      if (hit(5)) press('KeyC'); // ferry-panel.js
      if (hit(4)) press('KeyX'); // clue-hunt.js, these three
      if (hit(11)) press('KeyI');
      if (hit(9)) press('KeyJ');

      if (mode === 'ride') {
        const up = now[12] ? 1 : 0, down = now[13] ? 1 : 0, side = (now[14] ? 1 : 0) - (now[15] ? 1 : 0); // d-pad
        const boost = !!now[0];
        const walking = player.walking;
        const throttle = walking ? (up || down ? up - down : -y) : brake || down ? -1 : Math.max(gas, up, boost ? 1 : 0);
        const steer = walking ? side : side || -Math.sign(x) * Math.abs(x) ** 1.5; // fine control near the centre
        if (!player.autopilot || player.autopilot === drive) {
          Object.assign(drive, { throttle, steer, side: walking ? -x : 0, boost });
          player.autopilot = throttle || steer || drive.side ? drive : null;
        }
        if (rx || ry) player.look.turn(-rx * LOOK * dt, ry * LOOK * (walking ? 0.6 : 0.4) * dt);
        if (player.bumps > lastBumps) pad.vibrationActuator?.playEffect?.('dual-rumble', { duration: 120, strongMagnitude: 0.6, weakMagnitude: 0.3 })?.catch?.(() => {});
        lastBumps = player.bumps;
        if (hit(2)) player.spawnOnRoad(player.position.x, player.position.z, player.heading);
        if (hit(3)) press('KeyF');
      } else if (mode === 'fly') {
        hold('KeyW', y < -0.35 || !!now[12]); hold('KeyS', y > 0.35 || !!now[13]);
        hold('KeyA', x < -0.35 || !!now[14]); hold('KeyD', x > 0.35 || !!now[15]);
        hold('KeyQ', rx < -0.35); hold('KeyE', rx > 0.35);
        if (gas !== brake) dispatchEvent(new WheelEvent('wheel', { deltaY: (brake - gas) * 1200 * dt }));
        if (hit(0)) press('Enter');
      }
      was = now;
    });
  },
};
