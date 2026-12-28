// Four grounds in Åby, Mölndal, of which pipeline/mapped_places.py would make bare sand, or nothing: the running track, the park with its rings of paths, a school's yard and a playground among the villas (T53).
// Outlines, the sandpit, slides, swing and benches: OpenStreetMap (ODbL). What each is made of: three pictures of 2026 by the satellite Sentinel-2, with one point for 10 m. The rest is a guess: docs/reference/aby.md.
import { bench } from '../yard-things.js';

const TARTAN = '#8a4a3b', PAINT = '#d9d2c8', SAND = '#a98a66', PALE = '#b3a58c', SLABS = '#98938b', WOOD = '#8a6a4a';
const LANES = 6, LANE = 1.22, MARK = 0.08, END = 6751.2; // m; the ground ends at z 6752

/** An oval round the grass, `wide` m outside the track's inner edge, which is fitted to the one on the map. */
const oval = (wide) => {
  const a = (9.7 * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), r = 35 + wide;
  return [1, -1].flatMap((end) => Array.from({ length: 17 }, (_, k) => {
    const t = ((k - 8) * Math.PI) / 16, u = end * (43 + r * Math.cos(t)), v = end * r * Math.sin(t);
    return [1431.4 + u * c - v * s, 6704.3 + u * s + v * c];
  }));
};
/** The mark `wide` m out, without what would lie beyond the end of the ground. */
const mark = (wide) => {
  const [out, inn] = [wide + MARK / 2, wide - MARK / 2].map(oval), past = out.findIndex(([, z]) => z >= END);
  if (past < 0) return [out, inn];
  const line = out.map((_, k) => (past + k) % out.length).filter((k) => out[k][1] < END);
  return [[...line.map((k) => out[k]), ...line.reverse().map((k) => inn[k])]];
};

/** Sand in the middle ring of the park, between its paths; the lawns in the other two stay. */
const RING = [[1297.6, 5842.4], [1284.9, 5834.4], [1282.1, 5824.6], [1285.9, 5811.8], [1295.1, 5803.4], [1299.8, 5800.5], [1306.6, 5799], [1315, 5802.9], [1317.4, 5807.2], [1317.9, 5817.3], [1313.6, 5832.3], [1306.9, 5838.6]];

export const COURTS = [
  // Red all over but for the grass, which features/pitches.js lays with its goals: two halves that meet beside it. The end of the ground cuts off a corner in the south-east
  [TARTAN, [[1444.4, 6662.9], [1398.1, 6654.5], [1388.1, 6653], [1378, 6654.4], [1364.6, 6661.7], [1353.8, 6671.5], [1347.9, 6685], [1345.8, 6698.4], [1348.5, 6713.2], [1353.6, 6721.7], [1358.8, 6728.4], [1358.6, 6734.5],
    [1427, 6747.1], [1430.3, 6732.4], [1383.5, 6724.4], [1392.7, 6670.2], [1439.5, 6678.2]]],
  [TARTAN, [[1444.4, 6662.9], [1439.5, 6678.2], [1486.3, 6686.2], [1477.1, 6740.4], [1430.3, 6732.4], [1427, 6747.1], [1449, END], [1498.8, END], [1507.4, 6742.4], [1509.3, 6739.6], [1515.9, 6727], [1517.5, 6719.2], [1518.1, 6711.8],
    [1517.3, 6703.5], [1515.6, 6696.5], [1509.1, 6685.4], [1498.8, 6676.6], [1490.8, 6671.4]]],
  [SAND, RING],
  // The school: pale ground along the houses, slabs below it; to the west trees stand on it
  [PALE, [[1205.5, 5948.5], [1222.5, 5956.5], [1206, 5985], [1192.5, 5977]]],
  [SLABS, [[1192.5, 5977], [1206, 5985], [1200.4, 6002.9], [1193.4, 6006.7], [1190.5, 6013.1], [1183, 6011.4], [1176, 6006.5]]],
  // The playground among the villas: a sandpit, and sand under the slide and the swing
  [SAND, [[1446, 5993], [1454.5, 5991.8], [1456, 5998], [1451, 6000.8], [1445, 5999.5]]],
  [SAND, [[1464, 5994], [1471.5, 5993.5], [1472.5, 6005.5], [1466, 6006]]],
];

export const LINES = Array.from({ length: LANES + 1 }, (_, i) => [PAINT, ...mark(i * LANE)]);

/** The yard south of the long low house. */
export const GRAVEL = [[[[1741, 6433], [1766, 6424], [1769, 6462], [1761, 6484], [1700, 6486], [1676, 6480], [1664, 6463], [1684, 6456], [1700.5, 6475], [1722, 6466], [1711.5, 6445]]]];

export const PLAY = [
  ['tower', 1297, 5828, 0.4, 0.5, 0], ['swings', 1307, 5813, 1.1, 0.5, 1], ['nest', 1291, 5817, 0.2, 0.5, 2], ['pyramid', 1308, 5826, 0.1, 0.5, 0], ['rocker', 1300, 5806.5, 0.3, 0.5, 3], ['sandpit', 1301, 5836, 0.4, 0.5, 0],
  ['tower', 1204, 5965, 0.5, 0.5, 1], ['swings', 1211, 5957, 0.5, 0.5, 2], ['bar', 1201, 5975, 0.5, 0.5, 0],
  ['sandpit', 1450.3, 5996.2, 0.2, 0.5, 0], ['tower', 1467.9, 5996.9, 0.2, 0.5, 3], ['swings', 1469.4, 6002.9, 0.2, 0.5, 1],
];

export const BLOCKS = [[1456.1, 5986, 185], [1465.1, 5985.2, 185], [1441.3, 6002, 60], [1459.7, 6007.4, 5]].flatMap(([x, z, turn]) => bench(x, z, turn, WOOD));

/** Two trees of far-trees.txt where the hall stands. */
export const FELLED = [[1681.5, 6744.5], [1682.5, 6734.5]];
