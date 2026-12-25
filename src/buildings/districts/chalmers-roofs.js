// What stands on the roofs of mathematics, physics, the student housing round the lawn north of chemistry, on the copper-roofed house beside it and on chemistry's western wing:
// `works` for ../roof-works.js. Traced in the city's aerial photo of 2025 (CC0), with the lean of each roof taken out. Metres east and south.
// How high the upper floors are is judged by their shadows: a guess to within a metre. What the pieces on the terrace are is a guess too. docs/reference/johanneberg.md

const box = (at, skin, walls) => ({ at, skin, walls });

/** Its lower wing: an upper floor set back all round. */
export const NORTH_WING = [box([529, 1705.7, 555, 1692.9, 557.7, 1698.3, 531, 1711.4], 'steel', 2.9)];
/** The long wing: the same, and plant along its western edge. */
export const LONG_WING = [
  box([564, 1686.8, 571, 1683.3, 589.7, 1727, 583, 1731], 'steel', 2.6),
  ...[[571, 1709], [574, 1715], [576.6, 1720.4], [579, 1725.4]].map(([x, z]) => box([x - 1.6, z - 1, x + 0.4, z - 1.9, x + 1.8, z + 1, x - 0.2, z + 1.9], 'pale', 1.8)),
];
/** The tower: a terrace of planks with small coloured houses in its north-western corner, plant beside it, and a pergola along the southern edge. */
export const TOWER = [
  box([566.3, 1748.6, 585.6, 1738.8, 588.5, 1744.8, 569.6, 1754.6], 'timber', 0.8),
  box([572.3, 1754, 602.8, 1738.4, 606.6, 1746.2, 576.4, 1761.6], 'steel', 2),
  box([586.3, 1738.5, 598.3, 1732.2, 601.9, 1738.9, 589.7, 1745.1], 'steel', 2),
  box([570.8, 1748.2, 573.4, 1746.9, 574.5, 1749, 571.9, 1750.3], 'red', 3), box([574.8, 1746.2, 577.2, 1745, 578.2, 1746.9, 575.8, 1748.1], 'green', 2.8), box([579, 1744.1, 581.2, 1743, 582.2, 1744.9, 580, 1746], 'yellow', 2.8),
  box([593.6, 1738.6, 597.4, 1736.7, 599.2, 1740.2, 595.4, 1742.1], 'dark', 3),
  { at: [574, 1763.6, 574.9, 1765, 607.4, 1748.4, 606.7, 1747], skin: 'pale', walls: 1.1, rows: 26, fill: 0.35 },
];
/** The house with the copper roof: its middle is higher, up to the southern edge. */
export const COPPER_TOP = [{ at: [609, 1711.6, 643.6, 1695.6, 650.6, 1711.4, 613, 1729.6], skin: 'johannebergCopper', walls: 2.9, rise: 0.5 }];
/** Chemistry's western wing: a block along the middle in three parts, under solar panels, and coolers beside it. */
export const CHEMISTRY = [
  box([547.6, 1770.4, 555.5, 1766.6, 563.2, 1777.4, 553.4, 1782.2], 'johannebergRose', 3.4),
  box([552.6, 1784.2, 563.6, 1779, 584.6, 1822, 573.4, 1827.4], 'johannebergRose', 3.4),
  box([575.4, 1826.2, 584.8, 1821.8, 592.2, 1836.6, 583.6, 1841.3], 'johannebergRose', 3.4),
  ...[[573.6, 1793.4], [577.4, 1800.8], [581.2, 1808.2]].map(([x, z]) => box([x - 2.9, z - 2.3, x + 0.7, z - 4, x + 3.6, z + 2.1, x, z + 3.8], 'pale', 2.4)),
];
/** Mathematics: a strip of roof lights along its middle, two chimneys, vents and a few solar panels. */
export const MATHEMATICS = [
  { at: [636.7, 1876.6, 649.2, 1901.1, 647.8, 1901.9, 635.3, 1877.4], skin: 'glass', walls: 0.8, rise: 0.5 },
  ...[[640.5, 1880], [646.5, 1887]].map(([x, z]) => box([x - 0.9, z - 0.5, x + 0.5, z - 1.2, x + 1, z + 0.4, x - 0.4, z + 1.1], 'rose', 2.4)),
  ...[[642.5, 1897.5], [645, 1902]].map(([x, z]) => box([x - 1.4, z - 0.5, x + 0.5, z - 1.4, x + 1.4, z + 0.5, x - 0.5, z + 1.4], 'pale', 1.5)),
  box([651.6, 1896.4, 655.2, 1894.6, 656.5, 1897.2, 652.9, 1899], 'panel', 0.9),
];
/** The pale room on the low house beside it. */
export const LECTURE_ROOM = [box([628.6, 1901.4, 633.6, 1899.4, 635.2, 1907.4, 632, 1908.8], 'pale', 2.6)];
/** Physics by the lane: a pale roof with a higher part along its middle that widens to the south, and two hatches. */
export const PHYSICS = [
  box([541, 1834, 545.5, 1832.5, 571, 1908, 560.5, 1912], 'light', 1.9),
  ...[[564, 1914.6], [568.6, 1919]].map(([x, z]) => box([x - 2, z - 0.5, x + 1.2, z - 1.9, x + 2, z + 0.5, x - 1.2, z + 1.9], 'dark', 1.6)),
];
