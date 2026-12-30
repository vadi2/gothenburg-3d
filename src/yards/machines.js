// The machines of builders and works yards, put together of boxes and drums, and the frame they are built in (T72).
// Their sizes are those of the usual ones of their kind, a guess; none carries a name. Who places them reads that off a photo: features/brunnsbo-loading.js, features/backa-sites.js, features/kalltorp-tractors.js.
import { BoxGeometry, Color, CylinderGeometry, Float32BufferAttribute, Matrix4, Vector3 } from 'three';

const DARK = '#26292b', GREY = '#9ba1a4', YELLOW = '#d3a11c', TRACK = '#3a3835';

/** Collects boxes and drums in one frame: x across, y up, z ahead, turned by `turn` round (x, z), and everything `size` times as large. */
export function kit(x, y, z, turn, size = 1) {
  const parts = [], place = new Matrix4().makeRotationY(turn).setPosition(x, y, z).scale(new Vector3(size, size, size)), s = Math.sin(turn) * size, c = Math.cos(turn) * size;
  const add = (g, col) => {
    const paint = new Color(col).toArray(), n = g.attributes.position.count;
    g.deleteAttribute('uv');
    g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: n }, () => paint).flat(), 3));
    parts.push(g.applyMatrix4(place));
  };
  const world = (u, v) => [x + u * c + v * s, z - u * s + v * c]; // where a point of the frame lies in the city
  const block = (ctx, x0, z0, x1, z1) => ctx.addCollider(Float64Array.of(...world(x0, z0), ...world(x1, z0), ...world(x1, z1), ...world(x0, z1)), 'landmark'); // nobody rides through
  return {
    parts, part: add, world, block,
    solid: (ctx, half, back, front) => block(ctx, -half, back, half, front),
    box: (w, h, l, px, py, pz, col, tip = 0) => add(new BoxGeometry(w, h, l).rotateX(tip).translate(px, py, pz), col), // on its middle
    beam: (px, [ay, az], [by, bz], w, h, col) => add(new BoxGeometry(w, h, Math.hypot(by - ay, bz - az)).rotateX(-Math.atan2(by - ay, bz - az)).translate(px, (ay + by) / 2, (az + bz) / 2), col), // from a to b, heights and places ahead
    drum: (r, w, px, py, pz, col) => add(new CylinderGeometry(r, r, w, 14).rotateZ(Math.PI / 2).translate(px, py, pz), col),
  };
}

/** A loader on four wheels, its bucket down. */
export function loader(ctx, k) {
  for (const at of [1.45, -1.45]) for (const side of [-1, 1]) { k.drum(0.68, 0.5, side * 0.95, 0.68, at, DARK); k.drum(0.32, 0.52, side * 0.95, 0.68, at, YELLOW); }
  k.box(1.3, 0.5, 4.6, 0, 0.95, -0.2, DARK); // the frame
  k.box(1.5, 0.85, 2, 0, 1.55, -1.75, YELLOW); // the engine
  k.box(1.35, 1.5, 1.4, 0, 2.15, -0.1, DARK); // the cab: glass under a yellow roof
  k.box(1.5, 0.12, 1.6, 0, 2.95, -0.1, YELLOW);
  for (const side of [-0.45, 0.45]) k.box(0.16, 0.26, 2.3, side, 1.05, 1.9, YELLOW, 0.42); // the arms
  k.box(2.3, 0.12, 1, 0, 0.12, 3.35, GREY); // the bucket: floor and back
  k.box(2.3, 0.85, 0.12, 0, 0.5, 2.9, YELLOW);
  k.solid(ctx, 1.2, -2.8, 3.8);
}

/** A tractor: large wheels behind, small ones ahead, a cab of glass over the rear axle. */
export function tractor(ctx, k, colour) {
  for (const side of [-1, 1]) {
    for (const [r, wide, out, at] of [[0.82, 0.48, 0.88, -0.85], [0.52, 0.34, 0.8, 1.45]]) { k.drum(r, wide, side * out, r, at, DARK); k.drum(r * 0.52, wide + 0.02, side * out, r, at, '#c9b23a'); }
    k.box(0.52, 0.1, 1.3, side * 0.86, 1.72, -0.85, colour); // the mudguards
  }
  k.box(0.6, 0.45, 3.2, 0, 0.85, 0.2, DARK);
  k.box(0.85, 0.75, 1.9, 0, 1.4, 1.1, colour); // the engine
  k.box(1.25, 1.35, 1.35, 0, 1.95, -0.7, '#3d484d'); // glass
  for (const x of [-0.6, 0.6]) for (const z of [-1.36, -0.04]) k.box(0.1, 1.4, 0.1, x, 1.96, z, DARK); // its posts
  k.box(1.4, 0.12, 1.55, 0, 2.68, -0.7, colour);
  k.box(0.08, 0.8, 0.08, 0.35, 2.1, 0.9, DARK); // the exhaust
  k.solid(ctx, 1.1, -1.7, 2.1);
}

/** Two tracks, `long` m, `apart` m from middle to middle, and what lies between them. */
function tracks(k, long, apart, wide, high) {
  for (const side of [-1, 1]) {
    k.box(wide, high - 0.24, long, side * apart / 2, high / 2, 0, TRACK);
    k.box(wide * 0.9, high, long - 0.7, side * apart / 2, high / 2, 0, DARK);
  }
  k.box(apart, 0.4, 1.8, 0, high * 0.75, 0, DARK);
}

/** An excavator on tracks: its arm ahead, the bucket on the ground. */
export function excavator(ctx, k, colour) {
  tracks(k, 4.4, 2.3, 0.6, 0.95);
  k.box(2.7, 1.15, 3, 0, 1.75, -0.9, colour); // the engine and the weight behind it
  k.box(2.6, 0.7, 0.5, 0, 1.65, -2.5, GREY);
  k.box(1, 1.6, 1.6, -0.8, 2, 1, DARK); // the cab
  k.box(1.06, 0.1, 1.7, -0.8, 2.85, 1, colour);
  k.beam(0.3, [1.7, 0.6], [4.9, 3.2], 0.42, 0.62, colour); // the arm, bent at its middle
  k.beam(0.3, [4.8, 3], [4.6, 6], 0.4, 0.5, colour);
  k.beam(0.3, [4.9, 5.7], [0.8, 7.4], 0.32, 0.42, colour);
  k.beam(0.3, [1.9, 1.5], [4.3, 3.5], 0.16, 0.16, GREY); // the rams
  k.beam(0.3, [5.2, 3.8], [5, 5.5], 0.16, 0.16, GREY);
  k.box(1.2, 0.9, 0.9, 0.3, 0.43, 7.1, DARK);
  k.solid(ctx, 1.45, -2.8, 7.6);
}

/** A crane on tracks whose boom slides out of itself: `reach` m ahead at `up` m over the ground; the hook hangs `rope` m below its tip. */
export function crawlerCrane(ctx, k, { reach, up, rope, colour }) {
  tracks(k, 5.6, 3.6, 0.8, 1.05);
  k.box(2.9, 1.3, 4.6, 0, 1.95, -1.4, GREY);
  k.box(3, 1.5, 0.9, 0, 2, -3.9, DARK); // the weights
  k.box(1, 1.6, 1.9, -1.4, 2.2, 1.6, DARK);
  k.box(1.06, 0.1, 2, -1.4, 3.05, 1.6, colour);
  const foot = [2.7, -1.6], at = (part) => [foot[0] + (up - foot[0]) * part, foot[1] + (reach - foot[1]) * part]; // height and place ahead
  for (const [from, to, thick] of [[0, 0.4, 0.95], [0.4, 0.71, 0.76], [0.71, 0.97, 0.58]]) k.beam(0.2, at(from), at(to), thick, thick, colour);
  k.beam(0.2, at(0.97), at(1), 0.7, 0.8, DARK);
  k.beam(0.2, [1.7, 1], at(0.3), 0.3, 0.3, GREY); // the ram under it
  k.box(0.04, rope, 0.04, 0.2, up - rope / 2, reach, DARK);
  k.box(0.4, 0.7, 0.35, 0.2, up - rope, reach, YELLOW);
  k.solid(ctx, 2.2, -4.4, 2.9);
}

/** A rig that drives piles: a mast `high` m ahead of its body, with the hammer, a pile and the struts. */
export function pileRig(ctx, k, high, colour) {
  tracks(k, 5.6, 3.4, 0.8, 1.05);
  k.box(2.9, 1.6, 4.8, 0, 2.05, -1.2, colour);
  k.box(3, 1.2, 0.8, 0, 1.9, -3.9, DARK);
  k.box(1, 1.7, 1.7, -1.1, 2.3, 1.7, DARK);
  k.box(0.8, high, 0.8, 0, high / 2 + 0.2, 4, colour);
  k.box(0.5, high - 1, 0.12, 0, high / 2 + 0.2, 4.45, GREY); // what the hammer slides on
  k.box(1, 0.6, 1.8, 0, high + 0.3, 4.3, colour);
  k.box(0.8, 4.2, 0.8, 0, high - 5, 4.95, DARK);
  k.box(0.32, high - 7, 0.32, 0, (high - 7) / 2, 4.95, '#8a7763');
  for (const side of [-0.9, 0.9]) k.beam(side, [2.6, -2.2], [high * 0.6, 3.8], 0.22, 0.22, GREY);
  k.beam(0, [1.3, 1.4], [1.3, 3.8], 1, 0.7, DARK);
  k.solid(ctx, 2.2, -4.3, 5.4);
}

/** A lorry that brings concrete: its cab ahead, the drum tilted. */
export function mixer(ctx, k, colour, load = colour) {
  for (const at of [3.4, 0.9, -2, -3.3]) for (const side of [-1, 1]) { k.drum(0.52, 0.36, side * 1.02, 0.52, at, DARK); k.drum(0.26, 0.38, side * 1.02, 0.52, at, GREY); }
  k.box(1.1, 0.35, 8.4, 0, 0.95, 0, DARK);
  k.box(2.4, 2.2, 1.9, 0, 1.95, 3.6, colour);
  k.box(2.2, 0.8, 0.06, 0, 2.4, 4.56, DARK);
  k.box(2.44, 0.7, 0.9, 0, 2.4, 3.8, DARK);
  const drum = (r0, r1, long, at) => k.part(new CylinderGeometry(r0, r1, long, 14).rotateX(-Math.PI / 2).translate(0, 0, at).rotateX(0.2).translate(0, 2.35, -0.9), load); // it rises to the rear
  drum(1.15, 0.7, 1.1, 2.4); drum(1.15, 1.15, 1.5, 1.1); drum(0.55, 1.15, 2.8, -1.05);
  k.box(1, 1.1, 0.8, 0, 2.6, -4, GREY); // the funnel, and the chute under it
  k.beam(0, [1.9, -3.9], [1, -5.1], 0.5, 0.12, GREY);
  k.solid(ctx, 1.25, -4.4, 4.6);
}
