// The signs at the tram stops (not a feature of its own): a dark post with a wide board and a timetable case, after photos of
// Marklandsgatan (docs/reference/trams-and-tracks.md): the letter of the platform, and every line that stops there with its number, colour and destination. The operator's logo is left out.
// One picture holds all letters and one row for each line and way; a board is put together from them.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { onCardOnly } from '../../core/let-go.js';

const W = 512, ROW = 56, TILE = 168, LEFT = 180, CASE = 160; // pixels: width of a board, height of a line on it, the square with the letter, where the lines begin, the timetable
const RIGHT = W - LEFT, ACROSS = 3, LETTERS = 6; // pixels: a line on the board; lines and letters side by side in the picture
const LEAST = 3;                                // lines a board has room for, also with fewer
const WIDE = 1.3, PX = WIDE / W, LOW = 2.42, HIGH = 3, TALL = 3.1; // m: the board, a pixel of it; its lower edge above the platform, less if its upper one would be higher than HIGH, in the roof of the platform; the post
export const SIGN_REACH = 0.07 + WIDE;          // m from the middle of the post to the end of the board
const POST = '#23282b', FRAME = '#15181a', BLUE = '#38a3cd';

/** Returns sign(letter, calls): the geometry of a sign, all for one material. calls: [[number of the line, 0 or 1 of its ways], ...]. The board points to +x, its faces to +z and -z. letters: all there are. */
export function stopSigns(THREE, lines, letters) {
  const rows = lines.flatMap(({ n, box, ink, ways }) => ways.map(({ to }, way) => ({ key: `${n} ${way}`, n, box, ink, to })));
  const canvas = document.createElement('canvas'), down = Math.ceil(letters.length / LETTERS) * TILE, top = down + Math.ceil(rows.length / ACROSS) * ROW; // top: of the timetable
  canvas.width = Math.max(LETTERS * TILE, ACROSS * RIGHT); canvas.height = top + CASE;
  const g = canvas.getContext('2d'), sans = '"Helvetica Neue", Arial, sans-serif', part = new Map();
  g.fillStyle = FRAME; g.fillRect(0, 0, canvas.width, canvas.height);
  g.textBaseline = 'middle';
  letters.forEach((letter, i) => {
    const x = TILE * (i % LETTERS), y = TILE * Math.floor(i / LETTERS), m = TILE / 2;
    part.set(letter, [x, y, TILE, TILE]);
    g.fillStyle = BLUE; g.fillRect(x, y, TILE, TILE);
    g.fillStyle = '#14191c'; g.beginPath(); g.arc(x + m, y + m, 66, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `bold ${letter.length > 1 ? 76 : 104}px ${sans}`; g.fillText(letter, x + m, y + m + 6);
  });
  rows.forEach(({ key, n, box, ink, to }, i) => {
    const x = RIGHT * (i % ACROSS), y = down + ROW * Math.floor(i / ACROSS);
    part.set(key, [x, y, RIGHT, ROW]);
    g.fillStyle = box; g.fillRect(x, y + 1, 62, ROW - 2);
    g.fillStyle = ink; g.textAlign = 'center'; g.font = `bold 40px ${sans}`; g.fillText(n, x + 31, y + 30);
    g.fillStyle = '#f2f2ee'; g.textAlign = 'left'; g.font = `36px ${sans}`; g.fillText(to, x + 76, y + 30, RIGHT - 86);
  });
  // The timetable: columns of small print. Beside it plain white, for whatever has a colour of its own.
  g.fillStyle = '#eceae3'; g.fillRect(0, top, 128, CASE);
  g.fillStyle = '#38a3cd'; g.fillRect(8, top + 8, 112, 18);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 17; r++) {
    g.fillStyle = r % 5 === 0 ? '#30363a' : '#8d9294';
    if ((c * 7 + r * 5) % 9) g.fillRect(8 + c * 29, top + 34 + r * 7, 14 + ((c * 5 + r * 3) % 4) * 3, 3);
  }
  g.fillStyle = '#fff'; g.fillRect(200, top + 20, 200, CASE - 40);
  const map = onCardOnly(new THREE.CanvasTexture(canvas));
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const material = new THREE.MeshLambertMaterial({ map, vertexColors: true });
  material.name = 'tram-stop-sign';
  // At night the boards are lit from within; the dark post and frame hardly show it.
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= diffuseColor.rgb;');
  };
  material.customProgramCacheKey = () => 'tram-stop-sign';

  const dress = (geo, colour, [x, y, w, h] = [300, top + CASE / 2, 0, 0]) => { // the part of the picture that covers it, in pixels
    const { uv, position } = geo.attributes, c = new THREE.Color(colour);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + uv.getX(i) * w) / canvas.width, 1 - (y + (1 - uv.getY(i)) * h) / canvas.height);
    return geo.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: position.count }, () => c.toArray()).flat(), 3));
  };
  const box = (w, h, d, x, y, z, colour) => dress(new THREE.BoxGeometry(w, h, d).translate(x, y, z), colour);
  const faces = (w, h, x, y, z, part) => [1, -1].map((s) => dress(new THREE.PlaneGeometry(w, h).rotateY(s > 0 ? 0 : Math.PI).translate(x, y, s * z), '#ffffff', part));
  const made = new Map();
  /** The part of a board x, y, w, h (pixels from its upper left corner) on both faces, the back turned so that one reads it there too. */
  const on = (high, low, x, y, w, h, piece) => [1, -1].map((s) => dress(new THREE.PlaneGeometry(w * PX, h * PX).rotateY(s > 0 ? 0 : Math.PI)
    .translate(0.07 + (s > 0 ? x + w / 2 : W - x - w / 2) * PX, low + (high - y - h / 2) * PX, s * 0.037), piece ? '#ffffff' : BLUE, piece));
  return { material, sign(letter, calls) {
    const key = `${letter}|${calls.join()}`;
    if (made.has(key)) return made.get(key);
    const high = Math.max(LEAST, calls.length) * ROW + 12, low = Math.min(LOW, HIGH - high * PX); // pixels; m
    const geometry = mergeGeometries([
      dress(new THREE.CylinderGeometry(0.055, 0.055, TALL + 0.3, 10, 1, true).translate(0, (TALL - 0.3) / 2, 0), POST), dress(new THREE.CircleGeometry(0.055, 10).rotateX(-Math.PI / 2).translate(0, TALL, 0), POST),
      box(WIDE + 0.05, high * PX + 0.05, 0.07, 0.07 + WIDE / 2, low + high * PX / 2, 0, FRAME), box(0.44, 0.58, 0.05, 0.28, 1.45, 0, POST), ...faces(0.4, 0.5, 0.28, 1.45, 0.027, [0, top, 128, CASE]),
      ...(part.has(letter) ? on(high, low, 6, (high - TILE) / 2, TILE, TILE, part.get(letter)) : []), ...calls.flatMap(([n, way], k) => on(high, low, LEFT, 6 + k * ROW, RIGHT, ROW, part.get(`${n} ${way}`))),
      ...(high > TILE + 12 ? [6, (high + TILE) / 2].flatMap((y) => on(high, low, 6, y, TILE, (high - TILE) / 2 - 6)) : []), // blue above and below the letter
    ]);
    made.set(key, geometry);
    return geometry;
  } };
}
