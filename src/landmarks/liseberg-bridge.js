// Lisebergsbron, the covered footbridge over Örgrytevägen: a level tube of green glass in a grey steel lattice under a flat pale roof, carried by
// two square posts that rise past the roof beside the road. Measures and sources: liseberg-bridge-plan.js. Guesses: the stair and lift tower at
// the park (only its roofs are known, from the air) and the glass head that leads down into the gallery.
import { paint } from '../core/landmark-kit.js';
import { BAY, EAVE, FLOOR, FROM, HALF, JOINT, LEGS, LISEBERG_BRIDGE as SITE, POST, TO, TOP, UNDER, local, out, rot, world } from './liseberg-bridge-plan.js';

const flat = (hex) => paint(hex, 0);
const STEEL = flat('#6f7b7a'), CHORD = flat('#87918f'), POSTS = flat('#79757c'), CAP = flat('#5b6163'), ROOF = flat('#cfd0cb'), SEAM = flat('#b3b5b0'), DARK = flat('#43494a');
const CARPET = flat('#6a6d69'), BELLY = flat('#8a918f'), CEILING = flat('#b9bdb8'), PLASTER = paint('#c9c6bd', 'ochre'), LID = paint('#c4c4be', 'roofing'), LINK = paint('#8d9294', 'roofing'), GLASS = paint('#5d7f79', 'paneLit');

// World corners.
const HEAD = [[1468.4, 1067.8], [1476.1, 1063.7], [1475.4, 1058.9], [1467.3, 1059.4]].map(local);                   // on the end of the gallery
const TOWERS = [[[1474.2, 1126], [1476.8, 1124.8], [1479.4, 1131.4], [1476.6, 1132.8]], [[1481.6, 1122.4], [1484.2, 1120.8], [1487.4, 1127.2], [1484.6, 1128.6]]].map((r) => r.map(local));
const BETWEEN = [[1476.8, 1124.4], [1481.7, 1122.6], [1484.4, 1128.6], [1479.3, 1131.3]].map(local);

const LOW = UNDER + 0.17, HIGH = EAVE + 0.1; // the middles of the lower and the upper chord
const square = (x, z, r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];

/** Window bars on the glass of a ring: uprights, and rails at each storey. */
function bars(p, ring, y0, y1) {
  p.grow(ring, 0.03).forEach(([x, z], i, all) => {
    const [u, w] = all[(i + 1) % all.length], n = Math.max(1, Math.round(Math.hypot(u - x, w - z) / 1.3));
    for (let k = 0; k < n; k++) { const a = x + ((u - x) * k) / n, b = z + ((w - z) * k) / n; p.limb([a, y0, b], [a, y1, b], 0.05, 0.05, STEEL, 4); }
    for (let y = y0 + 2.6; y < y1 - 0.5; y += 3.2) for (const h of [0, 0.5]) p.limb([x, y + h, z], [u, y + h, w], 0.05, 0.05, STEEL, 4);
  });
}

function build(p) {
  const j0 = JOINT - 0.06, j1 = JOINT + 0.06; // the two ends at the joint
  for (const [a, b] of [[FROM, j0], [j1, TO]]) {
    p.block(a, b, UNDER + 0.1, FLOOR - 0.02, -HALF + 0.12, HALF - 0.12, BELLY);
    p.block(a, b, FLOOR - 0.02, FLOOR, -HALF + 0.22, HALF - 0.22, CARPET);
    p.block(a, b, EAVE, TOP - 0.05, -HALF + 0.12, HALF - 0.12, CEILING);
    p.block(a, b, TOP - 0.05, TOP, -HALF - 0.05, HALF + 0.05, ROOF);
    for (let x = a + 1; x < b - 0.3; x += 1) p.block(x - 0.02, x + 0.02, TOP, TOP + 0.03, -HALF - 0.05, HALF + 0.05, SEAM); // standing seams
  }
  for (const [y0, y1] of [[UNDER + 0.15, FLOOR], [EAVE, TOP - 0.1]]) p.block(j0, j1, y0, y1, -HALF + 0.15, HALF - 0.15, DARK);
  p.block(36.4, 37.2, TOP, TOP + 0.3, -0.3, 0.5, DARK); // a hatch
  for (const z of [-HALF, HALF]) {
    for (const y of [LOW, HIGH]) p.limb([FROM, y, z], [TO, y, z], 0.17, 0.17, CHORD, 8);
    p.limb([FROM, FLOOR + 1.05, z * 0.86], [TO, FLOOR + 1.05, z * 0.86], 0.03, 0.03, STEEL, 4); // the handrail inside
    // The bars meet at the top beside the posts.
    for (let k = Math.ceil((FROM - POST) / BAY); POST + k * BAY <= TO; k++) {
      const x = POST + k * BAY, [from, to] = k % 2 ? [LOW, HIGH] : [HIGH, LOW];
      p.block(x - 0.06, x + 0.06, LOW, HIGH, z - 0.06, z + 0.06, STEEL);
      if (x + BAY <= TO) p.limb([x, from, z], [x + BAY, to, z], 0.075, 0.075, STEEL, 6);
    }
    for (const [x, r, top] of LEGS) {
      const w = Math.sign(z) * out(r);
      p.block(x - r, x + r, p.ground(x, w) - 0.4, top, w - r, w + r, POSTS);
      if (top > TOP) p.block(x - r - 0.09, x + r + 0.09, top, top + 0.07, w - r - 0.09, w + r + 0.09, CAP);
    }
  }
  for (const [x, r] of LEGS) p.block(x - 0.16, x + 0.16, UNDER - 0.32, UNDER + 0.1, -out(r), out(r), POSTS); // the beam it lies on

  const foot = (ring) => Math.min(...ring.map((v) => p.ground(...v))) - 0.4;
  p.prism(HEAD, UNDER - 0.6, EAVE + 0.1, GLASS, LID);
  p.prism(p.grow(HEAD, 0.12), EAVE + 0.1, TOP, CHORD, ROOF);
  p.prism(BETWEEN, foot(BETWEEN), EAVE - 0.1, GLASS, LINK);
  bars(p, HEAD, UNDER - 0.6, EAVE + 0.1); bars(p, BETWEEN, foot(BETWEEN), EAVE - 0.1);
  for (const ring of TOWERS) { p.prism(ring, foot(ring), TOP + 0.5, PLASTER, LID); p.prism(p.grow(ring, 0.1), TOP + 0.38, TOP + 0.62, CHORD, LID); }
}

/** site: of createSites(). */
export function addLisebergBridge(ctx, site) {
  const outline = [[FROM, -HALF], [TO, -HALF], [TO, HALF], [FROM, HALF]];
  const flatWorld = (ring) => Float64Array.from(ring.flatMap((v) => world(...v)));
  site('Lisebergsbron', SITE.x, SITE.z, rot, flatWorld(outline), build, () => ctx.heightAt(...world(...SITE.door)));
  for (const ring of [...TOWERS, BETWEEN, ...LEGS.flatMap(([x, r]) => [-1, 1].map((s) => square(x, s * out(r), r)))]) ctx.addCollider(flatWorld(ring), 'landmark');
  (ctx.treeWalls ??= []).push({ r: [outline.flatMap((v) => { const [x, z] = world(...v); return [x * 10, -z * 10]; })], h: 110 }); // trees.js: no crown grows through it
}
