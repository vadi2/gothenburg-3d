// Houses lit on purpose after dark. On Kungsgatan small lamps stand on the moulding above the shops and throw fans of warm light up the
// piers between the windows, and a line of light runs under the eaves (the city's lighting policy, docs/reference/sky-and-light.md).
// The light is a sheet on the wall itself that multiplies what is there: plaster and brick keep their pattern, dark panes stay dark.
// Built while the city loads, seen when the lamps come on; one draw call. Lines of light on other walls (ctx.lightLines, Götaplatsen) are a second one.
import { STONE, BAY } from '../buildings/styles.js';
import { collect } from './house-kit.js';

const FROM = [-330, 395.7], TO = [140, 260.3]; // the part of Kungsgatan without cars, x and z
const ASIDE = 13;      // m from its middle to the fronts
const SHARE = 0.4;     // of the houses there
const ABOVE = 0.25;    // m, the foot of the light over the moulding
const REACH = 500;     // m from which it can be seen

const len = Math.hypot(TO[0] - FROM[0], TO[1] - FROM[1]), way = [(TO[0] - FROM[0]) / len, (TO[1] - FROM[1]) / len];
const along = (x, z) => (x - FROM[0]) * way[0] + (z - FROM[1]) * way[1];
const aside = (x, z) => (z - FROM[1]) * way[0] - (x - FROM[0]) * way[1];

export default {
  name: 'lit-facades',
  order: 47,
  init(ctx) {
    if (ctx.buildings) ctx.buildings.found['lit-facades'] ??= null;
    let work = null, mesh = null, ready = false, low = null;
    ctx.buildings?.ready?.then(() => { ready = true; });
    ctx.onUpdate(() => {
      const lamps = ctx.sky?.lamps ?? 0;
      if (ready && !work) work = build(ctx, (m) => { mesh = m; });
      if (work && !work.over && ctx.spare(() => work.next().done)) work.over = true;
      if (ctx.lightLines && !low) low = underLines(ctx, ctx.lightLines);
      for (const m of [mesh, low]) if (m) {
        m.visible = lamps > 0.05 && ctx.camera.position.distanceTo(m.geometry.boundingSphere.center) < REACH;
        m.material.uniforms.lamps.value = lamps;
      }
    });
  },
};

function* build(ctx, done) {
  const { THREE } = ctx, { found } = ctx.buildings, near = found['lit-facades'] ?? [];
  const box = new THREE.Box3(new THREE.Vector3(FROM[0], -50, TO[1]).addScalar(-40), new THREE.Vector3(TO[0], 200, FROM[1]).addScalar(40));
  if (!ctx.buildings.near) for (const tile of ctx.buildings.group.children) {
    const g = tile.geometry;
    if (!g?.attributes.aFac || tile.isInstancedMesh) continue;
    if (!g.boundingBox) g.computeBoundingBox();
    if (!box.intersectsBox(g.boundingBox)) continue;
    collect(g.attributes, [(w) => w.style === STONE && box.containsPoint(ctx.camera.position.clone().set(w.x0, w.base, w.z0))], near);
    yield;
  }
  found['lit-facades'] = near;
  const middle = (w) => [(w.x0 + w.x1) / 2, (w.z0 + w.z1) / 2];
  const fronts = near.filter((w) => {
    const [x, z] = middle(w), s = along(x, z), d = aside(x, z);
    return s > 0 && s < len && w.L > 6 && Math.abs(d) < ASIDE && (w.nz * way[0] - w.nx * way[1]) * Math.sign(d) < -0.8;
  });
  const lit = new Set(fronts.filter((w) => (w.seed * 17.3) % 1 < SHARE));
  // Round the corner of such a house the light goes on, as long as a street runs there too.
  for (const w of near) {
    if (lit.has(w) || w.L < 4) continue;
    const [x, z] = middle(w), open = [3, 6].every((d) => !ctx.blockedAt(x + w.nx * d, z + w.nz * d));
    const touches = (o) => [[o.x0, o.z0], [o.x1, o.z1]].some(([a, b]) => Math.hypot(a - w.x0, b - w.z0) < 0.5 || Math.hypot(a - w.x1, b - w.z1) < 0.5);
    if (open && [...lit].some((o) => o.seed === w.seed && Math.abs(o.base - w.base) < 0.1 && touches(o))) lit.add(w);
  }
  const pos = [], at = [], size = [], index = [];
  for (const w of lit) {
    const bays = Math.max(1, Math.floor(w.L / BAY[STONE] + 0.25)), g0 = w.floors > 2.5 ? Math.min(4, (w.H / w.floors) * 1.25) : w.H / w.floors;
    const foot = g0 + ABOVE, n = pos.length / 3;
    if (w.H - foot < 3) continue;
    for (const [x, z, u] of [[w.x0, w.z0, 0], [w.x1, w.z1, w.L]]) for (const v of [foot, w.H]) {
      pos.push(x + w.nx * 0.02, w.base + v, z + w.nz * 0.02); at.push(u, v - foot); size.push(w.L / bays, w.H - foot);
    }
    index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
  }
  ctx.stats.litFacades = pos.length / 12;
  if (!pos.length) return;
  done(sheets(ctx, 'lit-facades', pos, at, size, index));
}

/** Light that falls from lines under the coping of low walls: { base: the model they belong to, lines: [{ a, b, down }] }. */
function underLines(ctx, { base, lines }) {
  const pos = [], at = [], size = [], index = [];
  base.updateWorldMatrix(true, false);
  for (const { a, b, down } of lines) {
    const n = pos.length / 3;
    for (const p of [a, b]) for (const v of [0, down]) {
      pos.push(...new ctx.THREE.Vector3(p[0], p[1] - down + v, p[2]).applyMatrix4(base.matrixWorld)); at.push(500, v); size.push(1000, down); // no fans: the lamps are far away
    }
    index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
  }
  return sheets(ctx, 'light-under-coping', pos, at, size, index);
}

function sheets(ctx, name, pos, at, size, index) {
  const { THREE } = ctx, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('at', new THREE.Float32BufferAttribute(at, 2));
  g.setAttribute('size', new THREE.Float32BufferAttribute(size, 2));
  g.setIndex(index); g.computeBoundingSphere();
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), lamps: { value: 0 } }, fog: true,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, // what is there, times 1 + light
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: /* glsl */ `
      attribute vec2 at, size; varying vec2 vAt; varying vec2 vSize; varying float vFar;
      void main() { vAt = at; vSize = size; vec4 mv = modelViewMatrix * vec4(position, 1.0); vFar = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform float lamps; varying vec2 vAt; varying vec2 vSize; varying float vFar;
      #ifdef USE_FOG
        uniform float fogNear, fogFar;
      #endif
      void main() {
        // A lamp at the foot of every pier: narrow and strong near it, wider and weaker further up.
        float u = (fract(vAt.x / vSize.x + 0.5) - 0.5) * vSize.x, up = vAt.y, wide = 0.16 + 0.2 * up;
        float fan = exp(-u * u / (wide * wide)) / (0.55 + 0.28 * up) * smoothstep(0.0, 0.25, up);
        float eaves = exp(-max(vSize.y - 0.12 - up, 0.0) / 0.45);
        float clear = 1.0;
        #ifdef USE_FOG
          clear -= smoothstep(fogNear, fogFar, vFar); // the haze in front is not lit
        #endif
        gl_FragColor = vec4(min(vec3(1.0, 0.76, 0.34) * (1.15 * fan + 1.0 * eaves + 0.1), 1.0) * lamps * clear, 1.0);
      }`,
  }));
  mesh.name = name; mesh.matrixAutoUpdate = false; mesh.renderOrder = 1; mesh.raycast = () => {};
  ctx.scene.add(mesh);
  return mesh;
}
