// Parts of the plants of Rya, for rya-refinery.js and rya-west.js: steel frames full of vessels and pipes, decks of air coolers, columns with platforms. What stands inside a frame is made up (T61).
import { paint } from '../core/landmark-kit.js';
import { beam } from './works-beyond.js';

const STEEL = paint('#7b8386', 'smooth'), RUST = paint('#7a5a48', 'smooth'), SILVER = paint('#a3aaac', 'smooth'), PALE = paint('#dfe0da', 'smooth'), DARK = paint('#4a5054', 'smooth'), GRATE = paint('#63696b', 'smooth'), CONCRETE = paint('#b3ada0', 0);

export const rectOf = ([x0, z0, x1, z1]) => [x0, z0, x1, z0, x1, z1, x0, z1];
/** The posts of a deck. */
export const postsOf = ([x0, z0, x1, z1]) => { const n = Math.max(1, Math.round((z1 - z0) / 5)); return Array.from({ length: 2 * (n + 1) }, (_, i) => [i % 2 ? x1 - 0.3 : x0 + 0.3, z0 + ((z1 - z0) * (i >> 1)) / n]); };
/** Numbers that look random and are the same every time. */
export const dice = (seed) => () => { seed = (Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x9e3779b9) | 0; return ((seed ^ (seed >>> 13)) >>> 0) / 4294967296; };

/** Stands in for the part of the model that is not being built. */
export const NOTHING = Object.fromEntries(['limb', 'box', 'block', 'cyl', 'lathe', 'add'].map((name) => [name, () => {}]));

/** Floors on posts on a slab of concrete, and on them drums, coolers, upright vessels; `fine` gets the pipes from one to the other, the railings and stairs, which nobody sees from far away. */
export function frame(p, fine, to, ground, [x0, z0, x1, z1, h, hex], roll) {
  const [w, l] = [x1 - x0, z1 - z0], nx = Math.max(1, Math.round(w / 6)), nz = Math.max(1, Math.round(l / 6)), floors = Math.max(1, Math.round(h / 4.5)), under = [0, 1, 2, 3, 4].flatMap((i) => [0, 1, 2, 3, 4].map((j) => ground(x0 + (w * i) / 4, z0 + (l * j) / 4))), y = Math.max(...under) + 0.12;
  { const [a, low, c] = to(x0 - 1, Math.min(...under) - 0.5, z0 - 1), [b, up, d] = to(x1 + 1, y, z1 + 1); p.block(a, b, low, up, c, d, CONCRETE); }
  const X = (i) => x0 + (w * i) / nx, Z = (j) => z0 + (l * j) / nz, Y = (k) => y + (h * k) / floors, rod = (a, b, r, c = hex, n = 4) => p.limb(to(...a), to(...b), r, r, c, n), pipe = (a, b, r, c = hex, n = 5) => fine.limb(to(...a), to(...b), r, r, c, n);
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) rod([X(i), y - 0.5, Z(j)], [X(i), Y(floors), Z(j)], 0.17);
  for (let k = 1; k <= floors; k++) {
    for (let j = 0; j <= nz; j++) rod([x0, Y(k), Z(j)], [x1, Y(k), Z(j)], 0.15);
    for (let i = 0; i <= nx; i++) rod([X(i), Y(k), z0], [X(i), Y(k), z1], 0.15);
    for (const [a, b] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) pipe([a[0], Y(k) + 1.1, a[1]], [b[0], Y(k) + 1.1, b[1]], 0.05, hex, 3);
  }
  for (let j = 0; j < nz; j += 2) for (const x of [x0, x1]) pipe([x, y, Z(j)], [x, Y(1), Z(j + 1)], 0.1, hex, 4);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const [ax, az, bx, bz] = [X(i), Z(j), X(i + 1), Z(j + 1)], [mx, mz] = [(ax + bx) / 2, (az + bz) / 2];
    for (let k = 0; k <= floors; k++) {
      if (k && roll() > 0.72) continue; // no floor here, so nothing stands on it
      if (k) { const [a, , c] = to(ax, 0, az), [b, up, d] = to(bx, Y(k), bz); p.block(a, b, up, up + 0.12, c, d, GRATE); }
      const what = roll(), floor = Y(k) + (k ? 0.12 : 0), free = h / floors - 0.6, [c1, c2] = roll() < 0.6 ? [SILVER, PALE] : hex === RUST ? [RUST, SILVER] : [STEEL, SILVER];
      if (what < 0.3) { // a drum or a pair of coolers along the frame
        const pair = what < 0.15, r = pair ? 0.45 : 0.6 + roll() * 0.5, half = Math.min(bz - az, 6) * 0.42;
        for (const s of pair ? [-0.75, 0.75] : [0]) { rod([mx + s, floor + r + 0.35, mz - half], [mx + s, floor + r + 0.35, mz + half], r, c1, 8); for (const e of [-0.6, 0.6]) { const [a, b, c] = to(mx + s, floor + 0.2 + r / 2, mz + e * half); fine.box(r * 1.4, 0.4 + r, 0.3, DARK, a, b, c); } }
      } else if (what < 0.46) { const r = 0.5 + roll() * 0.6, tall = k === floors ? 2 + roll() * 3 : free; rod([mx, floor, mz], [mx, floor + tall, mz], r, c2, 8); p.limb(to(mx, floor + tall, mz), to(mx, floor + tall + r * 0.5, mz), r, r * 0.45, c2, 8); }
      else if (what < 0.56) { const [a, b, c] = to(mx, floor + 0.7, mz); p.box((bx - ax) * 0.5, 1.4, (bz - az) * 0.4, c1, a, b, c); }
      if (k < floors && roll() < 0.6) { const [vx, vz] = [ax + roll() * (bx - ax), az + roll() * (bz - az)]; pipe([vx, floor, vz], [vx, Y(k + 1), vz], 0.09 + roll() * 0.13, c1); } // from floor to floor
    }
  }
  for (let k = 1; k <= floors; k++) { // pipes that hang under every floor, all along and across
    for (let i = 0; i < nx * 2; i++) if (roll() < 0.7) { const x = x0 + (w * (i + 0.2 + roll() * 0.6)) / nx / 2; pipe([x, Y(k) - 0.35, z0 - 0.4], [x, Y(k) - 0.35, z1 + 0.4], 0.09 + roll() * 0.13, roll() < 0.5 ? SILVER : PALE); }
    for (let j = 0; j < nz; j++) if (roll() < 0.5) { const z = z0 + (l * (j + 0.2 + roll() * 0.6)) / nz; pipe([x0 - 0.4, Y(k) - 0.65, z], [x1 + 0.4, Y(k) - 0.65, z], 0.09 + roll() * 0.1, STEEL); }
  }
  const turn = roll() < 0.5 ? x0 - 0.7 : x1 + 0.7; // a ladder stair outside, from floor to floor
  for (let k = 0; k < floors; k++) { const [a, b] = k % 2 ? [z0 + 5.5, z0 + 0.5] : [z0 + 0.5, z0 + 5.5]; beam(fine, to(turn, Y(k), a), to(turn, Y(k + 1), b), 0.8, 0.15, GRATE); }
}

/** A deck of coolers with fans under it. */
export function deck(p, to, ground, one) {
  const [x0, z0, x1, z1, h, top] = one;
  const y = Math.min(ground(x0, z0), ground(x1, z1)), n = Math.max(1, Math.round((z1 - z0) / 5)), [ax, , az] = to(x0, 0, z0), [bx, up, bz] = to(x1, y + h, z1), roof = paint(top, 'smooth');
  p.block(ax, bx, up - 1.5, up, az, bz, STEEL); p.block(ax + 0.3, bx - 0.3, up, up + 0.12, az + 0.3, bz - 0.3, roof);
  for (let j = 0; j <= n; j++) {
    const z = az + ((bz - az) * j) / n;
    p.block(ax - 0.1, bx + 0.1, up, up + 0.3, Math.min(z, bz - 0.25), Math.min(z, bz - 0.25) + 0.25, STEEL);
    if (j) for (const s of [0.27, 0.73]) p.cyl(1.9, 1.7, 1, 14, DARK, ax + (bx - ax) * s, up - 2, z - (bz - az) / n / 2);
  }
  for (const [x, z] of postsOf(one)) p.limb(to(x, y - 0.5, z), to(x, y + h - 1.4, z), 0.18, 0.18, STEEL, 4);
  for (const x of [ax - 0.6, bx + 0.6]) { p.block(x - 0.5, x + 0.5, up - 1.6, up - 1.45, az, bz, GRATE); p.limb([x, up - 0.4, az], [x, up - 0.4, bz], 0.05, 0.05, STEEL, 3); }
  for (const x of [x0 + 2.5, (x0 + x1) / 2, x1 - 2.5]) p.limb(to(x, y + 4.5, z0), to(x, y + 4.5, z1), 0.22, 0.22, x === x0 + 2.5 ? SILVER : PALE, 6);
}

/** A column with a round head, platforms up its side and a pipe down from the top. */
export function column(p, fine, to, ground, [x, z, r, h], i) {
  const y = ground(x, z), skin = i % 3 ? SILVER : PALE, turn = i * 2.1, out = (a, q, up) => to(x + Math.cos(a) * q, y + up, z + Math.sin(a) * q);
  p.cyl(r, r, h - r * 0.6 + 0.5, 20, skin, ...to(x, y + (h - r * 0.6 - 0.5) / 2, z));
  p.lathe(Array.from({ length: 6 }, (_, k) => { const a = (k / 5) * (Math.PI / 2); return [Math.max(0, Math.cos(a) * r), Math.sin(a) * r * 0.6]; }), 20, skin, ...to(x, y + h - r * 0.6, z));
  for (let up = 6, k = 0; up < h; up += 6, k++) {
    p.cyl(r + 1.1, r + 1.1, 0.12, 16, GRATE, ...to(x, y + up, z));
    for (let j = 0; j < 12; j++) fine.limb(out((j * Math.PI) / 6, r + 1.05, up + 1.1), out(((j + 1) * Math.PI) / 6, r + 1.05, up + 1.1), 0.04, 0.04, STEEL, 3);
    for (let j = 0; j < 12; j += 2) fine.limb(out((j * Math.PI) / 6, r + 1.05, up), out((j * Math.PI) / 6, r + 1.05, up + 1.1), 0.04, 0.04, STEEL, 3);
  }
  p.limb(out(turn, r + 0.5, 0), out(turn, r + 0.5, h - 0.6), 0.28, 0.28, SILVER, 8); p.limb(out(turn, r + 0.5, h - 0.6), out(turn, 0, h - 0.3), 0.28, 0.28, SILVER, 8);
  for (const s of [-0.2, 0.2]) fine.limb(out(turn + 2 + s / r, r + 0.35, 0), out(turn + 2 + s / r, r + 0.35, h), 0.05, 0.05, DARK, 3);
}
