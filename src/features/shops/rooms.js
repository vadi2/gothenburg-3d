// Photographed rooms behind the glass (panoramas from Poly Haven, CC0), packed by pipeline/shop_rooms.py in this order.
// They arrive after the game is playable; until then, and for the trades without a good photo, the drawn rooms show.
import { FRONTS } from './atlas.js';

// Size of each room in metres, seen from where the camera stood: half the width, depth, height of the lens, and from there to the ceiling.
const SPACES = {
  cafe: [3.2, 2.7, 1.5, 1.6], counter: [3.4, 3.6, 1.5, 1.6], dining: [5, 5, 1.5, 2.6], booths: [4.5, 4.5, 1.5, 1.9],
  kitchen: [4.5, 3.4, 1.5, 2.4], taps: [4.5, 2.6, 1.5, 2.4], bottles: [4.5, 4.2, 1.5, 1.9], home: [4, 3.6, 1.5, 1.7],
  gallery: [5, 5, 1.5, 1.9], office: [3.2, 3, 1.5, 1.4],
  waiting: [2.6, 2.3, 1.5, 1.3], lobby: [4, 4.5, 1.5, 1.5], gym: [5, 5, 1.5, 1.9],
};
const names = Object.keys(SPACES);
const COLUMNS = 4, ROWS = Math.ceil(names.length / COLUMNS);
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
