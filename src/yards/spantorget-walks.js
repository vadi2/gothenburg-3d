// The walks and lanes between the brick houses round Spåntorget: how wide, and the middle of each, metres, x east and z south.
// Traced on the city's aerial photo of 2025 (CC0). A guess, as trees or the shadow of a house hide them there: the last two lines.
export const WALKS = [
  // The lane from Härlandavägen's side past the car park and the northern block into the wood
  [5, [[5255.5, -1052.5], [5268, -1056], [5285, -1061.7], [5297, -1066], [5310, -1074], [5320, -1082.5], [5326, -1092], [5328, -1100], [5328, -1110]]],
  // From the square's kiosk to the lane between the houses, and that lane from the southern block to the long house in the east
  [4, [[5341, -972], [5345, -965], [5349, -956.5], [5354, -950]]],
  [3.5, [[5351.5, -943], [5354, -948.5], [5360, -951.3], [5377, -957], [5390, -960], [5400, -962], [5406, -964]]],
  // ... along the fronts of both
  [3.6, [[5353, -948], [5351.3, -938], [5351.3, -932], [5356, -916], [5364.5, -901], [5370.5, -888], [5379, -870], [5386, -855], [5389.5, -845]]],
  [5, [[5389, -957.5], [5399, -955.8], [5406, -957], [5410, -950], [5441.5, -853]]],
  // Lawn south of the northern block: along its wing, across the lawn, and past the end of the long house to the tiled houses
  [2.4, [[5349, -977.5], [5355, -976.8], [5362, -979], [5372, -983]]],
  [1.8, [[5367, -980], [5373, -979], [5378, -977], [5382.5, -973.5], [5385.5, -969], [5387.3, -963], [5389, -960]]],
  [1.8, [[5394, -985], [5394.2, -978], [5393, -971], [5391.5, -965], [5391, -960]]],
  [2.4, [[5398, -985.5], [5405, -981], [5411, -976.5], [5418, -972.5], [5425, -972.7], [5435, -976.3], [5451, -980], [5461, -982]]],
  [1.8, [[5427.5, -973], [5431, -980.6], [5436.2, -990]]],
  [2, [[5429, -973], [5431, -964], [5435, -955.5], [5439, -950.5]]],
  // Round place with a hedge, and the walks to it, past the house in the middle, and round the playground
  [1.8, [[5356, -949], [5358.5, -942.7], [5361.5, -939.2], [5364.2, -935], [5364.6, -931]]],
  [1.8, [[5365.5, -929], [5367.3, -928], [5371.2, -926], [5373, -922], [5377.5, -912]]],
  [2.2, [[5390, -957], [5394, -947], [5397.5, -938], [5399.5, -930], [5399, -922], [5394, -915], [5390, -911.5]]],
  [2.2, [[5373, -878], [5382.8, -881.5], [5392, -884.5], [5394, -892], [5394, -897]]],
  [2, [[5387, -852], [5395, -855], [5401, -861.5], [5406.5, -868.5], [5408.5, -876], [5405, -884], [5400, -889.5], [5393, -891]]],
  // Beside the street, from the square to the bays south of the shops
  [4, [[5305.5, -930], [5311, -917.5], [5317.5, -904.5], [5329, -905.5]]],
  [2, [[5408, -877], [5415, -880], [5421, -882.5], [5431.5, -886]]],
  [3.6, [[5387.5, -846.5], [5385, -838], [5386.5, -831], [5414, -839.5], [5441.5, -848.5]]],
];

/** Asphalt in front of the northern block's southern wing. */
export const APRON = [[5370.5, -981.5], [5379, -983.7], [5389.5, -985], [5399, -985], [5396.5, -990.5], [5395.8, -998], [5393.5, -998], [5391, -994], [5380, -989], [5372, -985.5]];
const [X, Z, FAR] = [5363.65, -929.8, 3.4], round = (far, from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [X + far * Math.cos(a), Z + far * Math.sin(a)]; });
/** The round place in the lawn, and the middle of its hedge round the west: open to both walks. */
export const ROUND = round(FAR, 0, 337.5, 15), HEDGE = round(FAR + 0.5, 35, 255, 12);
