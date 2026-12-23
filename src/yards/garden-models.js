// What stands in villa gardens, as plain geometry with vertex colours, multiplied with the colour of the instance. Origin on the ground.
import { model, box, cyl } from '../features/street-models.js';

const DEEP = 0.05; // m into the ground; more shows through lawns, which are drawn without depth

/** A piece of path 80 cm long: two rows of slabs with open joints. */
export function slabs(T) {
  const parts = [];
  for (const [x, z, k] of [[-0.27, -0.2, '#ffffff'], [0.27, -0.2, '#e8e6e0'], [-0.27, 0.2, '#efede8'], [0.27, 0.2, '#f8f6f2']]) parts.push([box(T, 0.525, 0.05, 0.385, x, 0, z), k]);
  return model(T, parts);
}

/** A metre of drive: two tracks of slabs for the wheels, lawn between them. */
export function tracks(T) {
  const parts = [];
  for (const x of [-0.72, 0.72]) for (const [z, k] of [[-0.25, '#ffffff'], [0.25, '#ebe8e1']]) parts.push([box(T, 0.5, 0.05, 0.485, x, 0, z), k]);
  return model(T, parts);
}

/** A picket gate 1.1 m wide between two posts, front towards +z; ajar: swung inwards. */
export function gate(T, ajar) {
  const parts = [], leaf = [];
  for (const s of [-1, 1]) parts.push([box(T, 0.1, 1.12, 0.1, s * 0.62, 0.52, 0), '#ececE8']);
  for (let i = 0; i < 10; i++) leaf.push([box(T, 0.062, 0.8 + 0.1 * Math.sin((i + 0.5) * 0.314), 0.02, -0.5 + i / 9, 0.52, 0), i % 2 ? '#f4f4f0' : '#ffffff']);
  for (const y of [0.27, 0.72]) leaf.push([box(T, 1.08, 0.07, 0.03, 0, y, -0.028), '#d8d8d4']);
  leaf.push([new T.BoxGeometry(1.14, 0.06, 0.028).rotateZ(0.4).translate(0, 0.5, -0.03), '#d8d8d4']);
  for (const [g, colour] of leaf) parts.push([ajar ? g.translate(0.56, 0, 0).rotateY(1.05).translate(-0.56, 0, 0) : g, colour]);
  return model(T, parts);
}

/** A sheet box with a slanted lid on a post; the flap towards the street, +z. */
export function letterbox(T) {
  const lid = new T.BoxGeometry(0.4, 0.02, 0.2).rotateX(0.35).translate(0, 1.2, 0.02);
  return model(T, [[cyl(T, 0.025, 0.025, 0.95 + DEEP, 6, 0, (0.95 - DEEP) / 2, 0), '#8f9496'], [box(T, 0.37, 0.3, 0.15, 0, 1.03, 0.02), '#ffffff'], [lid, '#c4c4c4'], [box(T, 0.28, 0.035, 0.012, 0, 1.1, 0.1), '#50555a']]);
}

/** A table of planks with four chairs, each turned a little its own way. */
export function table(T) {
  const parts = [], WOOD = ['#ffffff', '#ece6dc', '#f6f1e8'];
  for (let i = 0; i < 6; i++) parts.push([box(T, 1.4, 0.03, 0.125, 0, 0.72, -0.34 + i * 0.136), WOOD[i % 3]]);
  for (const x of [-0.58, 0.58]) for (const z of [-0.3, 0.3]) parts.push([box(T, 0.06, 0.7 + DEEP, 0.06, x, (0.7 - DEEP) / 2, z), WOOD[1]]);
  [[-0.35, 0.78, 3.0], [0.4, 0.85, 3.35], [-0.38, -0.8, 0.12], [0.45, -0.95, -0.35]].forEach(([x, z, turn]) => {
    const chair = [box(T, 0.46, 0.03, 0.44, 0, 0.44, 0), box(T, 0.46, 0.09, 0.025, 0, 0.62, -0.23), box(T, 0.46, 0.09, 0.025, 0, 0.78, -0.24)];
    for (const a of [-0.2, 0.2]) chair.push(box(T, 0.035, 0.85 + DEEP, 0.035, a, (0.85 - DEEP) / 2, -0.22), box(T, 0.035, 0.44 + DEEP, 0.035, a, (0.44 - DEEP) / 2, 0.2));
    chair.forEach((g, i) => parts.push([g.rotateY(turn).translate(x, 0, z), WOOD[i % 3]]));
  });
  return model(T, parts);
}

/** A round trampoline without a net: black cloth, a padded rim, legs of steel tube. */
export function trampoline(T) {
  const rim = new T.RingGeometry(1.52, 1.84, 24, 1).rotateX(-Math.PI / 2).translate(0, 0.83, 0);
  const parts = [[new T.CircleGeometry(1.54, 24).rotateX(-Math.PI / 2).translate(0, 0.79, 0), '#15161a'], [rim, '#ffffff'], [new T.CylinderGeometry(1.84, 1.84, 0.06, 24, 1, true).translate(0, 0.8, 0), '#e0e0e0'], [new T.CircleGeometry(1.8, 24).rotateX(Math.PI / 2).translate(0, 0.77, 0), '#101114']];
  for (let i = 0; i < 6; i++) { const a = i * 1.0472; parts.push([cyl(T, 0.022, 0.022, 0.8 + DEEP, 6, 1.7 * Math.cos(a), (0.8 - DEEP) / 2, 1.7 * Math.sin(a)), '#9ba0a3']); }
  return model(T, parts);
}

/** A white pole of eight metres with a gilt ball and a long blue and yellow pennant hanging beside it. */
export function flagpole(T) {
  const parts = [[cyl(T, 0.032, 0.055, 8, 10, 0, 4, 0), '#f2f2ee'], [new T.SphereGeometry(0.075, 10, 7).translate(0, 8.05, 0), '#c79a3a'], [cyl(T, 0.09, 0.11, 0.3, 8, 0, 0.12, 0), '#8f9496'], [cyl(T, 0.004, 0.004, 6.9, 3, 0.05, 4.4, 0), '#d8d8d4']];
  const strip = (x0, x1, colour) => { // the pennant falls in a fold and narrows to its tip
    const g = new T.PlaneGeometry(1, 2.6, 1, 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = 0.5 - p.getY(i) / 2.6, w = 1 - 0.85 * t, u = p.getX(i) + 0.5; p.setXYZ(i, 0.06 + (x0 + (x1 - x0) * u) * w, 7.7 - 2.6 * t, 0.05 * Math.sin(5 * t + 3 * (x0 + (x1 - x0) * u)) * (0.4 + t)); }
    g.computeVertexNormals();
    const back = g.clone(); back.index.array.reverse(); back.computeVertexNormals();
    parts.push([g, colour], [back, colour]);
  };
  strip(0, 0.13, '#1d5a9a'); strip(0.13, 0.26, '#e3b820');
  return model(T, parts);
}
