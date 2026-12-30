// What the rays make of a mesh: which triangles belong together, what light they give off, and what a shader does to them that has to be done here.
// A part is { tag, keep(a, b, c, up), lift(v), dye: [times, add] or a function (geometry) -> (a, b, c) -> that, clear, glow(env, sum), when (the instances' variant), roof }.
import { nameOf } from '../roles.js';

const SKIP = /^(trees-|prams|suitcases|outskirts-near-hedges)/; // trees: casters/trees.js; prams, suitcases: too small; those hedges fade near the eye, where yards.js has plants instead
const SHEETS = /^(tree-bed|yard-soil)$/; // soil round trees and plants (terrain-tree-beds.js, yards/plants.js): shaders leave a ragged middle of flat plates. The whole plates kept the light from the ground that falls away under them
const night = (r, g, b) => (env) => [r * env.night, g * env.night, b * env.night];
const HOUSE_WINDOWS = night(0.045, 0.03, 0.016); // lit windows spread over the wall: about a fifth of it glass, a third of that lit
const glares = (m) => m.customProgramCacheKey?.().includes('|shining'); // furniture-fine.js: lamps, by a colour above 1

// What a shader makes of the colour of its material, on average, for the rays have only that: colour * times + add. Else a hedge is three times too bright and shade beside them full of
// (green) light. Measured: the drawn colour in the picture against that which rays from the camera find in the same places (docs/webgpu/casters.md).
// Ground by triangle: its colours are codes for its shader (features/street-surfaces.js, terrain.js), so what is drawn there is written down here.
const drawn = (r, g, b) => [[0, 0, 0], [r, g, b]];
const TURF = [[0.76, 0.74, 1.05]], STONE = drawn(0.19, 0.187, 0.181), GRAVEL = drawn(0.25, 0.225, 0.18); // the terrain's own colour is a lawn's everywhere; slabs and asphalt, or gravel on open land, lie where `paved` is above a half
const paving = ({ attributes: { paved } }) => paved && ((a, b, c) => (paved.getX(a) + paved.getX(b) + paved.getX(c) <= 1.5 ? TURF : paved.getY(a) + paved.getY(b) + paved.getY(c) > 1.5 ? GRAVEL : STONE));
const SETTS = [[0.44, 0.47, 0], [0, 0, 0.185]]; // squares and streets for walking; their blue says only which way the stones run
const CRUSHED = drawn(0.37, 0.335, 0.28), ASPHALT = drawn(0.172, 0.17, 0.159);
const PATHS = [drawn(0.2, 0.19, 0.135), drawn(0.28, 0.268, 0.245), drawn(0.28, 0.267, 0.246), ASPHALT, drawn(0.39, 0.29, 0.25), CRUSHED, CRUSHED, drawn(0.21, 0.2, 0.19), drawn(0.23, 0.172, 0.152), ASPHALT]; // by kind, see footpathColor in core/ribbons.js
const paths = ({ attributes: { color: c } }) => c && ((a) => (c.getX(a) > 0.44 ? SETTS : PATHS[Math.floor((c.getZ(a) - 0.2) / 0.03 + 0.01)]));
const LAWN = [[0.1, 0.1, 0.1], [0.125, 0.153, 0.047]], COURT = drawn(0.27, 0.238, 0.198), PINK = drawn(0.48, 0.365, 0.272), GREY = drawn(0.31, 0.285, 0.25), PARK = [[0.6, 0.56, 0.52]];
const parks = ({ attributes: { color: c } }) => c && ((a) => { // the same steps as for `landuse` in street-surfaces.js; the reds are in core/landuse-mesh.js
  const r = c.getX(a), g = c.getY(a), b = c.getZ(a);
  if (r > 0.75) return Math.abs(r - 0.95) < 0.02 ? PATHS[4] : r > 0.87 ? COURT : r > 0.84 ? ASPHALT : b > 0.3 ? PINK : GREY;
  if (r > 0.44) return b > 0.25 && r < 0.65 ? SETTS : undefined; // sand is drawn as it is
  return r < 0.3 && g > r ? LAWN : PARK;
});
const DYES = [ // the mesh's name | the material's | its cache key
  [/ground-true$/, paving],
  [/\|yard-plant\|/, [0.35, 0.34, 0.32]], [/\|yard-spray\|/, [0.75, 0.75, 0.7]], [/\|yard-wild\|/, [0.68, 0.72, 0.58]],
  [/^roads\|.*\|street-surface/, [0.06, 0.06, 0.06], [0.135, 0.137, 0.14]], // asphalt has its colour from a photo, almost whatever the street's is
  [/^paths\|.*\|street-surface/, paths], [/^landuse\|.*\|street-surface/, parks],
];
const AIRY = { 'potted-leaves': 0.82 }; // share of light that passes a card: together they stop as much as the clumps of a tree (trees.js). By the holes in their picture alone (0.72) these small crowns were black inside
const WALL = [[0.75, 0.75, 0.75]]; // its windows are in the shader only: 0.5 where there are many, 0.9 on a shed. Not for instances: balconies, doorsteps
const dyeOf = (o, m) => { const name = `${nameOf(o)}|${m.name}|${m.customProgramCacheKey?.() ?? ''}`; const [, ...dye] = DYES.find(([is]) => is.test(name)) ?? ['', [1, 1, 1]]; return typeof dye[0] === 'function' ? dye[0] : dye; };

/** null: not for the rays. people: 'built' | 'scanned'. */
export function describe(o, m) {
  const name = nameOf(o);
  if (SKIP.test(name) || SHEETS.test(m.name)) return null;
  const g = o.geometry, at = g.attributes;
  if (at.aJoint && at.aWho) return { people: 'scanned' };
  if (at.aAnim && at.aCol) return { people: 'built', riding: /cyclist/.test(name), seated: /wheel/.test(name) };
  let parts, variant = null;
  if (at.part && at.hub) { // traffic.js: lamps by the part's number
    const p = at.part, is = (n) => (a) => Math.round(p.getX(a)) === n;
    if (name.startsWith('parked')) parts = [{ tag: '' }];
    else parts = [
      { tag: '', keep: (a) => { const n = Math.round(p.getX(a)); return n !== 6 && n !== 2 && n !== 7; } },
      { tag: 'front', keep: is(6), glow: (env) => { const k = 0.5 + 1.1 * env.night; return [k, 0.95 * k, 0.85 * k]; } },
      { tag: 'rear', keep: is(2), glow: night(0.35, 0.012, 0.008) },
      { tag: 'lit', keep: is(7), glow: night(0.5, 0.42, 0.28) },
    ];
  } else if (at.far && at.glow && at.near) { // trams.js: the parts marked far fold away on a tram that is near
    const lamp = (env, sum) => sum.map((v) => v * 2 * (0.3 + env.night)), far = at.far, glow = at.glow;
    parts = ['', 'near'].flatMap((when) => {
      const there = (a) => when === '' || far.getX(a) < 0.5;
      return [{ tag: `${when}0`, when, keep: (a) => there(a) && glow.getX(a) <= 1.5 }, { tag: `${when}1`, when, keep: (a) => there(a) && glow.getX(a) > 1.5, glow: lamp }];
    });
    variant = (i) => (at.near.getX(i) > 0.5 ? 'near' : '');
  } else if (at.glow && at.kind) { // shops.js: lit panes and signs
    const glow = at.glow;
    parts = [{ tag: '', keep: (a) => glow.getX(a) <= 0.2 }, { tag: 'shop', keep: (a) => glow.getX(a) > 0.2, glow: (env, sum) => sum.map((v) => v * env.shopGlow * 0.8) }];
  } else if (at.rise) { // outskirts.js: the shader lifts the ridge by the house's depth, so the roof gets a matrix of its own
    const rise = at.rise, roof = (a, b, c) => rise.getX(a) !== 0 || rise.getX(b) !== 0 || rise.getX(c) !== 0;
    parts = [{ tag: 'walls', keep: (a, b, c) => !roof(a, b, c), glow: night(0.042, 0.026, 0.012) }, { tag: 'roof', keep: roof, lift: (v) => rise.getX(v), roof: true }];
  } else if (at.aWall || (at.aKind && at.normal?.itemSize === 4) || o.userData.house || o.parent?.userData.house) { // houses (buildings/wall-material.js); parent: of a tile or far version
    parts = [{ tag: 'wall', keep: (a, b, c, up) => up < 0.5, glow: HOUSE_WINDOWS, dye: m.customProgramCacheKey?.() === 'gothenburg-facade' && !o.isInstancedMesh ? WALL : undefined }, { tag: 'top', keep: (a, b, c, up) => up >= 0.5 }];
  } else if (at.aKind && at.aRide) { // cyclists/bike-model.js: what only some bikes have (basket, panniers, child seat) is left out
    parts = [{ tag: '', keep: (a) => at.aKind.getZ(a) < 0.5 }];
  } else if (m.vertexColors && glares(m)) {
    parts = [{ tag: '', keep: (a) => at.color.getX(a) <= 1.5 }, { tag: 'lamp', keep: (a) => at.color.getX(a) > 1.5, glow: night(1, 0.62, 0.28) }];
  } else if (name === 'nordstan-inside' || name === 'tunnel-inside') parts = [{ tag: '', glow: (env, sum) => sum.map((v) => v * 1.4) }]; // their lamps are painted into their colours, see glsl/kinds.js
  else parts = [{ tag: '', dye: dyeOf(o, m), clear: AIRY[m.name] }];
  for (const part of parts) if (!part.glow && m.emissive && !m.emissiveMap) part.glow = () => { const e = m.emissive, k = m.emissiveIntensity ?? 1; return [e.r * k, e.g * k, e.b * k]; };
  return { parts, variant };
}

/** The values the materials' shaders work with that change what glows: asks a material for its uniforms, as three.js would before compiling it. */
export function uniformsOf(m) {
  const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' };
  try { m.onBeforeCompile(shader, null); } catch { /* it wants more than we have */ }
  return shader.uniforms;
}
