// By the railway in eastern Utby, seen from straight above (T66): the place where sleepers are stored, at (6139, -3478), and the scrap in the yard at (6190, -3315) and in its bays. Traced on the city's aerial photo of 2025 (CC0) to about half a
// metre; the heaps' heights are guesses from their shadows, about 1 m for each metre. The rest of both yards: utby-east.js. Format: ../far.js. docs/reference/savenas-utby.md
const PAVED = '#6f6765', DRY = '#857b5e', STONES = '#7d7972', SLEEPERS = ['#3d332c', '#4a3e35', '#2f2925'], RED = '#a8584f', CONCRETE = '#b4aea2';

/** Between and under the tracks: stones, where the game would lay worn slabs. */
export const BALLAST = [
  [STONES, [[6117, -3462], [6129, -3464.5], [6141, -3473.5], [6165, -3475.6], [6186, -3479], [6215, -3484], [6250, -3491], [6250, -3420], [6130, -3420], [6100, -3436]]],
];

export const COURTS = [
  [DRY, [[6116, -3503], [6135, -3482], [6141, -3473.5], [6129, -3464.5], [6117, -3462], [6101, -3457], [6098, -3470], [6109, -3482], [6112, -3496]]],
  [DRY, [[6133, -3513], [6151, -3491], [6157, -3485.6], [6164, -3483.4], [6178, -3485], [6190, -3488.6], [6200, -3492], [6206, -3498], [6170, -3498.8], [6165.5, -3512.5], [6165.5, -3530], [6150, -3532], [6136, -3519.4]]],
];

/** The paved place and the lane to it, on top of that. */
export const LINES = [
  [PAVED, [[6129.4, -3515], [6133, -3513], [6151, -3491], [6157, -3485.6], [6164, -3483.4], [6178, -3485], [6200, -3491], [6240, -3500], [6240, -3496], [6200, -3486.4], [6180, -3480.6], [6165, -3478.4], [6155, -3478], [6141, -3475], [6135, -3482], [6116, -3503.6]]],
];

/** A row of stacks of sleepers from a to b, each across it: so many of them, m long and high, two sleepers wide, in layers that do not lie quite on each other. */
const row = ([ax, az], [bx, bz], n, long, high) => {
  const turn = Math.atan2(bz - az, bx - ax) * -180 / Math.PI + 90, layers = Math.round(high / 0.2);
  return Array.from({ length: n }, (_, i) => Array.from({ length: i % 5 === 3 ? layers - 1 : layers }, (_, k) => {
    const t = i / (n - 1), off = 0.05 * Math.sin(i * 7 + k * 4), x = ax + (bx - ax) * t + off, z = az + (bz - az) * t - off;
    return [x, z, long - 0.06 * ((i + k) % 3), k % 2 ? 0.5 : 0.56, 0.17, turn, SLEEPERS[(i * 3 + k) % 3], k * 0.2 + 0.02];
  })).flat();
};
export const BLOCKS = [
  ...row([6129, -3514.4], [6141.4, -3500.4], 18, 1.6, 0.7), ...row([6121.6, -3508.6], [6126, -3505.6], 6, 2.4, 0.6), ...row([6122.4, -3505.4], [6133.4, -3493.6], 16, 2, 0.7),
  ...row([6117.2, -3503.6], [6132.4, -3487.4], 22, 2.4, 0.9), ...row([6120.9, -3496.4], [6132, -3483.4], 17, 2, 0.9), ...row([6147, -3475.6], [6153.6, -3479], 9, 2.4, 0.7),
  [6161.6, -3504.4, 12, 2.5, 2.6, 18, RED], // a container
  // the wall behind the western heap
  [6169, -3323.4, 20, 0.8, 1.6, -3, CONCRETE],
];

const PALE = ['#8f9498', '#6a7176', '#aaaca9', '#4f5c69', '#77706a'], RUSTY = ['#5f3c2c', '#6b4c32', '#443a33', '#75685a'], MIXED = ['#7f7b74', '#a09f9a', '#5f574e', '#535f6c', '#6b4c32'];
export const SCRAP = [
  [6166, -3318, 9, 6, 3.4, 5, MIXED], [6161, -3311, 7, 5, 2.4, 60, PALE], [6170, -3308, 7, 4.5, 2, -15, MIXED], [6176, -3315, 5, 4, 1.8, 40, MIXED], // west
  [6222, -3322, 9, 7, 4.8, -15, PALE], [6217, -3311, 11, 7, 4.4, 60, PALE], [6207, -3321, 4, 6, 2.6, 10, PALE], [6228, -3316, 7, 6, 3.6, 70, PALE], [6233, -3326, 6, 4, 2.4, -30, RUSTY], // east
  [6219, -3352, 6, 7, 3.6, 10, RUSTY], [6113, -3361, 7, 4.5, 2.6, 5, RUSTY], [6103, -3364, 5, 4, 2.2, 30, RUSTY], [6124, -3363, 6, 3.4, 2, 0, RUSTY], // north
  [6151.4, -3354, 3.6, 4.6, 2.2, 0, PALE], [6151.4, -3342, 3.6, 4.6, 2.4, 0, RUSTY], [6158.6, -3356, 2.6, 2.6, 1.6, 0, PALE], [6158.6, -3342.6, 3, 2.8, 1.8, 0, PALE], // in the bays
  [6186, -3342.4, 3.2, 4.6, 2.4, 0, PALE], [6186, -3354, 3, 4.6, 1.8, 0, PALE], [6179.6, -3342, 2.4, 3, 1.6, 0, PALE],
  [6282, -3347, 9, 8, 4, 0, PALE], // in the round bay in the east
  [6200, -3322, 3, 2, 0.9, 20, MIXED], [6192, -3324, 3.6, 2, 0.8, -30, MIXED], [6186, -3304, 4, 2.4, 1.6, 0, ['#97792f', '#3f536a', '#303235', '#6f767b']],
];
