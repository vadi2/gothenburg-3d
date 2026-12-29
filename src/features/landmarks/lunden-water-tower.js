// Lunden's water tower of 1930 by Eugen Thorburn, after two photos on Wikimedia Commons and the text in the city museum's book: an octagon
// of grey plaster, a pier on every corner, the walls between them set back up to the closed tank, a dark crown with level ribs.
// The plan and the height are the map's. The heights in between are read off a photo taken from below: good to about a metre.
import { paint } from '../../core/landmark-kit.js';
import { UNLIT } from './facade.js';

const WALL = paint('#9a9993', 'ochre'), PIER = paint('#8d8b84', 'ochre'), TANK = paint('#8b8882', 'ochre'), LEDGE = paint('#85837c', 'step');
const CROWN = paint('#3a3734', 0), GAP = paint('#201f1e', 0), FELT = paint('#4a4b4b', 'roofing'), FRAME = paint('#43505a', 0), PLATE = paint('#c9c2bb', 0), IRON = paint('#2c3032', 0);
const COPPER = paint('#8fb9a5', 0), LANTERN = paint('#e4e5e1', 0);

const APOTHEM = 5.8, HALF = APOTHEM * Math.tan(Math.PI / 8); // half a side of the octagon
const LEDGE_TOP = 7.2, SHOULDER = 34.4, TANK_TOP = 41.4, TOP = 43.1, BACK = 0.75, FLARE = 0.45;
const EDGE = HALF - 0.28, INNER = HALF - 0.7; // where the pier's face ends, and where its slanting side meets the wall
// The column of windows: [bottom, top], the two lowest shut with steel plates. Which wall has it is a guess: the photos do not say where they were taken.
const PLATES = [[10.5, 13.7], [14.2, 17.3]], PANES = [[17.8, 20.6], [21, 23.7], [24.1, 26.7], [27.1, 28.7], [29.1, 30.7]], STAIRS = 5;
const MIDDLE = 3.5; // from the axis to the edge of the flat part of the roof

export default [
  { name: 'Lunden water tower', at: [2299, -194], origin: [2298.8, -194.4], heading: 0, door: [0, 0], build: tower },
];

function tower(p, f, drop) {
  const foot = -drop - 0.5;
  for (let i = 0; i < 8; i++) {
    // The map's octagon points a corner to the south, a degree and a half off: the sides face 22.5° and so on.
    const a = ((i + 0.5) * Math.PI) / 4, n = [Math.cos(a), 0, Math.sin(a)], t = [-n[2], 0, n[0]];
    const flare = (y) => (y < LEDGE_TOP ? FLARE * (1 - y / LEDGE_TOP) : 0);
    /** A point u metres along the side, y up, d in front of the tank's wall. */
    const P = (u, y, d) => { const r = APOTHEM + d + flare(y), k = Math.abs(u) > EDGE - 0.01 ? u + Math.sign(u) * flare(y) * 0.414 : u; return [n[0] * r + t[0] * k, y, n[2] * r + t[2] * k]; };
    const flat = (hex, u0, u1, y0, y1, d) => f.quad(hex, P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), n);
    const level = (hex, u0, u1, y, d0, d1, up) => f.quad(hex, P(u0, y, d0), P(u1, y, d0), P(u1, y, d1), P(u0, y, d1), [0, up, 0]);

    for (const s of [-1, 1]) {
      const side = [n[0] * 0.5 - t[0] * s, 0, n[2] * 0.5 - t[2] * s];
      for (const [y0, y1] of [[foot, LEDGE_TOP], [LEDGE_TOP, SHOULDER]]) {
        f.quad(PIER, P(s * EDGE, y0, 0), P(s * HALF, y0, 0), P(s * HALF, y1, 0), P(s * EDGE, y1, 0), n);
        f.quad(PIER, P(s * EDGE, y0, 0), P(s * INNER, y0, -BACK), P(s * INNER, y1, -BACK), P(s * EDGE, y1, 0), side);
      }
    }
    flat(WALL, -INNER, INNER, foot, LEDGE_TOP - 1.4, -BACK);
    flat(WALL, -INNER, INNER, LEDGE_TOP, SHOULDER, -BACK);
    f.quad(TANK, P(-EDGE, SHOULDER, 0), P(EDGE, SHOULDER, 0), P(INNER, SHOULDER, -BACK), P(-INNER, SHOULDER, -BACK), [0, -1, 0]);
    // The ledge between the piers: three steps, each a little further out.
    for (const [q, d] of [[0, -0.32], [1, -0.18], [2, -0.02]]) {
      const y0 = LEDGE_TOP - 1.4 + q * 0.47, y1 = y0 + 0.47, w = EDGE - 0.02;
      flat(LEDGE, -w, w, y0, y1, d); level(LEDGE, -w, w, y0, -BACK, d, -1);
      if (q === 2) level(LEDGE, -w, w, y1, -BACK, d, 1);
    }
    flat(TANK, -HALF, HALF, SHOULDER, TANK_TOP, 0);

    const pane = (y0, y1, w, d, rows, hex = UNLIT) => {
      flat(FRAME, -w / 2 - 0.06, w / 2 + 0.06, y0 - 0.06, y1 + 0.06, d + 0.01); flat(hex, -w / 2, w / 2, y0, y1, d + 0.02);
      for (let r = 1; r < rows; r++) { const y = y0 + ((y1 - y0) * r) / rows; flat(FRAME, -w / 2, w / 2, y - 0.02, y + 0.02, d + 0.03); }
      if (rows) flat(FRAME, -0.02, 0.02, y0, y1, d + 0.03);
    };
    pane(32.1, 32.9, 1, -BACK, 2); pane(37.6, 38.9, 0.45, 0, 3); pane(40.4, 41, 1, 0, 2);
    if (i === STAIRS) { for (const [y0, y1] of PANES) pane(y0, y1, 0.55, -BACK, Math.round((y1 - y0) / 0.45)); for (const [y0, y1] of PLATES) pane(y0, y1, 0.62, -BACK, 0, PLATE); }

    // The crown: five ribs in front of a dark gap, leaning out a little, and the low roof behind them.
    const wide = (d) => HALF + d * 0.414;
    f.quad(GAP, P(-HALF, TANK_TOP, 0), P(HALF, TANK_TOP, 0), P(wide(0.2), TOP, 0.2), P(-wide(0.2), TOP, 0.2), n);
    for (let r = 0; r < 5; r++) {
      const y = TANK_TOP + 0.02 + r * 0.34, d = 0.1 + r * 0.05, w = wide(d);
      f.quad(CROWN, P(-w, y, d), P(w, y, d), P(w, y + 0.22, d), P(-w, y + 0.22, d), n);
      f.quad(CROWN, P(-w, y, d), P(w, y, d), P(HALF, y, 0), P(-HALF, y, 0), [0, -1, 0]);
    }
    // Seen from above: a ring of copper that slopes, a flat grey middle, a white lantern.
    const [l, r] = [-1, 1].map((s) => P(s * MIDDLE * Math.tan(Math.PI / 8), 0, MIDDLE - APOTHEM - FLARE)).map(([x, , z]) => [x, TOP + 0.9, z]), up = [n[0] * 0.3, 1, n[2] * 0.3];
    f.quad(COPPER, P(-wide(0.3), TOP, 0.3), P(wide(0.3), TOP, 0.3), r, l, up);
    f.tri(FELT, l, r, [0, TOP + 1, 0], [0, 1, 0]);
  }
  p.cyl(0.55, 0.6, 1.3, 8, LANTERN, 0, TOP + 1.6, 0);
  p.cyl(0.04, 0.06, 3, 6, IRON, 0.8, TOP + 2.2, 0.4); p.cyl(0.03, 0.05, 2.2, 6, IRON, -0.9, TOP + 1.7, -0.5);
}
