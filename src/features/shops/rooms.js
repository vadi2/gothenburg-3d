// Photographed rooms behind the glass (panoramas from Poly Haven, CC0), packed by pipeline/shop_rooms.py in this order.
// They arrive behind the loading screen, after the shops; if they do not, and for a trade without a photo, the drawn rooms show.
import { hash01 } from '../../core/geo.js';
import { FRONTS } from './atlas.js';

// Size of each room in metres, seen from where the camera stood: half the width, depth, height of the lens, and from there to the ceiling.
const SPACES = {
  cafe: [3.2, 2.7, 1.5, 1.6], counter: [3.4, 3.6, 1.5, 1.6], dining: [5, 5, 1.5, 2.6], booths: [4.5, 4.5, 1.5, 1.9],
  kitchen: [3, 4.2, 1.5, 1.7], taps: [4.5, 2.6, 1.5, 2.4], bottles: [4, 4, 1.5, 1.9], home: [4, 3.6, 1.5, 1.7],
  gallery: [5, 5, 1.5, 1.9], office: [4, 8, 1.5, 1.9],
  waiting: [1.5, 2.2, 1.5, 1.2], lobby: [4, 4.5, 1.5, 1.5], gym: [5, 5, 1.5, 1.9], bikes: [4, 3.4, 1.5, 1.5],
  clothes: [4, 3.2, 1.5, 1.9], shoes: [4, 4, 1.5, 1.9], salon: [4.5, 4, 1.5, 1.9],
  parlour: [2.8, 2.6, 1.5, 1.55], bistro: [6, 7, 1.5, 1.7], cabin: [2.6, 3.6, 1.5, 2], lounge: [4.5, 4.5, 1.5, 1.7],
};
const names = Object.keys(SPACES);
// Which photos a trade's window may show, up to three: each shop keeps to one of them. A trade that is not here has the one with its own name.
const PHOTOS = { cafe: ['cafe', 'parlour', 'lounge'], counter: ['counter', 'cabin'], dining: ['dining', 'bistro'], clothes: ['clothes', 'shoes'], salon: ['salon', 'parlour'], barber: ['salon', 'parlour'],
  lobby: ['lobby', 'lounge'], bread: ['counter', 'cabin'], grocery: ['shoes'], books: ['home', 'parlour'], flowers: ['salon', 'cabin'], toys: ['home', 'cabin'],
  screens: ['clothes', 'shoes'], pharmacy: ['waiting'], glasses: ['clothes', 'waiting'], home: ['bikes', 'cabin'], interior: ['home', 'lounge', 'parlour'], footwear: ['clothes', 'shoes', 'cabin'], laundry: ['waiting', 'shoes'], music: ['shoes', 'parlour'], pets: ['clothes', 'shoes'] };
const CHOICES = 6; // so many numbers a shop may draw: each of one, two or three photos comes up equally often
/** The room number of a pane, which its vertex shader takes apart again: metres wide, below 0 if the picture is the other way round, `group` of opening hours, in a hall or not, and which of the photos: STAIRS is none of them but the way up to the flats, drawn by shopStairs() in shops.js. */
export const roomNumber = (s, mirrored, group) => (mirrored ? -1 : 1) * (s.w + 100 * group + (s.indoor ? 1000 : 0) + 10000 * (s.stairs ? STAIRS : Math.floor(hash01('photo' + s.seed) * CHOICES)));
export const STAIRS = 9;
const TABLES = 14, GUESTS = 17, INTERIOR = 19, LAST = 23; // cells after the rooms: the laid tables; the same with two people at each, and with two others; furniture, lamps and rugs; and the last
// What stands in front of a room, from the cells after the rooms, see pipeline/shop_stands.mjs: which cell, how many stand side by side in it,
// about how many metres from one to the next (they spread out over the window on each side of the doorway), metres behind the glass, and how many to go on in the picture from one to the next.
const STANDS = { bikes: [0, 3, 1.3, 0.55, 1], clothes: [1, 6, 1.05, 0.55, 5], shoes: [1, 6, 1.35, 0.55, 5], salon: [2, 3, 1.8, 1.3, 1], barber: [2, 3, 1.6, 1.3, 2],
  grocery: [3, 3, 1.3, 0.6, 1], bread: [4, 3, 1.3, 0.6, 1], books: [5, 3, 1.4, 0.6, 1], flowers: [6, 3, 1.3, 0.6, 1],
  toys: [7, 3, 1.3, 0.6, 1], screens: [8, 3, 1.3, 0.6, 1], pharmacy: [9, 3, 1.25, 0.6, 1], glasses: [10, 3, 1.3, 0.6, 1],
  home: [11, 3, 1.3, 0.6, 1], interior: [INTERIOR, 3, 1.35, 0.6, 1], footwear: [20, 3, 1.3, 0.6, 1], laundry: [21, 3, 1.3, 0.6, 1], music: [12, 3, 1.35, 0.6, 1], pets: [13, 3, 1.3, 0.6, 1],
  office: [15, 2, 2, 1, 1], // desks and shelves of binders
  waiting: [16, 2, 2, 1, 1], // a reception desk and two armchairs
  gym: [22, 3, 1.4, 1, 1], lobby: [LAST, 2, 2.1, 1, 1], // dumbbells, an exercise bike and weights; a hotel's desk and its luggage
  ...Object.fromEntries(['cafe', 'dining', 'booths', 'kitchen', 'counter'].map((n) => [n, [TABLES, 2, 2.1, 1, 2]])) }; // laid tables, all alike in one shop (none in front of the photo `cafe`, see shopStand)
const STAGED = Object.keys(STANDS).filter((n) => STANDS[n][3] < 1); // with a low stage behind the glass
const DESERTED = ['gym', 'kitchen', 'taps'], SEATED = ['cafe', 'dining', 'booths', 'counter']; // where nobody stands about (the bar in `taps` runs right behind the glass), and where fewer do: most sit at the tables
export const COLUMNS = 5; // of the photos' sheet
const ROWS = Math.ceil((names.length + LAST + 1) / COLUMNS);
const LOW = Math.sin(72 * Math.PI / 180), SPAN = LOW + Math.sin(45 * Math.PI / 180); // as in shop_rooms.py
const f = (n) => n.toFixed(4);
const maskOf = (trades) => trades.reduce((m, n) => m | 1 << FRONTS.indexOf(n), 0);

/** shopPhoto(k, o, d, w): colour of the photographed room k where the ray `d` from `o` on the glass ends; false if there is none. All of the photo lies on the walls, floor and ceiling of its room: what stands in it has no depth of its own, for guessed depth tears its outlines. */
export const PHOTO = `uniform sampler2D shopPhotos, shopFolk; uniform float shopPhotoOn;
const int PHOTO_OF[${FRONTS.length * CHOICES}] = int[${FRONTS.length * CHOICES}](${FRONTS.flatMap((n) => Array.from({ length: CHOICES }, (_, i) => names.indexOf(PHOTOS[n]?.[i % PHOTOS[n].length] ?? n))).join(', ')});
const vec4 SPACE_OF[${names.length}] = vec4[${names.length}](${names.map((n) => `vec4(${SPACES[n].map(f).join(', ')})`).join(', ')});
const vec2 SHEET = vec2(${f(COLUMNS)}, ${f(ROWS)}); // cells across and down
/** Which photo is behind the glass; -1: none. choice: the shop's own number, below CHOICES. */
int shopPhotoOf(int room, int choice) { return PHOTO_OF[room * ${CHOICES} + choice]; }
bool shopPhoto(int k, vec3 o, vec3 d, float w, out vec3 c) {
  c = vec3(0.0);
  if (k < 0 || shopPhotoOn < 0.5) return false;
  vec4 s = SPACE_OF[k];
  vec3 p = vec3(o.x - 0.5 * w, o.y - 0.44 - s.z, 0.0); // from the lens, which stood in the middle just behind the glass
  p.xy *= 0.45; // from far beside the lens the photo would be stretched: go only part of the way
  p.y = max(p.y, 0.02 - s.z);
  vec3 away = vec3(d.x < 0.0 ? min(d.x, -1e-4) : max(d.x, 1e-4), d.y < 0.0 ? min(d.y, -1e-4) : max(d.y, 1e-4), d.z);
  vec3 walls = vec3(away.x > 0.0 ? s.x : -s.x, away.y > 0.0 ? s.w : -s.z, s.y), t = (walls - p) / away;
  float far = min(t.x, min(t.y, t.z));
  vec2 cell = vec2(float(k % ${COLUMNS}), float(${ROWS - 1} - k / ${COLUMNS}));
  vec3 h = p + away * far;
  vec2 at = vec2(0.5 + 0.5 * h.x / max(length(h.xz), 1e-3), (h.y / max(length(h), 1e-3) + ${f(LOW)}) / ${f(SPAN)}); // where in the cell the camera saw that place: sines, as in the picture
  at = clamp(at, vec2(0.006, 0.01), vec2(0.994, 0.99));
  c = textureGrad(shopPhotos, (cell + at) / SHEET, dFdx(at) / SHEET, dFdy(at) / SHEET).rgb;
  return true;
}
/** The low stage behind the glass on which that stands: c, or its colour where the ray lands on it. There is none in the doorway (door: from, to). */
vec3 shopStage(int room, vec3 o, vec3 d, vec2 door, vec3 c) {
  float z = d.y < 0.0 ? (0.4375 - o.y) / d.y * d.z : -1.0;
  float x = o.x + d.x * z / d.z;
  if ((${maskOf(STAGED)} >> room & 1) == 0 || z < 0.0 || z > 1.1 || (x > door.x && x < door.y)) return c;
  return vec3(0.27, 0.25, 0.225) * (1.0 - 0.3 * z) * (z > 1.07 ? 0.45 : 1.0);
}
float shopDraw(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
/** People who stand about in the shop, none behind the back wall of its photo: in two rows, now and then one, each of them another. shop: a whole number of its own. Times its alpha.
    They stand little above the threshold (0), or their heads are over the door; at tables, which stand on 0.44, a little higher. */
vec4 shopPeople(int room, int photo, vec3 o, vec3 d, float shop, vec2 gx, vec2 gy) {
  if ((${maskOf(DESERTED)} >> room & 1) == 1) return vec4(0.0);
  bool seated = (${maskOf(SEATED)} >> room & 1) == 1;
  vec4 all = vec4(0.0);
  float busy = seated ? 0.2 : 0.42, ground = seated ? 0.24 : 0.06;
  for (int row = 0; row < 2; row++) {
    float z = row == 0 ? 1.6 : 2.4, every = row == 0 ? 1.7 : 1.5;
    if (z > SPACE_OF[photo].y) break;
    vec2 at = (o + d * (z / d.z)).xy;
    float n = floor(at.x / every), own = shop + n * 7.0 + float(row) * 131.0, y = (at.y - ground) / 2.0;
    if (y < 0.004 || y > 0.99 || shopDraw(own) > busy) continue;
    float x = (at.x - (n + 0.5) * every - (shopDraw(own + 0.3) - 0.5) * (every - 0.8)) / 0.8;
    if (abs(x) > 0.49) continue;
    if (shopDraw(own + 0.6) > 0.5) x = -x;
    float who = mod(shop + n * 5.0 + float(row) * 2.0, 16.0); // of two rows of eight
    vec2 k = vec2(1.0 / 6.4, 1.0 / 4.0);
    vec4 one = textureGrad(shopFolk, (vec2(mod(who, 8.0), 1.0 - floor(who / 8.0)) + vec2(0.5 + x, y)) / vec2(8.0, 2.0), gx * k, gy * k);
    all += (1.0 - all.a) * one.a * vec4(one.rgb, 1.0);
  }
  return all;
}
/** What stands in front of a photographed room: on each side of the doorway (door: from, to) as many as there is room for, none of them stretched. open: there are guests at two of three tables. gx, gy: how o changes from one pixel to the next. */
vec4 shopStand(int room, int photo, vec3 o, vec3 d, float w, vec2 door, bool open, vec2 gx, vec2 gy) {
  const vec2 SIZE = vec2(3.9, 2.4375);
  vec4 s; float skip;
  if (photo == ${names.indexOf('cafe')}) return vec4(0.0); // has tables of its own
${Object.entries(STANDS).map(([n, [cell, many, every, back, next]]) => `  if (room == ${FRONTS.indexOf(n)}) { s = vec4(${names.length + cell}, ${many}, ${f(every)}, ${f(back)}); skip = ${f(next)}; } else`).join('\n')}
  return vec4(0.0);
  vec2 at = (o + d * (s.w / d.z)).xy;
  if (at.x < 0.0 || at.x > w || at.y < 0.4375 || at.y > 2.85 || (at.x > door.x && at.x < door.y)) return vec4(0.0);
  bool past = at.x >= door.y;
  float from = past ? door.y : 0.0, side = past ? w - door.y : min(door.x, w), many = floor(side / s.z + 0.12); // a little closer together rather than one less
  if (many < 1.0) return vec4(0.0);
  float each = side / many, n = floor((at.x - from) / each), x = (at.x - from - (n + 0.5) * each) / SIZE.x * s.y;
  if (abs(x) > 0.49) return vec4(0.0);
  float table = past ? n + floor(door.x / s.z + 0.12) : n; // counted on across the doorway
  if (past) n += 2.0;
  float who = mod(table + floor(fract(sin(w * 91.7 + door.x * 47.3) * 43758.5453) * 3.0), 3.0); // 0: nobody; never the same at two tables side by side
  if (open && s.x == ${f(names.length + TABLES)} && who > 0.5) s.x = ${f(names.length + GUESTS - 1)} + who;
  vec2 q = vec2((mod(n * skip + floor(w * 7.0), s.y) + 0.5 + x) / s.y, clamp((at.y - 0.4375) / SIZE.y, 0.004, 0.99)), k = 1.0 / (SIZE * SHEET);
  return textureGrad(shopPhotos, (vec2(mod(s.x, ${f(COLUMNS)}), ${f(ROWS - 1)} - floor(s.x / ${f(COLUMNS)})) + q) / SHEET, gx * k, gy * k);
}
`;

/** Fetches the photos and hands them to the shader. */
export function loadPhotos(ctx, uniforms) {
  const show = (file, anisotropy, sharp) => async ({ texture }) => {
    const t = await texture(file, { srgb: true, anisotropy });
    const { width, height } = t.image, rows = height / (width / COLUMNS / 1.6); // cells are 1.6 times as wide as high
    if (Math.abs(rows - ROWS) > 0.1) { t.dispose(); throw new Error(`${file} has ${rows.toFixed(1)} rows of rooms, not ${ROWS}`); } // an older one from the browser's cache: better the drawn rooms
    if (uniforms.photos.value && !sharp) { t.dispose(); return; } // the sharp ones were quicker
    ctx.renderer.initTexture(t);
    uniforms.photos.value?.dispose();
    uniforms.photos.value = t;
    uniforms.on.value = 1;
    ctx.mark(sharp ? 'shopPhotosSharp' : 'shopPhotos');
  };
  const folk = (file, anisotropy, sharp) => async ({ texture }) => {
    const t = await texture(file, { srgb: true, anisotropy });
    if (uniforms.folk.value && !sharp) { t.dispose(); return; }
    ctx.renderer.initTexture(t);
    uniforms.folk.value?.dispose();
    uniforms.folk.value = t; // until then all of it is transparent: nobody there
  };
  // Cinematic has a queue of some 25 MB before its sharp photos: until then it shows those of Standard, instead of drawn rooms.
  ctx.later('shop rooms', show('shops/rooms.webp', 2, false), { standard: true, first: true });
  ctx.later('sharp shop rooms', show('cinematic/shops/rooms.webp', 8, true));
  ctx.later('shop people', folk('shops/people.webp', 2, false), { standard: true, first: true });
  ctx.later('sharp shop people', folk('cinematic/shops/people.webp', 8, true));
}
