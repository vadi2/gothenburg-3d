// Faces that live: lids that shut, eyes that look somewhere, a smile, a mouth that moves in speech. Only the people built in Blender
// have eyes and lids of their own (`fine` in people.json); of the others only the head turns (scanned.js).
//
// Two attributes say for every corner of the nearest level how far it goes (pipeline/blender/people/export.py): _ways, along with what
// it belongs to, and _jaw. How far each person is on that way stands behind their bones in the texture, in FACE_TEXELS texels.
export const FACE_TEXELS = 2; // shut, smile, open, -; then where the eyes look: to the left, down (radians)

/** m: number of texels of the bones. Goes behind scanBone(), which knows the row. */
export const FACE_VERTEX = (bones) => /* glsl */`
attribute vec4 aWays, aJaw;
vec3 faceEye(vec3 v, vec2 look) { // turned down, then to the side
  vec2 c = cos(look), s = sin(look);
  v = vec3(v.x, v.y * c.y - v.z * s.y, v.y * s.y + v.z * c.y);
  return vec3(v.x * c.x + v.z * s.x, v.y, v.z * c.x - v.x * s.x);
}
int faceKind() { return int(aWays.w * 127.0 + 0.5); } // 1 lids and lashes, 2 the rest of the skin, 3 eyes; also 127, where there is no such attribute: the way is 0 there
vec4 faceState(int i) { return texelFetch(uBones, ivec2(${bones} + i, int(aWho.x + 0.5)), 0); }
vec3 facePlace() {
  vec3 way = aWays.xyz * 0.02;
  int kind = faceKind();
  if (kind == 0) return position;
  if (kind > 2) return position - way + faceEye(way, faceState(1).xy);
  vec4 f = faceState(0);
  float k = kind == 1 ? f.x : f.y;
  vec3 p = position + way * k + aJaw.xyz * 0.02 * f.z;
  if (kind == 1) p.z += 0.5 * k * (1.0 - k) * length(way); // around the eye, not through it
  return p;
}
vec3 faceNormal() { return faceKind() == 3 ? faceEye(normal, faceState(1).xy) : normal; }`;

const near = (a, b, step) => a + (b - a) * Math.min(1, step), between = (a, b) => a + Math.random() * (b - a);
const SHUT = 0.07, OPEN = 0.14; // s: lids fall faster than they rise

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
