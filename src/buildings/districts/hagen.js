// Hagen, by the tram to Långedrag: the shops and offices on Långedragsvägen and the villas north of them, just beyond the old edge of the map.
// The roofs were read off the city's aerial photo of 2025, one by one. No photo shows the walls: they are a guess (docs/reference/hagen.md).
import { LAMELLA } from '../styles.js';
import { shapeOf } from './grimmered.js';
import { houseAt, settleHouses } from './settle.js';

const plaster = (wall, more) => ({ style: LAMELLA, walls: [wall], plain: 1, foot: [0.5, '#8f8b82'], roof: 'gabled', pitch: 0.7, ...more });
const GREY = '#70777b', OCHRE = '#9c7448';

export const LOOKS = {
  hagenGambrel: plaster('#e6e0d0', { roof: 'gambrel', dormers: 'gables', hall: 1, lights: 1 }), // one floor, and two more in the roof
  hagenBakery: plaster('#e4d8b8', { shop: { to: [[-0.26, 0.97]], h: 2.7, canopy: '#7d8386', portal: null } }),
  hagenOffice: plaster('#e3e1d9'),
  hagenWing: plaster('#e3e1d9', { sheet: '#96605a', pitch: 0.5 }),
  hagenLow: plaster('#e8e4d8', { pitch: 0.4 }),
  hagenCream: plaster('#e6d9b8'),
  hagenRed: plaster('#e9e5da', { sheet: '#a8605c' }),
  // Two round bays towards the street, under ochre roofs that stand above the eaves.
  hagenTurrets: plaster('#e8e2d2', { towers: [[-4089.6, -3079.9, 2.6, 'hat', 1, 0, OCHRE], [-4097.5, -3085.8, 2.6, 'hat', 1, 0, OCHRE]] }),
  hagenRoundTower: plaster('#e8e4d8', { towers: [[-4071.5, -3030.3, 2.2, 'cone', 0.8, 0, '#a8564e']] }),
};

// [x, z, look, height, 1 to use it, colour of the roof], then the roof in the words of gables.js.
const NAMED = [
  [[-3979.1, 3027.3, 'hagenGambrel', 0, 0, '#c08468']],
  [[-4016.2, 3015.4, 'hagenCream', 0, 0, '#b98268'], 'u@0:4.5'],
  [[-4016.2, 3047.2, 'hagenLow', 0, 0, '#85827f'], ''],
  [[-4041.5, 3030.2, 'hagenOffice', 0, 0, '#a98a78'], 'u@-0.5:5.5'],
  [[-4039.4, 3062.4, 'hagenBakery', 0, 0, GREY], 'u@0:3.5'],
  [[-4061.3, 3072.6, 'hagenOffice', 0, 0, GREY], 'u@-1:3'],
  [[-4055.0, 3080.4, 'hagenWing']],
  [[-4118.6, 3071.5, 'hagenCream', 0, 0, GREY], ''],
  [[-4090.2, 3085.4, 'hagenTurrets', 0, 0, '#b8705a'], 'u@0:2.5 D@-5:3 D@0:3.5 D@5:3'],
  [[-4121.3, 3108.4, 'hagenRed'], 'W'],
  [[-4068.4, 3036.6, 'hagenRoundTower', 0, 0, '#a8605a'], 'Hip'],
];
const NAMED_ROOFS = NAMED.map(([[x, z], roof]) => [x, z, roof]); // in the form of VILLAS

// The villas: [x, z, roof, colour of the roof where the layer 'roofs' has read its shaded side, height in decimetres where that is only a guess and wrong].
const VILLAS = [
  [-3951.6, 2896.4, 'W'], [-4157.6, 2799.6, 'u@-3:5/0.2'], [-4142.7, 2828.3, 'U@0:4'], [-4151.1, 2850.8, 'U@0:6'], [-4013.8, 2895.2, 'P'], [-4057.1, 2897.4, 'W', '#6a7276'],
  [-3986.2, 2901.7, 'D@0:5.5'], [-4072.9, 2903.8, 'D@-1:3.5'], [-4041.8, 2909, 'D@-1.5:4'], [-4089.4, 2915.9, 'U@0.5:5', undefined, 38],
  [-3993.6, 2928.1, 'V[-2.7:6.1] L@-1.5:3.8 R@0.5:4.5'], [-4061, 2929.2, 'Hip'], [-4008.6, 2932.6, 'V[-2.7:6] L@-1.3:3.8 R@0:4.5'], [-4086.1, 2935.3, ''],
  [-4038, 2938.4, 'UD@0:5'], [-4017.2, 2953.8, 'D@-0.5:5'], [-4058.1, 2958.9, 'W'], [-3977.3, 2959.8, 'D@0.5:5', '#8f9a98'], [-4083.6, 2963.8, 'W'], [-4179.4, 2965.2, 'D@0.7:5.5'],
  [-3993.1, 2965.6, '~0.4'], [-4140.1, 2968.6, 'UD@0:5'], [-4010.7, 2969.4, 'U@-1.5:5 D@0:5'], [-4038.9, 2969.2, 'u@-2.5:4 u@2:4 D@2.5:5'],
  [-4098.4, 2976, 'V R@0:3.5 L@0:3.5'], [-4160.3, 2981.4, 'u@-1:3'], [-4025.9, 2982.7, 'V[-6.2:3] R@1:5'], [-4053.1, 2985.8, 'UD@0:5'], [-4039.5, 2995, ''],
  [-4119.9, 2994.8, 'W'], [-4145.4, 2997.8, 'D@1:4.5'], [-4094.4, 2998.7, 'UD@-0.5:4'], [-4011.1, 3003.6, ''], [-4162.9, 3005.6, 'D@-0.5:3.5'],
  [-4120.9, 3014.3, 'u@-1.5:3.5 D@0.5:5'], [-4066.6, 3015.2, 'UD@-0.8:6'], [-4032.8, 3015.1, ''], [-4178.2, 3020.8, 'D@1:5'], [-4158.4, 3023.4, 'flat', undefined, 30],
  [-4140.6, 3023.6, 'W'], [-4119.6, 3028.7, 'UD@0:4.5'], [-4096.3, 3035.2, 'W'], [-4086.9, 3057.6, 'W Hip'],
];
const WALLS = ['#eae7de', '#e6e4dc', '#ebe6d8', '#e3e2dd', '#e6d9b8', '#eae7de', '#dfc182', '#e6e4dc', '#8c4236', '#a9afb0']; // as many of each as in Grimmered, across the motorway

/** Sets looks, roofs and walls; comes after grimmered.js, which gives the houses south of z 3029 walls by lot. Returns how many houses it found. */
export function settle(buildings, chance) {
  const found = settleHouses(buildings, NAMED.map(([house]) => house), LOOKS);
  let villas = 0;
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (x > -39400 || x < -41900 || y > -27800 || y < -31200) continue;
    const house = houseAt(b.look ? NAMED_ROOFS : VILLAS, b.r[0]);
    if (!house) continue;
    const [, , roof, colour, height] = house;
    if (roof !== undefined) { b.gables = roof; b.rs = shapeOf(roof); b.attic = 1; }
    if (b.look) continue; // a named house has its walls from its look
    b.fc = WALLS[Math.floor(chance(b) * WALLS.length)];
    if (colour) b.rc = colour;
    if (height) b.h = height;
    villas++;
  }
  return found + villas;
}
