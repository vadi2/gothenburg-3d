// Paint and concrete on the quays of Frihamnen where the map had low houses, the car park of Rambergskyrkan and the deck of the tunnel by the river's
// east bank: the city's aerial photo of 2025. The compass rose and the small wedges of colour in the fan are left out.
const beam = (x0, z0, x1, z1, w = 0.35) => { const l = Math.hypot(x1 - x0, z1 - z0), a = ((z1 - z0) / l) * w, b = ((x0 - x1) / l) * w; return ['painted', [[x0 + a, z0 + b], [x1 + a, z1 + b], [x1 - a, z1 - b], [x0 - a, z0 - b]]]; };

export const QUAY_PAINT = [
  // A fan of white paint east of the park
  ['painted', [[-144.5, -937.5], [-150, -937.5], [-157, -934], [-162, -928], [-165, -920], [-165, -913], [-162, -906], [-156, -900], [-149, -896.5], [-140, -896.3], [-138.5, -906], [-137.5, -917], [-139, -925], [-143.5, -929.5]]],
  // The floor of a house that is gone, bare concrete
  ['concrete', [[-379.5, -857], [-363.5, -878.5], [-357, -873], [-373.5, -852.5]]],
  // The car park of Rambergskyrkan, north of the church
  ['gravel', [[-1669.5, -1442], [-1653.5, -1440.5], [-1649, -1434], [-1640, -1432], [-1638.5, -1421], [-1641, -1410.5], [-1650, -1418], [-1652, -1421.5], [-1669.5, -1422.5]]],
  // Before the tunnel's southern building: a black grating between beams of concrete
  ['grating', [[1327, -1461], [1349, -1480], [1362, -1464], [1334, -1452.5]]],
  beam(1339.5, -1468.5, 1351, -1477.5), beam(1341, -1465, 1354, -1475.5), beam(1343.5, -1462, 1357, -1473), beam(1328.5, -1459.5, 1339, -1468.5), beam(1331, -1457, 1341, -1465),
];
