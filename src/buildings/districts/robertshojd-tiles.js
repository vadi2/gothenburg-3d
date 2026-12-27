// The tiles of the long houses round Robertshöjdsgatan and Spåntorget, x 5000 to 5500, z -1100 to -630: some orange, some rust, some brown, all paler than the two reds they had (T67).
// Measured on the city's aerial photo of 2025 (CC0), each roof looked for where it leans to: the median of the brighter half of its reddish pixels, which is the slope in the sun. eastern-estates.js has all the rest of them.
import { boxMiddle } from './settle.js';

const TILES = [ // x, z in m, colour
  [5099, -844, '#c67c65'], [5115, -1088, '#b09890'], [5131, -1050, '#daa98d'], [5078, -1006, '#bd8a72'], [5184, -995, '#d89f7f'], [5037, -980, '#ce9373'], [5076, -958, '#ca9480'],
  [5040, -1017, '#db9d7d'], [5184, -927, '#b78c7d'], [5228, -970, '#a49083'], [5211, -1038, '#d4a186'], [5181, -875, '#d08b70'], [5057, -906, '#ca8b77'], [5017, -846, '#b27868'],
  [5055, -830, '#c97d5f'], [5165, -826, '#bf7f71'], [5180, -778, '#d18f7b'], [5149, -773, '#ca8e78'], [5230, -734, '#c1816a'], [5225, -790, '#bc806a'], [5052, -741, '#947a6d'],
  [5004, -724, '#ad786a'], [5179, -735, '#b49083'], [5149, -725, '#ac8a7a'], [5107, -683, '#968479'], [5072, -706, '#b69c95'], [5180, -693, '#bc9d93'], [5148, -675, '#bd9e94'],
  [5021, -645, '#bd7c6a'],
  [5451.9, -964.5, '#e09a70'], [5466.2, -951.1, '#d8976f'], [5479.6, -918.3, '#dba386'], [5469.8, -895.5, '#dba386'], [5498.1, -889.6, '#dba386'], [5484.6, -854.7, '#dba386'], // new, on the hill to the east; four of them share their mean, a little darker than measured
];
const KEPT = [0.72, 1]; // of the photo's lightness and colour

export const LOOKS = {};
export function settle(buildings) {
  for (const b of buildings) {
    if (!b.look?.startsWith('eastEstate')) continue;
    const [x, z] = boxMiddle(b.r[0]), roof = TILES.find((t) => Math.hypot(t[0] - x, t[1] - z) < 1.5);
    if (roof) [b.rc, b.clay] = [roof[2], KEPT];
  }
  return 0; // counted where they got their look
}
