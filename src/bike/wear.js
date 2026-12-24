// Where the player's bike and shoes get dirty: one number per vertex, 0 (clean) to 1, which the shader in materials.js
// breaks up into road dust. Meshes without the numbers stay clean.
import * as THREE from 'three';
import { CRANK, R } from './electric-bike.js';
import { SHIN, THIGH } from './rider-body.js';

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const near = (d, w) => Math.exp(-((d / w) ** 2));

/** Each takes a place on its own model, in metres, and the y of the normal there. */
export const WEAR = {
  // Origin at the hub: dust on the tread, less on the walls and the rim, hardly any on the motor.
  wheel(x, y, z) {
    const r = Math.hypot(y, z);
    return r > R - 0.036 ? 0.1 + 0.5 * smooth(R - 0.014, R - 0.002, r) : r > R - 0.07 ? 0.14 : 0.07;
  },
  // Bike space: splashed up from the road, worst around the cranks, and dust that settles on top. Black paint shows every bit of it.
  bike(x, y, z, up) {
    return 0.17 * smooth(0.56, 0.22, y) + 0.08 * near(Math.hypot(y - CRANK[1], z - CRANK[2]), 0.09) + (y < 0.9 ? 0.05 * Math.max(0, up) : 0);
  },
  crank: (x, y, z) => 0.1 + 0.12 * smooth(0.07, 0.02, Math.hypot(y, z)),
  pedal: () => 0.32,
  // The shoes, from the soles up, and a little on the turned-up hems.
  body(x, y, z) {
    const sole = y + THIGH + SHIN; // 0 at the ankle, -0.085 on the ground
    return sole > 0.08 ? 0 : 0.1 * smooth(0.08, 0.03, sole) + 0.6 * smooth(-0.045, -0.085, sole) + 0.25 * smooth(0.13, 0.19, z) * smooth(0, -0.04, sole);
  },
};

export function wear(geometry, where) {
  const p = geometry.attributes.position, n = geometry.attributes.normal, grime = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) grime[i] = Math.min(1, where(p.getX(i), p.getY(i), p.getZ(i), n.getY(i)));
  geometry.setAttribute('grime', new THREE.BufferAttribute(grime, 1));
}
