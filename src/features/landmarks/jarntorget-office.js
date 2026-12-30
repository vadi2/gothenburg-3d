// The office on the south-east side of Järntorget: black floors below, white bands above them, and a top storey under copper set back behind a terrace. The high part is an L along
// the square and the street north of it; low wings close a court behind it. Outlines and the heights of both parts: the city's base map. Its aerial photo of 2025 gives the terrace,
// the set-back storey, the court with its deck, the fields of solar panels, and on the north front the four rows of windows, their pitch and the uprights between them. The black floors
// and the copper: a photo of July 2024 (docs/reference/walls-and-windows.md).
// Guesses: the other fronts are taken to be like the northern one, the shops and doors, the height of the court's floor and of the top storey, and what the pale row at the court's southern edge is.
// Local frame: metres east and south of O. Heights are the game's own.
import { ShapeUtils, Vector2 } from 'three';
import { SEA, paint } from '../../core/landmark-kit.js';
import { kerb } from './avenyn-parts.js';
import { along, field, ledge, range, UP } from './boards.js';
import { at, edges } from './facade.js';
import { counter } from './haga-dragonen.js';

const WHITE = paint('#cdd1d6', 0), BLACK = paint('#342d32', 0), FRAME = paint('#4a4d52', 0), STEEL = paint('#24262a', 0), OAK = paint('#4f3b2e', 'wood');
const COPPER = paint('#8bb498', 'copper'), EDGE = paint('#b4cbb8', 0), PANELS = paint('#45474f', 0), SLABS = paint('#a39a90', 'paving'), PLANKS = paint('#9a7b5c', 'wood'), GREY = paint('#8b9096', 0), PALE = paint('#dcdcd6', 0), BLUE = paint('#5b86a3', 0);

const O = [-760, 835], from = (...ring) => ring.map(([x, z]) => [x - O[0], z - O[1]]);
const TOP = 24.9, TERRACE = 23.8, ATTIC = 26.7, LOW = 15.25, COURT = 4.3, DARK = 8.2; // parapet, terrace, roof of the top storey, low wings, floor of the court, top of the black floors
const ROWS = [9.35, 12.85, 16.35, 19.85], TALL = 1.7; // sills of the windows between the white bands, and their height
const [A, B, C, D, E, F] = from([-787.9, 849], [-775.1, 811.4], [-732, 819.1], [-735.4, 834.3], [-764.2, 830.3], [-772.8, 852.8]);
const HIGH = [A, B, C, D, E, F], [WEST, NORTH, EAST, INNER, SIDE, SOUTH] = edges(HIGH);
/** The low wings, a U that opens to the high part: the court's edge, then the streets. K and L stand on the walls of the high part. */
const on = (e, t) => at(e, t), K = on(INNER, 5.9), L = on(SIDE, 18.1);
const WINGS = [F, L, ...from([-750.6, 851.2], [-749, 843.9], [-743.9, 845]), K, D, ...from([-733.9, 834.5], [-739.6, 859.5], [-743.2, 861.5], [-773.2, 854.2])], LOWS = edges(WINGS);
/** The top storey stands on the walls to the court; elsewhere the terrace runs round it. */
const M = on(INNER, 3.6), N = on(SIDE, 19), STOREY = [from([-781.4, 844.9])[0], ...from([-772, 816.2], [-737.9, 822.3]), M, E, N], ATTICS = edges(STOREY);

// Places read off the aerial photo (its enlarged cut: 32 to the metre), moved back by what a roof of that height leans there.
const seen = (dx, dz) => (...ring) => from(...ring.map(([x, y]) => [-790.62 + x / 32 + dx, 810.62 + y / 32 + dz])), high = seen(1.75, -5.8), low = seen(1, -2.6);
const HIGH_PANELS = [
  [[965, 742], [1255, 780], [1252, 826], [962, 790]], [[965, 655], [1000, 660], [1000, 740], [965, 735]], [[1145, 690], [1255, 705], [1255, 775], [1145, 760]], [[962, 797], [1500, 868], [1498, 902], [960, 831]],
  [[1310, 715], [1380, 725], [1375, 845], [1308, 836]], [[1565, 635], [1612, 640], [1578, 865], [1532, 860]], [[848, 738], [910, 746], [910, 795], [848, 787]], [[385, 865], [518, 900], [500, 945], [370, 912]],
  [[332, 1040], [402, 1056], [318, 1240], [264, 1225]], [[665, 910], [708, 920], [592, 1285], [548, 1275]], [[355, 1245], [500, 1285], [488, 1335], [345, 1295]], [[505, 1170], [550, 1182], [530, 1240], [487, 1228]],
];
const LOW_PANELS = [...range(3).map((k) => { const y = 1350 + 44 * k, x = 655 - 20 * k, to = k < 2 ? 1262 - 12 * k : 1470; return [[x, y], [to, y + (to - x) * 0.232], [to - 14, y + 38 + (to - x) * 0.232], [x - 14, y + 38]]; }), [[1600, 985], [1690, 1000], [1655, 1130], [1572, 1112]], [[1566, 1140], [1645, 1155], [1552, 1590], [1478, 1572]]];
const VENTS = [[700, 640], [925, 635], [1385, 690], [1470, 610], [715, 770], [385, 1000], [1100, 690], [1285, 752]];

// The shops towards the square and the street north of it: places of the windows, the door.
const SHOPS = [[WEST, [15.3, 18.2, 23.9], 21.1], [WEST, [27.3, 30.2, 36], 33.2], [NORTH, [2.2, 5.1, 10.7], 7.9], [NORTH, [32.6, 35.5, 41.2], 38.4]];
const PORCH = 21.5; // the way in, on the northern front

function over(f, hex, ring, y) { for (const t of ShapeUtils.triangulateShape(ring.map((v) => new Vector2(...v)), [])) f.tri(hex, ...t.map((i) => [ring[i][0], y, ring[i][1]]), UP); }

function build(p, f, drop) {
  const g = f.fine ?? f, foot = -drop;
  const glass = (e, t, y, w, h, o = {}) => f.window(...at(e, t), ...e.n, y, w, h, { frame: FRAME, bar: FRAME, fw: 0.05, out: 0.03, bars: [1, 0], thick: 0.05, depth: 0.14, lit: 0.4, ...o });
  /** Rows of windows with their sills at `ys`, in pairs of two panes, `k` bays between t0 and t1. */
  const rows = (e, ys, t0, t1, k, h = TALL) => { const s = (t1 - t0) / k; for (const y of ys) for (const i of range(k)) for (const u of [0.26, 0.74]) glass(e, t0 + s * (i + u), y, s * 0.48 - 0.12, h); };
  const uprights = (e, t0, t1, k, y1) => { for (const i of range(k + 1)) f.block(...at(e, t0 + ((t1 - t0) * i) / k), ...e.n, 0.16, DARK, y1, 0.16, WHITE); };
  /** A street front: black below, white above; windows, and uprights between the bays. */
  const front = (e, top, k, m, ground = true) => {
    const P = along(e), ys = ROWS.filter((y) => y + TALL < top - 0.4), t1 = e.len - m;
    field(f, P, BLACK, 0, e.len, foot, DARK); field(f, P, WHITE, 0, e.len, DARK, top);
    if (!k) return;
    rows(e, ys, m, t1, k); rows(e, [5.1], m, t1, k, 2.2); uprights(e, m, t1, k, top - 0.02);
    if (ground) rows(e, [1], m, t1, k, 2.6);
  };
  /** A wall to the court or above the low roof, from y0 up; its windows from `clear` up. */
  const back = (e, t0, t1, y0, top, clear = y0) => {
    field(f, along(e), WHITE, t0, t1, y0, top);
    if (t1 - t0 > 3) rows(e, [COURT + 1.05, ...ROWS].filter((y) => y > clear + 0.3 && y + TALL < top - 0.25), t0 + 0.5, t1 - 0.5, Math.max(1, Math.round((t1 - t0 - 1) / 5.8)));
  };

  // The high part.
  front(WEST, TOP, 6, 1.6, false); front(NORTH, TOP, 7, 1.5, false); front(EAST, TOP, 2, 1.6); front(SOUTH, TOP, 2, 1.6);
  back(INNER, 0, 3.6, LOW - 0.5, TOP); back(INNER, 3.6, 5.9, LOW - 0.5, TERRACE); back(INNER, 5.9, INNER.len, COURT - 0.3, TERRACE); back(SIDE, 0, 18.1, COURT - 0.3, TERRACE); back(SIDE, 18.1, 19, LOW - 0.5, TERRACE); back(SIDE, 19, SIDE.len, LOW - 0.5, TOP);
  for (const e of [WEST, NORTH, EAST, SOUTH]) { const P = along(e); kerb(f, P, WHITE, 0, e.len, TERRACE, TOP); ledge(f, P, WHITE, -0.06, e.len + 0.06, TOP - 0.1, TOP + 0.03, 0.06); }
  kerb(f, along(INNER), WHITE, 0, 3.6, TERRACE, TOP); kerb(f, along(SIDE), WHITE, 19, SIDE.len, TERRACE, TOP);

  // Terrace and top storey.
  over(f, SLABS, HIGH, TERRACE);
  ATTICS.forEach((e, i) => {
    const P = along(e), yard = i === 3 || i === 4;
    field(f, P, yard ? WHITE : GREY, 0, e.len, yard ? TERRACE : TERRACE - 0.1, ATTIC); ledge(f, P, EDGE, -0.12, e.len + 0.12, ATTIC - 0.28, ATTIC + 0.03, 0.12);
    const k = Math.max(1, Math.round(e.len / 5.8)); rows(e, [TERRACE + (yard ? 0.85 : 0.2)], 0.5, e.len - 0.5, k, yard ? 1.5 : 2.2);
  });
  over(f, COPPER, STOREY, ATTIC);
  for (const q of HIGH_PANELS) p.prism(high(...q), ATTIC, ATTIC + 0.2, STEEL, PANELS);
  for (const [x, z] of high(...VENTS)) { p.box(1.1, 1.1, 1.1, PALE, x, ATTIC + 0.55, z); p.box(1.3, 0.1, 1.3, GREY, x, ATTIC + 1.15, z); }

  // The low wings round the court.
  LOWS.forEach((e, i) => {
    if (i === 0 || i === 5) return; // against the high part
    const P = along(e), street = i > 5;
    if (street) front(e, LOW, e.len > 5 ? Math.round(e.len / 6) : 0, 1.1); else back(e, 0, e.len, COURT - 0.3, LOW, i === 4 ? 8 : COURT);
    if (i === 4) rows(e, [COURT + 1.05], e.len / 2, e.len - 0.5, 1); // the grey house stands before the other half of this wall
    ledge(f, P, EDGE, 0, e.len, LOW - 0.22, LOW + 0.12, 0.1); kerb(f, P, EDGE, 0, e.len, LOW, LOW + 0.12);
  });
  over(f, COPPER, WINGS, LOW);
  for (const q of LOW_PANELS) p.prism(low(...q), LOW, LOW + 0.2, STEEL, PANELS);
  for (const [x, z] of low([690, 1415], [1110, 1515])) p.box(0.9, 0.8, 0.9, EDGE, x, LOW + 0.4, z); // up through the panels
  for (const i of range(11)) { const [x, z] = low([862 + i * 40 + (i > 4 ? 25 : 0), 1352 + i * 9.5])[0]; p.box(0.75, 0.6, 1.5, PALE, x, LOW + 0.3, z); }

  // The court: slabs, a wooden deck, two long tables, a lower house by the eastern wing.
  over(f, SLABS, [E, K, ...WINGS.slice(2, 5).reverse(), L], COURT);
  p.prism(from([-763.2, 831.9], [-750.8, 833.6], [-752, 840.4], [-754.6, 840], [-754.2, 837.4], [-764.6, 836]), COURT, COURT + 0.15, PLANKS, PLANKS);
  for (const [x, z] of from([-763.6, 841.4], [-756.6, 842.8])) { p.prism([[x - 0.3, z - 1.9], [x + 0.9, z - 1.7], [x + 0.2, z + 1.9], [x - 1, z + 1.7]], COURT + 0.66, COURT + 0.74, BLUE, BLUE); for (const k of [-1, 1]) p.box(0.7, 0.66, 0.08, STEEL, x - 0.03 - 0.23 * k, COURT + 0.33, z + 1.3 * k); }
  p.prism(from([-747, 838.2], [-742.5, 839.1], [-743.6, 844], [-748.1, 843]), COURT, 8, GREY, GREY);

  // The ground floor to the square and to the north: shops between dark piers, and the way in.
  for (const [e, ts, door] of SHOPS) {
    for (const t of ts) glass(e, t, 0.95, 2.6, 2.3, { shop: true, frame: STEEL, bar: STEEL, bars: [0, 0], depth: 0.2 });
    const y = f.threshold(...at(e, door), ...e.n, 1.5); glass(e, door, y, 1.5, 3.25 - y, { shop: true, frame: STEEL, bar: STEEL, bars: [1, 0], depth: 0.35 });
  }
  { const y = f.threshold(...at(NORTH, PORCH), ...NORTH.n, 3); glass(NORTH, PORCH, y, 3, 3.3 - y, { door: true, glass: OAK, frame: STEEL, bar: STEEL, bars: [3, 0], depth: 0.35 }); ledge(f, along(NORTH), STEEL, PORCH - 2.1, PORCH + 2.1, 3.55, 3.75, 1.3); }
  for (const t of [2.6, 5.8, 9]) glass(WEST, t, 0.95, 2.6, 2.3, { bars: [1, 0] });
  for (const t of [14.6, 17.4, 25.6, 28.4]) glass(NORTH, t, 0.95, 2.4, 2.3, { bars: [1, 0] });
}

export default [{
  name: 'Järntorget, office on the south-east side', at: [-761, 837], origin: O, heading: 0, door: at(NORTH, PORCH, 0.6), sea: SEA, fine: true, build,
  shops: SHOPS.map(([e, ts, door]) => counter(e, ts, door, 3.25, 4.4, false, { y: 3.95, out: 0.06 })),
}];
