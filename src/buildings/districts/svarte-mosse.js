// Norra Biskopsgården by the pond Svarte mosse, x -4810 to -4500, z -2540 to -1500: the eight closed yards of 1957 and 1958, the wooden rows of Solvädersbyn, about 1990, and what stands between them.
// Outlines and eaves come from pipeline/beyond_edge.py. The yards and the rows: two photos in the city's report on Biskopsgården's heritage (2020). Roofs, porches and garages: the city's photo of 2025 (CC0).
// The water tower among the rows is src/features/landmarks/blue-spider.js. docs/reference/svarte-mosse.md.
import { INDUSTRY, LAMELLA, WOOD } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const WHITE = ['#e4e2da', '#dedbd1'], BRICK = ['#7d4638', '#784335'], SLATE = '#454d54', TILES = '#6f4c3e', ORANGE = '#cf7748';
/** Four floors of dark red brick round a yard, white balconies towards it, one low roof of dark sheet all the way round; `sun`: solar cells on the slopes that face this way. */
const yard = (sun) => ({ style: LAMELLA, walls: BRICK, brick: 1, roof: 'hipped', sheet: SLATE, tiles: 1, pitch: 0.3, balcony: { cols: ['#e9e9e5'], every: 4, from: 1, min: 14, court: 1 }, ...(sun && { solar: { to: sun } }) });
/** Homes of upright boards under steep brown tiles, two windows up in each gable. */
const row = (wall) => ({ style: WOOD, walls: [wall], roof: 'gabled', tiles: 1, felt: TILES, pitch: 0.85, steep: 1, dormers: 'gables', corners: '#f0efe9', plain: 1 });
const low = (walls, felt, roof = 'flat', more = {}) => ({ style: LAMELLA, walls, roof, plain: 1, ...(roof === 'flat' || more.tiles ? { felt } : { sheet: felt, pitch: 0.3 }), ...more });
const garages = (sheet, gates) => ({ style: INDUSTRY, walls: ['#b9b4a6'], roof: 'gabled', sheet, pitch: 0.12, gates });
const of = (look, places) => places.map(([x, z]) => [x, z, look]);
const PAINTS = ['#e9e8e2', '#e7dfb9', '#e9e8e2', '#dfe6ea', '#e7dfb9'];

// Middle of each house (x east, z south, metres) and its look.
export const { LOOKS, named: HOUSES } = nameLooks('mosse', [
  ...of(yard(), [[-4520.7, -2343.5], [-4666.1, -2299.7], [-4541.1, -2231], [-4709.1, -2184], [-4553.3, -2079.7], [-4682.4, -2060.7], [-4669.6, -1956.8], [-4557.6, -1927]]),
  [-4636.3, -2528.2, { style: LAMELLA, walls: WHITE, roof: 'gabled', sheet: '#7f8a82', pitch: 0.2, balcony: { cols: ['#e6e6e2'], every: 4, from: 1, min: 14, to: [0, -1] } }],
  // Solvädersbyn: one colour for a house, white and pale yellow the most
  ...[[-4706.6, -1879.6], [-4670.1, -1862.7], [-4713, -1857.8], [-4645.9, -1853], [-4626.9, -1847], [-4675.5, -1841.9], [-4603.1, -1837.3], [-4572.2, -1826.7], [-4630.6, -1819.9], [-4676.6, -1819], [-4605.6, -1817.5], [-4539.1, -1815.2], [-4574.3, -1806.2], [-4654.9, -1798.5], [-4631.9, -1796.8], [-4529.1, -1793.5], [-4555.5, -1778.7], [-4529.4, -1772], [-4656.6, -1768], [-4677.1, -1766.4], [-4634.8, -1766.3], [-4616, -1758.4], [-4583.1, -1756.5], [-4559.5, -1753.2], [-4532.9, -1749.5], [-4741.3, -1738.1], [-4711.8, -1736.3], [-4676.8, -1736], [-4588.8, -1732.2], [-4535.7, -1727.8], [-4623.6, -1727], [-4564.1, -1722.5], [-4654.5, -1710.7], [-4738.4, -1709.8], [-4714.6, -1694], [-4680.3, -1691], [-4655.9, -1684.8], [-4636.2, -1681], [-4741.8, -1679], [-4717.8, -1670.6], [-4683.6, -1665.3], [-4643.8, -1657], [-4580.6, -1655.5], [-4747.8, -1653.6], [-4557.8, -1648.2], [-4613.2, -1644.8], [-4669.9, -1639.3], [-4571.9, -1632.7], [-4753.4, -1630], [-4621.2, -1621.2], [-4581.1, -1612.7], [-4697.4, -1612.2], [-4667.9, -1605.3], [-4751.4, -1603.9], [-4628.2, -1600.7], [-4603.9, -1597.8], [-4728.6, -1597.2], [-4688.8, -1586.5]].map(([x, z], i) => [x, z, row(PAINTS[(i * 3) % 5])]),
  // Garages: ridged roofs of grey sheet in the north, orange tiles by the pond
  ...of(garages('#6f7a80', [1, 0]), [[-4677, -2474.7], [-4736.6, -2437.8], [-4683.6, -2436.2], [-4717.4, -2434.5], [-4648.2, -2423.3]]),
  ...of({ ...garages(undefined, [0, -1]), tiles: 1, felt: ORANGE, pitch: 0.3 }, [[-4792.4, -2194.9], [-4784.8, -2157.8], [-4790.6, -2121.1], [-4784.8, -2045.5]]),
  // Nurseries and a workshop
  [-4644.4, -2199.1, low(WHITE, '#d98a52', 'gabled', { tiles: 1, wings: 1, pitch: 0.35 })],
  [-4729.1, -2367.1, low(['#b98f7c'], '#6d6a68', 'gabled', { wings: 1, pitch: 0.25 })],
  [-4748.1, -1874.5, low(['#b98f7c'], '#8a7d74', 'gabled', { pitch: 0.12 })],
  [-4771.6, -2015.5, low(WHITE, '#b9c2c2')], [-4773.4, -1969.8, low(WHITE, '#b9c2c2')],
  [-4553.3, -1677, low(WHITE, '#b8c6ca')],
  ...[[-4536.6, -2256.2], [-4652.9, -1954.1]].map((at) => [...at, low(WHITE, '#7d8a80'), 28, 1]), // sheds in the yards, which the base map gives the height of the roofs round them
  [-4581.4, -2468.8, low(['#d3cbb9'], '#5f6b70')],
  // Homes of two floors by Solvädersgatan's end: dark flat roofs, a shed for each
  ...of(low(['#e2dcc8', '#dcd6c4'], '#5b6871', 'flat', { fresh: 1, noPlant: 1, cap: '#6b757b' }), [[-4550.6, -1553.2], [-4587.2, -1553], [-4523.8, -1547.5], [-4557.2, -1528.7], [-4622.1, -1523.8], [-4530.6, -1522.8], [-4597.5, -1517]]),
]);

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]) b.rs = LOOKS[b.look].roof; // read off the photo
  return found;
}
