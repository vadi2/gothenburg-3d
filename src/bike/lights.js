// The player's bike lights at night: glowing lamps, and the light of the front one on what is ahead (beam.js).
// Built behind the loading screen, hidden by day.
import * as THREE from 'three';
import { pointBeam } from './beam.js';

const BRIGHT = 6;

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
    m.name = 'bike-lamp'; m.position.set(...at);
    parent.add(m);
    return m;
  };
  const lamps = [glow(front, frontAt, '#fff0cc', 0.3, 1), glow(rear, rearAt, '#ff2010', 0.24, -1)];

  const lamp = new THREE.Vector3();
  ctx.onUpdate(() => { if (!model.visible) pointBeam(lamp, 0, 0); }); // a bike that is hidden, as when flying, has no light
  return function update(heading) {
    const on = night.value > 0.05;
    lamps[0].visible = lamps[1].visible = on;
    pointBeam(front.localToWorld(lamp.set(...frontAt)), heading, on ? BRIGHT * night.value : 0);
  };
}

const additive = (uniforms, vertexShader, fragmentShader) => new THREE.ShaderMaterial({
  uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
});
