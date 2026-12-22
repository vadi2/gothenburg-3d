// Gamepad (standard layout, e.g. any Xbox- or PlayStation-style pad):
//   Ride: left stick steers, right trigger pedals (analog), left trigger brakes, A sprints, X back to street, Y fly.
//   Fly:  left stick moves, right stick turns, triggers zoom, A lands.
// Like touch-controls.js it drives player.autopilot only while in use and never replaces somebody else's.

const DEAD = 0.15;
const HELP = {
  ride: 'RT ride · LT brake · left stick steer · A sprint · X back to street · Y fly',
  fly: 'A land here · left stick move · right stick turn · RT/LT zoom',
};

export default {
  name: 'gamepad',
  order: 1, // needs nothing from the city
  init(ctx) {
    const player = ctx.player;
    const drive = { throttle: 0, steer: 0, boost: false };
    const held = new Set();   // keys we hold down on behalf of the fly camera, which only listens to the keyboard
    let connected = false, was = [], lastBumps = 0, lastMode = null, help = null;

    addEventListener('gamepadconnected', () => { connected = true; });
    // Whoever touches another input gets that input's help text back.
    for (const type of ['keydown', 'pointerdown']) addEventListener(type, (e) => { if (e.isTrusted) showHelp(false); });

    function showHelp(on) {
      if (!on && !help) return;
      if (!help) {
        help = Object.assign(document.createElement('div'), { id: 'hud-pad' });
        help.style.cssText = 'font-size: 13px; opacity: .8; margin-top: 6px;';
        document.getElementById('hud').append(help);
      }
      help.hidden = !on;
      document.getElementById('hud-help').hidden = on;
    }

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
      if (!pad) { connected = false; was = []; letGo(); showHelp(false); return; }

      const mode = ctx.mode, now = pad.buttons.map((b) => b.pressed);
      const hit = (i) => now[i] && !was[i];
      const x = axis(pad.axes[0]), y = axis(pad.axes[1]), rx = axis(pad.axes[2]), gas = value(pad, 7), brake = value(pad, 6);
      const active = !!(x || y || rx || gas || brake || now.some(Boolean));
      if (active) showHelp(true);
      if (help && !help.hidden) { const text = HELP[mode === 'fly' ? 'fly' : 'ride']; if (help.textContent !== text) help.textContent = text; }
      if (mode !== lastMode) { letGo(); lastMode = mode; lastBumps = player.bumps; }

      if (mode === 'ride') {
        const up = now[12] ? 1 : 0, down = now[13] ? 1 : 0, side = (now[14] ? 1 : 0) - (now[15] ? 1 : 0); // d-pad
        const boost = !!now[0];
        const throttle = brake || down ? -1 : Math.max(gas, up, boost ? 1 : 0);
        const steer = side || -Math.sign(x) * Math.abs(x) ** 1.5; // fine control near the centre
        if (!player.autopilot || player.autopilot === drive) {
          Object.assign(drive, { throttle, steer, boost });
          player.autopilot = throttle || steer ? drive : null;
        }
        if (player.bumps > lastBumps) pad.vibrationActuator?.playEffect?.('dual-rumble', { duration: 120, strongMagnitude: 0.6, weakMagnitude: 0.3 })?.catch?.(() => {});
        lastBumps = player.bumps;
        if (hit(2)) player.spawnOnRoad(player.position.x, player.position.z);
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
