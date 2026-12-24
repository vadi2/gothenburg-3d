// Balusters: a whole length of railing is one flat piece whose upright bars are worked out per pixel, so hundreds of metres of
// railing cost a few triangles, and far away the bars melt into an even veil instead of flickering.
const STEP = 0.12, THICK = 0.028; // metres between bars, width of a bar

let material = null;
function barsMaterial(THREE) {
  if (material) return material;
  material = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('void main() {', 'attribute float along;\nvarying float vAlong;\nvoid main() {\nvAlong = along;');
    shader.fragmentShader = shader.fragmentShader.replace('void main() {', `varying float vAlong;
float barSum(float x) { return floor(x) * ${(THICK / STEP).toFixed(4)} + min(fract(x), ${(THICK / STEP).toFixed(4)}); }
void main() {`).replace('#include <color_fragment>', `#include <color_fragment>
float barAt = vAlong / ${STEP.toFixed(4)}, barWide = max(fwidth(barAt), 0.02);
diffuseColor.a *= clamp((barSum(barAt + 0.5 * barWide) - barSum(barAt - 0.5 * barWide)) / barWide, 0.0, 1.0);`);
  };
  material.customProgramCacheKey = () => 'landmark-bars';
  return material;
}

/** Mesh of the pieces collected by the sculptor's `bars`. */
export function barsMesh(THREE, { pos, nor, col, along }, base) {
  const g = new THREE.BufferGeometry(), set = (name, a, n) => g.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
  set('position', pos, 3); set('normal', nor, 3); set('color', col, 3); set('along', along, 1);
  g.computeBoundingSphere();
  const mesh = new THREE.Mesh(g, barsMaterial(THREE));
  mesh.name = 'Landmark railings'; mesh.position.y = base; mesh.renderOrder = 2; mesh.receiveShadow = true;
  return mesh;
}
