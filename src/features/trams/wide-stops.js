// Stops with broad platforms, which trams share with buses in lanes of their own (T10). Read off the city's aerial photo of 2025 (CC0); tracks and lanes: pipeline/lindholmen_stop.py.
// Each stop has a frame of its own, in metres: s along the platforms, t across them, to the right of s.
const STOPS = [{ // Lindholmen: from north to south a platform for buses, a bus lane, a platform for trams, both tracks, and the same mirrored. What stands east of s = 36 was still a building site
  x: -1709, z: -93.7, sx: 0.6821, sz: -0.7312,
  trams: [-24.5, 34],                                    // s: how far the platforms along the tracks reach
  buses: [[-27, 36, -18.4, -1, 5.2], [-26, 34, 8.2, 1, 5.2]], // s from and to, t of the kerb, which way the platform lies from it, how wide it is
  shelters: [[-12.2, -22.4, 1], [3.8, -22.4, 1], [20, -22.4, 1], [-12, -12.6, 1], [-13.7, 3.2, -1], [0.4, 3.2, -1], [20.2, 3.2, -1], [-13.8, 12.5, -1], [0.2, 12.5, -1], [19.9, 12.5, -1]], // s, t, which way they are open
}];
const REACH = 45;   // m from the middle of a stop
export const WIDEST = 5.6; // m

const place = ({ x, z, sx, sz }, s, t) => ({ x: x + sx * s - sz * t, z: z + sz * s + sx * t });

/** For a tram stop at x,z, whose tram heads for dx,dz: how far its platform reaches back from there and ahead, in m. undefined: an ordinary stop. */
export function wideStop(x, z, dx, dz) {
  const stop = STOPS.find((o) => Math.hypot(o.x - x, o.z - z) < REACH);
  if (!stop) return undefined;
  const { sx, sz, trams: [from, to] } = stop, s = (x - stop.x) * sx + (z - stop.z) * sz;
  return dx * sx + dz * sz > 0 ? { back: s - from, ahead: to - s } : { back: to - s, ahead: s - from };
}

/** The platforms beside bus lanes: { w, rows }, rows as tram-platforms.js has them, with the kerb at the point itself, and the platform to the right of the way they run. */
export const busPlatforms = (step) => STOPS.flatMap((o) => o.buses.map(([from, to, t, side, w]) => ({
  w, rows: Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => ({ ...place(o, side > 0 ? from + i * step : to - i * step, t), rx: -o.sz * side, rz: o.sx * side, face: 0, d: i * step })),
})));

/** The shelters on all these platforms, as streetDetails.addShelters takes them. */
export const wideShelters = () => STOPS.flatMap((o) => o.shelters.map(([s, t, open]) => ({ ...place(o, s, t), rot: Math.atan2(-o.sz * open, o.sx * open) })));
