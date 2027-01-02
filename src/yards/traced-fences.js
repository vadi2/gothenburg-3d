// Fences read off the city's aerial photo of 2025 (CC0) and the map by hand, where pipeline/plot_edges.py has no district or the survey lacks them. The same form as public/data/plot-edges.json, in decimetres, x east and y north.
import { CAMP_EDGES } from './karralund-camp.js';
import { COURT_EDGES } from './karralund-courts.js';
import { GROUND_EDGES } from './hogsbo-grounds.js';
import { PITCH_EDGES, PLATFORM_EDGES } from './hill-platform.js';
import { SCHOOL_FRAME_EDGES, SCHOOL_PLACE_EDGES } from './majorna-school-yards.js';
import { STORE_EDGES } from './rail-store.js';
import { ROW_EDGES } from './row-gardens.js';
import { HEDEN_EDGES, OVAL_EDGES, SANNAPLAN_EDGES } from './seen-yards.js';

const none = { wall: [], blocks: [], fence: [], steel: [], railing: [], hedge: [] };

export const TRACED = {
  'The oval court on Kvarnberget': { ...none, ...OVAL_EDGES },
  "The restaurant's garden on Heden": { ...none, ...HEDEN_EDGES },
  'The gardens at Sannaplan': { ...none, ...SANNAPLAN_EDGES },
  "Kärralund's courts": COURT_EDGES,
  "Kärralund's camping ground": CAMP_EDGES,
  'Axel Dahlströms torg': { ...none, ...GROUND_EDGES },
  'The platform on the hill': PLATFORM_EDGES,
  'The pitches below it': PITCH_EDGES,
  'The rows on Örgryte Stomgata': ROW_EDGES,
  "Kungsladugårdsskolan's place with many corners": SCHOOL_PLACE_EDGES,
  'The round frame in it': SCHOOL_FRAME_EDGES,
  // The mesh fence round the allotments on Lindholmen (T28), open at both ends of the path through them. That it is mesh, and how high, is a guess.
  'The allotments on Lindholmen': {
    ...none, area: [-22400, -1500, -21400, -1500, -21400, -2150, -22400, -2150], look: { tall: 0.6, luck: 0.2 },
    steel: [[-21780, -1575, -22000, -1602, -22212, -1630, -22226, -1660, -22292, -2075, -22285, -2098, -21678, -2062], [-21652, -2061, -21472, -2050, -21528, -1568, -21738, -1584]],
  },
  "The railway's store by Malmsjögatan": { ...none, ...STORE_EDGES },
  // Steel mesh round the bare quay by Hugo Hammars kaj, between the car park and the river. The gateway, 5.6 m wide at its north-west corner, is a guess: something drives in there.
  'Hugo Hammars kaj': {
    ...none, area: [-9100, 2900, -7500, 2900, -7500, 1700, -9100, 1700],
    look: { tall: 0.8, luck: 0.2 }, // 2 m high (a guess; the model is 1.3 m at 0.51), galvanised
    steel: [[-8778, 2877, -8894, 2600], [-8915, 2548, -8055, 2181, -8192, 1794, -7963, 1704]],
  },
  // Wieselgrensplatsen: three bows of low smooth wall inside the tram's loop, where people sit under the trees. How high they are is a guess from their shadows.
  'Wieselgrensplatsen': {
    ...none, area: [-18950, 15110, -18590, 15110, -18590, 14750, -18950, 14750],
    blocks: [[5, -18923, 14926, -18920, 14966, -18904, 15010, -18878, 15046, -18837, 15080], [5, -18762, 15093, -18724, 15088, -18686, 15068, -18652, 15036, -18618, 14998], [5, -18862, 14808, -18828, 14784, -18790, 14772, -18746, 14770, -18704, 14782, -18690, 14800]],
  },
  // The straight mesh fence behind the halls west of Skälltorp, between their yard and the field with the park (T72). How high it is, is a guess.
  'Behind the halls west of Skälltorp': {
    ...none, area: [-9900, 33400, -9400, 33400, -9400, 32100, -9900, 32100],
    look: { tall: 0.8, luck: 0.2 },
    steel: [[-9872, 33330, -9836, 33200, -9772, 33026, -9702, 32850, -9640, 32650, -9566, 32430, -9490, 32240]],
  },
  // The court of the school in the wood in Mölndal (2170, 4015), off the photo of 2021: its eastern edge stands on a wall over the path. How high both are is a guess.
  'The school in the wood': {
    ...none, area: [21000, -39800, 22100, -39800, 22100, -40500, 21000, -40500],
    look: { tall: 0.8, luck: 0.2 },
    wall: [[8, 21825, -39972, 21892, -40303]], steel: [[21825, -39972, 21892, -40303]],
  },
  // The walled yard for cars north of the long house at (2921, 4011) in Mölndal, off the photo of 2021. Its height is a guess.
  'The walled car yard': { ...none, area: [28700, -39300, 29300, -39300, 29300, -39700, 28700, -39700], wall: [[9, 28925, -39620, 28884, -39468, 29105, -39385, 29145, -39530]] },
  // Stora Nygatan's little square: two low walls to sit on, their place and height from the city's survey, and the low hedge behind the western one, off the photo
  'Stora Nygatan': {
    ...none, look: { h: 0.8 }, area: [3130, -3130, 3310, -3130, 3310, -3330, 3130, -3330],
    wall: [[5, 3288, -3154, 3170, -3168], [5, 3151, -3194, 3165, -3312]],
    hedge: [[3162, -3196, 3174, -3300]],
  },
  // Grimmereds by (T70), docs/reference/grimmered.md: white walls from the sheds of the terraces to the homes, so in the city's aerial photo of 2025. The survey has most of them as fences, which pipeline/plot_edges.py leaves out (WHITE_WALLS). How high they are is a guess.
  'Grimmereds by': {
    ...none, look: { luck: 0 }, area: [-44800, -46600, -43200, -46600, -43200, -48200, -44800, -48200],
    wall: [[18, -44453, -47566, -44399, -47542], [18, -44395, -47664, -44373, -47654], [18, -44701, -48060, -44679, -48140, -44667, -48146, -44640, -48140], [18, -43548, -47130, -43522, -47176], [18, -43611, -46818, -43601, -46848], [18, -43518, -46742, -43504, -46782], [18, -44614, -47965, -44620, -47945], [18, -44499, -47956, -44507, -47925], [18, -44352, -47771, -44326, -47758], [18, -43335, -47043, -43319, -47073], [18, -43255, -47010, -43240, -47038], [18, -43301, -46835, -43278, -46828]],
  },
  // Low hedges round the lawns on Arkivgatan's west side, towards the street
  'Arkivgatan': {
    ...none, look: { h: 0.7 }, // m, a guess
    area: [5760, -10080, 5870, -10080, 5870, -10720, 5740, -10720],
    hedge: [[5853, -10105, 5850, -10240], [5833, -10437, 5829, -10480], [5827, -10495, 5821, -10585], [5817, -10606, 5809, -10700]],
  },
  // Krokslätt north of z 2300 (T65), docs/reference/krokslatt-north.md: the wall round the open store behind the shed at Södra vägen, 18 dm high by its shadow, and the hedge at the paved corner of Olofshöjd's court.
  'Södra vägen, open store': { ...none, area: [13870, -14735, 13975, -14690, 14020, -14810, 13930, -14860], wall: [[18, 13873, -14744, 13935, -14845, 14005, -14808, 13966, -14736]] },
  'Olofshöjd, paved corner': { ...none, area: [15268, -21500, 15318, -21490, 15322, -21512, 15270, -21526], hedge: [[15270, -21517, 15313, -21504]] },
  // Steel mesh round the yard of the electricity station in Bräcke (T51), docs/reference/bracke-villas.md. Closed: the gate towards the road is not to be seen in the photo.
  'Bräcke, electricity station': {
    ...none, look: { tall: 0.8, luck: 0.2 }, area: [-41150, -10040, -40790, -10040, -40790, -10500, -41150, -10500],
    steel: [[-41034, -10158, -41110, -10192, -41067, -10289, -40925, -10469, -40831, -10397, -40833, -10242, -40950, -10085, -41015, -10135]],
  },
  // The net round the tennis court at (-4153, 479) by Biskopsgården's western edge (T66), 3 m high: a guess
  'Biskopsgården, tennis court': {
    ...none, look: { tall: 1.2, luck: 0.2 }, area: [-41670, -4580, -41380, -4580, -41380, -4980, -41670, -4980],
    steel: [[-41577, -4603, -41409, -4636, -41476, -4960, -41645, -4926, -41577, -4603]],
  },
  // The yellow-green shrubs on the forecourt of the large school at (-4082, -178) (T66), about 5 m wide and as high as a person: how high is a guess
  'Biskopsgården, school forecourt': { ...none, look: { h: 1.1 }, area: [-41190, 1450, -41110, 1450, -41110, 1610, -41190, 1610], hedge: [[-41157, 1573, -41166, 1530, -41161, 1486], [-41149, 1572, -41148, 1530, -41144, 1482], [-41141, 1566, -41130, 1530, -41127, 1488]] },
  // The low fence of upright boards on Haga Nygata, between no. 9 and no. 5, seen in a photo of the street. Its line, straight from corner to corner, is a guess.
  'Haga Nygata, between nos. 5 and 9': { ...none, look: { tall: 0.8, luck: 0.2 }, area: [-7260, -9420, -7010, -9420, -7010, -9520, -7260, -9520], fence: [[-7036, -9496, -7240, -9446]] },
  // The clipped hedge on the lawn at the planted end of the courtyard at (499, 946), off the photo; its height is a guess
  'Vasastaden, courtyard': { ...none, look: { h: 0.7 }, area: [4860, -9240, 4930, -9240, 4930, -9330, 4860, -9330], hedge: [[4881, -9262, 4912, -9303]] },
  // The clipped hedge along the south side of the lawn at (-770, 1660) in Linnéstaden, off the photo; its height is a guess
  'Linnéstaden, courtyard': { ...none, look: { h: 0.7 }, area: [-7830, -16640, -7600, -16640, -7600, -16720, -7830, -16720], hedge: [[-7815, -16667, -7773, -16703, -7737, -16668, -7708, -16690, -7667, -16676, -7620, -16677]] },
  // The long wall through the yard at (889, 893) off Avenyn, 1.1 m above the gardens in the city's height model; that it stands as high above the asphalt is a guess
  'The yard off Avenyn': { ...none, area: [8650, -8790, 8740, -8750, 9155, -9200, 9080, -9240], wall: [[11, 8732, -8802, 8837, -8912, 8940, -9015, 9010, -9090, 9130, -9210]] },
  // Smaragden's front garden on Sten Sturegatan, docs/reference/smalandsgatan.md: the fences are the survey's; that the clipped shrubs stand along them is assumed. The gate is where the survey leaves a gap.
  'Smaragden': {
    ...none, look: { tall: 1, h: 0.8 }, area: [7770, -4060, 7960, -4060, 8120, -4310, 8020, -4350, 7850, -4120],
    railing: [[7933, -4066, 7866, -4116, 7917, -4178], [7926, -4191, 8000, -4289], [8010, -4300, 8026, -4322, 8038, -4331, 8050, -4332, 8108, -4290], [7826, -3929, 7772, -3971]],
    hedge: [[7876, -4115, 7922, -4171], [7936, -4190, 8003, -4279]],
  },
  // The iron rail on the stone wall before Föreningsgatan 23, and the hedge behind it, docs/reference/foreningsgatan-karl-gustavsgatan.md. Both heights are guesses.
  'Föreningsgatan 23': {
    ...none, look: { tall: 0.5, h: 1.3 }, area: [-460, -13450, -150, -13450, -150, -13530, -460, -13530],
    railing: [[-457, -13494, -386, -13485], [-303, -13469, -186, -13458, -159, -13482, -157, -13527]],
    hedge: [[-450, -13503, -388, -13495], [-300, -13479, -190, -13468, -168, -13488, -167, -13525]],
  },
  // The low hedges round the front gardens on Geijersgatan, off the photo; their height is a guess
  'Geijersgatan': { ...none, look: { h: 0.6 }, area: [4860, -10840, 5610, -10840, 5610, -10980, 4860, -10980], hedge: [[4885, -10943, 4885, -10952, 4936, -10952, 4936, -10937], [4968, -10934, 4968, -10951, 5061, -10942, 5061, -10924], [5083, -10922, 5083, -10941, 5149, -10934, 5149, -10915], [5183, -10912, 5183, -10932, 5245, -10926, 5245, -10905], [5279, -10902, 5279, -10923, 5326, -10919, 5326, -10896], [5360, -10893, 5360, -10916, 5399, -10912, 5399, -10888], [5415, -10887, 5415, -10911, 5494, -10903, 5494, -10879], [5553, -10873, 5553, -10899, 5587, -10895, 5587, -10868]] },
  // The clipped hedge along the school yard on Magasinsgatan: seen from above; its height is a guess
  'Magasinsgatan, school yard': { ...none, look: { h: 1.2 }, area: [-2680, -5320, -2210, -5320, -2210, -5640, -2680, -5640], hedge: [[-2660, -5414, -2526, -5384, -2352, -5340, -2318, -5340], [-2302, -5374, -2276, -5462, -2250, -5550]] },
  // Steel mesh by Selma Lagerlöfs torg, Exportgatan and the river (T74), off the photo of 2025. Heights, and the two openings to the tennis courts, 1.6 m wide, are guesses.
  'The tennis courts at Selma Lagerlöfs torg': {
    ...none, look: { tall: 1.15, luck: 0.2 }, area: [10800, 49780, 11230, 49780, 11230, 48950, 10800, 48950],
    steel: [[11062, 49176, 11010, 48980, 10835, 49025, 11015, 49725, 11195, 49680, 11158, 49540], [11154, 49525, 11066, 49191], [10920, 49375, 11100, 49330]],
  },
  "The lorries' ground by Exportgatan": { ...none, look: { tall: 0.8, luck: 0.2 }, area: [17250, 41500, 17400, 41500, 17400, 40950, 17250, 40950], steel: [[17280, 41460, 17284, 41330, 17344, 41210, 17324, 41000]] },
  'The hire yard by the river': {
    ...none, look: { tall: 0.8, luck: 0.2 }, area: [16700, 32050, 17270, 32050, 17270, 31550, 16700, 31550],
    steel: [[17246, 32000, 17184, 31800, 17134, 31670], [16720, 31654, 16860, 31616, 17050, 31570]],
  },
};
