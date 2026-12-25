// Dormers, chimneys, roof terraces and red sheet on the brick blocks of Nedre Johanneberg, between Terrassgatan and Pontus Wiknersgatan: read off the city's aerial photo of 2025, house by house.
// The slopes towards the yards are often clad in red sheet, those towards the streets still have their tiles. Widths along the eaves are to about half a metre; how high a dormer stands is a guess. See ../slope-works.js.
const RED = '#96473e', PINK = '#96605a', TILE = '#9c5644';

const box = (w, d, col, ...at) => ({ kind: 'box', w, d, col, at });
const sheet = (w, d, col, ...at) => ({ kind: 'pane', w, d, col, at });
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
  [701.4, 1687, undefined, [sheet(2.4, 3.6, '#9a8a80', 699.2, 1692.6, 709.6, 1687.2), pane(698.8, 1689, 702.2, 1687.2, 705.4, 1685.6)]],
  // the block south of it
  [757.2, 1701.8, undefined, [stack(754.9, 1705.2, 757.6, 1703.8)]],
  [741.8, 1710.2, undefined, [sheet(8.5, 4, PINK, 736, 1715), terrace(3.2, 3, 744.6, 1711.6)]],
  [726.5, 1718.7, undefined, [terrace(6, 2.6, 727.4, 1722.4), box(1.8, 2, '#8a847e', 724, 1715.8)]],
  [708.4, 1730, undefined, [box(4, 2, '#8a847e', 704, 1725), box(2.8, 2, '#8a847e', 711.6, 1720.8), sheet(8, 3.6, '#8a847e', 712.4, 1727.4)]],
  [776.5, 1693.7, undefined, [box(2, 2.4, TILE, 778.8, 1688.8, 782, 1693, 784.4, 1696.8), box(4.8, 3.4, '#a6abae', 768.4, 1699), stack(776.6, 1694.2)]],
  [791.6, 1716.3, undefined, [sheet(13, 7, RED, 785.8, 1711.6), box(5, 2.6, '#8f4038', 790.6, 1705.6, 796, 1713.6), box(5, 2.2, '#9a5a50', 787.4, 1727.4)]],
  [772.2, 1733.1, undefined, [box(4.8, 3.2, '#94584c', 772.4, 1727.6)]],
  [753.5, 1745, undefined, [box(8.5, 3.6, '#94524a', 755, 1738)]],
];
