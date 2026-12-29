// Look around while riding: drag with the mouse, or with a thumb on the right part of a touch screen, or hold Q or E.
// On foot you walk where you look, and Q and E are steps to the side: bike/walk.js.
// The city follows the pointer, as on the map. The right stick of a gamepad does the same, see gamepad.js.
import { keys } from '../core/keys.js';
import { STICK_SIDE } from './touch-controls.js';

const MOUSE = 0.0045, TOUCH = 0.009; // rad per pixel
const KEYS = 2;                      // rad/s

export default {
  name: 'look-around',
  order: 1, // needs nothing from the city
  init(ctx) {
    const canvas = ctx.renderer.domElement, { look } = ctx.player;
    let id = null, x = 0, y = 0, rate = 0;
    const release = () => { if (id !== null) { id = null; look.held = false; } };

    canvas.addEventListener('pointerdown', (e) => {
      if (id !== null || ctx.mode !== 'ride') return;
      if (e.pointerType === 'touch' && e.clientX < innerWidth * STICK_SIDE) return; // that thumb steers
      id = e.pointerId; x = e.clientX; y = e.clientY; rate = e.pointerType === 'touch' ? TOUCH : MOUSE;
    });
    addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      look.held = true;
      look.turn((e.clientX - x) * rate, (y - e.clientY) * rate * 0.6);
      x = e.clientX; y = e.clientY;
    });
    for (const type of ['pointerup', 'pointercancel']) addEventListener(type, (e) => { if (e.pointerId === id) release(); });
    addEventListener('blur', release);
    canvas.addEventListener('contextmenu', (e) => { if (ctx.mode === 'ride') e.preventDefault(); }); // the right button drags too

    ctx.onUpdate((dt) => {
      if (ctx.mode !== 'ride') { release(); return; }
      const side = (keys.has('KeyQ') ? 1 : 0) - (keys.has('KeyE') ? 1 : 0);
      if (side && !ctx.player.walking) look.turn(side * KEYS * dt, 0);
    });
  },
};
