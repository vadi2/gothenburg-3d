// Strings of warm bulbs along the edge of the roofs on Haga Nygata (docs/reference/shop-fronts-and-signs.md), lit with the street lamps.
import { wireMaterial } from '../catenary.js';
import { hash01 } from '../../core/geo.js';

const STREET = 'Haga Nygata', SHARE = 0.6;  // of the roof edges: this part has a string
const NEAR = 13, LEVEL = 0.06;              // m from the street to a roof; steepest edge that is still an eave and not a gable
const APART = 0.4, SAG = 0.05, HOOKS = 1.6; // m between bulbs, how far the wire hangs between its hooks, and between those
const UNDER = 0.05, CORE = 0.03, HALO = 0.2; // m: wire below the edge, radius of a bulb and of the glow round it
const VIEW = 320, WASH = 1.5;               // m: seen from here; how far down the wall their light reaches

export function hangLights(ctx) {
  const { THREE } = ctx, runs = eaves(ctx);
  if (!runs.length) return;
  const wire = wireMaterial(ctx), group = new THREE.Group(), box = new THREE.Box3(), v = new THREE.Vector3();
  const uniforms = { lamps: ctx.sky?.uniforms?.lamps ?? { value: 0 }, pixel: { value: 0.002 }, reach: { value: VIEW } };
  group.name = 'eaves-lights';
  const wires = [], bulbs = [], wash = [], away = [], index = [];
  for (const { a, b, L, nx, nz, ov } of runs) {
    const spans = Math.max(1, Math.round(L / HOOKS));
    const at = (s) => { const k = s / L, f = (s / L * spans) % 1; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - UNDER - SAG * 4 * f * (1 - f), a[2] + (b[2] - a[2]) * k]; };
    for (let i = 0, n = spans * 3; i < n; i++) wires.push(...at(L * i / n), ...at(L * (i + 1) / n), 0.005);
    for (let i = 0, n = Math.floor(L / APART); i < n; i++) { const p = at(L * (i + 0.5) / n); bulbs.push(p[0], p[1] - CORE, p[2]); }
    // Their light on the wall behind: brightest just under the eaves.
    const j = wash.length / 3, d = ov - 0.04;
    for (const [p, down] of [[a, 0.2], [b, 0.2], [b, WASH], [a, WASH]]) { wash.push(p[0] - nx * d, p[1] - down, p[2] - nz * d); away.push(down / WASH); }
    index.push(j, j + 2, j + 1, j, j + 3, j + 2);
    box.expandByPoint(v.fromArray(a)); box.expandByPoint(v.fromArray(b));
  }
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const instanced = (parts, count) => {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', wire.quad); g.setIndex([0, 1, 2, 2, 1, 3]);
    for (const [name, attribute] of parts) g.setAttribute(name, attribute);
    g.instanceCount = count; g.boundingSphere = sphere;
    return g;
  };
  const buf = new THREE.InstancedInterleavedBuffer(new Float32Array(wires), 7), part = (size, at) => new THREE.InterleavedBufferAttribute(buf, size, at);
  const sheet = new THREE.BufferGeometry();
  sheet.setAttribute('position', new THREE.Float32BufferAttribute(wash, 3)); sheet.setAttribute('down', new THREE.Float32BufferAttribute(away, 1)); sheet.setIndex(index);
  sheet.boundingSphere = sphere;
  const light = new THREE.Mesh(sheet, washMaterial(THREE, uniforms));
  const lamps = new THREE.Mesh(instanced([['bulb', new THREE.InstancedBufferAttribute(new Float32Array(bulbs), 3)]], bulbs.length / 3), bulbMaterial(THREE, uniforms));
  group.add(new THREE.Mesh(instanced([['wireA', part(3, 0)], ['wireB', part(3, 3)], ['wireR', part(1, 6)]], wires.length / 7), wire.material), lamps, light);
  for (const mesh of group.children) mesh.matrixAutoUpdate = false;
  ctx.prepare(group, true);
  ctx.scene.add(group);
  const size = new THREE.Vector2();
  ctx.onUpdate(() => {
    if (!(group.visible = ctx.camera.position.distanceTo(sphere.center) < VIEW + sphere.radius)) return;
    light.visible = uniforms.lamps.value > 0.02;
    uniforms.pixel.value = (2 * Math.tan((ctx.camera.fov * Math.PI) / 360)) / ctx.renderer.getDrawingBufferSize(size).y;
    wire.update();
  }, 'eaves-lights');
  ctx.stats.eavesLights = bulbs.length / 3;
}

/** The level roof edges that face the street, of the houses that have a string: from a to b, with n pointing away from the wall. */
function eaves(ctx) {
  const e = ctx.buildings.edges ?? [], out = [];
  for (let i = 0; i < e.length; i += 8) {
    const a = [e[i], e[i + 1], e[i + 2]], b = [e[i + 3], e[i + 4], e[i + 5]], dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz);
    if (L < 3 || Math.abs(b[1] - a[1]) > LEVEL * L || hash01('eaves-lights' + e[i + 6]) > SHARE) continue;
    const x = (a[0] + b[0]) / 2, z = (a[2] + b[2]) / 2, nx = -dz / L, nz = dx / L; // the house is on the left, seen with north up
    const r = ctx.nearestRoad(x, z, NEAR, (s) => s.name === STREET);
    if (r && ((r.x - x) * nx + (r.z - z) * nz) > 0.8 * Math.hypot(r.x - x, r.z - z)) out.push({ a, b, L, nx, nz, ov: e[i + 7] });
  }
  return out;
}

/** A pale glass bulb by day; after dark a bright one in a soft glow. Never thinner than a pixel, but then fainter. */
function bulbMaterial(THREE, uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, toneMapped: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */`
      attribute vec3 bulb; uniform float pixel, reach; varying vec2 vAt; varying float vCore, vSoft, vA;
      void main() {
        vec4 mv = modelViewMatrix * vec4(bulb, 1.0);
        float px = pixel * max(-mv.z, 0.1), core = max(${CORE}, 0.8 * px), size = max(${HALO}, 2.0 * core);
        vA = pow(${CORE} / core, 1.2) * (1.0 - smoothstep(0.6, 1.0, -mv.z / reach));
        vAt = vec2(position.x, position.y * 2.0 - 1.0) * size; vCore = core; vSoft = max(px, 0.004);
        mv.xyz *= 1.0 - min(0.3, 0.25 / length(mv.xyz)); // in front of the edge it hangs from
        mv.xy += vAt * (1.0 - min(0.3, 0.25 / max(length(mv.xyz), 0.1)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float lamps; varying vec2 vAt; varying float vCore, vSoft, vA;
      void main() {
        float r = length(vAt), core = 1.0 - smoothstep(vCore - 0.5 * vSoft, vCore + 0.5 * vSoft, r), far = max(0.0, 1.0 - r / ${HALO});
        vec3 glass = mix(vec3(0.62, 0.58, 0.5), vec3(1.0, 0.86, 0.6), lamps);
        gl_FragColor = vec4(glass * core * vA + vec3(1.0, 0.56, 0.2) * far * far * 0.3 * lamps * vA, core * vA);
      }`,
  });
}

function washMaterial(THREE, uniforms) {
  return new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    vertexShader: 'attribute float down; varying float vDown; void main() { vDown = down; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float lamps; varying float vDown; void main() { float f = 1.0 - vDown; gl_FragColor = vec4(1.0, 0.6, 0.27, 0.6 * f * f * lamps); }',
  });
}
