// Photographed rooms behind the glass (panoramas from Poly Haven, CC0), packed by pipeline/shop_rooms.py in this order.
// They arrive after the game is playable; until then, and for the trades without a good photo, the drawn rooms show.
import { FRONTS } from './atlas.js';

// Size of each room in metres, seen from where the camera stood: half the width, depth, height of the lens, and from there to the ceiling.
const SPACES = {
  cafe: [3.2, 2.7, 1.5, 1.6], counter: [3.4, 3.6, 1.5, 1.6], dining: [5, 5, 1.5, 2.6], booths: [4.5, 4.5, 1.5, 1.9],
  kitchen: [4.5, 3.4, 1.5, 2.4], taps: [4.5, 2.6, 1.5, 2.4], bottles: [4.5, 4.2, 1.5, 1.9], home: [4, 3.6, 1.5, 1.7],
  gallery: [5, 5, 1.5, 1.9], office: [3.2, 3, 1.5, 1.4],
  waiting: [2.6, 2.3, 1.5, 1.3], lobby: [4, 4.5, 1.5, 1.5], gym: [5, 5, 1.5, 1.9], bikes: [4, 3.4, 1.5, 1.5],
};
const names = Object.keys(SPACES);
const COLUMNS = 4, STANDS = names.length, ROWS = Math.ceil((STANDS + 1) / COLUMNS); // STANDS: the cell after the rooms, with three bikes side by side, see pipeline/shop_bikes.mjs
const LOW = Math.sin(72 * Math.PI / 180), SPAN = LOW + Math.sin(45 * Math.PI / 180); // as in shop_rooms.py
const f = (n) => n.toFixed(4);

/** shopPhoto(room, o, d, w): colour of the photographed room where the ray `d` from `o` on the glass ends; false if there is no photo. */
export const PHOTO = `uniform sampler2D shopPhotos; uniform float shopPhotoOn;
const int PHOTO_OF[${FRONTS.length}] = int[${FRONTS.length}](${FRONTS.map((n) => names.indexOf(n)).join(', ')});
const vec4 SPACE_OF[${names.length}] = vec4[${names.length}](${names.map((n) => `vec4(${SPACES[n].map(f).join(', ')})`).join(', ')});
bool shopPhoto(int room, vec3 o, vec3 d, float w, out vec3 c) {
  int k = PHOTO_OF[room];
  c = vec3(0.0);
  if (k < 0 || shopPhotoOn < 0.5) return false;
  vec4 s = SPACE_OF[k];
  vec3 p = vec3(o.x - 0.5 * w, o.y - 0.44 - s.z, 0.0); // from the lens, which stood in the middle just behind the glass
  p = vec3(p.xy * 0.45, 0.0); // the walls are a plain box, so furniture smears when seen from far beside the lens: go only part of the way
  p.y = max(p.y, 0.02 - s.z);
  vec3 away = vec3(d.x < 0.0 ? min(d.x, -1e-4) : max(d.x, 1e-4), d.y < 0.0 ? min(d.y, -1e-4) : max(d.y, 1e-4), d.z);
  vec3 t = (vec3(away.x > 0.0 ? s.x : -s.x, away.y > 0.0 ? s.w : -s.z, s.y) - p) / away;
  vec3 h = p + away * min(t.x, min(t.y, t.z));
  vec2 at = vec2(0.5 + 0.5 * h.x / max(length(h.xz), 1e-3), (h.y / max(length(h), 1e-3) + ${f(LOW)}) / ${f(SPAN)}); // sines, as in the picture
  at = clamp(at, vec2(0.006, 0.01), vec2(0.994, 0.99));
  c = textureGrad(shopPhotos, (vec2(float(k % ${COLUMNS}), float(${ROWS - 1} - k / ${COLUMNS})) + at) / vec2(${f(COLUMNS)}, ${f(ROWS)}), dFdx(at) / vec2(${f(COLUMNS)}, ${f(ROWS)}), dFdy(at) / vec2(${f(COLUMNS)}, ${f(ROWS)})).rgb;
  return true;
}
/** The low stage behind the glass on which that stands: c, or its colour where the ray lands on it. */
vec3 shopStage(int room, vec3 o, vec3 d, vec3 c) {
  float z = d.y < 0.0 ? (0.4375 - o.y) / d.y * d.z : -1.0;
  if (room != ${FRONTS.indexOf('bikes')} || z < 0.0 || z > 1.1) return c;
  return vec3(0.27, 0.25, 0.225) * (1.0 - 0.3 * z) * (z > 1.07 ? 0.45 : 1.0);
}
/** What stands in front of a photographed room, at metres along and up in the plane of the window display: bikes, as many as there is room for, none of them stretched. */
vec4 shopStand(int room, vec2 at, float w, vec2 gx, vec2 gy) {
  const vec2 SIZE = vec2(1.3, 2.4375);
  if (room != ${FRONTS.indexOf('bikes')} || at.x < 0.0 || at.x > w || at.y < 0.4375 || at.y > 2.85) return vec4(0.0);
  float each = w / max(1.0, floor(w / SIZE.x)), n = floor(at.x / each), x = (at.x - (n + 0.5) * each) / SIZE.x;
  if (abs(x) > 0.49) return vec4(0.0);
  vec2 q = vec2((mod(n + floor(w * 7.0), 3.0) + 0.5 + x) / 3.0, clamp((at.y - 0.4375) / SIZE.y, 0.004, 0.99)), k = 1.0 / (vec2(3.0, 1.0) * SIZE * vec2(${f(COLUMNS)}, ${f(ROWS)}));
  return textureGrad(shopPhotos, (vec2(${f(STANDS % COLUMNS)}, ${f(ROWS - 1 - Math.floor(STANDS / COLUMNS))}) + q) / vec2(${f(COLUMNS)}, ${f(ROWS)}), gx * k, gy * k);
}
`;

/** Fetches the photos once the game is playable and hands them to the shader. */
export function loadPhotos(ctx, uniforms) {
  const show = (file, anisotropy, sharp) => async ({ texture }) => {
    const t = await texture(file, { srgb: true, anisotropy });
    if (uniforms.photos.value && !sharp) { t.dispose(); return; } // the sharp ones were quicker
    ctx.renderer.initTexture(t);
    uniforms.photos.value?.dispose();
    uniforms.photos.value = t;
    uniforms.on.value = 1;
    ctx.mark(sharp ? 'shopPhotosSharp' : 'shopPhotos');
  };
  // Cinematic has a queue of some 25 MB before its sharp photos: until then it shows those of Standard, instead of drawn rooms.
  ctx.later('shop rooms', show('shops/rooms.webp', 2, false), { standard: true, first: true });
  ctx.later('sharp shop rooms', show('cinematic/shops/rooms.webp', 8, true));
}
