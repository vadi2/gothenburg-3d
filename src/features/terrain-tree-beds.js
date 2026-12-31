// The ground at the foot of the trees around the rider: on grass a ragged ring of bare soil with fallen leaves or
// needles, on paving a square bed of soil inside a granite edge. One flat square per tree, in one draw call.
// On a raised pavement (street-details.js) the bed lies up there, square to the street, and ends at the kerbstones.
// terrain-grass.js sees them from above like the rest of the ground, so no blades grow on the soil.
import { Grid } from '../core/spatial.js';
import { flatToXZArray, ringBounds, ringTester } from '../core/geo.js';
import { groundNoise } from './terrain.js';
import { streetY } from '../core/street-height.js';
import { bareAt } from '../yards/laid-ground.js';

const REACH = { standard: 60, cinematic: 110 }; // m; they shrink to nothing over the last third
const STEP = 6;     // m the camera may move before the nearest trees are chosen again
const ROOM = 600;   // at most this many at once
const MAX_ABOVE = 40; // m above the ground at which they are too small to matter
const HALF = 2;     // m, half the side of the square for a tree of size 1
const LIFT = 0.012; // m above the ground
const SIDE = 0.74;  // m, half the side of a bed in paving, with its edge
const SPRUCE = 2;   // species, see trees.js
const GREEN = new Set(['grass', 'park', 'garden', 'recreation_ground', 'village_green', 'meadow', 'cemetery', 'allotments',
  'golf_course', 'fairway', 'green', 'tee', 'pitch']); // what landuse-mesh.js paints green

export default {
  name: 'terrain-tree-beds',
  order: 94,
  async init(ctx) {
    const { THREE, scene, camera, terrain } = ctx;
    if (!terrain) return;
    const { landuse } = await ctx.load('landuse');
    const reach = REACH[ctx.quality] ?? REACH.standard;

    const square = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
    // x: 0 = on grass, 0.25 = on bare rock, 1 = in paving; y: chance; z: 1 = under a spruce; w: size of the tree
    const kinds = new THREE.InstancedBufferAttribute(new Float32Array(ROOM * 4), 4).setUsage(THREE.DynamicDrawUsage);
    square.setAttribute('bed', kinds);
    const mesh = new THREE.InstancedMesh(square, bedMaterial(THREE, reach, ctx.materials.use(['soil'], { pick: 'bed' })), ROOM);
    mesh.name = 'tree-beds';
    mesh.count = 0;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.userData.noTile = true;
    const group = new THREE.Group(); // after the parks (terrain-drape.js), before the grass
    group.renderOrder = 2.5;
    group.add(mesh);
    scene.add(group);
    ctx.sky?.onChange?.((sky) => mesh.material.color.setScalar(sky.rain ? 0.6 : 1)); // wet soil is darker

    const feet = new THREE.InstancedBufferAttribute(new Float32Array(ROOM), 1).setUsage(THREE.DynamicDrawUsage); // m, radius of a boulder
    square.setAttribute('foot', feet);
    const ends = new THREE.InstancedBufferAttribute(new Float32Array(ROOM * 4), 4).setUsage(THREE.DynamicDrawUsage); // m from the trunk to each side of a bed in paving
    square.setAttribute('ends', ends);
    const Y = new THREE.Vector3(0, 1, 0), lying = new THREE.Quaternion(), askew = new THREE.Quaternion().setFromAxisAngle(Y, 0.495); // like the slabs of the yards
    const ax = new THREE.Vector3(), az = new THREE.Vector3(), basis = new THREE.Matrix4();
    let laid = -1;
    let onGreen = null, boulders = false;
    const trees = new Grid(32), indexing = (function* () {
      let n = 0;
      for (const t of ctx.trees.list) { trees.insert(t, t.x, t.z, t.x, t.z); if (++n % 1000 === 0) yield; }
      onGreen = indexGreen(landuse);
    })();
    const at = new THREE.Vector2(Infinity, 0), m = new THREE.Matrix4(), up = new THREE.Vector3(), n = [0, 1, 0];
    const turn = new THREE.Quaternion(), pos = new THREE.Vector3(), size = new THREE.Vector3();
    /** Lays the i-th bed on the pavement w, level with it from side to side. */
    const pave = (i, t, w) => {
      if (!w.ends) {
        const y = (a, b) => { // a m along the street, b m away from it
          const x = t.x + w.ux * a + w.nx * b, z = t.z + w.uz * a + w.nz * b, on = a || b ? ctx.streetDetails.pavementAt(x, z) : w;
          return on && Math.abs(on.y - w.y) < 0.12 ? streetY(ctx, x, z) + on.y : null;
        };
        const kerb = Math.max(0.3, Math.min(SIDE, w.d)), back = Math.max(0.3, Math.min(SIDE, w.width - w.d));
        const mid = y(0, 0), a = y(-SIDE, 0), b = y(SIDE, 0), c = y(0, -kerb + 0.02) ?? mid, d = y(0, back - 0.02) ?? mid;
        w.ends = [a === null ? 0.35 : SIDE, b === null ? 0.35 : SIDE, kerb, back]; // short where the pavement stops, or drops to a crossing
        const along = a !== null && b !== null ? (b - a) / (2 * SIDE) : 0, across = (d - c) / (kerb + back - 0.04);
        w.lift = Math.max(mid, c + across * kerb) + LIFT; // a pavement that falls towards the back has a ridge
        w.along = along; w.across = across;
      }
      ax.set(w.ux, w.along, w.uz).normalize();
      az.set(w.nx, w.across, w.nz).normalize();
      let [a, b, c, d] = w.ends;
      up.crossVectors(az, ax);
      if (up.y < 0) { up.negate(); ax.negate(); [a, b] = [b, a]; } // on the left of the street, or the square would lie face down
      ends.setXYZW(i, a, b, c, d);
      m.compose(pos.set(t.x, w.lift, t.z), lying.setFromRotationMatrix(basis.makeBasis(ax, up, az)), size.set(1, 1, 1));
    };
    ctx.onUpdate(() => {
      if (!ctx.trees || !terrain.rockAt) return; // planted, and the rock mapped, during the first seconds
      if (!onGreen) { ctx.spare(() => indexing.next().done); return; }
      const { x, y, z } = camera.position;
      mesh.visible = y - ctx.heightAt(x, z) < MAX_ABOVE;
      if (!mesh.visible || (Math.hypot(x - at.x, z - at.y) < STEP && laid === (ctx.streetDetails?.laid ?? 0))) return;
      const fresh = laid !== (laid = ctx.streetDetails?.laid ?? 0); // more pavement has been laid
      if (!boulders && terrain.boulders) { // of terrain-undergrowth.js: they lie in a hollow of bare soil, too
        boulders = true;
        for (const b of terrain.boulders) trees.insert({ x: b.x, z: b.z, s: 0.55 + 0.5 * b.s, sp: 0, tint: b.rot / 6.283, foot: 0.68 * b.s, paved: 0 }, b.x, b.z, b.x, b.z);
      }
      at.set(x, z);
      const near = [];
      const to = reach + STEP;
      for (let j = z - to; j < z + to + 32; j += 32) for (let i = x - to; i < x + to + 32; i += 32) for (const t of trees.at(i, j)) {
        const d = Math.hypot(t.x - x, t.z - z);
        if (d < to && !(t.foot === undefined && (t.laidRound ??= bareAt(t.x, t.z)))) near.push([d, t]); // rubber, gravel or slabs laid by hand reach the trunk
      }
      if (near.length > ROOM) near.sort((a, b) => a[0] - b[0]).length = ROOM;
      near.forEach(([, t], i) => {
        if (t.onRock === undefined) { // rock first: the ground draws no paving on it (terrain.js)
          t.onRock = terrain.rockAt(t.x, t.z);
          t.paved ??= !t.onRock && !onGreen(t.x, t.z) && terrain.pavedAt(t.x, t.z) > 0.5 ? 1 : 0;
        }
        if (!t.foot && (fresh || t.walk === undefined)) t.walk ??= ctx.streetDetails?.pavementAt?.(t.x, t.z) ?? undefined;
        if (t.walk) {
          pave(i, t, t.walk);
          mesh.setMatrixAt(i, m);
          feet.setX(i, 0);
          kinds.setXYZW(i, 1, t.tint, 0, t.s);
          return;
        }
        terrain.normalAt(t.x, t.z, n, 0);
        ends.setXYZW(i, SIDE, SIDE, SIDE, SIDE);
        const s = t.paved ? 1 : HALF * t.s + (t.foot || 0);
        feet.setX(i, t.foot || 0);
        m.compose(pos.set(t.x, streetY(ctx, t.x, t.z) - (t.lower ??= Math.max((ctx.sunkAt?.(t.x, t.z) ?? 0) - 0.03, 0)) + LIFT, t.z), t.paved ? turn.setFromUnitVectors(Y, up.set(n[0], n[1], n[2])).multiply(askew) : turn.setFromUnitVectors(Y, up.set(n[0], n[1], n[2])), size.set(s, 1, s));
        mesh.setMatrixAt(i, m);
        kinds.setXYZW(i, t.onRock ? 0.25 : t.paved, t.tint, t.sp === SPRUCE ? 1 : 0, t.s);
      });
      mesh.count = near.length;
      mesh.instanceMatrix.needsUpdate = true;
      kinds.needsUpdate = feet.needsUpdate = ends.needsUpdate = true;
    });
  },
};

/** Returns fn(x, z): is this point in a park, on a lawn or the like? */
let green = null;
export function indexGreen(landuse) {
  return green ??= buildGreen(landuse);
}
function buildGreen(landuse) {
  const grid = new Grid(40);
  for (const l of landuse) {
    if (!GREEN.has(l.c)) continue;
    const rings = l.r.map(flatToXZArray), b = ringBounds(rings[0]);
    grid.insert({ rings, inside: null }, b.minx, b.minz, b.maxx, b.maxz);
  }
  return (x, z) => {
    for (const g of grid.at(x, z)) {
      const inside = g.inside ??= g.rings.map(ringTester); // parks have hundreds of corners and are asked about constantly
      if (!inside[0](x, z)) continue;
      let hole = false;
      for (let i = 1; !hole && i < inside.length; i++) hole = inside[i](x, z);
      if (!hole) return true;
    }
    return false;
  };
}

function bedMaterial(THREE, reach, photo) {
  const m = new THREE.MeshLambertMaterial({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  m.name = 'tree-bed';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms, { groundNoise: { value: groundNoise(THREE) } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 bed; attribute float foot; attribute vec4 ends;\nvarying vec4 vEnds; varying vec2 vLie; varying float vFoot; varying vec4 vBed; varying vec4 vSpot;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 middle = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vBed = bed; vFoot = foot; vEnds = ends;
        // Place in the world, and from the trunk; far away the bed shrinks.
        vSpot = vec4((instanceMatrix * vec4(position, 1.0)).xz, 0.0, 0.0);
        float grown = max(1.0 - smoothstep(${(reach * 0.65).toFixed(1)}, ${reach.toFixed(1)}, distance(middle.xz, cameraPosition.xz)), 0.01);
        vSpot.zw = (vSpot.xy - middle.xz) / grown;
        vLie = position.xz / grown; // m from the trunk along the sides of a bed in paving`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vEnds; varying vec2 vLie; varying float vFoot; varying vec4 vBed; varying vec4 vSpot; uniform sampler2D groundNoise;\n' + photo.glsl)
      .replace('#include <color_fragment>', `
        vec3 fine = texture2D(groundNoise, vSpot.xy * 0.9).rgb - 0.5, soft = texture2D(groundNoise, vSpot.xy * 0.23 + vBed.y).rgb - 0.5;
        float from = max(length(vSpot.zw) - vFoot, 0.0);
        vec3 soil = mix(vec3(0.1, 0.077, 0.052), vec3(0.17, 0.136, 0.09), clamp(0.5 + soft.g + fine.g, 0.0, 1.0)) * (1.0 + fine.r * mix(1.1, 0.3, photoOn));
        // Clods and cracks from the photo; the parts that are thrown away, or are leaves or granite, don't read it.
        vec2 dx = dFdx(vSpot.xy), dy = dFdy(vSpot.xy), tilt = vec2(0.0);
        bool earth = true;
        // Leaves, a few cm each, brown to yellow; needles lie closer together and are redder.
        vec2 cell = vSpot.xy * mix(17.0, 30.0, vBed.z), id = floor(cell);
        float luck = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453), other = fract(luck * 57.31), way = luck * 40.0;
        vec2 leaf = (fract(cell) - 0.35 - 0.3 * vec2(other, fract(luck * 91.7))) / (0.55 + 0.5 * fract(luck * 37.9)); // of all sizes
        leaf = vec2(leaf.x * cos(way) + leaf.y * sin(way), (leaf.y * cos(way) - leaf.x * sin(way)) * 1.8);
        float lies = 1.0 - smoothstep(0.24, 0.32, length(leaf));
        vec3 dry = mix(mix(vec3(0.2, 0.115, 0.05), vec3(0.3, 0.215, 0.08), other), vec3(0.17, 0.085, 0.045), vBed.z);
        float sharp = 1.0 - smoothstep(0.012, 0.05, length(fwidth(vSpot.xy))); // leaves smaller than a pixel melt together
        if (vBed.x < 0.5) {
          // On grass: bare round the trunk, ragged outside, with single leaves beyond.
          float rim = (0.75 + 0.35 * vBed.y + 0.35 * vBed.z) * vBed.w + soft.g * 1.1 + fine.g * 0.35;
          rim = min(rim * (vBed.x > 0.1 ? 0.6 : 1.0), 1.25 * vBed.w); // rock holds little soil; and the square must not cut it off
          rim *= 1.0 + fine.g * 0.9 + fine.r * 0.6; // crumbs of soil between the grass, not an edge
          // The wind gathers leaves in drifts; they thin out to nothing well inside the square.
          float many = 0.7 * (1.0 - smoothstep(0.5, 1.8, from / vBed.w)) * smoothstep(-0.18, 0.14, soft.r + soft.g * 0.5 + 0.15 * (1.0 - from / vBed.w));
          bool leafy = lies * sharp > 0.5 && fract(luck * 23.17) < many;
          if (from > rim && !leafy) discard;
          earth = !leafy;
          diffuseColor.rgb = leafy ? dry * (0.8 + 0.5 * fine.r) : soil;
        } else {
          // In paving: a square of soil, laid like the slabs of the yards, in a granite edge.
          vec2 lie = vLie, q = abs(lie), rest = vec2(min(vEnds.x + lie.x, vEnds.y - lie.x), min(vEnds.z + lie.y, vEnds.w - lie.y));
          float side = 0.74 - min(rest.x, rest.y);
          if (side > 0.74) discard;
          bool leafy = lies * sharp > 0.5 && other > 0.5;
          earth = !leafy && side < 0.62;
          diffuseColor.rgb = leafy ? dry : soil;
          float weeds = smoothstep(0.12, 0.2, soft.g + fine.g * 0.4) * smoothstep(0.25, 0.45, side);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.09, 0.14, 0.04) * (1.0 + fine.r), weeds);
          if (side > 0.62) {
            float along = rest.x < rest.y ? q.y : q.x, joint = 1.0 - smoothstep(0.006, 0.016, abs(along - 0.3));
            diffuseColor.rgb = vec3(0.29, 0.275, 0.26) * (1.0 + fine.r * 0.6 + soft.g * 0.3) * (1.0 - 0.6 * joint * sharp);
          }
          diffuseColor.rgb *= 1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.05, 0.62 - side)) * step(side, 0.62); // it lies a little lower
        }
        if (earth && photoOn > 0.0) {
          Photo ground = bedFixed(0, vSpot.xy, dx, dy);
          diffuseColor.rgb *= mix(vec3(1.0), ground.tint * ground.occlusion, photoOn);
          tilt = ground.tilt * photoOn;
        }
        diffuseColor.rgb *= diffuse * (0.55 + 0.45 * smoothstep(0.15, 0.75, from)); // the light the trunk takes
      `)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = photoBend(normal, mat3(viewMatrix) * vec3(1.0, 0.0, 0.0), mat3(viewMatrix) * vec3(0.0, 0.0, 1.0), tilt);');
  };
  return m;
}
