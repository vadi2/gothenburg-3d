// The roof of the sports arena at Kviberg, off the city's aerial photo of 2025 (CC0): one ridge with a cap, three long seams north of it, lights and solar panels south of it. Metres, x east and z south.
// The colours are those of the photo. How steep it is and how high things stand is a guess.
const RISE = 2.2, WEST = [[3996.4, -3525], [3993, -3479.6], [3989.6, -3436]], EAST = [[4108.8, -3515.4], [4105.4, -3470], [4101.8, -3426.6]];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** A point of the slope: `s` 0 north of the ridge or 1 south of it, `v` 0 to 1 from its northern edge, `u` 0 to 1 from west to east. */
const on = (s, u, v) => mix(mix(WEST[s], WEST[s + 1], v), mix(EAST[s], EAST[s + 1], v), u);
/** How high the roof lies there over its eaves. */
const high = (s, v) => RISE * (s ? 1 - v : v);
const field = (s, u0, u1, v0, v1) => [on(s, u0, v0), on(s, u1, v0), on(s, u1, v1), on(s, u0, v1)].flat();
const seam = (s, v, skin = 'soot') => ({ at: field(s, 0, 1, v - 0.006, v + 0.006), skin, walls: high(s, v) + 0.06 });
const light = ([u, v]) => ({ at: field(1, u - 0.009, u + 0.009, v - 0.016, v + 0.016), skin: 'white', walls: high(1, v) + 0.35 });
const panels = (v0, v1) => ({ at: field(1, 0.035, 0.955, v0, v1), skin: 'panel', walls: high(1, v1) + 0.15, rise: high(1, v0) - high(1, v1), ridge: 0 });

export const ARENA_ROOF = [
  { at: field(0, 0, 1, 0, 1), skin: 'arenaPine', rise: RISE, ridge: 1 }, { at: field(1, 0, 1, 0, 1), skin: 'arenaDun', rise: RISE, ridge: 0 },
  ...[0.16, 0.39, 0.72].map((v) => seam(0, v)), seam(1, 0.006, 'zinc'),
  ...[[0.115, 0.09], [0.115, 0.15], [0.2, 0.1], [0.285, 0.07], [0.285, 0.13], [0.37, 0.11], [0.45, 0.09], [0.54, 0.1], [0.625, 0.08], [0.71, 0.06], [0.71, 0.12], [0.795, 0.1], [0.88, 0.06], [0.88, 0.12]].map(light),
  panels(0.17, 0.29), panels(0.31, 0.53),
];
