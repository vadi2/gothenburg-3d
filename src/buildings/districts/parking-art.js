// The open sides of a parking house, and its ways in for cars: dark floors between level bands, posts, and openings down to the ground. For the `art` of a look, drawn with the pens of wall-art.js.
const WAY = '#15181a', YELLOW = '#c9a63a';

export const PARKING = {
  /** `slabs`: [low, high] of each band, in metres above the house's own zero; `hex`: their colour; `dark`, `deep`: what shows between the bands, and the posts further in; `every`: metres from post to post.
   * `ways`: [from, to (metres along the wall), head] of each opening for cars, `head` metres over the ground before it; `brick`: { hex, from, to, piers: [[from, to]] }, the stretch where bands and piers are of brick. */
  parked({ paint, brick, box, flat }, { slabs, hex, dark = '#33383b', deep = '#454b4e', every = 8, ways = [], brick: red }, { L, foot, ground }) {
    const top = slabs.at(-1)[1], posts = Math.max(1, Math.round(L / every));
    const inRed = (u) => red && u > red.from && u < red.to;
    paint(dark); flat(0, L, foot, top, 0.02);
    paint(deep); for (let u = every / 4; u < L - 1; u += every / 2) flat(u, u + 0.45, foot, top, 0.03); // the posts further in
    paint(hex); for (let i = 0; i <= posts; i++) { const u = 0.2 + ((L - 0.4) * i) / posts; if (!inRed(u) && !ways.some(([a, b]) => u > a && u < b)) box(u - 0.2, u + 0.2, foot, top, 0.12); }
    const mouths = ways.map(([a, b, head]) => { const at = [a, b].map((u) => ground(u / L)); return { a, b, low: Math.min(...at) - 0.3, high: Math.max(...at) + head }; });
    for (const [y0, y1] of slabs) {
      const cuts = mouths.filter((m) => y0 < m.high && y1 > m.low).sort((p, q) => p.a - q.a), edges = [0, ...cuts.flatMap((m) => [m.a, m.b]), L];
      for (let i = 0; i < edges.length; i += 2) for (const [a, b, own] of red ? [[edges[i], Math.min(edges[i + 1], red.from), 0], [Math.max(edges[i], red.from), Math.min(edges[i + 1], red.to), 1], [Math.max(edges[i], red.to), edges[i + 1], 0]] : [[edges[i], edges[i + 1], 0]]) {
        if (b - a < 0.05) continue;
        paint(own ? red.hex : hex); box(a, b, y0, y1, 0.16);
        if (own) { brick(red.hex); flat(a, b, y0, y1, 0.17); }
      }
    }
    for (const [a, b] of red?.piers ?? []) { paint(red.hex); box(a, b, foot, top, 0.24); brick(red.hex); flat(a, b, foot, top, 0.25); }
    for (const { a, b, low, high } of mouths) {
      paint(WAY); flat(a, b, low, high, 0.04);
      paint(hex); box(a - 0.35, a, low, high, 0.3); box(b, b + 0.35, low, high, 0.3); box(a - 0.35, b + 0.35, high, high + 0.35, 0.3);
      paint(YELLOW); flat(a, b, high + 0.08, high + 0.27, 0.31); // the bar that says how high a car may be
    }
  },
  /** A low wall `h` metres high on the edge of a roof without one, only along `at`: [from, to] in metres along this wall of the house, without `to` as far as it goes. */
  roofWall({ t, at: put, nx, ny, paint, box }, { hex, h = 0.65, at = [[0]] }, { L, eaves }) {
    paint(hex);
    for (const [a, b = L] of at) {
      box(a, b, eaves - 0.05, eaves + h, 0.02, -0.25);
      t.setNormal(-nx, 0, ny); for (const [u, y] of [[b, 0], [a, 0], [a, h], [b, h]]) put(u, eaves + y, -0.25); t.quad(); // seen from the roof
    }
  },
};
