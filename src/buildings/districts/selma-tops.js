// The roofs round the courts east and north of Selma Lagerlöfs torg as the city's aerial photo of 2025 shows them: sheet in bands of grey, blue, pale and red, grey dormers, roof windows, solar cells.
// For `b.tops` (slope-works.js). The brick houses are cut into their wings by pipeline/selma_wings.py.
const GREY = '#6b717c', RED = '#b9705a', TILE = '#8f5138', BLUE = '#63778a', DARK = '#565d66', STONE = '#7f858e', PALE = '#cbcabd', SOD = '#77603f', GAP = 0.05; // GAP: of the ridge's own sheet left bare, m
const WIDE = 1.5, HIGH = 2.6; // m: a roof window

/**
 * `from`, x and z: a corner. `along`: the direction of the wall that begins there. `deep`: metres from that wall to the opposite one, the ridge is halfway; `turn`: 1 if the house lies to the right for who goes along that wall, -1 to the left.
 * `bands` [side, m along, m along, colour]: sheet over a whole slope, side 0 by that wall and 1 behind the ridge; last, where the house is set back there: how far from that wall it ends.
 * `windows` [m along, m from the wall]; `dormers` and `solar` with their width and length as well.
 */
function roof({ from: [x0, z0], along: [dx, dz], deep, turn, bands = [], dormers = [], windows = [], solar = [] }) {
  const n = Math.hypot(dx, dz), ax = dx / n, az = dz / n, ridge = deep / 2;
  const at = (s, off) => [x0 + ax * s - az * off * turn, z0 + az * s + ax * off * turn];
  const sheet = (s0, s1, low, top, col) => ({ kind: 'pane', at: at((s0 + s1) / 2, (low + top) / 2), w: s1 - s0, d: top - low, col });
  const sheets = bands.flatMap(([side, start, end, col, eaves = deep]) => { // round the windows, which lie at the same height
    const low = side ? ridge + GAP : 0, top = side ? eaves : Math.min(eaves, ridge - GAP), out = [];
    let s = start;
    for (const [m, off] of windows.filter(([m, off]) => m > start && m < end && off > low && off < top).sort((a, b) => a[0] - b[0])) {
      const left = m - WIDE / 2, right = m + WIDE / 2;
      if (left > s) out.push(sheet(s, left, low, top, col));
      out.push(sheet(left, right, low, off - HIGH / 2, col), sheet(left, right, off + HIGH / 2, top, col));
      s = right;
    }
    return [...out, sheet(s, end, low, top, col)];
  });
  return [...sheets, ...dormers.map(([s, off, w = 5, d = 3.8]) => ({ kind: 'box', at: at(s, off), w, d, col: GREY })), ...solar.map(([s, off, w, d]) => ({ kind: 'solar', at: at(s, off), w, d })),
    ...(windows.length ? [{ kind: 'pane', at: windows.flatMap((w) => at(...w)), w: WIDE, d: HIGH }] : [])];
}

const both = (start, end, col) => [[0, start, end, col], [1, start, end, col]];
/** The long house between the courts: steep grey sheet, and brown sheet on both sides of the ridge; a pair of dormers for every two homes to the north, a roof window for each room to the south. `s` metres along the southern wall from the west, `off` from that wall. */
const LONG = (() => {
  const RUST = '#66544c', at = (s, off) => [971.3 + 0.969 * s + 0.247 * off, -4834.3 + 0.247 * s - 0.969 * off];
  return [
    ...[4.55, 7.05].map((off) => ({ kind: 'pane', at: at(21.5, off), w: 43, d: 2.4, col: RUST })),
    { kind: 'box', at: [4.4, 7.8, 15, 18.4, 25.7, 29, 36.1, 39.5].flatMap((s) => at(s, 10)), w: 2.4, d: 1.1, col: '#8b8f94' },
    { kind: 'pane', at: Array.from({ length: 12 }, (_, i) => at(2.4 + i * 3.5, 1.3)).flat(), w: 0.9, d: 0.7 },
  ];
})();

/** x and z of the middle of a house, what lies on its roof, and what else it has of its own. */
export const TOPS = [
  [990.9, -4730.95, roof({ from: [975.1, -4728], along: [28.8, 7.3], deep: 14.1, turn: -1, bands: [[0, 8.9, 20.9, GREY], [1, 9.4, 18.4, GREY, 12.2]], dormers: [[15.6, 2.7]], windows: [[5.4, 2.2], [7.5, 2.2], [20.4, 11.6], [23.4, 11.6], [27.4, 8.9]] })],
  [1019, -4748.9, roof({ from: [1005.4, -4726.7], along: [12.6, -49.8], deep: 14.3, turn: 1,
    bands: [[0, 0, 8.6, RED], [1, -1.9, 8.6, RED], ...both(21, 30, GREY), [0, 42.2, 51.2, RED], [1, 42.2, 53.2, RED]], dormers: [[17.4, 11.5], [34, 11.5]],
    windows: [[5, 2.6], [17.4, 2.6], [20, 2.6], [23.6, 2.6], [27.4, 2.6], [32.2, 2.6], [35.2, 2.6], [39.2, 2.6], [41.2, 2.6], [23.6, 11.6], [27.2, 11.6], [-0.6, 11.4], [4.6, 11.4]] })],
  // north of the car park: the wing by the street, that by the bays
  [883.15, -4864.25, roof({ from: [875, -4849.8], along: [2.2, -29.8], deep: 14.2, turn: 1, bands: [[0, 9.7, 19.7, DARK], [1, 9.7, 19.7, DARK, 12.4], [0, 19.7, 29.7, '#8e9498'], [1, 20, 27.2, PALE]], dormers: [[13.3, 2.2, 6.2]] })],
  [894.6, -4841.3, roof({ from: [877.2, -4835.6], along: [34.1, 2.4], deep: 14, turn: -1, dormers: [[20.3, 2.7, 6.2]], solar: [[8.5, 3.4, 15.6, 4.6], [27.8, 3.5, 6.8, 4.4]],
    bands: [[0, 0, 12.6, RED], [0, 12.6, 23.6, PALE], [1, 2.6, 12.6, TILE, 12.4], [1, 12.6, 23.6, BLUE, 12.4], [1, 23.6, 32, DARK, 12.4]] })],
  // the next court to the east: the wing by the lane, the long one
  [949.65, -4837.75, roof({ from: [939.8, -4826.9], along: [6.4, -25.1], deep: 13.9, turn: 1, dormers: [[14.1, 2, 3, 2.6]],
    bands: [[0, 0, 10.2, BLUE], [0, 10.2, 20.1, DARK], [0, 20.1, 25.8, '#a2a6a6'], [1, 11, 20.4, STONE, 11.7], [1, 20.6, 25.8, PALE, 13.7]] })],
  [968.2, -4811.9, roof({ from: [940.8, -4812.2], along: [53.1, 13.7], deep: 14, turn: -1, dormers: [[20.1, 2.9, 6.2, 4], [40.1, 2.2, 3, 2.2]], solar: [[8.2, 3.4, 12.6, 3.7], [28, 3.1, 8.4, 4.6], [44.6, 5, 16.8, 1.8]],
    bands: [[0, 0, 1.8, RED, 6.4], [0, 1.8, 12.3, RED], [0, 12.3, 24, PALE], [0, 32.6, 44.5, '#b9b7bf'], [0, 44.5, 54.6, RED], [1, 2.2, 11.8, TILE, 13.3], [1, 12.1, 21.5, BLUE, 11.5], [1, 21.9, 32.9, DARK, 13.5], [1, 33.1, 42.6, BLUE, 11.5], [1, 42.9, 52.7, TILE, 13.7]] })],
  // the long house north of that court
  [993.55, -4834.6, LONG],
  // the court with the lawns: only its northern wing has a ridge
  [960.8, -4788.25, roof({ from: [945.4, -4785], along: [27.6, 6.8], deep: 13.5, turn: -1, solar: [[8.7, 3.5, 12, 3.4]], bands: [[0, 0, 15.5, PALE], [0, 15.5, 28.3, SOD]] })],
  // the court by the square: its eastern wing and that along the square; the short one in the west has its ridge across
  [959.05, -4741.75, roof({ from: [956.7, -4723.8], along: [12.8, -32.9], deep: 8.6, turn: -1, bands: [[0, 9, 27, STONE], [1, 9, 27, DARK], [0, 27, 35.2, PALE], [1, 27, 35.2, '#7d95a3']] })],
  [935.75, -4736.8, roof({ from: [919.7, -4738.3], along: [28.9, 11.3], deep: 9, turn: -1, solar: [[5.2, 2.2, 8.8, 2.8], [20, 2.2, 17.8, 2.8]], bands: [[0, 10, 30.8, RED], [1, 0, 10, DARK, 8.6], [1, 10, 30.8, '#6d3b33', 8.6]] })],
  [929.05, -4750.3, [{ kind: 'slope', at: [930.6, -4753], col: '#6d3b33' }], { gables: 'V' }],
];

/** x, z and floor of the wings: one floor for all of a house, that of its whole outline, or each would start from its own piece of the slope and the eaves would step. */
export const WING_FLOORS = [
  [883.15, -4864.25, 18.4], [894.6, -4841.3, 18.4], [917.3, -4852.25, 18.4], [923.05, -4851.4, 18.4], [929.5, -4849.3, 18.4],
  [949.65, -4837.75, 20.5], [968.2, -4811.9, 20.5],
  [936.85, -4780.7, 19.7], [960.8, -4788.25, 19.7], [964.8, -4772.05, 19.7],
  [993.55, -4834.6, 19.58], [969.9, -4838.1, 19.58],
  [959.05, -4741.75, 19.2], [935.75, -4736.8, 19.2], [929.05, -4750.3, 19.2],
];
