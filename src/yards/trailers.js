// Parked trailers and the bodies of lorries, as BLOCKS of far-yards-plan.js.
const TYRE = '#1f2021', FRAME = '#33363a', LEG = '#777c80', LAMPS = '#8e2a24';

/** One on its wheels, `long` m: the box, its frame, two or three axles at the rear, the legs it stands on in front, a bar of lamps. The keel and the wheels stop a bike; what floats doesn't. */
export function trailer(x, z, turn, colour, long = 13.6) {
  const a = (turn * Math.PI) / 180, axles = long > 11 ? 3 : 2, rear = long / 2 - 1.2;
  const block = (u, ...rest) => [+(x + Math.cos(a) * u).toFixed(2), +(z - Math.sin(a) * u).toFixed(2), ...rest];
  const part = (u, l, w, h, col, ...lift) => block(u, l, w, h, turn, col, ...lift);
  const wheels = Array.from({ length: axles }, (_, i) => rear - i * 1.31).flatMap((u) => [part(u, 0.62, 2.4, 0.98, TYRE), part(u, 0.96, 2.38, 0.54, TYRE, 0.22)]); // two blocks, for corners as round as they can be
  return [part(0, long, 2.55, 2.75, colour, 1.15), part(0, long - 0.3, 1.1, 0.22, FRAME, 0.93), part(-0.6, long * 0.55, 0.5, 0.95, FRAME), ...wheels, part(2.6 - long / 2, 0.16, 1.9, 0.94, LEG, 0), part(long / 2, 0.08, 2.3, 0.16, LAMPS, 0.86)];
}
