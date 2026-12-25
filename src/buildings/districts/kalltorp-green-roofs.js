// The copper roofs of the two houses by the stream in Kålltorp and of the two west of them, for `works` in ../roof-works.js: low, with a steeper slope at the ends.
// Corners and eaves from the city's base map, the ridge from its aerial photo of 2025 (CC0); how high it stands is a guess. Metres east and south. docs/reference/kalltorp.md
const SUNK = 0.7; // m: a flat roof lies that far below its eaves (PARAPET in ../extrude.js), and `rise` starts there
const copper = (at, more) => ({ at, skin: 'copper', ...more });
const west = (...at) => copper(at, { rise: 0.5 + SUNK, ridge: 1 }); // from the high eaves up to the ridge
const east = (hip, ...at) => copper(at, { rise: 3.3 + SUNK, ridge: 0, hip }), end = (...at) => copper(at, { rise: 3.3 + SUNK, ridge: 1 }); // from the low eaves up to it
const whole = (...at) => copper(at, { rise: 1.6 + SUNK, ridge: 0.6, hip: [0.13, 0.07] });

export const NORTH_HIGH = [west(3849.5, -1562.8, 3837.1, -1537.2, 3846, -1532.9, 3858.4, -1558.5)];
export const NORTH_LOW = [
  east([0.15, 0.06], 3860.6, -1563.2, 3845.1, -1531.1, 3849.6, -1525.3, 3866.6, -1560.3),
  end(3851.7, -1567.5, 3860.6, -1563.2, 3858.4, -1558.5, 3849.5, -1562.8), end(3845.1, -1531.1, 3836.2, -1535.4, 3837.1, -1537.2, 3846, -1532.9),
];
export const SOUTH_HIGH = [west(3832.2, -1531.5, 3822.8, -1512.5, 3831.7, -1508.2, 3841.1, -1527.2)];
export const SOUTH_LOW = [
  east([0.16, 0.17], 3843.2, -1531.9, 3829.2, -1503.3, 3835.2, -1500.4, 3847.8, -1526.2),
  end(3834.3, -1536.2, 3843.2, -1531.9, 3841.1, -1527.2, 3832.2, -1531.5), end(3829.2, -1503.3, 3820.3, -1507.6, 3822.8, -1512.5, 3831.7, -1508.2),
];
export const MIDDLE = [whole(3814.5, -1561.9, 3796.1, -1533.9, 3809.8, -1524.8, 3828.2, -1552.8)];
export const WEST = [whole(3790, -1535, 3772.7, -1512.9, 3785.2, -1503.1, 3802.5, -1525.2)];
