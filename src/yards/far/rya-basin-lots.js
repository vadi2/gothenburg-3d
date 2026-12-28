// The car park at the basin of Rya harbour (-4110, 1540) and the builder's yard east of the pipe bridge (-3995, 1600), beyond the western edge of the map (T61).
// Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south, to about half a metre; how high things are, off their shadows. Format as in ../far.js.
import { container, cores } from '../stacks.js';

const RUST = '#a5643c', RED = '#b5453f', BLUE = '#2f7fb8', WHITE = '#e2e3e0', DARK = '#3c4145', ORANGE = '#d98a35', SLABS = '#a39a88', SHEET = '#8f999e', TARP = '#2f8fb5';

/** Asphalt: the car park, the bays along the pipe bridge, the builder's yard. */
export const YARDS = [
  [[[-4156.7, 1518.3], [-4145, 1500], [-4121.7, 1506.7], [-4111.7, 1510], [-4098.3, 1513.3], [-4073.3, 1546.7], [-4058.3, 1581.7], [-4065, 1590], [-4091.7, 1605], [-4100, 1595.8], [-4108.3, 1595], [-4116.7, 1585], [-4128.3, 1573.3]]],
  [[[-4043.5, 1590.5], [-4036.5, 1587], [-4015, 1627], [-4022, 1631]]],
  [[[-4036, 1578], [-4010, 1567], [-3980, 1556], [-3974, 1580], [-3973, 1608], [-3982, 1616], [-3996, 1628], [-4004, 1633], [-4015, 1612], [-4030, 1588]]],
];
export const ROWS = [
  // The car park: two rows of bays that face each other, a third east of them, and the bays round the island in the west
  [-4107.5, 1543.5, -4113.5, 1553.5, 5, -30, 100], [-4115, 1556, -4118.4, 1561.7, 3, -30, 0], [-4102.4, 1546, -4110.4, 1559.3, 6, -30, 0],
  [-4088.2, 1547.3, -4100.2, 1566.5, 9, -30, 0],
  [-4126.7, 1532, -4124.7, 1537, 3, 20, 100], [-4121.4, 1526.4, -4119.4, 1531.8, 3, 20, 0],
  // Along the pipe bridge
  [-4038.7, 1591, -4019.6, 1626.8, 16, 25, 0],
];
/** One car each: where it stands, and a point ahead of it. Also those in rows where only some bays are taken: five in the eastern row, three along the pipe bridge. */
export const KERBS = [
  [-4088.2, 1547.3, -4084.7, 1549.3], [-4092.7, 1554.5, -4089.2, 1556.5], [-4094.2, 1556.9, -4090.7, 1558.9], [-4095.7, 1559.3, -4092.2, 1561.3], [-4100.2, 1566.5, -4096.7, 1568.5],
  [-4024.7, 1617.3, -4021.1, 1615.6], [-4022.1, 1622, -4018.5, 1620.3], [-4019.6, 1626.8, -4016, 1625.1],
  [-4105.4, 1537.9, -4102, 1540], [-4111.6, 1538.2, -4108, 1539.6], [-4117.7, 1550.5, -4114.3, 1552.5], [-4129.4, 1526.9, -4126, 1525.6], [-4132.2, 1521.2, -4128.6, 1520.4], [-4135, 1556.6, -4131.6, 1555.7],
  [-4016.4, 1608.4, -4013, 1606.6]].map((car) => [...car, 1, 100]);
export const GOODS = [['skip', -4027.2, 1585.2, 22, '#77756c', 5.8, 2.3], ['skip', -3982, 1600, -80, '#6b6a63', 5.8, 2.3], ['skip', -4001.6, 1623.6, 20, '#7a6a4f', 3.6, 1.8], ['skip', -4021, 1600.3, 25, BLUE, 2.8, 2.1]];
export const BLOCKS = [
  // By the car park: a box, and bins
  [-4125.5, 1519, 2.8, 2.6, 2.4, 10, WHITE], [-4121.7, 1517.4, 2, 1.6, 1.5, 10, BLUE], [-4136, 1526.4, 1.2, 1.2, 1.3, 10, BLUE],
  // The yard: containers two high in an angle, what they shelter, and what stands round them
  [-3997.2, 1590.4, 10.4, 2.4, 5.2, 20, SLABS], [-3998.6, 1601.4, 17, 2.4, 5.2, -66, '#a4835f'], [-3994.6, 1600.4, 7, 2.4, 2.6, -66, RUST],
  [-3988.5, 1599.4, 12.2, 2.5, 2.6, -65, DARK], container(-3990, 1607.6, 18, RED), [-4004.8, 1594, 2.8, 2.9, 2.6, 20, '#a9acad'], [-4003.6, 1597.4, 2.6, 2.2, 2.2, 10, '#c98a55'],
  container(-4024, 1591.4, 20, RED), [-4006.4, 1621.6, 6, 2.4, 2.6, 22, '#5b7fa8'], [-4007.4, 1627.4, 4.2, 3.4, 2.4, -64, '#d08a80'], [-4003.8, 1626.4, 5, 2, 1.8, -62, '#56a39c'],
  [-3981.4, 1617, 2.4, 1.8, 1.6, 20, BLUE], [-3977, 1564.9, 4.4, 2.4, 2.6, 5, WHITE], [-3976.2, 1567.8, 3.8, 2.4, 2.6, 5, BLUE], container(-3975, 1572.4, -76, ORANGE),
  // The low building at the southern end: four bays of sheet, the northern two darker
  ...[-4026.2, -4023.3, -4020.4, -4017.5].map((x, i) => [x, 1643.6 - i * 1.42, 8.8, 3.2, 3.2, -64, i < 2 ? SHEET : '#5c666b']),
  ...cores(GOODS),
];
export const HEAPS = [[-3991.6, 1626, 4.2, 3, 1.1, 20, TARP]];
