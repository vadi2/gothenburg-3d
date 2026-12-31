// Shopfronts, name signs, awnings, hanging signs and pavement clutter on real building facades.
// Overture `places` say what kind of business sits where; names are invented (see shops/catalog.js).
import { flatToXZArray, hash01, pointInRing } from '../core/geo.js';
import { NumberList } from '../core/number-list.js';
import { Grid } from '../core/spatial.js';
import { isMeasured } from '../buildings/classify.js';
import { LOOKS } from '../buildings/suburbs.js';
import { canopyOver, shopWall } from '../buildings/districts/shopfront.js';
import { INDUSTRY, WALL, baysOf } from '../buildings/styles.js';
import { LOOKS as TOWN_HOUSES } from '../buildings/districts/eriksberg-rows.js';
import { TYPES, SHOPPING_SQUARES, SHOPPING_STREETS, typeFor, officeLike, HUNG, KNOWN, SAME_CLOTH } from './shops/catalog.js';
import { loadPassages, wallOpenings } from './passages.js';
import { buildAtlas, COOL, looksOf, ROWS, SIGN_ASPECT, SMOOTH, TILED } from './shops/atlas.js';
import { PHOTO, STAIRS, loadPhotos, roomNumber } from './shops/rooms.js';
import { ACROSS, BASICS, housesAcross } from '../buildings/houses-across.js';
import { frontAwning } from './shops/awnings.js';
import { awning, balconiesOf, bayOf, claddingOf, crownOf, floorOf, flushFloor, houseOf, houseFront, modelFront, signFace, windowsOf } from './shops/house.js';
import { onAsphalt, onTrack } from './furniture.js';
import { buildTerrace, planTerraces, terraceGlass, terraceTables, PARASOLS } from './shops/terrace.js';
import { carParks } from '../traffic/car-park-ground.js';
import { furnishYards, LONG, SIX, TOP, yardMaterial } from './shops/yard-cafes.js';
import { lampWallMaterial, lampWalls } from './shops/door-lamps.js';
import { foldingChair, foldingPaint, foldingTable } from './shops/folding.js';
import { drawLongTable, longTablesOf } from './shops/long-tables.js';
import { furnishFields } from './shops/table-fields.js';
import { bucket, bucketsOf } from './shops/flowers.js';
import { FOOT, doorRoom, drawGoods, goodsOf } from './shops/goods.js';
import { LETTERS, letterGlass, letterMaterial, letterSheet } from './shops/lettering.js';
import { signFaces } from './shops/signs.js';
import { addDisplay, displaysOf } from './shops/displays.js';
import { clearTop } from './shops/window-rows.js';
import { hangFlags } from './shops/street-flags.js';
import { hangLights } from './shops/eaves-lights.js';
import { LAMPLIGHT, overLamplight } from '../core/over-lamplight.js';
import { likeMesh } from '../core/warm-programs.js';
import { CAST_LIGHT, HANDED_OVER, HANDOVER, lightFromAbove } from '../core/ground-light.js';

const BANK = 1, ROCK = 1.2;  // metres; the ground before a shop rises no more than this over its threshold, and falls no deeper within 5 m
const YARD = 6000;           // square metres looked through for a way out; the largest closed yard with a front on it has about 4400
const DOOR = 2.6;          // metres; a shop keeps this far from a door that is on the map: some walls draw it in the middle of the nearest bay
const TILE = 200;          // metres; one mesh per tile
const DETAIL = 240;        // metres; beyond this only windows, signs and awnings are drawn, without shadows
const FINE = 170;          // metres; beyond this, small parts are left out in Standard
const INSIDE = 50;          // metres; tables, chairs and rails of a terrace are drawn up to here
const VISIBLE = 500;       // metres; tiles further than this from the camera are hidden
const REACH = 32;          // how far a place may be from its facade
const CENTRE = [80, 420];   // the shopping streets inside the moat; Haga and Avenyn are within a kilometre
const FRONTAGE = 20;       // how far from its centre line a shopping street gets extra shops
// Trades that keep each other company. Two of any other in one row, such as two pharmacies, look like a mistake, and the map sometimes has one shop under two names.
const SIDE_BY_SIDE = new Set(['restaurang', 'bar', 'kafe', 'mode', 'skor', 'frisor', 'second', 'galleri', 'kontor', 'livs']);
const GLAZED = { torgRow: '#d3c8b0', torgRowAcross: '#d3c8b0' }; // looks of houses with glass from end to end on the ground floor, and the colour of the band over it: Guldhedstorget
const SLOT = 6;            // preferred shop width
const NO_SHOPS = new Set(['house', 'detached', 'semidetached_house', 'terrace', 'allotment_house', 'garage', 'garages', 'shed', 'carport',
  'hut', 'church', 'cathedral', 'chapel', 'mosque', 'synagogue', 'school', 'kindergarten', 'hospital', 'greenhouse', 'roof', 'parking', 'stadium', 'bridge', 'religious', 'university', 'college', 'library']);
const VILLAS = new Set(['detached', 'semidetached_house', 'terrace', 'house', 'bungalow']);
// What the list of places has inside these gets no shop, here or next door: firms run from home (`house` also stands for old town houses with shops), cafés and copy rooms of a faculty.
const WITHIN = new Set(['detached', 'semidetached_house', 'terrace', 'religious', 'university', 'college', 'library']);
const SIGHTS = new Set(['historic_site', 'christian_place_of_worship']);
const OWN_FRONT = new Set(['shops', 'arches', 'stonearches', 'arcade', 'portal', 'banded', 'panelled', 'twotone', 'railway', 'flamman', 'kgfront', 'works', 'kvilleFront', 'spanjOffice', 'violetBands', 'roundarches', 'panes']), ownFront = (b) => LOOKS[b.look]?.art?.some((a) => OWN_FRONT.has(a.kind) || (a.kind === 'rows' && !a.foot)); // ground floors that districts/*-art.js draw whole
const BARE = new Set(['oceanen', 'yardEnd', 'lorensLow', 'margarineYard', 'bangatanPainted', 'stureFlats', 'stureFlatsWest', 'stureFlatsMiddle', 'stureFlatsEast', 'kronFlats', 'fairHall', 'pinkHouse', 'milePrinters', 'jagareSheet', 'drBank', 'drOcean', 'drPumps', 'drCinema', 'drYellow', 'drBrick', 'drFruit', 'drStriped', 'drMottled', 'drOffice', 'drOrange', 'drBanded', 'drHarbour', 'kpTowers', ...Object.keys(TOWN_HOUSES)]); // looks of houses with a plain wall: what the list of places has inside them gets no shop, here or next door
// Opening hours, in groups: [closes, opens]. Closing takes an hour, each shop at its own moment, and so does opening.
const HOURS = [[20.5, 7.5], [22, 6.5], [23, 10.5], [1.5, 10.5]];
const HOURS_OF = { livs: 1, gym: 1, restaurang: 2, bar: 3, snabbmat: 3, hotell: 4 }; // the rest: 0; 4 never closes
const hoursOf = (type) => HOURS_OF[type] ?? 0;
/** How far closed, 0 to 1, a group is at this hour of the day. */
const shutAt = ([closes, opens], hour) => {
  const h = (hour - opens + 24) % 24, open = (closes - opens + 24) % 24; // hours since opening, hours open
  return Math.max(0, Math.min(1, h - open, 24 - h));
};
const BACK_STREETS = new Set(['service', 'footway', 'path', 'cycleway', 'track', 'steps']);
const WALKED = (g) => g.level >= 0 && g.cls !== 'motorway' && g.cls !== 'trunk'; // where a customer can come from
const DRIVEN = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street']);

// A window fragment follows the eye ray into a room 3.2 m deep. Units are metres, x runs along the drawing, z inwards.
const ROOM = `uniform float shopGlow; uniform vec3 shopSky; uniform sampler2D shopVacant;
varying float vGlow; varying float vLit; flat varying float vRoom; flat varying float vPhoto; flat varying vec3 vDoor; varying vec3 vRay;
#ifdef SHOP_REFLECT
  uniform samplerCube shopEnv; uniform sampler2D uAcross; varying vec3 vMirror; varying float vAlong; flat varying float vHall;
  ${BASICS}${ACROSS}
#endif
const vec2 ROOMS = vec2(4.0, ${ROWS}.0); // drawn ones, across and down
vec4 shopLayer(vec2 cell, vec2 at, float w, float layer, vec2 gx, vec2 gy) { // drawn rows cover 0.4375 to 2.5375 m
  vec2 q = vec2(clamp(at.x / w, 0.004, 0.996), clamp((at.y - 0.4375) / 2.1, 0.012, 0.988) * 0.5 + layer);
  return textureGrad(map, (cell + q) / ROOMS, gx, gy);
}
/** Tiles, a smooth floor or floorboards, at \`p\` in metres. Joints fade out with \`far\`. */
vec3 shopFloor(vec2 cell, vec2 p, float far) {
  int room = int(cell.x + 0.5) + 4 * (${ROWS - 1} - int(cell.y + 0.5));
  if ((${SMOOTH} >> room & 1) > 0) return vec3(0.27, 0.28, 0.28);
  if ((${TILED} >> room & 1) > 0) return mix(vec3(0.40, 0.36, 0.29), vec3(0.17, 0.15, 0.13), mix(mod(floor(p.x * 3.0) + floor(p.y * 3.0), 2.0), 0.5, far));
  float n = floor(p.x * 7.0), v = fract(sin(n * 12.9898 + floor(p.y * 0.7 + fract(n * 0.37)) * 78.233) * 43758.5453);
  return vec3(0.33, 0.185, 0.09) * mix(0.72 + 0.5 * v, 0.97, far) * (1.0 - 0.45 * (1.0 - far) * step(0.93, fract(p.x * 7.0)));
}
/** What stands in the window. Once a shop has closed, everybody has gone home. */
vec4 shopWindow(vec2 cell, vec2 at, float w, vec2 gx, vec2 gy) {
  if (vLit > 0.75) return shopLayer(cell, at, w, 0.0, gx, gy);
  vec2 q = vec2(clamp(at.x / w, 0.004, 0.996), clamp((at.y - 0.4375) / 2.1, 0.02, 0.98));
  return textureGrad(shopVacant, (cell + q) / ROOMS, gx * vec2(1.0, 2.0), gy * vec2(1.0, 2.0)); // same width, taller cells
}
/** After dark the lamps carry into the corners of rooms that look dim by day: a lit window is the brightest thing in the street. */
vec3 shopLamps(vec3 c) {
  float dim = 1.0 - smoothstep(0.08, 0.5, max(c.r, max(c.g, c.b)) / max(vGlow, 0.05));
  return c * (1.0 + 1.3 * dim * clamp((shopGlow - 0.4) / 0.75, 0.0, 1.0));
}
/** Behind a door to the flats, by the eye ray \`d\` from \`o\`: a tiled hall as wide as \`w\`, painted halfway up, with a lamp, and six steps 2 m in, up to the first door. */
vec3 shopStairs(vec3 o, vec3 d, float w, float far) {
  const float TOP = 2.8, UP = 0.607, LANDING = 1.02, FOOT = 2.0, HEAD = FOOT + LANDING / UP, BACK = HEAD + 1.6;
  float tx = d.x > 1e-4 ? (w - o.x) / d.x : d.x < -1e-4 ? -o.x / d.x : 1e4, ty = d.y > 1e-4 ? (TOP - o.y) / d.y : d.y < -1e-4 ? -o.y / d.y : 1e4;
  float rise = UP * d.z - d.y, ts = rise > 1e-4 ? (o.y + FOOT * UP) / rise : 1e4, tz = BACK / d.z;
  bool flight = ts * d.z < HEAD;
  if (!flight) ts = d.y < -1e-4 ? (LANDING - o.y) / d.y : 1e4;
  float t = min(min(tx, tz), min(ty, ts));
  vec3 h = o + d * t, c;
  float up = clamp(UP * (h.z - FOOT), 0.0, LANDING), corner = min(min(h.x, w - h.x), TOP - h.y);
  if (t == tx || t == tz) { // plaster over oil paint, with a dark line between them that climbs with the stairs
    float v = h.y - up;
    c = mix(vec3(0.17, 0.20, 0.15), vec3(0.55, 0.49, 0.37), smoothstep(1.28, 1.32, v)) * (1.0 - 0.6 * smoothstep(0.035, 0.015, abs(v - 1.3)));
    corner = min(v, t == tz ? corner : min(TOP - h.y, BACK - h.z));
    float side = abs(h.x - 0.5 * w);
    if (t == tz && side < 0.55) c = side < 0.45 ? vec3(0.23, 0.13, 0.07) : vec3(0.42, 0.38, 0.29);
  } else if (t == ts && !flight) c = vec3(0.30, 0.28, 0.25);
  else if (t == ts) c = vec3(0.34, 0.33, 0.30) * mix(mix(0.45, 1.0, step(0.55, fract((h.z - FOOT) / 0.28))), 0.75, far); // light treads, risers in their own shade
  else if (d.y < 0.0) c = mix(vec3(0.42, 0.39, 0.33), vec3(0.13, 0.12, 0.11), mix(mod(floor(h.x * 4.0) + floor(h.z * 4.0), 2.0), 0.5, far));
  else c = mix(vec3(0.5, 0.47, 0.4), vec3(2.4, 2.1, 1.6), 1.0 - smoothstep(0.13, 0.17, length(h.xz - vec2(0.5 * w, 1.3))));
  vec3 lamp = h - vec3(0.5 * w, 2.5, 1.3);
  return c * (0.6 + 0.4 * smoothstep(0.0, 0.4, corner)) * (0.25 + 1.1 / (1.0 + dot(lamp, lamp)));
}
${PHOTO}vec3 shopInside() {
  const float DEEP = 3.2, FLOOR = 0.44, TOP = 2.8, SHOW = 0.55;
  vec2 grid = vMapUv * ROOMS, cell = floor(grid), gx = dFdx(vMapUv), gy = dFdy(vMapUv);
  float w = abs(vRoom);
  vec3 o = vec3(fract(grid) * vec2(w, 2.8), 0.0), d = normalize(vRay);
  d.x *= sign(vRoom); d.z = max(d.z, 0.02);
  if (vPhoto > ${STAIRS}.0 - 0.5) return shopStairs(o, d, w, clamp(fwidth(o.x) * 12.0, 0.0, 1.0)) * vColor.rgb * vGlow * (0.2 + 0.86 * shopGlow);
  vec3 real;
  int room = int(cell.x + 0.5) + 4 * (${ROWS - 1} - int(cell.y + 0.5));
  int k = shopPhotoOf(room, int(vPhoto + 0.5));
  bool photo = shopPhoto(k, o, d, w, real), open = vLit > 0.75;
  if (photo) {
    vec2 ox = dFdx(o.xy), oy = dFdy(o.xy);
    if (open) { vec4 m = shopPeople(room, k, o, d, vDoor.z, ox, oy); real = real * (1.0 - m.a) + m.rgb; }
    vec4 m = shopStand(room, k, o, d, w, vDoor.xy, open, ox, oy); real = mix(shopStage(room, o, d, vDoor.xy, real), m.rgb, m.a);
  }
  real *= vColor.rgb * vGlow * (0.2 + 0.86 * shopGlow) * mix(1.0, vLit, 0.5);
  if (photo && fwidth(o.y) > 0.045) return shopLamps(real);
  // Nearest of back wall, side wall and floor or ceiling.
  if (fwidth(o.y) > 0.045) { // far away: just the two layers, flat
    vec4 m = shopWindow(cell, o.xy, w, gx, gy);
    return shopLamps((shopLayer(cell, o.xy, w, 0.5, gx, gy).rgb * (1.0 - m.a) + m.rgb) * 0.8 * vColor.rgb * vGlow * (0.2 + 0.86 * shopGlow) * mix(1.0, vLit, 0.5));
  }
  vec3 c = real;
  if (!photo) {
  float tz = DEEP / d.z, tx = ((d.x > 0.0 ? w : 0.0) - o.x) / (abs(d.x) < 1e-4 ? 1e-4 : d.x), ty = ((d.y > 0.0 ? TOP : FLOOR) - o.y) / (abs(d.y) < 1e-4 ? 1e-4 : d.y);
  if (ty < 0.0) ty = 1e4; // the strip of glass below the floor
  if (tx < 0.0) tx = 1e4; // looking straight in
  float t = min(tz, min(tx, ty));
  vec3 h = o + d * t;
  float near = fwidth(o.x) * 12.0;
  // One texture read: the wall, the shelves going on round the corner, or a bare spot that gives the room its tone.
  c = shopLayer(cell, t == tz ? h.xy : t == tx ? vec2(0.05 * w + h.z * 0.6, h.y) : vec2(w * 0.97, 2.3), w, 0.5, gx, gy).rgb;
  if (t == tz) {}
  else if (t == tx) c *= 0.8;
  else if (d.y < 0.0) c = shopFloor(cell, h.xz, clamp(near, 0.0, 1.0)) * (0.4 + 1.1 * dot(c, vec3(0.333)));
  else { // ceiling with a row of lamps
    vec2 l = vec2(fract(h.x / 1.3) - 0.5, fract(h.z / 1.6) - 0.5) * vec2(1.3, 1.6);
    c = mix(c * 0.7 + 0.12, vec3(2.4, 2.1, 1.6), 1.0 - smoothstep(0.10, 0.17, length(l)));
  }
  // Corners are darker, and so is the far end; pools of light on the wall under each lamp.
  float corner = min(min(h.x, w - h.x), min(h.y - FLOOR, TOP - h.y));
  c *= 0.62 + 0.38 * smoothstep(0.0, 0.5, t == tz ? min(corner, 1.0) : min(DEEP - h.z, 1.0));
  c *= (1.05 - 0.13 * h.z) * (0.9 + 0.2 * cos(h.x * 4.83 + 3.14159) * smoothstep(1.0, 2.6, h.y));
  #ifdef SHOP_SHARP // soft shadows of what stands in the window, on the floor around it and on the wall behind
    float shade = shopWindow(cell, t == tz ? h.xy + vec2(0.12, 0.3) : vec2(h.x, 0.6), w, gx * 14.0, gy * 14.0).a;
    c *= 1.0 - shade * (t == tz ? 0.22 : t != tx && d.y < 0.0 ? 0.6 * smoothstep(0.75, 0.05, abs(h.z - SHOW - 0.1)) : 0.0);
  #endif
  // What stands in the window.
  vec3 s = o + d * (SHOW / d.z);
  if (s.x > 0.0 && s.x < w && s.y > 0.4375 && s.y < 2.53) {
    vec4 m = shopWindow(cell, s.xy, w, gx, gy);
    c = c * (1.0 - m.a) + m.rgb; // the texture is premultiplied, so edges have no halo
  }
  c *= vColor.rgb * vGlow * (0.2 + 0.86 * shopGlow) * mix(1.0, vLit, 0.5);
  }
  return shopLamps(c);
}
/** The room behind the glass, and what the glass mirrors: sky above the houses across the street, and the road with parked cars before them. */
vec3 shopRoom() {
  vec3 c = shopInside(), d = normalize(vRay);
  float slant = 1.0 - abs(d.z), mirror = 0.05 + 0.75 * slant * slant * slant * slant, x = fract(vMapUv.x * ROOMS.x) * abs(vRoom), y = fract(vMapUv.y * ROOMS.y) * 2.8;
  vec3 street = shopSky * mix(0.28, 1.0, smoothstep(-0.05, 0.3, d.y + 0.05 * sin(x * 1.7)));
  #ifdef SHOP_REFLECT
    mirror = 0.2 + 0.8 * slant * slant * slant * sqrt(slant); // more than glass gives (0.08; the windows of flats have 0.13): by day the street is far brighter than any room
    vec3 up = normalize(vMirror);
    up.y = max(up.y, 0.12);
    street = textureLod(shopEnv, up, 0.7).rgb;
    float grey = dot(street, vec3(0.3, 0.59, 0.11)), px = fwidth(y);
    if (vHall > 0.5) street = vec3(0.3) * smoothstep(-0.5, 0.5, d.y); // indoors: a light ceiling, a darker floor
    else {
      vec2 at = vec2(vAlong, y), hit = at + d.xy * 17.0 / max(d.z, 0.06);
      // Large panes sag a little, and the one in the door never hangs quite in line with the window.
      hit += 0.13 * sin(vec2(at.x * 1.9 + at.y * 2.7, at.x * 2.3 - at.y * 1.7)) + (x > vDoor.x && x < vDoor.y ? vec2(0.7, 0.25) : vec2(0.0));
      vec4 house = fAcross(hit, 0.37, px * 2.0 + 0.02);
      if (px < 0.045 && hit.y < 2.2) house.rgb = fStreet(house.rgb, at, hit, max(y, 0.1), 0.37, px * 2.0);
      street = mix(mix(street, vec3(grey), 0.3), house.rgb * grey * 2.3, house.a);
    }
  #endif
  return mix(c, street, mirror);
}
`;

const CLOTH = 1, WOOD = 2, BOARD = 3, METAL = 4, STONE = 5, STEP = 6, PAINTED = 7, SHEET = 8; // SHEET: painted aluminium in panels, see Builder.sheets(); WOOD: grain runs up; BOARD: grain runs along the wall; PAINTED: joinery under gloss paint; 10 to 19: photographed deck boards, see Builder.board()
// Surface detail for woodwork, awnings and metal, in metres on the surface. Fades out before it is finer than a pixel.
const SURFACE = `varying float vKind; varying vec3 vAt; varying vec3 vEye;
varying vec2 vFace; // the two metres of the face itself: along and up, or along and out on top
uniform vec3 shopSky; uniform float shopFine;
Photo hewn = PHOTO_NONE;
vec2 hewnX, hewnY;
float shopHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1097)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float shopNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f);
  return mix(mix(shopHash(i), shopHash(i + vec2(1, 0)), f.x), mix(shopHash(i + vec2(0, 1)), shopHash(i + vec2(1, 1)), f.x), f.y);
}
vec3 shopSurface(vec3 c, vec3 at, float px) {
  float close = 1.0 - smoothstep(0.004, 0.03, px), fine = (1.0 - smoothstep(0.001, 0.005, px)) * shopFine;
  if (vKind < 1.5) { // awning cloth: soft folds, rain marks towards the edge, weave
    float fold = sin(at.x * 9.0 + 2.0 * shopNoise(at.xy * 1.5)) * 0.5 + 0.5;
    c *= 0.9 + 0.14 * fold * close - 0.16 * shopNoise(vec2(at.x * 7.0, at.y * 1.3)) * smoothstep(2.75, 2.2, at.y);
    if (fine > 0.0) c *= 1.0 + 0.10 * fine * (sin(at.x * 1250.0) * sin((at.y + at.z) * 1250.0));
  } else if (vKind < 1.9) { // joinery under several coats of paint: the brush shows a little, no grain, and some shade at the foot
    c *= 1.0 + 0.06 * close * (shopNoise(at.xy * vec2(23.0, 3.0)) - 0.5);
    c *= 0.86 + 0.14 * smoothstep(-0.1, 0.4, at.y);
  } else if (vKind < 3.5) { // wood of crates and tubs, and boarded walls: grain, brush marks, bare edges and dirt low down
    vec2 g = vKind < 2.5 ? at.xy : at.yx;
    float grain = shopNoise(vec2(g.x * 90.0, g.y * 2.5)), broad = shopNoise(vec2(g.x * 14.0, g.y * 0.9) + 7.0);
    c *= 1.0 + close * (0.30 * (grain - 0.5) + 0.22 * (broad - 0.5));
    float worn = smoothstep(0.66, 0.9, shopNoise(vec2(g.x * 60.0, g.y * 9.0) + 31.0)) * smoothstep(0.45, 0.0, at.y);
    c = mix(c, vec3(0.30, 0.23, 0.16), 0.4 * worn * close);
    c *= 0.72 + 0.28 * smoothstep(-0.1, 0.5, at.y);
  } else if (vKind < 3.85) { // painted sheet: smooth, a dark joint of 6 mm between the panels, no two quite the same tone, and some shade at the foot
    float side = abs(fract(vFace.x + 0.5) - 0.5), wide = fwidth(vFace.x);
    c *= 0.98 + 0.04 * shopHash(vec2(floor(vFace.x), 3.0));
    c *= 1.0 - 0.6 * close * smoothstep(0.0025 + wide, 0.0025, side) * min(1.0, 0.005 / max(wide, 1e-5));
    c *= 0.88 + 0.12 * smoothstep(-0.1, 0.5, at.y);
  } else if (vKind < 4.5) c *= 0.9 + 0.2 * shopNoise(vec2(at.x * 260.0, at.y * 6.0)) * close; // brushed metal
  else if (vKind > 9.5) { // boards of a deck, 14 cm wide, two from each of the five in the photo (0.3 m), clear of the gaps between those
    float n = floor(vKind - 9.5);
    if (photoOn > 0.0) hewn = photoFixed(1, vec2(0.3 * floor(n * 0.5) + 0.13 * mod(n, 2.0) + 0.014 + vFace.y, vFace.x + 1.7 * n), hewnX, hewnY);
    c *= mix(vec3(1.0), hewn.tint, photoOn);
  } else { // granite, each stone cut from the inside of one of the six slabs in the photo (0.6 x 0.9 m), no two quite alike
    vec2 stone = vec2(0.34, 0.72); // up and along
    float row = floor(vFace.y / 0.34), x = vFace.x / 0.72 + 0.5 * mod(row, 2.0);
    vec2 cell = fract(vec2(vFace.y / 0.34, x)) * stone;
    vec2 edge = min(cell, stone - cell);
    if (vKind > 5.5) { // steps: long stones, joints only across, and never in line with those of the next step (0.26: see houseFront)
      row = floor((at.z - 0.101) / 0.26); x = vFace.x / 0.8 + 0.37 * row;
      cell = vec2(mod(vFace.y, 0.45), fract(x) * 0.8);
      edge = vec2(1.0, min(cell.y, 0.8 - cell.y) * 1.8);
    }
    float joint = close * smoothstep(0.011, 0.004, min(edge.x, edge.y)), id = shopHash(vec2(floor(x), row) + 5.0);
    if (photoOn > 0.0) {
      float slab = floor(id * 5.99);
      hewn = photoFixed(0, vec2(mod(slab, 3.0) * 0.6, floor(slab / 3.0) * 0.9) + 0.07 + cell, hewnX, hewnY);
    }
    c *= 0.86 + 0.3 * id;
    if (photoOn < 1.0) c *= mix(1.0 + close * (0.30 * (shopNoise(vFace * 55.0) - 0.5) + 0.24 * (shopNoise(vFace * 5.0) - 0.5)), 1.0, photoOn);
    c *= mix(vec3(1.0), hewn.tint, photoOn);
    c *= 1.0 - 0.5 * joint;
  }
  return c;
}
`;

// After closing: awnings wind in to the wall, and what stands on the pavement goes indoors. `away` holds the wall's
// outward direction (x, z), when: +t for an awning, -t for a thing outside, t running from 0 to 1 over the closing hour, and its group in HOURS.
const AWAY_PARS = 'attribute vec4 away;\nuniform vec4 shopShuts;\nfloat shutNow(float g) { return g > 3.5 ? 0.0 : shopShuts[int(g + 0.5)]; }';
const AWAY = `float shopShut = shutNow(away.w * 127.0);
if (away.z < 0.0) { if (shopShut > -away.z) transformed = vec3(0.0); } // no size, so nothing is drawn
else if (away.z > 0.0) {
  float wound = smoothstep(away.z, away.z + 0.2, shopShut) * clamp((at.z - 0.28) / 0.97, 0.0, 1.0);
  transformed += vec3(-0.85 * away.x, 0.44, -0.85 * away.y) * wound;
}`;

export default {
  name: 'shops',
  // Registers early, while the scene is still cheap to draw; the real work waits until every feature is ready,
  // so terrain, building colliders and roads are all in place by then.
  order: 1,
  async init(ctx) {
    const { THREE } = ctx, granite = ctx.materials.use(['granite-slabs', 'timber']), yardWood = yardMaterial(ctx);
    const [{ places }, { buildings }, { segments }] = await Promise.all([ctx.load('places'), ctx.load('buildings'), ctx.load('roads'), signFaces()]);
    // Matching ~10 000 places to facades takes about half a second, so it runs in slices after the game is
    // ready instead of delaying the first ride. The result does not depend on frame rate or position.
    let asphalt; // where car parks are
    ctx.load('landuse').then((d) => carParks(d.landuse)).then((at) => { asphalt = at; }, () => { asphalt = null; }); // parked.js says why, and lays none
    let gateways = null, atlas = null, mapped = null, displays = []; // mapped: where trees will stand
    const seating = (ctx.seating = { done: false }); // street-details.js waits for this: bins and racks go round the tables
    let matching = (function* () {
      let built = !ctx.buildings?.ready;
      ctx.buildings?.ready?.then(() => { built = true; }, () => { built = true; });
      while (!built) yield true; // the extruder's worker knows what hangs before its walls, and where their windows are. The landmarks (ctx.modelBays) are there: landmarks-ready.js
      while (ctx.outskirtsComing) yield true; // no shopfront against a house just beyond the map
      const shops = yield* placeShops(ctx, places, buildings, segments, (b) => gateways.get(b)?.runs);
      yield* planTerraces(ctx, shops, mapped);
      seating.placed = true; // people.js looks again at which footways are free
      atlas = yield* buildAtlas(THREE, ctx.renderer, ctx.quality === 'cinematic');
      atlas.letters = yield* letterSheet(THREE, ctx.renderer, ctx.quality === 'cinematic');
      // Tables go between the lamps, benches and trees: see elbow-room.js. However long a slow machine takes for them.
      while (ctx.furniture && !ctx.furniture.done) yield true;
      while (ctx.treesComing || ctx.trackBedsComing) yield true;
      while (ctx.streetDetails && !ctx.streetDetails.pavedAt && !ctx.streetDetails.done) yield true; // knows how high the pavements are
      while (asphalt === undefined || ctx.baysComing) yield true; // nobody sits in a parking bay
      while (ctx.postsIndexed === false) yield true; // posts.js takes one list a frame: the bollards of a square are in it
      yield* publishTables(ctx, shops, atlas, asphalt);
      yield;
      yield* furnishYards(ctx, yardWood);
      // types: right, because this runs in the frames after init, which makes the glass
      yield* furnishFields(ctx, yardWood, pavingOn(ctx, asphalt), clearMat);
      yield;
      hangFlags(ctx, segments);
      endFronts(ctx, shops);
      displays = yield* displaysOf(ctx, shops);
      ctx.buildings?.ready?.then(() => hangLights(ctx)); // not if they could not be built
      return shops;
    })();
    // Cinematic: gloss paint and metal reflect the real sky. Standard keeps a cheap hint of it.
    // `standMat`: the same for what stands on the pavement, which is drawn after the light on the ground.
    const [mat, standMat] = ['shopfronts', 'shops, on the pavement'].map((name) => (ctx.quality === 'cinematic' ? new THREE.MeshStandardMaterial({ name, vertexColors: true, roughness: 1, metalness: 0 }) : new THREE.MeshLambertMaterial({ name, vertexColors: true })));
    const tiles = new Map();
    const open = (shops) => {
      const count = {};
      const tileAt = ({ x, z }) => {
        const ix = Math.floor(x / TILE), iz = Math.floor(z / TILE), key = ix + ',' + iz;
        let t = tiles.get(key);
        if (!t) tiles.set(key, (t = { x: (ix + 0.5) * TILE, z: (iz + 0.5) * TILE, shops: [], displays: [], mesh: null }));
        return t;
      };
      for (const d of displays) tileAt(d).displays.push(d);
      for (const s of shops) {
        tileAt(s).shops.push(s);
        count[s.type] = (count[s.type] || 0) + 1;
      }
      vacant.value = atlas.vacant;
      if (ctx.quality === 'cinematic') { paneMat.defines = { ...paneMat.defines, SHOP_SHARP: '' }; paneMat.needsUpdate = true; }
      mat.map = standMat.map = atlas.texture; letterMat.map = atlas.letters.texture; paneMat.map = atlas.rooms;
      ctx.sky?.reflect?.(mat); ctx.sky?.reflect?.(standMat);
      const mirror = new THREE.MeshStandardMaterial(); // only to borrow the sky from, as buildings.js does
      ctx.sky?.reflect?.(mirror);
      if (mirror.envMap) { paneMat.defines = { ...paneMat.defines, SHOP_REFLECT: '' }; env.value = mirror.envMap; paneMat.needsUpdate = true; }
      const front = likeMesh(mat), stand = overLamplight(likeMesh(standMat));
      const lettered = likeMesh(letterMat); lettered.receiveShadow = true;
      front.castShadow = stand.castShadow = true;
      front.customDepthMaterial = stand.customDepthMaterial = depth;
      for (const m of [front, stand, likeMesh(paneMat), likeMesh(clearMat), likeMesh(lampMat), lettered]) ctx.prepare(m);
      ctx.stats.shops = shops.length;
      ctx.stats.shopTiles = tiles.size;
      ctx.stats.shopTypes = count;
      for (const s of shops) s.door = doorOf(s);
      ctx.shops = shops; // [{x, y, z, nx, nz, w, type, name, door}] for tests and other features; door: metres along the front from its middle, (nz, -nx) is that way
      ctx.buildings?.ready?.then(() => clearSteps(ctx.buildings.group, shops));
      loadPhotos(ctx, { photos, folk, on: photosOn });
      ctx.mark('shopsOpen');
    };

    const glow = { value: 0.4 }, shuts = { value: new THREE.Vector4() }, vacant = { value: null }, env = { value: null }, photos = { value: null }, folk = { value: null }, photosOn = { value: 0 }, across = housesAcross(ctx.later); // shuts: how far closed each group in HOURS is
    const sky = { value: new THREE.Color() };
    // Per-vertex glow keeps signs readable in shade and lit after dark, without a second texture.
    // Negative glow: closes in the evening. Closed shops also look darker (vLit).
    const LIT = 'attribute float glow;\nvarying float vGlow;\nvarying float vLit;';
    // Between -1 and -1.5: lamps stay on after closing, from faint (-1) to as bright as before (-1.5), see afterHours().
    const LIT_MAIN = `bool shopNight = glow < -1.001 && glow > -1.5;
float shopClosed = 1.0 - (shopNight ? 0.5 : 0.84) * shopShut, shopStays = 1.0 - shopShut * (1.0 + 2.0 * (glow + 1.0));
vLit = glow < 0.0 && glow > -1.5 ? sqrt(shopClosed) : 1.0;
vGlow = glow < 0.0 ? (shopNight ? 0.9 * shopStays : -glow * shopClosed) : glow;`;
    mat.onBeforeCompile = standMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, granite.uniforms);
      sh.uniforms.shopShuts = shuts; sh.uniforms.shopGlow = glow; sh.uniforms.shopSky = sky; sh.uniforms.shopFine = { value: ctx.quality === 'cinematic' ? 1 : 0 };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind;\nattribute vec3 at;\nvarying float vKind;\nvarying vec3 vAt;\nvarying vec3 vEye;\nvarying vec2 vFace;\n' + AWAY_PARS + '\n' + LIT)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + AWAY + '\n' + LIT_MAIN + '\nvKind = kind > 99.5 ? kind * 0.01 - 1.0 : kind == 7.0 ? 1.75 : kind == 8.0 ? 3.7 : kind; vAt = at; vFace = abs(normal.y) > 0.5 ? at.xz : abs(dot(normal.xz, away.xy)) > 0.5 ? at.xy : at.zy; vEye = position - cameraPosition;\nif (glow < -1.5) { vGlow = 0.5; if (shopClosed > 0.6) transformed -= normal * 0.06; }'); // -2: door sign, behind the glass until then
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float shopGlow;\nvarying float vGlow;\nvarying float vLit;\n' + granite.glsl + SURFACE)
        .replace('#include <color_fragment>', `#include <color_fragment>
diffuseColor.rgb *= vLit;
float shopPx = length(vEye) * 0.0012; // metres per pixel, near enough
hewnX = dFdx(vFace.yx); hewnY = dFdy(vFace.yx);
if (vKind > 0.5 && shopPx < 0.06) diffuseColor.rgb = shopSurface(diffuseColor.rgb, vAt, shopPx);`)
        .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
if (vKind > 4.5) roughnessFactor = mix(0.9, hewn.roughness, photoOn); // stone
else if (vKind > 3.85) { roughnessFactor = 0.34; metalnessFactor = 0.85; }
else if (vKind > 1.5) roughnessFactor = 0.42 + 0.3 * shopNoise(vAt.xy * vec2(5.0, 3.0)); // gloss paint, worn dull in places`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if (photoOn > 0.0 && vKind > 4.5 && shopPx < 0.03) normal = photoBend(normal, -vViewPosition, hewnX, hewnY, hewn.tilt * photoOn);`)
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(1.0, hewn.occlusion, photoOn);')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += diffuseColor.rgb * vGlow * shopGlow;
if (vKind > 0.01 && vKind < 0.5) totalEmissiveRadiance += diffuseColor.rgb * vGlow * vKind * 6.0 * clamp((shopGlow - 0.4) / 0.75, 0.0, 1.0); // a sign with a light of its own
#ifndef STANDARD
if (vKind > 1.5 && vKind < 4.5) { // gloss paint and metal pick up the sky at a slant
  float slant = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition)));
  totalEmissiveRadiance += shopSky * (vKind > 3.85 ? diffuseColor.rgb * (0.4 + 1.2 * slant * slant) : vec3(0.22 * slant * slant * slant * slant));
}
#endif`);
    };
    // Shadows follow the awnings and the things that are put away.
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    depth.onBeforeCompile = (sh) => {
      sh.uniforms.shopShuts = shuts;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 at;\n' + AWAY_PARS)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + AWAY);
    };
    // The glass is a mesh of its own: a room lit by its own lamps needs no sun or shadows, which saves more than the extra draw call.
    const paneMat = new THREE.MeshBasicMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -2 }); // from far away still before a model's own glass, 1 cm behind
    paneMat.onBeforeCompile = (sh) => {
      sh.uniforms.shopShuts = shuts;
      sh.uniforms.shopVacant = vacant; sh.uniforms.shopPhotos = photos; sh.uniforms.shopFolk = folk; sh.uniforms.shopPhotoOn = photosOn; sh.uniforms.shopEnv = env; sh.uniforms.uAcross = across; sh.uniforms.shopGlow = glow; sh.uniforms.shopSky = sky;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float room;\nattribute vec3 doorway;\nflat varying float vRoom;\nflat varying float vPhoto;\nflat varying vec3 vDoor;\nvarying vec3 vRay;\n#ifdef SHOP_REFLECT\nvarying vec3 vMirror;\nvarying float vAlong;\nflat varying float vHall;\n#endif\n' + AWAY_PARS + '\n' + LIT)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat shopShut = shutNow(mod(floor(abs(room) / 100.0), 10.0));\n' + LIT_MAIN + `
vRoom = sign(room) * mod(abs(room), 100.0); // the rest of it: see roomNumber() in rooms.js
vPhoto = floor(abs(room) / 10000.0);
vDoor = doorway; // from, to, and a number of the shop's own for who is in it
vec3 toShop = position - cameraPosition; // tiles are never moved: local is world
vRay = vec3(dot(toShop, vec3(normal.z, 0.0, -normal.x)), toShop.y, -dot(toShop, normal));
#ifdef SHOP_REFLECT
vMirror = reflect(toShop, normal);
vAlong = dot(position, vec3(normal.z, 0.0, -normal.x));
vHall = step(1000.0, mod(abs(room), 10000.0));
#endif`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\n' + ROOM)
        .replace('#include <map_fragment>', '').replace('#include <color_fragment>', 'diffuseColor.rgb = shopRoom();');
    };
    // Light falling out of the windows onto the pavement: additive, drawn only after dark and close by.
    const spillMat = new THREE.ShaderMaterial({
      name: 'shop-light', uniforms: { ...HANDOVER, shopShuts: shuts, uLamps: { value: 0 } }, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false,
      polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
      vertexShader: `attribute vec3 color; attribute float hours, stays; varying vec3 vLight; varying float vHigh;
        ${AWAY_PARS}
        ${HANDED_OVER}
        void main() {
          vLight = color * mix(1.0, stays, shutNow(hours)) * handedOver(position.xz, 0.0); // goes out with the shop
          vHigh = position.y - uLitBase;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `uniform float uLamps; varying vec3 vLight; varying float vHigh;
        ${CAST_LIGHT}
        void main() {
          #ifdef FROM_ABOVE
            gl_FragColor = castLight(vLight * 9.0 * uLamps, vHigh);
          #else
            gl_FragColor = sRGBTransferOETF(vec4(vLight * uLamps, 1.0));
          #endif
        }`,
    });
    const clearMat = terraceGlass(THREE, sky), letterMat = letterMaterial(THREE, { shuts, glow, pars: AWAY_PARS, lit: LIT, litMain: LIT_MAIN }), lampMat = lampWallMaterial(THREE);
    const group = new THREE.Group();
    group.name = 'shops';
    ctx.scene.add(group);

    // A tile is built the first time the camera comes near (nearest first), so shops far away cost neither load
    // time nor memory. A busy tile takes 40 ms, so it is made in steps over several frames and shown when complete.
    let job = null;
    function* build(t) {
      const b = new Builder(THREE, atlas.white), p = new Builder(THREE, atlas.white), clear = new Builder(THREE, atlas.white), stand = new Builder(THREE, atlas.white), letters = new Builder(THREE);
      t.inside = [];
      for (const s of t.shops) {
        const inside = s.terrace && new Builder(THREE, atlas.white);
        buildShop(b, p, s, atlas, clear, inside, stand, letters);
        yield;
        if (!inside) continue;
        const m = new THREE.Mesh(yield* inside.geometry(), mat);
        m.receiveShadow = true; m.customDepthMaterial = depth; m.matrixAutoUpdate = false; m.userData.at = s;
        t.inside.push(m);
      }
      for (const d of t.displays) addDisplay(p, d, atlas.fronts[d.look], lampsOf(d), hoursOf(d.type));
      yield;
      const front = yield* b.geometry(), glass = yield* p.geometry(true), light = yield* spillGeometry(ctx, [...t.shops, ...t.displays.filter((d) => !d.stairs)]), panes = clear.pos.length ? yield* clear.geometry() : null, standing = stand.pos.length ? yield* stand.geometry() : null, lettering = letters.pos.length ? yield* letters.geometry() : null;
      yield;
      // From here on without a pause: the loop below takes a tile with a mesh for a finished one.
      t.mesh = new THREE.Mesh(front, mat);
      t.mesh.receiveShadow = true;
      t.mesh.customDepthMaterial = depth;
      t.mesh.userData.coarse = b.idx.length;
      t.mesh.matrixAutoUpdate = false;
      group.add(t.mesh);
      t.panes = new THREE.Mesh(glass, paneMat);
      t.panes.matrixAutoUpdate = false;
      group.add(t.panes);
      if (lettering) {
        t.letters = new THREE.Mesh(lettering, letterMat);
        t.letters.name = 'shops-lettering'; t.letters.renderOrder = LAMPLIGHT / 3; // after the lamplight and what stands in it, before the clear glass of the terraces
        t.letters.receiveShadow = true; t.letters.matrixAutoUpdate = false;
        group.add(t.letters);
      }
      if (panes) {
        group.add(...t.inside);
        t.clear = new THREE.Mesh(panes, clearMat);
        t.clear.matrixAutoUpdate = false;
        group.add(t.clear);
      }
      if (standing) {
        t.stand = overLamplight(new THREE.Mesh(standing, standMat));
        t.stand.name = 'shops-standing';
        t.stand.receiveShadow = true; t.stand.customDepthMaterial = depth; t.stand.matrixAutoUpdate = false;
        group.add(t.stand);
      }
      t.spill = new THREE.Mesh(light, spillMat);
      t.spill.matrixAutoUpdate = false;
      t.spill.visible = false;
      t.spill.renderOrder = LAMPLIGHT;
      group.add(t.spill);
      lightFromAbove(t.spill);
      const walls = lampWalls(THREE, t.shops);
      if (walls) { const lit = new THREE.Mesh(walls, lampMat); lit.matrixAutoUpdate = false; lit.renderOrder = LAMPLIGHT; t.spill.add(lit); } // seen when the spill is
    }
    const fine = ctx.quality === 'cinematic' ? DETAIL : FINE;
    let held = false;
    ctx.onUpdate(() => {
      if (matching) {
        if (!gateways) { // asked for only now, because landmarks change the list of buildings while loading
          gateways = new Map();
          held = true;
          Promise.all([loadPassages(ctx).then((r) => { gateways = r.byBuilding; }), ctx.load('trees').then((d) => { mapped = d.trees; })]).catch(() => {}).finally(() => { held = false; });
        }
        if (held) return;
        let step;
        ctx.spare(() => { step = matching.next(); return step.done || step.value; }, 2); // true: it waits for the lamps
        if (step?.done) { matching = null; try { open(step.value); } finally { seating.done = true; } }
        return;
      }
      const c = ctx.camera.position, night = ctx.sky?.night ?? 0, lamps = ctx.sky?.lamps ?? 0, hour = ctx.sky?.time ?? 12;
      glow.value = 0.4 + 0.75 * lamps;
      HOURS.forEach((h, i) => shuts.value.setComponent(i, shutAt(h, hour)));
      spillMat.uniforms.uLamps.value = lampMat.uniforms.lamps.value = lamps;
      sky.value.setRGB(0.5, 0.62, 0.78).multiplyScalar(Math.max(0.02, 1 - night));
      let next = null, nd = VISIBLE;
      for (const t of tiles.values()) {
        const d = Math.hypot(t.x - c.x, t.z - c.z, c.y);
        if (t.mesh) {
          t.mesh.visible = t.panes.visible = d < VISIBLE;
          if (t.clear) t.clear.visible = d < FINE;
          for (const m of t.inside) {
            const e = Math.hypot(m.userData.at.x - c.x, m.userData.at.y - c.y, m.userData.at.z - c.z);
            m.visible = e < INSIDE; m.castShadow = e < INSIDE / 2;
          }
          t.mesh.castShadow = d < DETAIL;
          if (t.letters) t.letters.visible = d < LETTERS;
          if (t.stand) { t.stand.visible = d < fine; t.stand.castShadow = t.mesh.castShadow; }
          t.spill.visible = lamps > 0.05 && d < DETAIL;
          t.mesh.geometry.setDrawRange(0, d < fine ? Infinity : t.mesh.userData.coarse);
        } else if (d < nd) { nd = d; next = t; }
      }
      if (!job && next) job = build(next);
      if (!job) return;
      if (ctx.spare(() => job.next().done, 2)) job = null;
    });
  },
};

/** West, north, east and south edge of a building in metres, and its area. */
function measure({ r: [r] }) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, twice = 0;
  for (let i = 0; i < r.length; i += 2) {
    const j = (i + 2) % r.length;
    x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]);
    twice += r[i] * r[j + 1] - r[j] * r[i + 1];
  }
  return { box: [x0 / 10, -y1 / 10, x1 / 10, -y0 / 10], area: Math.abs(twice) / 200 };
}

/** Villas the map does not call so: small houses without a kind, most of whose neighbours within 90 m are villas. */
function* unmarkedVillas(buildings) {
  const middles = new Grid(90), villas = new Set(), maybe = [];
  let n = 0;
  for (const b of buildings) {
    if (++n % 1000 === 0) yield;
    if (['garage', 'garages', 'shed', 'carport'].includes(b.c)) continue;
    const { box: [x0, z0, x1, z1], area } = measure(b), one = { b, x: (x0 + x1) / 2, z: (z0 + z1) / 2 };
    if (area < 50) continue; // sheds without a kind
    middles.insert(one, one.x, one.z, one.x, one.z);
    if (!b.c && b.h < 85 && area < 250) maybe.push(one);
  }
  for (const { b, x, z } of maybe) {
    if (++n % 100 === 0) yield;
    let all = 0, like = 0;
    for (const o of middles.near(x, z, 90)) if (o.b !== b && Math.hypot(o.x - x, o.z - z) < 90) { all++; if (VILLAS.has(o.b.c)) like++; }
    if (all > 4 && like > all * 0.6) villas.add(b);
  }
  return villas;
}

/** Manors, churches and the like: houses with a name and a sight inside, but nothing that would have a shop window. What stands around them in the yard gets none on their walls. */
function* lonelySights(places, buildings, wanted) {
  const points = new Grid(40), found = new Set();
  const add = (x, z, sight) => points.insert({ x, z, sight }, x, z, x, z);
  for (const [px, py, cat] of places) if (SIGHTS.has(cat)) add(px / 10, -py / 10, true);
  for (const w of wanted) add(w.x, w.z, false);
  const parts = new Map(); // a manor is drawn in several pieces of one name
  for (const b of buildings) if (b.n) parts.set(b.n, [...(parts.get(b.n) ?? []), b]);
  yield;
  let n = 0;
  for (const houses of parts.values()) {
    if (++n % 100 === 0) yield;
    let sight = false, shop = false;
    for (const b of houses) {
      const { box: [x0, z0, x1, z1] } = measure(b), ring = flatToXZArray(b.r[0]);
      for (const p of points.near((x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) / 2)) if ((p.sight ? !sight : !shop) && pointInRing(p.x, p.z, ring)) { if (p.sight) sight = true; else shop = true; }
    }
    if (sight && !shop) for (const b of houses) found.add(b);
  }
  return found;
}

/** Match every shop-like place to a free, street-facing stretch of the nearest facade. Yields between places; returns the shops. */
function* placeShops(ctx, places, buildings, segments, runsOf) {
  const wanted = [], yards = new Map();
  for (let i = 0; i < places.length; i++) {
    const [px, py, cat, called] = places[i];
    const known = KNOWN[px + ',' + py], type = known?.type ?? typeFor(cat, hash01('t' + i), called);
    if (type) wanted.push({ i, type, x: px / 10, z: -py / 10, paint: known?.paint });
    if (i % 2000 === 1999) yield;
  }
  const villas = yield* unmarkedVillas(buildings), sights = yield* lonelySights(places, buildings, wanted);
  const bare = new Grid(40), arched = new Grid(40); // arched: houses that a street runs through
  let n = 0;
  for (const b of buildings) {
    if (++n % 2000 === 0) yield;
    if (BARE.has(b.look) || WITHIN.has(b.c) || villas.has(b)) bare.insert(flatToXZArray(b.r[0]), ...measure(b).box);
    if (runsOf(b)?.length) arched.insert(b.r.map(flatToXZArray), ...measure(b).box);
  }
  yield;
  for (let i = wanted.length; i--;) if (bare.at(wanted[i].x, wanted[i].z).some((ring) => pointInRing(wanted[i].x, wanted[i].z, ring))) wanted.splice(i, 1);
  // Real storefronts choose first, offices and clinics take what is left.
  wanted.sort((a, b) => officeLike(a.type) - officeLike(b.type) || a.i - b.i);
  yield;

  const index = new Grid(40);
  n = 0;
  for (const b of buildings) {
    if (++n % 2000 === 0) yield;
    if (b.mh || b.open || b.h < 38 || NO_SHOPS.has(b.c) || BARE.has(b.look) || ownFront(b) || villas.has(b) || sights.has(b)) continue;
    index.insert({ b, slots: null, top: null }, ...measure(b).box);
  }

  // Bays that landmark models offer: they have windows and doors of their own. One bay, one metre wide: `door` is then its distance from the middle.
  for (const { x, z, nx, nz, w, door, eave, head, axes, name } of ctx.modelShops ?? []) {
    index.insert({ b: null, top: eave, slots: [{ x, z, nx, nz, w, y: 0, drop: 0, head: 0, taken: false, street: null, clad: null, house: { n: 1, bw: 1, door, rise: 0, stone: false, model: { head, axes, name } } }] }, x, z, x, z);
  }

  // Where a gateway runs along the wall of the house next door, that wall is the side of the gateway: no place for a shop.
  const inGateway = (s) => [-0.35, 0, 0.35].every((k) => {
    const x = s.x + s.nx + s.nz * s.w * k, z = s.z + s.nz - s.nx * s.w * k;
    return arched.at(x, z).some(([ring, ...yards]) => pointInRing(x, z, ring) && !yards.some((yard) => pointInRing(x, z, yard)));
  });
  const slotsOf = (e) => (e.slots ??= facadeSlots(ctx, e, runsOf(e.b)).filter((s) => !inGateway(s)));

  const byType = {}, shops = [];
  const opened = new Grid(20);
  // Shops on two walls of an inner corner would cut through each other: each stands in front of the other.
  // Where building outlines overlap, two walls can also run through the same spot.
  const corner = (s) => {
    for (const o of opened.near(s.x, s.z, 7)) {
      const dx = o.x - s.x, dz = o.z - s.z;
      if (s.nx * o.nx + s.nz * o.nz > 0.7 && Math.abs(dx * s.nx + dz * s.nz) < 1.5 && Math.abs(dx * s.nz - dz * s.nx) < (s.w + o.w) / 2 - 0.2) return true;
      if (dx * dx + dz * dz < 49 && dx * s.nx + dz * s.nz > 1 && -dx * o.nx - dz * o.nz > 1) return true;
    }
    return false;
  };
  /** Is there a shop of this trade within 14 m? inRow: only one that faces the same way counts, none across the street or inside the house. */
  const sameNextDoor = (s, type, inRow = false) => {
    for (const o of opened.near(s.x, s.z, 14)) if (o.type === type && Math.hypot(o.x - s.x, o.z - s.z) < 14 && (!inRow || (!o.indoor && s.nx * o.nx + s.nz * o.nz > 0.7))) return true;
    return false;
  };
  // Which window drawing: a stable pick, but not one that a shop next door already shows.
  const lookFor = (s, front, seed) => {
    const looks = looksOf(front), start = Math.floor(hash01('l' + seed) * looks.length);
    let pick = looks[start], far = -1;
    for (let k = 0; k < looks.length; k++) {
      const look = looks[(start + k) % looks.length];
      let d = 16;
      for (const o of opened.near(s.x, s.z, 16)) if (o.look === look) d = Math.min(d, Math.hypot(o.x - s.x, o.z - s.z));
      if (d > far) { far = d; pick = look; }
    }
    return pick;
  };
  const open = (best, type, seed, paint) => {
    best.taken = true;
    // Least-repeated name: walk the list from a stable start, skip names already used close by.
    const { names, signs } = TYPES[type], mine = (byType[type] ??= []);
    const start = Math.floor(hash01('n' + seed) * names.length);
    let pickIdx = start, far = -1;
    for (let k = 0; k < names.length; k++) {
      const idx = (start + k) % names.length;
      let dmin = Infinity;
      for (const o of mine) if (signs[o.nameIdx] === signs[idx]) dmin = Math.min(dmin, Math.hypot(o.x - best.x, o.z - best.z) * (o.nameIdx === idx ? 1 : 12)); // the same colours not side by side, the same name far away
      if (dmin > far) { far = dmin; pickIdx = idx; }
      if (dmin > 400) break;
    }
    const shop = { x: best.x, y: best.y, z: best.z, nx: best.nx, nz: best.nz, w: best.w, drop: best.drop, lean: best.lean, head: best.head, house: best.house, clad: best.clad, flush: best.flush ?? null, glazed: best.glazed, slim: best.slim, hall: best.hall ?? null, b: best.b, room: best.street.room, calm: best.street.calm, indoor: best.indoor, dry: !!best.hall || !!best.dry || !!ctx.roofAt(best.x + best.nx, best.z + best.nz), // dry: under a canopy already
      type, nameIdx: pickIdx, name: names[pickIdx], seed, look: lookFor(best, TYPES[type].front, seed), paint };
    mine.push(shop); shops.push(shop);
    opened.insert(shop, best.x, best.z, best.x, best.z);
  };
  // Shops along the streets inside a house, which no wall on the map knows of (nordstan-inside.js).
  (ctx.indoorFronts ?? []).forEach((f, i) => open({ ...f, drop: 0, lean: 0, head: 9, house: null, clad: null, indoor: true, street: { room: 0, calm: true } }, f.type, 900000 + i));
  for (const p of wanted) {
    yield;
    const near = [], seen = new Set();
    for (const e of index.near(p.x, p.z, REACH)) {
      if (seen.has(e)) continue; seen.add(e);
      for (const s of slotsOf(e)) {
        const d = Math.hypot(s.x - p.x, s.z - p.z);
        if (!s.taken && d < REACH) near.push([d, s, e]);
      }
    }
    near.sort((a, b) => a[0] - b[0]);
    // Look at the closest few and prefer the one on a proper street over a back yard.
    let best = null, bc = Infinity, looked = 0;
    for (const [d, s, e] of near) {
      if (d >= bc || looked >= 6) break;
      s.street ??= streetSide(ctx, s, e, yards);
      if (!s.street.ok || corner(s)) { s.taken = true; continue; }
      looked++;
      const cost = d + s.street.penalty;
      if (cost < bc) { bc = cost; best = s; }
    }
    if (!best || (!SIDE_BY_SIDE.has(p.type) && sameNextDoor(best, p.type, true))) continue;
    open(best, p.type, p.i, p.paint);
  }

  // Fill gaps along the well-known shopping streets.
  let seed = places.length;
  for (const seg of segments.concat(SHOPPING_SQUARES)) {
    const street = seg.t === 'road' && !seg.tu && !seg.br && SHOPPING_STREETS[seg.n];
    if (!street) continue;
    const [share, mix, south = Infinity] = street, l = flatToXZArray(seg.p);
    for (let i = 0; i < l.length - 2; i += 2) {
      const len = Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]), steps = Math.max(1, Math.ceil(len / 10));
      for (let k = 0; k < steps; k++) {
        yield;
        const x = l[i] + (l[i + 2] - l[i]) * (k + 0.5) / steps, z = l[i + 1] + (l[i + 3] - l[i + 1]) * (k + 0.5) / steps;
        for (const e of new Set(index.near(x, z, FRONTAGE))) for (const s of slotsOf(e)) {
          if ((s.taken && !(seg.open && s.street && !s.street.ok)) || s.asked || s.z > south) continue;
          const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz);
          if (d > FRONTAGE || dx * s.nx + dz * s.nz < d * 0.8) continue; // must look straight at the street
          s.asked = true; // one roll of the dice per facade, however many street points see it
          const key = Math.round(s.x * 10) + ',' + Math.round(s.z * 10);
          if (!s.slim && hash01(key) > share) continue; // the shop windows of a modelled house are never left dark
          if (seg.open || !s.street) s.street = streetSide(ctx, s, e, yards, seg.open && { x, z, dist: d, seg: { cls: 'pedestrian', width: 1, name: seg.n } });
          if (!s.street.ok || s.street.tight || corner(s)) continue;
          let m = Math.floor(hash01('m' + key) * mix.length);
          for (let t = 0; t < mix.length && sameNextDoor(s, mix[m]); t++) m = (m + 1) % mix.length;
          open(s, mix[m], seed++);
        }
      }
    }
  }
  return shops;
}

/** Fills in `top`, how high each front of its own goes: up to the bare wall between two rows of windows of the house, which the extruder's worker knows. */
function endFronts(ctx, shops) {
  const { data, walls } = ctx.buildings ?? {};
  const at = new Map(walls ? data.map((b, i) => [b, i * WALL]) : []); // without the list all fronts are of one height
  for (const s of shops) {
    const i = at.get(s.b);
    delete s.b; // nobody else needs the house, and tests copy the list
    if (s.house || i === undefined) continue;
    const drawn = walls.subarray(i, i + WALL), most = Math.max(FRONT, s.head - 0.15);
    if (s.hall) { s.top = Math.max(LOWEST, drawn[0] + canopyOver(s.hall, drawn[1]) - s.y - 0.03); continue; } // the name under the canopy
    s.shed = (drawn[2] & 15) === INDUSTRY;
    if (!drawn[4]) continue;
    s.top = s.clad ? clearTop(drawn, s.y, crownOf(s), FRONT, most) : clearTop(drawn, s.y, s.shed && !s.terrace ? SHED : FRONT, s.terrace ? 3.3 : LOWEST, s.dry ? FRONT : Math.min(HIGHEST, most)); // the roof of a terrace begins at 2.72 m; under a canopy a higher board would be out of sight
  }
}

/** Take away the stone steps of street doors that a shopfront has covered: they would stand in its window. */
function clearSteps(buildings, shops) {
  const CELL = 12, cells = new Map(), key = (x, z) => Math.floor(x / CELL) * 65536 + Math.floor(z / CELL);
  for (const s of shops) {
    const reach = s.w / 2 + 1;
    for (const k of new Set([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => key(s.x + i * reach, s.z + j * reach)))) {
      if (cells.has(k)) cells.get(k).push(s); else cells.set(k, [s]);
    }
  }
  buildings.getObjectByName('doorsteps')?.userData.drop?.((x, z) => cells.get(key(x, z))?.some((s) => {
    const dx = x - s.x, dz = z - s.z;
    return Math.abs(dx * s.nx + dz * s.nz) < 1 && Math.abs(dx * s.nz - dz * s.nx) < s.w / 2; // more than half the door is covered
  }));
}

const NARROWEST = 3.7, WIDEST = 7; // m, a front
/** Fronts side by side from `from` to `to` metres along a wall, as [middle, width]. */
function evenly(from, to, gap = 0.3) {
  const l = to - from - 2 * gap, cnt = Math.max(1, Math.round(l / SLOT)), pitch = l / cnt, w = Math.min(WIDEST, pitch - gap);
  return w < NARROWEST ? [] : Array.from({ length: cnt }, (_, j) => [from + gap + pitch * (j + 0.5), w]);
}
/** The same, each in front of whole bays of windows, `gap` metres apart, so that none cuts a window in two; `place` as windowsOf() gives it. Null where that leaves no room for one. */
function wholeBays(from, to, len, bay, gap, place) {
  const bays = bay && baysOf(len, bay);
  if (!bays) return null;
  const bw = len / bays, at = Array.from({ length: bays + 1 }, (_, k) => place(k / bays)), last = at.findLastIndex((u) => u <= to + 0.01 * bw), most = Math.floor((WIDEST + gap) / bw), least = Math.ceil((NARROWEST + gap) / bw);
  if (least > most) return null;
  const usual = Math.min(most, Math.max(least, Math.round(SLOT / bw))), out = [];
  const first = at.findIndex((u) => u >= from - 0.01 * bw);
  if (first < 0) return null; // what is taken reaches past the end of the wall
  for (let k = first, left; (left = last - k) >= least;) {
    const n = left <= most ? left : left - usual < least && left - least >= least ? left - least : usual;
    const w = at[k + n] - at[k] - gap;
    if (w >= NARROWEST) out.push([(at[k] + at[k + n]) / 2, Math.min(w, WIDEST)]); // the bays beside a door may be narrower or wider than the others
    k += n;
  }
  return out.length ? out : null;
}

/** The shop windows of a modelled house (ctx.modelBays) by the walls of `ring`: per wall its bays, with `at` = m along it. null = not such a house. */
function modelBaysOf(ctx, ring) {
  const x = ring.filter((_, i) => !(i & 1)), z = ring.filter((_, i) => i & 1), [x0, x1, z0, z1] = [Math.min(...x) - 1, Math.max(...x) + 1, Math.min(...z) - 1, Math.max(...z) + 1];
  const near = (ctx.modelBays ?? []).filter((m) => m.x > x0 && m.x < x1 && m.z > z0 && m.z < z1);
  if (!near.length) return null;
  const walls = Array.from(x, (ax, i) => {
    const az = z[i], k = (i + 1) % x.length, len = Math.hypot(x[k] - ax, z[k] - az) || 1, tx = (x[k] - ax) / len, tz = (z[k] - az) / len;
    return near.filter((m) => Math.abs(m.nx * tz - m.nz * tx) > 0.99 && Math.abs((m.x - ax) * tz - (m.z - az) * tx) < 1 + m.back).map((m) => ({ ...m, at: (m.x - ax) * tx + (m.z - az) * tz })).filter((m) => m.at > 0 && m.at < len);
  });
  return walls.some((on) => on.length) ? walls : null;
}

/** Cut the outer walls of a building into shop-sized slots with outward normals. */
function facadeSlots(ctx, { b }, runs) {
  const f = b.r[0], n = f.length / 2, out = [];
  const ring = new Float64Array(f.length);
  for (let i = 0; i < n; i++) { ring[2 * i] = f[2 * i] / 10; ring[2 * i + 1] = -f[2 * i + 1] / 10; }
  const hung = [...balconiesOf(b), ...ctx.buildings?.hung?.get(b) ?? []];
  const doors = b.doors ?? b.pathDoors ?? []; // as in extrude.js
  for (let q = 0; q < doors.length; q += 2) hung.push([doors[q], doors[q + 1], DOOR]);
  const house = houseOf(ctx, b), clad = claddingOf(ctx, b), flush = house || clad ? null : flushFloor(ctx, b), bay = bayOf(b), windows = windowsOf(ctx, b), glazed = GLAZED[b.look], { shop: hall, front: glass } = LOOKS[b.look] ?? {};
  const modelled = modelBaysOf(ctx, ring);
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    const ax = ring[2 * i], az = ring[2 * i + 1], dx = ring[2 * k] - ax, dz = ring[2 * k + 1] - az;
    const len = Math.hypot(dx, dz);
    if (len < 4.4) continue;
    const tx = dx / len, tz = dz / len;
    let nx = tz, nz = -tx;
    if (pointInRing(ax + dx / 2 + nx * 0.2, az + dz / 2 + nz * 0.2, ring)) { nx = -nx; nz = -nz; }
    if (glass && len >= 7 && nx * glass.to[0] - nz * glass.to[1] >= 0.85) continue; // a front of glass stands before this wall, see extrude.js
    // Balconies hang at sign height, streets run through gateways and people live behind the doors, so shops go in the stretches of wall between them.
    const taken = [];
    for (const [px, pz, half] of hung) {
      const at = (px - ax) * tx + (pz - az) * tz;
      if (Math.abs((px - ax) * nx + (pz - az) * nz) < 1 && at > -half && at < len + half) taken.push([at - half, at + half]);
    }
    const gateways = runs?.length ? wallOpenings(runs, ax, az, ax + dx, az + dz) : [];
    for (const [s0, s1] of gateways) taken.push([s0 * len - 0.2, s1 * len + 0.2]);
    const canopy = hall && shopWall(hall, len, nx, nz); // over the whole wall, with portals that stand out from it
    if (canopy) taken.push([0, canopy.from - 0.3], ...canopy.portals.map((m) => [m - canopy.wide / 2 - 0.2, m + canopy.wide / 2 + 0.2]), [canopy.to + 0.3, len]);
    if (modelled) { // one shop between two of its pillars, or two where they are far apart; none on a wall without shop windows
      for (const m of modelled[i]) {
        if (m.w < 2.6) continue;
        const n = Math.ceil(m.w / WIDEST), w = m.w / n;
        for (let j = 0; j < n; j++) {
          const s = m.at + (j - (n - 1) / 2) * w;
          if (!taken.some((g) => g[0] < s + w / 2 && g[1] > s - w / 2)) out.push({ x: m.x + tx * (s - m.at), z: m.z + tz * (s - m.at), nx, nz, w: w - 0.1, y: 0, drop: 0, head: 0, taken: false, street: null, b, clad: null, slim: true, back: m.back, dry: m.dry });
        }
      }
      continue;
    }
    const wall = house?.wall(ax, az, ax + dx, az + dz);
    if (wall) { // two or three windows of the house each
      const { bays, bw, door } = wall, side = tx * nz - tz * nx > 0 ? 1 : -1, free = (k) => k < bays && !taken.some((g) => g[0] < (k + 1) * bw && g[1] > k * bw);
      for (let k = 0; k < bays;) {
        let left = 0;
        while (free(k + left)) left++;
        const n = left === 3 ? 3 : Math.min(left, 2);
        if (n > 1) {
          const s = (k + n / 2) * bw, own = door >= k && door < k + n ? door - k : hash01(ax + k) < 0.5 ? 0 : n - 1;
          out.push({ x: ax + tx * s, z: az + tz * s, nx, nz, w: n * bw - 0.3, y: 0, drop: 0, head: 0, taken: false, street: null, b,
            house: { n, bw, door: side > 0 ? own : n - 1 - own, base: house.base, stone: house.stone, wood: house.wood, arched: house.arched }, clad });
        }
        k += n || 1;
      }
      continue;
    }
    let from = 0;
    const place = gateways.length ? (u) => u * len : windows(ax, az, dx, dz, len); // beside a gateway the windows stay where they are
    for (const [b0, b1] of [...taken.sort((p, q) => p[0] - q[0]), [len, len]]) {
      const fronts = glazed ? evenly(from, b0, 0.1) : wholeBays(from, b0, len, bay, clad ? 0.3 : 0.5, place) ?? evenly(from, b0), cnt = fronts.length;
      const plain = clad && clad.kind !== 'metal' && cnt > 2 ? Math.floor(hash01('p' + (ax + from)) * 4) : 9; // every fourth stretch stays the house's own wall
      fronts.forEach(([s, w], j) => {
        if (j % 4 === plain || (cnt === 3 && plain === 3 && j === 1)) return;
        out.push({ x: ax + tx * s, z: az + tz * s, nx, nz, w, y: 0, drop: 0, head: 0, taken: false, street: null, b, clad, flush, glazed, hall: canopy ? hall : null });
      });
      from = Math.max(from, b1);
    }
  }
  return out;
}

/**
 * Lowest possible eaves of a building. Mirrors `base` and `planRoof` in buildings.js, taking the steepest roof the
 * footprint could get, so a sign that fits below this never sticks up past the wall.
 */
function eavesOf(ctx, b) {
  const f = b.r[0], h = b.h / 10;
  let lo = Infinity, hi = -Infinity, area = 0, perim = 0;
  for (const r of b.r) {
    let a = 0;
    for (let i = 0; i < r.length; i += 2) {
      const k = (i + 2) % r.length;
      if (r === f) { const y = ctx.heightAt(r[i] / 10, -r[i + 1] / 10); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      a += (r[i] * r[k + 1] - r[k] * r[i + 1]) / 200;
      perim += Math.hypot(r[k] - r[i], r[k + 1] - r[i + 1]) / 10;
    }
    area += r === f ? Math.abs(a) : -Math.abs(a);
  }
  const base = floorOf(b, lo, hi);
  if (b.rs === 'flat' || (!b.rs && (b.ro === 'flat' || h > 27 || area > 6000))) return base + h;
  if (isMeasured(b)) return base + h;
  if (b.g || Math.abs(((b.h - 10) / 31) % 1) < 0.02) return base + h - 0.9; // height counted in floors: the roof comes on top
  return base + Math.max(h - Math.min(1.44 * area / perim, 5), h / 2);
}

/** Can customers walk from here to a street or path? Not out of a yard with houses all around it. `known`: every half metre looked at before, so the next front on the same yard is quick. */
function reaches(ctx, x, z, r, known) {
  const n = Math.ceil(Math.hypot(r.x - x, r.z - z) * 2);
  let clear = true;
  for (let i = 1; i < n && clear; i++) clear = !ctx.blockedAt(x + (r.x - x) * i / n, z + (r.z - z) * i / n);
  if (clear) return true;
  const cells = [], seen = new Set(), key = (i, j) => i * 32768 + j;
  const add = (i, j) => { if (!seen.has(key(i, j)) && !ctx.blockedAt(i / 2, j / 2)) { seen.add(key(i, j)); cells.push([i, j]); } };
  for (const i of [Math.floor(x * 2), Math.ceil(x * 2)]) for (const j of [Math.floor(z * 2), Math.ceil(z * 2)]) add(i, j);
  let out;
  for (let k = 0; k < cells.length && out === undefined; k++) {
    const [i, j] = cells[k];
    out = known.get(key(i, j)) ?? (cells.length > YARD * 4 || ctx.nearestRoad(i / 2, j / 2, 0.8, WALKED) ? true : undefined);
    add(i + 1, j); add(i - 1, j); add(i, j + 1); add(i, j - 1);
  }
  for (const c of seen) known.set(c, !!out);
  return !!out;
}

/** Is there fairly level open space and a street in front of this slot? Also fills in its height. `square`: what counts as the street on a square that none leads to. */
function streetSide(ctx, s, e, yards, square) {
  const hx = s.nz * s.w / 2, hz = -s.nx * s.w / 2;
  const ground = (k) => Math.max(...[0.5, 1].map((d) => ctx.heightAt(s.x + k * hx + s.nx * d, s.z + k * hz + s.nz * d))), ha = ground(-1), hb = ground(1); // also right before the wall, where a bank may begin
  s.y = Math.max(ha, hb); s.drop = Math.abs(ha - hb); s.lean = hb - ha;
  s.head = (e.top ??= eavesOf(ctx, e.b)) - s.y;
  if (s.house && !s.house.model) { // its ground floor may lie a few steps up, never below the street
    const rise = s.house.base - s.y;
    if (rise > (s.house.arched ? -0.1 : -0.35) && rise < 0.8 && s.head > (s.house.stone ? 3.7 : 3.2) + rise) s.house.rise = Math.max(0, rise);
    else if (s.house.arched) return { ok: false }; // no wide front in a wall of arches
    else s.house = null;
  }
  const mid = s.y - ctx.heightAt(s.x + s.nx * 0.6, s.z + s.nz * 0.6); // the ground may dip or rise between the two corners
  if (s.drop > 1.2 || mid > 0.95 || mid < -0.55 || s.head < 3.7) return { ok: false }; // too steep, or the sign would stick up past the eaves
  const ox = s.nz * s.w * 0.45, oz = -s.nx * s.w * 0.45;
  if (HUNG.some(([x, z]) => Math.hypot(x - s.x, z - s.z) < 3)) return { ok: false };
  const deep = s.back ?? 0, clear = Math.max(2.2, deep + 0.3);
  for (const [k, d] of [[0, clear], [0, deep + 0.3], [0, deep + 0.7], [1, deep + 0.7], [-1, deep + 0.7]]) // the second: another house right against the wall; the third: a ramp to the house door
    if (ctx.blockedAt(s.x + s.nx * d + ox * k, s.z + s.nz * d + oz * k)) return { ok: false };
  const r = square || ctx.nearestRoad(s.x + s.nx * 2, s.z + s.nz * 2, 18, (g) => g.level >= 0);
  if (!r || r.seg.cls === 'motorway' || r.seg.cls === 'trunk') return { ok: false }; // nor beside its lanes, where Älvsborgsbron's tower stands
  const depth = (r.x - s.x) * s.nx + (r.z - s.z) * s.nz;
  if (depth < 0) return { ok: false };
  const back = BACK_STREETS.has(r.seg.cls) && !r.seg.name;
  const calm = r.seg.cls === 'pedestrian', lane = calm ? 0.5 : (r.seg.width || 4) / 2; // without cars things may stand further out, as long as the middle stays free
  // On a rock above the street, or behind a bank higher than the window sill, nobody would keep a shop.
  for (let d = 3; d < (back || r.seg.cls === 'steps' ? 8 : Math.min(8, depth - lane)); d++) { // up to the kerb; a path behind the houses, or a stair, does not count as a street
    const up = ctx.heightAt(s.x + s.nx * d, s.z + s.nz * d, s.y) - s.y; // not that of a bridge overhead
    if (up > BANK || (up < -ROCK && d <= 5)) return { ok: false };
  }
  if (!reaches(ctx, s.x + s.nx * clear, s.z + s.nz * clear, r, yards)) return { ok: false };
  const cars = ctx.nearestRoad(s.x + s.nx * 0.3, s.z + s.nz * 0.3, 8, (g) => DRIVEN.has(g.cls) && !g.bridge);
  const tight = !!cars && cars.dist < cars.seg.width / 2 - 0.3; // no pavement: whoever leaves the shop stands in the traffic
  return { ok: true, calm, tight, penalty: r.dist * 0.4 + (back ? 9 : 0) + (tight ? 40 : 0), room: r.dist + 2 - lane };
}

/** Collects quads for one tile. Coordinates are in the shop's own frame: u right (seen from the street), y up, d out from the wall. */
class Builder {
  constructor(THREE, white) { this.THREE = THREE; this.white = white; this.pos = new NumberList(); this.nor = new NumberList(); this.uv = new NumberList(); this.col = new NumberList(); this.glow = new NumberList(); this.room = new NumberList(); this.door = [0, 0]; this.doorway = new NumberList(); this.kind = []; this.at = new NumberList(); this.away = []; this.k = 0; this.t = 0; this.idx = []; this.fine = []; this.coarse = false; this.lit = 0; this.off = [0, 0]; this.last = 0; this.soft = null; this.c = new THREE.Color(); this.c2 = new THREE.Color(); }
  frame(s) { this.s = s; this.t = 0; this.fit = null; this.rx = s.nz; this.rz = -s.nx; }
  /** SHEET runs over `run` metres round the middle of the front, in panels of about 1.3 m, all as wide. */
  sheets(run) { this.run = run; this.panels = Math.max(1, Math.round(run / 1.3)); }
  /** Four [u, y, d] corners, counter-clockwise from the visible side (`soft`: their normals, for what is round). `uv`: a rectangle of the atlas, or the four corners one by one. */
  quad(p, color = '#ffffff', uv = this.white, glow = 0, room = 0) {
    const { s, rx, rz, c } = this, first = this.pos.length / 3;
    const fit = this.fit, [a, b, , e] = fit ? p.map(([u, y, d]) => [u, fit(y), d]) : p;
    const u1 = b[0] - a[0], y1 = b[1] - a[1], d1 = b[2] - a[2], u2 = e[0] - a[0], y2 = e[1] - a[1], d2 = e[2] - a[2];
    let nu = y1 * d2 - d1 * y2, ny = d1 * u2 - u1 * d2, nd = u1 * y2 - y1 * u2;
    const l = Math.hypot(nu, ny, nd) || 1; nu /= l; ny /= l; nd /= l;
    const flat = [nu, ny, nd];
    c.set(color);
    if (room && s.indoor) c.multiplyScalar(1.5); // no daylight on the glass: the rooms look brighter
    for (let i = 0; i < 4; i++) {
      const [u, y, d] = p[i];
      this.pos.push(s.x + rx * u + s.nx * d, s.y + (fit ? fit(y) : y), s.z + rz * u + s.nz * d);
      const [a0, a1, a2] = this.soft?.[i] ?? flat;
      this.nor.push(rx * a0 + s.nx * a2, a1, rz * a0 + s.nz * a2);
      if (uv.length > 4) this.uv.push(uv[2 * i], uv[2 * i + 1]); else this.uv.push(i === 1 || i === 2 ? uv[2] : uv[0], i > 1 ? uv[3] : uv[1]);
      this.col.push(c.r, c.g, c.b);
      this.glow.push(glow || this.lit); this.room.push(room); if (room) this.doorway.push(...this.door, Math.floor(hash01('people' + s.seed) * 500)); this.kind.push(this.k); this.at.push(this.k === SHEET ? (u / this.run + 0.5) * this.panels : u + s.seed % 97, y - this.off[0], d - this.off[1]); this.away.push(s.nx * 127, s.nz * 127, this.t * 127, hoursOf(s.type));
    }
    // Coarse quads go first in the index, so a far tile can stop drawing after them.
    (this.coarse ? this.idx : this.fine).push(first, first + 1, first + 2, first, first + 2, first + 3);
  }
  box(u0, u1, y0, y1, d0, d1, color, back = false, glow = 0) {
    this.quad([[u0, y0, d1], [u1, y0, d1], [u1, y1, d1], [u0, y1, d1]], color, this.white, glow);
    this.quad([[u1, y0, d1], [u1, y0, d0], [u1, y1, d0], [u1, y1, d1]], color);
    this.quad([[u0, y0, d0], [u0, y0, d1], [u0, y1, d1], [u0, y1, d0]], color);
    this.quad([[u0, y1, d1], [u1, y1, d1], [u1, y1, d0], [u0, y1, d0]], color);
    if (y0 > 1) this.quad([[u0, y0, d0], [u1, y0, d0], [u1, y0, d1], [u0, y0, d1]], color);
    if (back) this.quad([[u1, y0, d0], [u0, y0, d0], [u0, y1, d0], [u1, y1, d0]], color);
  }
  /** A photographed board along the wall (or, on the short sides of a box, across it), never the same one twice in a row. */
  board(u0, u1, y0, y1, d0, d1, color, luck, back) {
    this.k = 10 + (this.last = (this.last + 1 + Math.floor(luck * 9)) % 10);
    this.off = [y0, d0];
    if (y1 - y0 > 0.001) this.box(u0, u1, y0, y1, d0, d1, color, back);
    else this.quad([[u0, y1, d1], [u1, y1, d1], [u1, y1, d0], [u0, y1, d0]], color);
    this.off = [0, 0]; this.k = 0;
  }
  /** A bar of a window frame: its face is drawn far away too, its sides only close by. */
  bar(u0, u1, y0, y1, d0, d1, color) {
    this.coarse = true; this.quad([[u0, y0, d1], [u1, y0, d1], [u1, y1, d1], [u0, y1, d1]], color); this.coarse = false;
    this.quad([[u1, y0, d1], [u1, y0, d0], [u1, y1, d0], [u1, y1, d1]], color);
    this.quad([[u0, y0, d0], [u0, y0, d1], [u0, y1, d1], [u0, y1, d0]], color);
    this.quad([[u0, y1, d1], [u1, y1, d1], [u1, y1, d0], [u0, y1, d0]], color);
    if (y0 > 1) this.quad([[u0, y0, d0], [u1, y0, d0], [u1, y0, d1], [u0, y0, d1]], color);
  }
  /** A raised panel on joinery whose face is `d` from the wall: four slanting edges, which catch the light, round a flat middle. */
  panel(u0, u1, y0, y1, d, color) {
    const shade = '#' + this.c2.set(color).multiplyScalar(0.8).getHexString(), ring = (e, out) => [[u0 + e, y0 + e, out], [u1 - e, y0 + e, out], [u1 - e, y1 - e, out], [u0 + e, y1 - e, out]];
    const a = ring(0, d), b = ring(0.03, d + 0.02);
    this.quad(b, color);
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; this.quad([a[i], a[k], b[k], b[i]], shade); }
  }
  /** Yields between the larger steps; returns the geometry. */
  *geometry(rooms = false) {
    const T = this.THREE, g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(this.pos.done(), 3));
    yield;
    g.setAttribute('normal', new T.BufferAttribute(this.nor.done(), 3));
    yield;
    g.setAttribute('uv', new T.BufferAttribute(this.uv.done(), 2));
    yield;
    g.setAttribute('color', new T.BufferAttribute(this.col.done(), 3));
    yield;
    g.setAttribute('glow', new T.BufferAttribute(this.glow.done(), 1));
    if (rooms) { g.setAttribute('room', new T.BufferAttribute(this.room.done(), 1)); g.setAttribute('doorway', new T.BufferAttribute(this.doorway.done(), 3)); this.at.drop(); }
    else { g.setAttribute('kind', new T.Uint8BufferAttribute(this.kind, 1)); g.setAttribute('at', new T.BufferAttribute(this.at.done(), 3)); g.setAttribute('away', new T.Int8BufferAttribute(this.away, 4, true)); this.room.drop(); this.doorway.drop(); }
    yield;
    g.setIndex(this.idx.concat(this.fine));
    yield;
    g.computeBoundingSphere();
    return g;
  }
}

/** Warm light in front of each window: brightest at the wall, fading out over the pavement and to both sides. */
function* spillGeometry(ctx, shops) {
  const { THREE } = ctx;
  const pos = [], col = [], hours = [], stays = [], idx = [];
  for (const s of shops) {
    const rx = s.nz, rz = -s.nx, hw = s.w / 2, first = pos.length / 3, group = hoursOf(s.type), after = Math.max(0.06, 0.85 * afterHours(s));
    // Just above the highest paving in front of the shop: any higher, and it would also lie over the foot of the wall, the steps and the door.
    const at = (u, d) => [s.x + rx * u + s.nx * d, s.z + rz * u + s.nz * d];
    let lift = s.indoor ? s.y - ctx.heightAt(...at(0, 1)) : 0; // Nordstan's floor, which `level` does not know
    for (const u of [-hw, 0, hw]) for (const d of [0.4, 1.2, 2, 2.8, 3.6]) lift = Math.max(lift, s.level(u, d) + s.y - ctx.heightAt(...at(u, d)));
    // Columns across the shop: [offset at the wall, offset at the outer edge, brightness].
    for (const [u0, u1, b] of [[-hw, -hw - 1.6, 0], [-hw * 0.6, -hw * 0.8, 1], [hw * 0.6, hw * 0.8, 1], [hw, hw + 1.6, 0]])
      for (const [u, d, f] of [[u0, 0.25, 1], [(u0 + u1) / 2, 1.6, 0.4], [u1, 3.6, 0]]) {
        const [x, z] = at(u, d);
        pos.push(x, ctx.heightAt(x, z) + lift + 0.05, z);
        const l = b * f; hours.push(group); stays.push(after); col.push(0.3 * l, 0.17 * l, 0.07 * l);
      }
    for (let c = 0; c < 3; c++) for (let r = 0; r < 2; r++) {
      const a = first + c * 3 + r;
      idx.push(a, a + 1, a + 4, a, a + 4, a + 3);
    }
    yield;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('hours', new THREE.Uint8BufferAttribute(hours, 1));
  g.setAttribute('stays', new THREE.Float32BufferAttribute(stays, 1));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}

/** The kind of shop, with the colours, typeface and picture of this one's sign. */
const signOf = (s) => ({ ...TYPES[s.type], ...TYPES[s.type].signs[s.nameIdx] });
const BULBS = new Set(['restaurang', 'bar', 'kafe', 'bageri', 'snabbmat']);
const FRAMES = ['#3a3f3a', '#6b5336', '#4a3a2e'];
/** Woodwork in a darker shade of the sign (its lettering colour if the sign is pale), sometimes plain wood or iron. */
function frameFor(c, T, r) {
  if (r < 0.3) return FRAMES[Math.floor(r / 0.3 * FRAMES.length)];
  c.set(T.bg);
  if (c.r + c.g + c.b > 1.5) c.set(T.fg);
  return '#' + c.multiplyScalar(0.45 + 0.35 * r).getHexString();
}
// Three kinds of shopfront: painted wood with pilasters, slim aluminium, and glass set between stone piers.
const CARVED = 0, SLIM = 1, PIERS = 2;
const NEWER = new Set(['mode', 'skor', 'elektronik', 'optiker', 'bank', 'resa', 'gym', 'klinik', 'apotek', 'kontor', 'tryck', 'frisor', 'halsa']);
const frontFor = (type, r) => (NEWER.has(type) ? (r < 0.25 ? CARVED : r < 0.75 ? SLIM : PIERS) : r < 0.62 ? CARVED : r < 0.76 ? SLIM : PIERS);
const ALUMINIUM = ['#26292c', '#3a3d40', '#4c4238', '#7f8587', '#d9d7d0'], PIER = ['#8d877c', '#a39a88', '#77736d', '#9a8472'];
const CHAIRS = ['#26282a', '#6b4a2e', '#a67c48', '#3b5040', '#7f2d2a', '#d8d2c4'];

/** Is the door at the right end of the front? On a slope it is at the upper end, where you can walk in. */
const isPlain = (s) => (s.drop > 0.12 ? s.lean > 0 : hash01('m' + s.seed) < 0.5);
/** Metres along the front to the middle of the door. */
const doorOf = (s) => (s.house ? (s.house.door - (s.house.n - 1) / 2) * s.house.bw : (isPlain(s) ? 0.38 : -0.38) * s.w);

/** How bright the window of a closed shop stays, 0 to 1. In the centre nearly every one does; further out about four in ten. */
function afterHours(s) {
  const h = (k) => hash01(k + s.seed), out = Math.min(1, Math.max(0, (Math.hypot(s.x - CENTRE[0], s.z - CENTRE[1]) - 1000) / 900));
  return h('n') < 0.93 - 0.53 * out ? 0.5 + 0.5 * h('nl') : 0;
}

// A front of its own is drawn GLASS metres high to the top of the window, and FRONT with the board over it. It may end a little lower or higher.
const GLASS = 2.8, FRONT = 3.46, LOWEST = 2.75, HIGHEST = 4.65, SHED = 4.2; // SHED: on a hall, whose bare wall leaves room for more glass and a larger name
/** How high the board with the name is on a front that ends at `top`. */
const boardOf = (top) => (top < FRONT ? 0.44 + 0.22 * (top - LOWEST) / (FRONT - LOWEST) : Math.min(0.9, 0.66 + 0.5 * (top - FRONT)));
/** Takes a height in the drawing to where it is on a front that ends at `top`: door and window end lower or higher, what hangs over the board moves along. Null: as drawn. */
function fitTo(top) {
  if (Math.abs(top - FRONT) < 0.01) return null;
  const DOOR = 2.28, glass = top - boardOf(top), door = Math.min(DOOR, DOOR - 0.46 * (GLASS - 0.1 - glass)), knots = [[0.53, 0.53], [DOOR, door], [GLASS, glass], [FRONT, top]];
  return (y) => {
    if (y <= 0.53) return y;
    for (let i = 1; i < knots.length; i++) if (y <= knots[i][0]) {
      const [[y0, z0], [y1, z1]] = [knots[i - 1], knots[i]];
      return z0 + (z1 - z0) * (y - y0) / (y1 - y0);
    }
    return y - FRONT + top;
  };
}

/** The light behind the glass: its colour, `late` = 1 if it burns all night and else -1, and `night` = how it stays after closing time (0: goes out; negative glow, see LIT_MAIN). */
function lampsOf(s) {
  const h = (k) => hash01(k + s.seed), late = hoursOf(s.type) > 3 ? 1 : -1, stays = late < 0 ? afterHours(s) : 0;
  const lamp = 255 * (0.8 + 0.2 * h('l')), cool = COOL.includes(TYPES[s.type].front) ? 0.7 + 0.3 * h('l2') : h('l2'); // each shop lit a little brighter, dimmer, warmer (bulbs) or cooler (tubes)
  return { late, night: stays && -1.01 - 0.48 * stays, light: `rgb(${lamp * (1 - 0.1 * cool * cool) | 0},${lamp * (0.83 + 0.13 * cool) | 0},${lamp * (0.68 + 0.32 * cool) | 0})` }; // much more green, and pale walls look olive
}

/** `stand` takes what stands on the pavement, `inside` what only shows close to a terrace, `letters` what is stuck on the glass. */
function buildShop(t, panes, s, atlas, clear, inside, stand, letters) {
  const T = signOf(s), lots = SAME_CLOTH.find(({ at: [x, z], r }) => Math.hypot(s.x - x, s.z - z) < r)?.lots, h = (k) => lots?.[k] ?? hash01(k + s.seed), hw = s.w / 2;
  t.frame(s); panes.frame(s); clear.frame(s); inside?.frame(s); stand.frame(s); letters.frame(s);
  const group = hoursOf(s.type), { late, night, light } = lampsOf(s);
  const shuts = shutsOf(s); // when in the closing hour this one clears up
  if (s.house) {
    const own = s.house.model, top = own ? modelFront(t, s, { atlas, T, late, night, shuts, h }) : houseFront(t, panes, s, { atlas, T, light, late, night, group, shuts, h, letters });
    if (own || h('b') < 0.5) hangingSign(t, s, atlas, T, late, night, h, Math.max(2.9, top - 0.3));
    if (s.terrace) buildTerrace(t, clear, inside, s, { T, late, door: doorOf(s) });
    else pavement(stand, s, atlas, T, shuts, h);
    return;
  }
  const scheme = s.clad, clad = scheme?.color, metal = scheme?.kind === 'metal', SKIN = metal ? SHEET : scheme?.kind === 'timber' ? BOARD : STONE;
  const style = metal || s.slim || s.indoor || s.hall || s.shed || s.flush !== null ? SLIM : clad ? PIERS : frontFor(s.type, h('y')), slim = style === SLIM, pick = picker(h);
  if (metal) t.sheets(s.w + 0.3);
  t.fit = panes.fit = letters.fit = clad ? null : fitTo(s.top ?? FRONT);
  const crown = clad ? s.top ?? Math.max(FRONT, crownOf(s)) : FRONT, tall = crown > 4.5, lift = tall ? 0 : Math.min(0.5, (crown - 3.46) / 2);
  const frame = metal ? (clad === '#43484c' ? '#7f8587' : '#26292c') : SKIN === BOARD ? clad : s.glazed ? '#4c4238' : slim || (clad && h('fm') < 0.6) ? pick(ALUMINIUM, 'f') : frameFor(t.c, T, h('f')), paint = slim ? 0 : PAINTED, face = clad ? 0.22 : slim ? 0.13 : 0.27, pier = clad || pick(PIER, 'p'); // face: how far the sign board stands out

  // Window and door, mirrored half of the time. On a slope the door is at the upper end, where you can walk in.
  const f = atlas.fronts[s.look], plain = isPlain(s), room = roomNumber(s, !plain, group);
  panes.door = [0.765 * s.w, s.w]; // metres along the drawing: nothing stands in the doorway
  panes.quad([[-hw, 0, 0.07], [hw, 0, 0.07], [hw, 2.8, 0.07], [-hw, 2.8, 0.07]], light, plain ? f : [f[2], f[1], f[0], f[3]], night || 0.8 * late, room);
  // Joinery in front of the glass. `at` places it as fractions of the width from the window end; the door is at the other.
  const at = (a, b) => { const p = (a - 0.5) * s.w, q = (b - 0.5) * s.w; return plain ? [p, q] : [-q, -p]; };
  const m = (slim ? 0.028 : 0.045) / s.w, door = 0.765, dark = '#' + t.c.set(frame).multiplyScalar(0.7).getHexString();
  const panels = !slim && style !== PIERS && h('st') < 0.5; // painted wood under the window, else stone
  t.k = style === PIERS ? SKIN : slim || panels ? paint : STONE;
  t.bar(...at(0, door), 0, 0.46, 0.07, 0.15, style === PIERS ? pier : slim || panels ? frame : '#8a857c');       // under the window
  t.k = paint;
  t.bar(...at(0, door), 0.46, slim ? 0.49 : 0.53, 0.07, slim ? 0.17 : 0.24, dark);                               // sill
  const posts = slim && h('mu') < 0.4 ? [m, door] : [m, h('mu') < 0.5 ? door / 2 : door * 0.64, door];
  for (const x of posts) t.bar(...at(x - m, x + m), 0.53, 2.72, 0.07, 0.15, frame);
  t.bar(...at(1 - 2 * m, 1), 0, 2.72, 0.07, 0.15, frame);
  t.bar(...at(0, 1), 2.7, 2.8, 0.07, 0.17, frame);
  if (slim) t.bar(...at(door, 1), 2.28, 2.32, 0.07, 0.14, frame);
  else t.bar(...at(0, 1), 2.28, 2.34, 0.07, 0.14, frame);                                 // transom over window and door
  t.bar(...at(door + m, 1 - 2 * m), 0, 0.44, 0.07, 0.12, dark);                      // foot of the door
  const inset = (a, b, y0, y1, d, color) => { const [p, q] = at(a, b); if (q - p > 0.4) t.panel(p + 0.09, q - 0.09, y0, y1, d, color); };
  if (!slim) inset(door + 3.2 * m, 1 - 4.2 * m, 0.1, 0.38, 0.12, dark);
  if (panels) posts.slice(1).forEach((x, i) => inset(posts[i] + m, x - m, 0.09, 0.4, 0.15, frame));
  for (const x of [door + 2.2 * m, 1 - 3.2 * m]) t.bar(...at(x - m, x + m), 0.44, 2.28, 0.07, 0.12, dark);
  if (clad && !metal) { // the wall comes down between window and door
    t.k = SKIN; t.box(...at(door - 0.17 / s.w, door + 0.05 / s.w), 0, 2.82, 0.07, 0.22, clad);
  }
  t.k = METAL;
  t.bar(...at(door + 4.5 * m, door + 4.5 * m + 0.028 / s.w), 0.92, 1.52, 0.125, 0.165, style === CARVED ? '#a8873f' : '#b4b8ba');       // handle
  t.k = 0;
  // Card on the door, "Öppet"; the one behind it, "Stängt", comes forward after closing time.
  const [u0, u1] = at(0.885, 0.885), u = (u0 + u1) / 2, card = (y0, d, uv, glow) => t.quad([[u - 0.15, y0, d], [u + 0.15, y0, d], [u + 0.15, y0 + 0.15, d], [u - 0.15, y0 + 0.15, d]], '#ffffff', uv, glow);
  card(1.55, 0.1, atlas.cards[0], 0.3);
  if (late < 0) card(1.55, 0.11, atlas.cards[1], -2);
  // Between the stiles of the door, and between the posts; the first pane begins beside the pier.
  letterGlass(letters, atlas.letters, s, { h, group, glow: night || 0.8 * late, out: 0.075, y0: slim ? 0.49 : 0.53, y1: 2.28,
    door: { c: u, half: (0.115 - 4.2 * m) * s.w, handle: plain ? -1 : 1 },
    panes: posts.slice(1).map((x, i) => at(i ? posts[i] + m : (metal ? 0.13 : slim ? 0.04 : 0.21) / s.w, x - (clad && !metal && i === posts.length - 2 ? 0.17 / s.w : m))) });
  // Pilasters, and a plinth that reaches down to the pavement on a slope.
  t.k = clad ? SKIN : style === PIERS ? STONE : paint;
  if (style === CARVED) {
    t.box(-hw - 0.12, -hw + 0.12, -s.drop - 0.3, 2.85, 0, 0.2, frame);
    t.box(hw - 0.12, hw + 0.12, -s.drop - 0.3, 2.85, 0, 0.2, frame);
    for (const u of [-hw, hw]) { // foot and head of each pilaster
      t.box(u - 0.16, u + 0.16, -s.drop - 0.3, 0.3, 0, 0.25, frame);
      t.box(u - 0.16, u + 0.16, 2.62, 2.8, 0, 0.25, frame);
    }
  } else for (const side of [-1, 1]) {
    const [a, b] = metal ? [hw - 0.12, hw + 0.15] : slim ? [hw - 0.03, hw + 0.05] : [hw - 0.2, hw + 0.14];
    t.box(Math.min(side * a, side * b), Math.max(side * a, side * b), -s.drop - 0.3, 2.82, 0, metal ? 0.18 : slim ? 0.16 : 0.22, clad || (slim ? frame : pier));
  }
  t.k = STONE;
  t.box(-hw, hw, -s.drop - 0.3, 0.04, 0, 0.14, '#7d7870');
  t.k = STEP;
  if (s.drop > 0.4) t.box(...at(door + m, 1 - 2 * m), -s.drop - 0.3, 0.02, 0.1, 0.55, '#8d8a83'); // a level step to stand on
  t.k = 0;
  // Fascia with the name.
  const board = clad ? 1 : boardOf(s.top ?? FRONT) / (FRONT - GLASS); // how much higher the board is than usual, or lower
  const signW = clad ? Math.min(1.25 + 0.4 * h('sw'), s.w / 2 - 0.3) : Math.min(4.8, s.w - 0.2, 2 * SIGN_ASPECT * (0.33 * board - 0.03)) / 2, signH = signW / SIGN_ASPECT / board; // so that the name keeps its shape
  t.k = paint;
  if (clad) { // the same stone over all the shops of the house, and a small plate with the name
    t.k = SKIN; t.box(-hw - 0.15, hw + 0.15, 2.8, tall ? 3.55 : crown, 0, 0.2, clad);
    if (tall) { // a high ground floor: a second row of panes over the name
      const y0 = 3.55, y1 = crown - 0.35, v = f[3] - (f[3] - f[1]) * 0.16, e = hw - 0.2;
      t.box(-hw - 0.15, hw + 0.15, y1, crown, 0, 0.2, clad);
      t.box(-hw - 0.15, -e, y0, y1, 0, 0.2, clad); t.box(e, hw + 0.15, y0, y1, 0, 0.2, clad);
      panes.quad([[-e, y0, 0.07], [e, y0, 0.07], [e, y1, 0.07], [-e, y1, 0.07]], light, plain ? [f[0], v, f[2], f[3]] : [f[2], v, f[0], f[3]], night || 0.8 * late, room);
      t.k = paint;
      const n = Math.round(2 * e / 1.1);
      for (let i = 0; i <= n; i++) { const u = -e + 2 * e * i / n; t.bar(u - 0.03, u + 0.03, y0, y1, 0.07, 0.14, frame); }
      for (const y of y1 - y0 > 1.5 ? [y0, (y0 + y1) / 2, y1 - 0.06] : [y0, y1 - 0.06]) t.bar(-e, e, y, y + 0.06, 0.07, 0.15, frame);
      t.k = SKIN;
    }
    if (scheme.canopy && !s.dry) t.box(-hw - 0.15, hw + 0.15, crown, crown + 0.16, 0, 1.35, '#8f9290');
    else t.box(-hw - 0.15, hw + 0.15, crown, crown + 0.1, 0, metal ? 0.22 : 0.28, clad);
    t.k = PAINTED; t.box(-signW - 0.03, signW + 0.03, 3.11 + lift - signH, 3.15 + lift + signH, 0.2, face + 0.015, T.bg, false, late);
  } else if (!s.glazed && s.flush !== null && Math.abs(s.flush - s.y) < 0.35 && h('sb') < 0.55) { // a shallow box on the wall, no longer than the name; it hides nothing, so only where no window of the house comes up behind it
    t.box(-signW - 0.03, signW + 0.03, 3.11 - signH, 3.15 + signH, 0, face, T.bg, false, late);
  } else if (slim) t.box(-hw - 0.05, hw + 0.05, 2.8, 3.44, 0, face, s.glazed ?? T.bg, false, late);
  else {
    t.box(-hw - 0.15, hw + 0.15, 2.8, 3.46, 0, face, T.bg, false, late);
    if (style === PIERS) t.k = STONE;
    t.box(-hw - 0.2, hw + 0.2, 3.44, 3.52, 0, 0.36, style === PIERS ? pier : T.bg, false, style === PIERS ? 0 : 0.5 * late); // cornice, throws a shadow line
  }
  t.k = paint;
  signFace(t, s, atlas, T, 0, 3.13 + lift, signW, signH, face + 0.02, night || late);
  t.k = 0;

  // Awning below the fascia: sloped cloth (seen from both sides) and a valance.
  if (clad) { // plain cloth, one over the window and sometimes one over the door
    if (scheme.cloth >= 0 && T.awning && h('a') < 0.55 + 0.45 * T.awning && !scheme.canopy && !s.terrace && !s.dry) { // the same cloth along the house
      const look = scheme.cloth, rolled = h('ro') < 0.35, over = (a, b) => { const [p, q] = at(a, b); awning(t, atlas, (p + q) / 2, (q - p) / 2, 2.7, look, rolled, shuts); };
      over(0.02, door - 0.18 / s.w);
      if (h('ad') < 0.4) over(door + 0.06 / s.w, 0.98);
    }
  } else if (s.shed) { // no cloth on a hall: a flat lid of steel over the whole front, or nothing
    if (h('a') < 0.5 && !s.terrace && !s.dry) { t.k = METAL; t.box(-hw, hw, 3.44, 3.54, 0, 1.1, frame); t.k = 0; }
  } else if (h('a') < T.awning && !s.terrace && !s.dry) {
    const edge = frontAwning(t, atlas, hw, face + 0.01, shuts, h);
    t.t = shuts;
    if (edge && h('bu') < (BULBS.has(s.type) ? 0.7 : 0.2)) for (let i = 0, n = Math.floor(s.w / 0.45); i < n; i++) { // a string of lights along the lower edge, clear of the cloth so the street sees it
      const u = -hw + s.w * (i + 0.5) / n, y = edge.y + 0.035, d = edge.d + 0.012;
      t.box(u - 0.006, u + 0.006, y, y + 0.03, d, d + 0.012, '#24211e');
      const at = [[u + 0.027, d + 0.006], [u, d + 0.033], [u - 0.027, d + 0.006], [u, d - 0.021]];
      for (let j = 0; j < 4; j++) { // eight faces from four bent quads: rounder than a box, and fewer of them
        const p = at[j], q = at[(j + 1) % 4];
        t.quad([[p[0], y - 0.03, p[1]], [u, y + 0.004, d + 0.006], [q[0], y - 0.03, q[1]], [u, y - 0.066, d + 0.006]], '#ffe2ab', undefined, night ? -1.49 : 0.99 * late);
      }
    }
    t.t = 0;
  }

  if (h('b') < (scheme?.canopy || s.hall || s.shed ? 0 : clad ? 0.4 : 0.5)) hangingSign(t, s, atlas, T, late, night, h, 3.55);
  t.fit = null;
  if (s.terrace) buildTerrace(t, clear, inside, s, { T, late, door: doorOf(s) });
  else pavement(stand, s, atlas, T, shuts, h);
}

const picker = (h) => (list, k) => list[Math.floor(h(k) * list.length) % list.length];

/** Hanging sign, square to the wall so it reads while riding along the street. */
function hangingSign(t, s, atlas, T, late, night, h, y0) {
  const left = s.house ? s.house.door >= s.house.n / 2 : h('bs') < 0.5; // in an old house away from the door, whose sign it would cover
  const u = (left ? -1 : 1) * (s.w / 2 - 0.1), size = s.house ? 0.55 : 0.7, y1 = y0 + size, d0 = 0.25, d1 = d0 + size, ic = atlas.icons[s.type][T.k];
  if (s.head <= (t.fit ? t.fit(y1) : y1) + 0.15) return;
  const x = s.x + s.nz * u, z = s.z - s.nx * u;
  if ((t.hung ??= []).some(([p, q]) => Math.hypot(p - x, q - z) < 1.6)) return; // the neighbour's hangs there already
  t.hung.push([x, z]);
  if (h('sh') < (s.house ? 0.6 : 0.3)) return roundSign(t, u, y0 + size / 2, d0, size, s.house, ic, night || 0.8 * late);
  // After dark: a box lit from inside, or a painted board lit from under its arm, brightest at the top.
  const box = !s.house && h('lb') < 0.6, e = box ? 0.06 : 0.03, glow = night || 0.8 * late;
  t.k = METAL; t.box(u - 0.012, u + 0.012, y1 + 0.03, y1 + 0.07, 0, d1 + 0.08, '#232323');
  if (box) t.box(u - 0.055, u + 0.055, y0 - 0.02, y1 + 0.02, d0 - 0.02, d1 + 0.02, '#2b2c2d', true);
  for (const a of [1, -1]) {
    const first = t.kind.length, d = a > 0 ? [d1, d0] : [d0, d1];
    t.k = 0; t.quad([[u + a * e, y0, d[0]], [u + a * e, y0, d[1]], [u + a * e, y1, d[1]], [u + a * e, y1, d[0]]], '#ffffff', ic, glow);
    for (let i = 0; i < 4; i++) t.kind[first + i] = box ? 130 : i < 2 ? 110 : 145; // from 100: how brightly it is lit, in the shader 0 to 0.5
  }
}

const ROUND = 20, TURN = Array.from({ length: ROUND }, (_, i) => [Math.cos((i * 2 * Math.PI) / ROUND), Math.sin((i * 2 * Math.PI) / ROUND)]);
const TALL = new Set(['leaf', 'cup', 'cutlery', 'hammer', 'book', 'note', 'bed', 'sheaf', 'bean', 'wine', 'pot', 'wrap', 'pole', 'button', 'bun', 'lamp', 'chair', 'rug', 'bag']); // pictures that an oval lying down would cut
/** A round sign, on old houses often an oval, painted on a disc with a rim, on two short chains. */
function roundSign(t, u, y, d0, size, old, ic, glow) {
  const b = size * 0.46, a = old && t.s.seed % 2 < 1 && !TALL.has(signOf(t.s).icon) ? b * 1.25 : b, d = d0 + a, top = y + size / 2 + 0.03;
  t.k = METAL; t.box(u - 0.012, u + 0.012, top, top + 0.04, 0, d + a + 0.08, '#232323');
  for (const o of [-1, 1]) t.box(u - 0.008, u + 0.008, y + b * 0.75, top, d + o * a * 0.6 - 0.008, d + o * a * 0.6 + 0.008, '#232323');
  // The picture as it is, cut to the shape 53 px from its middle (rect() in atlas.js leaves 122 of 128): the frame drawn in it lies outside.
  const [cu, cv] = [(ic[0] + ic[2]) / 2, (ic[1] + ic[3]) / 2], [su, sv] = [((ic[2] - ic[0]) * 53) / 122 / a, ((ic[3] - ic[1]) * 53) / 122 / a];
  for (const o of [1, -1]) for (const [rim, e] of [[0.025, 0.012], [0, 0.016]]) for (let i = 1; i < ROUND - 1; i += 2) {
    const at = [0, i, i + 1, i + 2].map((k) => TURN[(o > 0 ? ROUND - k : k) % ROUND]), first = t.kind.length;
    t.k = rim ? METAL : 0;
    t.quad(at.map(([c, n]) => [u + o * e, y + n * (b + rim), d + c * (a + rim)]), rim ? '#2b2a28' : '#ffffff', rim ? t.white : at.flatMap(([c, n]) => [cu - o * c * a * su, cv + n * b * sv]), rim ? 0 : glow);
    if (!rim) for (let q = 0; q < 4; q++) t.kind[first + q] = 124 + 14 * at[q][1]; // from 100: how brightly it is lit; most at the top, from the lamp
  }
  t.k = 0;
}

/** Where a café has its tables: [{ u, d, third, long }], third: a chair on the street side as well as the two along the wall; long: with benches, for six. */
function tablesOf(s, atlas) {
  const T = signOf(s), h = (k) => hash01(k + s.seed), hw = s.w / 2;
  if (s.drop > SLOPE || T.buckets) return [];
  if (s.paint) return longTablesOf(s, doorOf(s));
  if (s.room <= 2.6 || s.w <= (s.calm ? 4.5 : 4.8) || h('c') >= T.tables * (s.calm ? 1.5 : 1)) return [];
  if (s.type !== 'hotell' && s.room > 3.2 && h('long') < 0.22) {
    const long = longTablesOf(s, doorOf(s));
    if (long.length) return long;
  }
  // On either side of the door, whose steps reach further, with room beside it for the A-board.
  const door = doorOf(s), clear = s.house?.rise > 0.1 ? 0.97 : WAY + 0.1, board = hasBoard(s, atlas) ? 0.95 : 0, left = door > 0, us = [];
  for (const [a, b] of [[-hw, door - clear - (left ? board : 0)], [door + clear + (left ? 0 : board), hw]]) {
    const n = Math.floor((b - a - WIDE) / 2) + 1; // 2 m from one to the next, or more
    for (let i = 0; i < n; i++) us.push(n > 1 ? a + WIDE / 2 + ((b - a - WIDE) * i) / (n - 1) : (a + b) / 2);
  }
  return (s.room > 5.8 ? [1.55, 3.55] : [1.55]).flatMap((d) => us.map((u, i) => ({ u, d, third: s.room > d + 2.4 && h('t' + i + d) < 0.5 })));
}
const SLOPE = 0.45; // m the ground may fall along a front that has things outside; each table looks for a level spot of its own
const WAY = 0.45, WIDE = 1.76; // m: half the way to a door that stays free, and a table with its two chairs
/** Does the shop set out an A-board, if there is room? */
const hasBoard = (s, atlas) => !!atlas.boards[s.type] && hash01('p' + s.seed) < 0.55;
const CHAIR = 0.66; // m from the middle of the table to that of a chair

/** How high kerbs, slabs and streets for walking lie on the ground: (x, z, y) => metres. Below 0 in yards, where the ground is drawn a little lower. */
const pavingOn = (ctx, asphalt) => (x, z, y) => Math.max(ctx.floor?.above(x, z, y) ?? 0, ctx.streetDetails?.pavedAt?.(x, z) || -Infinity, asphalt?.on(x, z) || -Infinity);

/** ctx.cafeTables: { items: [{ x, y, z, rot (faces the street), third, group, shuts; long tables also long, top (height of the table top) and seats; those on a terrace seats and roofed }], closing(item) 0..1, away(item) }, for the guests. */
function* publishTables(ctx, shops, atlas, asphalt) {
  const parts = ({ third, long }) => long ? LONG : [[-CHAIR, 0, CHAIR, 0, 0.22], [0, 0, 0, 0, 0.33], ...(third ? [[0, 0, 0, CHAIR, 0.22]] : [])];
  const items = [], room = ctx.furniture?.room, trunks = new Grid(8), wanted = new Set(), list = ctx.trees?.list || [];
  for (const s of shops) for (const i of [-8, 0, 8]) for (const j of [-8, 0, 8]) wanted.add(trunks.key(Math.floor((s.x + i) / 8), Math.floor((s.z + j) / 8)));
  for (let i = 0; i < list.length; i++) {
    if (i % 4000 === 0) yield;
    const { x, z } = list[i];
    if (wanted.has(trunks.key(Math.floor(x / 8), Math.floor(z / 8)))) trunks.insert(list[i], x, z, x, z);
  }
  const streets = ctx.streetIndexJob?.result; // there once the furniture stands
  // Trees, what a square of its own feature has (those are not in the furniture's `room`), and tracks in gravel or grass.
  const onSomething = (x, z) => trunks.near(x, z, 0.8).some((t) => Math.hypot(t.x - x, t.z - z) < 0.8) || /^(square-|seat$)/.test(ctx.postAt?.(x, z, 0.33)?.kind) || ctx.looseBedAt?.(x, z);
  const paved = pavingOn(ctx, asphalt); // what things outside stand on, from the threshold: the ground often falls away from the wall
  for (const s of shops) s.level = (u, d) => { const x = s.x + s.nz * u + s.nx * d, z = s.z - s.nx * u + s.nz * d, y = ctx.heightAt(x, z); return y + paved(x, z, y) - s.y; };
  // The way out of every shop, also the one next door: [x, z, nx, nz] of each door.
  const doors = new Grid(4);
  for (const s of shops) { const u = doorOf(s), x = s.x + s.nz * u, z = s.z - s.nx * u; doors.insert([x, z, s.nx, s.nz], Math.min(x, x + s.nx * 2.4) - 1, Math.min(z, z + s.nz * 2.4) - 1, Math.max(x, x + s.nx * 2.4) + 1, Math.max(z, z + s.nz * 2.4) + 1); }
  /** Is this spot, so many metres wide to either side, in the way of a door? */
  const inWay = (x, z, half) => doors.at(x, z).some(([a, b, nx, nz]) => { const d = (x - a) * nx + (z - b) * nz; return d > 0 && d < 2.4 && Math.abs((x - a) * nz - (z - b) * nx) < WAY + half; });
  let turn = 0;
  for (const s of shops) {
    if (++turn % 200 === 0) yield; // 6000 shops, 50 ms
    s.tables = (s.terrace ? [] : tablesOf(s, atlas)).filter((table) => {
      const { u, d, third, long } = table, spots = long ? [[-0.95, -0.7], [0.95, -0.7], [0, 0], [-0.95, 0.7], [0.95, 0.7]] : [[-CHAIR, 0], [CHAIR, 0], [0, 0], [0, third ? CHAIR : 0]];
      const under = (long ? spots : [[-0.85, 0], [-CHAIR, 0], [CHAIR, 0], [0.85, 0], [0, -0.3], [0, third ? 0.85 : 0.3]]).map(([i, j]) => s.level(u + i, d + j)), low = Math.min(...under), slope = Math.max(...under) - low;
      if (slope > 0.16) return false; // nobody puts a table there
      table.y = low + 0.35 * slope;
      const at = (i, j) => [s.x + s.nz * (u + i) + s.nx * (d + j), s.z - s.nx * (u + i) + s.nz * (d + j)], [x, z] = at(0, 0);
      const t = { x, y: s.y + table.y, z, rot: Math.atan2(s.nx, s.nz), third, group: hoursOf(s.type), shuts: shutsOf(s), ...(long && { long, top: TOP, seats: SIX }) };
      if (spots.some(([i, j]) => ctx.blockedAt(...at(i, j)) || onSomething(...at(i, j)) || inWay(...at(i, j), 0.22) || onAsphalt(ctx, ...at(i, j)) || ctx.bays?.on(...at(i, j)) || (streets && onTrack(streets, ...at(i, j), 0.35))) || room?.fits(t, parts) === false) return false;
      room?.add(t, parts);
      return items.push(t);
    });
  }
  yield;
  const boards = [];
  for (const [i, s] of shops.entries()) {
    if (i % 500 === 499) yield;
    placeBoard(s, atlas, room, boards, (x, z) => ctx.blockedAt(x, z) || onSomething(x, z) || inWay(x, z, 0.4) || onAsphalt(ctx, x, z) || ctx.bays?.on(x, z) || (streets && onTrack(streets, x, z, 0.6)));
  }
  yield;
  const goods = [];
  for (const s of shops) {
    if (++turn % 200 === 0) yield;
    s.goods = s.drop > SLOPE || s.tables.length ? [] : goodsOf(s, doorOf(s)).filter((g) => {
      const at = (i, j) => [s.x + s.nz * (g.u + i) + s.nx * (g.d + j), s.z - s.nx * (g.u + i) + s.nz * (g.d + j)], corners = [[-0.75, 0.27], [0.75, 0.27], [0, 0.27]], under = corners.map(([i, j]) => s.level(g.u + i, g.d + j));
      g.y = Math.min(...under);
      if (Math.max(...under) - g.y > 0.12 || corners.some(([i, j]) => ctx.blockedAt(...at(i, j)) || onSomething(...at(i, j)) || inWay(...at(i, j), 0) || (streets && onTrack(streets, ...at(i, j), 0.6)))) return false;
      const [x, z] = at(0, 0), it = { x, z, y: s.y + g.y, rot: Math.atan2(s.nx, s.nz), group: hoursOf(s.type), shuts: shutsOf(s) };
      if (room?.fits(it, FOOT) === false) return false;
      room?.add(it, FOOT);
      return goods.push(it);
    });
  }
  ctx.stats.shopGoods = goods.length;
  const closing = (t) => (t.group > 3 ? 0 : shutAt(HOURS[t.group], ctx.sky?.time ?? 12)), away = (t) => t.shuts > 0 && closing(t) > t.shuts;
  // On the terraces, for the guests only: the terrace as a whole is solid. seats: [across, towards the wall] from the table.
  const inside = shops.flatMap((s) => (s.terrace ? terraceTables(s, doorOf(s)).map(({ u, d, seats }) => ({ x: s.x + s.nz * u + s.nx * d, y: s.y + s.terrace.floor, z: s.z - s.nx * u + s.nz * d,
    rot: Math.atan2(s.nx, s.nz), group: hoursOf(s.type), shuts: 0, roofed: s.terrace.kind !== PARASOLS, seats: seats.map(([a, b]) => [u - a, d - b]) })) : []));
  ctx.cafeTables = { items: [...items, ...inside], closing, away, chair: CHAIR };
  const near = new Grid(8);
  for (const t of items) near.insert(t, t.x - 1.5, t.z - 1.5, t.x + 1.5, t.z + 1.5);
  for (const g of [...goods, ...boards]) near.insert(g, g.x - 1.5, g.z - 1.5, g.x + 1.5, g.z + 1.5);
  // While the city is built nothing counts as away: what is placed then, a hedge or a parked car, stays where it is all day.
  const cleared = (x, z) => { if (ctx.loading.active) return false; let best = 9, at = null; for (const t of near.at(x, z)) { const d = (t.x - x) ** 2 + (t.z - z) ** 2; if (d < best) { best = d; at = t; } } return !!at && away(at); };
  ctx.posts.push({ kind: 'table', items, parts, away: cleared }, { kind: 'goods', items: goods, parts: FOOT, away: cleared }, { kind: 'board', items: boards, parts: STAND, away: cleared });
}
const STAND = [[-0.17, 0, 0.17, 0, 0.28]]; // the foot of an A-board
/** Where the A-board stands, facing riders in both directions: `s.board`, if there is a spot clear of lamps, bins and tables. Joins `boards` as a thing on the ground, for ctx.posts. */
function placeBoard(s, atlas, room, boards, taken) {
  const h = (k) => hash01(k + s.seed);
  if (s.terrace || s.drop > SLOPE || s.room <= 1.9 || !hasBoard(s, atlas)) return;
  const door = doorOf(s), beside = door > 0 ? door - 0.9 : door + 0.9, u0 = s.tables.length ? beside : (h('pu') - 0.5) * (s.w - 1.5), d = s.house?.rise > 0.3 ? 1.75 : 1.45;
  for (const u of [u0, u0 + 0.8, u0 - 0.8, beside]) {
    const it = { x: s.x + s.nz * u + s.nx * d, z: s.z - s.nx * u + s.nz * d, rot: Math.atan2(s.nx, s.nz), group: hoursOf(s.type), shuts: shutsOf(s) };
    if (Math.abs(u) > s.w / 2 || taken(it.x, it.z) || room?.fits(it, STAND) === false) continue;
    // What it says: not what a board in sight says already.
    const list = atlas.boards[s.type], from = Math.floor(h('pt') * list.length), said = new Set(boards.filter((b) => Math.hypot(b.x - it.x, b.z - it.z) < 60).map((b) => b.uv));
    const uv = list.map((_, i) => list[(from + i) % list.length]).find((t) => !said.has(t));
    if (!uv) return;
    room?.add(it, STAND);
    s.board = { u, d, y: s.level(u, d), uv };
    boards.push(Object.assign(it, { y: s.y + s.board.y, uv }));
    return;
  }
}
/** How far into the closing hour this shop clears up; 0: never. */
const shutsOf = (s) => (hoursOf(s.type) > 3 ? 0 : 0.15 + 0.6 * hash01('z' + s.seed));

/** Things on the pavement, only where they stay clear of the roadway and the ground is level. */
function pavement(t, s, atlas, T, shuts, h) {
  if (s.drop > SLOPE) return;
  const hw = s.w / 2, pick = picker(h);
  t.t = -shuts;
  const { tables } = s, seating = tables.length > 0;
  if (s.board) {
    const { u, d, y, uv } = s.board;
    // A-board standing square to the wall, facing riders in both directions.
    for (const k of [-1, 1]) { // a leaf leans by 0.26 m; written on outside, plain wood on its back and round its edges
      const p = (e, up, thick) => [u + k * (0.3 - 0.26 * up - 0.023 * thick), y + 0.95 * up - 0.006 * thick, d + 0.3 * e * k];
      t.quad([p(1, 0, 0), p(-1, 0, 0), p(-1, 1, 0), p(1, 1, 0)], '#ffffff', uv, 0.3);
      t.quad([p(-1, 0, 1), p(1, 0, 1), p(1, 1, 1), p(-1, 1, 1)], '#4f3822');
      t.quad([p(1, 0, 1), p(1, 0, 0), p(1, 1, 0), p(1, 1, 1)], '#7b5836');
      t.quad([p(-1, 0, 0), p(-1, 0, 1), p(-1, 1, 1), p(-1, 1, 0)], '#7b5836');
      t.quad([p(1, 1, 0), p(-1, 1, 0), p(-1, 1, 1), p(1, 1, 1)], '#7b5836');
    }
  }
  for (const g of s.goods) drawGoods(t, g, KINDS, drum);
  if (T.buckets && s.room > 1.2) {
    const clear = Math.max(s.house ? 1.2 : 0.6, doorRoom(s) + 0.2);
    for (const [u, d, seed] of bucketsOf(s, doorOf(s), clear, s.goods)) bucket(t, u, s.level(u, d), d, seed, METAL, drum);
  } else if (seating) {
    const wood = h('w') < 0.5 ? '#cbb893' : '#e4e1d8', seat = pick(CHAIRS, 'ch'), mixed = h('mx') < (s.house ? 0.5 : 0.15); // mixed: each piece has a paint and shape of its own choice
    for (const { u, y, d, third, long } of tables) {
      if (long) { drawLongTable(t, s, { u, y, d }, KINDS); continue; }
      const chairs = [[u - CHAIR, d, -1], [u + CHAIR, d, 1]];
      if (third) chairs.push([u, d + CHAIR, 1, true]);
      if (mixed && h('mt' + u + d) < 0.6) foldingTable(t, { u, y, d }, foldingPaint(s, `${u},${d}`), KINDS); else cafeTable(t, u, y, d, wood);
      for (const [cu, cd, side, out] of chairs) {
        const own = mixed ? foldingPaint(s, `${cu},${cd}`) : seat;
        if (mixed && h('mc' + cu + cd) < 0.7) foldingChair(t, { u: cu, y, d: cd }, side, own, KINDS, out);
        else cafeChair(t, cu, y, cd, side, own, out);
      }
    }
  }
  t.t = 0;
}

const KINDS = { METAL, WOOD, BOARD, CLOTH };
/** Upright cylinder with `n` sides (even, at least 6) and a lid; `foot` is its radius at the bottom. */
function drum(t, u, d, y0, y1, r, n, color, lid = color, foot = r) {
  const at = (i, y) => { const q = y === y1 ? r : foot, a = i * 2 * Math.PI / n; return [u + Math.cos(a) * q, y, d - Math.sin(a) * q]; };
  for (let i = 0; i < n; i++) {
    t.quad([at(i, y0), at(i + 1, y0), at(i + 1, y1), at(i, y1)], color);
    if (i % 2 === 0) t.quad([[u, y1, d], at(i, y1), at(i + 1, y1), at(i + 2, y1)], lid);
  }
}

/** Round table on one foot. The guests bring what stands on it (people/tableware.js). */
function cafeTable(t, u, y, d, color) {
  drum(t, u, d, y + 0.70, y + 0.73, 0.34, 16, color);
  t.k = METAL;
  t.box(u - 0.025, u + 0.025, y, y + 0.7, d - 0.025, d + 0.025, '#2a2c2e', true);
  t.box(u - 0.22, u + 0.22, y, y + 0.03, d - 0.03, d + 0.03, '#2a2c2e', true); t.box(u - 0.03, u + 0.03, y, y + 0.03, d - 0.22, d + 0.22, '#2a2c2e', true);
  t.k = 0;
}

/** Light café chair whose back is on the `side` away from the table; out: the table is towards the wall instead of beside it. */
function cafeChair(t, cu, y, cd, side, color, out = false) {
  const put = (u0, u1, y0, y1, d0, d1) => (out ? t.box(cu + d0, cu + d1, y0, y1, cd + u0, cd + u1, color, true) : t.box(cu + u0, cu + u1, y0, y1, cd + d0, cd + d1, color, true));
  const w = 0.19, leg = 0.013;
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const back = a === side;
    put(a * w - leg, a * w + leg, y, y + (back ? 0.86 : 0.44), b * w - leg, b * w + leg);
  }
  put(-w - 0.02, w + 0.02, y + 0.43, y + 0.46, -w - 0.02, w + 0.02);
  put(-w, w, y + 0.2, y + 0.215, -w - 0.01, -w + 0.01); put(-w, w, y + 0.2, y + 0.215, w - 0.01, w + 0.01);
  for (const [y0, y1] of [[0.56, 0.64], [0.74, 0.86]]) put(side * w - 0.01, side * w + 0.01, y + y0, y + y1, -w, w);
}
