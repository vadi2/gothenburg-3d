// Three seated figures on steel masts at Drottningtorget, before the old post office: pale yellow by day, and lit from within at night, each in a colour that changes
// slowly. The feet of the masts: their shadows in the city's aerial photos of 2019 to 2025. Height (12 m), plates and colours: the city's art map
// (docs/reference/centre-artworks.md). The figures are our own, not Jaume Plensa's of 2012: pipeline/statues/dreamers.mjs.
import { paint } from '../../core/landmark-kit.js';

const MASTS = [[423.4, -96], [422.9, -93], [426.1, -90.2]], ORIGIN = MASTS[1], PLATE = 10.3, HALF = 0.76, THICK = 0.055;
const local = (i) => [MASTS[i][0] - ORIGIN[0], MASTS[i][1] - ORIGIN[1]], TURN = [2.75, -1.15, 1.2]; // where each looks: the station, the square, the moat
const STEEL = paint('#a9adae', 'steel'), SHOE = paint('#8b9092', 'steel');
/** [name in statues.bin, how much larger than life]. */
const FIGURES = [['dreamerCurled', 2], ['dreamerSky', 1.85], ['dreamerKneeling', 1.8]];

function buildMasts(THREE, p) {
  MASTS.forEach((_, i) => {
    const [x, z] = local(i), y = p.ground(x, z), turn = new THREE.Matrix4().makeRotationY(TURN[i]);
    p.limb([x, y - 0.2, z], [x, PLATE - THICK, z], 0.155, 0.155, STEEL, 24);
    p.cyl(0.24, 0.24, 0.02, 24, SHOE, x, y + 0.01, z);
    p.add(new THREE.BoxGeometry(2 * HALF, THICK, 2 * HALF), STEEL, turn.clone().setPosition(x, PLATE - THICK / 2, z));
  });
}

/** Fibreglass that glows: brighter where it faces the eye, so that arms and knees stay readable. `phase`: where in the round of colours it starts. */
function glowing(THREE, uniforms, phase) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { lampsOn: uniforms.lamps, clock: uniforms.time, phase: { value: phase } });
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform float lampsOn, clock, phase;\nvoid main() {')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 hue = 0.5 + 0.5 * cos(6.2832 * (clock / 75.0 + phase + vec3(0.0, 0.33, 0.67)));
        float facing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
        totalEmissiveRadiance += lampsOn * mix(vec3(0.03), vec3(1.0), hue * hue) * (0.22 + 0.78 * facing * facing);`);
  };
  return m;
}

/** `sites`: what createSites() returned, without floodlights. Returns [name, mesh maker] for what is baked: call the result with the figures and statue(). */
export function addDreamers(ctx, { site, solid }) {
  const { THREE } = ctx, rings = MASTS.map(([x, z]) => solid(x, z, 0.17, 8));
  const group = site('Drottningtorget, dreamers', ...ORIGIN, 0, rings[1], (p) => buildMasts(THREE, p));
  return (figures, statue) => FIGURES.forEach(([name, k], i) => {
    const [x, z] = local(i);
    group.add(statue(THREE, glowing(THREE, ctx.sky.uniforms, i / 3 + 0.08), figures[name], [{ x, z, y: PLATE, yaw: TURN[i], k }], '#c2b87c', 0, '#a0965e'));
  });
}
