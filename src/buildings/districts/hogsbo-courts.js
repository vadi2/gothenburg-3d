// The two ball courts on the roof of the sports hall behind the school at (-1330, 5228) (T61): turf with white lines, as the city's aerial photo of 2025 shows them. Metres, x east and z south; `works` of a look, see ../roof-works.js.
const round = (n) => Math.round(n * 100) / 100, WIDE = 0.12;
/** A painted line from a to b. */
const line = ([ax, az], [bx, bz]) => {
  const l = Math.hypot(bx - ax, bz - az), [nx, nz] = [((az - bz) / l) * WIDE / 2, ((bx - ax) / l) * WIDE / 2];
  return { at: [ax + nx, az + nz, bx + nx, bz + nz, bx - nx, bz - nz, ax - nx, az - nz].map(round), skin: 'pale', walls: 0.08 };
};
const lines = (...points) => points.slice(1).map((p, i) => line(points[i], p));
/** The turf inside these four corners, going round from one goal line's end; its lines; and the arcs before both goals, `r` metres wide. */
function court(a, b, c, d, r) {
  const mix = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  const goal = (p, q, far) => { // p-q: the goal line; far: a corner at the other end
    const m = mix(p, q, 0.5), l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.hypot(far[0] - q[0], far[1] - q[1]);
    const [ux, uz] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], [vx, vz] = [(far[0] - q[0]) / k, (far[1] - q[1]) / k];
    return lines(...Array.from({ length: 9 }, (_, i) => { const w = (i * Math.PI) / 8, s = Math.cos(w) * r, t = Math.sin(w) * r; return [m[0] + ux * s + vx * t, m[1] + uz * s + vz * t]; }));
  };
  return [{ at: [...a, ...b, ...c, ...d], skin: 'turf', walls: 0.05 }, ...lines(a, b, c, d, a), line(mix(a, d, 0.5), mix(b, c, 0.5)), ...(r ? [...goal(a, b, c), ...goal(d, c, b)] : [])];
}
export const BIG = court([-1330, 5213.5], [-1315.7, 5209.5], [-1308.7, 5239], [-1323, 5243.7], 4), SMALL = court([-1351, 5222], [-1341, 5219.5], [-1337, 5236], [-1346.5, 5238.2], 0);
