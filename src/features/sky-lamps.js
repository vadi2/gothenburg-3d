// Street lamps glow at night: a halo at every lamp head and a pool of light under it.
// Two draw calls in total, built the first time it gets dark and hidden during the day.
export function addLampGlow(ctx) {
  let flat = null, group = null;
  // A failed download is reported by the furniture feature; the lamps just stay dark.
  ctx.load('furniture').then((d) => { flat = d.points.street_lamp; }, () => {});
  // Updates only run once every feature (terrain included) is ready, so ctx.heightAt is final here.
  ctx.onUpdate(() => {
    const dark = ctx.sky.night > 0.05;
    if (dark && !group && flat?.length) group = build(ctx.THREE, ctx, flat);
    if (group) group.visible = dark;
  });
}

function build(THREE, ctx, flat) {
  const n = flat.length / 2;
  const heads = new Float32Array(n * 3), pools = new Float32Array(n * 3), slopes = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const x = flat[2 * i] / 10, z = -flat[2 * i + 1] / 10, y = ctx.heightAt(x, z);
    // Same rotation as the lamp model in furniture.js, whose head sits 0.2 m off the pole.
    const a = (i * 2.399) % (Math.PI * 2);
    heads.set([x + 0.2 * Math.cos(a), y + 5.88, z - 0.2 * Math.sin(a)], 3 * i);
    pools.set([x, y + 0.22, z], 3 * i);
    slopes[2 * i] = (ctx.heightAt(x + 4, z) - ctx.heightAt(x - 4, z)) / 8;
    slopes[2 * i + 1] = (ctx.heightAt(x, z + 4) - ctx.heightAt(x, z - 4)) / 8;
  }
  const uniforms = { night: ctx.sky.uniforms.night, pxPerM: { value: 600 }, fade: { value: 700 } };
  const common = { uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false };

  const haloGeo = new THREE.BufferGeometry();
  haloGeo.setAttribute('position', new THREE.BufferAttribute(heads, 3));
  const halos = new THREE.Points(haloGeo, new THREE.ShaderMaterial({
    ...common,
    vertexShader: /* glsl */`
      uniform float pxPerM, fade; varying float vA;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float dist = length(mv.xyz);
        mv.xyz *= 1.0 - min(0.5, 0.6 / dist); // in front of its own lamp head
        gl_Position = projectionMatrix * mv;
        float px = 2.6 * pxPerM / max(0.1, -mv.z);
        gl_PointSize = clamp(px, 3.0, 160.0);
        vA = min(1.0, 0.35 + px / 12.0) * (1.0 - smoothstep(fade, fade * 3.0, dist));
      }`,
    fragmentShader: /* glsl */`
      uniform float night; varying float vA;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        if (r > 1.0) discard;
        float halo = (1.0 - r) * (1.0 - r);
        gl_FragColor = vec4(mix(vec3(1.0, 0.62, 0.28), vec3(1.0, 0.93, 0.78), smoothstep(0.35, 0.0, r)), (halo * 0.55 + smoothstep(0.22, 0.08, r)) * vA * night);
      }`,
  }));

  const poolGeo = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  poolGeo.index = quad.index;
  poolGeo.setAttribute('position', quad.attributes.position);
  poolGeo.setAttribute('at', new THREE.InstancedBufferAttribute(pools, 3));
  poolGeo.setAttribute('slope', new THREE.InstancedBufferAttribute(slopes, 2));
  poolGeo.instanceCount = n;
  const pool = new THREE.Mesh(poolGeo, new THREE.ShaderMaterial({
    ...common, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
    vertexShader: /* glsl */`
      attribute vec3 at; attribute vec2 slope; uniform float fade; varying vec2 vP; varying float vA;
      void main() {
        vP = position.xz;
        float dist = distance(cameraPosition, at);
        vA = 1.0 - smoothstep(fade * 0.5, fade, dist);
        vec2 o = position.xz * 8.5;
        // Lamps too far away to matter collapse to nothing and cost no pixels.
        gl_Position = vA <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0)
          : projectionMatrix * viewMatrix * vec4(at + vec3(o.x, dot(o, slope), o.y), 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform float night; varying vec2 vP; varying float vA;
      void main() {
        float f = max(0.0, 1.0 - dot(vP, vP));
        gl_FragColor = vec4(1.0, 0.70, 0.38, f * f * 0.34 * vA * night);
      }`,
  }));

  const group = new THREE.Group();
  group.name = 'lamp-glow';
  for (const o of [pool, halos]) { o.frustumCulled = false; o.raycast = () => {}; group.add(o); }
  ctx.scene.add(group);

  const size = new THREE.Vector2();
  ctx.onUpdate(() => {
    if (!group.visible) return;
    ctx.renderer.getDrawingBufferSize(size);
    uniforms.pxPerM.value = (size.y * ctx.camera.projectionMatrix.elements[5]) / 2;
    uniforms.fade.value = 450 + Math.max(0, ctx.camera.position.y) * 2;
  });
  return group;
}
