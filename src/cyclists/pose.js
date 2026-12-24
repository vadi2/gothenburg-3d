// How somebody sits on a bike: the body of the pedestrians (people-body.js) with the feet on the pedals and the hands on the grips.
// Only the cyclists' own materials have it (PEOPLE_RIDE); it costs those who walk nothing.
// In aAnim: x the angle of the left crank, y 0 rides .. 1 stands with the left foot on the ground, z 3 upright .. 3.9 bent forward, w the seed.

/** The bike everything is built around, for somebody of size 1; both grow with who rides. y is up, z ahead, the crank in the middle. Metres. */
export const BIKE = { wheel: 0.345, rear: -0.47, front: 0.6, crank: { y: 0.29, r: 0.17 }, saddle: { y: 0.91, z: -0.24 }, grip: { x: 0.27, y: 1.1, z: 0.22 }, pedal: 0.125 };
const f = (v) => v.toFixed(4);

export const RIDE_GLSL = /* glsl */`
void pplRide(inout vec3 p, inout vec3 n) {
  float bone = aPart.x, stand = aAnim.y, sport = (aAnim.z - 3.0) / 0.9, s = sign(p.x), y0 = p.y;
  if (bone > 5.5 && bone < 6.5) { p = vec3(0.0, 1.2, 0.0); return; } // no coats and skirts
  vec2 hip = mix(vec2(-0.22, 1.0), vec2(0.02, 0.89), stand); // ahead, up
  float lean = mix(0.19 + 0.3 * sport, 0.22, stand);
  if (bone > 0.5 && bone < 2.5) {
    bool left = bone < 1.5;
    float a = aAnim.x + (left ? 0.0 : 3.14159), pitch = 0.16 + 0.14 * cos(a - 0.9);
    vec2 ankle = vec2(${f(BIKE.crank.r)} * sin(a) - 0.115, ${f(BIKE.crank.y + 0.103)} + ${f(BIKE.crank.r)} * cos(a) + 0.11 * pitch);
    if (left) { ankle = mix(ankle, vec2(0.06, 0.087), stand); pitch *= 1.0 - stand; }
    vec2 to = vec2(ankle.x - hip.x, hip.y - ankle.y);
    float l = min(length(to), 0.812), knee = acos(clamp((l * l - 0.3324) / 0.3318, -1.0, 1.0));
    float thigh = atan(to.x, to.y) + asin(clamp(0.395 * sin(knee) / l, -1.0, 1.0));
    p.x *= 1.0 - 0.13 * smoothstep(0.66, 0.84, p.y); // the top of the thigh goes in under the jumper
    pplTurn(p, n, 0.085, (knee - thigh - pitch) * (1.0 - smoothstep(0.07, 0.115, p.y)));
    pplTurn(p, n, 0.48, -knee * (1.0 - smoothstep(0.42, 0.54, p.y)));
    pplTurn(p, n, 0.90, thigh);
    p.x += s * mix(${f(BIKE.pedal - 0.086)}, left ? 0.13 : ${f(BIKE.pedal - 0.086)}, stand) * smoothstep(0.9, 0.1, y0);
    p.yz += vec2(hip.y - 0.90, hip.x);
  } else if (bone > 2.5 && bone < 4.5) {
    vec2 shoulder = hip + 0.51 * vec2(sin(lean), cos(lean)), to = vec2(${f(BIKE.grip.z)} - shoulder.x, shoulder.y - ${f(BIKE.grip.y)});
    vec2 bent = pplReach(to);
    float cx = s * 0.2, lower = 1.0 - smoothstep(1.09, 1.21, p.y);
    p.x -= cx; pplYaw(p, n, -s * 1.3 * (1.0 - smoothstep(0.88, 1.12, p.y))); p.x += cx; // palms down
    pplTurn(p, n, 1.15, bent.y * lower);
    pplTurn(p, n, 1.41, bent.x);
    p.x += s * ${f(BIKE.grip.x - 0.215)} * smoothstep(1.4, 0.88, y0);
    p.yz += vec2(shoulder.y - 1.41, shoulder.x);
  } else {
    if (bone > 4.5 && bone < 5.5) { // the head stays up, and looks round now and then
      float skull = smoothstep(1.5, 1.56, p.y), f = aBody.x, look = 0.5 * sin((uTime + aAnim.w) * 0.4) * sin((uTime + aAnim.w) * 0.17);
      p.y -= 0.02;
      p.y = 1.5 + (p.y - 1.5) * mix(1.0, aLook.y, skull); p.xz *= mix(1.0, aLook.y * mix(1.0, 0.955, f), skull);
      pplYaw(p, n, look * skull);
      pplTurn(p, n, 1.51, 0.85 * lean * skull);
    }
    float round = 0.16 * (1.0 - stand); // no straight back
    if (p.y > 1.02) pplTurn(p, n, 1.1, -round * smoothstep(1.02, 1.3, p.y));
    pplTurn(p, n, 0.90, (round * 0.42 - lean) * (bone < 0.5 ? smoothstep(0.8, 1.0, p.y) : 1.0));
    p.yz += vec2(hip.y - 0.90, hip.x);
  }
}
`;

/** Puts a helmet in the place of the hat: a shell with a rim, on the bone and with the flag of the hat. */
export function withHelmet(THREE, geo, fine) {
  const HAT = 8, part = geo.attributes.aPart.array, pos = [...geo.attributes.position.array], nor = [...geo.attributes.normal.array], parts = [...part];
  const index = [...geo.index.array].filter((_, i, a) => part[a[i - (i % 3)] * 3 + 2] !== HAT);
  const add = (g) => {
    const base = pos.length / 3, count = g.attributes.position.count;
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    for (let i = 0; i < count; i++) parts.push(5, 8, HAT);
    for (const i of g.index.array) index.push(base + i);
  };
  const [w, h] = fine ? [28, 10] : [8, 4];
  // The rim curves: high over the ears, low at the back. Three grooves run from front to back, as deep as air holes look from a few metres.
  const shell = new THREE.SphereGeometry(1, w, h, 0, Math.PI * 2, 0, 1.75), v = shell.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i), y = v.getY(i), z = v.getZ(i), side = Math.abs(x), rim = Math.max(0, 0.35 - y);
    const groove = fine && y > 0.3 ? 0.07 * Math.max(0, Math.cos(side * 11)) * Math.min(1, (y - 0.3) * 4) : 0;
    v.setXYZ(i, x * (1 - groove), y * (1 - groove) + rim * (0.3 * side - (z < 0 ? 0.45 * -z : 0)), z * (z < 0 ? 1.06 : 1));
  }
  shell.computeVertexNormals();
  add(shell.rotateX(-0.1).scale(0.1, 0.108, 0.134).translate(0, 1.7, -0.006));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(parts, 3));
  g.setIndex(index);
  return g;
}
