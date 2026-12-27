// Cranes that lift containers from a ship to the quay, and the high machines that carry them from there into the yard (T61). Metres; `to(x, y, z)` as in works-beyond.js.
// Their places, width, length and colours come from the city's aerial photo of 2023 (CC0): how far the top of a crane leans on it gives its height. See docs/reference/rya.md.
import * as THREE from 'three';
import { paint } from '../core/landmark-kit.js';
import { beam } from './works-beyond.js';

const LEG = paint('#5c9db5', 'smooth'), SKY = paint('#74b9d0', 'smooth'), PINK = paint('#c4828d', 'smooth'), WHITE = paint('#e4e7e6', 'smooth'), RED = paint('#b5333a', 'smooth'), DARK = paint('#33383a', 'smooth'), WIRE = paint('#3f4547', 'smooth');
const GLASS = paint('#2f3a42', 'pane'), ORANGE = paint('#cf7a3c', 'smooth'), TYRE = paint('#232526', 0);

/**
 * The two makes. `half`: from the middle to a leg; `top`: height of the frame on the legs; `boom`: how high it lies; `apex`: the point that carries it; `back`, `tip`: how far it reaches over the land and over the water from the rail there;
 * `apart`: between its two girders; `house`: width, length, height of the engine house and how far its middle lies from the rail on the land side.
 */
export const MAKES = {
  pink: { half: 11.5, top: 43, boom: 38, apex: 66, back: 38, tip: 76, apart: 8.6, house: [20, 19, 6.2, 7], hull: PINK, roof: PINK, beamHex: PINK },
  blue: { half: 11, top: 53, boom: 47, apex: 72, back: 47, tip: 82, apart: 5, house: [17, 8.5, 5.5, 1.5], hull: WHITE, roof: WHITE, beamHex: SKY },
};
export const GAUGE = 31; // m between the two rails

/** `ground(x, z)`: the height of the rails; each leg stands on its own, for the game's ground is not level there. x of its middle, z of the rail on the land side; the water is south of it. `load`: how far out its trolley stands, from the rail by the water, and how high the hook hangs. */
export function quayCrane(p, to, ground, { x, z, make, load: [out, high] }) {
  const m = MAKES[make], water = z + GAUGE, y0 = Math.min(...[z, water].flatMap((v) => [-m.half, m.half].map((u) => ground(x + u, v)))), at = (u, y, v) => to(x + u, y0 + y, v), legHex = make === 'pink' ? LEG : SKY;
  const bar = (a, b, w, h, hex = legHex) => beam(p, at(...a), at(...b), w, h, hex), rod = (a, b, r, hex = legHex, n = 5) => p.limb(at(...a), at(...b), r, r, hex, n);
  for (const s of [-1, 1]) {
    const u = s * m.half;
    for (const v of [z, water]) {
      const low = (u1) => ground(x + u1, v) - y0, foot = low(u);
      p.limb(at(u, foot + 2.6, v), at(u * 0.96, m.top, v), 1, 0.8, legHex, 4);
      for (const k of [-1, 1]) { // bogies with four wheels, two under each leg
        const y = low(u + k * 3.3), rise = low(u + k * 5.4) - low(u + k * 1.2);
        bar([u + k * 1.2, y - rise / 2 + 0.65, v], [u + k * 5.4, y + rise / 2 + 0.65, v], 0.8, 0.9, RED);
        for (let i = 0; i < 4; i++) { const w = u + k * (1.6 + i * 1.15), h = low(w) + 0.42; p.limb(at(w, h, v - 0.2), at(w, h, v + 0.2), 0.42, 0.42, DARK, 10); }
      }
      bar([u - 3.4, foot + 1.5, v], [u + 3.4, foot + 1.5, v], 1, 1);
    }
    bar([u, 13, z], [u, 13, water], 1.1, 1.5);                    // the frame a lorry drives under
    bar([u * 0.96, m.top - 1, z - 1], [u * 0.96, m.top - 1, water + 1], 1, 1.4);
    rod([u, 14, z], [u * 0.97, m.top - 2, water], 0.45);          // the long brace on either side
    rod([u, 14, water], [u * 0.985, (m.top + 14) / 2, (z + water) / 2], 0.35);
  }
  for (const v of [z, water]) { bar([-m.half, 13, v], [m.half, 13, v], 1.1, 1.5); bar([-m.half, m.top - 1, v], [m.half, m.top - 1, v], 1, 1.4); }
  // The mast: two struts from the legs by the water, two from those on land.
  for (const s of [-1, 1]) {
    p.limb(at(s * m.half * 0.96, m.top, water), at(s * m.apart * 0.5, m.apex, water + 2), 0.6, 0.45, legHex, 5);
    p.limb(at(s * m.half * 0.96, m.top, z), at(s * m.apart * 0.5, m.apex, water + 2), 0.4, 0.35, legHex, 5);
  }
  bar([-m.apart * 0.5 - 0.6, m.apex - 0.6, water + 2], [m.apart * 0.5 + 0.6, m.apex - 0.6, water + 2], 1.2, 1.2, make === 'pink' ? legHex : RED);
  // The boom: two girders with ties between them, a lattice of rods above.
  const v0 = z - m.back, v1 = water + m.tip, n = Math.round((v1 - v0) / 6), g = m.apart / 2, spot = (k) => v0 + ((v1 - v0) * k) / n, tall = make === 'pink' ? 0 : 3;
  for (const s of [-1, 1]) {
    bar([s * g, m.boom, v0], [s * g, m.boom, v1], 0.9, 1.7, m.beamHex);
    bar([s * (g + 1.2), m.boom + 0.2, v0], [s * (g + 1.2), m.boom + 0.2, v1], 0.9, 0.08, DARK);
    for (const up of [0.7, 1.3]) rod([s * (g + 1.65), m.boom + up, v0], [s * (g + 1.65), m.boom + up, v1], 0.04, SKY, 3);
    for (const [v, r] of [[z - m.back * 0.55, 0.22], [water + m.tip * 0.45, 0.22], [water + m.tip * 0.86, 0.22]]) rod([s * m.apart * 0.45, m.apex - 0.4, water + 2], [s * g, m.boom + 1.6, v], r, m.beamHex, 5);
    if (tall) rod([s * 0.9, m.boom + 1.6 + tall, v0], [s * 0.9, m.boom + 1.6 + tall, v1], 0.22, m.beamHex, 5);
  }
  for (let k = 0; k <= n; k++) {
    const v = spot(k), red = make === 'blue' && (k < 2 || k > n - 2) ? RED : m.beamHex;
    bar([-g, m.boom + 0.4, v], [g, m.boom + 0.4, v], 0.45, 0.6, red);
    if (k < n) rod([k % 2 ? -g : g, m.boom + 1.2, v], [k % 2 ? g : -g, m.boom + 1.2, spot(k + 1)], 0.13, m.beamHex, 4);
    if (tall) for (const s of [-1, 1]) { rod([s * g, m.boom + 1.6, v], [s * 0.9, m.boom + 1.6 + tall, v], 0.12, red, 4); if (k < n) rod([s * g, m.boom + 1.6, v], [s * 0.9, m.boom + 1.6 + tall, spot(k + 1)], 0.1, m.beamHex, 4); }
  }
  // The engine house on the frame, or behind it.
  const [wide, long, high2, off] = m.house, hz = z - off, hy = m.top + (make === 'pink' ? -2.8 : 0.6);
  bar([0, hy, hz - long / 2], [0, hy, hz + long / 2], wide, high2, m.hull);
  bar([0, hy + high2, hz - long / 2 - 0.3], [0, hy + high2, hz + long / 2 + 0.3], wide + 0.6, 0.25, m.roof);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) bar([s * (wide / 2 + 0.03), hy + 2.6, hz + (k - 1) * long * 0.3 - 0.9], [s * (wide / 2 + 0.03), hy + 2.6, hz + (k - 1) * long * 0.3 + 0.9], 0.06, 1.1, DARK);
  for (const s of [-1, 1]) for (const e of [-1, 1]) rod([s * wide * 0.4, m.boom, hz + e * long * 0.4], [s * wide * 0.4, hy, hz + e * long * 0.4], 0.3);
  // The trolley under the boom with the driver's cabin, the ropes and the frame that grips a container.
  const v = water + out;
  bar([0, m.boom - 1.1, v - 3.5], [0, m.boom - 1.1, v + 3.5], m.apart + 1.6, 0.9, DARK);
  bar([-g - 1.4, m.boom - 4.2, v - 5.6], [-g - 1.4, m.boom - 4.2, v - 2.4], 2.4, 2.7, WHITE);
  bar([-g - 1.4, m.boom - 4.1, v - 2.42], [-g - 1.4, m.boom - 4.1, v - 2.3], 2.1, 1.9, GLASS);
  for (const s of [-1, 1]) for (const e of [-1, 1]) rod([s * 2.2, m.boom - 1, v + e * 2.4], [s * 3.2, high + 0.9, v + e * 0.9], 0.05, WIRE, 3);
  p.add(...crossbar(at(0, high, v), 12.2, 0.5, 2.2, ORANGE));
  // Stairs up one leg on the side of the land.
  const stair = [m.half + 1.7, z + 0.2], foot = ground(x + m.half, z) - y0 + 2.5, flights = Math.floor((m.top - foot - 0.5) / 4.2);
  for (let k = 0; k < flights; k++) {
    const y = foot + k * 4.2, [a, b] = k % 2 ? [4.6, 0] : [0, 4.6];
    bar([stair[0], y, stair[1] + a], [stair[0], y + 4.2, stair[1] + b], 0.9, 0.16, SKY);
    for (const up of [0.6, 1.1]) rod([stair[0] + 0.45, y + up, stair[1] + a], [stair[0] + 0.45, y + 4.2 + up, stair[1] + b], 0.035, SKY, 3);
    bar([stair[0], y + 4.15, stair[1] + b - 0.6], [stair[0], y + 4.15, stair[1] + b + 0.6], 1.6, 0.1, DARK);
    bar([m.half * 0.98, y + 4.1, stair[1] + 0.4], [m.half * 0.98 + 2.4, y + 4.1, stair[1] + 0.4], 0.2, 0.2, SKY);
  }
}

/** A box that lies east to west: middle, length, height, width. For p.add. */
const crossbar = ([x, y, z], long, high, wide, hex) => [new THREE.BoxGeometry(long, high, wide), hex, new THREE.Matrix4().makeTranslation(x, y + high / 2, z)];

/** A machine that straddles a stack: four legs on eight wheels, open in the middle. x, z of its middle, `turn` degrees from east to south: the way it drives; `box`: the colour of the container it carries, if any. */
export function straddler(p, to, ground, { x, z, turn, box }) {
  const a = (turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), y0 = ground(x, z) + 0.15, at = (u, y, v) => to(x + u * c - v * s, y0 + y, z + u * s + v * c);
  const HIGH = 13.4, LONG = 9, HALF = 2.4;
  for (const v of [-HALF, HALF]) {
    beam(p, at(-LONG / 2, 1.3, v), at(LONG / 2, 1.3, v), 0.9, 1, ORANGE);
    for (const u of [-3.6, -1.2, 1.2, 3.6]) p.limb(at(u, 0.75, v - 0.25), at(u, 0.75, v + 0.25), 0.75, 0.75, TYRE, 12);
    for (const u of [-3.7, 3.7]) beam(p, at(u, 2.2, v), at(u + 0.01, HIGH, v), 0.7, 0.7, ORANGE);
    beam(p, at(-LONG / 2, HIGH, v), at(LONG / 2, HIGH, v), 0.8, 0.9, ORANGE);
    p.limb(at(-3.7, 6.5, v), at(3.7, 6.5, v), 0.12, 0.12, ORANGE, 4);
  }
  for (const u of [-3.7, 3.7]) beam(p, at(u, HIGH + 0.2, -HALF), at(u, HIGH + 0.2, HALF), 0.7, 0.7, ORANGE);
  beam(p, at(-2.6, HIGH + 0.9, 0), at(1, HIGH + 0.9, 0), 3.4, 1.4, DARK);
  beam(p, at(3.2, HIGH - 3, HALF + 1), at(5, HIGH - 3, HALF + 1), 1.6, 2.2, WHITE);
  beam(p, at(4.98, HIGH - 2.7, HALF + 1), at(5.06, HIGH - 2.7, HALF + 1), 1.4, 1.5, GLASS);
  beam(p, at(-6, 7, 0), at(6, 7, 0), 2.2, 0.4, DARK);
  if (box) beam(p, at(-6.09, 4.4, 0), at(6.09, 4.4, 0), 2.44, 2.59, box);
}
