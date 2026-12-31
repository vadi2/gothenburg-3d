// The front of the cinema Fyren, opened in January 1943, in the yellow block on Stigbergstorget's north side; a record shop with a café since. Drawn with the pens of
// wall-art.js after the building permit's drawing and a photo of spring 2025 in the city's heritage report on the square (pages 23 and 30, docs/reference/stigbergstorget.md).
// Metres along the wall from its western corner, and up from the pavement before the doors. Not known: how far the canopy reaches out, and how deep the hall behind it is, which is drawn flat, in shade.
// Left out: the shop's name on the wall above.
const HALL = [36.05, 43.65], DOORS = [40.5, 43.45], CANOPY = [36.03, 43.68]; // as wide as the hall, so that the shops stand right beside it; on the photo it reaches about half a metre over them
const COVE = [[0.02, 2.95], [0.75, 2.92], [1.25, 3.08], [1.62, 3.4], [1.8, 3.95]]; // the canopy's underside from the wall to its edge: [out, up]
const RED = '#6d1f28', RIB = '#571820', TUBE = '#d9a9a2', SHADE = '#6b5438', BLACK = '#1f2022';

export const STIGBERG = {
  fyren({ t, at, paint, brick, flat, pane, box, ux, uy, nx, ny }, _, { ground, L }) {
    const [a, b] = HALL, low = Math.min(ground(a / L), ground(b / L)) - 0.05, floor = Math.max(ground(a / L), ground(b / L));
    brick(SHADE); flat(a, b, low, floor + 3.3, 0.04);
    // Three double doors of glass in black bars, and a showcase to the left of them.
    paint(BLACK); flat(DOORS[0], DOORS[1], low, floor + 3.2, 0.06); flat(36.5, 39.7, floor + 0.65, floor + 2.35, 0.06);
    const wide = (DOORS[1] - DOORS[0]) / 6;
    for (let i = 0; i < 6; i++) pane(DOORS[0] + i * wide + (i % 2 ? 0.03 : 0.07), DOORS[0] + (i + 1) * wide - (i % 2 ? 0.07 : 0.03), floor + 0.12, floor + 2.15, 0.08);
    pane(DOORS[0] + 0.07, DOORS[1] - 0.07, floor + 2.25, floor + 3.1, 0.08); pane(36.58, 39.62, floor + 0.73, floor + 2.27, 0.08);

    // The canopy: a cove of red sheet in ribs that curves up from the wall to its edge, light tubes along it.
    const [c, d] = CANOPY, n = 9, step = (d - c) / n, cove = COVE.map(([out, up]) => [out, floor + up]);
    const strip = (u0, u1, off) => {
      for (let k = 1; k < cove.length; k++) {
        const [p, y] = cove[k - 1], [q, z] = cove[k], l = Math.hypot(q - p, z - y), o = (z - y) / l, h = -(q - p) / l;
        t.setNormal(nx * o, h, -ny * o);
        at(u0, y + h * off, p + o * off); at(u1, y + h * off, p + o * off); at(u1, z + h * off, q + o * off); at(u0, z + h * off, q + o * off); t.quad();
      }
    };
    for (let i = 0; i < n * 3; i++) { paint(i % 3 === 1 ? RIB : RED); strip(c + (i * step) / 3, c + ((i + 1) * step) / 3, 0); }
    paint(TUBE); for (let i = 0; i < n; i++) strip(c + (i + 0.5) * step - 0.03, c + (i + 0.5) * step + 0.03, 0.04);
    // Its back and its two ends, seen from the windows above and along the street.
    const [tip, top] = cove.at(-1), roof = floor + 3.5;
    paint(RIB);
    t.setNormal(-nx * 0.3, 0.95, ny * 0.3); at(c, top, tip); at(d, top, tip); at(d, roof, 0.02); at(c, roof, 0.02); t.quad();
    for (const [u, s] of [[c, -1], [d, 1]]) {
      t.setNormal(ux * s, 0, -uy * s);
      for (let k = 1; k < cove.length; k++) {
        const [p, y] = cove[k - 1], [q, z] = cove[k], over = (o) => roof + ((top - roof) * o) / tip, r = [[p, y], [q, z], [q, over(q)], [p, over(p)]];
        for (const [o, h] of s > 0 ? r.reverse() : r) at(u, h, o);
        t.quad();
      }
    }
    paint(TUBE); box(c + 0.05, d - 0.05, floor + 3.62, floor + 3.7, 0.12); // the lamp strip under the sign
  },
};
