// The quays of Rya in the west and in the east (T61), traced on the city's aerial photo of 2025 (CC0); format as in ../far.js. The pipes along them: src/features/rya-works.js and rya-depots.js.
/** The four corners of the old basin on the eastern one: concrete walls, dark water. */
const BASIN = [[-4319.5, 1808], [-4301, 1815], [-4304, 1823], [-4322, 1816.5]];
const WALL = '#8f8c85';
/** A wall between two points, 0.6 m thick. */
const wall = ([ax, az], [bx, bz]) => [(ax + bx) / 2, (az + bz) / 2, Math.hypot(bx - ax, bz - az) + 0.6, 0.6, 0.7, (Math.atan2(az - bz, bx - ax) * 180) / Math.PI, WALL];

export const COURTS = [
  ['#8a8782', [[-4335, 1820], [-4330, 1815], [-4326, 1804], [-4318, 1803], [-4306, 1804.5], [-4293, 1814.5], [-4289, 1818], [-4291, 1824], [-4296, 1828], [-4312, 1829], [-4330, 1827], [-4345, 1822.5]], BASIN],
  ['#2a3326', BASIN],
  ['#8e8b86', [[-4374, 1815], [-4350, 1822.5], [-4330, 1830], [-4305, 1840], [-4306.5, 1849.5], [-4320, 1848.5], [-4340, 1841], [-4379, 1827]]], // the old quay of concrete
  ['#a9a49a', [[-5290, 1774], [-5260, 1783], [-5257, 1792], [-5222, 1805], [-5205, 1812], [-5196, 1818], [-5202, 1824], [-5210, 1819], [-5230, 1810], [-5250, 1803], [-5262, 1801], [-5272, 1796], [-5290, 1786]]], // the road on the western one
  ['#968c80', [[-5262, 1811], [-5252, 1806], [-5230, 1814], [-5208, 1824], [-5200, 1829], [-5207, 1833], [-5232, 1823]]], // and its slope of stone
];
export const BLOCKS = [
  ...BASIN.map((corner, i) => wall(corner, BASIN[(i + 1) % 4])), wall([-4320.4, 1811], [-4302, 1817.8]),
  [-4323.5, 1830.3, 4, 2, 1.6, -15, '#b5ab92'], [-4317, 1831.4, 5, 1.6, 1, -10, '#4c5a63'], [-4308, 1805.3, 3.4, 2.4, 2.4, -5, '#e3e4e2'], [-4361, 1817.8, 9, 2, 1, -15, '#7d8b96'], [-4305.5, 1784.3, 6.5, 3, 1.2, -5, '#d9c52c'],
];
export const GOODS = [['container', -4342.5, 1812, 80, '#59626b', 6, 2.4], ['container', -4335, 1811, 75, '#6b747a', 6, 2.4], ['skip', -4359, 1790, -5, '#a8432f', 6, 2.6], ['skip', -4373.5, 1801, 80, '#9c5f45', 6, 2.6]];
