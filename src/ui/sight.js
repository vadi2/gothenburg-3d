// What can be seen from where the camera is: for the names on the skyline and the way of the sun, which end at the first house.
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
/** Where a place of the world is on the screen: {x, y, on}. `on`: in front of the camera and within the window. */
export function onScreen(camera, x, y, z, out = {}) {
  point.set(x, y, z).project(camera);
  out.x = (point.x + 1) / 2 * innerWidth;
  out.y = (1 - point.y) / 2 * innerHeight;
  out.on = point.z < 1 && Math.abs(point.x) <= 1 && Math.abs(point.y) <= 1;
  return out;
}
