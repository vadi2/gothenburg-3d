// Water in the air: every drop flies its own path under gravity and is drawn as the short streak a camera would see. The graphics card
// moves them, so a fountain is one draw call and costs the processor nothing.
const G = 9.81;
const SHUTTER = 0.02; // s a drop moves while it is seen: the length of its streak
const FAR = 320; // m from the camera where the water has faded out; it starts to at half of this

export const hash = (a, b) => Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;
/** One of a list, by chance, the same one every time for the same a and b. */
export const pick = (list, a, b) => list[Math.floor(hash(a, b) * list.length)];

/** A point `r` m from the middle at height `y`, in the direction `a`. */
export const around = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];

/** Speed and time of water thrown from `a` that comes down at `b`, its top `rise` m above the higher of the two. */
export function thrown(a, b, rise) {
  const top = Math.max(a[1], b[1]) + rise, up = Math.sqrt(2 * G * (top - a[1])), life = up / G + Math.sqrt((2 * (top - b[1])) / G);
  return { from: a, speed: [(b[0] - a[0]) / life, up, (b[2] - a[2]) / life], life, floor: b[1] };
}
/** The same for water that hits `b` on its way after `life` s. */
export const shot = (a, b, life) => ({ from: a, speed: [(b[0] - a[0]) / life, (b[1] - a[1]) / life + (G * life) / 2, (b[2] - a[2]) / life], life });

/** Seconds from height `y`, thrown up at `up` m/s, until it falls through `floor`. */
const until = (y, up, floor) => (up + Math.sqrt(up * up + 2 * G * Math.max(0, y - floor))) / G;

/** Drops in the air: a stream that frays on its way (`jet`), one that falls until it is at height `floor` (`drop`), one thrown from a to b (`toss`),
 * or a crown of little ones where a stream hits the water (`splash`). */
export class Drops {
  list = [];
  add(from, speed, life, wide) { this.list.push(...from, hash(this.list.length, 1), ...speed, life, wide, hash(this.list.length, 2)); }
  /** @param n drops in the air  @param wide m  @param fray share of the speed by which drops differ */
  jet({ from, speed, life, floor }, n, wide, fray) {
    const fast = Math.hypot(...speed);
    for (let i = 0; i < n; i++) {
      const at = this.list.length, off = (k) => (hash(at, k) + hash(at, k + 9) - 1) * fast * fray;
      const up = speed[1] + off(4);
      this.add(from, [speed[0] + off(3), up, speed[2] + off(5)], floor === undefined ? life : until(from[1], up, floor), wide * (0.6 + 0.8 * hash(at, 6)));
    }
  }
  toss(a, b, rise, wide) { const { from, speed, life } = thrown(a, b, rise); this.add(from, speed, life, wide); }
  splash([x, y, z], n, reach, high) {
    for (let i = 0; i < n; i++) {
      const at = this.list.length, a = 6.2832 * hash(at, 3), r = reach * (0.2 + 0.8 * hash(at, 4));
      this.toss([x + 0.1 * Math.sin(a), y, z + 0.1 * Math.cos(a)], [x + r * Math.sin(a), y, z + r * Math.cos(a)], high * (0.15 + 0.85 * hash(at, 5)), 0.005 + 0.008 * hash(at, 6));
    }
  }
  drop(from, speed, floor, wide) {
    this.add(from, speed, until(from[1], speed[1], floor), wide);
  }
}

/** The mesh for `drops`, in the same place as `site`. `sky.uniforms`: time, night, horizon. `colour`: GLSL for the lamps
 * under it at night, for each drop, perhaps from where it starts (`aFrom`); `colours`: the functions that needs. */
export function waterMesh(ctx, drops, site, { colour = 'vec3(0.45, 0.6, 0.52)', colours = '' } = {}) {
  const { THREE, sky } = ctx, data = new THREE.InstancedInterleavedBuffer(new Float32Array(drops.list), 10);
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); // across, along
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aFrom', new THREE.InterleavedBufferAttribute(data, 4, 0));
  g.setAttribute('aGo', new THREE.InterleavedBufferAttribute(data, 4, 4));
  g.setAttribute('aLook', new THREE.InterleavedBufferAttribute(data, 2, 8));
  g.instanceCount = data.count;
  let reach = 0; // how far from the middle the drops start and land
  for (let i = 0; i < drops.list.length; i += 10) for (const t of [0, drops.list[i + 7]]) reach = Math.max(reach, Math.hypot(drops.list[i] + drops.list[i + 4] * t, drops.list[i + 2] + drops.list[i + 6] * t));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 4, 0), Math.max(10, Math.hypot(reach, 4) + 1));
  const { time, night, horizon } = sky.uniforms;
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { time, night, horizon, high: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      attribute vec4 aFrom, aGo; attribute vec2 aLook;
      uniform float time, high; varying vec4 vC; varying vec3 vLit;
      ${colours}
      void main() {
        float t = fract(time / aGo.w + aFrom.w) * aGo.w, back = max(t - ${SHUTTER}, 0.0);
        vec4 head = modelViewMatrix * vec4(aFrom.xyz + aGo.xyz * t - vec3(0.0, ${G / 2} * t * t, 0.0), 1.0);
        vec4 tail = modelViewMatrix * vec4(aFrom.xyz + aGo.xyz * back - vec3(0.0, ${G / 2} * back * back, 0.0), 1.0);
        vec2 along = head.xy / head.z - tail.xy / tail.z; // on the screen
        along = dot(along, along) > 1e-12 ? -normalize(along) : vec2(0.0, 1.0);
        vec4 p = mix(tail, head, position.y);
        float pixel = -2.0 * p.z / (projectionMatrix[1][1] * high), wide = max(aLook.x, pixel); // never thinner than a pixel, fainter instead
        p.xy += 0.5 * wide * (vec2(-along.y, along.x) * position.x + along * (position.y * 2.0 - 1.0));
        vC = vec4(position.x, aLook.x / wide * smoothstep(${FAR}.0, ${FAR / 2}.0, -p.z), aLook.y, position.y * 2.0 - 1.0);
        vLit = ${colour};
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: /* glsl */`
      uniform float night; uniform vec3 horizon; varying vec4 vC; varying vec3 vLit;
      void main() {
        float end = vC.w * vC.w, round = 1.0 - vC.x * vC.x - end * end, glint = 0.55 + 0.75 * vC.z * vC.z;
        vec3 day = 0.4 + 0.6 * horizon;
        gl_FragColor = vec4(mix(day, vLit, night) * glint, vC.y * sqrt(max(round, 0.0)) * 0.85);
      }`,
  }));
  mesh.name = `${site.name}, water`;
  mesh.position.copy(site.position); mesh.rotation.copy(site.rotation);
  mesh.raycast = () => {};
  const size = new THREE.Vector2(), middle = site.position;
  ctx.onUpdate(() => {
    mesh.visible = ctx.camera.position.distanceTo(middle) < FAR;
    if (mesh.visible) mesh.material.uniforms.high.value = ctx.renderer.getDrawingBufferSize(size).y;
  });
  return mesh;
}
