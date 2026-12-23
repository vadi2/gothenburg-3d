// Models designed in CAD, made by scripts/cad-to-game.mjs: see docs/3d-builds.md. They arrive once the game is playable; until
// then, and if the download fails, the hand-built models stay.
//
//   const cad = cadParts(ctx);                                    // first in init, where the photos are asked for
//   const mat = cad.cover(new THREE.MeshLambertMaterial({ vertexColors: true }));
//   ctx.later('bench', async ({ model }) => { const { solid } = cad.read(await model('models/bench.glb'), 1); }, { standard: true });
import { weathered } from './street-models-fine.js';

const made = new WeakMap(); // ctx -> what cadParts gives
const PHOTO = 2.4; // m, width of wood-panel: the texture coordinates in the files count in it

export function cadParts(ctx) {
  if (!made.has(ctx)) made.set(ctx, create(ctx));
  return made.get(ctx);
}

function create(ctx) {
  const { THREE } = ctx, cinematic = ctx.quality === 'cinematic';
  const photo = ctx.materials.use(cinematic ? ['wood-panel', 'painted-metal'] : ['wood-panel'], { pick: 'part' });
  return {
    /** One geometry of all that is solid, with vertex colours, and one of the glass (null if it has none). `height`: see weathered. */
    read(gltf, lod, height = 1) {
      const node = gltf.scene.getObjectByName(`lod${lod}`), out = { solid: [], glass: [] }, c = new THREE.Color();
      gltf.scene.updateMatrixWorld(true);
      node.traverse((o) => {
        if (!o.isMesh) return;
        const g = o.geometry.toNonIndexed(), { position, normal, uv, color } = g.attributes, m = o.material, n = position.count, glass = m.transparent;
        const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), at = new Float32Array(n * 3), v = new THREE.Vector3();
        const turn = new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
        for (let i = 0; i < n; i++) {
          v.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld).toArray(pos, i * 3);
          v.fromBufferAttribute(normal, i).applyMatrix3(turn).normalize().toArray(nor, i * 3);
          const tone = color ? color.getX(i) : 1;
          (glass ? c.set(1, 1, 1) : c.copy(m.color)).toArray(col, i * 3);
          for (let k = 0; k < 3; k++) col[i * 3 + k] *= tone;
          // Boards: metres on the photo, whose planks stand upright. Metal: 2, the photo is laid on from the side.
          if (uv) { at[i * 3] = uv.getY(i) * PHOTO; at[i * 3 + 1] = uv.getX(i) * PHOTO; at[i * 3 + 2] = 1; } else if (m.metalness > 0) at[i * 3 + 2] = 2;
        }
        out[glass ? 'glass' : 'solid'].push({ pos, nor, col, at });
      });
      const join = (list) => {
        if (!list.length) return null;
        const g = new THREE.BufferGeometry(), size = list.reduce((s, p) => s + p.pos.length, 0);
        for (const [name, key] of [['position', 'pos'], ['normal', 'nor'], ['color', 'col'], ['aPart', 'at']]) {
          const all = new Float32Array(size);
          list.reduce((o, p) => { all.set(p[key], o); return o + p[key].length; }, 0);
          g.setAttribute(name, new THREE.BufferAttribute(all, 3));
        }
        return g;
      };
      const solid = join(out.solid);
      return { solid: weathered(solid, height), glass: join(out.glass) };
    },

    /** Lays the photos over a material for these geometries. Returns the material. */
    cover(material) {
      const before = material.onBeforeCompile, key = material.customProgramCacheKey.call(material);
      material.onBeforeCompile = function (s, r) {
        before.call(this, s, r);
        Object.assign(s.uniforms, photo.uniforms);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPart;\nvarying vec3 vPart, vPartAt;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPart = aPart;\nvPartAt = position;');
        // Metal: laid on in the part's own space, so that it does not change with the way the thing is turned.
        const metal = !cinematic ? '' : /* glsl */`else if (vPart.z > 1.5) {
            vec3 dx = dFdx(vPartAt), dy = dFdy(vPartAt), size = abs(cross(dx, dy));
            if (size.y > max(size.x, size.z)) { partX = dx.xz; partY = dy.xz; part = paintedMetalLoose(vPartAt.xz, partX, partY); }
            else if (size.x > size.z) { partX = dx.zy; partY = dy.zy; part = paintedMetalLoose(vPartAt.zy, partX, partY); }
            else { partX = dx.xy; partY = dy.xy; part = paintedMetalLoose(vPartAt.xy, partX, partY); }
            part.tint = mix(vec3(1.0), vec3(dot(part.tint, vec3(0.333))), 0.6); // the wear, without the photo's own green and rust
            part.tilt *= 0.5;
          }`;
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vPart, vPartAt;\n${photo.glsl}`)
          .replace('#include <color_fragment>', `#include <color_fragment>
          Photo part = PHOTO_NONE;
          vec2 partX = dFdx(vPart.xy), partY = dFdy(vPart.xy);
          if (photoOn > 0.0) {
            if (vPart.z > 0.5 && vPart.z < 1.5) { part = woodPanel(vPart.xy, partX, partY); part.tint = pow(part.tint, vec3(3.0)); } // these planks were newly painted, ours stand outside
            ${metal}
            diffuseColor.rgb *= mix(vec3(1.0), part.tint, photoOn);
          }`)
          .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          if (vPart.z > 0.5) normal = photoBend(normal, -vViewPosition, partX, partY, part.tilt * photoOn);`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (vPart.z > 0.5 && vPart.z < 1.5) roughnessFactor = mix(roughnessFactor, part.roughness, photoOn);')
          .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(1.0, part.occlusion, photoOn);');
      };
      material.customProgramCacheKey = () => `${key}|cad`;
      return material;
    },
  };
}
