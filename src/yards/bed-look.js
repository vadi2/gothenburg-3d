// What the rims and the soil of the beds in paved yards are made of (T26): hewn granite kerbs, cast concrete, weathered planks, rusty steel and
// earth, each from its own photo. All in one material, for boxes of 1 x 1 x 1 m that their instanceMatrix stretches; `bed` tells what each one is.
//   bed.x  one of BED     bed.y  0..1, a different piece of the photo for each
export const BED = { concrete: 0, timber: 1, granite: 2, steel: 3, soil: 4 };

const PHOTOS = ['concrete', 'timber', 'granite-blocks', 'sheet-metal', 'soil']; // in the order of BED
const PLANK = 0.14;  // m high
export const SUNK = 0.42; // m of each box that is under the ground

export function bedLook(ctx, material) {
  const photo = ctx.materials.use(PHOTOS, { pick: 'bed' });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 bed; varying vec3 vBedAt, vBedSize, vBedFace; varying vec2 vBed;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vBedSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        #else
          vBedSize = vec3(1.0);
        #endif
        vBedAt = position * vBedSize; vBedFace = normal; vBed = bed;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${photo.glsl}\nvarying vec3 vBedAt, vBedSize, vBedFace; varying vec2 vBed;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        Photo bedPhoto = PHOTO_NONE;
        vec2 bedX, bedY, bedWorn = vec2(0.0); // how the metres on this side change per pixel; how far its edges are worn off
        {
          int kind = int(vBed.x + 0.5);
          vec3 way = abs(vBedFace);
          bool top = way.y > 0.5, lengthwise = vBedSize.z > vBedSize.x;
          // f: metres along the piece and across it, from the middle; h: half its size
          vec2 f = vec2(way.x > 0.5 ? vBedAt.z : vBedAt.x, vBedAt.y - 0.5 * vBedSize.y), h = 0.5 * vec2(way.x > 0.5 ? vBedSize.z : vBedSize.x, vBedSize.y);
          if (top) { f = lengthwise ? vBedAt.zx : vBedAt.xz; h = 0.5 * (lengthwise ? vBedSize.zx : vBedSize.xz); }
          bool end = !top && (way.x > 0.5) != lengthwise;
          bedX = dFdx(f); bedY = dFdy(f);
          float foot = top ? 1.0 : vBedAt.y - ${SUNK.toFixed(2)}, below = vBedSize.y - vBedAt.y; // metres above the ground, and below the upper edge
          vec2 at = f + vBed.y * vec2(7.3, 3.1), inner = h - abs(f), px = bedX, py = bedY;
          float edge = 0.012;
          if (kind == ${BED.timber}) {
            float row = top ? 0.0 : floor(below / ${PLANK});
            float across = top ? f.y : below - (row + 0.5) * ${PLANK}, luck = fract(vBed.y * 5.0 + row * 0.377);
            at = vec2(0.15 + 0.3 * floor(luck * 4.999) + across, f.x + luck * 7.3); px = px.yx; py = py.yx; // boards in the photo are 0.3 m wide and stand
            if (!top) { px.x = -px.x; py.x = -py.x; f.y = -across; inner.y = ${(PLANK / 2).toFixed(3)} - abs(across); }
            diffuseColor.rgb *= (0.84 + 0.32 * fract(luck * 7.7)) * (end ? 0.6 : 1.0);
          } else if (kind == ${BED.granite}) {
            at = vec2(1.03 + abs(mod(f.x + 0.28 + vBed.y, 1.12) - 0.56) - 0.28, 1.53 + f.y); // to and fro over the longest stone in the photo, which has no joint
            edge = 0.02;
          } else if (kind == ${BED.steel}) {
            at.x = 0.46 + abs(mod(f.x + 2.6 * vBed.y, 2.6) - 1.3); // likewise between two seams
            edge = 0.004;
          }
          if (photoOn > 0.0) bedPhoto = bedFixed(kind, at, px, py);
          if (kind == ${BED.timber}) { bedPhoto.tilt = bedPhoto.tilt.yx; if (!top) bedPhoto.tilt.y = -bedPhoto.tilt.y; }
          float light = dot(bedPhoto.tint, vec3(0.333));
          vec3 tint = bedPhoto.tint;
          if (kind == ${BED.steel}) {
            float rust = clamp(0.5 + 1.2 * (light - 1.0) + 1.1 * (bedPhoto.tint.r - bedPhoto.tint.b), 0.0, 1.0);
            tint = mix(vec3(0.6, 0.55, 0.62), vec3(1.4, 1.5, 1.35), rust) * (0.8 + 0.2 * light);
          } else if (kind == ${BED.granite}) tint = mix(vec3(1.0), tint, 0.55) * mix(vec3(0.94), vec3(1.07, 0.98, 0.93), fract(vBed.y * 9.0));
          diffuseColor.rgb *= mix(vec3(1.0), tint, photoOn);
          if (kind != ${BED.soil}) {
            vec2 soft = abs(bedX) + abs(bedY); // f itself jumps from plank to plank
            bedWorn = (1.0 - smoothstep(vec2(0.0), vec2(edge), inner)) * sign(f) * (1.0 - smoothstep(0.3 * edge, edge, max(soft.x, soft.y))); // gone where a pixel is wider than the edge
            float gap = kind == ${BED.timber} && !top ? (1.0 - smoothstep(0.003, 0.003 + max(soft.y, 0.002), inner.y)) * min(1.0, 0.006 / max(soft.y, 1e-4)) : 0.0;
            diffuseColor.rgb *= 1.0 - 0.75 * gap;
            float wet = 1.0 - smoothstep(0.0, min(0.16, 0.7 * (vBedSize.y - ${SUNK.toFixed(2)})), foot + 0.09 * (light - 1.0)); // splashed earth and algae
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.55, 0.55, 0.45), 0.7 * wet);
          }
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = photoBend(normal, -vViewPosition, bedX, bedY, bedPhoto.tilt * photoOn + bedWorn * 0.7);`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(1.0, bedPhoto.occlusion, photoOn);');
  };
  material.customProgramCacheKey = () => 'beds';
  return material;
}
