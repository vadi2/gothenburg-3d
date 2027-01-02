// Which photographed ground lies on the courts, playgrounds and paths of features/far-yards.js. Their lists say only a colour, so it is read off that; a photo is 1 on average and leaves the colour as it is.
export const COURT_PHOTOS = ['asphalt-worn', 'gravel', 'soil', 'lawn', 'concrete-slabs', 'asphalt-new', 'ballast'];
const HARD = 0, GRIT = 1, SOIL = 2, GRASS = 3, SLABS = 4, RUBBER = 5, BALLAST = 6; // HARD: asphalt and concrete. RUBBER: fine and even; on blue `asphalt-worn` looks like water. GRIT: sand and gravel; `soil` is too coarse for sand, it looks like wood chips

// Colours that the rule below gets wrong, by what the lists call them.
const KNOWN = {
  '#70756f': GRIT, '#76746d': GRIT, '#7d7972': GRIT, '#8f7568': GRIT, '#9b8d80': GRIT, '#d6ccb4': GRIT, // the last: the golf course's sand
  '#a08a63': SOIL, '#8a705a': SOIL, '#5c4a3b': SOIL, '#5f5a3c': SOIL, // wood chips, trodden earth, beds
  '#41664a': GRASS, '#445a3c': GRASS, '#5a5644': GRASS, // the artificial turf of the padel cages and of the pitch in Backa, weeds
  '#7f7066': GRIT, '#726a65': GRIT, '#6c5e50': SOIL, '#8b8058': GRASS, // eastern Bergsjön and Utby: pitches of grit, rubble, trodden ground, the dry grass of the solar park
  '#77705a': GRASS, // the scrub by Västkustbanan
  '#7d6e5c': GRASS, // the dead grass of the empty lot at Skälltorp
  '#857b5e': GRASS, '#6d6c49': GRASS, // dry and greener grass on the building ground at Kviberg
  '#8f7068': GRIT, '#7d807f': GRIT, '#938f81': GRIT, '#857c76': GRIT, '#8f6f68': SLABS, '#827e76': GRIT, '#91756d': GRIT, '#8c7a5d': SOIL, '#7d6857': SOIL, '#817c75': GRIT, '#808384': GRIT, // Hökälla and Backa: gravel and red stone, a garden's paving, a paddock
  '#6d6a4c': GRASS, '#5e564d': GRIT, '#736b62': GRIT, '#8b817d': GRIT, '#7f736f': GRIT, // far/kalltorp-from-above.js: brown stone, the grass and the road by the marshalling yard, the gravel field by the beach pitches
  '#a08c84': GRIT, '#bb9779': GRIT, '#a89d8a': GRIT, '#6b6154': SOIL, // Backa: the red pitch, sand in a playground, the haul road and the dug ground on the quay
  '#a0a19e': GRIT, '#8ba077': GRASS, // crushed rock by the harbour, the greens of the driving range at Sörred
  '#9b8f83': GRIT, '#807c75': GRIT, '#7f7a70': GRIT, // the riding ground at Helenedal: sand, the yard round the stables, the pens
  '#7a766f': GRIT, '#96691f': GRIT, '#8f8268': SOIL, '#8d857a': SLABS, // far/eastern-grounds.js: gravel, orange sand, where children have worn the grass away, slabs
  '#625f5b': GRIT, '#686c70': GRIT, // broken stone where a hall stood in Hökälla, and the yard by the harbour railway at Pölsebo
  '#6e6e70': GRIT, // grey gravel under the boats at Långedrag and the cars at Käringberget
  '#87726b': SLABS, // the reddish court at Robertshöjd
  '#77736f': BALLAST, '#99958f': GRIT, '#b1aa97': GRIT, // broken stone between the tracks at Sävenäs, and the gravel roads there
  '#b9a066': RUBBER,
  '#77736b': SLABS, '#77736d': SLABS, '#a59c8a': SLABS, '#a59f94': SLABS, '#b3aa9a': SLABS, '#8d8790': SLABS, '#86756d': SLABS, '#9c877a': SLABS,
  '#978a78': SLABS, '#8a837a': SLABS, '#8f7466': SLABS, '#8f877a': SLABS,
};

/** Grey gravel that cars park on: no bays are painted there (features/far-yards.js). */
export const GREY_GRAVEL = new Set(['#6e6e70', '#7d7972', '#7f7a70', '#807c75']);

/** The place in COURT_PHOTOS of what has this colour ('#rrggbb'). */
export function courtPhoto(colour) {
  if (colour in KNOWN) return KNOWN[colour];
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));
  if (g > r && g > b) return g < 128 && g - b > 33 ? GRASS : RUBBER; // rubber is paler, or bluer
  if (r - b > 39 && r - g < 40) return GRIT;
  return Math.max(r, g, b) - Math.min(r, g, b) > 39 ? RUBBER : HARD; // what is left: red, pink and blue, or grey
}
