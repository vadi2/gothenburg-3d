// The awning over a shopfront of its own (those over single windows, of old houses and clad fronts: awning() in house.js). Most real ones are plain and
// faded, some striped; on a street some are out, some half out and some wound in.
import { STRIPES } from './atlas.js';

const CLOTH = 1, METAL = 4; // surfaces, as in shops.js
const PALE = '#ddd6c6', DUST = '#8d8778';
const PLAIN = ['#205046', '#5e2529', '#26282a', '#2c3a50', '#77705f', '#a39a85', '#7a4a35']; // green, burgundy, black, navy, linen, cream, rust

/** Over the whole front, `hw` to either side, from `root` metres off the wall. Returns its lower edge, { y, d }, or null when it is wound in. */
export function frontAwning(t, atlas, hw, root, shuts, h) {
  const striped = h('aw') < 0.35, k = Math.floor(h('s') * STRIPES.length), uv = striped ? atlas.stripes[k] : t.white;
  const faded = (col, much) => '#' + t.c.set(col).lerp(t.dust ??= new t.THREE.Color(DUST), much * h('fa')).getHexString();
  const white = new t.THREE.Color(faded('#ffffff', 0.45)), dull = (col) => '#' + t.c.set(col).multiply(white).getHexString(); // a stripe, as its drawing looks under the faded white
  const cloth = striped ? '#' + white.getHexString() : faded(PLAIN[Math.floor(h('s') * PLAIN.length)], 0.4), pose = h('ro');
  const yt = 2.82;
  if (pose < 0.22) { // wound in: the roll under its cap, with the edge of the cloth hanging out
    const col = striped ? dull(STRIPES[k]) : cloth;
    t.k = CLOTH; t.box(-hw + 0.03, hw - 0.03, yt - 0.13, yt, root, root + 0.13, col);
    t.quad([[-hw + 0.05, yt - 0.27, root + 0.125], [hw - 0.05, yt - 0.27, root + 0.125], [hw - 0.05, yt - 0.1, root + 0.125], [-hw + 0.05, yt - 0.1, root + 0.125]], col);
    t.k = METAL; t.box(-hw, hw, yt, yt + 0.025, 0.05, root + 0.16, '#5a5d5e');
    t.k = 0;
    return null;
  }
  const part = pose < 0.42 ? 0.55 : 1, out = root + (1.25 - root) * part, yb = yt - 0.5 * part, yv = yb - 0.22; // half out or all the way
  t.k = CLOTH; t.t = shuts;
  // The cloth sags a little between the wall and the front bar.
  const mid = [(yb + yt) / 2 - 0.05 * part, (out + root) / 2], half = (uv[1] + uv[3]) / 2, under = '#' + t.c.set(cloth).multiplyScalar(0.62).getHexString();
  for (const [y0, d0, y1, d1, v0, v1] of [[yb, out, ...mid, uv[1], half], [...mid, yt, root, half, uv[3]]]) {
    t.coarse = true;
    t.quad([[-hw, y0, d0], [hw, y0, d0], [hw, y1, d1], [-hw, y1, d1]], cloth, [uv[0], v0, uv[2], v1]);
    t.coarse = false;
    t.quad([[hw, y0 - 0.01, d0], [-hw, y0 - 0.01, d0], [-hw, y1 - 0.01, d1], [hw, y1 - 0.01, d1]], under, [uv[2], v0, uv[0], v1]);
  }
  if (striped) { // its edge hangs down in tongues, one per stripe
    const cols = [dull(STRIPES[k]), dull(PALE)];
    for (let i = 0; i < 8; i++) {
      const a = -hw + (hw * i) / 4, b = a + hw / 4, e = hw * 0.044, col = cols[i % 2];
      t.quad([[a + e, yv, out], [b - e, yv, out], [b, yv + 0.08, out], [a, yv + 0.08, out]], col);
      t.quad([[a, yv + 0.08, out], [b, yv + 0.08, out], [b, yb, out], [a, yb, out]], col);
      t.quad([[b - e, yv, out - 0.01], [a + e, yv, out - 0.01], [a, yb, out - 0.01], [b, yb, out - 0.01]], '#a8a8a8');
    }
  } else { // cut straight, on some with a pale border
    const edge = h('ed') < 0.35 ? faded(PALE, 0.4) : cloth;
    for (const [y0, y1, col] of [[yv, yv + 0.03, edge], [yv + 0.03, yb, cloth]]) t.quad([[-hw, y0, out], [hw, y0, out], [hw, y1, out], [-hw, y1, out]], col);
    t.quad([[hw, yv, out - 0.01], [-hw, yv, out - 0.01], [-hw, yb, out - 0.01], [hw, yb, out - 0.01]], under);
  }
  t.k = METAL;
  for (const u of [-hw + 0.12, hw - 0.12]) t.box(u - 0.015, u + 0.015, yb - 0.04, yb - 0.01, 0.1, out, '#5a5d5e'); // arms
  t.k = 0; t.t = 0;
  return { y: yv, d: out };
}
