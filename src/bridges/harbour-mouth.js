// The piers off Nya Varvet and the tankers' jetty across the river, which the map does not have: a breakwater with a quay on its lee side, the long jetties
// before the old naval yard, the workboats' piers. All outlines are read off the city's aerial photo of 2025 (0.2 m a pixel;
// docs/reference/nya-varvet-piers.md). How high they stand, what the breakwater is made of below the water and how the pipes are held up are guesses.
// No three.js or ctx here.

/** As the piers of the map (lines in furniture.json): closed outlines in decimetres, east and north. solid: a wall down to the bottom instead of piles. */
export const HARBOUR_MOUTH = [
  { colour: 'pier', p: [-43064, -21836, -42280, -22404, -41956, -22644, -42000, -22686, -42310, -22450, -43092, -21874, -43064, -21836] }, // Sjöbodarna east
  { colour: 'pier', p: [-42772, -22506, -42365, -22911, -42409, -22943, -42812, -22544, -42772, -22506] }, // beside the workboats
  { colour: 'wood', p: [-43332, -22446, -42852, -23068, -42892, -23094, -43370, -22480, -43332, -22446] }, // grey boards
  { colour: 'pier', p: [-43304, -23132, -43292, -23168, -43690, -23330, -43740, -23314, -43304, -23132] }, // behind the ship
  { colour: 'pier', solid: true, p: [-48600, -23310, -48550, -23220, -48470, -23160, -48386, -23130, -47676, -22868, -47664, -22936, -48366, -23194, -48430, -23216, -48500, -23244, -48544, -23320, -48600, -23310] }, // breakwater, wide
  { colour: 'concrete', solid: true, p: [-47676, -22868, -47400, -22764, -46000, -22268, -45820, -22208, -45808, -22250, -46740, -22566, -47400, -22794, -47666, -22910, -47676, -22868] }, // breakwater, narrow
  { colour: 'pier', p: [-47660, -22924, -47596, -22880, -46732, -22600, -46716, -22654, -47646, -22974, -47660, -22924] }, // sailing ships
  { colour: 'wood', p: [-48430, -23220, -48376, -23200, -48040, -24080, -48096, -24100, -48210, -23836, -48240, -23844, -48320, -23560, -48286, -23550, -48430, -23220] }, // quay of boards
  { colour: 'wood', p: [-48052, -24072, -47628, -23854, -47648, -23774, -47624, -23762, -47580, -23864, -48036, -24098, -48052, -24072] }, // jetty with a hook
  { colour: 'wood', p: [-48124, -23880, -47984, -23832, -47978, -23850, -48118, -23894, -48124, -23880] }, // finger
  { colour: 'wood', p: [-45064, -24060, -44000, -23406, -43980, -23450, -45040, -24094, -45064, -24060] }, // long jetty, east
  { colour: 'pier', p: [-45164, -24116, -45064, -24060, -45040, -24094, -45030, -24160, -44949, -24410, -45003, -24430, -45076, -24214, -45136, -24170, -45164, -24116] }, // its root
  { colour: 'wood', p: [-46244, -24535, -45600, -24290, -45164, -24116, -45136, -24160, -45600, -24340, -46208, -24591, -46244, -24535] }, // long jetty, west
  { colour: 'pier', p: [-41764, -17550, -41724, -17550, -41444, -18076, -41484, -18096, -41764, -17550] }, // oil: way
  { colour: 'pier', p: [-41444, -18076, -41340, -18104, -41336, -18076, -41280, -18036, -41250, -18064, -41020, -17856, -40988, -17904, -41640, -18410, -41672, -18364, -41492, -18230, -41490, -18096, -41484, -18096, -41444, -18076] }, // oil: head
].map((q) => ({ c: 'pier', ...q }));

/** The pipes beside the way to the tankers' jetty, [east, north], and the hut on its head: x, z of its corners. */
const PIPES = [[-4186.4, -1759], [-4185, -1762.4], [-4173.6, -1765], [-4147.4, -1814.6]];
const HUT = [[-4132.8, 1808], [-4128, 1804], [-4126, 1806.8], [-4130.8, 1810.8]];
const UP = 1.1, ROWS = [-0.75, -0.25, 0.25, 0.75], FRAME = 6, TALL = 2.6; // m

/** y: height of the deck there. foot: how deep the frames of the pipes go. */
export function drawTankerJetty(structure, y, foot) {
  for (let i = 0; i + 1 < PIPES.length; i++) {
    const [a, b] = [PIPES[i], PIPES[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; // across, x and z
    const at = (t, o, h) => [a[0] + (b[0] - a[0]) * t + nx * o, h, -(a[1] + (b[1] - a[1]) * t) + nz * o];
    for (const o of ROWS) structure.beam(at(-0.3 / l, o, y + UP), at(1 + 0.3 / l, o, y + UP), 0.26, 0.26, 'alu');
    for (let k = 0, n = Math.max(1, Math.round(l / FRAME)); k < n; k++) {
      const t = (k + 0.5) / n;
      structure.beam(at(t, -1.1, y + UP - 0.22), at(t, 1.1, y + UP - 0.22), 0.16, 0.16, 'iron');
      for (const o of [-1, 1]) structure.beam(at(t, o, foot), at(t, o, y + UP - 0.22), 0.2, 0.2, 'iron');
    }
  }
  HUT.forEach((p, i) => { const q = HUT[(i + 1) % 4]; structure.quad(q[0], y, q[1], p[0], y, p[1], p[0], y + TALL, p[1], q[0], y + TALL, q[1], 'girder'); });
  structure.quad(...HUT.slice().reverse().flatMap(([x, z]) => [x, y + TALL, z]), 'girder');
}
export const HUT_RING = HUT.flat();
