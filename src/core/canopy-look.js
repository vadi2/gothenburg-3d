// The surfaces of open roofs (T26), for one merged mesh: painted steel, weathered timber and roofing felt, each from a photo. Until the photos are
// there, and far away, only the drawn parts: joists, corrugation, joints, dirt.
// Every corner carries `look`: two lengths in m, and what it is, from the list below, plus a random fraction.
export const LOOK = {
  sheet: 1,   // corrugated steel seen from below: across the joists, along them
  steel: 2,   // posts, beams, frames: across from the middle, metres above the foot (or along)
  fascia: 3,  // the steel edge of the roof: along it, metres below the upper edge
  timber: 4,  // one board, post or beam: across from its middle, along it
  felt: 5,    // the roof from above, in strips of 1 m
  boards: 6,  // a timber ceiling: across the joists, along them
  milk: 7,    // a bent sheet of plastic that lets the light through: along the roof, across from its middle
};

const PHOTOS = ['sheet-metal', 'timber', 'asphalt-new'];

export function canopyLook(ctx, material) {
  const photo = ctx.materials.use(PHOTOS, { pick: 'canopy', grain: false });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 look; varying vec2 vLook; flat varying vec2 vLookKind;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLook = look.xy; vLookKind = vec2(floor(look.z), fract(look.z));');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${photo.glsl}\nvarying vec2 vLook; flat varying vec2 vLookKind;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        Photo roofing = PHOTO_NONE;
        vec2 lookX = dFdx(vLook), lookY = dFdy(vLook), wide = abs(lookX) + abs(lookY); // wide: metres to a pixel
        {
          int kind = int(vLookKind.x + 0.5);
          float luck = vLookKind.y;
          vec2 at = vLook, px = lookX, py = lookY;
          int which = 0;
          float strength = 0.8;
          if (kind == ${LOOK.timber}) { which = 1; at = vec2(0.15 + 0.3 * floor(luck * 4.999) + at.x, at.y + luck * 7.3); strength = 1.0; } // cut from inside one board of the photo
          else if (kind == ${LOOK.boards}) { which = 1; at = at.yx * 2.0; px = px.yx * 2.0; py = py.yx * 2.0; strength = 1.0; } // boards of 0.15 m
          else if (kind == ${LOOK.felt}) { which = 2; strength = 1.0; }
          else if (kind == ${LOOK.steel}) at = vec2(0.8 + luck * 0.7 + at.x, at.y + luck * 9.0), strength = 0.45; // between the seams of the photo
          else if (kind == ${LOOK.milk}) strength = 0.12;
          else at += luck * 7.0;
          if (photoOn > 0.0) roofing = canopyFixed(which, at, px, py);
          float light = dot(roofing.tint, vec3(0.333));
          diffuseColor.rgb *= mix(vec3(1.0), which == 1 ? roofing.tint : vec3(light), strength * photoOn);
          if (kind == ${LOOK.sheet} || kind == ${LOOK.boards}) {
            float joist = abs(fract(vLook.x / 2.4 + 0.5) - 0.5) * 2.4;
            float wave = kind == ${LOOK.sheet} ? cos(vLook.x * 6.2832 / 0.18) * (1.0 - smoothstep(0.03, 0.09, wide.x)) : 0.0;
            float beam = 1.0 - smoothstep(0.06, 0.06 + max(wide.x, 0.004), joist), shade = 1.0 - smoothstep(0.06, 0.3, joist);
            diffuseColor.rgb *= mix((0.8 + 0.16 * wave) * (1.0 - 0.3 * shade), 0.42, beam);
          } else if (kind == ${LOOK.steel}) {
            float dirt = 1.0 - smoothstep(0.2, 0.75, vLook.y + 0.5 * (light - 1.0)); // splashed up from the ground, which is at 0.2
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.1, 0.09, 0.075), 0.45 * dirt);
          } else if (kind == ${LOOK.fascia}) {
            float lip = 1.0 - smoothstep(0.035, 0.035 + max(wide.y, 0.003), vLook.y), under = 1.0 - smoothstep(0.0, 0.012 + wide.y, abs(vLook.y - 0.045)); // folded over the upper edge
            float joint = 1.0 - smoothstep(0.002, 0.004 + wide.x, abs(fract(vLook.x / 2.0) - 0.5) * 2.0);
            float runs = smoothstep(0.55, 1.0, 0.5 + 0.25 * (sin(vLook.x * 5.1 + 40.0 * luck) + sin(vLook.x * 12.7 + 2.0 * sin(vLook.x * 3.1)))) * smoothstep(0.02, 0.2, vLook.y);
            diffuseColor.rgb *= (1.0 + 0.25 * lip) * (1.0 - 0.45 * under * min(1.0, 0.02 / max(wide.y, 1e-4))) * (1.0 - 0.5 * joint * min(1.0, 0.01 / max(wide.x, 1e-4))) * (1.0 - 0.28 * runs);
          } else if (kind == ${LOOK.milk}) { // grey dirt gathers towards the eaves and in streaks down the bend
            float low = smoothstep(0.5, 1.25, abs(vLook.y)), streak = 0.5 + 0.25 * (sin(vLook.x * 4.3) + sin(vLook.x * 11.9 + 2.0 * sin(vLook.x * 1.7)));
            diffuseColor.rgb *= 1.0 - (0.12 + 0.3 * streak) * low - 0.1 * streak;
          } else if (kind == ${LOOK.felt}) {
            float strip = fract(vLook.y), lap = 1.0 - smoothstep(0.008, 0.02 + wide.y, min(strip, 1.0 - strip));
            diffuseColor.rgb *= (0.92 + 0.16 * fract(sin(floor(vLook.y) * 12.99 + luck * 40.0) * 437.5)) * (1.0 - 0.3 * lap * min(1.0, 0.03 / max(wide.y, 1e-4)));
          }
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (vLookKind.x > 0.5) {
          bool turned = vLookKind.x > ${LOOK.boards - 0.5} && vLookKind.x < ${LOOK.boards + 0.5};
          normal = photoBend(normal, -vViewPosition, turned ? lookX.yx : lookX, turned ? lookY.yx : lookY, roofing.tilt * (vLookKind.x > ${LOOK.milk - 0.5} ? 0.0 : photoOn));
        }`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        reflectedLight.indirectDiffuse *= mix(1.0, roofing.occlusion, photoOn);
        if (vLookKind.x > ${LOOK.milk - 0.5} && dot(normal, vViewPosition) < 0.0) reflectedLight.indirectDiffuse *= 1.45; // from below: the light that comes through`);
  };
  material.customProgramCacheKey = () => 'canopy look';
  return material;
}
