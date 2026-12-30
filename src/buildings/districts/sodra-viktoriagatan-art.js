// The yellow brick blocks of the 1970s at Södra Viktoriagatan, see foreningsgatan.js. Measures in metres, read off a photo from Föreningsgatan and the balconies' places off the city's aerial photo.
const FRAME = '#e9e7e0', DARK = '#2b2c2a', STRIP = '#45443f', BOX = '#75604f', EDGE = '#6d5648', RAIL = '#8b8880', CONCRETE = '#9d9a92', SHOP = '#3a3531', POST = '#5d3f33';
const TOP = 0.95, STOREY = 2.87, LINTEL = 0.17, GLASS = 1.5, GAP = 1.6, PITCH = 6.1; // the brick above the last strip, one floor, the dark strip under each band of brick, its windows, the brick between them
const SASHES = [0, 0.3, 0.76, 1]; // a narrow, a wide and a narrow pane

export const SODRA_VIKTORIAGATAN = {
  /** Bands of brick with a dark strip along their lower edge; between them white windows that go on round the corners.
   * `boxes`: brown balconies of sheet; `loggias`: openings behind the brick in their place, and at a cut corner; `low`: the ground floor, 'shop' set back and dark, 'concrete', or else brick; `garage`: a way in on the wall that begins at [east, north], from and to so many metres along it. */
  vikBands({ paint, brick, flat, pane, box, back }, { wall, boxes, loggias, low, garage }, { ax, ay, ux, L, foot, eaves, turns, ground }) {
    const south = boxes && ux > 0.9; if (south) { boxes = 0; loggias = 1; } // there the aerial photo has awnings in place of the balconies
    const up = Math.max(1, Math.round((eaves - TOP - 3) / STOREY)), first = eaves - TOP - up * STOREY, levels = Array.from({ length: up }, (_, k) => first + k * STOREY); // where each floor's brick begins
    const behind = (a, b, y0, y1, out) => back([[b, y0], [a, y0], [a, y1], [b, y1]], out); // the inner side of what stands free
    const stand = (u) => Math.max(foot, ground(Math.min(1, Math.max(0, u / L))));
    brick(wall); flat(0, L, first, eaves, 0.03);
    paint(STRIP); for (const y of [...levels, eaves - TOP]) box(0, L, y - LINTEL, y, 0.09);
    paint(EDGE); box(0, L, eaves - 0.14, eaves + 0.05, 0.16);
    const hole = (a, b, y, out) => { // an opening behind the brick: dark, with a white wall at one side, a door of glass, and a rail before it
      const y0 = y + STOREY - LINTEL - GLASS, y1 = y0 + GLASS;
      paint(DARK); flat(a, b, y0, y1, 0.045); paint(FRAME); flat(a, a + 0.3, y0, y1, 0.05); pane(a + 0.5, b - 0.15, y0, y1 - 0.25, 0.05);
      paint(RAIL); box(a, b, y0 + 0.2, y0 + 0.25, out, out - 0.04);
    };
    const n = L < 4 ? 0 : Math.max(1, Math.round((L + GAP) / PITCH)), p = (L + GAP) / n, bays = [];
    for (let i = 0; i < n; i++) bays.push([i ? i * p : turns[0] ? 0 : GAP / 2, i < n - 1 ? (i + 1) * p - GAP : turns[1] ? L : L - GAP / 2, n > 1 && i % 3 === (n === 2 ? 0 : south ? 2 : 1)]);
    if (!n && L > 1.5 && loggias) for (const y of levels) hole(0.05, L - 0.05, y, 0.1);
    for (const [a, b, open] of bays) for (const y of levels) {
      const y0 = y + STOREY - LINTEL - GLASS, y1 = y0 + GLASS;
      if (open && loggias) { hole(a, b, y, 0.1); continue; }
      const l = Math.max(0.1, a - GAP * 0.8), r = Math.min(L - 0.1, b + GAP * 0.8);
      if (open && boxes && y - 0.1 - Math.max(stand(l), stand(r)) > 2.4) { // none where one could not walk under it
        paint(DARK); flat(a, b, y + 0.12, y1, 0.045); paint(FRAME); flat(a, a + 0.12, y + 0.12, y1, 0.055); pane(a + 0.2, a + 1.1, y + 0.2, y1 - 0.08, 0.06); pane(a + 1.25, b - 0.1, y0, y1 - 0.08, 0.06);
        paint(BOX); box(l, r, y - 0.1, y + 0.06, 1.35); box(l, r, y + 0.06, y + 0.95, 1.35, 1.29); box(l, l + 0.06, y + 0.06, y + 0.95, 1.29); box(r - 0.06, r, y + 0.06, y + 0.95, 1.29);
        behind(l + 0.06, r - 0.06, y + 0.06, y + 0.95, 1.29);
        paint(RAIL); box(l, r, y + 1.05, y + 1.1, 1.34, 1.3); behind(l, r, y + 1.05, y + 1.1, 1.3);
        continue;
      }
      paint(FRAME); flat(a, b, y0, y1, 0.05); box(a, b, y0 - 0.06, y0, 0.1);
      const l0 = a + (a ? 0.07 : 0.28), w = b - (b < L ? 0.07 : 0.28) - l0;
      for (let i = 0; i < 3; i++) pane(l0 + w * SASHES[i] + 0.05, l0 + w * SASHES[i + 1] - 0.05, y0 + 0.08, y1 - 0.08, 0.065);
    }
    // The ground floor, down to the slope.
    const y1 = first - LINTEL;
    if (low === 'shop') {
      paint(SHOP); flat(0, L, foot, y1, 0.03);
      const m = Math.max(1, Math.round(L / 2.1)), w = L / m;
      for (let i = 0; i < m; i++) { const y = Math.max(stand(i * w), stand((i + 1) * w)) + 0.55; if (y1 - y < 0.9) continue; paint(POST); flat(i * w + 0.08, (i + 1) * w - 0.08, y, y1 - 0.12, 0.04); pane(i * w + 0.17, (i + 1) * w - 0.17, y + 0.09, y1 - 0.22, 0.055); }
      paint(CONCRETE); for (let i = 0; i < m; i++) { const y = Math.max(stand(i * w), stand((i + 1) * w)) + 0.45; if (y < y1) box(i * w, (i + 1) * w, foot, y, 0.12); }
      return;
    }
    if (low === 'concrete') { paint(CONCRETE); flat(0, L, foot, y1, 0.03); } else { brick(wall); flat(0, L, foot, y1, 0.03); }
    const drive = garage && Math.hypot(ax - garage[0], ay - garage[1]) < 2, [ga, gb] = drive ? garage.slice(2) : [0, 0];
    if (drive) {
      paint(CONCRETE); flat(0, ga, foot, y1, 0.04); box(ga - 0.6, ga, foot, y1, 0.1);
      paint(DARK); flat(ga, gb, stand((ga + gb) / 2), first + 0.5, 0.1); // up into the brick, or it would be 1.7 m high
    }
    bays.forEach(([a, b], i) => {
      const m = (a + b) / 2, y = stand(m);
      if (drive && a < gb + 0.3) return;
      if (i % 3 === 0 && y1 - y > 2.3 && L > 9) { paint(POST); flat(m - 0.75, m + 0.75, y, y + 2.25, 0.05); pane(m - 0.62, m + 0.1, y + 0.15, y + 2.12, 0.065); pane(m + 0.24, m + 0.62, y + 0.15, y + 2.12, 0.065); return; } // an entrance
      if (y1 - y < 1.7) return;
      paint(FRAME); flat(m - 1.1, m + 1.1, y1 - 1.35, y1 - 0.35, 0.05); for (const k of [-1, 0]) pane(m + k * 1.03 + 0.03, m + (k + 1) * 1.03 - 0.03, y1 - 1.28, y1 - 0.42, 0.065);
    });
  },
};
