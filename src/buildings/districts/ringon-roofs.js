// What stands on Ringön's largest roofs, for `works` in ../roof-works.js and `tops` in ../slope-works.js: ridges, stair heads, rooflights and solar panels.
// Traced in the city's aerial photo of 2025 (CC0); heights of eaves and stair heads from its base map. Metres east and south. How high the ridges rise is a guess.
// docs/reference/ringon-works.md

/** A gable from the eaves a-b to the eaves c-d, in `rows` of the same; `skin`: one colour, or that of a-b's side and of c-d's. */
const gable = (at, skin, rise, more) => ({ at: at.flat(), skin, rise, ...more });
const box = (at, walls, skin = 'zinc') => ({ at: at.flat(), skin, walls });
/** Rooflights 3.4 m long across the line from `a` to `b`, one every `step` metres. */
const lights = (a, b, step = 4.76, skin = 'white') => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), rows = Math.round(l / step) + 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1] * 1.7, u[0] * 1.7];
  const from = [a[0] - u[0] * 0.5, a[1] - u[1] * 0.5], to = [from[0] + u[0] * rows * step, from[1] + u[1] * rows * step];
  return { at: [from[0] - n[0], from[1] - n[1], from[0] + n[0], from[1] + n[1], to[0] + n[0], to[1] + n[1], to[0] - n[0], to[1] - n[1]], skin, walls: 0.35, rows, fill: 1 / step };
};
/** Metres from [x, z] to the line through at[i] and at[i + 2]. */
const off = (at, i, x, z) => { const [x0, z0, x1, z1] = at.slice(i, i + 4); return Math.abs((x - x0) * (z1 - z0) - (z - z0) * (x1 - x0)) / Math.hypot(x1 - x0, z1 - z0); };
/** How high the gable `g` stands over its eaves at [x, z]. */
const height = ({ at, rise, rows = 1, ridge = 0.5 }, x, z) => { const a = off(at, 0, x, z), v = (a / (a + off(at, 4, x, z))) * rows % 1; return rise * Math.min(v / ridge, (1 - v) / (1 - ridge)); };
/** The gable `g` with hatches `w` metres wide that rise `up` metres from its slopes at single places, square to the way [x, z]. */
const hatched = (g, [x, z], w, up, skin, ...at) => [g, ...at.map(([u, v]) => ({ at: [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, k]) => [u + (x * i - z * k) * w / 2, v + (z * i + x * k) * w / 2]), skin, walls: height(g, u, v) + up }))];
/** Panels on a flat roof along the line from `a` to `b`, `d` metres deep. */
const field = ([x0, z0], [x1, z1], d) => { const w = Math.hypot(x1 - x0, z1 - z0); return { kind: 'solar', at: [(x0 + x1) / 2, (z0 + z1) / 2], w, d, way: [(z1 - z0) / w, (x1 - x0) / w] }; };

export const WORKS = {
  // The low halls in the west of the block at Järnmalmsgatan: grey-green sheet, and two hoods of glass
  ringWest: [...hatched(gable([[125.4, -1517.4], [158.5, -1521], [171.6, -1466.4], [141.5, -1458.2]], ['ringGreen', 'ringDrab'], 1.5, { ridge: 0.52 }), [0.96, 0.28], 1.1, 0.45, 'dark', [132.5, -1516], [138, -1517], [150.5, -1496.3], [154.3, -1507], [140, -1493.4], [160.8, -1499])],
  ringWest2: [...hatched(gable([[158.5, -1520.4], [175.4, -1525.2], [195.3, -1472.5], [171.6, -1466.4]], ['zinc', 'ringGrey'], 1.6, { ridge: 0.48 }), [0.96, 0.28], 1, 0.45, 'dark', [165.3, -1506.5], [170.8, -1508], [177, -1509.6], [167.4, -1498.3], [173, -1499.8], [179.2, -1501.4])],
  // Two gables under felt, mossy where they look north, and the flat strip beside the black halls
  ringFeltHalls: [
    gable([[179.6, -1515.2], [230, -1545.6], [245.6, -1521], [190.4, -1487]], ['ringMoss', 'ringFelt'], 1.9), gable([[190.4, -1486.4], [245.9, -1520.4], [255.6, -1505.2], [197, -1468.5]], ['ringMoss', 'ringFelt'], 1.4),
    ...[[[195, -1484.5], [198.5, -1480]], [[198.8, -1487], [201.5, -1482.5]]].map(([[x0, z0], [x1, z1]]) => box([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 2.3, 'sheet')),
  ],
  ringEastHalls: [
    gable([[197, -1468.5], [255.6, -1505.2], [267.3, -1486.5], [204.8, -1447.5]], ['zinc', 'ringGrey'], 1.9), gable([[204.8, -1447.5], [267.3, -1486.5], [276, -1472.5], [210.6, -1432]], ['slate', 'zinc'], 1.2, { ridge: 0.4 }),
    ...[[207.3, -1462.3], [215.7, -1467.5], [224.3, -1472.7], [233, -1478], [239, -1481.8], [250.7, -1486.2], [257.5, -1490.3]].map(([x, z]) => box([[x - 1, z - 0.8], [x + 0.6, z - 1.7], [x + 1.4, z - 0.4], [x - 0.2, z + 0.5]], 2.4, 'glass')),
  ],
  ringMiddle: [
    box([[166.2, -1465.2], [171.4, -1466.6], [176.4, -1450.8], [171, -1449.2]], 2.7, 'white'),
    ...hatched(gable([[171.6, -1466.4], [187.3, -1418], [210.6, -1432], [195.3, -1472.5]], 'ringGrey', 1.4), [0.35, 0.94], 1.3, 0.45, 'light', [183.2, -1462.4], [187.8, -1464], [184.8, -1457.8], [186.7, -1453.2], [191.2, -1454.8], [188.5, -1448.6], [194.8, -1445.6], [192, -1439.2], [198.5, -1436.3], [195.8, -1430]),
  ],
  ringSouthWest: [gable([[152.4, -1443], [161.4, -1420.2], [185.4, -1424.5], [175.9, -1452.3]], 'ringGreen', 1.2), gable([[161.4, -1420.2], [162.3, -1402.6], [187.3, -1418], [185.4, -1424.5]], 'soot', 1.3)],
  // East of the house with the pyramid: from the south, two gables with rooflights in pairs, three gables, a hall under dark and pale sheet, four small gables
  ringPairs: [...hatched(gable([[214.3, -1715.8], [261.3, -1734.4], [277.3, -1693.8], [230.6, -1675.3]], ['zinc', 'ringGrey'], 1.4, { rows: 2 }), [0.93, -0.37], 1.7, 0.6, 'light', [222.3, -1710], [230.1, -1709], [235.5, -1714.8], [243.5, -1714.3], [248.9, -1720], [257, -1719.5], [262.3, -1725.3], [230.8, -1689.5], [238.7, -1689], [244.2, -1694.6], [252, -1694.4], [257.5, -1700], [265.4, -1699.6], [270, -1704.8])],
  ringThree: [gable([[200.7, -1753.6], [237.3, -1768.3], [251.9, -1730.6], [214.3, -1715.8]], ['zinc', 'ringGrey'], 1.2, { rows: 3 }), box([[200.7, -1753.6], [237.3, -1768.3], [237.4, -1767.8], [200.9, -1753.1]], 0.9, 'light')],
  ringTwoSheets: [gable([[185.8, -1790], [222.5, -1804.9], [237.3, -1768.3], [200.7, -1753.6]], ['slate', 'ringGrey'], 1.9), gable([[222.5, -1804.9], [232.5, -1808.8], [243.4, -1781.1], [233.8, -1777.1]], ['slate', 'ringGrey'], 1.9, { ridge: 0.66 }), box([[216.8, -1785.6], [219, -1785.6], [219, -1782.6], [216.8, -1782.6]], 2.6, 'dark')],
  ringSmall: [gable([[161.3, -1780.4], [185.8, -1790], [197.9, -1759.4], [173.4, -1749.8]], ['ringMoss', 'ringPink'], 1.5, { rows: 3, ridge: 0.42 }), gable([[173.4, -1749.8], [197.9, -1759.4], [201.9, -1747.8], [177.8, -1738.4]], 'ringGrey', 0.9, { ridge: 0.3 })],
  // The larger hall of the tram depot along the goods yard, 331 m long: four heads that stand 5 m over the roof, and its rooflights in rows
  ringStore: [
    box([[-35, -1766], [-22.6, -1770.8], [-8.5, -1733.5], [-20.8, -1728.6]], 5), box([[60.5, -1785.6], [72.6, -1790.4], [82.4, -1766.2], [70, -1761.4]], 5), box([[110.3, -1805.2], [120, -1808.8], [122.6, -1801.4], [113, -1797.4]], 5),
    box([[-146.5, -1720.5], [-91.5, -1742.4], [-84.8, -1726.6], [-140, -1705]], 5), box([[-119, -1713], [-106.4, -1718], [-95.2, -1691.2], [-107.8, -1686.4]], 5),
    ...[[[55.2, -1795.3], [154, -1834.3]], [[-18.5, -1766], [50.8, -1793.4]], [[-83.5, -1739.6], [-35.4, -1759]], [[73.7, -1794.5], [104.8, -1807]], [[122.8, -1814.2], [154.4, -1826.7]], [[-14.8, -1759.6], [55.8, -1787.6]], [[-81.8, -1733], [-34.4, -1751.8]], [[88.8, -1789.5], [106.8, -1796.6]], [[-12.8, -1749.4], [26, -1764.7]], [[-101.8, -1713.6], [-28.6, -1742.6]], [[82, -1773.8], [149.2, -1800.3]], [[27.6, -1752.6], [64, -1766.8]], [[-6.6, -1738.4], [19.4, -1748.8]], [[-95.6, -1703], [-26.2, -1731]]].map(([a, b]) => lights(a, b)),
  ],
  ringSolar: [box([[920.5, -1717.6], [927, -1721.6], [929.2, -1717.8], [922.8, -1713.8]], 1.9, 'pale')],
};

export const TOPS = {
  ringStore: [
    ...[[[113.5, -1837.6], [143, -1849.4]], [[82, -1825], [112.3, -1837.1]], [[51.5, -1812.9], [81, -1824.6]], [[44, -1810], [50.5, -1812.5]], [[6.5, -1795.2], [36, -1807]], [[-51.5, -1772.2], [-21.5, -1784.1]], [[-72.5, -1763.9], [-52.5, -1771.8]], [[-98, -1753.8], [-80, -1761]]].map(([a, b]) => field(a, b, 4.6)), field([-14.5, -1786.8], [5.5, -1794.8], 5.8),
    ...[[[116.2, -1830.1], [146, -1841.8]], [[85.6, -1818], [115, -1829.6]], [[75.6, -1814], [84.6, -1817.6]], [[47.5, -1802.9], [68, -1811]], [[17.5, -1791], [47, -1802.7]], [[-14.5, -1778.4], [11.5, -1788.8]], [[-78, -1753.4], [-48, -1765.2]]].map(([a, b]) => field(a, b, 7)),
  ],
  ringSolar: [field([853.4, -1723.2], [943.6, -1776.8], 21)],
  // On the four slopes round the pyramid of glass
  ringPyramid: [{ kind: 'solar', at: [186.5, -1690.8], w: 11, d: 12 }, { kind: 'solar', at: [190, -1678.5], w: 11, d: 10 }, { kind: 'solar', at: [214.3, -1696], w: 11, d: 8 }, { kind: 'solar', at: [216.6, -1685.5], w: 8, d: 8 }, { kind: 'solar', at: [207, -1673.6], w: 26, d: 4.5 }],
};
