// Utby kyrka (Arvid Bjerke, built 1917 to 1920, consecrated 1923): a long low nave of gneiss broken on the spot, a steep roof of tiles, and at its south-eastern corner a tower, stone below and red boards above, under a hood of copper with a weathercock (T54).
// Outline, eaves and the top of the tower's stone: the city's survey. Roof, tower and windows: a photograph of about 1922 in the city museum's programme, page 148 (only looked at), measured against that. What nobody photographed is a guess: docs/reference/utby-west.md.
// The outline stands in public/data/far-houses.json, which stops the rider and keeps the trees out; eastern-estates.js leaves the house itself to this file.
import * as THREE from 'three';
import { createSites, paint } from '../core/landmark-kit.js';
import { houseAt } from '../buildings/districts/settle.js';
import { boarded, edges, facade, posts, rect } from './landmarks/facade.js';

const GNEISS = paint('#9a948b', 'rubble'), SILL = paint('#8b867e', 'granite'), TILE = paint('#c57a50', 'tile'), RED = paint('#8c3b2c', 0), SEAM = paint('#6f2c20', 0), COPPER = paint('#93bfae', 'copper'), WHITE = paint('#e9e5da', 0), DOOR = paint('#4c3526', 'wood'), IRON = paint('#2b2a28', 0), GOLD = paint('#d8ab45', 'gold');

const MIDDLE = [4949.55, -3662.9], TURN = (-15.6 * Math.PI) / 180; // of the nave; its ridge runs from the west a little south of east
// In m from there: x along the ridge to the east, z to the south, y above the ground, which is level up here
const [LONG, HALF] = [10.43, 6.33], EAVE = 3, RIDGE = 9.6, STEEP = (RIDGE - EAVE) / HALF, LIP = 0.3;
const TOWER = [4.86, 10.46, 3.42, 9.02], STONE_TOP = 5.8, SHAFT = 13.2, HOOD = 15.8, TIP = 20;
const DEEP = -2.5; // the walls go on into the ground

export default {
  name: 'utby-kyrka',
  order: 13, // after eastern-estates.js has asked for its houses
  async init(ctx) {
    if (!ctx.outskirtsComing || !ctx.farHouses) return; // no ground there
    ctx.farHouses.then((houses) => {
      const church = houses.find((b) => houseAt([MIDDLE], b.r[0]));
      if (church) church.modelled = 1; else console.warn('[utby-kyrka] no church in far-houses.json');
    }, () => {}); // eastern-estates.js says so
    const { kit, mat } = await createSites(ctx, 'utby-kyrka', { closed: true });
    ctx.later('utby-kyrka', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.beyond) throw new Error('no ground beyond the map');
      const cos = Math.cos(TURN), sin = Math.sin(TURN), p = kit.parts(), f = facade(p, 53);
      nave(f); tower(p, f);
      f.done();
      const corners = rect(-LONG, LONG, -HALF, HALF).map(([x, z]) => ctx.farGround(MIDDLE[0] + x * cos + z * sin, MIDDLE[1] - x * sin + z * cos));
      const mesh = new THREE.Mesh(p.merge(), mat);
      mesh.name = 'utby-kyrka';
      mesh.position.set(MIDDLE[0], corners.reduce((s, h) => s + h, 0) / corners.length, MIDDLE[1]);
      mesh.rotation.y = TURN;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.userData.farVersion = true;
      await add(mesh);
    }, { standard: true });
  },
};

const PANE = { frame: WHITE, bar: WHITE, fw: 0.08, out: 0.02, depth: 0.35, bars: [3, 2], lit: 0.3 };

function nave(f) {
  f.walls(rect(-LONG, LONG, -HALF, HALF), DEEP, EAVE, GNEISS);
  const low = EAVE - LIP * STEEP + 0.12, top = RIDGE + 0.12, end = LONG + 0.12, lip = HALF + LIP, inside = TOWER[0] + 0.1;
  const roof = (s, x0, x1, z) => { const y = top - ((top - low) * z) / lip; f.quad(TILE, [x0, y, s * z], [x1, y, s * z], [x1, top, 0], [x0, top, 0], [0, 1, s]); }; // down to z m from the ridge
  const board = (x, z) => { const y = top - ((top - low) * Math.abs(z)) / lip; f.quad(DOOR, [x, y - 0.24, z], [x, y, z], [x, top, 0], [x, top - 0.24, 0], [x, 0, 0]); };
  roof(-1, -end, end, lip); roof(1, -end, inside, lip);
  roof(1, inside, end, TOWER[2] + 0.1); // the tower stands in the southern slope
  for (const [s, x1] of [[-1, end], [1, inside]]) {
    f.quad(DOOR, [-end, low - 0.12, s * lip], [x1, low - 0.12, s * lip], [x1, EAVE, s * HALF], [-end, EAVE, s * HALF], [0, -1, 0]);
    f.block((x1 - end) / 2, s * lip, 0, s, x1 + end, low - 0.12, low + 0.02, 0.04, DOOR);
    f.tri(GNEISS, [s * LONG, EAVE, -HALF], [s * LONG, EAVE, HALF], [s * LONG, RIDGE, 0], [s, 0, 0]); // the gables, stone up to the ridge
  }
  board(-end, -lip); board(-end, lip); board(end, -lip); board(end, TOWER[2] + 0.1);
  // Windows close under the eaves: three on the south side, as in the photograph, and four on the north; one high up in the choir's wall
  for (const x of [-5.6, -1.2, 3]) f.window(x, HALF, 0, 1, 1.45, 1.25, 1.15, PANE);
  for (const x of [-6, -2, 2, 6]) f.window(x, -HALF, 0, -1, 1.45, 1.25, 1.15, PANE);
  f.window(LONG, -1.2, 1, 0, 3, 1.1, 2.4, { ...PANE, arch: true, bars: [2, 4] });
  f.window(-LONG, 0, -1, 0, 0.15, 1.9, 2.7, { frame: SILL, glass: DOOR, bar: IRON, bars: [1, 0], door: true, arch: true, fw: 0.3, depth: 0.35, lit: 0 });
  f.window(-LONG, 0, -1, 0, 5.4, 0.8, 1.3, { ...PANE, arch: true, bars: [1, 2] });
}

function tower(p, f) {
  const [x0, x1, z0, z1] = TOWER, x = (x0 + x1) / 2, z = (z0 + z1) / 2, r = (x1 - x0) / 2, wood = 0.12;
  const out = (d) => rect(x0 - d, x1 + d, z0 - d, z1 + d);
  f.walls(out(0), DEEP, STONE_TOP, GNEISS);
  f.walls(out(wood), STONE_TOP, SHAFT, RED);
  f.quad(SEAM, ...out(wood).map(([a, b]) => [a, STONE_TOP, b]), [0, -1, 0]);
  f.band(out(wood), STONE_TOP - 0.02, STONE_TOP + 0.24, 0.05, RED); f.band(out(wood), SHAFT - 0.4, SHAFT, 0.1, RED);
  for (const e of edges(out(wood))) { // boards on end, and in the middle of every side a tall white shutter with a round head
    boarded(f, e, STONE_TOP + 0.24, SHAFT - 0.4, SEAM, [[e.len / 2, 0.85, 8.1, 3.7, { frame: WHITE, glass: WHITE, bar: SEAM, bars: [0, 12], arch: true, lit: 0 }]]);
    posts(f, e, STONE_TOP, SHAFT - 0.4, e.len - 0.24, 0.24, 0.05, RED);
  }
  f.window(x + 0.2, z1, 0, 1, 2.3, 1.7, 1.1, { frame: SILL, glass: IRON, bar: IRON, bars: [0, 0], arch: 0.55, fw: 0.16, depth: 0.4, lit: 0 });
  f.window(x1, z + 0.6, 1, 0, 0.15, 1.1, 2.1, { frame: SILL, glass: DOOR, bar: IRON, bars: [0, 0], door: true, fw: 0.16, depth: 0.3, lit: 0 });
  // The hood swings up from broad eaves to a point
  const rings = [[r + 0.45, SHAFT - 0.05], [r * 0.72, SHAFT + 0.95], [r * 0.34, SHAFT + 1.95], [0.08, HOOD]].map(([w, y]) => [rect(x - w, x + w, z - w, z + w), y]);
  for (let i = 1; i < rings.length; i++) f.slope(rings[i - 1][0], rings[i][0], rings[i - 1][1], rings[i][1], COPPER);
  f.quad(SEAM, ...rings[0][0].map(([a, b]) => [a, SHAFT - 0.06, b]), [0, -1, 0]);
  p.limb([x, HOOD - 0.2, z], [x, TIP - 0.6, z], 0.05, 0.035, IRON, 6); p.ball(0.16, GOLD, x, HOOD + 0.5, z);
  // the cock, looking west
  const cock = [[-0.55, 0.25], [-0.3, 0], [0.25, 0], [0.6, 0.55], [0.3, 0.4], [0, 0.22], [-0.3, 0.6], [-0.45, 0.45]].map(([a, b]) => [x + a, TIP - 0.6 + b, z]);
  for (const s of [-1, 1]) for (let i = 1; i < cock.length - 1; i++) f.tri(GOLD, ...[cock[0], cock[i], cock[i + 1]].map(([a, b, c]) => [a, b, c + s * 0.02]), [0, 0, s]);
}
