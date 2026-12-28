// Photographed wood grain for whatever is made of boards, posts and bars (T26): sheds, benches, playgrounds, pallets. Every board is cut from the
// inside of one of the five in the photo, along its own grain, however it lies or leans.
//
//   const geometry = grain(THREE, model(THREE, parts), parts, (colour) => (WOOD.includes(colour) ? BARE : 0));   // parts: [geometry, colour][], with uv (or userData.uv)
//   boardLook(ctx, material);   // in init. What has no `grain` stays as it is, so other shapes may share the material
export const BARE = 1, PAINTED = 2, COVERED = 3, SLAB = 4; // PAINTED: matt paint that has soaked in, like the red of Falun. The grain shows, but less. COVERED: under white oil paint, only just. SLAB: no wood but a paving slab: each face is one whole slab of the photo, with its worn edges

const BOARD = 0.3, PAVING = 0.35, MANY = 6, /* m, a slab in the photo, which has 6 x 6 */ luckOf = (i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

/** Adds to each corner: metres across the (first) board from its middle, metres along it, and what it is plus a random fraction. From uv, which boxes and
 * cylinders have: the longer way over a face is along the grain. With `userData.upright` on the shape, a width in m, boards of that width stand up its sides instead. */
export function grain(THREE, geometry, parts, what) {
  const out = new Float32Array(3 * geometry.attributes.position.count);
  let at = 0;
  parts.forEach(([geo, colour], n) => {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, uv = g.attributes.uv ?? g.userData.uv, kind = what(colour, n), luck = 0.98 * luckOf(n);
    for (let i = 0; i < p.count; i += 3, at += 9) {
      if (!kind || !uv) continue;
      const e = [1, 2].map((k) => ({ x: p.getX(i + k) - p.getX(i), y: p.getY(i + k) - p.getY(i), z: p.getZ(i + k) - p.getZ(i), u: uv.getX(i + k) - uv.getX(i), v: uv.getY(i + k) - uv.getY(i) }));
      const det = e[0].u * e[1].v - e[1].u * e[0].v || 1e-9, per = (a, b) => Math.hypot(...['x', 'y', 'z'].map((k) => (e[0][k] * a - e[1][k] * b) / det)); // metres for one unit of u or v
      const U = per(e[1].v, e[0].v), V = per(e[1].u, e[0].u), upright = geo.userData.upright, up = V >= U || (upright && V > 2 * upright), wide = up ? U : V, many = Math.max(1, Math.round(wide / (upright ?? BOARD))), fit = wide > 0.27 ? many * BOARD : wide; // a wide panel: several boards, edge to edge
      for (let k = 0; k < 3; k++) {
        const u = uv.getX(i + k), v = uv.getY(i + k);
        if (kind === SLAB) { out.set([u, v, kind + luck], at + 3 * k); continue; }
        out.set([wide > 0.27 ? (up ? u : v) * fit - BOARD / 2 : ((up ? u : v) - 0.5) * fit, up ? v * V : u * U, kind + luck], at + 3 * k);
      }
    }
  });
  return geometry.setAttribute('grain', new THREE.BufferAttribute(out, 3));
}

export function boardLook(ctx, material) {
  const photo = ctx.materials.use(['timber', 'concrete-slabs'], { pick: 'board' }), before = material.onBeforeCompile, key = material.customProgramCacheKey.call(material);
  material.onBeforeCompile = function (s, r) {
    before.call(this, s, r);
    Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 grain; varying vec3 vBoard;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          float luck = fract(grain.z);
          #ifdef USE_INSTANCING
            luck = fract(luck + dot(fract(instanceMatrix[3].xz * 0.173), vec2(3.7, 5.3)));
          #endif
          vBoard = vec3(grain.x + 0.15 + 0.3 * floor(luck * 4.999), grain.y + luck * 7.3, floor(grain.z)); // boards in the photo are 0.3 m wide
          if (vBoard.z > 3.5) vBoard.xy = (grain.xy + floor(fract(luck * vec2(1.0, 37.0)) * ${MANY}.0)) * ${PAVING};
        }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vBoard;\n${photo.glsl}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        Photo board = PHOTO_NONE;
        vec2 boardX = dFdx(vBoard.xy), boardY = dFdy(vBoard.xy);
        if (vBoard.z > 0.5 && photoOn > 0.0) {
          board = boardFixed(vBoard.z > 3.5 ? 1 : 0, vBoard.xy, boardX, boardY);
          if (vBoard.z > 1.5) board.tint = mix(vec3(1.0), vec3(dot(board.tint, vec3(0.333))), vBoard.z > 3.5 ? 1.0 : vBoard.z > 2.5 ? 0.2 : 0.6);
          diffuseColor.rgb *= mix(vec3(1.0), board.tint, photoOn);
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (vBoard.z > 0.5) normal = photoBend(normal, -vViewPosition, boardX, boardY, board.tilt * photoOn);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (vBoard.z > 0.5) roughnessFactor = mix(roughnessFactor, board.roughness, photoOn);');
  };
  material.customProgramCacheKey = () => `${key}|boards`;
  return material;
}
