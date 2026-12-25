// Faces that live: lids that shut, eyes that look somewhere, a smile, a mouth that moves in speech. For everybody near the
// camera, in both quality levels; further away only the head turns (scanned.js).
//
// Two attributes say for every corner of the nearest level how far it goes: _ways, along with what it belongs to, and _jaw. They come from
// pipeline/photographed_faces.mjs, and for the people built in Blender from pipeline/blender/people/export.py. How far each person is on that way stands behind their bones in the texture, in FACE_TEXELS texels.
export const FACE_TEXELS = 2; // shut, smile, open, -; then where the eyes look: to the left, down (radians)
export const REACH = 0.02; // m: the length that 1 stands for in both attributes; the scripts cut off what goes further
/** Where the face of somebody stands among the numbers of the texture: rows of `joints` bones, three texels each, and then the face. */
export const faceAt = (row, joints) => ((row + 1) * (joints * 3 + FACE_TEXELS) - FACE_TEXELS) * 4;

/** Behind the bones, as faceAt(). Needs uBones and aWho (HEAD_GLSL in scanned.js). */
export const FACE_VERTEX = (joints) => /* glsl */`
attribute vec4 aWays, aJaw;
vec3 faceEye(vec3 v, vec2 look) { // turned down, then to the side
  vec2 c = cos(look), s = sin(look);
  v = vec3(v.x, v.y * c.y - v.z * s.y, v.y * s.y + v.z * c.y);
  return vec3(v.x * c.x + v.z * s.x, v.y, v.z * c.x - v.x * s.x);
}
int faceKind() { return int(aWays.w * 127.0 + 0.5); } // 1 lids and lashes, 2 the rest of the skin, 3 eyes; also 127, where there is no such attribute: the way is 0 there
vec4 faceState(int i) { return texelFetch(uBones, ivec2(${joints * 3} + i, int(aWho.x + 0.5)), 0); }
vec3 facePlace() {
  vec3 way = aWays.xyz * ${REACH};
  int kind = faceKind();
  if (kind == 0) return position;
  if (kind > 2) return position - way + faceEye(way, faceState(1).xy);
  vec4 f = faceState(0);
  float k = kind == 1 ? f.x : f.y;
  vec3 p = position + way * k + aJaw.xyz * ${REACH} * f.z;
  if (kind == 1) p.z += 0.5 * k * (1.0 - k) * length(way); // around the eye, not through it
  return p;
}
/** Whether this belongs to an eye, and how high up on it, from -1 to 1. */
vec2 faceEyeball() { return faceKind() == 3 ? vec2(1.0, normalize(aWays.xyz).y) : vec2(0.0); }
/** How much of the sky the body hides from here (pipeline/people_shade.mjs), 0 to 1. */
float faceHidden() { return aJaw.w; }
vec3 faceNormal() { return faceKind() == 3 ? faceEye(normal, faceState(1).xy) : normal; }`;

const near = (a, b, step) => a + (b - a) * Math.min(1, step), between = (a, b) => a + Math.random() * (b - a);
const SHUT = 0.07, OPEN = 0.14; // s: lids fall faster than they rise

/**
 * Where the eyes must turn to see a point: [to the left, down]. bone: twelve numbers from `at` on, the rows of the 3x4 matrix of the
 * head; tall: m, of the whole body; x, y, z: the point, as seen from the feet (to the left, up, ahead).
 */
export function lookFrom(bone, at, tall, x, y, z, out) {
  const a = x - bone[at + 3], b = y - bone[at + 7], c = z - bone[at + 11], back = (i) => bone[at + i] * a + bone[at + 4 + i] * b + bone[at + 8 + i] * c;
  const left = back(0), up = back(1) - tall * 0.935, ahead = back(2) - 0.07; // from between the eyes
  out[0] = Math.atan2(left, ahead); out[1] = Math.atan2(-up, Math.hypot(left, ahead));
  return out;
}

/** The face of one person, kept from picture to picture. */
export const createFace = () => ({ blink: 9, next: between(0, 4), yaw: 0, pitch: 0, toYaw: 0, toPitch: 0, stay: 0, smile: 0, jaw: 0, time: between(0, 60) });

/**
 * Moves a face on by `step` seconds and writes it to out[at...]. look: [to the left, down] as seen from the head, when there is
 * something to look at; speaks: 0 to 1; friendly: 0 to 1.
 */
export function moveFace(f, step, look, speaks, friendly, out, at) {
  f.time += step; f.next -= step; f.stay -= step; f.blink += step;
  const yaw = f.toYaw;
  if (look) { f.toYaw = Math.max(-0.6, Math.min(0.6, look[0])); f.toPitch = Math.max(-0.35, Math.min(0.4, look[1])); f.stay = Math.min(f.stay, 0.4); }
  else if (f.stay < 0) { // eyes jump from one thing to the next, mostly ahead and a little down
    f.stay = between(0.5, 2.8); f.toYaw = between(-0.3, 0.3) * Math.random(); f.toPitch = between(-0.04, 0.14);
  }
  if (f.next < 0 || (Math.abs(f.toYaw - yaw) > 0.3 && f.blink > 1)) { f.blink = 0; f.next = Math.random() < 0.15 ? 0.35 : between(2, 6.5); } // also when the eyes jump far
  f.yaw = near(f.yaw, f.toYaw, step * 22); f.pitch = near(f.pitch, f.toPitch, step * 22);
  f.smile = near(f.smile, friendly, step * 3);
  const syllable = Math.max(0, Math.sin(f.time * 15.1) * 0.6 + Math.sin(f.time * 9.7 + 1) * 0.5) * (0.65 + 0.35 * Math.sin(f.time * 2.3));
  f.jaw = near(f.jaw, speaks * syllable, step * 24);
  const lid = f.blink < SHUT ? f.blink / SHUT : Math.max(0, 1 - (f.blink - SHUT) / OPEN);
  out[at] = Math.max(lid * lid * (3 - 2 * lid), 0.05 + Math.max(0, f.pitch) * 0.7 + f.smile * 0.08); // the lids follow a glance down
  out[at + 1] = f.smile; out[at + 2] = f.jaw * 0.42; out[at + 3] = 0;
  out[at + 4] = f.yaw; out[at + 5] = f.pitch;
}
