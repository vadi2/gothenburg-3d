// The numbers of a material: what three.js does before each draw (its WebGLMaterials), and their way into a uniform buffer.

/** Copies the properties of three's own materials into their uniforms. ShaderMaterials keep their own. */
export function refresh(uniforms, m, scene) {
  if (m.isShaderMaterial) return;
  const u = uniforms, set = (k, v) => { if (u[k]) u[k].value = v; }, copy = (k, v) => { if (u[k] && v) { if (u[k].value?.copy) u[k].value.copy(v); else u[k].value = v.clone(); } };
  const map = (k) => {
    const t = m[k]; if (!t) return;
    set(k, t);
    const to = u[`${k}Transform`];
    if (to) { if (t.matrixAutoUpdate) t.updateMatrix(); to.value.copy(t.matrix); }
  };
  set('opacity', m.opacity); copy('diffuse', m.color); set('alphaTest', m.alphaTest);
  if (m.emissive && u.emissive) u.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity);
  for (const k of ['map', 'alphaMap', 'bumpMap', 'normalMap', 'emissiveMap', 'specularMap', 'aoMap', 'lightMap', 'roughnessMap', 'metalnessMap', 'displacementMap']) map(k);
  const turn = m.side === 1 ? -1 : 1; // the back
  if (m.bumpMap) set('bumpScale', m.bumpScale * turn);
  if (m.normalMap && u.normalScale) u.normalScale.value.copy(m.normalScale).multiplyScalar(turn);
  if (m.displacementMap) { set('displacementScale', m.displacementScale); set('displacementBias', m.displacementBias); }
  if (m.aoMap) set('aoMapIntensity', m.aoMapIntensity);
  if (m.lightMap) set('lightMapIntensity', m.lightMapIntensity);
  if (m.isMeshStandardMaterial) { set('roughness', m.roughness); set('metalness', m.metalness); set('envMapIntensity', m.envMapIntensity); }
  if (m.isMeshPhysicalMaterial) for (const k of ['ior', 'clearcoat', 'clearcoatRoughness', 'transmission', 'thickness', 'specularIntensity', 'sheen', 'sheenRoughness', 'iridescence']) set(k, m[k]);
  if (m.isMeshPhongMaterial) { copy('specular', m.specular); set('shininess', Math.max(m.shininess, 1e-4)); }
  if (m.isPointsMaterial) { set('size', m.size); if (m.map && u.uvTransform) { m.map.updateMatrix(); u.uvTransform.value.copy(m.map.matrix); } }
  const { fog } = scene;
  if (m.fog && fog && u.fogColor) { u.fogColor.value.copy(fog.color); set('fogNear', fog.near); set('fogFar', fog.far); set('fogDensity', fog.density); }
}

const numbers = (v, to, at) => { // a value of three's into floats; returns nothing
  if (typeof v === 'number') to[at] = v;
  else if (typeof v === 'boolean') to[at] = +v;
  else if (v.isColor) { to[at] = v.r; to[at + 1] = v.g; to[at + 2] = v.b; }
  else if (v.x !== undefined) { to[at] = v.x; to[at + 1] = v.y; if (v.z !== undefined) to[at + 2] = v.z; if (v.w !== undefined) to[at + 3] = v.w; }
  else for (let i = 0; i < v.length; i++) to[at + i] = v[i];
};
const WIDTH = { float: 1, int: 1, uint: 1, bool: 1, vec2: 2, vec3: 3, vec4: 4, ivec2: 2, ivec3: 3, ivec4: 4, mat2: 4, mat3: 9, mat4: 16 };

/** list: [{ name, type, offset, count, stride }] as to-wgsl.js gives it. Returns pack(uniforms) that fills `data` (an ArrayBuffer) and says whether something changed. */
export function packer(list, size) {
  const data = new ArrayBuffer(Math.max(16, size)), next = new Float32Array(data), whole = new Int32Array(data), was = new Int32Array(whole.length).fill(0x7fc00000);
  const one = (type, v, at) => {
    if (v === undefined || v === null) return;
    if (type === 'mat3') { const e = v.elements ?? v; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) next[at + 4 * c + r] = e[3 * c + r]; }
    else if (type === 'mat4') next.set(v.elements ?? v, at);
    else if (type === 'int' || type === 'uint' || type === 'bool') whole[at] = +v;
    else if (type.startsWith('ivec')) { whole[at] = v.x ?? v[0]; whole[at + 1] = v.y ?? v[1]; if (type > 'ivec2') whole[at + 2] = v.z ?? v[2]; }
    else numbers(v, next, at);
  };
  return {
    data,
    pack(uniforms) {
      for (const { name, type, offset, count, stride } of list) {
        const v = uniforms[name]?.value;
        if (v === undefined || v === null) continue;
        const n = WIDTH[type];
        if (count < 2 && !(Array.isArray(v) && (n === 1 || typeof v[0] !== 'number'))) { one(type, v, offset / 4); continue; }
        const flat = typeof v[0] === 'number' && n > 1; // [x, y, z, x, y, z, ...] or a list of vectors
        for (let i = 0; i < count; i++) one(type, flat ? v.slice(i * n, i * n + n) : v[i], (offset + i * stride) / 4);
      }
      let changed = false;
      for (let i = 0; i < whole.length; i++) if (whole[i] !== was[i]) { was[i] = whole[i]; changed = true; }
      return changed;
    },
  };
}
