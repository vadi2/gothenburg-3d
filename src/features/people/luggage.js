import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { part, tube, wheeled, GRIP } from './pram.js';

// Suitcases on wheels, around the Central Station and the bus terminal. Pulled along behind, tipped over their wheels; whoever
// stops stands theirs upright beside them. The handle is always exactly in the hand: the tilt follows from how high that is.
// Built upright: the origin is on the ground below the wheels, the owner on the side of +z. Metres.
export const POSE_PULL = 2.82;           // right hand on the handle, + 0.06 for one who stands: see pplPose in people-body.js
export const HAND = { x: -0.27, pull: [0.9, -0.19], stand: [1.0, 0.28] }; // of somebody of size 1: to the right, height and distance ahead
const LONG = [1.1, 1.0], REACH = 80, MOST = 48; // length up to the handle, pulled and standing; m from the camera; at once
const SWING = 0.7; // rad between the owner's way and that of the case, at most: the wrist turns no further, except round a corner
const DODGE = [0, 0.1, -0.1, 0.2, -0.2, 0.35, -0.35, 0.5, -0.5, 0.7, -0.7, 0.9, -0.9], SPACE = 0.2; // rad to try beside that until nothing is in the way; m between the wheels and a wall
const WHEEL = 0.03, SHELLS = ['#1c1d20', '#1c1d20', '#232c42', '#5b6166', '#8d9396', '#6d2329', '#2f5a5c', '#a2875f'];

function suitcase() {
  const out = [], add = (geo, color, more) => out.push(part(geo, color, more)), shell = { role: 1 }, w = 0.36, h = 0.55, deep = 0.22, y0 = 0.065, z0 = -0.125;
  add(new RoundedBoxGeometry(w, h, deep, 3, 0.045).translate(0, y0 + h / 2, z0), '#fff', shell);
  for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) { // ribs of the shell
    if (s > 0 && Math.abs(i) === 2) continue; // room for the tubes
    add(new THREE.CylinderGeometry(0.009, 0.009, h - 0.12, 6).scale(1.5, 1, 0.55).translate(i * 0.045, y0 + h / 2, z0 + s * deep / 2), '#fff', shell);
  }
  add(new RoundedBoxGeometry(w + 0.005, h + 0.005, 0.012, 2, 0.04 / 7).translate(0, y0 + h / 2, z0), '#17181a'); // the zip round the middle
  for (const s of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.0085, 0.0085, GRIP.y - 0.6, 7).translate(s * 0.075, (GRIP.y + 0.6) / 2, -0.03), '#a9adb0');
    for (const z of [0, -0.235]) {
      add(new THREE.CylinderGeometry(WHEEL, WHEEL, 0.022, 12).rotateZ(Math.PI / 2).translate(s * 0.135, WHEEL, z), '#1a1a1b', { hub: [WHEEL, z] });
      add(new THREE.BoxGeometry(0.038, 0.045, 0.04).translate(s * 0.135, 0.062, z), '#26272a');
    }
  }
  add(tube([[-0.085, GRIP.y - 0.02, -0.03], [-0.07, GRIP.y, -0.03], [0, GRIP.y + 0.003, -0.03], [0.07, GRIP.y, -0.03], [0.085, GRIP.y - 0.02, -0.03]], 0.014, 12, 7), '#1d1d1f');
  add(tube([[-0.07, y0 + h - 0.004, z0], [-0.05, y0 + h + 0.022, z0], [0.05, y0 + h + 0.022, z0], [0.07, y0 + h - 0.004, z0]], 0.008, 10, 5), '#1d1d1f');
  return out;
}

export function chooseCase(p) {
  return { x: 0, z: 0, off: 0, dye: new THREE.Color(SHELLS[(((p.seed * 31.1) % 1) * SHELLS.length) | 0]), stand: 0, ground: null };
}

export function createLuggage(ctx, night) {
  const all = wheeled(ctx, night, suitcase(), 'suitcases', MOST), { m } = all, spots = [];
  let turn = 0;
  return {
    mesh: all.mesh, begin() { all.begin(); turn++; }, end: all.end,
    /** The suitcase of p, who stands at (x, y, z) facing h, d metres from the camera. ground(x, z): height of what is drawn there. solid(x, z): is there a wall? */
    add(g, p, x, y, z, h, d, dt, ground, solid) {
      const n = all.n(), c = p.luggage;
      if (d > REACH || n === MOST) return;
      if (c.turn !== turn - 1) c.ground = null; // out of view until now, as in pram.js
      c.turn = turn;
      c.stand += Math.max(-dt * 1.8, Math.min(dt * 1.8, (g.v < 0.25 ? 1 : 0) - c.stand));
      const t = c.stand * c.stand * (3 - 2 * c.stand), mix = (i) => (HAND.pull[i] + (HAND.stand[i] - HAND.pull[i]) * t) * p.size;
      const side = HAND.x * p.size, hand = mix(1), hx = x + Math.cos(h) * side + Math.sin(h) * hand, hz = z - Math.sin(h) * side + Math.cos(h) * hand;
      const long = (LONG[0] + (LONG[1] - LONG[0]) * t) * p.size;
      let a = c.tilt ?? 0.6, off = c.ground === null ? 0 : c.off;
      if (t >= 0.5) off -= Math.max(-dt * 3, Math.min(dt * 3, off)); // one that stands is parallel to its owner
      else {
        // In a turn it trails: the wheels roll to where the hand is, and do not swing out through the wall behind.
        if (c.ground !== null) { const u = Math.atan2(hx - c.x, hz - c.z) - h; off = Math.max(-SWING, Math.min(SWING, u - Math.round(u / (2 * Math.PI)) * 2 * Math.PI)); }
        const far = long * Math.sin(a) + SPACE, free = (v) => { const u = h + off + v, i = hx - Math.sin(u) * far, j = hz - Math.cos(u) * far, l = Math.cos(u) * SPACE, w = Math.sin(u) * SPACE; return !solid(i + l, j - w) && !solid(i - l, j + w); };
        let out = DODGE.find(free) ?? 0;
        if (out) for (let k = 0, wall = 0; k < 5; k++) { const v = (wall + out) / 2; if (free(v)) out = v; else wall = v; } // just past it: with whole steps the case shakes
        off += out;
        if (c.ground !== null) off = Math.max(c.off - dt * 6, Math.min(c.off + dt * 6, off)); // whoever sets off beside a wall
      }
      c.off = off;
      const way = h + off, sin = Math.sin(way), cos = Math.cos(way);
      const at = (ahead) => [hx + sin * ahead, hz + cos * ahead];
      const high = ground(...at(-long * Math.sin(a)));
      c.ground = c.ground === null ? high : c.ground + (high - c.ground) * Math.min(1, dt * 12); // bumps over the kerb
      a = c.tilt = Math.acos(Math.max(0.5, Math.min(1, (y + mix(0) - c.ground) / long)));
      const s = Math.sin(a), k = Math.cos(a), [px, pz] = at(0.03 * k - long * s), o = n * 16; // the handle is 3 cm behind the wheels
      c.x = px; c.z = pz;
      m[o] = cos; m[o + 1] = 0; m[o + 2] = -sin; m[o + 3] = 0;
      m[o + 4] = sin * s; m[o + 5] = k; m[o + 6] = cos * s; m[o + 7] = 0;
      m[o + 8] = sin * k; m[o + 9] = -s; m[o + 10] = cos * k; m[o + 11] = 0;
      m[o + 12] = px; m[o + 13] = c.ground; m[o + 14] = pz; m[o + 15] = 1;
      if (g.shown > 0.5 && p.gone < 0.5) {
        const spot = (spots[n] ??= {});
        spot.x = px - sin * 0.1; spot.y = c.ground; spot.z = pz - cos * 0.1; spot.h = way;
        ctx.pramSpots.push(spot);
      }
      all.put(0, (g.phase / (Math.PI * 2)) * 1.42, 1 - g.shown * (1 - p.gone), long, c.dye, g.lx - x, g.lz - z);
    },
  };
}
