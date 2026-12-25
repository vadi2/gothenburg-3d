// The player's bike lights at night: glowing lamps and a pool of light on the road ahead. No real light source:
// adding one would recompile the shader of every material in the city at dusk. Built behind the loading screen, hidden by day.
import * as THREE from 'three';

const ACROSS = 5, ALONG = 9;           // vertices of the beam
const NEAR = 1.1, FAR = 20;            // m ahead of the bike
const halfWidth = (d) => 0.6 + d * 0.36;

/** front, rear: objects to hang the lamps on; at: their positions there. */
export function createLights(ctx, model, { front, frontAt, rear, rearAt }) {
  const night = ctx.sky.uniforms.night;
  const glow = (parent, at, color, size, facing) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), additive({ night, color: { value: new THREE.Color(color) }, size: { value: size }, facing: { value: facing } }, /* glsl */`
      uniform float size, facing; varying vec2 vP; varying float vA;
      void main() {
        vP = position.xy;
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vA = smoothstep(-0.35, 0.3, dot(normalize(mat3(modelViewMatrix) * vec3(0.0, 0.0, facing)), normalize(-mv.xyz))); // a lamp shines one way
        mv.xy += position.xy * size * mix(0.45, 1.0, smoothstep(0.8, 4.0, -mv.z)); // close up you see the lamp, not its glare
        mv.xyz *= 1.0 - 0.06 / length(mv.xyz); // in front of its own lamp, seen from anywhere
        gl_Position = projectionMatrix * mv;
      }`, /* glsl */`
      uniform float night; uniform vec3 color; varying vec2 vP; varying float vA;
      void main() {
        float r = length(vP), halo = max(0.0, 1.0 - r);
        gl_FragColor = vec4(mix(color, vec3(1.0), 0.7 * exp(-90.0 * r * r)), (halo * halo * halo * 0.65 + exp(-34.0 * r * r)) * vA * night);
      }`));
    m.position.set(...at);
    parent.add(m);
    return m;
  };
  const lamps = [glow(front, frontAt, '#fff0cc', 0.3, 1), glow(rear, rearAt, '#ff2010', 0.24, -1)];

  const flat = new THREE.PlaneGeometry(1, 1, ACROSS - 1, ALONG - 1), pos = flat.attributes.position, side = [], ahead = [];
  for (let i = 0; i < pos.count; i++) { side.push(pos.getX(i) * 2); const t = 0.5 - pos.getY(i); ahead.push(NEAR + (FAR - NEAR) * t * t); }
  flat.setAttribute('beam', new THREE.BufferAttribute(Float32Array.from(side.flatMap((s, i) => [s, ahead[i]])), 2));
  pos.setUsage(THREE.DynamicDrawUsage);
  const beam = new THREE.Mesh(flat, additive({ night }, /* glsl */`
    attribute vec2 beam; varying vec2 vB;
    void main() { vB = beam; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, /* glsl */`
    uniform float night; varying vec2 vB;
    void main() {
      float across = 1.0 - vB.x * vB.x, d = vB.y;
      float along = smoothstep(${NEAR.toFixed(1)}, 3.0, d) * (1.0 - smoothstep(3.0, ${FAR.toFixed(1)}, d));
      gl_FragColor = vec4(1.0, 0.93, 0.76, across * across * along * 0.5 * night);
    }`));
  beam.material.side = THREE.DoubleSide;
  beam.name = 'bike-beam'; beam.frustumCulled = false;
  // A child of the model, so it hides with it, but its vertices are placed on the ground in world space.
  beam.matrixAutoUpdate = beam.matrixWorldAutoUpdate = false;
  model.add(beam);

  return function update(heading, lift) {
    const on = night.value > 0.05, p = ctx.player.position;
    beam.visible = lamps[0].visible = lamps[1].visible = on;
    if (!on) return;
    const sin = Math.sin(heading), cos = Math.cos(heading);
    for (let i = 0; i < pos.count; i++) {
      const d = ahead[i], w = side[i] * halfWidth(d), x = sin * d + cos * w, z = cos * d - sin * w;
      pos.setXYZ(i, x, ctx.heightAt(p.x + x, p.z + z, p.y) - p.y + lift + 0.12, z); // over kerbs and paving that slopes
    }
    pos.needsUpdate = true;
    beam.matrixWorld.makeTranslation(p.x, p.y, p.z);
  };
}

const additive = (uniforms, vertexShader, fragmentShader) => new THREE.ShaderMaterial({
  uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
});
