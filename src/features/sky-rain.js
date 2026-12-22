// Light rain: one LineSegments draw call. The drops live in a box that wraps around the camera,
// so they are animated entirely in the vertex shader. Built the first time it rains.
const DROPS = 3500;

export default {
  name: 'sky-rain',
  order: 46,
  async init(ctx) {
    if (!ctx.sky) return;
    let rain = null;
    ctx.sky.onChange((sky) => {
      if (sky.rain) rain ??= build(ctx);
      if (rain) rain.visible = !!sky.rain;
    });
  },
};

function build({ THREE, scene, sky }) {
  const seeds = new Float32Array(DROPS * 8);
  for (let i = 0; i < DROPS; i++) {
    const s = [Math.random(), Math.random(), Math.random()];
    seeds.set([...s, 0, ...s, 1], i * 8);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('seed', new THREE.BufferAttribute(seeds, 4));
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DROPS * 6), 3)); // three needs one for the draw count
  const mat = new THREE.ShaderMaterial({
    uniforms: { time: sky.uniforms.time, night: sky.uniforms.night },
    transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: /* glsl */`
      attribute vec4 seed; uniform float time; varying float vA;
      const vec3 BOX = vec3(36.0, 18.0, 36.0);
      const vec3 FALL = vec3(1.2, -8.5, 0.6);
      void main() {
        vec3 p = mod(seed.xyz * BOX + FALL * time * (0.85 + 0.3 * seed.x) - cameraPosition, BOX) - BOX * 0.5;
        float d = length(p);
        p -= FALL * 0.045 * seed.w;
        vA = smoothstep(18.0, 6.0, d) * smoothstep(0.8, 2.0, d) * (1.0 - 0.8 * seed.w);
        gl_Position = projectionMatrix * viewMatrix * vec4(p + cameraPosition, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform float night; varying float vA;
      void main() { gl_FragColor = vec4(mix(vec3(0.86, 0.90, 0.95), vec3(0.55, 0.62, 0.75), night), vA * 0.55); }`,
  });
  const lines = new THREE.LineSegments(geo, mat);
  lines.name = 'rain';
  lines.frustumCulled = false;
  lines.raycast = () => {};
  scene.add(lines);
  return lines;
}
