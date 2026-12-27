// The roofs of the two yellow houses east of Selma Lagerlöfs torg as the city's aerial photo of 2025 shows them: sheet in bands of yellow, grey and red, grey dormers, roof windows. For `b.tops` (slope-works.js).
const GREY = '#6b717c', RED = '#b9705a', GAP = 0.05; // GAP: of the ridge's own sheet left bare, m
const WIDE = 1.5, HIGH = 2.6; // m: a roof window

/**
 * `from`, x and z: a corner. `along`: the direction of the wall that begins there. `deep`: metres from that wall to the opposite one, the ridge is halfway; `turn`: 1 if the house lies to the right for who goes along that wall, -1 to the left.
 * `bands` [side, m along, m along, colour]: sheet over a whole slope, side 0 by that wall and 1 behind the ridge; last, where the house is set back there: how far from that wall it ends. `dormers` and `windows` [m along, m from the wall].
 */
function roof({ from: [x0, z0], along: [dx, dz], deep, turn, bands, dormers, windows }) {
  const n = Math.hypot(dx, dz), ax = dx / n, az = dz / n, ridge = deep / 2;
  const at = (s, off) => [x0 + ax * s - az * off * turn, z0 + az * s + ax * off * turn];
  const sheet = (s0, s1, low, top, col) => ({ kind: 'pane', at: at((s0 + s1) / 2, (low + top) / 2), w: s1 - s0, d: top - low, col });
  const sheets = bands.flatMap(([side, start, end, col, eaves = deep]) => { // round the windows, which lie at the same height
    const low = side ? ridge + GAP : 0, top = side ? eaves : ridge - GAP, out = [];
    let s = start;
    for (const [m, off] of windows.filter(([m, off]) => m > start && m < end && off > low && off < top).sort((a, b) => a[0] - b[0])) {
      const left = m - WIDE / 2, right = m + WIDE / 2;
      if (left > s) out.push(sheet(s, left, low, top, col));
      out.push(sheet(left, right, low, off - HIGH / 2, col), sheet(left, right, off + HIGH / 2, top, col));
      s = right;
    }
    return [...out, sheet(s, end, low, top, col)];
  });
  return [...sheets, { kind: 'box', at: dormers.flatMap((d) => at(...d)), w: 5, d: 3.8, col: GREY }, { kind: 'pane', at: windows.flatMap((w) => at(...w)), w: WIDE, d: HIGH }];
}

const both = (start, end, col) => [[0, start, end, col], [1, start, end, col]];
/** x and z of the middle of a house, and what lies on its roof. */
export const TOPS = [
  [990.9, -4730.95, roof({ from: [975.1, -4728], along: [28.8, 7.3], deep: 14.1, turn: -1, bands: [[0, 8.9, 20.9, GREY], [1, 9.4, 18.4, GREY, 12.2]], dormers: [[15.6, 2.7]], windows: [[5.4, 2.2], [7.5, 2.2], [20.4, 11.6], [23.4, 11.6], [27.4, 8.9]] })],
  [1019, -4748.9, roof({ from: [1005.4, -4726.7], along: [12.6, -49.8], deep: 14.3, turn: 1,
    bands: [[0, 0, 8.6, RED], [1, -1.9, 8.6, RED], ...both(21, 30, GREY), [0, 42.2, 51.2, RED], [1, 42.2, 53.2, RED]], dormers: [[17.4, 11.5], [34, 11.5]],
    windows: [[5, 2.6], [17.4, 2.6], [20, 2.6], [23.6, 2.6], [27.4, 2.6], [32.2, 2.6], [35.2, 2.6], [39.2, 2.6], [41.2, 2.6], [23.6, 11.6], [27.2, 11.6], [-0.6, 11.4], [4.6, 11.4]] })],
];
