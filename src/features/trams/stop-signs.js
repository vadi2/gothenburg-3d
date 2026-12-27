// The signs at the tram stops (not a feature of its own): a dark post with a wide board and a timetable case, after photos of
// Marklandsgatan (docs/reference/trams-and-tracks.md). The operator's logo is left out. One picture holds all boards.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const LETTERS = 'ABCD', SETS = 2;               // boards: each letter with two choices of lines
export const BOARDS = LETTERS.length * SETS;
const W = 512, H = 180, CASE = 160;             // pixels: a board, and the timetable under the boards
const WIDE = 1.3, HIGH = WIDE * H / W, LOW = 2.42; // m: the board, and its lower edge above the platform
export const SIGN_REACH = 0.07 + WIDE;          // m from the middle of the post to the end of the board
const POST = '#23282b', FRAME = '#15181a';

/** Returns models: geometry of the sign with board i = letter + 4 * set, all for one material. The board points to +x, its faces to +z and -z. */
export function stopSigns(THREE, lines) {
  const canvas = document.createElement('canvas'), across = 2, down = BOARDS / across;
  canvas.width = W * across; canvas.height = H * down + CASE;
  const g = canvas.getContext('2d'), sans = '"Helvetica Neue", Arial, sans-serif';
  g.fillStyle = FRAME; g.fillRect(0, 0, canvas.width, canvas.height);
  g.textBaseline = 'middle';
  for (let i = 0; i < BOARDS; i++) {
    const letter = i % 4, set = i >> 2;
    g.save(); g.translate(W * (i % across), H * Math.floor(i / across));
    g.fillStyle = '#38a3cd'; g.fillRect(6, 6, 168, H - 12);
    g.fillStyle = '#14191c'; g.beginPath(); g.arc(90, H / 2, 66, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `bold 104px ${sans}`; g.fillText(LETTERS[letter], 90, H / 2 + 6);
    // Three lines that stop here; the letters next to each other go opposite ways.
    [1, 4, 8].map((n) => (n + set * 2 + (letter >> 1)) % lines.length).filter((n) => lines[n]).forEach((n, k) => {
      const { n: number, box, ink, ways } = lines[n], y = 6 + k * 56;
      g.fillStyle = box; g.fillRect(180, y, 62, 54);
      g.fillStyle = ink; g.textAlign = 'center'; g.font = `bold 40px ${sans}`; g.fillText(number, 211, y + 29);
      g.fillStyle = '#f2f2ee'; g.textAlign = 'left'; g.font = `36px ${sans}`; g.fillText(ways[letter % 2].to, 256, y + 29, W - 266);
      if (k) { g.fillStyle = '#50585c'; g.fillRect(180, y - 2, W - 188, 2); }
    });
    g.restore();
  }
  // The timetable: columns of small print. Beside it plain white, for whatever has a colour of its own.
  const top = H * down;
  g.fillStyle = '#eceae3'; g.fillRect(0, top, 128, CASE);
  g.fillStyle = '#38a3cd'; g.fillRect(8, top + 8, 112, 18);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 17; r++) {
    g.fillStyle = r % 5 === 0 ? '#30363a' : '#8d9294';
    if ((c * 7 + r * 5) % 9) g.fillRect(8 + c * 29, top + 34 + r * 7, 14 + ((c * 5 + r * 3) % 4) * 3, 3);
  }
  g.fillStyle = '#fff'; g.fillRect(200, top + 20, 200, CASE - 40);
  const map = new THREE.CanvasTexture(canvas);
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
  const middle = 0.07 + WIDE / 2, y = LOW + HIGH / 2;
  const solid = [
    dress(new THREE.CylinderGeometry(0.055, 0.055, 3.4, 10, 1, true).translate(0, 1.4, 0), POST), dress(new THREE.CircleGeometry(0.055, 10).rotateX(-Math.PI / 2).translate(0, 3.1, 0), POST),
    box(WIDE + 0.05, HIGH + 0.05, 0.07, middle, y, 0, FRAME),
    box(0.44, 0.58, 0.05, 0.28, 1.45, 0, POST),
  ];
  const models = Array.from({ length: BOARDS }, (_, i) => mergeGeometries([
    ...solid, ...faces(WIDE, HIGH, middle, y, 0.037, [W * (i % across), H * Math.floor(i / across), W, H]), ...faces(0.4, 0.5, 0.28, 1.45, 0.027, [0, top, 128, CASE]),
  ]));
  return { models, material };
}
