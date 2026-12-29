// What several districts lay on their flat roofs, as `works` of a look (see ../roof-works.js), and openings through a whole house (T57). Metres, x east and z south.
import { houseAt } from './settle.js';

/** A rectangle of a skin of roof-works.js, `walls` metres above the roof. */
export const lay = (skin, x0, z0, x1, z1, walls = 0.1, more) => ({ at: [x0, z0, x1, z0, x1, z1, x0, z1], skin, walls, ...more });
/** A strip `wide` metres wide along these points: a path on a roof, a low wall. */
export const strip = (skin, line, wide, walls = 0.1) => line.slice(1).map(([bx, bz], i) => {
  const [ax, az] = line[i], half = wide / 2 / Math.hypot(bx - ax, bz - az), u = -(bz - az) * half, v = (bx - ax) * half;
  return { at: [ax + u, az + v, bx + u, bz + v, bx - u, bz - v, ax - u, az - v], skin, walls };
});

/** Openings from the roof down to the ground, [x, z, [[x, z], ...]]: the middle of the house, the outline of the opening. A house that has one already keeps it. */
export function openRoofs(buildings, places) {
  for (const b of buildings) {
    const place = b.r.length === 1 && houseAt(places, b.r[0]);
    if (place) b.r.push(place[2].flatMap(([x, z]) => [Math.round(x * 10), Math.round(-z * 10)]));
  }
}
