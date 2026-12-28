// The gravel plot east of the main road at Hökälla, (-1598, -4490), off the city's aerial photo of 2025 (CC0), to about half a metre (T65): grey gravel with two beds of red stone in its north, a heap at its eastern end, and the way in from the road. src/yards/far.js says what is read here.
const RED = '#8f7068', GREY = '#7d807f', PALE = '#938f81';

export const COURTS = [
  ['#857c76', [[-1640, -4478.6], [-1629.4, -4480], [-1628.4, -4490], [-1624, -4491.8], [-1623.8, -4500.8], [-1573.4, -4510.4], [-1569, -4491.8], [-1573, -4481.8], [-1621.6, -4472], [-1630, -4471.6], [-1638.6, -4470]]],
];
/** The fields, drawn over it. */
export const LINES = [
  [RED, [[-1623, -4492], [-1623.2, -4500.4], [-1610, -4503], [-1609.8, -4491.6]]], [RED, [[-1603.4, -4504.2], [-1586, -4507.6], [-1588.2, -4490.4], [-1603.2, -4490.8]]],
  [GREY, [[-1609.6, -4503], [-1603.8, -4504.2], [-1603.6, -4490.8], [-1609.4, -4491.4]]],
  [PALE, [[-1585.4, -4507.6], [-1574, -4509.6], [-1570, -4492], [-1587.6, -4490.4]]],
];
export const HEAPS = [[-1617.4, -4484.6, 2.6, 1.2, 0.5, 0, '#5b5a55'], [-1579.4, -4488, 1.8, 1, 0.4, 0, '#6b675e'], [-1578, -4501, 4.6, 3, 0.7, 20, PALE]];
