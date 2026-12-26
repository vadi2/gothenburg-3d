// The water channel in the rose garden of Trädgårdsföreningen: a narrow strip of water between two lines of pale stone, straight through the middle of a lawn, with
// a row of small jets, and six clipped evergreens along the lawn's edges. Channel, lawn and evergreens are read off the city's aerial photos of 2021 and 2025, the
// jets are the map's (OpenStreetMap). Guesses: how high the jets and the evergreens are, how high the stone stands, and that the water does.
import { KIND, paint } from '../../core/landmark-kit.js';
import { Drops, waterMesh } from '../../landmarks/falling-water.js';

/** From its western to its eastern end, m. Local x runs along it. */
const FROM = [566.6, 83.4], TO = [593.6, 64.9], LONG = Math.hypot(TO[0] - FROM[0], TO[1] - FROM[1]);
export const CHANNEL = { x: (FROM[0] + TO[0]) / 2, z: (FROM[1] + TO[1]) / 2, rot: Math.atan2(FROM[1] - TO[1], TO[0] - FROM[0]), long: LONG, wide: 1.3 };
const JETS = [[569.3, 81.5], [572.1, 79.5], [574.8, 77.7], [577.8, 75.7], [580.5, 73.8], [583.5, 71.7], [586.6, 69.6], [589.7, 67.5]];
const EVERGREENS = [[587.2, 64.7], [578.1, 71.2], [569.7, 76.5], [590.9, 70.4], [582.1, 76.4], [573.2, 82.2]]; // a step into the lawn, behind the benches that the map has there
const EDGE = 0.24, PIECE = 0.9, OVER = 0.07, WATER = 0.04; // m: the stones, and how far they and the water stand above the lawn
const STONE = paint('#b9b2a4', KIND.granite + 96), POOL = paint('#34463f', KIND.water + 32), JOINT = paint('#6d675d', 0);

/** Pieces of the length, each on its own bit of ground: the lawn falls a little from one end to the other. */
export function buildChannel(p) {
  const n = Math.round(CHANNEL.long / PIECE), d = CHANNEL.long / n, w = CHANNEL.wide / 2;
  for (let i = 0; i < n; i++) {
    const a = i * d - CHANNEL.long / 2, y = p.ground(a + d / 2, 0);
    for (const z0 of [-w, w - EDGE]) {
      const z1 = z0 + EDGE;
      p.block(a, a + d - 0.012, y - 0.4, y + OVER, z0, z1, STONE);
      p.block(a + d - 0.012, a + d, y - 0.4, y + OVER - 0.01, z0, z1, JOINT);
    }
  }
  for (const end of [-1, 1]) { const x = (end * CHANNEL.long) / 2, x0 = end < 0 ? x - EDGE : x, y = p.ground(x, 0); p.block(x0, x0 + EDGE, y - 0.4, y + OVER, -w, w, STONE); }
  const u = CHANNEL.long / 2 + EDGE;
  p.bare([-u, -w], [u, -w], [u, w], [-u, w]);
}

export function buildChannelWater(p) {
  const w = CHANNEL.wide / 2 - EDGE + 0.01, n = 8, d = CHANNEL.long / n;
  for (let i = 0; i < n; i++) { const a = i * d - CHANNEL.long / 2, y = p.ground(a + d / 2, 0); p.block(a, a + d, y - 0.1, y + WATER, -w, w, POOL); }
}

function channelJets(heightAt, level) {
  const drops = new Drops();
  for (const [x, z] of JETS) {
    const y = heightAt(x, z) - level + WATER, from = [x - CHANNEL.x, y, z - CHANNEL.z];
    drops.jet({ from, speed: [0, 3.3, 0], floor: y }, 60, 0.018, 0.03);
    drops.splash(from, 14, 0.28, 0.1);
  }
  return drops;
}

/** For yards.js, which owns the plants. */
const evergreens = () => EVERGREENS.map(([x, z], i) => ({ x, z, rot: CHANNEL.rot + Math.PI / 2, len: 1.5, wide: 1.5, h: 1.45, kind: 'hedge', luck: 0.05 + 0.03 * i }));

/** `sites`: what createSites() returned, without floodlights. */
export function addRoseChannel(ctx, { site, group }) {
  const { x, z, rot, long, wide } = CHANNEL, c = Math.cos(rot), s = Math.sin(rot);
  const ring = Float64Array.from([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => { const u = a * (long / 2 + EDGE), v = (b * wide) / 2; return [x + u * c + v * s, z - u * s + v * c]; }));
  ctx.addCollider(ring, 'landmark');
  const channel = site('Rose garden, channel', x, z, rot, ring, buildChannel);
  site('Rose garden, water', x, z, rot, ring, buildChannelWater);
  group.add(waterMesh(ctx, channelJets(ctx.heightAt, channel.position.y), { name: channel.name, position: channel.position, rotation: new ctx.THREE.Euler() }));
  (ctx.gardenHedges ??= []).push(...evergreens());
}
