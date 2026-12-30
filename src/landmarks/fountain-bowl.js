// The shallow bowl of the fountain in Bältespännarparken (T26): dark stone laid in rings, that one can walk and ride on, wet round the jets.
// Off the city's aerial photos of 2017 to 2025: the rings, the thin pale edge, the colour (dry: a cool grey, about a tenth darker than the setts of the
// square; wet: nearly black), and that no water stands in it: the jets run down to the drain over a patch with a ragged outline, 5 to 12 m out.
// "A beautiful, dark stone that one can walk on": vartgoteborg.se, 5 September 2013. A guess: that the stones are as small as setts.
const TAU = Math.PI * 2, RINGS = 1.4, EDGE = 0.16; // m: the photo of the setts is laid ring by ring, each as wide as it is; how wide the pale edge is

/** `lift`: [how far out, how high above the ground], from the middle to the edge. `site`: the model it belongs to, which gives place and turn. */
export function fountainBowl(ctx, site, lift, ground) {
  const { THREE, sky } = ctx, N = 120, [out] = lift.at(-1), rows = [...lift, [out + 0.03, -0.1]], at = [], index = [];
  for (const [r, up] of rows) for (let i = 0; i <= N; i++) { const a = (i / N) * TAU, x = Math.sin(a) * r, z = Math.cos(a) * r; at.push(x, ground(x, z) + up, z); }
  for (let k = 1; k < rows.length; k++) for (let i = 0; i < N; i++) {
    const a = (k - 1) * (N + 1) + i, b = a + N + 1;
    if (k > 1) index.push(a, b, a + 1);
    index.push(a + 1, b, b + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const material = new THREE.MeshLambertMaterial({ name: 'fountain-bowl' });
  const photo = ctx.materials.use(['setts'], { pick: 'bowl' }), { rain, time } = sky.uniforms, haze = { value: ctx.scene.fog.color };
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms, { uRain: rain, uTime: time, uHaze: haze });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vBowl; varying vec3 vBowlX, vBowlZ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBowl = position.xz; vBowlX = normalMatrix * vec3(1.0, 0.0, 0.0); vBowlZ = normalMatrix * vec3(0.0, 0.0, 1.0); // the park lies askew');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vBowl; varying vec3 vBowlX, vBowlZ; uniform float uRain, uTime; uniform vec3 uHaze;\n${photo.glsl}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float bowlOut = length(vBowl), bowlTurn = atan(vBowl.x, vBowl.y);
        vec2 bowlX = dFdx(vBowl), bowlY = dFdy(vBowl), outward = vBowl / max(bowlOut, 0.01), around = vec2(outward.y, -outward.x);
        float ring = floor(bowlOut / ${RINGS.toFixed(1)}), middle = (ring + 0.5) * ${RINGS.toFixed(1)}; // whole photos fill each ring, so it closes
        float along = max(1.0, floor(${TAU.toFixed(5)} * middle / ${RINGS.toFixed(1)} + 0.5)) * ${RINGS.toFixed(1)} / ${TAU.toFixed(5)}, bent = along / max(bowlOut, 0.3);
        Photo stone = PHOTO_NONE;
        if (photoOn > 0.0) stone = bowlFixed(0, vec2(bowlTurn * along + 0.37 * ring, bowlOut), vec2(dot(bowlX, around) * bent, dot(bowlX, outward)), vec2(dot(bowlY, around) * bent, dot(bowlY, outward)));
        float grain = max(fwidth(bowlOut), 0.01);
        float edge = smoothstep(-0.5, 0.5, (bowlOut - ${(out - EDGE).toFixed(2)}) / grain);
        // how far the water runs: some way further where the stones let it
        float runs = 7.3 + 1.1 * sin(2.0 * bowlTurn + 0.6) + 0.7 * sin(3.0 * bowlTurn + 2.1) + 0.35 * sin(7.0 * bowlTurn) + 0.12 * sin(23.0 * bowlTurn + bowlOut) + 0.5 * (stone.tint.g - 1.0);
        float wet = 1.0 - smoothstep(-0.12, 0.12, bowlOut - runs), damp = max(max(wet, 0.45 * (1.0 - smoothstep(0.0, 0.7, bowlOut - runs))), 0.7 * uRain);
        diffuseColor.rgb = mix(vec3(0.215, 0.225, 0.228), vec3(0.32, 0.305, 0.28), edge) * mix(vec3(1.0), stone.tint, photoOn) * (1.0 + 0.05 * sin(ring * 2.4)) * mix(1.0, 0.3, damp);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 level = normal;
        normal = photoBend(normal, normalize(vBowlX * around.x + vBowlZ * around.y), normalize(vBowlX * outward.x + vBowlZ * outward.y), stone.tilt * photoOn);`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(1.0, stone.occlusion, photoOn);')
      .replace('#include <opaque_fragment>', `
        if (damp > 0.02) { // a film of water: the sky in it, trembling where the jets come down, broken by the stones where it is thin
          vec2 wave = vec2(0.0); // small rings that run out from where each of the six jets lands, one through the other
          for (int i = 0; i < 6; i++) {
            float turn = (float(i) + 0.5) * 1.0472; vec2 from = vBowl - 4.75 * vec2(sin(turn), cos(turn)); float far = max(length(from), 0.05);
            wave += from / far * sin(far * (23.0 + float(i)) - uTime * 9.0 + 2.3 * float(i)) * 0.09 * exp(-0.9 * far);
          }
          wave /= 1.0 + 25.0 * grain;
          vec3 V = normalize(vViewPosition), film = normalize(mix(level, normal, mix(0.45, 0.2, wet)) + vBowlX * wave.x + vBowlZ * wave.y), R = reflect(-V, film);
          float sheen = (0.03 + 0.8 * pow(1.0 - clamp(dot(V, film), 0.0, 1.0), 5.0)) * mix(0.35 * damp, 1.0, wet);
          sheen *= mix(0.12, 1.0, smoothstep(0.12, 0.36, dot(R, viewMatrix[1].xyz))); // low down it is the trees and houses round the park that stand in it
          outgoingLight += airMirrored(R * mat3(viewMatrix), uHaze) * sheen;
        }
        #include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `fountain-bowl-${out}`;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'fountain-bowl';
  mesh.position.copy(site.position); mesh.rotation.copy(site.rotation);
  mesh.receiveShadow = true;
  return mesh;
}
