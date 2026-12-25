// Slätta Damm on Hisingen: the chained bungalows of 1956 to 1959 along Rödklintsgatan. A home is a main house under a low ridge and a lower link with its garage and entrance, set back from the drive.
// What was seen where, and what is only assumed: docs/reference/slatta-damm.md. The outlines are cut in pipeline/blocks/slatta_damm.py.
import { LAMELLA } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const FRAME = '#ecebe5', TIP = '#e6e4dc', GARAGE = '#e2e0d8', DOOR = '#6b4d3a';
const PLASTER = ['#e2ddd0', '#dad0ba', '#e5e3dc'], BRICK = '#93583f'; // white and cream gables in the photo of 2021, a tone for each chain by lot; one home shows red brick below a white gable
const RED = new Set(['-1749.7,-2373.5', '-1753.2,-2365.7']);

/** Parts of a wall `width` metres long, the other way round. */
const turned = (parts, width) => parts.map((p) => ({ ...p, u: width - p.u - p.w }));
const LINK = 6, MAIN = 10;
const LINK_DRIVE = [{ door: DOOR, u: 0.5, w: 0.95 }, { win: 1, u: 1.7, w: 0.6, y: [1.2, 2.05] }, { box: GARAGE, door: '#d5d2c8', u: 2.65, w: 3.1, h: 2.25, deep: 0.05 }];
const LINK_GARDEN = [{ win: 2, u: 1, w: 1.6, y: [0.9, 2.05] }, { win: 2, u: 3.6, w: 1.4, y: [0.9, 2.05] }];
const MAIN_DRIVE = [{ win: 2, u: 0.9, w: 1.6, y: [0.95, 2.25] }, { win: 1, u: 4, w: 0.8, y: [1.4, 2.25] }, { win: 3, u: 6.6, w: 2.2, y: [0.95, 2.25] }];
const MAIN_GARDEN = [{ win: 4, u: 0.8, w: 3.3, y: [0.55, 2.25] }, { door: '#dcd9cf', u: 4.4, w: 0.9 }, { win: 2, u: 7, w: 1.6, y: [0.95, 2.25] }];
const LOW = [{ win: 2, u: 0.9, w: 1.8, y: [0.7, 1.95] }];
const GABLE = [{ win: 2, u: 2, w: 1.5, y: [0.95, 2.25] }, { win: 2, u: 6.6, w: 1.5, y: [0.95, 2.25] }];

/** `way`: [east, north] along the chain, `drive`: 1 for the drive on its left, -1 on its right. */
function lookOf(kind, [e, n], drive, wall) {
  const left = [-n, e], right = [n, -e], [street, garden] = drive > 0 ? [left, right] : [right, left], link = kind === 'link' || kind === 'knil';
  if (kind === 'low') return { style: LAMELLA, seed: 6, walls: [wall], blind: 1, roof: 'flat', plain: 1, terrace: { unit: 4, white: FRAME, fronts: [street, garden].map((to) => ({ to, parts: LOW })) } };
  // Seen from the drive on the right of the chain, the house a link belongs to is on the left if it comes first in the chain.
  const swap = link && (kind === 'link') === (drive > 0);
  const fronts = link
    ? [{ to: street, parts: swap ? turned(LINK_DRIVE, LINK) : LINK_DRIVE }, { to: garden, parts: LINK_GARDEN }]
    : [{ to: street, parts: MAIN_DRIVE }, { to: garden, parts: MAIN_GARDEN }];
  if (kind === 'first') fronts.push({ to: [-e, -n], parts: GABLE });
  if (kind === 'last') fronts.push({ to: [e, n], parts: GABLE });
  return { style: LAMELLA, seed: 6, walls: [wall], ...(wall === BRICK && { brick: 1 }), blind: 1, tip: TIP, roof: 'gabled', pitch: 0.33, eaves: 0.35, plain: 1, lights: 0, sober: 1, ridge: [e, n],
    terrace: { unit: link ? LINK : MAIN, white: FRAME, alike: 1, fronts } };
}

// The middle of each piece (x east, z south, metres) along its chain, then the low additions. `turn`: degrees north of east. 'link' belongs to the main house before it, 'knil' to the one after it.
const CHAINS = [
  { turn: 77, drive: 1, homes: [[-1655.5, -2392.2, 'first'], [-1651, -2399.4, 'link'], [-1649.7, -2405.2, 'knil'], [-1650.3, -2413.6, 'last'], [-1648.3, -2390.6, 'low']] },
  { turn: 77, drive: 1, homes: [[-1694.3, -2401.4, 'first'], [-1689.8, -2408.7, 'link'], [-1688.5, -2414.6, 'knil'], [-1689.2, -2423, 'last'], [-1682, -2421.8, 'low']] },
  { turn: 76, drive: -1, homes: [[-1673.7, -2396.6, 'first'], [-1674.5, -2404.9, 'link'], [-1673.1, -2410.8, 'knil'], [-1668.5, -2418, 'last']] },
  { turn: -12, drive: -1, homes: [[-1694.3, -2453, 'knil'], [-1687.5, -2448.8, 'main'], [-1678.1, -2446.6, 'main'], [-1670.2, -2447.2, 'link'], [-1664.8, -2445.9, 'knil'], [-1658, -2441.6, 'main'], [-1648.5, -2439.3, 'main'], [-1640.6, -2440.2, 'link'], [-1635.2, -2438.8, 'knil'], [-1628.5, -2434.5, 'main'], [-1619.2, -2432.2, 'main'], [-1611.1, -2433.1, 'link'], [-1653.7, -2448.7, 'low'], [-1663.5, -2455.2, 'low']] },
  { turn: -5, drive: -1, homes: [[-1849.6, -2383.9, 'first'], [-1841.3, -2386.1, 'link'], [-1834, -2382.5, 'main'], [-1826.1, -2384.7, 'link'], [-1818.8, -2381.1, 'main'], [-1811.1, -2383.2, 'link'], [-1803.8, -2379.8, 'main'], [-1795.5, -2381.7, 'link']] },
  { turn: -13, drive: -1, homes: [[-1807.1, -2482.3, 'first'], [-1798.8, -2483.2, 'link'], [-1791.8, -2478.7, 'main'], [-1783.8, -2479.6, 'link'], [-1777, -2475.2, 'main'], [-1769.2, -2476.2, 'link'], [-1762.5, -2471.8, 'main'], [-1754.2, -2472.6, 'link'], [-1747.3, -2468.1, 'main'], [-1739.5, -2469.2, 'link'], [-1732.7, -2464.7, 'main'], [-1724.7, -2465.7, 'link'], [-1718.4, -2461.2, 'main'], [-1710.2, -2462, 'link'], [-1796.7, -2487.7, 'low'], [-1782.5, -2484.8, 'low'], [-1768.1, -2480.8, 'low'], [-1753.1, -2477.3, 'low'], [-1777.3, -2483.1, 'low']] },
  { turn: -13, drive: 1, homes: [[-1817.2, -2465.7, 'first'], [-1810.3, -2461.2, 'link'], [-1802.3, -2462.2, 'main'], [-1795.5, -2457.8, 'link'], [-1787.2, -2458.5, 'main'], [-1778.1, -2453.5, 'link']] },
  { turn: -9, drive: -1, homes: [[-1834.3, -2434.7, 'first'], [-1826.2, -2436.2, 'link'], [-1818.8, -2432.2, 'main'], [-1810.8, -2433.8, 'link'], [-1803.7, -2429.8, 'main'], [-1795.8, -2431.3, 'link'], [-1788.7, -2427.4, 'main'], [-1780.5, -2428.8, 'link'], [-1795, -2436.4, 'low']] },
  { turn: -10, drive: 1, homes: [[-1841.2, -2416.9, 'first'], [-1833.8, -2413, 'link'], [-1825.7, -2414.4, 'main'], [-1818.7, -2410.4, 'link'], [-1810.8, -2411.9, 'main'], [-1803.8, -2408.2, 'link'], [-1795.8, -2409.6, 'main'], [-1788.5, -2405.6, 'link']] },
  { turn: 77, drive: -1, homes: [[-1751.3, -2415.2, 'first'], [-1752.1, -2423.7, 'link'], [-1750.8, -2429.4, 'knil'], [-1746.2, -2436.6, 'last']] },
  { turn: 77, drive: 1, homes: [[-1736.8, -2403.7, 'knil'], [-1733.2, -2410.8, 'main'], [-1728.8, -2418.1, 'link'], [-1727.3, -2423.8, 'knil'], [-1728.1, -2432.3, 'last']] },
  { turn: 76, drive: -1, homes: [[-1712.5, -2406, 'first'], [-1713.3, -2414.4, 'link'], [-1712, -2420.2, 'knil'], [-1707.3, -2427.3, 'last']] },
  { turn: 85, drive: -1, homes: [[-1712, -2347.9, 'first'], [-1713.8, -2356, 'link'], [-1713.3, -2362.1, 'knil'], [-1710, -2369.8, 'last']] },
  { turn: 85, drive: 1, homes: [[-1733.2, -2349.9, 'first'], [-1729.7, -2357.6, 'link'], [-1729.1, -2363.5, 'knil'], [-1731, -2371.8, 'last']] },
  { turn: 85, drive: -1, homes: [[-1751.8, -2351.4, 'first'], [-1753.8, -2359.6, 'link'], [-1753.2, -2365.7, 'knil'], [-1749.7, -2373.5, 'last']] },
  { turn: 85, drive: 1, homes: [[-1772.7, -2353.4, 'first'], [-1769.2, -2361, 'link'], [-1768.8, -2367, 'knil'], [-1770.6, -2375.3, 'last'], [-1763.9, -2365.2, 'low'], [-1764, -2376.8, 'low']] },
  { turn: -5, drive: 1, homes: [[-1847, -2365, 'first'], [-1839.2, -2361.6, 'link'], [-1831.5, -2363.6, 'main'], [-1824.3, -2360.3, 'link'], [-1816.3, -2362.2, 'main'], [-1808.5, -2358.8, 'link'], [-1849.8, -2358.4, 'low'], [-1824, -2365.2, 'low'], [-1809.4, -2363.9, 'low']] },
  { turn: 85, drive: 1, homes: [[-1693.3, -2346.2, 'first'], [-1690, -2354, 'link'], [-1689.3, -2359.9, 'knil'], [-1691.3, -2368.2, 'last'], [-1690.7, -2375, 'low']] },
  { turn: 84, drive: -1, homes: [[-1672.2, -2344.2, 'first'], [-1674.2, -2352.4, 'link'], [-1673.5, -2358.4, 'knil'], [-1670.2, -2366.2, 'last']] },
  { turn: 85, drive: 1, homes: [[-1653.6, -2342.7, 'first'], [-1650.2, -2350.4, 'link'], [-1649.5, -2356.3, 'knil'], [-1651.5, -2364.6, 'last']] },
];
const HOUSES = CHAINS.flatMap(({ turn, drive, homes }, i) => {
  const a = (turn * Math.PI) / 180, way = [Math.cos(a), Math.sin(a)].map((v) => Math.round(v * 1000) / 1000);
  return homes.map(([x, z, kind]) => [x, z, lookOf(kind, way, drive, RED.has(`${x},${z}`) ? BRICK : PLASTER[(i * 7) % 5 % 3])]);
});

const { LOOKS, named } = nameLooks('slattaDamm', HOUSES);
export { LOOKS };
export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
