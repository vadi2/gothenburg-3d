// The four slabs at Västanvindsgatan 8, 10, 12 and 14 with large dormers under orange or pinkish sheet on brown tiles, one row to each side.
// Where they stand and how large they are: the city's aerial photo of 2025 (CC0), to about half a metre. Metres east and south. docs/reference/lundby-school.md
const ORANGE = '#b8643f', PINK = '#ad6358', BROWN = '#7b5d50';

/** The middle of the house's box, and what stands on its roof, for `tops` in ../slope-works.js. */
export const DORMERS = [
  [-2188, -1647, [
    { kind: 'tiles', at: [-2206.8, -1658.2, -2167.2, -1646.5, -2170.2, -1636.5, -2209.8, -1648.2], col: BROWN },
    { kind: 'box', at: [-2201.4, -1649.8, -2194.1, -1647.5, -2185.5, -1645, -2177.7, -1642.5], w: 5.4, d: 4.6, col: ORANGE },
    { kind: 'box', at: [-2194.9, -1652.9, -2182.2, -1649.3], w: 5, d: 3.8, col: ORANGE },
    { kind: 'box', at: [-2203.5, -1655.4, -2172.8, -1646.4], w: 2.6, d: 3.8, col: ORANGE },
  ]],
  [-2137, -1646, [
    { kind: 'tiles', at: [-2155, -1656.2, -2115.9, -1644.7, -2118.7, -1634.9, -2157.8, -1646.4], col: BROWN },
    { kind: 'box', at: [-2148.9, -1647.9, -2141, -1645.4, -2132.5, -1642.9, -2124.4, -1640.6], w: 5.4, d: 4.6, col: PINK },
    { kind: 'box', at: [-2142.1, -1650.6, -2129.2, -1646.8], w: 5, d: 3.8, col: PINK },
    { kind: 'box', at: [-2151, -1653.2, -2120.2, -1644.3], w: 2.4, d: 3.8, col: PINK },
  ]],
  [-2175, -1602, [
    { kind: 'tiles', at: [-2161.6, -1627.7, -2176.9, -1572.5, -2188, -1575.6, -2172.7, -1630.8], col: BROWN },
    { kind: 'box', at: [-2172.2, -1625.6, -2174.1, -1619.4, -2176.2, -1611.9, -2177.9, -1605.7, -2179.3, -1601.7, -2181.2, -1595.7, -2183.1, -1587.8, -2185, -1581.7], w: 3.7, d: 4.2, col: ORANGE },
    { kind: 'box', at: [-2167.3, -1619.3, -2168.2, -1615.7, -2170.9, -1607.1, -2173.3, -1598.8, -2174.8, -1594.6, -2177, -1586.1], w: 3.7, d: 4.8, col: ORANGE },
  ]],
  [-2122, -1605, [
    { kind: 'tiles', at: [-2109.7, -1626.2, -2122.8, -1580.2, -2134.3, -1583.5, -2121.2, -1629.5], col: BROWN },
    { kind: 'box', at: [-2120.2, -1619.8, -2123.6, -1609.2, -2125.9, -1601.5, -2128.8, -1590.7], w: 4.6, d: 4.2, col: ORANGE },
    { kind: 'box', at: [-2115.8, -1614.3, -2118.8, -1603.8, -2122, -1593.1], w: 4.6, d: 4.8, col: ORANGE },
    { kind: 'box', at: [-2114.2, -1621.9, -2125, -1586], w: 2.7, d: 4.4, col: ORANGE },
  ]],
];
