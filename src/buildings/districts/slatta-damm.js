// Slätta Damm on Hisingen: the chained bungalows of 1956 to 1959 along Rödklintsgatan. A home is a main house under a low ridge and a lower link with its garage and entrance, set back from the drive.
// What was seen where, and what is only assumed: docs/reference/slatta-damm.md. The outlines are cut in pipeline/blocks/slatta_damm.py.
import { LAMELLA } from '../styles.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';

const FRAME = '#ecebe5', TIP = '#e6e4dc', GARAGE = '#e2e0d8', DOOR = '#6b4d3a';
const PLASTER = ['#e2ddd0', '#dad0ba', '#e5e3dc'], BRICK = '#93583f'; // White and cream gables in the photo of 2021. Which chain has which is assumed. One home has red brick below a white gable.

/** The parts of a wall `width` metres long, mirrored. */
const turned = (parts, width) => parts.map((p) => ({ ...p, u: width - p.u - p.w }));
const LINK = 5.6, LONG = 10.4, MAIN = 10; // metres along the chain, the width the parts below are laid out for
const ENTRANCE = [{ door: DOOR, u: 0.4, w: 0.95 }, { win: 1, u: 1.6, w: 0.55, y: [1.2, 2.05] }];
const PORT = { box: GARAGE, door: '#d5d2c8', u: 2.4, w: 3, h: 2.25, deep: 0.05 };
const LINK_DRIVE = [...ENTRANCE, PORT];
const LONG_DRIVE = [...LINK_DRIVE, { win: 2, u: 7, w: 1.8, y: [0.95, 2.05] }];
const LINK_GARDEN = [{ win: 2, u: 0.9, w: 1.6, y: [0.9, 2.05] }, { win: 2, u: 3.3, w: 1.4, y: [0.9, 2.05] }];
const MAIN_DRIVE = [{ win: 2, u: 0.9, w: 1.6, y: [0.95, 2.25] }, { win: 1, u: 4, w: 0.8, y: [1.4, 2.25] }, { win: 3, u: 6.6, w: 2.2, y: [0.95, 2.25] }];
const MAIN_GARDEN = [{ win: 4, u: 0.8, w: 3.3, y: [0.55, 2.25] }, { door: '#dcd9cf', u: 4.4, w: 0.9 }, { win: 2, u: 7, w: 1.6, y: [0.95, 2.25] }];
const LOW = [{ win: 2, u: 0.8, w: 1.8, y: [0.7, 1.95] }];
const GABLE = [{ win: 2, u: 2, w: 1.5, y: [0.95, 2.25] }, { win: 2, u: 6.6, w: 1.5, y: [0.95, 2.25] }];

// What a link has on the side of the drive and on that of the garden. An addition before it takes the entrance ('port') or the garage too ('back').
const LINKS = {
  link: { unit: LINK, drive: LINK_DRIVE, garden: LINK_GARDEN },
  knil: { unit: LINK, drive: LINK_DRIVE, garden: LINK_GARDEN },
  port: { unit: LINK, drive: [{ ...PORT, u: 3.25, w: 2.25 }], garden: LINK_GARDEN },
  back: { unit: LINK, garden: LINK_GARDEN },
  long: { unit: LONG, drive: LONG_DRIVE, garden: [...LINK_GARDEN, { win: 3, u: 6.6, w: 2.4, y: [0.9, 2.05] }] },
};
const SHARED = { style: LAMELLA, seed: 6, blind: 1, plain: 1 };
const facing = (to, parts) => ({ to, parts });

/**
 * `piece`: 'main', 'first' or 'last' (a main house with a free gable at the start or the end of the chain), a link (LINKS), 'wing', 'low', 'porch' or 'front', see CHAINS;
 * with a '+' for a main house whose garden door leads into a low addition.
 * `way`: [east, north] along the chain. `drive`: 1 for the drive on its left, -1 on its right.
 */
function lookOf(piece, [e, n], drive, wall) {
  const kind = piece.replace('+', ''), extended = piece !== kind;
  const left = [-n, e], right = [n, -e];
  const [street, garden] = drive > 0 ? [left, right] : [right, left];
  const low = [facing(street, LOW), facing(garden, LOW)];
  const flat = (unit, fronts) => ({ ...SHARED, walls: [wall], roof: 'flat', terrace: { unit, white: FRAME, alike: 1, fronts } });
  if (kind === 'low') return flat(3.4, low);
  if (kind === 'porch') return flat(3.4, [facing(street, ENTRANCE)]);
  // The entrance is next to the main house, the garage beyond it. The parts have the entrance on the left, as seen from the drive.
  const drives = (parts, width) => facing(street, (kind !== 'knil') === (drive > 0) ? turned(parts, width) : parts);
  if (kind === 'front') return flat(LINK, [drives(LINK_DRIVE, LINK)]);
  const link = LINKS[kind], fronts = [];
  if (link) {
    if (link.drive) fronts.push(drives(link.drive, link.unit));
    fronts.push(facing(garden, link.garden));
  } else if (kind === 'wing') fronts.push(...low, facing([-e, -n], LOW));
  else {
    fronts.push(facing(street, MAIN_DRIVE), facing(garden, extended ? MAIN_GARDEN.filter((p) => !p.door) : MAIN_GARDEN));
    if (kind === 'first') fronts.push(facing([-e, -n], GABLE));
    if (kind === 'last') fronts.push(facing([e, n], GABLE));
  }
  return {
    ...SHARED, walls: [wall], ...(wall === BRICK && { brick: 1 }), tip: TIP, roof: 'gabled', pitch: 0.33, eaves: 0.35, lights: 0, sober: 1, ridge: [e, n],
    terrace: { unit: link ? link.unit : kind === 'wing' ? 3.4 : MAIN, white: FRAME, alike: 1, fronts },
  };
}

// The middle of each piece (x east, z south, metres), in order along the chain, then its low additions. `turn`: the way the chain runs, degrees north of east.
// 'link' belongs to the main house before it, 'knil' (a link the other way round) to the one after it; 'wing' is a later room under a ridge of its own at the end of a chain,
// 'low' an addition with a flat roof, 'porch' and 'front' one before a link that holds its entrance, or that and its garage.
const CHAINS = [
  { turn: 77, drive: 1, pieces: [[-1655.5, -2392.2, 'first+'], [-1651, -2399.4, 'link'], [-1649.7, -2405.2, 'knil'], [-1650.3, -2413.6, 'last'], [-1648.3, -2390.6, 'low']] },
  { turn: 77, drive: 1, pieces: [[-1694.3, -2401.4, 'first'], [-1689.8, -2408.7, 'link'], [-1688.5, -2414.6, 'knil'], [-1689.2, -2423, 'last+'], [-1682, -2421.8, 'low']] },
  { turn: 76, drive: -1, pieces: [[-1673.7, -2396.6, 'first'], [-1674.5, -2404.9, 'link'], [-1673.1, -2410.8, 'knil'], [-1668.5, -2418, 'last']] },
  { turn: -12, drive: -1, pieces: [[-1694.3, -2453, 'knil'], [-1687.5, -2448.8, 'main'], [-1678.1, -2446.6, 'main'], [-1670.2, -2447.2, 'link'], [-1664.8, -2445.9, 'knil'], [-1658, -2441.6, 'main+'], [-1648.5, -2439.3, 'main'], [-1640.6, -2440.2, 'link'], [-1635.2, -2438.8, 'knil'], [-1628.5, -2434.5, 'main'], [-1619.2, -2432.2, 'main'], [-1611.1, -2433.1, 'link'], [-1624.1, -2441.3, 'low'], [-1653.7, -2448.7, 'low'], [-1663.5, -2455.2, 'low']] },
  { turn: -5, drive: -1, pieces: [[-1849.6, -2383.9, 'first'], [-1841.3, -2386.1, 'link'], [-1834, -2382.5, 'main'], [-1826.1, -2384.7, 'link'], [-1818.8, -2381.1, 'main'], [-1811.1, -2383.2, 'link'], [-1803.8, -2379.8, 'main'], [-1795.5, -2381.7, 'link']] },
  { turn: -13, drive: -1, pieces: [[-1807.1, -2482.3, 'first'], [-1798.8, -2483.2, 'link'], [-1791.8, -2478.7, 'main'], [-1783.8, -2479.6, 'link'], [-1777, -2475.2, 'main+'], [-1769.2, -2476.2, 'link'], [-1762.5, -2471.8, 'main'], [-1754.2, -2472.6, 'link'], [-1747.3, -2468.1, 'main'], [-1739.5, -2469.2, 'link'], [-1732.7, -2464.7, 'main'], [-1724.7, -2465.7, 'link'], [-1718.4, -2461.2, 'main'], [-1710.2, -2462, 'link'], [-1796.7, -2487.7, 'low'], [-1782.5, -2484.8, 'low'], [-1768.1, -2480.8, 'low'], [-1753.1, -2477.3, 'low'], [-1777.3, -2483.1, 'low']] },
  { turn: -13, drive: 1, pieces: [[-1817.2, -2465.7, 'first'], [-1810.3, -2461.2, 'link'], [-1802.3, -2462.2, 'main'], [-1795.5, -2457.8, 'link'], [-1787.2, -2458.5, 'main'], [-1778.1, -2453.5, 'long']] },
  { turn: -9, drive: -1, pieces: [[-1834.3, -2434.7, 'first+'], [-1826.2, -2436.2, 'link'], [-1818.8, -2432.2, 'main'], [-1810.8, -2433.8, 'link'], [-1803.7, -2429.8, 'main'], [-1795.8, -2431.3, 'link'], [-1788.7, -2427.4, 'main'], [-1780.5, -2428.8, 'link'], [-1795, -2436.4, 'low']] },
  { turn: -10, drive: 1, pieces: [[-1841.2, -2416.9, 'first'], [-1833.8, -2413, 'link'], [-1825.7, -2414.4, 'main'], [-1818.7, -2410.4, 'link'], [-1810.8, -2411.9, 'main'], [-1803.8, -2408.2, 'link'], [-1795.8, -2409.6, 'main'], [-1788.5, -2405.6, 'link']] },
  { turn: 77, drive: -1, pieces: [[-1751.3, -2415.2, 'first'], [-1752.1, -2423.7, 'link'], [-1750.8, -2429.4, 'knil'], [-1746.2, -2436.6, 'last+'], [-1753.2, -2437.9, 'low']] },
  { turn: 77, drive: 1, pieces: [[-1736.8, -2403.7, 'wing'], [-1733.2, -2410.8, 'main'], [-1728.8, -2418.1, 'link'], [-1727.3, -2423.8, 'knil'], [-1728.1, -2432.3, 'last']] },
  { turn: 76, drive: -1, pieces: [[-1712.5, -2406, 'first'], [-1713.3, -2414.4, 'link'], [-1712, -2420.2, 'knil'], [-1707.3, -2427.3, 'last']] },
  { turn: 85, drive: -1, pieces: [[-1712, -2347.9, 'first'], [-1713.8, -2356, 'link'], [-1713.3, -2362.1, 'knil'], [-1710, -2369.8, 'last+'], [-1717, -2370.8, 'low']] },
  { turn: 85, drive: 1, pieces: [[-1733.2, -2349.9, 'first'], [-1729.7, -2357.6, 'link'], [-1729.1, -2363.5, 'knil'], [-1731, -2371.8, 'last']] },
  { turn: 85, drive: -1, pieces: [[-1751.8, -2351.4, 'first'], [-1753.8, -2359.6, 'link'], [-1753.2, -2365.7, 'knil', BRICK], [-1749.7, -2373.5, 'last', BRICK]] },
  { turn: 85, drive: 1, pieces: [[-1772.7, -2353.4, 'first'], [-1769.2, -2361, 'link'], [-1768.8, -2367, 'knil'], [-1770.6, -2375.3, 'last+'], [-1763.9, -2365.2, 'low'], [-1764, -2376.8, 'low']] },
  { turn: -5, drive: 1, pieces: [[-1847, -2365, 'first+'], [-1839.2, -2361.6, 'link'], [-1831.5, -2363.6, 'main'], [-1824.3, -2360.3, 'back'], [-1816.3, -2362.2, 'main'], [-1808.5, -2358.8, 'port'], [-1849.8, -2358.4, 'low'], [-1824, -2365.2, 'front'], [-1809.4, -2363.9, 'porch']] },
  { turn: 85, drive: 1, pieces: [[-1693.3, -2346.2, 'first'], [-1690, -2354, 'link'], [-1689.3, -2359.9, 'knil'], [-1691.3, -2368.2, 'last'], [-1690.7, -2375, 'low']] },
  { turn: 84, drive: -1, pieces: [[-1672.2, -2344.2, 'first'], [-1674.2, -2352.4, 'link'], [-1673.5, -2358.4, 'knil'], [-1670.2, -2366.2, 'last']] },
  { turn: 85, drive: 1, pieces: [[-1653.6, -2342.7, 'first'], [-1650.2, -2350.4, 'link'], [-1649.5, -2356.3, 'knil'], [-1651.5, -2364.6, 'last'], [-1650.8, -2371.2, 'low']] },
];
const TONES = [0, 2, 1, 1, 0]; // which plaster each chain has, again from the start after five
const round = (v) => Math.round(v * 1000) / 1000;
const HOUSES = CHAINS.flatMap(({ turn, drive, pieces }, i) => {
  const a = (turn * Math.PI) / 180, way = [round(Math.cos(a)), round(Math.sin(a))], plaster = PLASTER[TONES[i % TONES.length]];
  return pieces.map(([x, z, kind, wall = plaster]) => [x, z, lookOf(kind, way, drive, wall)]);
});

const { LOOKS, named } = nameLooks('slattaDamm', HOUSES);
export { LOOKS };

const panels = (w, d, ...at) => ({ kind: 'solar', w, d, at }); // w along the eaves, d up the slope
const chimney = (...at) => ({ kind: 'stack', w: 0.8, d: 0.8, at });
// The middle of the piece, then its solar panels and, as they replace what else a roof gets, its chimney, read off the city's aerial photo of 2025: `b.tops`, see slope-works.js.
const PANELS = [
  [-1791.8, -2478.7, [panels(9.4, 3.9, -1792, -2475.6), chimney(-1789.8, -2479.3)]],
  [-1783.8, -2479.6, [panels(4, 2.5, -1784.5, -2477.5)]],
  [-1818.8, -2432.2, [panels(9, 3.3, -1819, -2429.5), chimney(-1815.2, -2433)]],
  [-1810.8, -2411.9, [panels(6.5, 4, -1812, -2409), chimney(-1808.6, -2409.6)]],
  [-1803.8, -2408.2, [panels(5.5, 3, -1804.2, -2406)]],
  [-1712.5, -2406, [panels(8, 3.5, -1714.8, -2405.3, -1709.8, -2405.2), chimney(-1713.5, -2409.6)]],
  [-1673.7, -2396.6, [panels(4, 3.4, -1677.3, -2394.3), panels(4.5, 3, -1672, -2393.2), chimney(-1674.5, -2400.2)]],
];

const GREY = [[-1788.7, -2427.4], [-1780.5, -2428.8]]; // the last home of its chain has grey-brown tiles, which the colour read off the photo turned pink

export function settle(buildings) {
  const placed = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    if (!LOOKS[b.look]) continue;
    b.tops = houseAt(PANELS, b.r[0])?.[2];
    if (houseAt(GREY, b.r[0])) b.rc = '#7a746e';
  }
  return placed;
}
