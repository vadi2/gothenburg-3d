// The red lamps that warn aircraft of what stands high: at night a small round glow, seen from any distance.

/** tips: [[x, y, z], ...] in world metres. core: the colour that its middle turns to, in GLSL. */
export function redLamps(ctx, tips, name, core = 'vec3(1.0, 0.45, 0.3)') {
  const { THREE } = ctx, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(tips.flat(), 3));
  const mat = new THREE.PointsMaterial({ color: '#ff2a14', size: 9, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', `#include <fog_vertex>
      gl_PointSize = max(4.0, size / (1.0 + max(0.0, -mvPosition.z) / 900.0));`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float r = length(gl_PointCoord - 0.5) * 2.0, core = smoothstep(0.55, 0.2, r);
      diffuseColor.rgb = mix(diffuseColor.rgb, ${core}, core * 0.5);
      diffuseColor.a *= max(core, 0.5 * max(0.0, 1.0 - r));`);
  };
  mat.customProgramCacheKey = () => `red-lamps ${core}`;
  const lamps = new THREE.Points(g, mat);
  lamps.name = name;
  lamps.visible = false;
  ctx.onUpdate(() => { const night = ctx.sky?.night ?? 0; lamps.visible = night > 0.3; mat.opacity = Math.min(1, (night - 0.3) * 2.5); });
  return lamps;
}
