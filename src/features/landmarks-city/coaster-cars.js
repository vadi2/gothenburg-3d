// The cars of the roller coasters (coasters.js), with their riders. y = 0 at the rails, -z is forward.
import { paint } from '../../core/landmark-kit.js';

const flat = (hex) => paint(hex, 0);
const DARK = flat('#1e2124'), TYRE = flat('#2c2f31'), PAD = flat('#33383a');
const SKIN = ['#efc8ad', '#d5a27c', '#a8744f'].map(flat), HAIR = ['#33241b', '#6d4a2f', '#b58d57', '#191615'].map(flat);
const SHIRTS = ['#b9423a', '#dcd8cf', '#2f5f8f', '#d9a441', '#3d5240', '#8b9dab', '#574e62'].map(flat), TROUSERS = ['#2b3a55', '#3b3a38', '#6b6256'].map(flat);
/** `rows`: z of every row; `seats`: x of the seats in it; `sit`: how high; `wide`, `long`: of the car. */
const CARS = {
  wood: { body: flat('#7c2320'), trim: flat('#c9a45a'), rows: [-0.85, 0.05, 0.95], seats: [-0.33, 0.33], sit: 0.62, wide: 1.5, long: 2.8 },
  hill: { body: flat('#2f5a4c'), trim: flat('#d8c48a'), rows: [0.1], seats: [-0.3, 0.3], sit: 0.55, wide: 1.3, long: 1.6 },
  launch: { body: flat('#2b3230'), trim: flat('#6fa33c'), rows: [-0.45, 0.6], seats: [-0.42, 0.42], sit: 0.6, wide: 1.4, long: 2.3 },
  dive: { body: flat('#3a3f45'), trim: flat('#c79a4e'), rows: [0.1], seats: [-2, -1.25, -0.5, 0.5, 1.25, 2], sit: 0.75, wide: 1.3, long: 1.5 },
};

export function buildCar(p, name) {
  const { body, trim, rows, seats, sit, wide, long } = CARS[name], w = wide / 2, l = long / 2;
  for (const z of [-l * 0.62, l * 0.62]) for (const s of [-1, 1]) { p.box(0.16, 0.2, 0.5, DARK, s * 0.6, 0.02, z); p.cyl(0.13, 0.13, 0.12, 8, TYRE, s * 0.6, 0.13, z); }
  p.block(-w * 0.8, w * 0.8, 0.14, 0.3, -l, l, DARK);
  if (name === 'dive') { // no floor and no walls: a beam with the seats on it
    p.block(-2.4, 2.4, 0.42, 0.62, 0.25, 0.6, body); p.block(-0.5, 0.5, 0.25, 0.55, -l, l, trim);
    for (const s of [-1, 1]) p.limb([s * 2.35, 0.55, 0.45], [s * 2.75, 0.95, 0.75], 0.13, 0.05, trim, 6);
  } else {
    p.block(-w, w, 0.3, 0.42, -l, l, body);
    for (const s of [-1, 1]) { p.block(s * w - 0.04, s * w + 0.04, 0.3, sit + 0.2, -l, l, body); p.block(s * w - 0.055, s * w + 0.055, sit + 0.17, sit + 0.23, -l, l, trim); }
    // A nose that slopes forward
    const y = sit + 0.35, a = -l - 0.28, b = -l + 0.12;
    p.tris([-w, 0.3, a, w, 0.3, a, w, y, b, -w, 0.3, a, w, y, b, -w, y, b].flatMap((v, i, all) => (i % 9 ? [] : [...all.slice(i, i + 3), ...all.slice(i + 6, i + 9), ...all.slice(i + 3, i + 6)])), body);
    for (const s of [-1, 1]) { const t = [[s * w, 0.3, a], [s * w, 0.3, b], [s * w, y, b]]; p.tris((s > 0 ? [t[0], t[2], t[1]] : t).flat(), body); }
    p.block(-w, w, 0.3, sit + 0.3, l - 0.06, l, body);
  }
  let n = 0;
  for (const z of rows) for (const x of seats) {
    const k = n++ * 5 + 3, shirt = SHIRTS[k % SHIRTS.length], skin = SKIN[k % 7 === 0 ? 2 : k % SKIN.length], legs = TROUSERS[k % TROUSERS.length], arms = k % 3 !== 0;
    p.block(x - 0.24, x + 0.24, sit - 0.14, sit, z - 0.28, z + 0.26, PAD); p.block(x - 0.24, x + 0.24, sit, sit + 0.95, z + 0.24, z + 0.34, PAD);
    p.limb([x, sit + 0.05, z + 0.1], [x, sit + 0.55, z + 0.14], 0.17, 0.19, shirt, 7);
    p.ball(0.125, skin, x, sit + 0.8, z + 0.1); p.ball(0.13, HAIR[k % HAIR.length], x, sit + 0.84, z + 0.14);
    for (const s of [-1, 1]) {
      p.limb([x + s * 0.09, sit + 0.08, z + 0.05], [x + s * 0.1, sit + 0.1, z - 0.38], 0.085, 0.07, legs, 5);
      p.limb([x + s * 0.1, sit + 0.1, z - 0.38], [x + s * 0.1, sit - 0.32, z - 0.45], 0.065, 0.05, legs, 5);
      if (arms) p.limb([x + s * 0.2, sit + 0.52, z + 0.12], [x + s * 0.27, sit + 1.12, z - 0.12], 0.05, 0.035, skin, 5);
      else p.limb([x + s * 0.2, sit + 0.5, z + 0.1], [x + s * 0.12, sit + 0.3, z - 0.24], 0.05, 0.04, skin, 5);
    }
    p.box(0.42, 0.07, 0.07, trim, x, sit + 0.3, z - 0.2); // the bar over the laps
  }
}
