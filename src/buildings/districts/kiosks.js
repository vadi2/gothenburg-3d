// Sausage kiosks and grills of the inner city: low huts of one room with a counter under wide windows, not cottages with a chimney.
// Vasagrillen's hut is read off the photos in the city's plan for its successor (Detaljplan för kiosk vid Vasaplatsen, 2023, page 9): red upright
// boards, a low roof with white edges, a green band over the windows, brown slats round the technical box at its end. It stands since 1968.
// Of the others the map tells only that they sell fast food, and the city's survey how high they are: colours and which sides open are guesses.
import { PLAIN } from '../styles.js';
import { settleHouses } from './settle.js';
import { tools } from './wall-art.js';

const hut = { style: PLAIN, roof: 'gabled', pitch: 0.3, eaves: 0.35 };
const FELT = '#55585a';

export const LOOKS = {
  // `open`: the ways its counters face (east, north). `slats`: [east, north, metres around it] of the walls behind slats.
  vasaKiosk: { ...hut, walls: ['#7a3a32'], felt: FELT, dress: { kiosk: { open: [[-0.62, 0.78], [0.78, 0.62]], band: '#3f6b57', front: '#7a3a32', slats: [188.8, -963.6, 2.6] } } },
  redKiosk: { ...hut, walls: ['#7f3f35'], felt: FELT, dress: { kiosk: { band: '#d9d6cc', front: '#6f362e' } } },
  whiteKiosk: { ...hut, walls: ['#d8d5cb'], felt: FELT, dress: { kiosk: { band: '#a8392f', front: '#c9c6bc' } } },
  shopPavilion: { ...hut, walls: ['#d3cfc3'], sheet: '#5b6062', dress: { kiosk: { band: '#3d4244', front: '#c4c0b4' } } },
  greyKiosk: { ...hut, walls: ['#6f7672'], roof: 'flat', cap: '#3d4244', dress: { kiosk: { band: '#3d4244', front: '#626966' } } },
};

const HOUSES = [
  [194, 959, 'vasaKiosk'],
  [758, 797, 'whiteKiosk'],        // on Heden
  [614, 968, 'greyKiosk'],         // Södra vägen
  [310, 1532, 'redKiosk'],         // Landala torg
  [321, 1525, 'redKiosk', 30, 1],  // the hut without a name between that one and the greengrocer; as high as they are
  [465, 764, 'shopPavilion'],      // Avenyn: a shop of one floor under a hipped roof, says the map
  [-132, 1068, 'greyKiosk', 28, 1], // Viktoriagatan: the survey gave it the eaves of the house next door
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);

const PANE = 1.25, SILL = 1.05, HEAD = 2.12; // m

/** One wall of a kiosk, from (ax, ay) along (ux, uy), `L` metres: counter and windows, or slats, or nothing. */
export function dressKiosk(t, k, w) {
  const { ax, ay, ux, uy, L, eaves } = w, mx = ax + (ux * L) / 2, my = ay + (uy * L) / 2;
  const { paint, flat, pane, box, nx, ny } = tools(t, w); // north is up here, the wall looks to its right
  t.setDepth(0);
  if (k.slats && Math.hypot(mx - k.slats[0], my - k.slats[1]) < k.slats[2]) {
    paint('#2e1c17'); flat(0, L, 0, eaves, 0.02);
    paint('#6b3a2c');
    for (let y = 0.05; y < eaves - 0.08; y += 0.14) flat(-0.05, L + 0.05, y, y + 0.08, 0.07);
    return;
  }
  if (L < 1.7 || (k.open && !k.open.some(([x, y]) => x * nx + y * ny > 0.8))) return;
  const n = Math.max(1, Math.round((L - 0.5) / PANE)), a = Math.min(0.35, L * 0.1), wide = (L - 2 * a) / n, head = Math.min(HEAD, eaves - 0.42);
  paint(k.front); flat(a, L - a, 0.12, SILL, 0.02);
  paint('#e6e3da'); flat(a - 0.06, L - a + 0.06, SILL, head + 0.06, 0.025);
  for (let i = 0; i < n; i++) pane(a + i * wide + 0.04, a + (i + 1) * wide - 0.04, SILL + 0.05, head, 0.035);
  paint('#b9bcb9'); box(a, L - a, SILL - 0.05, SILL, 0.32);
  paint(k.band); box(0.05, L - 0.05, head + 0.07, Math.min(head + 0.37, eaves - 0.02), 0.28);
}
