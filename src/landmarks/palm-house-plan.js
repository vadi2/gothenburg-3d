// Palmhuset in Trädgårdsföreningen: where it stands and where its upright glass is. Read by the model (landmarks/palm-house.js, in the worker)
// and by the clear panes in front of the plants (features/see-through-glass.js). Local metres: x along the house, z towards the lawn, y = 0 at the porch.
export const PALM_HOUSE = { x: 533.8, z: 181.6, heading: 35.5, door: [0, 17] };

// Half lengths and heights, plan after the map, heights scaled from photographs by the plan.
export const MAIN = { x: 6.3, z0: -15.95, z1: 12.95, row: [0.8, 3.9], belt: 4.7, up: [4.7, 7.7], spring: 8.35, rise: 6 };
export const WING = { x0: 6.3, x1: 21.75, z: 5.8, row: [0.8, 3.5], spring: 3.9, rise: 3.45, hip: 0.8 };
export const END = { x0: 21.75, x1: 29.8, z: 9.35, row: [0.8, 3.5], spring: 3.9, rise: 2.65 };
export const PORCH = { x: 4.15, z1: 15.65, row: [0.8, 3.3], spring: 3.65 };

/** Glazed walls: [ax, az, bx, bz, y0, y1], seen from outside from left to right. */
export const PANES = (() => {
  const m = MAIN, w = WING, e = END, o = PORCH, out = [];
  const put = (a, b, y) => out.push([...a, ...b, ...y]);
  put([-m.x, m.z1], [-o.x, m.z1], m.row); put([o.x, m.z1], [m.x, m.z1], m.row); put([m.x, m.z0], [-m.x, m.z0], m.row); // front and back
  put([-m.x, m.z1], [m.x, m.z1], m.up); put([m.x, m.z0], [-m.x, m.z0], m.up);
  put([m.x, m.z1], [m.x, m.z0], m.up); put([-m.x, m.z0], [-m.x, m.z1], m.up);
  for (const [a, b] of [[m.z1, w.z], [-w.z, m.z0]]) { put([m.x, a], [m.x, b], m.row); put([-m.x, b], [-m.x, a], m.row); }
  put([w.x0, w.z], [w.x1, w.z], w.row); put([w.x1, -w.z], [w.x0, -w.z], w.row); put([-w.x1, w.z], [-w.x0, w.z], w.row); put([-w.x0, -w.z], [-w.x1, -w.z], w.row);
  for (const s of [-1, 1]) {
    const [l, r] = s > 0 ? [e.x0, e.x1] : [-e.x1, -e.x0], inner = s > 0 ? l : r, outer = s > 0 ? r : l;
    put([l, e.z], [r, e.z], e.row); put([r, -e.z], [l, -e.z], e.row);
    put(...(s > 0 ? [[outer, e.z], [outer, -e.z]] : [[outer, -e.z], [outer, e.z]]), e.row);
    for (const [a, b] of [[-e.z, -w.z], [w.z, e.z]]) put(...(s > 0 ? [[inner, a], [inner, b]] : [[inner, b], [inner, a]]), e.row);
  }
  put([-o.x, o.z1], [-1.75, o.z1], o.row); put([1.75, o.z1], [o.x, o.z1], o.row); put([o.x, o.z1], [o.x, m.z1], o.row); put([-o.x, m.z1], [-o.x, o.z1], o.row);
  return out;
})();
