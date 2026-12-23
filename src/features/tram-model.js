// Tram models for trams.js (not a feature of its own). Plain geometry with vertex colours, one mesh per module:
//   body      shell with real window and door openings; from afar, opaque mirrored panes fill them
//   glass     see-through panes, only for the trams near the camera
//   interior  floor, lining, ceiling lights, seats, poles, the driver's desk and the round wheels, near trams only
//   people    seated and standing passengers, near trams only
// Local +z is forward, y = 0 is the rail. Generic, no operator marks.
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from '../core/geo.js';

const WHITE = '#eef1f2', BLUE = '#1f5fa8', GLASS = '#1b242c', GREY = '#8d959b', DARK = '#26282b', STEEL = '#70777d';
const INSIDE = '#d8cfb4', WINDSCREEN = '#1b242d', LAMP = '#fffbe6', TAIL = '#d42a20', YELLOW = '#e3b32c';
const LINING = '#cfd0c8', FLOOR = '#5b6066', FABRIC = '#27466f', FABRIC2 = '#335a8c', SHELL = '#b9bdbf', LIGHT = '#fff6df', BULKHEAD = '#4b5157', RUBBER = '#1d1f21', INSULATOR = '#6b3a24';
const FLOOR_Y = 0.75, CEILING_Y = 2.72, SILL_Y = 1.5, HEAD_Y = 2.455;
const CAB_DOORS = [-2.6, 1.4], MID_DOORS = [-2.4, 2.4];
const CAB_Z = 3.5; // the driver's cab begins here
const SEAT_UP = 0.44, SEAT_X = [0.99, 0.52], ROW = 0.82;

/** All geometry, as { body, glass, interior: [front, middle, rear], seats: [[{x, z, yaw, stand}]], people: [seated, standing] }. */
export function tramModel(THREE) {
  const { paint, box, slab } = tools(THREE);
  /** Moves the vertices across the tram: x becomes f(x, y, z). */
  const shape = (g, f) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, f(p.getX(i), p.getY(i), p.getZ(i)));
    g.computeVertexNormals();
    return g;
  };
  /** The nose narrows towards the front; parts behind it stay as they are. */
  const taper = (g) => {
    g.computeBoundingBox();
    return g.boundingBox.max.z > CAB_Z + 0.01 ? shape(g, (x, y, z) => x * (1 - 0.13 * Math.max(0, z - CAB_Z) / 1.4)) : g;
  };
  const tube = (a, b, radius) => {
    const from = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(from);
    const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return paint(new THREE.CylinderGeometry(radius, radius, d.length(), 6, 1, true).applyQuaternion(turn).translate(...from.addScaledVector(d, 0.5)), DARK);
  };

  /** Thin side walls from y0 to y1 with the doorways left out. */
  const walls = (z0, z1, y0, y1, doors, doorSide, color, x = 1.29, t = 0.06) => {
    const out = [box(t, y1 - y0, z1 - z0, -doorSide * x, (y0 + y1) / 2, (z0 + z1) / 2, color)];
    let from = z0;
    for (const z of [...doors, Infinity]) {
      const to = Math.min(z1, z - 0.75);
      if (to > from) out.push(box(t, y1 - y0, to - from, doorSide * x, (y0 + y1) / 2, (from + to) / 2, color));
      from = z + 0.75;
    }
    return out;
  };
  const posts = (z0, z1, doors, doorSide) => {
    const out = [];
    for (const side of [-1, 1]) {
      const near = (z) => side === doorSide && doors.some((d) => Math.abs(d - z) < 0.8);
      for (let z = z0 + 1.6; z < z1 - 0.5; z += 1.6) if (!near(z)) out.push(z);
      while (out.length && typeof out[out.length - 1] === 'number') {
        const z = out.pop();
        out.unshift(box(0.07, HEAD_Y - SILL_Y, 0.09, side * 1.292, 1.98, z, WHITE));
      }
    }
    for (const z of [z0, z1]) for (const side of [-1, 1]) out.push(box(0.07, HEAD_Y - SILL_Y, 0.12, side * 1.292, 1.98, z, WHITE));
    for (const d of doors) for (const o of [-0.78, 0.78]) out.push(box(0.12, 2.36, 0.095, doorSide * 1.266, 1.6, d + Math.sign(o) * 0.7675, WHITE)); // door frames, floor to roof
    return out;
  };
  /** Side windows and door panes; `far` makes the opaque ones that belong to the body. */
  const panes = (z0, z1, doors, doorSide) => {
    const out = [...walls(z0, z1, SILL_Y - 0.02, HEAD_Y + 0.02, doors, doorSide, GLASS, 1.28, 0.02)];
    for (const z of doors) for (const o of [-1, 1]) out.push(box(0.02, 1.95, 0.56, doorSide * 1.36, 1.62, z + o * 0.375, GLASS, o * 0.66));
    return out;
  };
  const shell = (z0, z1, doors, doorSide) => {
    const out = [
      ...walls(z0, z1, FLOOR_Y - 0.02, 1.32, doors, doorSide, BLUE, 1.293), ...walls(z0, z1, 1.3, SILL_Y, doors, doorSide, WHITE, 1.27),
      ...walls(z0, z1, HEAD_Y, CEILING_Y + 0.02, doors, doorSide, WHITE, 1.273), ...posts(z0, z1, doors, doorSide),
    ];
    for (const z of doors) {
      out.push(box(0.05, CEILING_Y - FLOOR_Y, 1.5, doorSide * 1.2, (CEILING_Y + FLOOR_Y) / 2, z, INSIDE)); // the way in, seen from afar
      out.push(box(0.05, 0.3, 1.5, doorSide * 1.31, 0.6, z, GREY), box(0.07, 0.03, 1.5, doorSide * 1.31, FLOOR_Y, z, YELLOW)); // step
      for (const o of [-1, 1]) { // door leaves: frames around the panes
        const c = z + o * 0.375, s = o * 0.66, x = doorSide * 1.345;
        out.push(box(0.035, 2.35, 0.1, x, 1.6, c - 0.325, WHITE, s), box(0.035, 2.35, 0.1, x, 1.6, c + 0.325, WHITE, s));
        out.push(box(0.035, 0.24, 0.55, x, 0.545, c, WHITE, s), box(0.035, 0.2, 0.55, x, 2.68, c, WHITE, s));
      }
    }
    return out;
  };
  /** Lower edge of a body side from z0 to z1, cut out above the bogie at z. */
  const sill = (z0, z1, y, z) => [[z0, y], [z - 1.12, y], [z - 0.98, 0.7], [z + 0.98, 0.7], [z + 1.12, y], [z1, y]];
  const bogie = (z) => [
    box(1.2, 0.3, 1.9, 0, 0.45, z, DARK), box(0.08, 0.16, 1.7, 0.95, 0.42, z, DARK), box(0.08, 0.16, 1.7, -0.95, 0.42, z, DARK),
    ...[-0.58, 0.58].flatMap((o) => [-0.76, 0.76].map((x) => // plain discs from afar, inside the round wheels of the near trams
      paint(new THREE.CylinderGeometry(0.29, 0.29, 0.11, 8).rotateZ(Math.PI / 2).translate(x, 0.31, z + o), STEEL))),
  ];
  const wheels = (z) => [
    ...[-0.58, 0.58].flatMap((o) => [-0.76, 0.76].flatMap((x) => [
      paint(new THREE.CylinderGeometry(0.31, 0.31, 0.13, 24).rotateZ(Math.PI / 2).translate(x, 0.31, z + o), STEEL),
      paint(new THREE.CylinderGeometry(0.085, 0.1, 0.2, 14).rotateZ(Math.PI / 2 * Math.sign(-x)).translate(x * 1.25, 0.31, z + o), STEEL),
    ])),
  ];
  const screen = (color) => slab([[4.72, 1.45], [4.81, 1.45], [4.2, 2.92], [4.08, 2.92]], 2.3, color);

  /** Roof with sloping shoulders over the side profile's z range; `front` leans back as well. */
  const roof = (z0, z1, front = 0) => [
    slab([[z0, CEILING_Y], [z1 + front * 0.12, CEILING_Y], [z1, 3.0], [z0, 3.0]], 2.6, WHITE),
    shape(slab([[z0, 3.0], [z1, 3.0], [z1 - front * 0.18, 3.14], [z0, 3.14]], 2.6, WHITE), (x, y) => (y > 3.05 ? x * 0.945 : x)),
    shape(slab([[z0, 3.14], [z1 - front * 0.18, 3.14], [z1 - front * 0.5, 3.25], [z0, 3.25]], 2.457, WHITE), (x, y) => (y > 3.2 ? x * 0.82 : x)),
  ];
  const cab = (doorSide, lamp) => [
    slab([...sill(-4.8, CAB_Z, 0.3, -0.6), [CAB_Z, FLOOR_Y], [-4.8, FLOOR_Y]], 2.64, BLUE), ...roof(-4.8, CAB_Z),
    ...shell(-4.7, 3.5, CAB_DOORS, doorSide), ...panes(-4.7, 3.5, CAB_DOORS, doorSide), ...bogie(-0.6),
    box(1.7, 0.35, 4, 0, 3.4, -1.2, GREY),
    ...bellows(-5), ...nose(lamp),
  ];
  const nose = (lamp) => [
    slab([[CAB_Z, 0.3], [4.8, 0.3], [4.9, FLOOR_Y], [CAB_Z, FLOOR_Y]], 2.64, BLUE), ...roof(CAB_Z, 4.1, 1),
    slab([[4.3, FLOOR_Y], [4.9, FLOOR_Y], [5, 1.15], [4.88, 1.32], [4.3, 1.32]], 2.64, BLUE),
    slab([[4.3, 1.32], [4.87, 1.32], [4.75, 1.45], [4.3, 1.45]], 2.6, WHITE),
    // Cab sides, from the first door pillar to the windscreen.
    ...[-1, 1].flatMap((s) => [
      slab([[3.5, 1.32], [4.87, 1.32], [4.75, 1.45], [4.2, 2.76], [3.5, 2.76]], 0.15, WHITE).translate(s * 1.225, 0, 0),
      slab([[3.5, FLOOR_Y], [4.4, FLOOR_Y], [4.4, 1.32], [3.5, 1.32]], 0.15, BLUE).translate(s * 1.245, 0, 0),
    ]),
    screen(WINDSCREEN),
    // Front: lamps in dark surrounds, coupler cover, wiper, skirt and mirrors.
    ...[-0.95, 0.95].flatMap((x) => [box(0.44, 0.24, 0.1, x, 0.95, 4.935, RUBBER), box(0.34, 0.15, 0.1, x, 0.95, 4.96, lamp)]),
    box(0.7, 0.26, 0.06, 0, 0.6, 4.9, RUBBER), box(2.5, 0.12, 0.08, 0, 0.36, 4.8, RUBBER),
    ...(lamp === LAMP ? [
      paint(new THREE.BoxGeometry(0.02, 0.85, 0.02).rotateZ(0.5).rotateX(-0.39).translate(0.1, 1.86, 4.68), RUBBER), box(0.06, 0.06, 0.06, 0.32, 1.48, 4.82, RUBBER),
      ...[-1, 1].flatMap((s) => [box(0.24, 0.03, 0.03, s * 1.38, 2.5, 4.36, RUBBER), box(0.14, 0.34, 0.07, s * 1.5, 2.32, 4.36, RUBBER)]),
    ] : []),
  ].map(taper);
  const bellows = (z) => [0, 1, 2, 3].map((i) => box(i % 2 ? 2.2 : 2.36, 2.7, 0.13, 0, 1.75, z - 0.2 + i * 0.13, DARK));
  const middle = [
    slab([...sill(-4.8, 4.8, 0.3, 0), [4.8, FLOOR_Y], [-4.8, FLOOR_Y]], 2.64, BLUE),
    ...roof(-4.8, 4.8),
    ...shell(-4.7, 4.7, MID_DOORS, -1), ...panes(-4.7, 4.7, MID_DOORS, -1), ...bogie(0),
    box(1.7, 0.3, 2.6, 0, 3.38, -2.6, GREY),
    // Pantograph: a folding arm of thin tubes with two contact strips, their ends bent down.
    box(1.1, 0.08, 1.4, 0, 3.31, 1.4, DARK), ...[-0.4, 0.4].flatMap((x) => [0.9, 1.9].map((z) => box(0.1, 0.14, 0.1, x, 3.4, z, INSULATOR))),
    tube([0, 3.4, 1.95], [0, 4.3, 0.55], 0.045), tube([0.12, 3.5, 1.7], [0.05, 4.2, 0.6], 0.018),
    tube([-0.05, 4.3, 0.55], [-0.3, 5.12, 1.45], 0.025), tube([0.05, 4.3, 0.55], [0.3, 5.12, 1.45], 0.025), tube([-0.14, 4.3, 0.55], [0.14, 4.3, 0.55], 0.05),
    ...[1.3, 1.6].flatMap((z) => [box(1.1, 0.05, 0.05, 0, 5.225, z, DARK), // touches the contact wire at 5.5 m (catenary.js)
      ...[-1, 1].map((d) => tube([d * 0.54, 5.225, z], [d * 0.8, 5.06, z], 0.018))]),
    ...[-0.3, 0.3].map((x) => tube([x, 5.14, 1.28], [x, 5.14, 1.62], 0.022)),
  ];

  // ---- Inside
  const seat = (x, z) => {
    const y = FLOOR_Y + SEAT_UP;
    return [
      paint(profile([[-0.2, y - 0.1], [0.22, y - 0.08], [0.23, y], [-0.14, y - 0.02], [-0.25, y + 0.62], [-0.31, y + 0.62]], 0.42).translate(x, 0, z), FABRIC),
      paint(profile([[-0.24, y + 0.6], [-0.26, y + 0.76], [-0.32, y + 0.76], [-0.32, y + 0.6]], 0.34).translate(x, 0, z), FABRIC2),
      box(0.05, SEAT_UP - 0.08, 0.3, x, FLOOR_Y + (SEAT_UP - 0.08) / 2, z, SHELL),
    ];
  };
  const profile = (p, w) => new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([z, y]) => new THREE.Vector2(z, y))), { depth: w, bevelEnabled: false })
    .translate(0, 0, -w / 2).rotateY(-Math.PI / 2);
  const pole = (x, z) => paint(new THREE.CylinderGeometry(0.018, 0.018, CEILING_Y - FLOOR_Y, 8, 1, true).translate(x, (CEILING_Y + FLOOR_Y) / 2, z), YELLOW);
  const places = (z0, z1, doors, doorSide) => {
    const out = [];
    for (const side of [-1, 1]) for (let z = z0; z <= z1; z += ROW) {
      const door = side === doorSide && doors.some((d) => Math.abs(d - z) < 1.1);
      if (!door) for (const x of SEAT_X) out.push({ x: side * x, z, yaw: 0, stand: false });
    }
    for (const d of doors) for (const [x, o] of [[0.12, -0.45], [-0.1, 0.5], [0.75, 0.15]]) out.push({ x: doorSide * x, z: d + o, yaw: (x > 0.5 ? 1 : 2) * doorSide * 0.9 + o, stand: true });
    return out;
  };
  const inside = (z0, z1, doors, doorSide, spots) => {
    const len = z1 - z0, mid = (z0 + z1) / 2;
    const out = [
      box(2.5, 0.02, len, 0, FLOOR_Y + 0.012, mid, FLOOR), box(2.44, 0.03, len, 0, CEILING_Y - 0.02, mid, LINING),
      ...walls(z0, z1, FLOOR_Y, SILL_Y, doors, doorSide, LINING, 1.235, 0.03),
      box(0.16, 0.03, len, 0.5, CEILING_Y - 0.045, mid, LIGHT), box(0.16, 0.03, len, -0.5, CEILING_Y - 0.045, mid, LIGHT),
      box(0.03, 0.03, len, 0.42, 2.5, mid, YELLOW), box(0.03, 0.03, len, -0.42, 2.5, mid, YELLOW),
    ];
    for (const s of spots) if (!s.stand) out.push(...seat(s.x, s.z));
    for (const d of doors) for (const o of [-0.85, 0.85]) {
      out.push(pole(doorSide * 0.95, d + o), box(0.5, 0.75, 0.03, doorSide * 0.98, FLOOR_Y + 0.4, d + o, SHELL)); // wind screens beside the doors
    }
    return out;
  };
  const cabSpots = (side) => places(-4.2, 2.6, CAB_DOORS, side), midSpots = places(-4.1, 4.2, MID_DOORS, -1);
  const driver = { x: 0, z: 3.72, yaw: 0, stand: false, driver: true };
  const cabInside = (side, front) => [
    ...inside(-4.7, 3.2, CAB_DOORS, side, cabSpots(side)),
    box(2.4, CEILING_Y - FLOOR_Y, 0.04, 0, (CEILING_Y + FLOOR_Y) / 2, 3.22, BULKHEAD), box(2.3, 0.02, 1.2, 0, FLOOR_Y + 0.012, 3.85, FLOOR),
    ...(front ? seat(0, 3.72) : []),
    paint(profile([[4.15, 1.3], [4.7, 1.46], [4.7, 0.8], [4.35, 0.8]], 2.2), DARK), // desk
  ].map(taper);

  const turn = (parts) => { // the rear module is a cab turned round, so its door leaves go the other way
    const g = mergeGeometries(parts).rotateY(Math.PI), slide = g.attributes.slide.array;
    for (let i = 0; i < slide.length; i++) slide[i] = -slide[i];
    return g;
  };
  const back = (spots) => spots.map((s) => ({ ...s, x: -s.x, z: -s.z, yaw: s.yaw + Math.PI }));
  return {
    body: [mergeGeometries(cab(-1, LAMP)), mergeGeometries(middle), turn(cab(1, TAIL))],
    glass: [
      mergeGeometries([...panes(-4.7, 3.5, CAB_DOORS, -1), taper(screen(WINDSCREEN))]), mergeGeometries(panes(-4.7, 4.7, MID_DOORS, -1)),
      turn([...panes(-4.7, 3.5, CAB_DOORS, 1), taper(screen(WINDSCREEN))]),
    ],
    interior: [mergeGeometries([...cabInside(-1, true), ...wheels(-0.6)]), mergeGeometries([...inside(-4.7, 4.7, MID_DOORS, -1, midSpots), ...wheels(0)]), turn([...cabInside(1, false), ...wheels(-0.6)])],
    spots: [[driver, ...cabSpots(-1)], midSpots, back(cabSpots(1))],
    people: [person(THREE, false), person(THREE, true)],
    floor: FLOOR_Y, seat: FLOOR_Y + SEAT_UP,
  };
}

/**
 * Vertex attributes besides colour: `slide` = which way a door leaf moves, `far` = 1 for parts that only distant trams show,
 * `glow` = light at night: up to 1 warm light from inside, 2 a lamp shining in its own colour; 0 < glow < 0.9 is glass.
 */
function tools(THREE) {
  const paint = (g, color, slide = 0) => {
    g = g.index ? g.toNonIndexed() : g;
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) { a[3 * i] = c.r; a[3 * i + 1] = c.g; a[3 * i + 2] = c.b; }
    const fill = (name, v) => g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(n).fill(v), 1));
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    fill('slide', slide);
    fill('glow', color === GLASS ? 0.6 : color === INSIDE ? 1 : color === WINDSCREEN ? 0.01 : color === LAMP || color === TAIL || color === LIGHT ? 2 : 0);
    fill('far', color === GLASS || color === WINDSCREEN || color === INSIDE ? 1 : 0);
    g.deleteAttribute('uv');
    return g;
  };
  const box = (w, h, l, x, y, z, color, slide) => paint(new THREE.BoxGeometry(w, h, l).translate(x, y, z), color, slide);
  /** Side profile [[z, y], ...] extruded across the width. */
  const slab = (p, w, color) => paint(new THREE.ExtrudeGeometry(
    new THREE.Shape(p.map(([z, y]) => new THREE.Vector2(z, y))), { depth: w, bevelEnabled: false },
  ).translate(0, 0, -w / 2).rotateY(-Math.PI / 2), color);
  return { paint, box, slab };
}

/** A passenger facing +z: seated with the hips at y = 0, or standing with the feet there, one hand on the rail above. `part`: 0 top, 1 legs, 2 skin, 3 hair, 4 shoes and eyes. */
function person(THREE, standing) {
  const v = (x, y, z) => new THREE.Vector3(x, y, z), parts = [];
  const add = (g, part) => {
    g = g.index ? g.toNonIndexed() : g;
    g.deleteAttribute('uv');
    g.setAttribute('part', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(part), 1));
    parts.push(g);
  };
  const ball = (x, y, z, rx, ry, rz, part, seg = 10) => add(new THREE.SphereGeometry(1, seg, Math.ceil(seg * 0.7)).scale(rx, ry, rz).translate(x, y, z), part);
  const limb = (a, b, r0, r1, part) => { // tapered, with a round joint at the far end
    const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), d.clone().normalize());
    add(new THREE.CylinderGeometry(r1, r0, d.length(), 6, 1, true).applyQuaternion(q).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), part);
    ball(b.x, b.y, b.z, r1, r1, r1, part, 5);
  };
  const h = standing ? 0.88 : 0.1; // hip joint
  // Torso: a turned shape, flattened front to back.
  const turned = [[0.15, -0.1], [0.165, 0], [0.15, 0.16], [0.17, 0.34], [0.175, 0.44], [0.12, 0.52], [0.055, 0.56]].map(([r, y]) => new THREE.Vector2(r, y));
  add(new THREE.LatheGeometry(turned, 10).scale(1.05, 1, 0.68).translate(0, h, 0), 0);
  ball(0, h + 0.6, 0.01, 0.05, 0.08, 0.05, 2, 6);                 // neck
  ball(0, h + 0.745, 0.015, 0.078, 0.112, 0.092, 2, 10);         // head
  ball(0, h + 0.735, 0.108, 0.014, 0.022, 0.018, 2, 5);          // nose
  for (const s of [-1, 1]) {
    ball(s * 0.03, h + 0.765, 0.093, 0.009, 0.007, 0.01, 4, 4);  // eyes
    ball(s * 0.078, h + 0.74, 0.01, 0.012, 0.027, 0.018, 2, 4);  // ears
  }
  ball(0, h + 0.775, -0.018, 0.087, 0.107, 0.099, 3, 10);        // hair: an egg set back, so the face looks out of it
  for (const s of [-1, 1]) {
    const hip = v(s * 0.085, h - 0.02, 0), shoulder = v(s * 0.185, h + 0.45, 0);
    ball(shoulder.x, shoulder.y, shoulder.z, 0.062, 0.062, 0.062, 0, 5);
    if (standing) {
      const knee = v(s * 0.09, 0.47, 0.02), foot = v(s * 0.095, 0.08, -0.01);
      limb(hip, knee, 0.085, 0.06, 1); limb(knee, foot, 0.06, 0.045, 1);
      ball(foot.x, 0.045, 0.05, 0.045, 0.045, 0.12, 4, 5);
    } else {
      const knee = v(s * 0.1, 0.09, 0.42), foot = v(s * 0.11, -0.36, 0.4);
      limb(hip, knee, 0.088, 0.066, 1); limb(knee, foot, 0.062, 0.045, 1);
      ball(foot.x, -0.4, 0.46, 0.045, 0.045, 0.12, 4, 5);
    }
    const raised = standing && s < 0;
    const elbow = raised ? v(-0.3, h + 0.6, 0.1) : v(s * 0.235, h + 0.18, standing ? -0.02 : 0.04);
    const hand = raised ? v(-0.27, h + 0.86, 0.16) : standing ? v(s * 0.23, h - 0.07, 0.06) : v(s * 0.08, h + 0.1, 0.27);
    limb(shoulder, elbow, 0.056, 0.044, 0); limb(elbow, hand, 0.044, 0.034, 0);
    ball(hand.x, hand.y, hand.z, 0.035, 0.035, 0.045, 2, 5);
  }
  return mergeGeometries(parts);
}

const TOPS = ['#1f2226', '#26324a', '#4a4f57', '#7d8288', '#b9a888', '#3d5240', '#8c4a2f', '#c79a3a', '#6b2733', '#dcd8cd', '#33506e'];
const LEGS = ['#1c1d21', '#2b3a55', '#3f5678', '#54575c', '#8d7f66'];
const SKINS = ['#f0c9ae', '#e6b795', '#d3a07a', '#a8744f', '#7a4f35', '#573726'];
const HAIRS = ['#d9b777', '#a57c48', '#6d4a2f', '#4a3323', '#2a1f1a', '#191615', '#a9a6a0', '#9c4f2a'];

/** Who sits where in one tram: [{ module, x, z, yaw, stand, scale, colors: [top, legs, skin, hair] as Float32Array(12) }]. */
export function boardPassengers(THREE, model, seed) {
  const rand = rng(7919 * (seed + 1)), full = 0.25 + 0.35 * rand(), out = [], c = new THREE.Color();
  const pick = (a) => a[Math.floor(rand() * a.length)];
  model.spots.forEach((spots, module) => {
    for (const s of spots) {
      if (rand() > (s.driver ? 1 : s.stand ? full * 0.6 : full)) continue;
      const colors = new Float32Array(12);
      [s.driver ? '#26324a' : pick(TOPS), pick(LEGS), pick(SKINS), pick(HAIRS)].forEach((k, i) => c.set(k).toArray(colors, 3 * i));
      out.push({ module, x: s.x, z: s.z, yaw: s.yaw + (rand() - 0.5) * (s.driver ? 0 : 0.35), stand: s.stand, scale: 0.94 + 0.1 * rand(), colors });
    }
  });
  return out;
}
