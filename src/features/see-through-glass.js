// Clear glass in front of rooms that are really modelled: one see-through sheet per building. The sky lies in the glass, stronger the more
// sideways you look; after dark the lamps inside make it glow a little. The buildings themselves: features/landmarks/.
import { CULTURE_MUSEUM, HALL_PANES, HALL_ROOF } from '../landmarks/culture-museum-plan.js';
import { LISEBERG_BRIDGE, PANES as BRIDGE_PANES } from '../landmarks/liseberg-bridge-plan.js';
import { PALM_HOUSE, PANES } from '../landmarks/palm-house-plan.js';

// tint = share of sky in a pane seen straight on, dark = the same at night; colour = of the glass; glow = colour of the light inside after dark
const SITES = [
  { name: 'Världskulturmuseet, glass', at: CULTURE_MUSEUM, panes: HALL_PANES, roof: HALL_ROOF, tint: 0.3, dark: 0.3, colour: [0.62, 0.83, 0.86], glow: [0.24, 0.36, 0.37] },
  { name: 'Palmhuset, glass', at: PALM_HOUSE, panes: PANES, tint: 0.13, dark: 0.2, colour: [1, 1, 1], glow: [0.5, 0.33, 0.15] },
  { name: 'Lisebergsbron, glass', at: LISEBERG_BRIDGE, panes: BRIDGE_PANES, tint: 0.4, dark: 0.3, colour: [0.3, 0.44, 0.38], glow: [0.42, 0.47, 0.37] },
];

export default {
  name: 'see-through-glass',
  order: 9.5, // like the houses themselves on the bare ground, before anything raises it
  async init(ctx) {
    const { THREE } = ctx, night = ctx.sky?.uniforms?.night ?? { value: 0 };
    for (const { name, at: { x, z, heading, door: [dx, dz] }, panes, roof, tint, dark, colour, glow } of SITES) {
      const rot = (heading * Math.PI) / 180, c = Math.cos(rot), s = Math.sin(rot), pos = [], nor = [];
      const face = (A, B, C, D, n) => { pos.push(...A, ...B, ...C, ...A, ...C, ...D); for (let i = 0; i < 6; i++) nor.push(...n); };
      for (const [ax, az, bx, bz, y0, y1] of panes) {
        const l = Math.hypot(bx - ax, bz - az), n = [-(bz - az) / l, 0, (bx - ax) / l], P = (u, w, y) => [u + n[0] * 0.005, y, w + n[2] * 0.005];
        face(P(ax, az, y0), P(bx, bz, y0), P(bx, bz, y1), P(ax, az, y1), n);
      }
      if (roof) { const [x0, x1, z0, z1, y] = roof; face([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0]); }
      const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      const mat = new THREE.MeshBasicMaterial({ name: 'see-through-glass', transparent: true, depthWrite: false, side: THREE.DoubleSide });
      mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, { uNight: night, uTint: { value: tint }, uDark: { value: dark }, uColour: { value: new THREE.Vector3(...colour) }, uGlow: { value: new THREE.Vector3(...glow) } });
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vToEye, vFace;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvToEye = -mvPosition.xyz; vFace = normalMatrix * normal;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight, uTint, uDark; uniform vec3 uColour, uGlow; varying vec3 vToEye, vFace;')
          .replace('#include <color_fragment>', `#include <color_fragment>
            float flat_ = 1.0 - abs(dot(normalize(vToEye), normalize(vFace)));
            diffuseColor.a = mix(uTint + 0.6 * pow(flat_, 3.0), uDark, uNight);
            diffuseColor.rgb = mix(diffuseColor.rgb * uColour, uGlow, uNight);`);
      };
      ctx.sky?.onChange?.((sky) => mat.color.setFromVector3(sky.uniforms.horizon.value).convertSRGBToLinear());
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = name;
      mesh.position.set(x, ctx.heightAt(x + dx * c + dz * s, z - dx * s + dz * c), z);
      mesh.rotation.y = rot;
      ctx.scene.add(mesh);
    }
  },
};
