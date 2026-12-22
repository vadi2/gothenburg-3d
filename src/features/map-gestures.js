// Moving the fly-over like a map: the ground stays under your fingers.
//   Touch: drag to move, pinch to zoom, twist to turn. A flick glides on.
//   Mouse: drag to move, right-drag to turn and tilt.
// A plain tap or click still lands the bike: main.js listens for the click, which a drag swallows here.
import { Plane, Raycaster, Vector2, Vector3 } from 'three';

const SLOP = { mouse: 4, touch: 12, pen: 8 }; // px a press may wander and still count as a tap
const MIN_DIST = 80, MAX_DIST = 2500;          // as for the mouse wheel in main.js
const MIN_PITCH = 0.35, MAX_PITCH = 1.45;
const GLIDE = 4;                               // 1/s, how quickly a flick runs out
const REACH = 3;                               // most a single move may shift the map, in camera distances

export default {
  name: 'map-gestures',
  order: 1, // needs nothing from the city
  init(ctx) {
    const { fly, camera } = ctx, canvas = ctx.renderer.domElement;
    const down = new Map();             // pointerId -> {x, y, x0, y0} of presses that started on the map
    const glide = new Vector3();
    let live = false, turning = false, pinched = false, swallowClick = false, lastMove = 0;

    const ray = new Raycaster(), ndc = new Vector2(), plane = new Plane(new Vector3(0, 1, 0));
    /** The point of the ground plane drawn at a screen position, or null above the horizon. */
    function ground(x, y) {
      camera.updateMatrixWorld();
      ray.setFromCamera(ndc.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), camera);
      plane.constant = -fly.target.y;
      return ray.ray.intersectPlane(plane, new Vector3());
    }
    /** Middle, spread and angle of the fingers on the map. */
    function grip() {
      const [a, b = a] = down.values();
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, gap: Math.max(20, Math.hypot(b.x - a.x, b.y - a.y)), angle: Math.atan2(b.y - a.y, b.x - a.x) };
    }
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    const reset = () => { down.clear(); live = turning = pinched = false; canvas.style.cursor = ''; };

    canvas.addEventListener('pointerdown', (e) => {
      if (!down.size) swallowClick = false;
      if (ctx.mode !== 'fly' || down.size === 2 || (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2)) return;
      glide.set(0, 0, 0);
      down.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
      turning = e.pointerType === 'mouse' && e.button === 2;
      if (down.size === 2) live = pinched = swallowClick = true;
    });

    addEventListener('pointermove', (e) => {
      const p = down.get(e.pointerId);
      if (!p || ctx.mode !== 'fly') return;
      if (!live) {
        if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < (SLOP[e.pointerType] ?? 8)) return;
        live = swallowClick = true;
        if (e.pointerType === 'mouse') { canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; }
      }
      fly.still = true; // no more idle drift under a map somebody is moving
      const dx = e.clientX - p.x, dy = e.clientY - p.y, before = grip(), held = ground(before.x, before.y);
      p.x = e.clientX; p.y = e.clientY;
      if (turning) {
        fly.yaw -= dx * 0.006;
        fly.pitch = clamp(fly.pitch + dy * 0.004, MIN_PITCH, MAX_PITCH);
        fly.place();
        return;
      }
      const now = grip();
      if (down.size === 2) {
        const twist = now.angle - before.angle;
        fly.yaw += Math.atan2(Math.sin(twist), Math.cos(twist));
        fly.dist = clamp((fly.dist * before.gap) / now.gap, MIN_DIST, MAX_DIST);
        fly.place();
      }
      const under = ground(now.x, now.y);
      if (!held || !under) return;
      const shift = held.sub(under).clampLength(0, fly.dist * REACH);
      fly.target.add(shift);
      fly.place();
      // Speed of the map, for a flick.
      const t = e.timeStamp, dt = clamp((t - lastMove) / 1000, 0.008, 0.1);
      glide.lerp(shift.divideScalar(dt), 0.35);
      lastMove = t;
    });

    const lift = (e) => {
      if (!down.has(e.pointerId)) return;
      down.delete(e.pointerId);
      if (down.size) return;
      // Glide on only after a one-finger flick that was still moving when it ended.
      if (!live || turning || pinched || e.timeStamp - lastMove > 80 || e.type === 'pointercancel') glide.set(0, 0, 0);
      reset();
    };
    addEventListener('pointerup', lift);
    addEventListener('pointercancel', lift);
    addEventListener('blur', reset);
    canvas.addEventListener('contextmenu', (e) => { if (ctx.mode === 'fly') e.preventDefault(); });
    addEventListener('click', (e) => {
      if (swallowClick && e.target === canvas) e.stopPropagation();
      swallowClick = false;
    }, true);

    ctx.onUpdate((dt) => {
      if (ctx.mode !== 'fly') { if (down.size) reset(); glide.set(0, 0, 0); return; }
      if (down.size || !glide.lengthSq()) return;
      fly.target.addScaledVector(glide, dt);
      glide.multiplyScalar(Math.exp(-GLIDE * dt));
      if (glide.length() < fly.dist * 0.01) glide.set(0, 0, 0);
    });
  },
};
