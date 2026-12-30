// What can be seen from where the camera is, and where on the screen: for the names on the skyline, the past of the houses and the pins.
import * as THREE from 'three';

const TALL = 12; // m: a house whose height is not in the data
const SOLID = new Set(['building', 'outskirts']); // not 'landmark': mostly low things, chains and the rims of fountains

/** Height of the roof over (x, z), or of the ground where no house stands. */
export function topAt(ctx, x, z) {
  const c = ctx.blockedAt(x, z), ground = ctx.heightAt(x, z);
  return c && SOLID.has(c.kind) ? ground + (c.data?.h ? c.data.h / 10 : TALL) : ground;
}

/** Whether nothing stands between `from` and what lies `far` metres away in the direction `dir` (length 1). */
export function clearWay(ctx, from, dir, far) {
  const flat = Math.hypot(dir.x, dir.z);
  for (let d = 4; d < far; d += d < 120 ? 4 : d < 600 ? 10 : 25) {
    const y = from.y + dir.y * d;
    if (y > 160 + from.y || flat < 0.05) return true; // above every roof there is on the way
    if (topAt(ctx, from.x + dir.x * d, from.z + dir.z * d) > y) return false;
  }
  return true;
}

const point = new THREE.Vector3();
/** Where a place of the world is on the screen: {x, y, on}. `on`: in front of the camera and within the window, or `edge` times its size. */
export function onScreen(camera, x, y, z, out, edge = 1) {
  point.set(x, y, z).project(camera);
  out.x = (point.x + 1) / 2 * innerWidth;
  out.y = (1 - point.y) / 2 * innerHeight;
  out.on = point.z < 1 && Math.abs(point.x) <= edge && Math.abs(point.y) <= edge;
  return out;
}

const PANELS = '#change-pins .note, #live-card, #clue-hunt, #hud-menu, #hud-prompt, #hud-help.shown, #sky-ui .sun i, #sky-ui .sun b, #sky-ui .more, #credits-link, #updates-link, #contact-link';
/** Boxes [left, top, right, bottom] of what no name in the picture may lie on. */
export const panelBoxes = () => [...document.querySelectorAll(PANELS)].map((e) => e.getBoundingClientRect()).filter((r) => r.width).map((r) => [r.left - 8, r.top - 4, r.right + 8, r.bottom + 4]);
