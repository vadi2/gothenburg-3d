// Blades of grass around the rider: square tiles of tufts, of which only those in view near the camera are
// drawn. Tiles keep their place in the world, so nothing slides or is rebuilt while riding.
// Where and in what colour they grow comes from the ground itself: every few metres the flat layers around the
// rider are drawn from straight above into a small texture. Only green ground gets grass, so tufts
// keep off streets, paths, paving, rock and water without anyone telling them where those are.
import { woodsUniforms } from './terrain.js';
import { onCardOnly } from '../core/let-go.js';

const TILE = 4;         // m, side of a tile
// Two layers: sparse out to the distance, dense close by. reach: m; spacing: m between tufts.
// flowers: true = heads of daisies, dandelions and clover instead of blades.
// The ground texture is `view` m wide and its middle lies `ahead` m in front of the camera.
const LEVELS = {
  standard: {
    layers: [{ reach: 28, spacing: 0.38, blades: 3, width: 1.5 }, { reach: 8, spacing: 0.2, blades: 3, width: 1 },
      { reach: 20, spacing: 0.33, flowers: true }],
    ahead: 14, view: 60, pixels: 256, tips: [1, 1, 1],
  },
  cinematic: {
    layers: [{ reach: 65, spacing: 0.32, blades: 4, width: 1.5 }, { reach: 16, spacing: 0.13, blades: 4, width: 0.9 },
      { reach: 40, spacing: 0.25, flowers: true }],
    ahead: 32, view: 112, pixels: 512, tips: [0.84, 0.93, 0.8], // tips hide all of the ground here: keep its colour
  },
};
const STEP = 6;         // m the ground texture may move before it is drawn again
const FINE = 1024;      // pixels a row in the texture of the streets' beds
const MAX_ABOVE = 14;   // m above the ground at which blades are too small to matter
const GROUND = ['terrain', 'landuse', 'pavements', 'water', 'streams', 'rapids-water', 'rapids-walls', 'roads', 'paths', 'rails', 'tree-beds', 'landmark-steps', 'stone-over-holes', 'sunk-roads', 'skate-park', 'grave-frame', 'grave-frame-far', 'park-brook', 'park-brook-earth', 'park-brook-gravel', 'park-brook-slabs', 'park-brook-water'];

export default {
  name: 'terrain-grass',
  order: 95, // after everything that lies on the ground
  async init(ctx) {
    const { THREE, scene, camera, renderer } = ctx, T = ctx.terrain;
    if (!T) return;
    const { layers: LAYERS, ahead: AHEAD, view: VIEW, pixels: PIXELS, tips } = LEVELS[ctx.quality] ?? LEVELS.standard;

    // --- The ground from above, unlit. The meshes stay in the real scene; this one only lists them too.
    const above = new THREE.Scene();
    above.matrixWorldAutoUpdate = false;
    const white = new THREE.AmbientLight(0xffffff, Math.PI); // makes a Lambert material show its plain colour
    let lawns = [];
    const collect = () => {
      const list = [white];
      // With the group that sets when it is drawn, or the bare ground would paint over the parks.
      // Not into the tiles of each mesh (perf.js): they come along with it, and they are a third of the scene.
      const find = (o) => { if (GROUND.includes(o.name)) list.push(o.parent.isGroup && o.parent.renderOrder ? o.parent : o); if (!o.isMesh) o.children.forEach(find); };
      find(scene);
      above.children = list;
      lawns = [white, ...list.filter((o) => o.getObjectByName?.('landuse'))];
    };
    const eye = new THREE.OrthographicCamera(-VIEW / 2, VIEW / 2, VIEW / 2, -VIEW / 2, 1, 600);
    eye.up.set(0, 0, -1);
    eye.layers.enable(2); // the sheet over the steps of landmarks, which the player never sees
    const target = new THREE.WebGLRenderTarget(PIXELS, PIXELS, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(PIXELS, PIXELS, THREE.UnsignedIntType) }), eyeY = { value: 0 };
    const centre = new THREE.Vector2(Infinity, 0), clear = new THREE.Color();
    // The ground looks different to this scene's light, so it needs programs of its own. Grass waits for them: linking
    // them all at the first look stops the game for a moment.
    const programs = [], materials = new Set();
    let patience = 0; // frames
    const prepare = (mesh) => {
      const was = renderer.getRenderTarget();
      renderer.setRenderTarget(target);
      renderer.compile({ traverse: (fn) => fn(mesh), traverseVisible() {} }, eye, above);
      renderer.setRenderTarget(was);
      programs.push(renderer.properties.get(mesh.material).currentProgram);
    };
    /** Lists what lies on the ground now and prepares what is new, as the graves are made late. */
    const gather = () => {
      collect();
      for (const o of above.children) o.traverse((m) => { if (m.isMesh && !materials.has(m.material)) { materials.add(m.material); ctx.prepare(() => prepare(m)); patience = 300; } });
    };
    const look = (x, z) => {
      const y = ctx.heightAt(x, z);
      centre.set(x, z);
      eye.position.set(x, y + 300, z);
      eye.lookAt(x, y, z);
      eye.updateMatrixWorld();
      const was = renderer.getRenderTarget(), alpha = renderer.getClearAlpha();
      renderer.getClearColor(clear);
      renderer.setClearColor(0x000000, 1);
      renderer.setRenderTarget(target);
      renderer.clear();
      // The depth tells the blades how high the ground is drawn: without the terrain's offset, and with the lawns, which
      // usually write none. They come once more for that, as the first time the later one has to win, not the higher.
      const all = above.children, set = (list, values) => { const old = []; for (const o of list) o.traverse((m) => { if (m.isMesh) { old.push([m.material, Object.fromEntries(Object.keys(values).map((k) => [k, m.material[k]]))]); Object.assign(m.material, values); } }); return () => { for (const [m, v] of old.reverse()) Object.assign(m, v); }; };
      const level = set(all.filter((o) => o.name === 'terrain'), { polygonOffset: false }), autoClear = renderer.autoClear;
      eyeY.value = y + 300;
      renderer.render(above, eye);
      level();
      const solid = set(lawns, { depthWrite: true, colorWrite: false });
      above.children = lawns; renderer.autoClear = false;
      renderer.render(above, eye);
      above.children = all; renderer.autoClear = autoClear;
      solid();
      renderer.setRenderTarget(was);
      renderer.setClearColor(clear, alpha);
    };

    const { N, sharpN, sharpFrom, at, d } = T.fine, heights = new THREE.DataTexture(Float32Array.from({ length: T.h.length * 2 }, (_, i) => (i & 1 ? at[i >> 1] : T.h[i >> 1])), T.cols, T.rows, THREE.RGFormat, THREE.FloatType);
    const fine = new THREE.DataTexture(new Float32Array(FINE * Math.ceil(d.length / FINE)), FINE, Math.ceil(d.length / FINE), THREE.RedFormat, THREE.FloatType);
    fine.image.data.set(d);
    heights.needsUpdate = fine.needsUpdate = true;
    onCardOnly(heights); onCardOnly(fine);
    const uniforms = {
      ...woodsUniforms(THREE),
      gHeights: { value: heights }, gFine: { value: fine }, gSteps: { value: new THREE.Vector3(N, sharpN, sharpFrom) }, gGrid: { value: new THREE.Vector3(T.x0, T.z0, T.cell) },
      gGround: { value: target.texture }, gDepth: { value: target.depthTexture }, gEyeY: eyeY, gCentre: { value: centre },
      gTime: { value: 0 }, gView: { value: VIEW }, gTips: { value: new THREE.Vector3(...tips) },
    };
    const last = new THREE.Group(); // drawn after the parks (terrain-drape.js), which would paint over the blades
    last.renderOrder = 3;
    last.visible = false;
    const layers = LAYERS.map(({ reach, spacing, blades, width, flowers }) => {
      const geometry = tile(THREE, spacing, blades, width, flowers);
      const cells = geometry.attributes.cell;
      const mesh = new THREE.Mesh(geometry, grassMaterial(THREE, { ...uniforms, gReach: { value: reach } }, flowers));
      mesh.name = 'grass';
      mesh.receiveShadow = true;
      mesh.frustumCulled = false; // done per tile below
      mesh.matrixAutoUpdate = false;
      mesh.userData.noTile = true;
      last.add(mesh);
      return { mesh, geometry, cells, reach };
    });
    scene.add(last);

    const frustum = new THREE.Frustum(), clip = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(), TILE * 0.8);
    const dir = new THREE.Vector3();
    const seen = new THREE.Vector2(Infinity, 0); // where the camera was in the last frame
    let due = false, prepared = false, laid = 0; // laid: ctx.groundLaid at the last look. Who lays ground after the start raises it (pitches.js)
    ctx.onUpdate((dt) => {
      if (!prepared) {
        prepared = true;
        gather();
      }
      const { x, y, z } = camera.position;
      if (patience > 0) {
        patience--;
        if (programs.length < materials.size || !programs.every((p) => p.isReady())) return;
        patience = 0;
      }
      last.visible = y - ctx.heightAt(x, z) < MAX_ABOVE;
      if (!last.visible) return;
      uniforms.gTime.value = (uniforms.gTime.value + dt) % 1000;

      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      for (const { mesh, geometry, cells, reach } of layers) {
        let n = 0;
        const to = Math.ceil(reach / TILE), cx = Math.floor(x / TILE), cz = Math.floor(z / TILE);
        for (let j = cz - to; j <= cz + to; j++) for (let i = cx - to; i <= cx + to; i++) {
          const mx = (i + 0.5) * TILE, mz = (j + 0.5) * TILE;
          if (n === cells.count || Math.hypot(mx - x, mz - z) > reach + TILE * 0.7) continue;
          ball.center.set(mx, ctx.heightAt(mx, mz), mz);
          if (frustum.intersectsSphere(ball)) cells.setXY(n++, mx, mz);
        }
        geometry.instanceCount = n;
        mesh.visible = n > 0;
        cells.needsUpdate = true;
      }

      camera.getWorldDirection(dir);
      const flat = Math.max(Math.hypot(dir.x, dir.z), 0.3), px = x + (dir.x / flat) * AHEAD, pz = z + (dir.z / flat) * AHEAD;
      // One frame late: after a jump, perf.js has only then switched on the ground tiles around here.
      // If the jump came just now, one frame more: the picture would be black, and black counts as green.
      const jumped = Math.hypot(x - seen.x, z - seen.y) > 50;
      seen.set(x, z);
      if (due && !jumped) { due = false; look(px, pz); }
      else {
        due = laid !== (ctx.groundLaid ?? 0) || Math.max(Math.abs(px - centre.x), Math.abs(pz - centre.y)) >= STEP;
        if (due) { laid = ctx.groundLaid ?? 0; gather(); } // in this frame, as both together would make the next one late
      }
    });
  },
};

/** The tufts of one tile, in one geometry. Each instance is a tile; `cell` is its middle. */
function tile(THREE, spacing, blades, width, flowers) {
  let seed = 7;
  const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return (seed >>> 8) / 0x7fffff; };
  const n = Math.round(TILE / spacing), pos = [], root = [], spot = [];
  for (let i = 0; i < n * n; i++) {
    const sx = (((i % n) + rnd()) / n - 0.5) * TILE, sz = ((Math.floor(i / n) + rnd()) / n - 0.5) * TILE, size = rnd();
    if (flowers) { // a square, cut round by the shader
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { pos.push(u, 1, v); root.push(0, 0); spot.push(sx, sz, size); }
      continue;
    }
    for (let b = 0; b < blades; b++) {
      const a = rnd() * 6.283, r = 0.03 + rnd() * 0.15, t = rnd() * 6.283, lean = 0.25 + rnd() * 0.4;
      const w = (0.011 + rnd() * 0.005) * width, wx = Math.cos(t) * w, wz = -Math.sin(t) * w;
      // position = offset from the blade's root: the shader widens blades far away.
      pos.push(wx, 0, wz, -wx, 0, -wz, Math.sin(t) * lean, 0.65 + rnd() * 0.35, Math.cos(t) * lean);
      for (let k = 0; k < 3; k++) { root.push(Math.cos(a) * r, Math.sin(a) * r); spot.push(sx, sz, size); }
    }
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('root', new THREE.Float32BufferAttribute(root, 2));
  g.setAttribute('spot', new THREE.Float32BufferAttribute(spot, 3));
  const cells = new THREE.InstancedBufferAttribute(new Float32Array(1000 * 2), 2);
  cells.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('cell', cells);
  g.instanceCount = 0;
  return g;
}

function grassMaterial(THREE, uniforms, flowers) {
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.name = flowers ? 'flowers' : 'grass';
  if (flowers) m.defines = { FLOWERS: '' };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 root, cell; attribute vec3 spot;
        uniform highp sampler2D gHeights, gFine; uniform vec3 gSteps; uniform sampler2D gGround, woodsMap; uniform highp sampler2D gDepth; uniform float gEyeY; uniform vec4 woodsArea; uniform vec3 gGrid; uniform vec2 gCentre; uniform float gTime, gReach, gView; uniform vec3 gTips;
        varying vec3 vGrass;
        #ifdef FLOWERS
        varying vec3 vHead; // place in the flower (-1..1), and its kind
        #endif
        float gBed(int k) { return texelFetch(gFine, ivec2(k % ${FINE}, k / ${FINE}), 0).r; }
        float gHeight(vec2 p) { // as heightAt() in terrain.js
          vec2 size = vec2(textureSize(gHeights, 0)), u = clamp((p - gGrid.xy) / gGrid.z, vec2(0.0), size - 1.0);
          ivec2 c = ivec2(min(floor(u), size - 2.0)); vec2 f = u - vec2(c);
          vec2 here = texelFetch(gHeights, c, 0).rg;
          float right = texelFetch(gHeights, c + ivec2(1, 0), 0).r, down = texelFetch(gHeights, c + ivec2(0, 1), 0).r, far = texelFetch(gHeights, c + ivec2(1, 1), 0).r;
          float y = mix(mix(here.r, right, f.x), mix(down, far, f.x), f.y);
          if (here.g < 0.5) return y;
          int patch_ = int(here.g + 0.5) - 1, sharp = max(patch_ - int(gSteps.z), 0), n = int(patch_ < int(gSteps.z) ? gSteps.x : gSteps.y), w = n + 1; // as correction() in height-field.js
          f *= float(n); ivec2 s = ivec2(min(floor(f), float(n - 1))); f -= vec2(s);
          int k = (patch_ - sharp) * int((gSteps.x + 1.0) * (gSteps.x + 1.0)) + (sharp * w + s.y) * w + s.x;
          float a = gBed(k), b = gBed(k + 1), e = gBed(k + w), g = gBed(k + w + 1);
          if (patch_ < int(gSteps.z)) return y + mix(mix(a, b, f.x), mix(e, g, f.x), f.y);
          vec3 slope = vec3(right - here.r, down - here.r, (far - right - down + here.r) / float(n)) / float(n); // steps of 1 m: two flat triangles, folded as foldsDown() says
          bool folds = abs(g - a + slope.x + slope.y + slope.z * float(s.x + s.y + 1)) < abs(e - b - slope.x + slope.y + slope.z * float(s.x - s.y));
          if (folds) return y + (f.x > f.y ? a + (b - a) * f.x + (g - b) * f.y : a + (g - e) * f.x + (e - a) * f.y);
          return y + (f.x + f.y < 1.0 ? a + (b - a) * f.x + (e - a) * f.y : g + (e - g) * (1.0 - f.x) + (b - g) * (1.0 - f.y));
        }
        float gStand(vec2 p) { // the same, less what the ground is drawn lower: it was looked at from gEyeY, 1 to 600 m deep
          ivec2 size = textureSize(gDepth, 0), c = clamp(ivec2((vec2(p.x - gCentre.x, gCentre.y - p.y) / gView + 0.5) * vec2(size)), ivec2(0), size - 1);
          float deep = texelFetch(gDepth, c, 0).r;
          vec2 q = (vec2(c) + 0.5) / vec2(size) - 0.5, middle = gCentre + vec2(q.x, -q.y) * gView;
          float low = gHeight(middle) - (gEyeY - 1.0 - deep * 599.0) - 0.06;
          return gHeight(p) - (deep >= 1.0 ? 0.0 : max(low, 0.0)); // metres lower: dug away, core/tram-courts.js
        }`)
      // Lit like the ground it stands on, whichever way a blade faces.
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
      .replace('#include <begin_vertex>', `
        // Each tile is turned a quarter, a half or not at all, so that they do not look alike.
        float luck = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453), quarter = floor(luck * 4.0) * 1.5707963;
        mat2 turn = mat2(cos(quarter), sin(quarter), -sin(quarter), cos(quarter));
        vec2 at = cell + turn * spot.xy, from = at;
        #ifndef FLOWERS
        // A tuft grows if there is grass a hand away on one side: lawns fray at their edges, over paths and kerbs.
        float way = fract(spot.z * 13.7 + luck) * 6.2831853;
        from += vec2(cos(way), sin(way)) * 0.2;
        #endif
        vec2 uv2 = vec2(from.x - gCentre.x, gCentre.y - from.y) / gView + 0.5;
        vec3 ground = texture2D(gGround, uv2).rgb;
        float green = 1.0 - max(ground.r, ground.b) / max(ground.g, 0.01), away = distance(at, cameraPosition.xz), size = fract(spot.z + luck);
        #ifndef FLOWERS
        // Paths lie higher than the lawn: towards one, tufts rise until they stand on it.
        vec3 under = texture2D(gGround, vec2(at.x - gCentre.x, gCentre.y - at.y) / gView + 0.5).rgb;
        bool afloat = under.b > under.g * 1.3; // water.js paints itself blue for this picture
        float over = clamp(1.4 - 1.6 * (1.0 - max(under.r, under.b) / max(under.g, 0.01)) / max(green, 0.1), 0.0, 1.0);
        #endif
        float clump = sin(at.x * 0.9 + 2.0 * sin(at.y * 0.37)) * sin(at.y * 0.8 + 2.0 * sin(at.x * 0.31));
        float tall = (0.09 + 0.06 * size + 0.04 * clump) * smoothstep(0.03, 0.09, green) * (1.0 - smoothstep(0.65, 1.0, away / gReach));
        // In the woods it is bilberry and tall thin grass, and no flowers.
        vec2 mapped = texture2D(woodsMap, (at - woodsArea.xy) * woodsArea.zw).rg;
        float wood = smoothstep(0.4, 0.6, mapped.r);
        tall *= 1.0 - smoothstep(0.25, 0.6, mapped.g); // bare rock
        #ifdef FLOWERS
        tall *= 1.0 - wood;
        #else
        tall *= afloat ? 0.0 : 1.0 + wood * (0.5 + 0.9 * size * size);
        #endif
        if (max(abs(uv2.x - 0.5), abs(uv2.y - 0.5)) > 0.5) tall = 0.0;
        // Beyond the height grid nothing tells how high the ground is, and the picture of it is empty. Half a metre less: colours are read beside the tuft.
        vec2 inGrid = (at - gGrid.xy) / gGrid.z;
        float rim = 0.5 / gGrid.z;
        if (min(inGrid.x, inGrid.y) < rim || any(greaterThan(inGrid, vec2(textureSize(gHeights, 0) - 1) - rim))) tall = 0.0;
        float tip = step(0.1, position.y);
        vec3 transformed = vec3(at.x, -1000.0, at.y);
        #ifdef FLOWERS
        // They grow in drifts some metres wide, one kind in most of them, few in between.
        float drift = sin(at.x * 0.21 + 2.0 * sin(at.y * 0.13)) * sin(at.y * 0.17 + 2.0 * sin(at.x * 0.11)) + clump * 0.3;
        float kind = floor(clamp(1.5 + 1.5 * sin(at.x * 0.09 + 1.3 * sin(at.y * 0.07)) + (size - 0.5) * 1.6, 0.0, 2.99));
        vHead = vec3(position.xz, kind);
        if (tall > 0.05 && fract(spot.z * 7.31 + luck * 3.7) < smoothstep(0.1, 0.9, drift) * 0.5 + 0.015) {
          // Turned half to the sky, half to the camera, and never much smaller than a pixel.
          vec3 to = normalize(cameraPosition - vec3(at.x, gStand(at), at.y)), n = normalize(to + vec3(0.0, 1.0, 0.0));
          vec3 u = normalize(cross(n, vec3(0.31, 0.0, 0.95))), v = cross(n, u);
          float wide = (kind == 1.0 ? 0.021 : 0.016) * (0.8 + 0.4 * size) * (1.0 + away * 0.08) * (1.0 - smoothstep(0.7, 1.0, away / gReach));
          transformed = vec3(at.x, gStand(at) - 0.02 + tall * 0.95, at.y) + (u * position.x + v * position.z) * wide;
        }
        vGrass = kind == 0.0 ? vec3(0.8, 0.8, 0.76) : kind == 1.0 ? vec3(0.85, 0.56, 0.02) : vec3(0.62, 0.45, 0.5);
        #else
        if (tall > 0.02) {
          vec2 foot = at + turn * root, side = turn * position.xz * mix(1.0 + away * 0.12, tall, tip);
          float sway = (sin(gTime * 1.7 + at.x * 0.35 + at.y * 0.22) * 0.6 + sin(gTime * 4.1 + spot.z * 6.3) * 0.25) * tip * tall;
          transformed = vec3(foot.x + side.x + sway * 0.25, gStand(foot) - 0.07 + over * 0.18 + tip * (position.y * tall * (1.0 - 0.35 * over) + 0.05), foot.y + side.y + sway * 0.12);
        }
        // Dark at the root, light and a little yellow at some of the tips.
        // Far away they average out to the colour of the ground, so the patch has no visible edge.
        vec3 shade = mix(vec3(0.7, 0.74, 0.7), mix(vec3(1.06, 1.22, 0.9), vec3(1.42, 1.38, 0.9), size * size * size) * gTips, tip);
        vGrass = ground * mix(shade, vec3(1.0), smoothstep(8.0, 26.0, away));
        #endif`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGrass;\n#ifdef FLOWERS\nvarying vec3 vHead;\n#endif')
      .replace('#include <color_fragment>', `diffuseColor.rgb = vGrass;
        #ifdef FLOWERS
        // Round, with petals: 11 for a daisy, a fine fringe for the others.
        float far = length(vHead.xy), petals = cos(atan(vHead.y, vHead.x + 1e-5) * (vHead.z == 0.0 ? 11.0 : 17.0));
        if (far > 0.84 + 0.16 * petals) discard;
        if (vHead.z == 0.0 && far < 0.42) diffuseColor.rgb = vec3(0.75, 0.5, 0.03); // the yellow eye of a daisy
        else diffuseColor.rgb *= 0.6 + 0.35 * far + 0.12 * petals * far;
        #endif`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); vec3 nonPerturbedNormal = normal;');
  };
  return m;
}
