// The clear panes of Palmhuset: one see-through sheet between the white posts, in front of the plants. The sky lies in the glass, stronger the
// more sideways you look; after dark the lamps inside make it glow a little. The house itself: landmarks/palm-house.js.
import { PALM_HOUSE, PANES } from '../landmarks/palm-house-plan.js';

export default {
  name: 'palm-house-glass',
  order: 9.5, // like the house itself on the bare ground, before anything raises it
  async init(ctx) {
    const { THREE } = ctx, { x, z, heading, door: [dx, dz] } = PALM_HOUSE, rot = (heading * Math.PI) / 180, c = Math.cos(rot), s = Math.sin(rot);
    const pos = [], nor = [];
    for (const [ax, az, bx, bz, y0, y1] of PANES) {
      const l = Math.hypot(bx - ax, bz - az), n = [-(bz - az) / l, 0, (bx - ax) / l], d = 0.005;
      const P = (u, w, y) => [u + n[0] * d, y, w + n[2] * d], A = P(ax, az, y0), B = P(bx, bz, y0), C = P(bx, bz, y1), D = P(ax, az, y1);
      pos.push(...A, ...B, ...C, ...A, ...C, ...D);
      for (let i = 0; i < 6; i++) nor.push(...n);
    }
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    const mat = new THREE.MeshBasicMaterial({ name: 'palm-house-glass', transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const night = ctx.sky?.uniforms?.night ?? { value: 0 };
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uNight = night;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vToEye, vFace;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvToEye = -mvPosition.xyz; vFace = normalMatrix * normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; varying vec3 vToEye, vFace;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float flat_ = 1.0 - abs(dot(normalize(vToEye), normalize(vFace)));
          diffuseColor.a = mix(0.13 + 0.62 * pow(flat_, 3.0), 0.2, uNight);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.33, 0.15), uNight);`);
    };
    ctx.sky?.onChange?.((sky) => mat.color.setFromVector3(sky.uniforms.horizon.value).convertSRGBToLinear());
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'Palmhuset, glass';
    mesh.position.set(x, ctx.heightAt(x + dx * c + dz * s, z - dx * s + dz * c), z);
    mesh.rotation.y = rot;
    ctx.scene.add(mesh);
  },
};
