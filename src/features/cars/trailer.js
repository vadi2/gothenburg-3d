// A semitrailer with curtains for sides, as half of those by a ferry have: three axles at the back, legs in front. The tractor is in lorry.js.
// As in body.js: +z = forward, +x = left. Its pin lies on the tractor's plate when their middles are COUPLED metres apart.
import { Mesher, PART as P } from '../../traffic/models.js';
import { BLINK, COLOR as C } from './body.js';
import { steelWheel } from './lorry.js';

const FRONT = 6.8, REAR = -6.8, FLOOR = 1.12, TOP = 4, W = 1.255, R = 0.5, AXLES = [-2.75, -4.06, -5.37], LEGS = 2.9;
const CLOTH = [0xffffff, P.CLOTH], STEEL = [0x9a9fa3, P.GLOSSY], DARK = [0x34383c, P.FIXED], DOORS = [0xd3d5d3, P.GLOSSY], LAMP = [0x15181b, P.GLOSSY];

function* buildTrailer(THREE, spec, detail) {
  const m = new Mesher(), near = detail === 2, both = { mirror: true }, low = FLOOR + 0.12, high = TOP - 0.1;

  // Curtains, drawn tight between straps: up close they hang in shallow folds.
  const from = FRONT - 0.12, to = REAR + 0.12, n = near ? 126 : 1, rows = near ? 6 : 1;
  const fold = (z, t) => (near ? 0.012 * Math.sin(Math.PI * t) * Math.cos((z - from) * 2 * Math.PI / 0.62) : 0);
  m.grid(n, rows, (i, j) => { const z = from + (to - from) * i / n, t = j / rows; return [W - 0.012 + fold(z, t), low + (high - low) * t, z]; }, CLOTH, both);
  m.grid(1, 1, (i, j) => [i ? W : -W, TOP, j ? REAR : FRONT], CLOTH);
  m.grid(1, 1, (i, j) => [i ? W : -W, j ? TOP : FLOOR, FRONT], DOORS);
  m.grid(1, 1, (i, j) => [i ? W : -W, j ? TOP : FLOOR, REAR], DOORS, { inside: true });
  m.grid(1, 1, (i, j) => [i ? W : -W, FLOOR, j ? REAR : FRONT], C.BLACK, { inside: true });
  yield;
  for (const s of [1, -1]) {
    m.box(s * (W - 0.01), FLOOR + 0.06, 0, 0.04, 0.13, FRONT - REAR, STEEL);                 // the edge of the floor
    m.box(s * (W - 0.01), TOP - 0.05, 0, 0.04, 0.11, FRONT - REAR, detail ? STEEL : CLOTH);
    if (!detail) continue;
    for (const z of [FRONT - 0.06, REAR + 0.06]) m.box(s * (W - 0.01), (FLOOR + TOP) / 2, z, 0.04, TOP - FLOOR, 0.13, STEEL);
    if (near) for (let z = from - 0.31; z > to; z -= 0.62) {                                    // straps with their buckles
      m.box(s * (W + 0.006), low + 0.12, z, 0.006, 0.42, 0.045, [0x26292c, P.FIXED]);
      m.box(s * (W + 0.012), low + 0.1, z, 0.012, 0.1, 0.06, STEEL);
    }
    for (const x of [0.3, 0.92]) m.bar([s * x, FLOOR + 0.05, REAR - 0.025], [s * x, TOP - 0.06, REAR - 0.025], 0.016, STEEL, near ? 7 : 3); // the doors' bars
    if (near) for (const x of [0.3, 0.92]) m.bar([s * x, 1.62, REAR - 0.045], [s * (x - 0.22), 1.62, REAR - 0.045], 0.014, DARK, 5);
    if (near) for (const y of [1.5, 2.2, 2.9, 3.6]) m.box(s * (W - 0.05), y, REAR - 0.012, 0.12, 0.07, 0.024, STEEL); // hinges
  }
  if (detail) {
    m.box(0, (FLOOR + TOP) / 2, REAR - 0.004, 0.02, TOP - FLOOR - 0.1, 0.01, C.GAP);
    for (const y of [FLOOR + 0.05, TOP - 0.05]) m.box(0, y, REAR - 0.006, 2 * W, 0.1, 0.02, STEEL);
  }

  // Under the floor: two beams, the box for pallets, guards along the sides, the legs, the lamps.
  for (const s of [1, -1]) {
    m.box(s * 0.5, FLOOR - 0.06, 5, 0.12, 0.1, 3.4, DARK);
    m.box(s * 0.5, 0.9, -1.75, 0.12, 0.42, 10, DARK);
    m.box(s * 0.98, 0.72, 0.6, 0.52, 0.5, 2.3, detail ? DARK : C.BLACK);
    if (detail) for (const y of [0.55, 0.88]) m.box(s * 1.235, y, 0.3, 0.03, 0.11, 4.4, STEEL);
    const foot = spec.alone ? 0.03 : 0.42;
    m.box(s * 0.82, (foot + 1.1) / 2, LEGS, 0.13, 1.1 - foot, 0.13, DARK);
    m.box(s * 0.82, foot, LEGS, 0.26, 0.05, 0.3, STEEL);
    for (const z of detail ? AXLES : []) {
      const k = near ? 12 : 5, r = R + 0.07;
      for (const inside of [false, true]) m.grid(k, 1, (i, j) => { const q = (0.15 + 0.7 * i / k) * Math.PI; return [s * (j ? 0.82 : 1.24), R + Math.sin(q) * r, z + Math.cos(q) * r]; }, C.BLACK, { inside: inside !== (s < 0) });
    }
    if (near) for (const z of [5.6, 3.6, 1.6, -0.4, -6.2]) m.box(s * (W + 0.012), FLOOR + 0.02, z, 0.02, 0.04, 0.1, [0xff9a20, P.LIT]);
    m.box(s * 0.98, 0.84, REAR + 0.03, 0.52, 0.17, 0.06, LAMP);
    m.grid(1, 1, (i, j) => [s * (i === (s > 0 ? 1 : 0) ? 0.76 : 1.02), 0.78 + j * 0.12, REAR - 0.004], C.RED);
    m.grid(1, 1, (i, j) => [s * (i === (s > 0 ? 1 : 0) ? 1.05 : 1.21), 0.78 + j * 0.12, REAR - 0.004], BLINK(0, 0, s));
  }
  m.box(0, 0.55, REAR + 0.1, 2.4, 0.13, 0.08, STEEL);
  if (detail) { m.centre = [1, 0.86, -1]; m.box(0, 0.86, REAR - 0.006, 0.52, 0.11, 0.014, C.PLATE); m.centre = [0, 0, 0]; }
  yield;
  for (const s of [1, -1]) for (const z of AXLES) steelWheel(m, s, z, detail, true); // one broad tyre on each side
  return { body: m.geometry(THREE), glass: null };
}

/** Longest and highest that is common: 13.6 m of floor, 4 m. `alone`: without a tractor, on its legs. */
export const trailer = { L: 13.62, W: 2.51, H: TOP, axles: [AXLES[0], AXLES[2]], tyre: R, seat: 0, eyes: 2, tall: true, towed: true, build: buildTrailer };
export const trailerAlone = { ...trailer, alone: true };
/** m: from the middle of the whole, 16.5 m long, forward to the middle of its tractor and of its trailer. */
export const COUPLED = { tractor: 5.2, trailer: -1.45 };
