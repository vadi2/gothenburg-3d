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
  { colour: 'pier', p: [-40055, -16432, -39706, -16951, -39687, -16938, -40036, -16419, -40055, -16432] }, // oil by the bridge: way
  { colour: 'pier', p: [-40192, -17499, -40235, -17442, -39697, -17052, -39726, -17000, -39708, -16951, -39653, -16930, -39588, -16936, -39386, -16784, -39295, -16720, -39260, -16775, -39353, -16842, -40192, -17499] }, // oil by the bridge: head. The photo loses it below the bridge
  { colour: 'pier', p: [-46595, -18589, -46360, -18849, -46310, -18806, -46544, -18561, -46595, -18589] }, // Rya: way
  { colour: 'pier', p: [-46165, -18517, -46126, -18522, -46173, -18741, -46219, -18907, -46241, -18972, -46328, -19290, -46371, -19276, -46328, -19059, -46339, -18929, -46360, -18849, -46310, -18806, -46244, -18802, -46212, -18683, -46165, -18517] }, // Rya: head
  { colour: 'alu', p: [-46364, -19276, -46347, -19284, -46400, -19438, -46416, -19432, -46364, -19276] }, // Rya: catwalk
  { colour: 'pier', p: [-46414, -19424, -46391, -19433, -46382, -19456, -46391, -19479, -46414, -19488, -46437, -19479, -46446, -19456, -46437, -19433, -46414, -19424] }, // Rya: where ships are tied
  { colour: 'pier', p: [-41047, -16143, -41033, -16163, -40936, -16116, -40948, -16092, -41047, -16143] }, // basin: three landings
  { colour: 'pier', p: [-41007, -16248, -40987, -16277, -40943, -16243, -40963, -16215, -41007, -16248] },
  { colour: 'pier', p: [-40964, -16225, -40956, -16238, -40896, -16210, -40906, -16196, -40964, -16225] },
  { colour: 'pier', p: [-40923, -16405, -40905, -16430, -40853, -16400, -40869, -16375, -40923, -16405] },
  { colour: 'pier', p: [-40866, -16380, -40856, -16393, -40806, -16372, -40814, -16356, -40866, -16380] },
].map((q) => ({ c: 'pier', ...q }));
/** The map has the oil pier by the bridge as two thin lines, one of them out into what is open water on the photo; the third is the ferry's stage at Eriksberg (eriksberg-deck.js). Halfway between their ends, x, z. */
export const REPLACED = [[-3968.2, 1695.6], [-3932.9, 1679.7], [-3075.8, 735.3]];

/**
 * What stands on a jetty: rows of pipes on frames beside its way, a bridge of blue steel that carries more of them, and huts.
 * at: a place on the head, x, z. pipes: runs of [east, north] along the middle of the rows; on the photo those by the bridge lie on the deck, here beside it, so that one can ride there. truss: from, to, [east, north]. huts: x, z of the corners.
 */
export const JETTIES = [
  { at: [-4128, 1804], pipes: [[[-4186.4, -1759], [-4185, -1762.4], [-4173.6, -1765], [-4150, -1809.8]]], huts: [[[-4132.8, 1808], [-4128, 1804], [-4126, 1806.8], [-4130.8, 1810.8]]] },
  { at: [-4005, 1735], pipes: [[[-4002.5, -1641.2], [-3967.7, -1693.1]], [[-3972.2, -1705.5], [-4009.7, -1732.7]]], huts: [
    [[-4010.1, 1735.5], [-4004.3, 1731.2], [-4002.2, 1733.6], [-4007.5, 1739.5]], [[-3957.8, 1698.4], [-3960.3, 1695.5], [-3953.1, 1689.6], [-3950.5, 1692.6]]] },
  { at: [-4628, 1890], truss: [[-4651.3, -1846.7], [-4628.4, -1882]], huts: [] },
];
const UP = 1.1, ROWS = [-0.75, -0.25, 0.25, 0.75], FRAME = 6, TALL = 2.6; // m
const TRUSS = { low: 2.4, high: 5.4, half: 1.7, bay: 3.8 }; // m over the deck, and off its middle

/** y: height of the deck there. foot: how deep what stands in the water goes. Returns the legs of the blue bridge, which one bumps into. */
export function drawJettyPipes({ pipes = [], truss, huts }, structure, y, foot) {
  const legs = [];
  const along = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; // across, x and z
    return [l, (t, o, h) => [a[0] + (b[0] - a[0]) * t + nx * o, h, -(a[1] + (b[1] - a[1]) * t) + nz * o]];
  };
  for (const run of pipes) for (let i = 0; i + 1 < run.length; i++) {
    const [l, at] = along(run[i], run[i + 1]);
    for (const o of ROWS) structure.beam(at(-0.3 / l, o, y + UP), at(1 + 0.3 / l, o, y + UP), 0.13, 0.13, 'alu');
    for (let k = 0, n = Math.max(1, Math.round(l / FRAME)); k < n; k++) {
      const t = (k + 0.5) / n;
      structure.beam(at(t, -1.1, y + UP - 0.22), at(t, 1.1, y + UP - 0.22), 0.08, 0.08, 'iron');
      for (const o of [-1, 1]) structure.beam(at(t, o, foot), at(t, o, y + UP - 0.22), 0.1, 0.1, 'iron');
    }
  }
  if (truss) {
    const [l, at] = along(...truss), { low, high, half, bay } = TRUSS, n = Math.round(l / bay), blue = 'pipe-blue', beam = (a, b, w) => structure.beam(at(...a), at(...b), w, w, blue);
    for (const o of [-half, half]) {
      for (const h of [low, high]) beam([0, o, y + h], [1, o, y + h], 0.13);
      for (let k = 0; k <= n; k++) {
        beam([k / n, o, y + low], [k / n, o, y + high], 0.08);
        if (k < n) beam([k / n, o, y + (k % 2 ? high : low)], [(k + 1) / n, o, y + (k % 2 ? low : high)], 0.07);
      }
      for (const t of [0.02, 0.98]) { beam([t, o, foot], [t, o, y + low], 0.18); const [x, , z] = at(t, o, 0); legs.push({ x, z, rot: 0 }); }
    }
    for (let k = 0; k <= n; k++) for (const h of [low, high]) beam([k / n, -half, y + h], [k / n, half, y + h], 0.07);
    for (const o of ROWS) structure.beam(at(-0.02, o * 1.3, y + low + 0.3), at(1.02, o * 1.3, y + low + 0.3), 0.17, 0.17, 'alu');
  }
  for (const hut of huts) {
    hut.forEach((p, i) => { const q = hut[(i + 1) % 4]; structure.quad(q[0], y, q[1], p[0], y, p[1], p[0], y + TALL, p[1], q[0], y + TALL, q[1], 'girder'); });
    structure.quad(...hut.slice().reverse().flatMap(([x, z]) => [x, y + TALL, z]), 'girder');
  }
  return legs;
}
