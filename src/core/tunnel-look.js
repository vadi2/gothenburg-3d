// The inside of a road or railway tunnel (T26), for the one mesh that tunnel-mouths.js builds: photographed asphalt, ballast and concrete, pale
// wall panels with joints, soot that is worst near the road, and the light of the lamps, which stand `lamp` metres apart.
// The mesh carries its own light in its vertex colours. Each corner also has `skin`: metres from the mouth, metres across, metres above the road, kind.
export const SKIN = { plain: 0, road: 1, wall: 2, panel: 3, bed: 4, ceiling: 5, paint: 6 }; // paint: takes the light, but has no photo

export function tunnelLook(ctx, material, lamp) {
  const photo = ctx.materials.use(['asphalt-worn', 'concrete', 'ballast'], { pick: 'inside' });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 skin; varying vec4 vSkin;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkin = skin;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vSkin;\n${photo.glsl}
        float fallOff(float x) { x = 1.0 / (1.0 + x * x); return x * x; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        int kind = int(vSkin.w + 0.5);
        bool upright = kind == ${SKIN.wall} || kind == ${SKIN.panel};
        vec2 at = upright ? vSkin.xz : vSkin.xy, atX = dFdx(at), atY = dFdy(at);
        if (kind > 0 && photoOn > 0.0) {
          vec3 tone = vec3(1.0);
          if (kind != ${SKIN.paint}) {
            bool poured = upright || kind == ${SKIN.ceiling};
            float panel = kind == ${SKIN.panel} ? 1.0 : 0.0;
            vec2 size = vec2(3.0, panel > 0.5 ? 1.125 : 40.0), grid = (at - vec2(0.0, panel > 0.5 ? 0.85 : -20.0)) / size, cell = floor(grid);
            float luck = fract(sin(dot(cell, vec2(12.99, 78.23)) + 0.7) * 43758.5);
            Photo p;
            if (poured) p = insideFixed(1, at + luck * vec2(7.3, 5.9), atX, atY); // each panel and each 3 m of concrete is another piece of the photo: one read, no repeat
            else p = insidePick(kind == ${SKIN.road} ? 0 : 2, at, atX, atY);
            tone = mix(p.tint, vec3(1.0), 0.75 * panel) * (1.0 + (1.0 - 0.8 * panel) * dot(p.tilt, vec2(0.3, 0.8))) * p.occlusion; // the light comes from above
            if (upright) {
              float soot = exp(-1.1 * vSkin.z) * (0.75 + 0.5 * p.tint.g);
              tone *= mix(vec3(1.0), vec3(0.42, 0.4, 0.37), min(soot, 1.0));
            }
            if (poured) { // the joints
              vec2 wide = 0.009 / size, blur = (abs(atX) + abs(atY)) / size;
              vec2 off = abs(fract(grid + 0.5) - 0.5), line = clamp((wide - off) / max(blur, 1e-5) + 0.5, 0.0, 1.0) * min(vec2(1.0), 2.0 * wide / max(blur, 1e-5));
              tone *= (1.0 - 0.6 * max(line.x, line.y)) * (0.95 + 0.1 * luck); // no two quite alike
            }
          }
          // Two rows of lamps near the ceiling. How far below them, and how much more light than halfway between two?
          float below = kind == ${SKIN.ceiling} ? 3.0 : upright ? length(vec2(2.2, 4.7 - vSkin.z)) : 4.7;
          float along = abs(fract(vSkin.x / ${lamp.toFixed(1)} + 0.5) - 0.5) * ${lamp.toFixed(1)};
          tone *= mix(1.0, (fallOff(along / below) + fallOff((${lamp.toFixed(1)} - along) / below)) * ${lamp.toFixed(1)} / (1.571 * below), 0.65);
          diffuseColor.rgb *= mix(vec3(1.0), tone, photoOn);
        }`);
  };
  material.customProgramCacheKey = () => 'tunnel-inside';
  return material;
}
