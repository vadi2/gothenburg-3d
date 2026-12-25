// Dormers, chimneys, roof terraces and red sheet on the brick blocks of Nedre Johanneberg, south of Viktor Rydbergsgatan: read off the city's aerial photo of 2025, house by house.
// The slopes towards the yards are often clad in red sheet, those towards the streets still have their tiles. Widths along the eaves are to about half a metre; how high a dormer stands is a guess. See ../slope-works.js.
const RED = '#8c4a41', PINK = '#96605a', TILE = '#9c5644', WHITE = '#b4b6b5';

const box = (w, d, col, ...at) => ({ kind: 'box', w, d, col, at });
const sheet = (w, d, col, ...at) => ({ kind: 'pane', w, d, col, at });
const slope = (col, x, z) => ({ kind: 'slope', col, at: [x, z] }); // sheet up to the hips
const pane = (...at) => ({ kind: 'pane', w: 1.3, d: 1, at });
const stack = (...at) => ({ kind: 'stack', w: 0.9, d: 0.9, up: 1.3, at });
const terrace = (w, d, ...at) => ({ kind: 'terrace', w, d, at });

/** [x, z: the middle of the house, colour of the tiles where the map's is wrong, what is on the roof]. */
export const TOPS = [
  // the block south of Viktor Rydbergsgatan, its western row
  [694.1, 1539.4, '#b37a44', [sheet(18, 7, RED, 697.7, 1539.4), box(1.3, 2.4, PINK, 688.9, 1530.8, 688.8, 1535.9, 688.6, 1541.2, 688.5, 1546.4, 699, 1530.6, 698.7, 1546.4), stack(697.6, 1541.6, 695.2, 1536)]],
  [693.5, 1557.7, '#b37a44', [sheet(15, 7, RED, 697.2, 1557.7), box(1.3, 2.4, PINK, 688.5, 1551.4, 688.4, 1554.2, 688.3, 1557, 688.2, 1559.8, 688.1, 1562.8, 698.5, 1551.2, 698.4, 1553.6), stack(696.8, 1562, 694.4, 1552)]],
  [692.9, 1576.5, '#b5824f', [sheet(18, 7, PINK, 696.6, 1576.3), box(1.8, 2, PINK, 696, 1572.2, 695.9, 1576.6), stack(691.4, 1568.7, 691.2, 1578.4)]],
  // its eastern row, Gibraltargatan
  [727.2, 1541.8, '#a9705a', [stack(729.4, 1536, 729, 1540)]],
  [725.5, 1562.2, '#c98a5a', [sheet(17, 6.5, PINK, 721.2, 1561.6), box(1.5, 2.6, TILE, 730.6, 1556, 730.4, 1559.9, 730.2, 1563.8, 730, 1567.8), stack(726, 1568.3)]],
  [725.8, 1582.2, '#a9683f', [box(1.2, 1.5, TILE, 730.6, 1575.1, 730.8, 1578.6, 731, 1582.8, 731.2, 1587.1), box(7.5, 4, '#a8a59e', 720.6, 1581.5), stack(727, 1582.5)]],
  [728.5, 1600, '#a9705a', [box(1.3, 1.5, '#96a499', 732.8, 1593.6, 733.7, 1597.6, 734.6, 1602), box(2.4, 3, '#9ba494', 721.8, 1594.6, 724.6, 1606), terrace(5, 3.5, 723.6, 1600.4), stack(730.4, 1600.6)]],
  [733.8, 1619.2, '#a9705a', [sheet(17, 5.6, RED, 729.6, 1620.2), stack(729.2, 1614.6, 730.6, 1619.4, 735.8, 1616)]],
  [742.4, 1636.7, '#a9705a', [sheet(16, 5.6, PINK, 738.4, 1638.4), stack(737.2, 1634.6, 738.6, 1638, 743.6, 1631.6)]],
  [751.9, 1656.8, undefined, [box(5, 3.6, '#8f7259', 745.2, 1658), stack(754.2, 1652.6)]],
  // Walleriusgatan
  [735.4, 1668.3, undefined, [box(4.4, 3.4, '#8f4c43', 731.8, 1665)]],
  [718.5, 1677.8, undefined, [box(5, 3, '#8f7259', 713.4, 1675.2), box(4.6, 2.8, '#8f7259', 720.6, 1671.2), pane(715.5, 1680.6, 719.2, 1678.2, 724, 1676.4)]],
  [701.4, 1687, undefined, [sheet(2.2, 3.4, '#9a8a80', 699.2, 1692.6, 709.5, 1687.3), pane(698.8, 1689, 702.2, 1687.2, 705.4, 1685.6)]],
  // the block south of it
  [757.2, 1701.8, undefined, [stack(754.9, 1705.2, 757.6, 1703.8)]],
  [741.8, 1710.2, undefined, [sheet(5, 3.3, PINK, 737.7, 1714.5), terrace(3.2, 3, 744.6, 1711.6)]],
  [726.5, 1718.7, undefined, [terrace(6, 2.6, 727.4, 1722.4), box(1.8, 2, '#8a847e', 724, 1715.8)]],
  [708.4, 1730, undefined, [box(4, 2, '#8a847e', 704, 1725), box(2.8, 2, '#8a847e', 711.6, 1720.8), sheet(5, 2.8, '#8a847e', 711.2, 1728.4)]],
  [776.5, 1693.7, undefined, [box(2, 2.4, TILE, 778.8, 1688.8, 782, 1693, 784.4, 1696.8), box(4.8, 3.4, '#a6abae', 768.4, 1699), stack(776.6, 1694.2)]],
  [791.6, 1716.3, undefined, [slope(RED, 785.8, 1711.6), box(5, 2.6, '#8f4038', 790.6, 1705.6, 796, 1713.6), box(5, 2.2, '#9a5a50', 787.4, 1727.4)]],
  [772.2, 1733.1, undefined, [box(4.8, 3.2, '#94584c', 772.4, 1727.6)]],
  [753.5, 1745, undefined, [box(8.5, 3.6, '#94524a', 755, 1738)]],
  [713.4, 1747.5, undefined, [box(7, 3.6, '#7d504a', 718.2, 1750.4), box(1, 1.2, '#8f847c', 710.6, 1747.6, 711.4, 1750.6, 713.2, 1753.2)]],
  [722.1, 1763.2, undefined, [slope(RED, 723.6, 1757.8)]],
  // Aschebergsgatan
  [665.2, 1608.3, undefined, [sheet(18, 5.6, PINK, 665.4, 1612.6), stack(662.4, 1611.4)]],
  [643.9, 1621.2, undefined, [box(1.8, 1.8, '#8f7b70', 637.4, 1614.4, 643, 1612, 649.6, 1609.2), box(5, 4.6, '#75817d', 649, 1627.6), box(1.2, 1.4, TILE, 638, 1624.6, 640, 1627.6, 642, 1631.6)]],
  [653.5, 1641.3, undefined, [box(3.6, 3.6, '#94857b', 654.6, 1634.4), box(7.5, 4, '#94857b', 657.8, 1643.4)]],
  [662.6, 1656.8, undefined, [terrace(4, 2.6, 663.6, 1651.2), box(4, 3.8, TILE, 667, 1656)]],
  [671.5, 1671.7, '#b9814f', [slope(RED, 676.2, 1670.6), pane(668, 1671.6, 671, 1677), stack(675, 1672)]],
  [683.6, 1691.2, undefined, [slope(RED, 681.4, 1685.4), box(6, 3.6, PINK, 689.6, 1688.6), stack(682, 1688)]],
  // Kvarteret Entitan. Here the photo leans 3.5 m to the west, taken off again
  [811.9, 1669, undefined, [box(5, 4, '#6f6060', 815.6, 1675.6)]],
  [834.8, 1652, undefined, [box(4, 1.6, PINK, 833.4, 1643), terrace(3.4, 2.4, 830.4, 1658.4), sheet(3, 2.8, PINK, 842.3, 1659.2)]],
  [850.2, 1668.3, undefined, [box(3.8, 3.2, WHITE, 849.4, 1673.8), stack(847.6, 1668)]],
  [860.6, 1683.8, undefined, [box(3.8, 3.2, WHITE, 860.4, 1689.2), stack(858, 1684)]],
  [870.9, 1699.2, undefined, [sheet(16, 5, '#6a7372', 866.6, 1701.4), box(4.4, 3.4, '#727a7c', 871.8, 1692.6, 874.2, 1698, 878, 1703.6)]],
  [881, 1714.5, undefined, [terrace(5, 2.2, 876.6, 1714.6), stack(881, 1715)]],
  [820.6, 1689.1, undefined, [box(3, 2.8, '#809692', 815.8, 1691.4, 819.4, 1696.4), box(4, 3, '#7c8288', 826.8, 1692.6), terrace(2.6, 2.4, 820.2, 1686.6)]],
  [831.1, 1705, undefined, [sheet(11, 4.6, RED, 826.6, 1707), box(4.4, 3.8, RED, 832.4, 1698.8, 837.4, 1707.4), stack(829, 1709)]],
  [841.5, 1720.6, undefined, [box(3.8, 3.2, WHITE, 842.4, 1716), box(2.8, 2.6, TILE, 846.8, 1723)]],
  [852, 1736.2, undefined, [box(3.8, 3, WHITE, 854, 1730.6), box(4.8, 3.8, RED, 858.4, 1737.2)]],
];
