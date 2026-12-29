// The new cars and lorries that wait for their ship in the port of Rya, one by one where the city's aerial photo of 2023 has them (T61): pipeline/port_goods.py. Their rows are solid in rya-port.js.
import { rng } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { FLEETS } from '../landmarks/goods/rya-port.js';
import { floorOver, newCars, paintOf, showCars, spotsOf } from '../landmarks/port-goods.js';
import { COURTS } from '../yards/far/rya-port.js';

const LIFT = 0.08; // m: what parked.js adds to y
const MODELS = ['xc60', 'xc40', 'xc90', 'v60', 'v90', 'ex30', 'liftback', 'suv']; // new cars of today, all of one kind in most rows
const rotOf = (turn) => Math.atan2(Math.cos(turn * Math.PI / 180), Math.sin(turn * Math.PI / 180)); // from degrees east to south to the turn of a model that looks to +z

/** What a bike bumps into in a plain car, as in features/posts.js. */
const barsOf = ({ size }) => { const r = 0.85 * size[0], a = 2.3 * size[2] - r; return [[0, -a, 0, a, r]]; };

/**
 * The cars at the edge of each field and the lorries get the models of src/traffic/parked.js, with wheels and windows: nobody rides in between, so of the others
 * only roofs are seen, and plain shapes will do. Returns those.
 */
function park(ctx, cars, pick, floor) {
  const all = FLEETS.flatMap(([x, z, turn, pitch, word], row) => spotsOf(x, z, turn, pitch, word).map((s) => ({ ...s, turn, pitch, row }))), near = new Grid(8), lot = rng(6107), inner = [];
  for (const c of all) near.insert(c, c.x, c.z, c.x, c.z);
  const kinds = new Map(), still = () => 0.5, typeOf = (name) => { if (!kinds.has(name)) kinds.set(name, pick(still, name).type); return kinds.get(name); };
  const oneOf = (pitch) => { const fit = MODELS.filter((name) => typeOf(name).length < pitch - 0.1); return fit[Math.floor(lot() * fit.length)]; }; // no longer than there is room for
  const models = FLEETS.map((row) => oneOf(row[3]));
  for (const c of all) {
    const a = c.turn * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a), sides = new Set();
    for (const o of near.near(c.x, c.z, 6)) {
      const along = (o.x - c.x) * cos + (o.z - c.z) * sin, across = (o.z - c.z) * cos - (o.x - c.x) * sin;
      if (Math.abs(across) < 1 && Math.abs(along) > 3 && Math.abs(along) < 6.2) sides.add(along > 0 ? 'front' : 'back');
      if (Math.abs(along) < 3 && Math.abs(across) > 1.5 && Math.abs(across) < 3.4) sides.add(across > 0 ? 'left' : 'right');
    }
    const lorry = c.letter === 'H', type = typeOf(lorry ? 'tractor' : lot() < 0.12 ? oneOf(c.pitch) : models[c.row]), rot = rotOf(c.turn);
    if (lorry || sides.size < 4) cars.push({ x: c.x, y: floor(c.x, c.z) - LIFT, z: c.z, rot, pitch: 0, roll: 0, type, paint: new ctx.THREE.Color(paintOf(c.letter)), looks: lot(), solidFrom: lorry ? -2 : undefined }); // no trailer stands on the back of a lorry, so that is solid too
    else inner.push({ x: c.x, z: c.z, rot, letter: c.letter, size: [type.width / 1.8, (type.spec.H ?? 1.6) / 1.5, type.length / 4.6] });
  }
  return inner;
}

export default {
  name: 'rya-port-cars',
  order: 61, // after the traffic
  init(ctx) {
    if (!ctx.outskirtsComing) return;
    let pairs = [];
    ctx.parking?.push(function* (cars, pick) {
      while (ctx.outskirtsBuilding) yield 'wait';
      if (!ctx.terrain?.beyond) return;
      const floor = floorOver(ctx, COURTS), inner = park(ctx, cars, pick, floor);
      ctx.posts.push({ kind: 'new-car', items: inner, shade: [], parts: barsOf });
      yield;
      pairs = newCars(inner, floor);
      for (const pair of pairs) ctx.scene.add(...pair);
      ctx.stats.portCars = inner.length;
      yield;
    });
    ctx.onUpdate(() => showCars(pairs, ctx.camera.position));
  },
};
