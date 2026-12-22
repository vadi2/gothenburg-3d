// Street lamps glow at night: a halo at every lamp head and a pool of light under it.
// Two draw calls in total, built the first time it gets dark and hidden during the day.
// The two lamps nearest to the rider are also real lights, so walls, trees and the bike catch their glow.
const REAL_LIGHTS = 2, REACH = 34; // m from the rider within which a lamp can be a real light
const CANDELA = 60;

export function addLampGlow(ctx) {
  let group = null;
  // Updates only run once every feature (terrain included) is ready, so ctx.heightAt is final here.
  const prepare = () => {
    // furniture.js sets ctx.lampHeads some time after the start, once it knows which way every lamp points.
    if (!group && ctx.lampHeads?.length) { group = build(ctx.THREE, ctx, ctx.lampHeads); group.visible = false; }
    return group;
  };
  ctx.onUpdate(() => {
    const dark = ctx.sky.night > 0.05;
    if (dark) prepare();
    if (group) group.visible = dark;
  });
  return { prepare };
}

function build(THREE, ctx, lights) {
  const n = lights.length / 3;
  const heads = new Float32Array(n * 3), pools = new Float32Array(n * 3), slopes = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const x = lights[3 * i], z = lights[3 * i + 2], y = ctx.heightAt(x, z);
    heads.set([x, lights[3 * i + 1] - 0.05, z], 3 * i);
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
  addNearbyLights(THREE, ctx, group, heads);
  addBikeBeam(THREE, ctx, group, common);

  const size = new THREE.Vector2();
  ctx.onUpdate(() => {
    if (!group.visible) return;
    ctx.renderer.getDrawingBufferSize(size);
    uniforms.pxPerM.value = (size.y * ctx.camera.projectionMatrix.elements[5]) / 2;
    uniforms.fade.value = 450 + Math.max(0, ctx.camera.position.y) * 2;
  });
  return group;
}

/** Point lights that hop between the lamps around the rider. They sit in `group`, so by day they cost nothing. */
function addNearbyLights(THREE, ctx, group, heads) {
  const lights = Array.from({ length: REAL_LIGHTS }, () => new THREE.PointLight('#ffcd98', 0, 24, 2));
  group.add(...lights);
  const near = [], centre = new THREE.Vector3(), last = new THREE.Vector3(Infinity, 0, 0);
  ctx.onUpdate(() => {
    if (!group.visible) return;
    if (ctx.mode !== 'ride' || !ctx.player) { for (const l of lights) l.intensity = 0; return; }
    const { position, heading } = ctx.player;
    // What the rider sees is ahead, so look for lamps around a point in front of the bike.
    centre.set(position.x + Math.sin(heading) * 9, 0, position.z + Math.cos(heading) * 9);
    if (centre.distanceToSquared(last) > 4) { // gather candidates only every 2 m
      last.copy(centre); near.length = 0;
      for (let i = 0; i < heads.length; i += 3) {
        const dx = heads[i] - centre.x, dz = heads[i + 2] - centre.z;
        if (dx * dx + dz * dz < (REACH + 2) ** 2) near.push({ i, d: 0 });
      }
    }
    for (const c of near) c.d = Math.hypot(heads[c.i] - centre.x, heads[c.i + 2] - centre.z);
    near.sort((a, b) => a.d - b.d);
    // A light fades to nothing by the distance of the first lamp left out, so none ever pops on or off.
    const limit = Math.min(REACH, near[REAL_LIGHTS]?.d ?? REACH);
    lights.forEach((l, k) => {
      const c = near[k];
      l.intensity = c ? CANDELA * ctx.sky.night * Math.min(1, Math.max(0, limit - c.d) / 6) : 0;
      if (c) { // a metre further out than the head, away from the pole, or its top would burn out to white
        const a = ctx.lampDirs[c.i / 3];
        l.position.set(heads[c.i] + Math.sin(a), heads[c.i + 1] - 0.5, heads[c.i + 2] + Math.cos(a));
      }
    });
  });
}

/** The bike's headlight: one patch of light that bends over the ground in front of the wheel. */
function addBikeBeam(THREE, ctx, group, common) {
  const NEAR = 0.9, FAR = 20, WIDE = 6, U = 6, V = 10; // m from the bike, m to each side, grid
  const geo = new THREE.PlaneGeometry(2, 1, U, V), pos = geo.attributes.position, uv = geo.attributes.uv;
  pos.setUsage(THREE.DynamicDrawUsage);
  const beam = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    ...common, uniforms: { night: ctx.sky.uniforms.night }, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float night; varying vec2 vUv;
      void main() {
        float side = (vUv.x * 2.0 - 1.0) / mix(0.14, 0.95, sqrt(vUv.y));
        float f = exp(-2.5 * side * side) * smoothstep(1.0, 0.8, abs(vUv.x * 2.0 - 1.0))
          * smoothstep(0.0, 0.16, vUv.y) * pow(1.0 - vUv.y, 1.2);
        gl_FragColor = vec4(1.0, 0.95, 0.82, f * 0.55 * night);
      }`,
  }));
  beam.name = 'bike-beam';
  beam.frustumCulled = false;
  beam.raycast = () => {};
  group.add(beam);
  ctx.onUpdate(() => {
    if (!group.visible) return;
    beam.visible = ctx.mode === 'ride' && !!ctx.player;
    if (!beam.visible) return;
    const { position: p, heading } = ctx.player, sin = Math.sin(heading), cos = Math.cos(heading);
    for (let i = 0; i < pos.count; i++) {
      const d = NEAR + uv.getY(i) * (FAR - NEAR), w = (uv.getX(i) * 2 - 1) * WIDE;
      const x = p.x + sin * d + cos * w, z = p.z + cos * d - sin * w;
      pos.setXYZ(i, x, ctx.heightAt(x, z, p.y) + 0.24, z);
    }
    pos.needsUpdate = true;
  });
}
